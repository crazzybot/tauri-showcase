import { invoke } from "@tauri-apps/api/core";
import { emitTo, listen } from "@tauri-apps/api/event";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { getAllWebviewWindows, WebviewWindow } from "@tauri-apps/api/webviewWindow";
import { $, log, onClick } from "../ui";

let jsWindows = 0;

async function refreshList() {
  const windows = await getAllWebviewWindows();
  const list = $("win-list");
  list.innerHTML = "";
  for (const w of windows) {
    const item = document.createElement("li");
    item.textContent = `${w.label} — "${await w.title()}"`;
    list.append(item);
  }
}

export async function setupWindows() {
  const win = getCurrentWindow();

  onClick("win-title-btn", () => win.setTitle($<HTMLInputElement>("win-title").value));

  let onTop = false;
  onClick("win-top", async () => {
    onTop = !onTop;
    await win.setAlwaysOnTop(onTop);
    log(`Always on top: ${onTop}`);
  });
  onClick("win-full", async () => win.setFullscreen(!(await win.isFullscreen())));
  onClick("win-center", () => win.center());
  onClick("win-min", async () => {
    await win.minimize();
    await new Promise((r) => setTimeout(r, 2000));
    await win.unminimize();
    await win.setFocus();
  });

  onClick("win-new-js", async () => {
    jsWindows++;
    const label = `child-js-${jsWindows}`;
    const child = new WebviewWindow(label, {
      url: "index.html#child",
      title: `Child window ${jsWindows} (made in JavaScript)`,
      width: 440,
      height: 340,
    });
    child.once("tauri://created", () => log(`Created window ${label}`));
    child.once("tauri://error", (e) => log(`Could not create ${label}: ${JSON.stringify(e.payload)}`, "error"));
  });

  onClick("win-new-rust", async () => {
    const label = await invoke<string>("open_child_window");
    log(`Rust created window ${label}`);
  });

  // Messages sent by child windows with emitTo("main", ...).
  await listen<{ from: string; text: string }>("child-message", (event) => {
    log(`${event.payload.from} says: ${event.payload.text}`, "event");
  });

  // Keep the list current as windows come and go.
  await listen("tauri://window-created", refreshList);
  await listen("child-closed", refreshList);
  window.addEventListener("focus", refreshList);
  await refreshList();
}

export async function setupChildWindow() {
  const win = getCurrentWindow();
  $("child-label").textContent = win.label;

  onClick("child-send", async () => {
    const text = $<HTMLInputElement>("child-message").value;
    await emitTo("main", "child-message", { from: win.label, text });
  });
  onClick("child-close", async () => {
    await emitTo("main", "child-closed", win.label);
    await win.close();
  });
}
