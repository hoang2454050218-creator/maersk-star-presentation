# CIF Slides — Flagship Mobile Experience Layer (`runtime/mobile/`)

Reusable responsive presentation architecture for CIF Slides decks (reference implementation: `projects/maersk-star-solo-definitive`).

## Architectural Principles

1. **Single Runtime, Single Canonical Data Source:** Desktop, Portrait Mobile, Landscape Cinema, Tablet, Mobile Presenter, and Mobile Rehearsal all operate on the same `runtime/cif-runtime.js` orchestrator, `deck.manifest.json`, and `presenter-data.js`. No duplicated slide decks or forked timelines.
2. **Zero Desktop Impact:** Mobile shell styles are strictly scoped under `body.cif-mobile-active`, which never activates on desktop viewports (`1366×768`, `1920×1080`, `2560×1440` with fine pointer).
3. **Artistic Fidelity Preserved:** Never stretches, warps, crops, or replaces the canonical `16:9` (`1600×900`) stage with stacked reader text.
4. **Strict Audience / Presenter Privacy Separation:** Audience modes (`index.html`) display only canonical public chapter/beat copy (`deck.manifest.json` `main_message` and cleaned cue titles) and never leak private speaker notes, Vietnamese pronunciation cues, recovery sentences, or rehearsal TTS.
5. **Zero-Reset Orientation Continuity:** Rotating between Portrait and Landscape updates layout CSS and recalculates `--cif-stage-scale` in place without reloading the page, resetting beat index, resetting animation state, or dropping unlocked Web Audio.

---

## Modules

| File | Responsibility |
| :--- | :--- |
| `runtime/mobile/cif-mobile-profile.js` | Real runtime GPU/WebGL/memory/reduced-motion/FPS capability probe (`AUTO`, `HIGH`, `BALANCED`, `COMPATIBILITY`, `REDUCED_MOTION`), DPR caps (`2.0`, `1.5`, `1.0`), and `webglcontextlost` recovery guardian. |
| `runtime/mobile/cif-mobile-shell.css` | Strictly scoped (`body.cif-mobile-active`) layout rules for Mode A (Portrait Audience) and Mode B (Landscape Cinema / `100dvw × 100dvh` with `env(safe-area-inset-*)`), `44–48px` touch targets, and dark maritime bottom sheets. |
| `runtime/mobile/cif-mobile-shell.js` | Mode A/B lifecycle, exact `16:9` stage scaling, edge-guarded touch swipe (`28px` browser-back guard, dominant-horizontal ratio, pinch/scroll exclusion, user toggle), explicit `Start with Sound` / `Silent Start` prompt, Chapters/Audio/Settings bottom sheets (auto-pause on open, restore on close), Watch Mode opt-in, and canonical frame fallback on WebGL context loss. |
| `runtime/presenter/cif-presenter-cockpit.css` + `.js` | Responsive mobile extension (`<= 900px`) providing Mode C (Mobile Presenter Cockpit) and Mode D (Mobile Rehearsal Studio) with collapsible slide preview, `Phiên âm` / `Dịch` toggles, separate Phrase vs Audience navigation, Beat Flagging, and one-handed thumb dock. |
| `offline-cockpit-launcher/start-offline-server.mjs` | Localhost-only (`127.0.0.1`) default server with opt-in `--lan-remote` experimental cross-device pairing bridge (random 6-char code + bearer token + 15-min idle expiry + instant disconnect + allowlisted static serving). |

---

## How Future CIF Slides Decks Adopt Mobile Automatically

`tools/cif.mjs` automatically injects `runtime/mobile/` into both web (`index.html`) and offline single-file (`dist/<slug>-offline.html`) builds when `runtime/mobile/` exists, and emits `viewport-fit=cover` in `<meta name="viewport">`.

### Deck Author Checklist for Mobile Excellence

1. Provide crisp public `main_message` strings in `deck.manifest.json` (shown below the `16:9` stage in Portrait Audience Mode).
2. Keep `qa/cue-thumbs/<sceneId>/<cueId>.jpg` generated so the Chapter Bottom Sheet and WebGL Context-Loss Fallback display crisp canonical frames.
3. Keep scene audio unlocked via explicit user gesture through `window.CIFAudio.startPresentationWithSound()` — never assume autoplay succeeds on mobile browsers.
4. Keep private speaker coaching strictly inside `presenter-data.js` (loaded only by `presenter.html` / `rehearsal.html` / `?role=presenter-console`).
5. Never expose `--lan-remote` by default; reserve cross-device remote pairing for explicit local Wi-Fi opt-in and rely on localhost + HDMI as the primary exam/stage fallback.

---

## Known Browser & Platform Boundaries (Honest Disclosure)

- **iOS Safari Fullscreen API:** Native `requestFullscreen()` on document containers is restricted or unavailable on iPhone Safari. CIF Mobile Shell automatically falls back to **Cinematic Viewport Mode** (`100dvw × 100dvh` with `env(safe-area-inset-*)` and auto-hiding controls) rather than silently failing.
- **Offline Bundle Size & Web Caching:** Single-file `dist/*-offline.html` is ~101 MB (embeds all high-resolution plates and 48 kHz audio stems). Do not register aggressive Service Workers that exhaust iOS/Android Cache Storage quotas; prefer the local presentation server or web deployment with HTTP range streaming.
- **Rehearsal Speech Synthesis (`window.speechSynthesis`):** Voice availability (offline vs network voices) depends on the host OS/browser; all Vietnamese pronunciation guides remain 100% readable offline even without TTS voices, and LIVE Presenter Mode hard-locks TTS off to prevent speaker feedback.
