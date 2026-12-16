# Tauri Showcase

A desktop sample app that shows what Tauri 2 can do: commands, state, events,
channels, windows, the menu and tray, and the official dialog, fs,
notification, clipboard, store, os and opener plugins. Each feature has its own
page and its own small source file. See [docs/spec.md](docs/spec.md).

## Run it

Needs Rust and Node.js, plus the [Tauri prerequisites](https://tauri.app/start/prerequisites/) for your OS.

```sh
npm install
npm run tauri dev     # develop, with hot reload
npm run tauri build   # installers for this platform
```

## Where things are

| Page | Frontend | Backend |
|---|---|---|
| Commands, State, Events, Channels | `src/features/{commands,state,events,channels}.ts` | `src-tauri/src/commands.rs` |
| Windows | `src/features/windows.ts` | `open_child_window` in `commands.rs` |
| Menu & tray | `src/features/native.ts` | `src-tauri/src/native.rs` |
| Plugins | `src/features/*.ts` | registered in `src-tauri/src/lib.rs` |
| Permissions | | `src-tauri/capabilities/default.json` |
