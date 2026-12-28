import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import process from "node:process";
import { spawn } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const verificationDir = path.join(root, "verification");
fs.mkdirSync(verificationDir, { recursive: true });

const cdpBase = process.env.CHROME_CDP ?? "http://127.0.0.1:9222";
const chromePath = process.env.CHROME_PATH ?? "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const profilePath = process.env.CHROME_PROFILE ?? path.join(os.tmpdir(), "orbit-loader-cdp-profile");
const targetUrl = pathToFileURL(path.join(root, "reference/index.html")).href;
const runUrl = `${targetUrl}?verifier=${Date.now()}`;
const logs = [];
const checks = [];
let launchedHere = false;

function log(line) {
  logs.push(line);
  console.log(line);
}

function assert(id, label, condition, evidence = "") {
  const passed = Boolean(condition);
  checks.push({ id, label, passed, evidence });
  log(`${passed ? "PASS" : "FAIL"} ${id} ${label}${evidence ? ` | ${evidence}` : ""}`);
  if (!passed) throw new Error(`${id} failed: ${label}`);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function cdpVersion() {
  const response = await fetch(`${cdpBase}/json/version`, { signal: AbortSignal.timeout(1500) });
  if (!response.ok) throw new Error(`CDP HTTP ${response.status}`);
  return response.json();
}

async function ensureChrome() {
  try {
    return await cdpVersion();
  } catch {
    if (process.platform !== "win32" || !fs.existsSync(chromePath)) {
      throw new Error(`No CDP endpoint at ${cdpBase}; set CHROME_CDP and start Chrome with --remote-debugging-port`);
    }
    fs.mkdirSync(profilePath, { recursive: true });
    const args = [
      "--headless=new",
      "--remote-debugging-port=9222",
      `--user-data-dir=${profilePath}`,
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-background-networking",
      "--disable-component-update",
      "--disable-sync",
      "--disable-extensions",
      "about:blank"
    ];
    const child = spawn(chromePath, args, { detached: false, stdio: "ignore", windowsHide: true });
    child.unref();
    launchedHere = true;
    for (let attempt = 0; attempt < 30; attempt += 1) {
      await sleep(200);
      try {
        return await cdpVersion();
      } catch {
        // Keep polling until Chrome opens the endpoint.
      }
    }
    throw new Error("Chrome started but CDP did not become ready within 6 seconds");
  }
}

class CdpClient {
  constructor(webSocketUrl) {
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
    this.socket = new WebSocket(webSocketUrl);
    this.ready = new Promise((resolve, reject) => {
      this.socket.addEventListener("open", () => resolve(), { once: true });
      this.socket.addEventListener("error", () => reject(new Error("CDP WebSocket failed")), { once: true });
    });
    this.socket.addEventListener("message", (event) => {
      const message = JSON.parse(String(event.data));
      if (message.id) {
        const pending = this.pending.get(message.id);
        if (!pending) return;
        this.pending.delete(message.id);
        if (message.error) pending.reject(new Error(`${pending.method}: ${message.error.message}`));
        else pending.resolve(message.result ?? {});
        return;
      }
      const callbacks = this.listeners.get(message.method) ?? [];
      callbacks.forEach((callback) => callback(message.params ?? {}));
    });
  }

  async connect() {
    await this.ready;
    return this;
  }

  on(method, callback) {
    const callbacks = this.listeners.get(method) ?? [];
    callbacks.push(callback);
    this.listeners.set(method, callbacks);
  }

  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject, method });
      this.socket.send(JSON.stringify({ id, method, params }));
    });
  }

  close() {
    this.socket.close();
  }
}

async function evaluate(client, expression) {
  const result = await client.send("Runtime.evaluate", {
    expression,
    awaitPromise: true,
    returnByValue: true,
    userGesture: true
  });
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.text || "Runtime.evaluate exception");
  }
  return result.result.value;
}

async function waitFor(client, expression, timeoutMs = 7000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (await evaluate(client, expression)) return Date.now() - started;
    await sleep(80);
  }
  throw new Error(`Timed out waiting for: ${expression}`);
}

async function screenshot(client, filename) {
  const capture = await client.send("Page.captureScreenshot", {
    format: "png",
    fromSurface: true,
    captureBeyondViewport: false
  });
  fs.writeFileSync(path.join(verificationDir, filename), Buffer.from(capture.data, "base64"));
}

