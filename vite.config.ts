import { defineConfig } from "vite";

// Settings recommended for Tauri: a fixed port the Tauri CLI can find,
// and no file watching inside src-tauri (Cargo handles that side).
const host = process.env.TAURI_DEV_HOST;

export default defineConfig({
  clearScreen: false,
  server: {
    port: 1420,
    strictPort: true,
    host: host || false,
    hmr: host ? { protocol: "ws", host, port: 1421 } : undefined,
    watch: { ignored: ["**/src-tauri/**"] },
  },
});
