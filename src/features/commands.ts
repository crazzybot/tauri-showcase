import { invoke } from "@tauri-apps/api/core";
import { $, log, onClick, show } from "../ui";

export function setupCommands() {
  onClick("greet-btn", async () => {
    const name = $<HTMLInputElement>("greet-name").value;
    const greeting = await invoke<string>("greet", { name });
    show("greet-out", greeting);
    log(`invoke("greet") → "${greeting}"`);
  });

  onClick("div-btn", async () => {
    const a = Number($<HTMLInputElement>("div-a").value);
    const b = Number($<HTMLInputElement>("div-b").value);
    try {
      const result = await invoke<number>("divide", { a, b });
      show("div-out", `${a} ÷ ${b} = ${result}`);
    } catch (error) {
      // The Err string from Rust arrives here.
      show("div-out", `Rust returned an error: ${error}`, "error");
      log(`invoke("divide") rejected: ${error}`, "error");
    }
  });

  onClick("slow-btn", async () => {
    const spinner = $("slow-spinner");
    spinner.hidden = false;
    try {
      const message = await invoke<string>("slow_task", { millis: 2000 });
      show("slow-out", message);
    } finally {
      spinner.hidden = true;
    }
  });
}
