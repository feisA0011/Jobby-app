// Prevents additional console window on Windows in release
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod commands;
mod db;
mod models;

use std::sync::Mutex;
use tauri::Manager;

pub struct AppState {
    pub db: Mutex<db::Database>,
    pub ai_api_key: Option<String>,
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .setup(|app| {
            // Resolve data directory
            let data_dir = app
                .path()
                .app_data_dir()
                .expect("Failed to get app data directory");
            std::fs::create_dir_all(&data_dir).expect("Failed to create data directory");

            let db_path = data_dir.join("ajcc.sqlite");
            let database = db::Database::new(&db_path).expect("Failed to initialize database");

            let ai_api_key = std::env::var("OPENAI_API_KEY").ok();

            app.manage(AppState {
                db: Mutex::new(database),
                ai_api_key,
            });

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::get_master_cv,
            commands::save_master_cv,
            commands::create_job,
            commands::list_jobs,
            commands::get_job,
            commands::run_workflow,
            commands::get_db_path,
        ])
        .run(tauri::generate_context!())
        .expect("Error while running tauri application");
}
