import { invoke } from "@tauri-apps/api/core";
import { $, onClick } from "../ui";

export async function setupState() {
  const change = async (delta: number) => {
    const value = await invoke<number>("counter_change", { delta });
    $("count-value").textContent = String(value);
  };
  onClick("count-inc", () => change(1));
  onClick("count-dec", () => change(-1));
  // Adding zero reads the current value, which another window may have changed.
  await change(0);
  window.addEventListener("focus", () => change(0));
}
