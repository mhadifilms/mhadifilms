import { readFile, writeFile } from "node:fs/promises";
import { sanitizeToolkitConfig } from "../src/features.js";

const [sourcePath, destinationPath] = process.argv.slice(2);
if (!sourcePath || !destinationPath) throw new Error("Usage: node scripts/sanitize-toolkit-config.mjs <source.json> <destination.json>");
const raw = JSON.parse(await readFile(sourcePath, "utf8"));
const registration = sanitizeToolkitConfig(raw, sourcePath);
await writeFile(destinationPath, JSON.stringify(registration, null, 2));
console.log(`Wrote credential-free Toolkit registration for ${registration.name}`);
