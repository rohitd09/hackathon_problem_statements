# Capabl 3D problem statements

Nine agentic AI problem statements as a small 3D world. Each problem has an animated story, a two-round game (by hand, then with RAG, Tools and Agent) and a result page that shows what students build.

The people, places and figures are fictional. The agent in the games follows a script; no AI model is called.

## Run

Needs Node 24 (tested with 24.18).

```
npm install
npm run dev
```

Useful addresses:

| Address | What it does |
|---|---|
| `#/support` | Opens one problem. Ids: support, early, placement, grievance, rti, panchayat, welfare, farmer, ngo |
| `?text` | Opens every problem as plain text, without stories or games |
| `?q=low` | Fixes the quality level: `low`, `medium` or `high` |
| `?debug` | Exposes `window.capabl` for the browser tests |

Put `?` options before the `#`, for example `/?q=low#/rti`.

## Build and deploy

```
npm run build
```

This type-checks and writes a static site to `dist/`. Upload the contents of `dist/` to any static host. Paths are relative, so it also works in a subfolder. No server code, environment variables or outside services are needed.

If your host builds from Git, use `npm run build` as the build command and `dist` as the output folder.

After the first load, all nine problems keep working without a connection. Reloading while offline is not supported.

## Change things

- **Text:** `src/content.ts` is generated from `reference/capabl-stories.html`. Edit the reference file, then run `npm run content`. A test fails if the two differ.
- **A game's tasks, timing, tutorial and wrong suggestion:** `src/problems/<id>/config.ts`.
- **A game's rules and scoring:** `src/problems/<id>/rules.ts`. No 3D code, so it can be unit tested.
- **A story's animation:** `src/problems/<id>/scene.ts`, one shot per paragraph.
- **Shared parts:** `src/shell/` (rounds, score, result), `src/engine/` (renderer, quality levels, paper models, sound), `src/world/` (the islands).

## Test

```
npm test                  # rules, scoring and exact text
npm run preview           # keep this running for the browser tests
sh tests/play.sh support  # plays one game by keyboard, mouse and touch
sh tests/full.sh          # everything, about 15 minutes
```

`play.sh` covers support, early, placement, panchayat, welfare, farmer and ngo. Grievance and RTI have their own scripts, `tests/check.mjs` and `tests/check-rti.mjs`; `full.sh` runs all of them.

Browser tests use the Chrome installed on your computer. Contact sheets need Python with Pillow. Screenshots go to `shots/`, which Git ignores. Close other heavy programs before measuring frame rates.
