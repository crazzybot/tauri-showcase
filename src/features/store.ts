import { load } from "@tauri-apps/plugin-store";
import { $, log } from "../ui";

export async function setupStore() {
  // Saved as settings.json in the app data folder, a moment after each change.
  const store = await load("settings.json", { defaults: { darkTheme: false, launches: 0 }, autoSave: true });

  const launches = ((await store.get<number>("launches")) ?? 0) + 1;
  await store.set("launches", launches);
  $("store-launches").textContent = String(launches);

  const checkbox = $<HTMLInputElement>("store-dark");
  const apply = (dark: boolean) => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    checkbox.checked = dark;
  };
  apply((await store.get<boolean>("darkTheme")) ?? false);

  checkbox.addEventListener("change", async () => {
    apply(checkbox.checked);
    await store.set("darkTheme", checkbox.checked);
    log(`store: darkTheme = ${checkbox.checked}`);
  });
}
