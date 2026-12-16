import { listen } from "@tauri-apps/api/event";
import { $, log } from "../ui";

export async function setupNative() {
  await listen<string>("native-menu", (event) => {
    const item = document.createElement("li");
    item.textContent = `${new Date().toLocaleTimeString()} — ${event.payload}`;
    $("native-list").prepend(item);
    log(`event "native-menu": ${event.payload}`, "event");
  });
}