let browser;
let client;
try {
  browser = await ensureChrome();
  log(`BROWSER ${browser.Browser} PLATFORM ${process.platform}`);

  const response = await fetch(`${cdpBase}/json/new?${encodeURIComponent(runUrl)}`, { method: "PUT" });
  if (!response.ok) throw new Error(`Unable to create CDP page: HTTP ${response.status}`);
  const target = await response.json();
  client = await new CdpClient(target.webSocketDebuggerUrl).connect();

  const pageErrors = [];
  const consoleErrors = [];
  client.on("Runtime.exceptionThrown", (event) => pageErrors.push(event.exceptionDetails?.text ?? "unknown exception"));
  client.on("Runtime.consoleAPICalled", (event) => {
    if (event.type === "error") consoleErrors.push(event.args.map((arg) => arg.value ?? arg.description).join(" "));
  });
  await client.send("Runtime.enable");
  await client.send("Page.enable");
  await client.send("Log.enable");
  await client.send("Network.enable");
  await client.send("Network.setCacheDisabled", { cacheDisabled: true });
  await client.send("Emulation.setDeviceMetricsOverride", {
    width: 1440,
    height: 1000,
    deviceScaleFactor: 1,
    mobile: false
  });
  await client.send("Page.navigate", { url: runUrl });
  await client.send("Page.bringToFront");
  await waitFor(client, "document.readyState === 'complete' && !!document.querySelector('#loader-card')", 5000);
  await sleep(180);

  const initial = await evaluate(client, `({
    scenario: document.querySelector('#loader-card').dataset.scenario,
    scenarioIndex: [...document.querySelectorAll('[data-scenario]')].findIndex((el) => el.getAttribute('aria-selected') === 'true'),
    phase: document.querySelector('#loader-card').dataset.phase,
    role: document.querySelector('#progressTrack').getAttribute('role'),
    percent: Number(document.querySelector('#progressValue').textContent),
    configLoaded: typeof globalThis.ORBIT_LOADER_CONFIG,
    scripts: document.scripts.length,
    visibility: document.visibilityState
  })`);
  if (pageErrors.length) log(`PAGE_ERRORS ${pageErrors.join(" | ")}`);
  assert("B01", "file:// page boots without a server", initial.scenario === "cloud" && initial.scenarioIndex === 0, JSON.stringify(initial));
  assert("B02", "initial drawing phase begins automatically", ["drawing", "transfer"].includes(initial.phase), `phase=${initial.phase}`);
  assert("B03", "progressbar role and numeric progress are live", initial.role === "progressbar" && initial.percent >= 0, `percent=${initial.percent}`);

  await evaluate(client, `document.querySelector('[data-speed="2"]').click()`);
  const successMs = await waitFor(client, `document.querySelector('#loader-card').dataset.phase === 'success' && document.querySelector('#progressValue').textContent === '100' && document.querySelector('#pauseButton').disabled`, 5000);
  const success = await evaluate(client, `({
    percent: document.querySelector('#progressValue').textContent,
    ariaNow: document.querySelector('#progressTrack').getAttribute('aria-valuenow'),
    pauseDisabled: document.querySelector('#pauseButton').disabled,
    chip: document.querySelector('#stateChipText').textContent
  })`);
  assert("B04", "transfer completes into success state", success.percent === "100" && success.ariaNow === "100", JSON.stringify(success));
  assert("B05", "success state is explicitly exposed", success.pauseDisabled && success.chip.includes("完成"), `chip=${success.chip}`);
  log(`METRIC success_reached_after_ms=${successMs}`);

  await evaluate(client, `document.querySelector('#replayButton').click()`);
  await waitFor(client, `document.querySelector('#loader-card').dataset.phase !== 'success'`, 1200);
  await sleep(160);
  await evaluate(client, `document.querySelector('#pauseButton').click()`);
  const pausedA = await evaluate(client, `Number(document.querySelector('#progressValue').textContent)`);
  await sleep(360);
  const pausedB = await evaluate(client, `Number(document.querySelector('#progressValue').textContent)`);
  assert("B06", "pause holds progress", pausedA === pausedB, `${pausedA} -> ${pausedB}`);
  await evaluate(client, `document.querySelector('#pauseButton').click()`);
  await sleep(360);
  const resumed = await evaluate(client, `Number(document.querySelector('#progressValue').textContent)`);
  assert("B07", "resume continues from the held position", resumed > pausedB, `${pausedB} -> ${resumed}`);

  await evaluate(client, `document.querySelector('[data-scenario="export"]').click()`);
  const exportState = await evaluate(client, `({
    scenario: document.querySelector('#loader-card').dataset.scenario,
    selected: document.querySelector('[data-scenario="export"]').getAttribute('aria-selected'),
    title: document.querySelector('#statusTitle').textContent,
    accent: getComputedStyle(document.querySelector('#loader-card')).getPropertyValue('--accent').trim()
  })`);
  assert("B08", "scenario tab changes content and palette", exportState.scenario === "export" && exportState.selected === "true" && exportState.accent === "#ffb45f", JSON.stringify(exportState));

  await evaluate(client, `document.querySelector('[data-motion-choice="reduced"]').click()`);
  const reduced = await evaluate(client, `({
    mode: document.documentElement.dataset.motion,
    orbitAnimation: getComputedStyle(document.querySelector('.orbit-a')).animationName,
    pulseAnimation: getComputedStyle(document.querySelector('.ring-one')).animationName,
    pressed: document.querySelector('[data-motion-choice="reduced"]').getAttribute('aria-pressed'),
    duration: document.querySelector('#durationFact').textContent
  })`);
  assert("B09", "reduced mode removes orbit and pulse animations", reduced.mode === "reduced" && reduced.orbitAnimation === "none" && reduced.pulseAnimation === "none", JSON.stringify(reduced));
  assert("B10", "reduced mode shortens the state sequence", reduced.duration.endsWith(" s") && Number.parseFloat(reduced.duration) < 5.2, `duration=${reduced.duration}`);

  await evaluate(client, `
    document.querySelector('[data-motion-choice="full"]').click();
    document.querySelector('[data-scenario="cloud"]').click();
    document.querySelector('[data-speed="0.5"]').click();
    document.querySelector('#replayButton').click();
    document.querySelector('#loader-card').scrollIntoView({ block: 'start' });
  `);
  await waitFor(client, `document.querySelector('#loader-card').dataset.phase === 'transfer'`, 4500);
  await sleep(350);
  await screenshot(client, "loader-desktop-transfer.png");

  const frameStats = await evaluate(client, `new Promise((resolve) => {
    const deltas = [];
    let previous;
    function sample(timestamp) {
      if (previous !== undefined) deltas.push(timestamp - previous);
      previous = timestamp;
      if (deltas.length < 120) requestAnimationFrame(sample);
      else {
        const sorted = [...deltas].sort((a, b) => a - b);
        const p95 = sorted[Math.floor(sorted.length * 0.95)];
        resolve({
          frames: deltas.length,
          averageFps: 1000 / (deltas.reduce((sum, value) => sum + value, 0) / deltas.length),
          p95Ms: p95,
          maxMs: Math.max(...deltas)
        });
      }
    }
    requestAnimationFrame(sample);
  })`);
  log(`METRIC raf_frames=${frameStats.frames} average_fps=${frameStats.averageFps.toFixed(2)} p95_ms=${frameStats.p95Ms.toFixed(2)} max_ms=${frameStats.maxMs.toFixed(2)}`);
  assert("B11", "animation loop sustains the 60 fps target", frameStats.averageFps >= 55 && frameStats.p95Ms <= 25, `avg=${frameStats.averageFps.toFixed(2)} p95=${frameStats.p95Ms.toFixed(2)}ms`);

  await client.send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: true
  });
  await evaluate(client, `
    document.querySelector('[data-speed="2"]').click();
    document.querySelector('#replayButton').click();
    document.querySelector('#loader-card').scrollIntoView({ block: 'start' });
  `);
  await waitFor(client, `document.querySelector('#loader-card').dataset.phase === 'success' && document.querySelector('#progressValue').textContent === '100' && document.querySelector('#pauseButton').disabled`, 4500);
  const mobile = await evaluate(client, `({
    innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    columns: getComputedStyle(document.querySelector('.side-panel')).gridTemplateColumns,
    cardRight: document.querySelector('#loader-card').getBoundingClientRect().right
  })`);
  assert("B12", "mobile layout has no horizontal overflow", mobile.scrollWidth <= mobile.innerWidth + 1 && mobile.cardRight <= mobile.innerWidth + 1, JSON.stringify(mobile));
  await screenshot(client, "loader-mobile-success.png");

  await client.send("Emulation.setDeviceMetricsOverride", {
    width: 768,
    height: 1024,
    deviceScaleFactor: 1,
    mobile: false
  });
  await evaluate(client, `window.scrollTo(0, 0)`);
  const tablet = await evaluate(client, `({
    innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    workbenchColumns: getComputedStyle(document.querySelector('.workbench')).gridTemplateColumns,
    sideColumns: getComputedStyle(document.querySelector('.side-panel')).gridTemplateColumns
  })`);
  assert("B13", "tablet layout switches to the one-column workbench", tablet.scrollWidth <= tablet.innerWidth + 1 && tablet.workbenchColumns.split(" ").length === 1, JSON.stringify(tablet));

  await client.send("Emulation.setDeviceMetricsOverride", {
    width: 1440,
    height: 1000,
    deviceScaleFactor: 1,
    mobile: false
  });
  await evaluate(client, `document.querySelector('#replayButton').click()`);
  await sleep(120);
  const replayState = await evaluate(client, `({
    percent: Number(document.querySelector('#progressValue').textContent),
    phase: document.querySelector('#loader-card').dataset.phase,
    pauseDisabled: document.querySelector('#pauseButton').disabled
  })`);
  assert("B16", "replay restarts the sequence from the beginning", replayState.percent <= 25 && replayState.phase !== "success" && replayState.pauseDisabled === false, JSON.stringify(replayState));

  const speedStates = {};
  for (const rate of ["0.5", "1", "2"]) {
    await evaluate(client, `document.querySelector('[data-speed="${rate}"]').click()`);
    speedStates[rate] = await evaluate(client, `({
      fact: document.querySelector('#durationFact').textContent,
      pressed: [...document.querySelectorAll('[data-speed]')].filter((b) => b.getAttribute('aria-pressed') === 'true').length,
      active: document.querySelector('[data-speed="${rate}"]').getAttribute('aria-pressed')
    })`);
  }
  assert("B17", "speed control exposes three exclusive rates", speedStates["0.5"].fact === "10.4 s" && speedStates["1"].fact === "5.2 s" && speedStates["2"].fact === "2.6 s" && speedStates["0.5"].pressed === 1 && speedStates["1"].pressed === 1 && speedStates["2"].pressed === 1 && speedStates["2"].active === "true", JSON.stringify(speedStates));

  const keyboard = await evaluate(client, `(() => {
    document.querySelector('[data-scenario="cloud"]').click();
    const first = document.querySelector('[data-scenario="cloud"]');
    first.focus();
    first.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    return {
      selected: [...document.querySelectorAll('[role="tab"][data-scenario]')].map((b) => b.getAttribute('aria-selected')),
      focused: document.activeElement?.dataset?.scenario ?? null
    };
  })()`);
  assert("B18", "keyboard arrows move scenario selection", keyboard.selected.join(",") === "false,true,false" && keyboard.focused === "export", JSON.stringify(keyboard));

  const monotonic = await evaluate(client, `new Promise((resolve) => {
    document.querySelector('[data-speed="1"]').click();
    document.querySelector('#replayButton').click();
    const samples = [];
    const timer = setInterval(() => {
      samples.push(Number(document.querySelector('#progressValue').textContent));
      if (samples.length >= 30) {
        clearInterval(timer);
        resolve({
          min: Math.min(...samples),
          max: Math.max(...samples),
          monotonic: samples.every((value, index) => index === 0 || value >= samples[index - 1]),
          first: samples.slice(0, 5)
        });
      }
    }, 100);
  })`);
  assert("B19", "progress is monotonic during a single run", monotonic.monotonic && monotonic.max > monotonic.min, JSON.stringify(monotonic));

  assert("B14", "page produced no uncaught runtime errors", pageErrors.length === 0, pageErrors.join("; "));
  assert("B15", "page produced no console errors", consoleErrors.length === 0, consoleErrors.join("; "));
  log(`SUMMARY passed=${checks.length} failed=0`);
} catch (error) {
  log(`ERROR ${error.stack ?? error}`);
  process.exitCode = 1;
} finally {
  if (client) {
    try {
      await client.send("Page.close");
    } catch {
      // Page may already be closed after a failed navigation.
    }
    client.close();
  }
  if (launchedHere) {
    // Do not stop a shared profile that was already serving CDP.
    for (const target of await (await fetch(`${cdpBase}/json/list`)).json().catch(() => [])) {
      if (target.type === "browser") break;
    }
  }
  const output = {
    generatedAt: new Date().toISOString(),
    browser: browser?.Browser ?? null,
    protocol: browser?.["Protocol-Version"] ?? null,
    passed: checks.filter((item) => item.passed).length,
    failed: checks.filter((item) => !item.passed).length + (process.exitCode ? 1 : 0),
    checks
  };
  fs.writeFileSync(path.join(verificationDir, "browser-check.json"), JSON.stringify(output, null, 2) + "\n");
  fs.writeFileSync(path.join(verificationDir, "browser-check.log"), logs.join("\n") + "\n");
}
