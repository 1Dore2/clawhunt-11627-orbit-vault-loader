import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));

const rubric = readJson("rubric.json");
const staticCheck = readJson("verification/static-check.json");
const browserCheck = readJson("verification/browser-check.json");

const results = new Map();
for (const row of staticCheck.results ?? []) results.set(row.id, Boolean(row.passed));
for (const row of browserCheck.checks ?? []) results.set(row.id, Boolean(row.passed));

const items = (rubric.items ?? []).map((item) => {
  const evidence = item.evidence ?? [];
  const details = evidence.map((id) => ({
    id,
    passed: results.has(id) ? results.get(id) : null
  }));
  const missing = details.filter((d) => d.passed === null).map((d) => d.id);
  const failed = details.filter((d) => d.passed === false).map((d) => d.id);
  let verdict = "manual";
  if (evidence.length > 0) {
    verdict = failed.length === 0 && missing.length === 0 ? "Y" : "N";
  }
  return {
    id: item.id,
    layer: item.layer,
    gate: Boolean(item.gate),
    title: item.title,
    method: item.method,
    verdict,
    failed,
    missing,
    evidence: details
  };
});

const failedItems = items.filter((item) => item.verdict === "N");
const manualItems = items.filter((item) => item.verdict === "manual");
const yCount = items.filter((item) => item.verdict === "Y").length;
const gateFailed = items.filter((item) => item.gate && item.verdict === "N").map((item) => item.id);
const perItem = rubric.scoring?.perItem ?? 5;

const output = {
  generatedAt: new Date().toISOString(),
  rubric: "rubric.json",
  total: items.length,
  autoChecked: items.length - manualItems.length,
  manual: manualItems.map((item) => item.id),
  verdictY: yCount,
  verdictN: failedItems.map((item) => item.id),
  autoScore: yCount * perItem,
  gatesFailed: gateFailed,
  autoPassed: failedItems.length === 0 && gateFailed.length === 0,
  items
};

fs.writeFileSync(path.join(root, "verification/rubric-score.json"), JSON.stringify(output, null, 2) + "\n");

const lines = [`RUBRIC total=${output.total} auto_checked=${output.autoChecked} auto_Y=${output.verdictY} auto_N=${output.verdictN.length} manual=${output.manual.length}`];
for (const item of items) {
  lines.push(`${item.id} ${item.verdict} [${item.layer}${item.gate ? ",gate" : ""}] ${item.title}`);
}
if (manualItems.length) lines.push(`MANUAL_ITEMS ${manualItems.map((item) => item.id).join(",")} (需截图/人工确认)`);
fs.writeFileSync(path.join(root, "verification/rubric-score.log"), lines.join("\n") + "\n");
console.log(lines.join("\n"));
if (!output.autoPassed) {
  console.error(`AUTO RUBRIC FAILED: ${failedItems.map((item) => item.id).join(",")}`);
  process.exitCode = 1;
}
