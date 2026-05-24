# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

NeuroProfile is a local-first, static HTML/JS application for pediatric neuropsychological scoring and report generation. It targets neuropsychologists in French-speaking Switzerland. Currently supports WISC-V (French version); future phases will add NEPSY-II, CMS, TEA-Ch, and other batteries.

All UI text and clinical terminology is in French. The app runs entirely in the browser — no server, no build step, no npm.

## Running the App

Open `index.html` directly in a browser (file:// protocol works). No dev server needed.

For development with live reload, any static file server works:
```
python3 -m http.server 8000
```

## Architecture

The app is vanilla JS with no framework or bundler. Script load order matters (defined in `index.html`):

1. **`js/wisc5.js`** — `WISC5` object: test definitions (subtests, indices, composites), scoring logic (percentiles, qualifiers, confidence intervals), discrepancy analysis, scatter computation. This is the domain model.
2. **`js/charts.js`** — `Charts` object: Chart.js bar charts for indices and subtests, with normative band overlays. Provides `getIndicesChartImage()` / `getSubtestsChartImage()` for export.
3. **`js/interpretation.js`** — `Interpretation` object: rule-based text generation producing clinical interpretation HTML (global functioning, per-index analysis, dissociations, clinical hypotheses).
4. **`js/export.js`** — `Export` object: Word export via docx.js (tables, embedded chart images, formatted interpretation text). PDF export via `window.print()`.
5. **`js/app.js`** — Orchestrator: DOM initialization, event wiring, data collection from inputs, calls to the above modules.

Vendored libraries in `lib/` (no CDN):
- Chart.js (UMD)
- docx.js (UMD) — Word document generation
- FileSaver.js — triggers browser download

## Domain Conventions

- **Subtest scores**: M=10, SD=3, range 1–19
- **Index/composite scores**: M=100, SD=15, range 40–160
- **Discrepancy thresholds**: ≥23 pts = significant (rare), ≥15 pts = notable
- **Intra-index heterogeneity**: ≥5 pts between subtests within same index
- **Confidence intervals**: approximated with average SEM of 4.5 (not exact per-index values)

## Key Design Decisions

- No conversion from raw scores to standard scores — the clinician enters pre-scored standard scores from Q-global or manual tables.
- The interpretation text is a draft meant to be edited by the clinician before export (`contenteditable` div).
- Data is ephemeral: nothing is saved between page refreshes. No localStorage, no backend.
- All scoring qualifiers and clinical text use official French WISC-V terminology.

## Adding a New Test Battery

To add a new battery (e.g., NEPSY-II), follow the WISC-V pattern:
1. Create `js/<battery>.js` with subtest/index definitions and scoring logic
2. Add chart rendering support in `charts.js`
3. Add interpretation rules in `interpretation.js` or a new interpretation module
4. Add score entry UI section in `index.html`
5. Wire it into `app.js` orchestration
6. Add the `<script>` tag in `index.html` before `app.js`
