import { invoke } from "@tauri-apps/api/core";
import { emit, listen } from "@tauri-apps/api/event";
import { $, log, onClick, show } from "../ui";

type Tick = { n: number; of: number };

export async function setupEvents() {
  const progress = $<HTMLProgressElement>("ticker-progress");

  await listen<Tick>("tick", (event) => {
    progress.max = event.payload.of;
    progress.value = event.payload.n;
    log(`event "tick" ${event.payload.n}/${event.payload.of}`, "event");
  });

  await listen<string>("pong", (event) => {
    show("ping-out", event.payload);
    log(`event "pong": ${event.payload}`, "event");
  });

  onClick("ticker-btn", () => invoke("start_ticker", { count: 10 }));

  onClick("ping-btn", async () => {
    const payload = { sentAt: new Date().toLocaleTimeString() };
    await emit("ping", payload);
    log(`emitted "ping" ${JSON.stringify(payload)}`);
  });
}
