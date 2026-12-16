# Tauri Showcase

Status: draft

A desktop sample app that shows the main features of Tauri 2 in one place.
Each feature has its own page in the sidebar, with a short explanation and
controls to try it, and an event log on the right shows what happens.

## Goals

- Show, with working code, how the web frontend and the Rust backend talk to
  each other, and what the official plugins add.
- Keep each feature in its own small file, so a reader can find the code
  behind a page quickly.
- Run on macOS, Windows and Linux from the same code.

Not goals: mobile targets, auto-update, code signing, a frontend framework.

## Stack

| Part | Choice | Why |
|---|---|---|
| Framework | Tauri 2 (stable 2.x) | Tauri 3 is still in alpha. |
| Frontend | Vite and TypeScript, no framework | The Tauri APIs stay in plain view, without a framework's patterns around them. |
| Backend | Rust, in `src-tauri` | Tauri's own layout. |

Tauri works with any frontend that builds to static files: React, Vue,
Svelte, Solid, Angular, or Rust ones such as Leptos and Yew, and
`create-tauri-app` has a template for each. It recommends none, so for an
app of our own we'd pick by what the team knows. Server-side rendering
needs a server, so frameworks like Next.js are used as static exports. This
showcase uses no framework only to keep the Tauri calls easy to see.

## Layout

- `index.html`: every page's markup, plus the child window's view.
- `src/main.ts`: picks the main or the child view and sets up each feature.
- `src/ui.ts`: DOM helpers, sidebar navigation and the event log.
- `src/features/*.ts`: one file per page.
- `src-tauri/src/lib.rs`: plugins, shared state, setup and the command list.
- `src-tauri/src/commands.rs`: the commands JavaScript calls.
- `src-tauri/src/native.rs`: the application menu and the tray icon.
- `src-tauri/capabilities/default.json`: what the windows may call.

## Pages

### Commands

JavaScript calls Rust with `invoke()`.

- **Greet**: a string in, a string out (`greet`).
- **Divide**: a command that returns `Result`; dividing by zero shows the
  error that rejected the promise (`divide`).
- **Async task**: a 2 second async command; a spinner keeps turning to show
  the UI isn't blocked (`slow_task`).

### State

A counter kept in Rust with `app.manage()` and changed by `counter_change`.
Every window sees the same value, since it lives in the backend.

### Events

- **Rust to JavaScript**: `start_ticker` starts a thread that emits `tick`
  10 times, every half second; a progress bar follows it.
- **JavaScript to Rust**: the page emits `ping`; a listener set up in Rust
  answers with `pong`.

### Channels

`simulate_download` streams `started`, `progress` and `finished` messages
over a channel to the caller only, and a progress bar follows them. The page
says how this differs from events: ordered, and to one caller.

### Windows

- **This window**: set the title, toggle always on top and full screen,
  center, and minimize for 2 seconds.
- **New windows**: open a child window from JavaScript (`WebviewWindow`) or
  from Rust (`open_child_window`). Child windows load the same page with
  `#child`, show their label, and can send a message to the main window with
  `emitTo("main", …)`.
- A list of open windows, kept current.

### Menu and tray

Built in Rust (`native.rs`):

- **Application menu**: Showcase (Say Hello to the Window, About, Quit),
  Edit (undo, redo, cut, copy, paste, select all, needed for shortcuts in
  text fields on macOS) and Window.
- **Tray icon**: left click shows the main window; the menu has Show Window,
  Hide Window, Send Event to Window and Quit.

Custom items emit a `native-menu` event, and the page lists each one.

### Dialogs

The `dialog` plugin: open a file, choose a folder, save as, and the message,
ask and confirm dialogs. Results are shown; nothing is written or deleted.

### File system

- **Notes**: save and load `notes.txt` in the app data folder with the `fs`
  plugin. The capability allows reading and writing in that folder only.
- **Drop a file**: drop a file on the window; the webview's drag and drop
  event gives its path, and the `file_stats` command reads it in Rust and
  returns its size, lines, words and the start of its text.

`file_stats` runs in Rust, so the fs scope doesn't limit it. It reads only
paths the user dropped, and its comment says why this matters.

### Notifications

The `notification` plugin: asks for permission the first time, then sends
a notification with the title and body typed in. On macOS, notifications
may only appear in a bundled build.

### Clipboard

The `clipboard-manager` plugin: copy the typed text, and read the
clipboard's text back.

### Store

The `store` plugin keeps `settings.json` in the app data folder:

- a dark theme setting, applied at once and kept across restarts;
- a launch counter, added to on each start.

### System info

A table with the `os` plugin's operating system, version, architecture,
host name and locale, and the `app_info` command's app name and version,
Tauri version, uptime, build type and app data folder.

### Opener

The `opener` plugin: open `https://tauri.app` in the default browser, and
show the app data folder in the file manager.

## Security

- One capability, `default`, for the `main` window and every `child-*`
  window. It grants `core:default`, the window commands the Windows page
  uses, creating webview windows, and each plugin's default set; the fs
  plugin may also read and write in the app data folder, the clipboard
  may read and write text, and the os plugin may read the host name, which
  its default set leaves out.
- A content security policy allows the app's own scripts and styles only.

## Running

- `npm install`, then `npm run tauri dev` to develop.
- `npm run tauri build` makes the installers for the current platform.
- Checks: `npm run build` (TypeScript and Vite) and `cargo clippy` in
  `src-tauri`.
