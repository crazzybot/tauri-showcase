import { invoke } from "@tauri-apps/api/core";
import { arch, family, hostname, locale, platform, type, version } from "@tauri-apps/plugin-os";
import { $, onClick } from "../ui";

type AppInfo = {
  name: string;
  version: string;
  tauriVersion: string;
  uptimeSecs: number;
  appDataDir: string;
  debugBuild: boolean;
};

async function render() {
  const app = await invoke<AppInfo>("app_info");
  const rows: [string, string][] = [
    ["Operating system", `${type()} ${version()} (${platform()}, ${family()})`],
    ["Architecture", arch()],
    ["Host name", (await hostname()) ?? "unknown"],
    ["Locale", (await locale()) ?? "unknown"],
    ["App", `${app.name} ${app.version} (${app.debugBuild ? "debug" : "release"} build)`],
    ["Tauri", app.tauriVersion],
    ["Running for", `${app.uptimeSecs} s`],
    ["App data folder", app.appDataDir],
  ];
  const table = $<HTMLTableElement>("sys-table");
  table.innerHTML = "";
  for (const [name, value] of rows) {
    const row = table.insertRow();
    row.insertCell().textContent = name;
    row.insertCell().textContent = value;
  }
}

export async function setupSystem() {
  onClick("sys-refresh", render);
  await render();
}
