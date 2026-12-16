import { setupLog, setupNav } from "./ui";
import { setupCommands } from "./features/commands";
import { setupState } from "./features/state";
import { setupEvents } from "./features/events";
import { setupChannels } from "./features/channels";
import { setupWindows, setupChildWindow } from "./features/windows";
import { setupNative } from "./features/native";
import { setupDialogs } from "./features/dialogs";
import { setupFiles } from "./features/files";
import { setupNotifications } from "./features/notifications";
import { setupClipboard } from "./features/clipboard";
import { setupStore } from "./features/store";
import { setupSystem } from "./features/system";
import { setupOpener } from "./features/opener";

window.addEventListener("DOMContentLoaded", async () => {
  // Child windows load the same page with #child and get a small view of their own.
  if (location.hash === "#child") {
    document.getElementById("child-view")!.hidden = false;
    document.body.classList.add("child");
    await setupChildWindow();
    return;
  }

  document.getElementById("app")!.hidden = false;
  setupNav();
  setupLog();

  const setups = [
    setupCommands,
    setupState,
    setupEvents,
    setupChannels,
    setupWindows,
    setupNative,
    setupDialogs,
    setupFiles,
    setupNotifications,
    setupClipboard,
    setupStore,
    setupSystem,
    setupOpener,
  ];
  for (const setup of setups) {
    try {
      await setup();
    } catch (error) {
      console.error(`${setup.name} failed`, error);
    }
  }
});
