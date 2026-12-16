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

## Release

[.github/workflows/release.yml](.github/workflows/release.yml) builds installers
for macOS (Apple Silicon and Intel), Windows and Linux and attaches them to a
draft GitHub release. To cut a release:

1. Bump `version` in `src-tauri/tauri.conf.json` (and `src-tauri/Cargo.toml`, `package.json`).
2. Commit, then tag and push: `git tag v0.2.0 && git push origin main v0.2.0`.
3. When all four jobs finish, review the draft release on GitHub and publish it.

| Platform | Installers |
|---|---|
| macOS | `.dmg`, `.app.tar.gz` |
| Windows | `.msi`, `-setup.exe` (NSIS) |
| Linux | `.AppImage`, `.deb`, `.rpm` |

The builds are not code-signed, so macOS Gatekeeper and Windows SmartScreen
will warn on first launch.

## Where things are

| Page | Frontend | Backend |
|---|---|---|
| Commands, State, Events, Channels | `src/features/{commands,state,events,channels}.ts` | `src-tauri/src/commands.rs` |
| Windows | `src/features/windows.ts` | `open_child_window` in `commands.rs` |
| Menu & tray | `src/features/native.ts` | `src-tauri/src/native.rs` |
| Plugins | `src/features/*.ts` | registered in `src-tauri/src/lib.rs` |
| Permissions | | `src-tauri/capabilities/default.json` |
