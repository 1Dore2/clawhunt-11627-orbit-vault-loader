# ClawHunt #11627 — Orbit Vault Multi-stage Loader Task Package

A complete Visual Coding task about an SVG + CSS + JavaScript loading experience. The package contains an evolving client brief, original input assets, a runnable reference implementation, a 20-item binary rubric, provenance records, and repeatable checks.

## Run

No install or build step is required. Open `reference/index.html` directly, or serve the package:

```powershell
python -m http.server 8080
# http://127.0.0.1:8080/reference/
```

The implementation uses zero runtime dependencies and makes zero network calls.

## Verify

```powershell
node verifier/run-all.mjs
```

The suite checks static structure first, then uses Chrome DevTools Protocol on port 9222 with a temporary Chrome profile (override via `CHROME_PROFILE`). It validates file:// boot, the three-phase state machine, replay/pause/speed/scenario interactions, reduced motion, ARIA, responsive overflow, runtime errors, and a 120-frame animation sample.

## Deliverable map

- `task_prompt.md` — original request, v1 to v3
- `task_brief.md` — full specification
- `inputs/` — original storyboard, JSON config, visual direction
- `reference/` — runnable reference implementation
- `rubric.md` — 20 yes/no criteria across visual, functional, and quantitative categories
- `verifier/` and `verification/` — runnable checks and actual evidence
- `ACCEPTANCE_MATRIX.md` — buyer acceptance mapping
- `PROVENANCE.md`, `AI_TRAINING_GRANT.md`, `DATA_SHEET.md` — source and rights

Verified locally on Node.js 24, Python 3.12 (optional server), and Chrome 158 on Windows. Firefox and Safari were not executed; no cross-browser pass is claimed without a run.
