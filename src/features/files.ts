import { invoke } from "@tauri-apps/api/core";
import { getCurrentWebview } from "@tauri-apps/api/webview";
import { BaseDirectory, exists, readTextFile, writeTextFile } from "@tauri-apps/plugin-fs";
import { $, log, onClick, show } from "../ui";

type FileStats = { path: string; bytes: number; lines: number; words: number; preview: string };

const NOTES = "notes.txt";

export async function setupFiles() {
  const text = $<HTMLTextAreaElement>("fs-text");

  onClick("fs-save", async () => {
    await writeTextFile(NOTES, text.value, { baseDir: BaseDirectory.AppData });
    show("fs-out", `Saved ${text.value.length} characters to ${NOTES} in the app data folder`);
  });

  onClick("fs-load", async () => {
    if (!(await exists(NOTES, { baseDir: BaseDirectory.AppData }))) {
      show("fs-out", `${NOTES} doesn't exist yet: save it first`, "error");
      return;
    }
    text.value = await readTextFile(NOTES, { baseDir: BaseDirectory.AppData });
    show("fs-out", `Loaded ${text.value.length} characters`);
  });

  // Native drag and drop: the webview reports the dropped paths.
  const zone = $("drop-zone");
  await getCurrentWebview().onDragDropEvent(async (event) => {
    const { type } = event.payload;
    zone.classList.toggle("over", type === "enter" || type === "over");
    if (event.payload.type !== "drop") return;
    const [path] = event.payload.paths;
    if (!path) return;
    log(`Dropped ${event.payload.paths.length} file(s): ${path}`, "event");
    try {
      const stats = await invoke<FileStats>("file_stats", { path });
      $("drop-out").textContent =
        `${stats.path}\n${stats.bytes} bytes, ${stats.lines} lines, ${stats.words} words\n\n${stats.preview}`;
    } catch (error) {
      $("drop-out").textContent = String(error);
    }
  });
}
