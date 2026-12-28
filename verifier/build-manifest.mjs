import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const excluded = new Set(["manifest.json"]);
const entries = [];

function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === ".git" || entry.name === "node_modules") continue;
      walk(absolute);
      continue;
    }
    const relative = path.relative(root, absolute).replaceAll("\\", "/");
    if (excluded.has(relative)) continue;
    const data = fs.readFileSync(absolute);
    entries.push({
      path: relative,
      bytes: data.length,
      sha256: crypto.createHash("sha256").update(data).digest("hex")
    });
  }
}

walk(root);
entries.sort((a, b) => a.path.localeCompare(b.path, "en"));

const manifest = {
  schema_version: "1.0",
  order_id: 11627,
  package_version: "1.2.0",
  generated_at: new Date().toISOString(),
  algorithm: "SHA-256",
  note: "manifest.json cannot contain its own digest; every other delivered file is listed.",
  excluded_from_digest: ["manifest.json"],
  file_count: entries.length,
  total_bytes: entries.reduce((sum, entry) => sum + entry.bytes, 0),
  files: entries
};

fs.writeFileSync(path.join(root, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(`manifest files=${manifest.file_count} bytes=${manifest.total_bytes}`);
