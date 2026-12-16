//! Commands the web UI calls with `invoke("name", { args })`.
//!
//! Arguments arrive as JSON and are deserialized by name (snake_case in Rust,
//! camelCase in JavaScript). Return values are serialized back; an `Err`
//! rejects the JavaScript promise with the error.

use std::sync::atomic::{AtomicU32, Ordering};
use std::time::{Duration, Instant};

use serde::Serialize;
use tauri::{ipc::Channel, AppHandle, Emitter, Manager, State, WebviewUrl, WebviewWindowBuilder};

use crate::AppState;

/// The simplest command: takes a string, returns a string.
#[tauri::command]
pub fn greet(name: &str) -> String {
    let name = name.trim();
    let name = if name.is_empty() { "stranger" } else { name };
    format!("Hello, {name}! This greeting was built in Rust.")
}

/// A command that can fail: the `Err` string becomes the rejected promise's value.
#[tauri::command]
pub fn divide(a: f64, b: f64) -> Result<f64, String> {
    if b == 0.0 {
        Err("Cannot divide by zero".into())
    } else {
        Ok(a / b)
    }
}

/// An async command runs off the main thread, so the window stays responsive.
#[tauri::command]
pub async fn slow_task(millis: u64) -> String {
    let millis = millis.min(10_000);
    let start = Instant::now();
    let _ = tauri::async_runtime::spawn_blocking(move || {
        std::thread::sleep(Duration::from_millis(millis))
    })
    .await;
    format!("Done after {} ms, and the UI kept running", start.elapsed().as_millis())
}

/// Reads and changes state that Tauri manages and shares between commands.
#[tauri::command]
pub fn counter_change(delta: i64, state: State<'_, AppState>) -> i64 {
    let mut counter = state.counter.lock().unwrap();
    *counter += delta;
    *counter
}

#[derive(Clone, Serialize)]
pub struct Tick {
    n: u32,
    of: u32,
}

/// Emits a global `tick` event every half second, `count` times. Every window hears it.
#[tauri::command]
pub fn start_ticker(app: AppHandle, count: u32) {
    let count = count.clamp(1, 20);
    std::thread::spawn(move || {
        for n in 1..=count {
            std::thread::sleep(Duration::from_millis(500));
            let _ = app.emit("tick", Tick { n, of: count });
        }
    });
}

/// Messages streamed to one caller over a channel: ordered, and only to that caller.
#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase", tag = "event", content = "data")]
pub enum DownloadEvent {
    Started { total_bytes: u64 },
    Progress { downloaded: u64 },
    Finished,
}

/// Pretends to download a file, reporting progress on `on_event` (`onEvent` in JS).
#[tauri::command]
pub fn simulate_download(on_event: Channel<DownloadEvent>) {
    std::thread::spawn(move || {
        let total_bytes = 5_000_000;
        let _ = on_event.send(DownloadEvent::Started { total_bytes });
        let mut downloaded = 0;
        while downloaded < total_bytes {
            std::thread::sleep(Duration::from_millis(80));
            downloaded = (downloaded + 250_000).min(total_bytes);
            let _ = on_event.send(DownloadEvent::Progress { downloaded });
        }
        let _ = on_event.send(DownloadEvent::Finished);
    });
}

static CHILD_WINDOWS: AtomicU32 = AtomicU32::new(0);

/// Creates a window from Rust. Async, because creating windows from a
/// synchronous command can deadlock on Windows.
#[tauri::command]
pub async fn open_child_window(app: AppHandle) -> Result<String, String> {
    let n = CHILD_WINDOWS.fetch_add(1, Ordering::SeqCst) + 1;
    let label = format!("child-rust-{n}");
    WebviewWindowBuilder::new(&app, &label, WebviewUrl::App("index.html#child".into()))
        .title(format!("Child window {n} (made in Rust)"))
        .inner_size(440.0, 340.0)
        .build()
        .map_err(|e| e.to_string())?;
    Ok(label)
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct FileStats {
    path: String,
    bytes: u64,
    lines: usize,
    words: usize,
    preview: String,
}

/// Reads a file the user picked or dropped, and counts its lines and words.
///
/// Rust code is not bound by the capability's fs scope: a command like this is
/// trusted code, so it should only ever read paths the user chose.
#[tauri::command]
pub async fn file_stats(path: String) -> Result<FileStats, String> {
    let bytes = std::fs::read(&path).map_err(|e| format!("Could not read {path}: {e}"))?;
    let text = String::from_utf8_lossy(&bytes);
    Ok(FileStats {
        bytes: bytes.len() as u64,
        lines: text.lines().count(),
        words: text.split_whitespace().count(),
        preview: text.chars().take(500).collect(),
        path,
    })
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AppInfo {
    name: String,
    version: String,
    tauri_version: &'static str,
    uptime_secs: u64,
    app_data_dir: String,
    debug_build: bool,
}

/// Information only the Rust side has: package info, paths, uptime.
#[tauri::command]
pub fn app_info(app: AppHandle, state: State<'_, AppState>) -> Result<AppInfo, String> {
    let package = app.package_info();
    let app_data_dir = app.path().app_data_dir().map_err(|e| e.to_string())?;
    Ok(AppInfo {
        name: package.name.clone(),
        version: package.version.to_string(),
        tauri_version: tauri::VERSION,
        uptime_secs: state.started.elapsed().as_secs(),
        app_data_dir: app_data_dir.display().to_string(),
        debug_build: cfg!(debug_assertions),
    })
}
