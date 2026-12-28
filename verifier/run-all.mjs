import { spawnSync } from "node:child_process";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));

for (const script of ["static-check.mjs", "browser-check.mjs", "rubric-score.mjs", "reward.mjs"]) {
  console.log(`\n== ${script} ==`);
  const result = spawnSync(process.execPath, [path.join(here, script)], { stdio: "inherit" });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

console.log("\nALL CHECKS PASSED");
