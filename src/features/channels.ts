import { Channel, invoke } from "@tauri-apps/api/core";
import { $, log, onClick, show } from "../ui";

// Mirrors the DownloadEvent enum in src-tauri/src/commands.rs.
type DownloadEvent =
  | { event: "started"; data: { totalBytes: number } }
  | { event: "progress"; data: { downloaded: number } }
  | { event: "finished" };

export function setupChannels() {
  const progress = $<HTMLProgressElement>("download-progress");

  onClick("download-btn", async () => {
    let total = 1;
    let messages = 0;
    const done = new Promise<void>((resolve) => {
      const onEvent = new Channel<DownloadEvent>();
      onEvent.onmessage = (message) => {
        messages++;
        switch (message.event) {
          case "started":
            total = message.data.totalBytes;
            progress.max = total;
            progress.value = 0;
            log(`channel: started, ${total} bytes`, "event");
            break;
          case "progress":
            progress.value = message.data.downloaded;
            show("download-out", `${(message.data.downloaded / 1e6).toFixed(2)} of ${(total / 1e6).toFixed(2)} MB`);
            break;
          case "finished":
            show("download-out", `Finished: ${messages} messages, all in order, to this caller only.`);
            log("channel: finished", "event");
            resolve();
        }
      };
      invoke("simulate_download", { onEvent });
    });
    await done;
  });
}
