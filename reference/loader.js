(() => {
  "use strict";

  const fallbackConfig = {
    baseDurationMs: 5200,
    reducedDurationScale: 0.55,
    phaseBounds: { drawing: 0.25, transfer: 0.8, success: 1 },
    scenarios: []
  };
  const config = globalThis.ORBIT_LOADER_CONFIG ?? fallbackConfig;
  const scenarios = config.scenarios;
  if (!scenarios.length) throw new Error("Orbit Vault: loader-config.js is required");

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const els = {
    html: document.documentElement,
    card: $("#loader-card"),
    ring: $("#progressRing"),
    stateChip: $("#stateChipText"),
    statusTitle: $("#statusTitle"),
    taskLabel: $("#taskLabel"),
    detail: $("#statusDetail"),
    metric: $("#metricLabel"),
    percent: $("#progressValue"),
    track: $("#progressTrack"),
    fill: $("#progressFill"),
    session: $("#sessionLabel"),
    replay: $("#replayButton"),
    pause: $("#pauseButton"),
    pauseLabel: document.querySelector("#pauseButton span"),
    speedButtons: $$("[data-speed]"),
    scenarioButtons: $$('[role="tab"][data-scenario]'),
    motionButtons: $$("[data-motion-choice]"),
    motionTitle: $("#motionTitle"),
    motionNote: $("#motionNote"),
    durationFact: $("#durationFact"),
    sizeFact: $("#sizeFact"),
    sceneFact: $("#sceneFact"),
    liveRegion: $("#liveRegion"),
    phaseRows: $$("[data-phase-step]")
  };

  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  const state = {
    scenarioIndex: 0,
    speed: 1,
    paused: false,
    reduced: media.matches,
    motionOverride: false,
    phase: "idle",
    elapsed: 0,
    lastTimestamp: 0,
    frameRequest: 0,
    lastPercent: -1,
    ringLength: 0,
    completed: false
  };

  const ringRadius = els.ring.r.baseVal.value;
  state.ringLength = 2 * Math.PI * ringRadius;
  els.ring.style.strokeDasharray = `${state.ringLength} ${state.ringLength}`;
  els.ring.style.strokeDashoffset = `${state.ringLength}`;

  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
  const smooth = (value) => {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  };

  function currentScenario() {
    return scenarios[state.scenarioIndex];
  }

  function setPhase(phase, announce = true) {
    if (state.phase === phase) return;
    state.phase = phase;
    els.card.dataset.phase = phase;

    const copy = currentScenario().stages[phase];
    if (copy) {
      els.stateChip.textContent = copy.chip;
      els.statusTitle.textContent = copy.title;
      els.detail.textContent = copy.detail;
    }

    const order = ["drawing", "transfer", "success"];
    const currentIndex = order.indexOf(phase);
    els.phaseRows.forEach((row) => {
      const rowIndex = order.indexOf(row.dataset.phaseStep);
      row.classList.toggle("is-active", rowIndex === currentIndex);
      row.classList.toggle("is-done", phase === "success" || rowIndex < currentIndex);
    });

    if (announce && copy) {
      els.liveRegion.textContent = `${copy.chip}：${copy.title}`;
    }
  }

  function applyScenario(index, replay = true) {
    state.scenarioIndex = clamp(index, 0, scenarios.length - 1);
    const scenario = currentScenario();
    els.card.dataset.scenario = scenario.id;
    els.card.style.setProperty("--accent", scenario.accent);
    els.card.style.setProperty("--accent-soft", scenario.accentSoft);
    els.scenarioButtons.forEach((button, buttonIndex) => {
      const selected = buttonIndex === state.scenarioIndex;
      button.setAttribute("aria-selected", String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
    els.session.textContent = scenario.id.toUpperCase();
    els.taskLabel.textContent = scenario.eyebrow;
    els.metric.textContent = scenario.metric;
    els.durationFact.textContent = `${(duration() / 1000).toFixed(1)} s`;
    els.sizeFact.textContent = scenario.size;
    els.sceneFact.textContent = scenario.name;
    if (replay) replayAnimation();
  }

  function duration() {
    const scale = state.reduced ? config.reducedDurationScale : 1;
    return config.baseDurationMs * scale;
  }

  function progressAt(ratio) {
    const drawEnd = config.phaseBounds.drawing;
    const transferEnd = config.phaseBounds.transfer;
    if (ratio < drawEnd) {
      return 18 * smooth(ratio / drawEnd);
    }
    if (ratio < transferEnd) {
      return 18 + 78 * smooth((ratio - drawEnd) / (transferEnd - drawEnd));
    }
    return 96 + 4 * smooth((ratio - transferEnd) / (1 - transferEnd));
  }

  function renderFrame(timestamp) {
    if (!state.lastTimestamp) state.lastTimestamp = timestamp;
    const delta = Math.min(50, timestamp - state.lastTimestamp);
    state.lastTimestamp = timestamp;

    if (!state.paused) {
      state.elapsed += delta * state.speed;
    }

    const total = duration();
    const ratio = clamp(state.elapsed / total);
    const progress = progressAt(ratio);

    const drawEnd = config.phaseBounds.drawing;
    const transferEnd = config.phaseBounds.transfer;
    const phase = ratio < drawEnd ? "drawing" : ratio < transferEnd ? "transfer" : "success";
    setPhase(phase);

    const percentage = Math.min(100, Math.round(progress));
    if (percentage !== state.lastPercent) {
      state.lastPercent = percentage;
      els.percent.textContent = String(percentage);
      els.track.setAttribute("aria-valuenow", String(percentage));
    }

    els.fill.style.transform = `scaleX(${(progress / 100).toFixed(4)})`;
    els.ring.style.strokeDashoffset = `${(state.ringLength * (1 - progress / 100)).toFixed(2)}`;

    if (ratio < 1) {
      state.frameRequest = requestAnimationFrame(renderFrame);
      return;
    }

    state.completed = true;
    state.paused = true;
    updatePauseButton();
    els.liveRegion.textContent = `${currentScenario().stages.success.title}，任务完成`;
  }

  function replayAnimation() {
    cancelAnimationFrame(state.frameRequest);
    state.elapsed = 0;
    state.lastTimestamp = 0;
    state.lastPercent = -1;
    state.paused = false;
    state.completed = false;
    setPhase("drawing");
    state.frameRequest = requestAnimationFrame(renderFrame);
    updatePauseButton();
  }

  function updatePauseButton() {
    els.pause.setAttribute("aria-pressed", String(state.paused));
    els.pauseLabel.textContent = state.completed ? "已结束" : state.paused ? "继续" : "暂停";
    els.pause.disabled = state.completed;
  }

  function togglePause() {
    if (state.completed) return;
    state.paused = !state.paused;
    state.lastTimestamp = 0;
    updatePauseButton();
    if (!state.paused) state.frameRequest = requestAnimationFrame(renderFrame);
  }

  function setSpeed(speed) {
    state.speed = speed;
    els.speedButtons.forEach((button) => {
      const active = Number(button.dataset.speed) === speed;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    els.durationFact.textContent = `${(duration() / speed / 1000).toFixed(1)} s`;
  }

  function setMotion(reduced, override = true) {
    state.reduced = reduced;
    state.motionOverride = override;
    els.html.dataset.motion = reduced ? "reduced" : "full";
    els.motionButtons.forEach((button) => {
      const active = (button.dataset.motionChoice === "reduced") === reduced;
      button.setAttribute("aria-pressed", String(active));
    });
    els.motionTitle.textContent = reduced ? "减少动效" : "完整动效";
    els.motionNote.textContent = reduced
      ? "关闭轨道旋转与脉冲，只保留阶段文字与进度反馈。"
      : "遵循系统的“减少动态效果”偏好。";
    els.durationFact.textContent = `${(duration() / state.speed / 1000).toFixed(1)} s`;
    replayAnimation();
  }

  els.replay.addEventListener("click", replayAnimation);
  els.pause.addEventListener("click", togglePause);
  els.speedButtons.forEach((button) => {
    button.addEventListener("click", () => setSpeed(Number(button.dataset.speed)));
  });
  els.scenarioButtons.forEach((button, index) => {
    button.addEventListener("click", () => applyScenario(index));
    button.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      const direction = event.key === "ArrowRight" ? 1 : -1;
      const next = (index + direction + scenarios.length) % scenarios.length;
      els.scenarioButtons[next].focus();
      applyScenario(next);
    });
  });
  els.motionButtons.forEach((button) => {
    button.addEventListener("click", () => setMotion(button.dataset.motionChoice === "reduced"));
  });
  media.addEventListener("change", (event) => {
    if (!state.motionOverride) setMotion(event.matches, false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.target.closest("button, a, input, select, textarea")) return;
    if (event.code === "Space") {
      event.preventDefault();
      togglePause();
    } else if (event.key.toLowerCase() === "r") {
      replayAnimation();
    }
  });

  state.phase = "idle";
  els.html.dataset.motion = state.reduced ? "reduced" : "full";
  els.motionButtons.forEach((button) => {
    const active = (button.dataset.motionChoice === "reduced") === state.reduced;
    button.setAttribute("aria-pressed", String(active));
  });
  applyScenario(0, false);
  replayAnimation();
})();
