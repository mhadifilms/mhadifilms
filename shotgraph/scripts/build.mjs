import { cp, mkdir, rm } from "node:fs/promises";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { BRAND } from "../src/config.js";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const dist = join(projectRoot, "dist");
await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
await cp(join(projectRoot, "index.html"), join(dist, "index.html"));
await cp(join(projectRoot, "src"), join(dist, "src"), { recursive: true });
console.log(`Built ${BRAND.name} to ${dist}`);
