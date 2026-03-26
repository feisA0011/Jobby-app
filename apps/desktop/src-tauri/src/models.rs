use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MasterCV {
    pub id: String,
    pub created_at: String,
    pub updated_at: String,
    pub version: i64,
    pub full_name: String,
    pub email: String,
    pub phone: Option<String>,
    pub location: Option<String>,
    pub summary: String,
    pub skills: Vec<String>,
    pub experience: serde_json::Value,
    pub education: serde_json::Value,
    pub certifications: serde_json::Value,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Job {
    pub id: String,
    pub created_at: String,
    pub updated_at: String,
    pub version: i64,
    pub title: String,
    pub company: String,
    pub location: Option<String>,
    pub description: String,
    pub url: Option<String>,
    pub source: String,
    pub status: String,
    pub input_hash: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CreateJobInput {
    pub title: String,
    pub company: String,
    pub location: Option<String>,
    pub description: String,
    pub url: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct WorkflowRun {
    pub id: String,
    pub created_at: String,
    pub updated_at: String,
    pub job_id: String,
    pub master_cv_id: String,
    pub status: String,
    pub current_step: Option<String>,
    pub steps: serde_json::Value,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct SaveMasterCVInput {
    pub full_name: String,
    pub email: String,
    pub phone: Option<String>,
    pub location: Option<String>,
    pub summary: String,
    pub skills: Vec<String>,
}
