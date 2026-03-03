use anyhow::Result;
use rusqlite::{Connection, params};
use std::path::Path;

pub struct Database {
    conn: Connection,
}

impl Database {
    pub fn new(path: &Path) -> Result<Self> {
        let conn = Connection::open(path)?;
        conn.execute_batch("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;")?;
        let db = Self { conn };
        db.run_migrations()?;
        Ok(db)
    }

    fn run_migrations(&self) -> Result<()> {
        self.conn.execute_batch("
            CREATE TABLE IF NOT EXISTS master_cv (
                id TEXT PRIMARY KEY,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                version INTEGER NOT NULL DEFAULT 1,
                full_name TEXT NOT NULL,
                email TEXT NOT NULL,
                phone TEXT,
                location TEXT,
                summary TEXT NOT NULL,
                experience TEXT NOT NULL DEFAULT '[]',
                education TEXT NOT NULL DEFAULT '[]',
                skills TEXT NOT NULL DEFAULT '[]',
                certifications TEXT NOT NULL DEFAULT '[]',
                links TEXT
            );

            CREATE TABLE IF NOT EXISTS jobs (
                id TEXT PRIMARY KEY,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                version INTEGER NOT NULL DEFAULT 1,
                title TEXT NOT NULL,
                company TEXT NOT NULL,
                location TEXT,
                description TEXT NOT NULL,
                url TEXT,
                source TEXT NOT NULL DEFAULT 'manual',
                status TEXT NOT NULL DEFAULT 'ingested',
                input_hash TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS workflow_runs (
                id TEXT PRIMARY KEY,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL,
                job_id TEXT NOT NULL,
                master_cv_id TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'pending',
                current_step TEXT,
                steps TEXT NOT NULL DEFAULT '{}'
            );
        ")?;
        Ok(())
    }

    pub fn get_master_cv(&self) -> Result<Option<crate::models::MasterCV>> {
        let mut stmt = self.conn.prepare(
            "SELECT id, created_at, updated_at, version, full_name, email, phone, location, summary, skills, experience, education, certifications FROM master_cv ORDER BY updated_at DESC LIMIT 1"
        )?;
        let result = stmt.query_row([], |row| {
            let skills_json: String = row.get(9)?;
            let skills: Vec<String> = serde_json::from_str(&skills_json).unwrap_or_default();
            Ok(crate::models::MasterCV {
                id: row.get(0)?,
                created_at: row.get(1)?,
                updated_at: row.get(2)?,
                version: row.get(3)?,
                full_name: row.get(4)?,
                email: row.get(5)?,
                phone: row.get(6)?,
                location: row.get(7)?,
                summary: row.get(8)?,
                skills,
                experience: serde_json::from_str(&row.get::<_, String>(10)?).unwrap_or(serde_json::json!([])),
                education: serde_json::from_str(&row.get::<_, String>(11)?).unwrap_or(serde_json::json!([])),
                certifications: serde_json::from_str(&row.get::<_, String>(12)?).unwrap_or(serde_json::json!([])),
            })
        });

        match result {
            Ok(cv) => Ok(Some(cv)),
            Err(rusqlite::Error::QueryReturnedNoRows) => Ok(None),
            Err(e) => Err(e.into()),
        }
    }

    pub fn save_master_cv(&self, cv: &crate::models::MasterCV) -> Result<()> {
        self.conn.execute(
            "INSERT INTO master_cv (id, created_at, updated_at, version, full_name, email, phone, location, summary, skills, experience, education, certifications)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13)
             ON CONFLICT(id) DO UPDATE SET
               updated_at = excluded.updated_at, version = excluded.version,
               full_name = excluded.full_name, email = excluded.email,
               phone = excluded.phone, location = excluded.location, summary = excluded.summary,
               skills = excluded.skills, experience = excluded.experience,
               education = excluded.education, certifications = excluded.certifications",
            params![
                cv.id, cv.created_at, cv.updated_at, cv.version,
                cv.full_name, cv.email, cv.phone, cv.location, cv.summary,
                serde_json::to_string(&cv.skills)?,
                cv.experience.to_string(),
                cv.education.to_string(),
                cv.certifications.to_string(),
            ],
        )?;
        Ok(())
    }

    pub fn create_job(&self, job: &crate::models::Job) -> Result<()> {
        self.conn.execute(
            "INSERT INTO jobs (id, created_at, updated_at, version, title, company, location, description, url, source, status, input_hash)
             VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)",
            params![
                job.id, job.created_at, job.updated_at, job.version,
                job.title, job.company, job.location, job.description,
                job.url, job.source, job.status, job.input_hash,
            ],
        )?;
        Ok(())
    }

    pub fn list_jobs(&self) -> Result<Vec<crate::models::Job>> {
        let mut stmt = self.conn.prepare(
            "SELECT id, created_at, updated_at, version, title, company, location, description, url, source, status, input_hash FROM jobs ORDER BY created_at DESC"
        )?;
        let jobs = stmt.query_map([], |row| {
            Ok(crate::models::Job {
                id: row.get(0)?,
                created_at: row.get(1)?,
                updated_at: row.get(2)?,
                version: row.get(3)?,
                title: row.get(4)?,
                company: row.get(5)?,
                location: row.get(6)?,
                description: row.get(7)?,
                url: row.get(8)?,
                source: row.get(9)?,
                status: row.get(10)?,
                input_hash: row.get(11)?,
            })
        })?
        .collect::<Result<Vec<_>, _>>()?;
        Ok(jobs)
    }

    pub fn get_job(&self, id: &str) -> Result<Option<crate::models::Job>> {
        let mut stmt = self.conn.prepare(
            "SELECT id, created_at, updated_at, version, title, company, location, description, url, source, status, input_hash FROM jobs WHERE id = ?"
        )?;
        let result = stmt.query_row([id], |row| {
            Ok(crate::models::Job {
                id: row.get(0)?,
                created_at: row.get(1)?,
                updated_at: row.get(2)?,
                version: row.get(3)?,
                title: row.get(4)?,
                company: row.get(5)?,
                location: row.get(6)?,
                description: row.get(7)?,
                url: row.get(8)?,
                source: row.get(9)?,
                status: row.get(10)?,
                input_hash: row.get(11)?,
            })
        });

        match result {
            Ok(j) => Ok(Some(j)),
            Err(rusqlite::Error::QueryReturnedNoRows) => Ok(None),
            Err(e) => Err(e.into()),
        }
    }

    pub fn path(&self) -> String {
        // rusqlite doesn't expose path easily; return placeholder
        "ajcc.sqlite".to_string()
    }
}
