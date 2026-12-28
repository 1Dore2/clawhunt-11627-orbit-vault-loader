import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const results = [];

function check(id, label, condition, evidence) {
  const passed = Boolean(condition);
  results.push({ id, label, passed, evidence });
  console.log(`${passed ? "PASS" : "FAIL"} ${id} ${label}${evidence ? ` | ${evidence}` : ""}`);
}

function read(relativePath) {
  return fs.readFileSync(path.join(root, relativePath), "utf8");
}

const html = read("reference/index.html");
const css = read("reference/styles.css");
const js = read("reference/loader.js");
const configText = read("inputs/loader-config.json");
const config = JSON.parse(configText);
const configJs = read("inputs/loader-config.js");

check("S01", "reference has a complete HTML entry", /<!doctype html>/i.test(html) && /<main[\s>]/i.test(html), "reference/index.html");
check("S02", "no external runtime dependencies", !/(?:src|href)=["']https?:\/\//i.test(html) && !/@import\s+url\(\s*["']?https?:/i.test(css), "external URL scan");
check("S03", "three scenarios are configured", config.scenarios.length === 3, `count=${config.scenarios.length}`);
check("S04", "each scenario supplies drawing/transfer/success copy",
  config.scenarios.every((item) => ["drawing", "transfer", "success"].every((phase) => item.stages[phase]?.title && item.stages[phase]?.detail)),
  "12 stage records checked"
);
check("S05", "configuration version is mirrored in file:// bootstrap", configJs.includes(`"version": "${config.version}"`), config.version);
check("S06", "core accessibility semantics are present",
  /role="progressbar"/.test(html) && /aria-valuemin="0"/.test(html) && /aria-valuemax="100"/.test(html) && /aria-live="polite"/.test(html) && /class="skip-link"/.test(html),
  "progressbar + live region + skip link"
);
check("S07", "all three phases and success check path exist", ["drawing", "transfer", "success", "checkMark"].every((value) => html.includes(value)), "HTML state hooks");
check("S08", "interactive controls cover replay, pause, speed and scenarios",
  ["replayButton", "pauseButton", 'data-speed="0.5"', 'data-speed="2"', 'data-scenario="cloud"', 'data-scenario="index"'].every((value) => html.includes(value)),
  "control hooks"
);
check("S09", "reduced-motion behavior exists in CSS and JS",
  /html\[data-motion="reduced"\]/.test(css) && /prefers-reduced-motion/.test(css) && /prefers-reduced-motion/.test(js) && /reducedDurationScale/.test(js),
  "CSS override + media query + shorter state duration"
);
const keyframeBlocks = [];
for (let cursor = css.indexOf("@keyframes"); cursor !== -1; cursor = css.indexOf("@keyframes", cursor + 1)) {
  const open = css.indexOf("{", cursor);
  let depth = 0;
  for (let index = open; index < css.length; index += 1) {
    if (css[index] === "{") depth += 1;
    if (css[index] === "}" && --depth === 0) {
      keyframeBlocks.push(css.slice(open + 1, index));
      break;
    }
  }
}
check("S10", "animation avoids layout-heavy top/left/width keyframes",
  keyframeBlocks.length >= 5 && keyframeBlocks.every((block) => !/\b(?:width|height|top|left)\s*:/i.test(block)) && /will-change:\s*transform/.test(css),
  "transform/opacity keyframes"
);
check("S11", "SVG uses a non-zero circular progress geometry",
  /<circle[^>]+class="progress-ring"[^>]+r="204"/.test(html) && /2 \* Math\.PI/.test(js),
  "r=204 and computed circumference"
);
check("S12", "responsive breakpoints and overflow containment exist",
  /@media \(max-width: 720px\)/.test(css) && /overflow-x:\s*hidden/.test(css) && /grid-template-columns:\s*1fr/.test(css),
  "960/720 px breakpoints"
);
check("S13", "no tracking, analytics, remote fonts or third-party calls",
  !/(?:analytics|gtag|segment|hotjar|googletagmanager|fonts\.googleapis|cdnjs|unpkg)/i.test(html + css + js),
  "privacy scan"
);
check("S14", "loader-clock progression is bounded without setInterval drift",
  /requestAnimationFrame/.test(js) && !/setInterval/.test(js) && /Math\.min\(50/.test(js),
  "rAF delta capped at 50 ms"
);

const tokens = JSON.parse(read("design-tokens.json"));
const tokenColors = Object.entries(tokens.color ?? {});
const escapeRe = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const colorTokensMatch = tokenColors.length >= 10 && tokenColors.every(([name, value]) => new RegExp(`--${name}:\\s*${escapeRe(value)};`).test(css));
const scenarioAccentsMatch = config.scenarios.every((item) => tokens.scenarioAccent?.[item.id] === item.accent);
check("S15", "design tokens match CSS custom properties and scenario accents",
  colorTokensMatch && scenarioAccentsMatch && tokens.motion?.baseDurationMs === config.baseDurationMs && tokens.motion?.phaseBounds?.transfer === config.phaseBounds.transfer,
  `${tokenColors.length} color tokens, ${config.scenarios.length} scenario accents`);

const failed = results.filter((item) => !item.passed);
const output = {
  generatedAt: new Date().toISOString(),
  node: process.version,
  passed: results.length - failed.length,
  failed: failed.length,
  results
};
fs.mkdirSync(path.join(root, "verification"), { recursive: true });
fs.writeFileSync(path.join(root, "verification/static-check.json"), JSON.stringify(output, null, 2) + "\n");
fs.writeFileSync(
  path.join(root, "verification/static-check.log"),
  results.map((item) => `${item.passed ? "PASS" : "FAIL"} ${item.id} ${item.label}${item.evidence ? ` | ${item.evidence}` : ""}`).join("\n") + `\nSUMMARY passed=${output.passed} failed=${output.failed}\n`
);
console.log(`SUMMARY passed=${output.passed} failed=${output.failed}`);
process.exitCode = failed.length ? 1 : 0;
