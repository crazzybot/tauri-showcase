import { invoke } from "@tauri-apps/api/core";
import { openUrl, revealItemInDir } from "@tauri-apps/plugin-opener";
import { onClick, show } from "../ui";

export function setupOpener() {
  onClick("open-url", async () => {
    await openUrl("https://tauri.app");
    show("open-out", "Opened in the default browser");
  });
  onClick("open-data", async () => {
    const { appDataDir } = await invoke<{ appDataDir: string }>("app_info");
    await revealItemInDir(appDataDir);
    show("open-out", `Revealed ${appDataDir}`);
  });
}
