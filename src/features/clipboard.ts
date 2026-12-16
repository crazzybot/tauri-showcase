import { readText, writeText } from "@tauri-apps/plugin-clipboard-manager";
import { $, onClick, show } from "../ui";

export function setupClipboard() {
  onClick("clip-write", async () => {
    const text = $<HTMLInputElement>("clip-text").value;
    await writeText(text);
    show("clip-out", `Copied "${text}". Paste it anywhere.`);
  });
  onClick("clip-read", async () => {
    try {
      const text = await readText();
      show("clip-out", `Clipboard holds: "${text}"`);
    } catch {
      show("clip-out", "The clipboard holds no text", "error");
    }
  });
}
