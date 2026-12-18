# CIF Slides — Reusable Flagship Creative Modules

These six standalone, zero-dependency browser modules power **The Story Behind the Maersk Star — CIF Slides Flagship Showcase**. Every module works identically in live web mode (`<script src="modules/...">`) and inside a single-file offline presentation bundle (`dist/maersk-star-solo-flagship-offline.html`) with zero external CDN requests.

---

## Module Inventory & API Reference

### 1. `CIFMultiplaneGL` (`modules/cif-multiplane-gl.js`)
- **Purpose:** GPU-accelerated WebGL2 multi-plane shader compositor delivering physically inspired surface relighting, organic liquid-sea refraction, volumetric 3D cylindrical rag-paper calendar peeling, ink-to-sea engraving blooms, shared-horizon meridian transforms, and physical wind-curtain cloth sweeps.
- **Primary Inputs:**
  - `new CIFMultiplaneGL(canvasEl)` — initializes WebGL2 (`1600×900` virtual stage) with automatic software/Canvas2D fallback safety.
  - `upload(key, imgOrCanvas)` — uploads an HTML image or Canvas2D plate as a GPU texture (`CLAMP_TO_EDGE`, linear filtering).
  - `drawLitPlate(tex, normalTex, lightX, lightY, lightStrength, zoom, panX, panY, grade, alpha)` — normal-mapped directional grazing sunlight across painted corrugated steel, riveted iron, woven wool, or bridge-wing steel.
  - `drawWaterPlate(tex, maskTex, timeSec, waveAmp, zoom, panX, panY, grade, alpha)` — mask-bounded FBM wave refraction + dawn/nordic specular shimmer that **strictly excludes rigid vessels, quays, railings, and landmasses** (`mask < 0.08`).
  - `drawPaperPeel(backTex, frontTex, peelProgress, curlRadius, alpha)` — single physical tear-off rag-paper leaf peeling upward from bottom-right to top-left along a rolling cylinder with deckle edge shadows and warm paper underside.
  - `drawInkBloom(baseTex, nextTex, bloomProgress, zoom, panX, alpha)` — organic radial copperplate etching bloom from vintage ink engraving into deep North Sea atmosphere.
  - `drawClothSweep(underTex, clothTex, sweepProgress, timeSec, alpha)` — physically animated horizontal wind-curtain fabric peel pulling a woven wool house flag across the frame with traveling ripple highlights and trailing cast shadow over the underlying plate.
  - `drawMeridianReveal(oldTex, newTex, progress, timeSec, alpha)` — shared-horizon atmospheric spatial expansion transitioning historic sail horizon into modern ocean-spanning shipping lanes.
- **Composition & Motion Rules:** Never apply water displacement outside a verified binary/feathered water mask; never distort typography inside WebGL shaders (keep all presentation copy crisp in DOM/Canvas2D above the WebGL layer).
- **Known Limitations:** Requires WebGL2 (universally supported in Chromium/Edge/Firefox/Safari). If a GPU context is unavailable, callers gracefully fall back to clean Canvas2D compositing.

---

### 2. `CIF385ScaleEngine` (`modules/cif-385-scale-engine.js`)
- **Purpose:** Information Cinema engine transforming a single standardized ISO shipping container into **exact mathematical visual evidence** of Maersk's 1975 *Adrian Mærsk* maiden voyage (`385` containers = exact `7 × 11 × 5` rendered architectural isometric blocks).
- **Primary Inputs:** `CIF385ScaleEngine.render(ctx, adrianImg, tSec, alpha)`
  - `0.00–1.15s`: Single sealed Maersk cerulean ISO container (`1 CONTAINER`) with blueprint leader & corner castings.
  - `1.15–2.25s`: Clean horizontal row escalation (`11` units across).
  - `2.25–3.45s`: Full deck-bay tier escalation (`55` -> `385` exact `7 × 11 × 5` isometric corrugated blocks with depth lighting and subtle brass tier markers).
  - `3.45–5.20s+`: Architectural stack dissolves into archival photograph of *Adrian Mærsk* (1975) with crisp `385 CONTAINERS` anchor placed strictly over open bottom-left sea—zero vessel occlusion.
