import { createStore } from "./store.js";
import { mountApp } from "./ui.js";
import { BRAND } from "./config.js";
import { initDesktopBridge } from "./desktop.js";

const root = document.querySelector("#app");
const store = createStore();

document.querySelector("[data-brand-description]")?.setAttribute("content", `${BRAND.name} — ${BRAND.tagline}`);

if (root) mountApp(root, store);
initDesktopBridge();
