import { isPermissionGranted, requestPermission, sendNotification } from "@tauri-apps/plugin-notification";
import { $, onClick, show } from "../ui";

export function setupNotifications() {
  onClick("notif-btn", async () => {
    let granted = await isPermissionGranted();
    if (!granted) granted = (await requestPermission()) === "granted";
    if (!granted) {
      show("notif-out", "Permission to show notifications was denied", "error");
      return;
    }
    sendNotification({
      title: $<HTMLInputElement>("notif-title").value,
      body: $<HTMLInputElement>("notif-body").value,
    });
    show("notif-out", "Notification sent");
  });
}