- **Historical Honesty Rule:** Always label **`385 CONTAINERS`** (Maersk's documented 1975 voyage figure), NEVER `"385 TEU"` and NEVER claim Maersk invented the container.

---

### 3. `CIFSteamCausality` (`modules/cif-steam-causality.js`)
- **Purpose:** Mechanical visual-explanation layer calibrated onto `s05-steam-cutaway-vacant.jpg`, replacing dense paragraphs with live physical causality: **01 Boiler (Coal Heat -> Steam)** -> **02 Piston & Crank (Linear -> Rotary Drive)** -> **03 Propeller (Continuous Sea Thrust)**.
- **Primary Inputs:** `CIFSteamCausality.render(ctx, cutawayImg, tSec, alpha)`
- **Composition Rules:** All callouts and dashed brass leader lines live exclusively in pure dark space above the engine cutaway (`y < 240`) so zero technical dials, boilers, or piston mechanisms are covered. Crankshaft, connecting rod, horizontal stern-tube shaft (`y=668`), and stern propeller (`x=248, y=668`) are phase-locked to one continuous angular velocity `omega`.

---

### 4. `CIFIntermodalEngine` (`modules/cif-intermodal-object-lock.js`)
- **Purpose:** Persistent-object storytelling engine tracking **ONE identifiable sealed ISO unit (`MSKU 1975-01`)** across three sequential physical transfers without repacking:
  1. Unobstructed open Ship-to-Shore (STS) gantry crane portal (`x=766`, Bromma spreader locked onto corner castings).
  2. Alternative Mode A: Grounded articulated semi-truck departing along quay road lane (`OPTION A · BY ROAD`).
  3. Alternative Mode B: Coupled European freight locomotive + twin flatcar consist (`OPTION B · BY FREIGHT RAIL`).
- **Primary Inputs:** `CIFIntermodalEngine.render(ctx, imgs, tSec)`
- **Semantic Integrity Rule:** Modes A (Road) and B (Rail) appear **sequentially as alternative onward paths** for the exact same physical unit—never duplicated side-by-side simultaneously.

---

### 5. `CIFOpticalStarBridge` (`modules/cif-optical-star-bridge.js`)
- **Purpose:** Shared canonical geometry & tactile graphic helper providing:
  - Exact Maersk 7-point star path (`rInner / rOuter = 0.358625`, `maeu.svg Fill-11`) — never stretched, never cropped, never aspect-distorted.
  - Physical cast-iron & brass top binding bar with authentic perforated tear-off pinholes and layered thick paper stack edge for the 1883 time-travel calendar.
  - Archival letterpress calendar leaf generator (`createCalendarLeafCanvas`) with crisp serif numerals, era context captions, and subtle rag-paper fibers.
  - Atmospheric coastal sea-mist renderer (`drawVolumetricMist`).

---

### 6. `CIFBeatAudio` (`modules/cif-beat-audio.js`)
- **Purpose:** Speech-safe, deterministic 48 kHz WebAudio synthesizer & cue wrapper engineered for live classroom and workshop speaking.
- **Operating Modes:** `speaker` (default — calibrated `-26` to `-22 LUFS` headroom beneath live human voice), `cinema` (richer standalone rehearsal/recording balance), and `silent`.
- **Hard Presenter Rule:** Every sound event belongs strictly to the active beat (`triggerBeat(beatId, mode)`). Advancing early cancels any active timers immediately so **zero future-beat sound ever leaks across beat boundaries**.

---

## Minimal Reproducible Demo

Open [`demo-minimal.html`](./demo-minimal.html) via any local HTTP server (e.g. `http://127.0.0.1:4299/projects/maersk-star-solo-flagship/modules/demo-minimal.html`) to inspect and scrub `CIFOpticalStarBridge`, `CIF385ScaleEngine`, and `CIFSteamCausality` standalone in under 100 lines of integration code.
