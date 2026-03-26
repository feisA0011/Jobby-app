use crate::models::{Job, MasterCV, SaveMasterCVInput, CreateJobInput, WorkflowRun};
use crate::AppState;
use sha2::{Sha256, Digest};
use uuid::Uuid;
use chrono::Utc;
use tauri::State;

#[tauri::command]
pub async fn get_master_cv(state: State<'_, AppState>) -> Result<Option<MasterCV>, String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    db.get_master_cv().map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn save_master_cv(
    state: State<'_, AppState>,
    cv: SaveMasterCVInput,
) -> Result<String, String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    let now = Utc::now().to_rfc3339();

    // Validate email format (basic)
    if !cv.email.contains('@') {
        return Err("Invalid email address".to_string());
    }

    let existing = db.get_master_cv().map_err(|e| e.to_string())?;
    let id = existing.as_ref().map(|c| c.id.clone()).unwrap_or_else(|| Uuid::new_v4().to_string());
    let version = existing.map(|c| c.version).unwrap_or(0) + 1;

    let master_cv = MasterCV {
        id: id.clone(),
        created_at: now.clone(),
        updated_at: now,
        version,
        full_name: cv.full_name,
        email: cv.email,
        phone: cv.phone,
        location: cv.location,
        summary: cv.summary,
        skills: cv.skills,
        experience: serde_json::json!([]),
        education: serde_json::json!([]),
        certifications: serde_json::json!([]),
    };

    db.save_master_cv(&master_cv).map_err(|e| e.to_string())?;
    Ok(id)
}

#[tauri::command]
pub async fn create_job(
    state: State<'_, AppState>,
    job: CreateJobInput,
) -> Result<String, String> {
    // Input validation
    if job.title.trim().is_empty() {
        return Err("Job title is required".to_string());
    }
    if job.company.trim().is_empty() {
        return Err("Company name is required".to_string());
    }
    if job.description.len() < 10 {
        return Err("Job description is too short".to_string());
    }

    let db = state.db.lock().map_err(|e| e.to_string())?;
    let now = Utc::now().to_rfc3339();
    let id = Uuid::new_v4().to_string();

    // Compute SHA-256 of description for cache invalidation
    let mut hasher = Sha256::new();
    hasher.update(job.description.as_bytes());
    let input_hash = hex::encode(hasher.finalize());

    let new_job = Job {
        id: id.clone(),
        created_at: now.clone(),
        updated_at: now,
        version: 1,
        title: job.title,
        company: job.company,
        location: job.location,
        description: job.description,
        url: job.url,
        source: "manual".to_string(),
        status: "ingested".to_string(),
        input_hash,
    };

    db.create_job(&new_job).map_err(|e| e.to_string())?;
    Ok(id)
}

#[tauri::command]
pub async fn list_jobs(state: State<'_, AppState>) -> Result<Vec<Job>, String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    db.list_jobs().map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn get_job(state: State<'_, AppState>, job_id: String) -> Result<Option<Job>, String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    db.get_job(&job_id).map_err(|e| e.to_string())
}

#[tauri::command]
pub async fn run_workflow(
    state: State<'_, AppState>,
    job_id: String,
) -> Result<WorkflowRun, String> {
    let api_key = state.ai_api_key.clone();

    if api_key.is_none() {
        return Err(
            "No OPENAI_API_KEY set. Using mock provider — set the env var to use real AI."
                .to_string(),
        );
    }

    let now = Utc::now().to_rfc3339();
    let run_id = Uuid::new_v4().to_string();

    // Simplified: return a pending run
    // Real implementation would call the AI workflow
    let run = WorkflowRun {
        id: run_id,
        created_at: now.clone(),
        updated_at: now,
        job_id,
        master_cv_id: "pending".to_string(),
        status: "pending".to_string(),
        current_step: Some("job_analysis".to_string()),
        steps: serde_json::json!({}),
    };

    Ok(run)
}

#[tauri::command]
pub async fn get_db_path(state: State<'_, AppState>) -> Result<String, String> {
    let db = state.db.lock().map_err(|e| e.to_string())?;
    Ok(db.path())
}
