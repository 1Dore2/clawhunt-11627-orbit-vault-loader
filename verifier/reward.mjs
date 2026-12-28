import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const readJson = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));

const rubric = readJson("rubric.json");
const score = readJson("verification/rubric-score.json");

const items = score.items ?? [];
const total = items.length;
const auto = items.filter((item) => item.verdict !== "manual");
const y = items.filter((item) => item.verdict === "Y").length;
const n = items.filter((item) => item.verdict === "N").length;
const manual = items.filter((item) => item.verdict === "manual").map((item) => item.id);
const gateFailed = items.filter((item) => item.gate && item.verdict === "N").map((item) => item.id);
const gateManual = items.filter((item) => item.gate && item.verdict === "manual").map((item) => item.id);
const gateOk = gateFailed.length === 0;
const round = (value) => Math.round(value * 10000) / 10000;

const rewardAuto = auto.length ? auto.filter((item) => item.verdict === "Y").length / auto.length : 0;
const rewardConservative = gateOk ? y / total : 0;
const rewardIfManualPass = gateOk ? (y + manual.length) / total : 0;

const output = {
  generatedAt: new Date().toISOString(),
  source: "verification/rubric-score.json",
  rubric: "rubric.json",
  perItem: rubric.scoring?.perItem ?? 5,
  total,
  autoChecked: auto.length,
  verdictY: y,
  verdictN: n,
  manual,
  gatesFailed: gateFailed,
  gatesManual: gateManual,
  reward_auto_scope: round(rewardAuto),
  reward_conservative: round(rewardConservative),
  reward_if_manual_pass: round(rewardIfManualPass),
  reward_zeroed_by_gate: gateOk ? null : (gateFailed[0] ?? null),
  formula: "reward_auto_scope = Y/autoChecked; reward_conservative = Y/total (manual counted as 0); reward_if_manual_pass = (Y+manual)/total; any gate N zeroes reward_conservative and reward_if_manual_pass"
};

fs.writeFileSync(path.join(root, "verification/reward.json"), JSON.stringify(output, null, 2) + "\n");
fs.writeFileSync(
  path.join(root, "verification/reward.log"),
  `REWARD conservative=${output.reward_conservative} auto_scope=${output.reward_auto_scope} if_manual_pass=${output.reward_if_manual_pass} auto=${output.autoChecked}/${output.total} manual=${manual.join(",") || "none"} gate_failed=${gateFailed.join(",") || "none"}\n`
);
console.log(`REWARD conservative=${output.reward_conservative} auto_scope=${output.reward_auto_scope} manual=${manual.join(",") || "none"} gate_failed=${gateFailed.join(",") || "none"}`);
if (!gateOk) process.exitCode = 1;
