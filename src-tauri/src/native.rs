//! Native UI built in Rust: the application menu and the system tray icon.
//! Both report clicks to the web UI with a `native-menu` event.

use tauri::menu::{MenuBuilder, MenuItem, PredefinedMenuItem, SubmenuBuilder};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{App, AppHandle, Emitter, Manager};

pub fn setup_menu(app: &App) -> tauri::Result<()> {
    let showcase = SubmenuBuilder::new(app, "Showcase")
        .text("menu-hello", "Say Hello to the Window")
        .text("menu-about", "About Tauri Showcase")
        .separator()
        .quit()
        .build()?;
    // Without an Edit menu, copy and paste shortcuts don't work in text fields on macOS.
    let edit = SubmenuBuilder::new(app, "Edit")
        .undo()
        .redo()
        .separator()
        .cut()
        .copy()
        .paste()
        .select_all()
        .build()?;
    let window = SubmenuBuilder::new(app, "Window")
        .minimize()
        .maximize()
        .separator()
        .close_window()
        .build()?;

    let menu = MenuBuilder::new(app).items(&[&showcase, &edit, &window]).build()?;
    app.set_menu(menu)?;

    app.on_menu_event(|app, event| {
        let id = event.id().as_ref();
        if id.starts_with("menu-") {
            let _ = app.emit("native-menu", format!("App menu: {id}"));
        }
    });
    Ok(())
}

pub fn setup_tray(app: &App) -> tauri::Result<()> {
    let show = MenuItem::with_id(app, "tray-show", "Show Window", true, None::<&str>)?;
    let hide = MenuItem::with_id(app, "tray-hide", "Hide Window", true, None::<&str>)?;
    let ping = MenuItem::with_id(app, "tray-ping", "Send Event to Window", true, None::<&str>)?;
    let quit = MenuItem::with_id(app, "tray-quit", "Quit", true, None::<&str>)?;
    let separator = PredefinedMenuItem::separator(app)?;
    let menu = MenuBuilder::new(app)
        .items(&[&show, &hide, &ping, &separator, &quit])
        .build()?;

    let mut tray = TrayIconBuilder::with_id("main-tray")
        .tooltip("Tauri Showcase")
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_menu_event(|app, event| match event.id().as_ref() {
            "tray-show" => show_main_window(app),
            "tray-hide" => {
                if let Some(window) = app.get_webview_window("main") {
                    let _ = window.hide();
                }
            }
            "tray-ping" => {
                let _ = app.emit("native-menu", "Tray menu: tray-ping");
            }
            "tray-quit" => app.exit(0),
            _ => {}
        })
        .on_tray_icon_event(|tray, event| {
            // Left click brings the window back; right click opens the menu.
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = event
            {
                show_main_window(tray.app_handle());
            }
        });
    if let Some(icon) = app.default_window_icon() {
        tray = tray.icon(icon.clone());
    }
    tray.build(app)?;
    Ok(())
}

fn show_main_window(app: &AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.unminimize();
        let _ = window.show();
        let _ = window.set_focus();
    }
}
