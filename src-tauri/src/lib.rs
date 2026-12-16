//! Tauri Showcase: the Rust half of the app.
//!
//! - `commands`: functions the web UI calls with `invoke()`
//! - `native`: the application menu and the system tray icon
//!
//! `run()` wires them together with the official plugins and the shared state.

mod commands;
mod native;

use std::sync::Mutex;
use std::time::Instant;

use tauri::{Emitter, Listener, Manager};

/// State shared by every command, kept by Tauri and handed out as `State<AppState>`.
pub struct AppState {
    pub counter: Mutex<i64>,
    pub started: Instant,
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_clipboard_manager::init())
        .plugin(tauri_plugin_os::init())
        .plugin(tauri_plugin_store::Builder::new().build())
        .manage(AppState {
            counter: Mutex::new(0),
            started: Instant::now(),
        })
        .setup(|app| {
            // The File system section writes notes here; make sure the folder exists.
            std::fs::create_dir_all(app.path().app_data_dir()?)?;

            native::setup_menu(app)?;
            native::setup_tray(app)?;

            // An event sent from JavaScript and answered from Rust.
            let handle = app.handle().clone();
            app.listen("ping", move |event| {
                let reply = format!("Rust got ping with payload {}", event.payload());
                let _ = handle.emit("pong", reply);
            });

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            commands::greet,
            commands::divide,
            commands::slow_task,
            commands::counter_change,
            commands::start_ticker,
            commands::simulate_download,
            commands::open_child_window,
            commands::file_stats,
            commands::app_info,
        ])
        .run(tauri::generate_context!())
        .expect("error while running the Tauri Showcase");
}
