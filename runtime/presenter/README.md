# CIF Presenter Intelligence Studio — Reusable Runtime Modules (`v2.0`)

Domain-agnostic, offline-first dual-screen presentation and adaptive speaker intelligence runtime for **CIF Slides** decks.

## Architecture (7 Reusable Modules)

| Module | File | Responsibility |
| --- | --- | --- |
| **Session State Protocol** | `cif-presenter-protocol.js` | Canonical 15-field sync envelope (`sessionId`, `deckVersion`, `runtimeVersion`, `activeBeatId`, `beatIndex`, `activeSceneId`, `transitionState`, `playbackState`, `sceneElapsedTime`, `cueProgress`, `sequenceNumber`, `timestamp`, `commandId`, `acknowledgement`, `connectionHealth`), monotonic sequence validation, command ID generation, and rolling latency telemetry. |
| **Dual Display & Sync Controller** | `cif-presenter-sync.js` | Audience-authoritative command flow with explicit `cif:cmdAck`, rapid-click anti-skip guard, `1200ms` heartbeat + instant `beforeunload` disconnect detection, non-resetting beat snapshot recovery, Audience Blackout & Audio Mute control, and progressive `getScreenDetails()` Window Management with honest fallback. |
| **Audience Confidence Monitor** | `cif-presenter-monitor.js` | Strict truthful source classification (`LIVE_CAPTURE`, `SYNCHRONIZED_SIMULATION`, `STATIC_PREVIEW`, `STALE_PREVIEW`), opt-in `getDisplayMedia({ audio: false })`, frame age tracking, and adaptive quality tiers protecting Audience 60 FPS first. |
| **Pronunciation Engine** | `cif-presenter-pronunciation.js` | Word-aligned inline ruby renderer supporting 5 modes (`DIFFICULT_ONLY` default, `ENGLISH_ONLY`, `FULL_PRONUNCIATION`, `IPA_MODE`, plus independent `showVi` toggle) with stressed-syllable highlighting and explicit approximation disclosure. |
| **Adaptive Teleprompter & Smart Cues** | `cif-presenter-teleprompter.js` | Runtime-linked 6-state Smart Cue System (`WAIT`, `SPEAK`, `EMPHASIZE`, `HOLD`, `CLICK`, `RECOVER`), 3 speaking modes (`GUIDED`, `NATURAL`, `REHEARSAL`), and honest pacing (`MANUAL` default, explicitly labeled `ESTIMATED_PACING`, opt-in `VOICE_TRACKING` that never auto-advances slides). |
| **Presentation Recovery System** | `cif-presenter-recovery.js` | Unified non-resetting stage & script rescue (Reconnect Audience preserving exact beat, Resync Beat, Jump to Beat, Blackout, Audio Mute, and 5-part offline "Forgot My Line" packet). |
| **Broadcast UI & Rehearsal Studio** | `cif-presenter-cockpit.js`, `cif-presenter-cockpit.css`, `cif-presenter-rehearsal.js`, `cif-presenter-coach.js`, `cif-presenter-timing.js`, `cif-presenter-speech-tracker.js` | Calm 4-zone broadcast layout (`46%` 16:9 confidence monitor, inline-ruby teleprompter, 5-control stage dock, slide-over Settings Drawer, 5-Step Dual-Screen Setup Wizard, and strictly isolated Rehearsal TTS listening). |

## Integrating Into Any New CIF Slides Deck

1. Author a `presenter-data.js` exporting `window.CIF_PRESENTER_DATA` (or omit it to use automatic manifest fallback via `CIFPresenterSchema`).
2. Add `"presenter_data_file": "presenter-data.js"` to `deck.manifest.json`.
3. Include `presenter.html` and `rehearsal.html` loading `runtime/presenter/cif-presenter-*.js` in dependency order (starting with `cif-presenter-schema.js` and `cif-presenter-protocol.js`).
4. Build with `node tools/cif.mjs build projects/<slug>` so Audience Stage includes the authoritative `cif:cmdAck` + `cif:syncState` + `cif:heartbeat` runtime.
