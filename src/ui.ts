// Small DOM helpers shared by the feature modules.

export function $<T extends HTMLElement = HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing element #${id}`);
  return el as T;
}

/** Runs an async handler on click, disabling the button while it runs. */
export function onClick(id: string, handler: () => Promise<void> | void) {
  const button = $<HTMLButtonElement>(id);
  button.addEventListener("click", async () => {
    button.disabled = true;
    try {
      await handler();
    } catch (error) {
      log(`Error: ${String(error)}`, "error");
    } finally {
      button.disabled = false;
    }
  });
}

/** Shows a result under a card; errors are styled differently. */
export function show(id: string, text: string, kind: "ok" | "error" = "ok") {
  const out = $(id);
  out.textContent = text;
  out.className = kind;
}

/** Appends a line to the event log on the right. */
export function log(text: string, kind: "info" | "event" | "error" = "info") {
  const list = $("log-list");
  const item = document.createElement("li");
  item.className = kind;
  const time = new Date().toLocaleTimeString();
  item.innerHTML = `<time>${time}</time>`;
  item.append(document.createTextNode(text));
  list.prepend(item);
  while (list.children.length > 200) list.lastElementChild?.remove();
}

export function setupLog() {
  $("log-clear").addEventListener("click", () => ($("log-list").innerHTML = ""));
}

/** Sidebar navigation: shows one section at a time. */
export function setupNav() {
  const links = document.querySelectorAll<HTMLAnchorElement>(".sidebar a");
  const select = (id: string) => {
    for (const link of links) link.classList.toggle("active", link.hash === `#${id}`);
    for (const section of document.querySelectorAll("section")) section.hidden = section.id !== id;
  };
  for (const link of links) {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      select(link.hash.slice(1));
    });
  }
}
