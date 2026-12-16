import { ask, confirm, message, open, save } from "@tauri-apps/plugin-dialog";
import { onClick, show } from "../ui";

export function setupDialogs() {
  onClick("dlg-open", async () => {
    const path = await open({
      multiple: false,
      filters: [
        { name: "Text", extensions: ["txt", "md", "json", "csv", "log"] },
        { name: "All files", extensions: ["*"] },
      ],
    });
    show("dlg-out", path ? `Picked: ${path}` : "Cancelled");
  });

  onClick("dlg-folder", async () => {
    const path = await open({ directory: true });
    show("dlg-out", path ? `Folder: ${path}` : "Cancelled");
  });

  onClick("dlg-save", async () => {
    const path = await save({ defaultPath: "untitled.txt" });
    show("dlg-out", path ? `Would save to: ${path}` : "Cancelled");
  });

  onClick("dlg-message", async () => {
    await message("Tauri uses the operating system's own dialogs.", { title: "Tauri Showcase", kind: "info" });
    show("dlg-out", "Message closed");
  });

  onClick("dlg-ask", async () => {
    const yes = await ask("Do you like native dialogs?", { title: "Tauri Showcase", kind: "info" });
    show("dlg-out", `Answer: ${yes ? "Yes" : "No"}`);
  });

  onClick("dlg-confirm", async () => {
    const ok = await confirm("Pretend to delete everything?", { title: "Tauri Showcase", kind: "warning" });
    show("dlg-out", ok ? "Confirmed (nothing was deleted)" : "Cancelled");
  });
}
