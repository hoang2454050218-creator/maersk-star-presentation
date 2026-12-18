/* ============================================================================
   CIF SLIDES REUSABLE MODULE 06 — CIFBeat16RevolutionEngine (v6.0 REMASTER SPLIT)
   BEAT 16A (BREAK-BULK CARGO — INDEPENDENT HOLD) + BEAT 16B (CONTAINER ASSEMBLY -> 1975)

   - BEAT 16A (`renderBreakBulkOnly`): Historical wet-cobblestone harbour cargo sling hoist
     (0.00..2.65s -> INDEFINITE LIVING HOLD!). Presenter speaks: "Before containers, cargo
     was handled piece by piece." Strictly stops here — ZERO auto-advance into assembly!
   - BEAT 16B (`renderAssemblySolution`):
       * 0.00..0.42s: Visual correspondence bridge from quayside crates/barrels/sacks into HERO A
       * 0.40..1.02s (aT 0.00..0.62s): HERO A intimate staging — MANY PACKAGES.
       * 0.96..2.62s (aT 0.56..2.22s): 3 material-distinct cargo convergence layers
       * aT 1.95..2.22s: MANY PACKAGES. exits CLEANLY BEFORE steel columns start rising at 2.26s!
       * aT 2.26..3.58s: Multi-axis forged steel assembly + ONE STANDARDISED UNIT. enters crisply
       * aT 3.58..4.52s: HERO B (0.94s calm open-frame hold)
       * aT 4.52..5.54s: 3D-extruded roof + right-axis 4-bar doors + solid ★ MAERSK front wall
       * aT 5.54..6.62s: HERO C (1.08s monumental completed container + softbox sheen)
       * tSec 6.82..7.95s -> HOLD: Direct motivated arrival onto archival 1975 Adrian Maersk
         (REDUNDANT 18-container pullback REMOVED — Beat 17 owns full vessel scale!)
   ============================================================================ */
(function (global) {
  'use strict';

  var STAGE_W = 1600;
  var STAGE_H = 900;

  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function seg(t, a, b) { return clamp01((t - a) / (b - a)); }
  function smoothstep(a, b, x) { var u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); }
  function easeOutCubic(t) { t = clamp01(t); return 1 - Math.pow(1 - t, 3); }
  function easeOutQuart(t) { t = clamp01(t); return 1 - Math.pow(1 - t, 4); }
  function easeInOutCubic(t) { t = clamp01(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  // Material-distinct physics curves (Section 12: heavy steel/timber != soft burlap!)
  function easeHeavyMass(t) {
    t = clamp01(t);
    var s = t * t * t * (t * (t * 6 - 15) + 10); // C2 quintic heavy inertia start & authoritative settle
    var q = 1 - Math.pow(1 - t, 4);
    return lerp(s, q, 0.25);
  }
  function easeIndustrial(t) {
    t = clamp01(t);
    var s = t * t * (3 - 2 * t);
    var q = 1 - Math.pow(1 - t, 4);
    return lerp(s, q, 0.44);
  }
  function easeSoftOrganic(t) {
    t = clamp01(t);
    var s = t * t * (3 - 2 * t);
    var q = 1 - Math.pow(1 - t, 3);
    return lerp(s, q, 0.56);
  }

  function isDrawable(im) {
    if (!im) return false;
    if (typeof ImageBitmap !== 'undefined' && im instanceof ImageBitmap) return im.width > 0;
    return Boolean(im.complete && im.naturalWidth > 0);
  }
  function dimOf(im) {
    if (typeof ImageBitmap !== 'undefined' && im instanceof ImageBitmap) return { w: im.width, h: im.height };
    return { w: im.naturalWidth, h: im.naturalHeight };
  }

  // Exact bit-locked tight bounding boxes from fix_v51_assets.py / prepare_v5_architecture.py (1600x900 native space)
  var V5_BOUNDS = {
    compFloor:     { x: 284,  y: 557, w: 1035, h: 286 },
    compFarEnd:    { x: 298,  y: 256, w: 289,  h: 371 },
    compFarBack:   { x: 570,  y: 252, w: 741,  h: 459 },
    compPosts:     { x: 277,  y: 242, w: 1053, h: 603 },
    compRails:     { x: 278,  y: 241, w: 1051, h: 137 },
    compRoof:      { x: 280,  y: 241, w: 1047, h: 118 },
    compDoors:     { x: 1038, y: 300, w: 291,  h: 544 },
    compFrontWall: { x: 302,  y: 290, w: 721,  h: 513 }
  };

  /* ==========================================================================
     CALIBRATED 3D INTERIOR OAK-DECK BILINEAR PROJECTION (PIXEL-LOCKED TO V5 OPEN FRAME)
       Back deck edge (v=0):  (584, 562) h=298  ->  (1280, 706) h=378
       Front deck edge (v=1): (316, 618) h=326  ->  (1008, 796) h=434
     ========================================================================== */
  function projectContainer3D(u, v, w) {
    var x0 = lerp(584, 1280, u);
    var y0 = lerp(562, 706, u);
    var h0 = lerp(298, 378, u);
    var x1 = lerp(316, 1008, u);
    var y1 = lerp(618, 796, u);
    var h1 = lerp(326, 434, u);
    var fx = lerp(x0, x1, v);
    var fy = lerp(y0, y1, v);
    var fh = lerp(h0, h1, v);
    return {
      x: fx,
      y: fy - (w || 0) * fh,
      floorX: fx,
      floorY: fy,
      h: fh
    };
  }

  /* ==========================================================================
     11-UNIT ZERO-FOREGROUND-CLONE CARGO CHOREOGRAPHY (ALL GROUNDED ON DARK SLATE AT aT = 0.00s!)
     - LAYER 1 (Primary Heavy Mass, t0 0.44..0.54): Heavy crates & antique chests slide smoothly on floor!
     - LAYER 2 (Secondary Structure, t0 0.72..0.90): Warm barrel, dark cask, ribbed steel drum & 2 DISTINCT pallets!
     - LAYER 3 (Final Resolution, t0 1.08..1.18): Bound canvas cargo bale & organic knotted sacks settle softly on top!
     - All settled coordinates strictly inside u <= 0.78 -> ZERO front-right corner post clipping!
     ========================================================================== */
  var CARGO_PLAN = [
    // --- LAYER 1: PRIMARY HEAVY TIMBER MASS (heavyEase, minimal ground-slide lift after 0.56s HERO A calm read!) ---
    { id: 'bl_crate_slat',  key: 'crateSlatted',  u: 0.14, v: 0.28, w: 0.00, sizeH: 0.56, footY: 0.90, t0: 0.56, t1: 1.44, sx: -165, sy:  -8, lift:  4, layer: 1 },
    { id: 'bm_chests',      key: 'chestsStacked', u: 0.40, v: 0.27, w: 0.00, sizeH: 0.62, footY: 0.91, t0: 0.60, t1: 1.48, sx:  -62, sy: -14, lift:  4, layer: 1 },
    { id: 'br_crate_strap', key: 'crateStrapped', u: 0.77, v: 0.27, w: 0.00, sizeH: 0.53, footY: 0.90, t0: 0.64, t1: 1.52, sx:  165, sy:  -6, lift:  4, layer: 1 },
    { id: 'fl_crate_strap', key: 'crateStrapped', u: 0.14, v: 0.68, w: 0.00, sizeH: 0.54, footY: 0.90, t0: 0.68, t1: 1.56, sx: -176, sy:  42, lift:  6, layer: 1 },

    // --- LAYER 2: SECONDARY STRUCTURE (mediumEase — distinct barrels, steel drum, 2 distinct sack pallets!) ---
    { id: 'bmr_pallet_b',   key: 'palletSacksB',  u: 0.61, v: 0.27, w: 0.00, sizeH: 0.58, footY: 0.90, t0: 0.86, t1: 1.76, sx:  110, sy: -10, lift: 10, layer: 2 },
    { id: 'fm_barrel_oak',  key: 'barrelOak',     u: 0.31, v: 0.70, w: 0.00, sizeH: 0.54, footY: 0.94, t0: 0.90, t1: 1.80, sx:  -88, sy:  86, lift: 10, layer: 2 },
    { id: 'fm_cask_tar',    key: 'caskTarred',    u: 0.41, v: 0.73, w: 0.00, sizeH: 0.47, footY: 0.94, t0: 0.95, t1: 1.84, sx:  -12, sy:  96, lift: 10, layer: 2 },
    { id: 'fm_drum_stl',    key: 'drumSteel',     u: 0.51, v: 0.69, w: 0.00, sizeH: 0.51, footY: 0.94, t0: 1.00, t1: 1.88, sx:   62, sy:  82, lift: 10, layer: 2 },
    { id: 'fr_pallet_a',    key: 'palletSacksA',  u: 0.69, v: 0.68, w: 0.00, sizeH: 0.62, footY: 0.90, t0: 1.04, t1: 1.92, sx:  168, sy:  56, lift: 10, layer: 2 },

    // --- LAYER 3: FINAL ORGANIC RESOLUTION (softEase — clean curated foreground separation on dark slate in HERO A!) ---
    { id: 'top_bale',       key: 'baleCanvas',    u: 0.17, v: 0.60, w: 0.42, sizeH: 0.36, footY: 0.88, t0: 1.22, t1: 2.12, sx: -222, sy: 154, lift: 32, layer: 3, upper: true },
    { id: 'top_sacks_pair', key: 'sacksPair',     u: 0.39, v: 0.57, w: 0.40, sizeH: 0.31, footY: 0.88, t0: 1.32, t1: 2.22, sx:  112, sy: 214, lift: 34, layer: 3, upper: true }
  ];

  var state = {
    lastEvent: 1,
    lastStageLabel: 'Historical break-bulk cargo',
    warmed: false,
    bmPending: false,
    bm: {},
    shadowSprite: null,
    warmCanvas: null,
    grads: null
  };

  function ensureShadowSprite() {
    if (state.shadowSprite || typeof document === 'undefined') return state.shadowSprite;
    var c = document.createElement('canvas');
    c.width = 96; c.height = 96;
    var gctx = c.getContext('2d');
    var rg = gctx.createRadialGradient(48, 48, 6, 48, 48, 46);
    rg.addColorStop(0.00, 'rgba(6, 10, 15, 0.84)');
    rg.addColorStop(0.50, 'rgba(6, 10, 15, 0.42)');
    rg.addColorStop(0.82, 'rgba(6, 10, 15, 0.10)');
    rg.addColorStop(1.00, 'rgba(6, 10, 15, 0.00)');
    gctx.fillStyle = rg;
    gctx.fillRect(0, 0, 96, 96);
    state.shadowSprite = c;
    return c;
  }

  function ensureStaticGrads(ctx) {
    if (state.grads) return state.grads;
    var flrVig = ctx.createLinearGradient(0, STAGE_H - 56, 0, STAGE_H);
    flrVig.addColorStop(0.0, 'rgba(6, 11, 16, 0.00)');
    flrVig.addColorStop(1.0, 'rgba(6, 11, 16, 0.48)');

    var topSea = ctx.createRadialGradient(1160, 210, 50, 1160, 210, 620);
    topSea.addColorStop(0.00, 'rgba(18, 36, 46, 0.34)');
    topSea.addColorStop(0.65, 'rgba(18, 36, 46, 0.14)');
    topSea.addColorStop(1.00, 'rgba(18, 36, 46, 0.00)');

    var lowSea = ctx.createRadialGradient(280, 745, 50, 280, 745, 620);
    lowSea.addColorStop(0.00, 'rgba(16, 34, 44, 0.48)');
    lowSea.addColorStop(0.52, 'rgba(16, 34, 44, 0.22)');
    lowSea.addColorStop(1.00, 'rgba(16, 34, 44, 0.00)');

    state.grads = { flrVig: flrVig, topSea: topSea, lowSea: lowSea };
    return state.grads;
  }

  function resolveAssets(a) {
    a = a || {};
    function pick(key, domId) {
      if (state.bm[key]) return state.bm[key];
      return a[key] || (typeof document !== 'undefined' ? document.getElementById(domId) : null);
    }
    return {
      act1Quay:      pick('act1Quay',      'msS05B16Act1Quay'),
      act1HullMask:  pick('act1HullMask',  'msS05B16Act1HullMask'),
      act1Sling:     pick('act1Sling',     'msS05B16Act1Sling'),
      stageClean:    pick('stageClean',    'msS05B16V5StageClean'),
      heroClosed:    pick('heroClosed',    'msS05B16V5HeroClosed'),
      systemArray:   pick('systemArray',   'msS05B16V5SystemArray'),
      compFloor:     pick('compFloor',     'msS05B16V5CompFloor'),
      compFarEnd:    pick('compFarEnd',    'msS05B16V5CompFarEnd'),
      compFarBack:   pick('compFarBack',   'msS05B16V5CompFarBack'),
      compPosts:     pick('compPosts',     'msS05B16V5CompPosts'),
      compRails:     pick('compRails',     'msS05B16V5CompRails'),
      compRoof:      pick('compRoof',      'msS05B16V5CompRoof'),
      compDoors:     pick('compDoors',     'msS05B16V5CompDoors'),
      compFrontWall: pick('compFrontWall', 'msS05B16V5CompFrontWall'),
      crateSlatted:  pick('crateSlatted',  'msS05B16V5CrateSlatted'),
      crateStrapped: pick('crateStrapped', 'msS05B16V5CrateStrapped'),
      chestsStacked: pick('chestsStacked', 'msS05B16V5ChestsStacked'),
      barrelOak:     pick('barrelOak',     'msS05B16V5BarrelOak'),
      caskTarred:    pick('caskTarred',    'msS05B16V5CaskTarred'),
      drumSteel:     pick('drumSteel',     'msS05B16V5DrumSteel'),
      palletSacksA:  pick('palletSacksA',  'msS05B16V5PalletSacksA'),
      palletSacksB:  pick('palletSacksB',  'msS05B16V5PalletSacksB'),
      baleCanvas:    pick('baleCanvas',    'msS05B16V5BaleCanvas'),
      sacksPair:     pick('sacksPair',     'msS05B16V5SacksPair')
    };
  }

  function resolveRawDomAssets() {
    if (typeof document === 'undefined') return {};
    var map = {
      act1Quay:      'msS05B16Act1Quay',
      act1HullMask:  'msS05B16Act1HullMask',
      act1Sling:     'msS05B16Act1Sling',
      stageClean:    'msS05B16V5StageClean',
      heroClosed:    'msS05B16V5HeroClosed',
      systemArray:   'msS05B16V5SystemArray',
      compFloor:     'msS05B16V5CompFloor',
      compFarEnd:    'msS05B16V5CompFarEnd',
      compFarBack:   'msS05B16V5CompFarBack',
      compPosts:     'msS05B16V5CompPosts',
      compRails:     'msS05B16V5CompRails',
      compRoof:      'msS05B16V5CompRoof',
      compDoors:     'msS05B16V5CompDoors',
      compFrontWall: 'msS05B16V5CompFrontWall',
      crateSlatted:  'msS05B16V5CrateSlatted',
      crateStrapped: 'msS05B16V5CrateStrapped',
      chestsStacked: 'msS05B16V5ChestsStacked',
      barrelOak:     'msS05B16V5BarrelOak',
      caskTarred:    'msS05B16V5CaskTarred',
      drumSteel:     'msS05B16V5DrumSteel',
      palletSacksA:  'msS05B16V5PalletSacksA',
      palletSacksB:  'msS05B16V5PalletSacksB',
      baleCanvas:    'msS05B16V5BaleCanvas',
      sacksPair:     'msS05B16V5SacksPair'
    };
    var out = {};
    Object.keys(map).forEach(function (k) { out[k] = document.getElementById(map[k]); });
    return out;
  }

  // GPU-resident ImageBitmap promotion + single offscreen composite prime (eliminates mid-playback decode/upload spikes!)
  function ensureWarmed(assets, adrianImg, adrianFg) {
    if (typeof document === 'undefined') return;
    ensureShadowSprite();
    if (!state.warmCanvas) {
      state.warmCanvas = document.createElement('canvas');
      state.warmCanvas.width = STAGE_W;
      state.warmCanvas.height = STAGE_H;
    }
    var wctx = state.warmCanvas.getContext('2d');
    var rawDom = resolveRawDomAssets();
    var keys = Object.keys(rawDom);
    var allReady = true;

    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var im = rawDom[k];
      if (!im) continue;
      if (isDrawable(im)) {
        if (!im.__cifB16V5Warmed && wctx) {
          var d = dimOf(im);
          try { wctx.drawImage(im, 0, 0, Math.min(STAGE_W, d.w), Math.min(STAGE_H, d.h)); } catch (e) {}
          im.__cifB16V5Warmed = true;
        }
      } else {
        allReady = false;
      }
    }
    [adrianImg, adrianFg].forEach(function (im) {
      if (im && isDrawable(im) && !im.__cifB16V5Warmed && wctx) {
        try { wctx.drawImage(im, 0, 0, STAGE_W, STAGE_H); } catch (e) {}
        im.__cifB16V5Warmed = true;
      }
    });

    // Promote every ready DOM <img> to GPU-resident ImageBitmap asynchronously once!
    if (allReady && !state.bmPending && typeof createImageBitmap === 'function') {
      state.bmPending = true;
      keys.forEach(function (k) {
        var im = rawDom[k];
        if (im && isDrawable(im) && !state.bm[k]) {
          createImageBitmap(im).then(function (bmp) {
            state.bm[k] = bmp;
            if (wctx) {
              try { wctx.drawImage(bmp, 0, 0, Math.min(STAGE_W, bmp.width), Math.min(STAGE_H, bmp.height)); } catch (e) {}
            }
          }).catch(function () {});
        }
      });
      if (adrianImg && isDrawable(adrianImg) && !state.bm.adrianImg) {
        createImageBitmap(adrianImg).then(function (bmp) { state.bm.adrianImg = bmp; }).catch(function () {});
      }
      if (adrianFg && isDrawable(adrianFg) && !state.bm.adrianFg) {
        createImageBitmap(adrianFg).then(function (bmp) { state.bm.adrianFg = bmp; }).catch(function () {});
      }
    }

    if (allReady && !state.warmed && wctx) {
      try {
        renderStudioAssemblyV5(wctx, 0.04, 0, resolveAssets(), { noFadeOut: true });
        renderStudioAssemblyV5(wctx, 5.70, 0, resolveAssets(), { noFadeOut: true });
      } catch (e) {}
      state.warmed = true;
    }
  }

  function drawCoverImg(ctx, img, zoom, cx, cy, alpha) {
    if (!isDrawable(img)) return null;
    var a = clamp01(alpha === undefined ? 1.0 : alpha);
    if (a <= 0.003) return null;
    var d = dimOf(img);
    ctx.save();
    ctx.globalAlpha *= a;
    var sc = Math.max(STAGE_W / d.w, STAGE_H / d.h) * (zoom || 1.0);
    var dw = d.w * sc, dh = d.h * sc;
    var dx = (cx === undefined ? STAGE_W * 0.5 : cx) - dw * 0.5;
    var dy = (cy === undefined ? STAGE_H * 0.5 : cy) - dh * 0.5;
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();
    return { sc: sc, dx: dx, dy: dy };
  }

  // Blit a tight-cropped V5 structural layer cleanly at its exact calibrated 1600x900 origin (70% less pixel overdraw!)
  function drawTightLayer(ctx, img, boxKey, xform, offsetX, offsetY, alpha, localScale) {
    if (!isDrawable(img) || !xform) return;
    var a = clamp01(alpha === undefined ? 1.0 : alpha);
    if (a <= 0.003) return;
    var b = V5_BOUNDS[boxKey];
    if (!b) return;
    var ls = localScale === undefined ? 1.0 : localScale;
    var cxOff = (1.0 - ls) * STAGE_W * 0.5;
    var cyOff = (1.0 - ls) * STAGE_H * 0.5;
    var tx = xform.dx + (b.x * ls + cxOff + (offsetX || 0)) * xform.sc;
    var ty = xform.dy + (b.y * ls + cyOff + (offsetY || 0)) * xform.sc;
    var tw = b.w * ls * xform.sc;
    var th = b.h * ls * xform.sc;
    ctx.save();
    ctx.globalAlpha *= a;
    ctx.drawImage(img, tx, ty, tw, th);
    ctx.restore();
  }

  /* ==========================================================================
     BEAT 16A (INDEPENDENT PRESENTER BEAT): BREAK-BULK CARGO — PIECE BY PIECE
       - Mode 'standalone': Calm 2.65s historical hoist -> INDEFINITE LIVING HOLD!
         Presenter controls advancement via click/Space before Beat 16B begins.
       - Mode 'bridgeOut': Smooth 0.42s material push onto quayside crates/barrels/sacks
         at the start of Beat 16B linking directly into HERO A!
     ========================================================================== */
  function renderAct1BreakBulk(ctx, tSec, clk, assets, alpha, opts) {
    opts = opts || {};
    var isBridge = Boolean(opts.bridgeOut);
    var rm = Boolean(opts.rm);
    ctx.save();
    ctx.globalAlpha *= clamp01(alpha === undefined ? 1.0 : alpha);

    var zoom, tgtIx, tgtIy, uLift, hy, slack;
    if (isBridge) {
      var pushP = easeInOutCubic(seg(tSec, 0.0, 0.42));
      zoom = lerp(1.042, 1.38, pushP);
      tgtIx = lerp(800, 1135, pushP);
      tgtIy = lerp(450, 615, pushP);
      uLift = 1.0;
      hy = 374;
      slack = 0;
    } else {
      var estP = rm ? 1.0 : easeOutCubic(seg(tSec, 0.0, 2.55));
      zoom = lerp(1.00, 1.042, estP) + (rm ? 0 : Math.sin(clk * 0.28) * 0.0018);
      tgtIx = 800;
      tgtIy = 450;
      uLift = rm ? 1.0 : easeInOutCubic(seg(tSec, 0.14, 2.45));
      hy = lerp(552, 374, rm ? 1.0 : easeOutCubic(seg(tSec, 0.14, 1.95))) + (rm ? 0 : Math.sin(clk * 1.05) * 2.2 * uLift);
      slack = rm ? 0 : ((1.0 - easeOutCubic(seg(tSec, 0.0, 0.45))) * 18);
    }

    var cx = 800 + (800 - tgtIx) * zoom;
    var cy = 450 + (450 - tgtIy) * zoom;
    var hw = STAGE_W * 0.5 * zoom, hh = STAGE_H * 0.5 * zoom;
    cx = Math.max(STAGE_W - hw, Math.min(hw, cx));
    cy = Math.max(STAGE_H - hh, Math.min(hh, cy));

    var xform = drawCoverImg(ctx, assets.act1Quay, zoom, cx, cy, 1.0);
    if (!xform) { ctx.restore(); return; }

    function toScreen(ix, iy) { return [xform.dx + ix * xform.sc, xform.dy + iy * xform.sc]; }
    var mastP = toScreen(668, 78);
    var boomP = toScreen(942, 148);
    var hx = lerp(1028, 788, uLift);
    var hookS = toScreen(hx, hy);
    var slackPx = slack * xform.sc;

    // Grounded contact shadow using fast pre-cached shadow sprite (zero per-frame gradient alloc!)
    var liftH = clamp01((552 - hy) / 145);
    var shSpr = ensureShadowSprite();
    if (liftH < 0.96 && shSpr) {
      var shP = toScreen(hx, 748);
      var shW = (204 + liftH * 84) * xform.sc;
      var shH = (48 + liftH * 28) * xform.sc;
      ctx.save();
      ctx.globalAlpha *= (1.0 - liftH) * 0.56;
      ctx.drawImage(shSpr, shP[0] - shW * 0.5, shP[1] - shH * 0.5, shW, shH);
      ctx.restore();
    }

    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(30, 38, 46, 0.80)';
    ctx.lineWidth = Math.max(1.6, 2.2 * xform.sc);
    ctx.beginPath();
    ctx.moveTo(mastP[0], mastP[1]);
    ctx.quadraticCurveTo((mastP[0] + hookS[0]) * 0.5 - slackPx * 0.3, (mastP[1] + hookS[1]) * 0.5 + slackPx, hookS[0], hookS[1]);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(boomP[0], boomP[1]);
    ctx.quadraticCurveTo((boomP[0] + hookS[0]) * 0.5 + slackPx * 0.3, (boomP[1] + hookS[1]) * 0.5 + slackPx, hookS[0], hookS[1]);
    ctx.stroke();
    ctx.fillStyle = '#202830';
    ctx.beginPath(); ctx.arc(hookS[0], hookS[1], 4.2 * xform.sc, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    if (isDrawable(assets.act1Sling)) {
      var sd = dimOf(assets.act1Sling);
      var sw = 276 * xform.sc;
      var sh = sw * (sd.h / sd.w);
      ctx.save();
      ctx.translate(hookS[0], hookS[1]);
      var swing = rm ? 0 : (-Math.sin(uLift * Math.PI) * 0.026 + Math.sin(clk * 0.92) * 0.006 * uLift);
      ctx.rotate(swing);
      ctx.drawImage(assets.act1Sling, -sw * 0.50, -sh * 0.05, sw, sh);
      ctx.restore();
    }
    if (isDrawable(assets.act1HullMask)) {
      drawCoverImg(ctx, assets.act1HullMask, zoom, cx, cy, 1.0);
    }

    ctx.fillStyle = ensureStaticGrads(ctx).flrVig;
    ctx.fillRect(0, STAGE_H - 56, STAGE_W, 56);

    if (!isBridge) {
      var t1In = rm ? 1.0 : easeOutQuart(seg(tSec, 0.14, 0.72));
      if (t1In > 0.015) {
        var dyT = lerp(10, 0, t1In);
        ctx.save();
        ctx.globalAlpha *= t1In;
        ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
        ctx.font = '500 58px "Newsreader", "Source Serif 4", serif';
        ctx.fillStyle = '#071826';
        ctx.fillText('Break-Bulk Cargo.', 56, 108 + dyT);
        ctx.font = '500 34px "IBM Plex Sans", sans-serif';
        ctx.fillStyle = '#0E2E44';
        ctx.fillText('Handled piece by piece.', 58, 156 + dyT);
        ctx.font = '600 26px "IBM Plex Sans", sans-serif';
        ctx.fillStyle = '#184A6A';
        ctx.fillText('Slow  ·  Costly  ·  Easy to damage', 58, 198 + dyT);
        ctx.restore();
      }
    }
    ctx.restore();
  }

  /* ==========================================================================
     V5 ARCHITECTURAL STRUCTURAL HELPERS (MULTI-AXIS TRAJECTORIES + ZERO BLUR STALLS!)
     ========================================================================== */
  function drawStudioFloorShadow(ctx, xform, strength) {
    if (strength <= 0.005) return;
    var shSpr = ensureShadowSprite();
    if (!shSpr) return;
    ctx.save();
    ctx.globalAlpha *= clamp01(strength) * 0.72;
    ctx.translate(xform.dx + 812 * xform.sc, xform.dy + 738 * xform.sc);
    ctx.rotate(0.145);
    ctx.drawImage(shSpr, -610 * xform.sc, -120 * xform.sc, 1220 * xform.sc, 240 * xform.sc);
    ctx.restore();
  }

  // 1. 4 THICK FORGED OXIDIZED ISO CORNER COLUMNS telescoping straight UP out of floor castings!
  //    Uses REAL photographic top steel casting slice translated upward (ZERO oversized flat 2D T-bar overhang!)
  function drawTelescopingPostsV5(ctx, imgPosts, xform, postP, which) {
    if (!isDrawable(imgPosts) || postP <= 0.003) return;
    // Exact tight painted steel column rects [x0, x1, yTop, yBot, isBack, capH]
    var POSTS = [
      [568, 591, 246, 568, true,  20], // Back-Left
      [1288, 1322, 302, 746, true, 22], // Back-Right
      [282, 309, 270, 648, false, 22], // Front-Left
      [1016, 1050, 342, 839, false, 26] // Front-Right
    ];
    for (var i = 0; i < POSTS.length; i++) {
      var p = POSTS[i];
      if (which === 'back' && !p[4]) continue;
      if (which === 'front' && p[4]) continue;
      var curTop = lerp(p[3] - 26, p[2], postP);
      var sx0 = xform.dx + p[0] * xform.sc;
      var sx1 = xform.dx + p[1] * xform.sc;
      var syTop = xform.dy + curTop * xform.sc;
      var syBot = xform.dy + p[3] * xform.sc;

      // Rising steel shaft clipped cleanly from floor socket up to curTop
      ctx.save();
      ctx.beginPath();
      ctx.rect(sx0 - 1, syTop, (sx1 - sx0) + 2, syBot - syTop + 2);
      ctx.clip();
      drawTightLayer(ctx, imgPosts, 'compPosts', xform, 0, 0, 1.0);
      ctx.restore();

      // Real photographic top ISO steel corner casting riding cleanly atop the rising shaft (exact shaft width!)
      if (postP < 0.96) {
        var capH = p[5];
        var dyCap = curTop - p[2];
        ctx.save();
        ctx.beginPath();
        ctx.rect(sx0 - 1, syTop, (sx1 - sx0) + 2, capH * xform.sc);
        ctx.clip();
        drawTightLayer(ctx, imgPosts, 'compPosts', xform, 0, dyCap, 1.0);
        ctx.restore();
      }
    }
  }

  // 2. 4 TOP PERIMETER STEEL HEADER GIRDERS bridging ONLY AFTER corner columns lock (+20ms clearance!)
  function drawExtendingTopRailsV5(ctx, imgRails, xform, backRailP, frontRailP) {
    if (!isDrawable(imgRails) || (backRailP <= 0.003 && frontRailP <= 0.003)) return;
    if (backRailP > 0.003) {
      var bHalf = lerp(0.0, 0.52, backRailP);
      var bx0 = 562, bx1 = 1326, bw = bx1 - bx0;
      var sxL = xform.dx + (bx0 + bw * bHalf) * xform.sc;
      var sxR = xform.dx + (bx1 - bw * bHalf) * xform.sc;
      ctx.save();
      ctx.beginPath();
      // Left half of back girder (strictly above front header rail slope!)
      ctx.moveTo(xform.dx + bx0 * xform.sc, xform.dy + 236 * xform.sc);
      ctx.lineTo(sxL, xform.dy + 236 * xform.sc);
      ctx.lineTo(sxL, xform.dy + lerp(280, 336, bHalf) * xform.sc);
      ctx.lineTo(xform.dx + bx0 * xform.sc, xform.dy + 280 * xform.sc);
      ctx.closePath();
      // Right half of back girder
      ctx.moveTo(sxR, xform.dy + 236 * xform.sc);
      ctx.lineTo(xform.dx + bx1 * xform.sc, xform.dy + 236 * xform.sc);
      ctx.lineTo(xform.dx + bx1 * xform.sc, xform.dy + 336 * xform.sc);
      ctx.lineTo(sxR, xform.dy + lerp(280, 336, 1.0 - bHalf) * xform.sc);
      ctx.closePath();
      ctx.clip();
      drawTightLayer(ctx, imgRails, 'compRails', xform, 0, 0, 1.0);
      ctx.restore();
    }
    if (frontRailP > 0.003) {
      var fHalf = lerp(0.0, 0.52, frontRailP);
      var fx0 = xform.dx + 280 * xform.sc, fx1 = xform.dx + 1068 * xform.sc, fw = fx1 - fx0;
      ctx.save();
      ctx.beginPath();
      // Front main girder bridging smoothly from FL (286) & FR (1044) castings
      ctx.rect(fx0, xform.dy + 266 * xform.sc, fw * fHalf, 114 * xform.sc);
      ctx.rect(fx1 - fw * fHalf, xform.dy + 266 * xform.sc, fw * fHalf, 114 * xform.sc);
      // Left transverse end girder bridging cleanly between BL (576) & FL (286)
      var endL = lerp(0.0, 312, frontRailP) * xform.sc;
      ctx.rect(xform.dx + 280 * xform.sc, xform.dy + 240 * xform.sc, endL, 62 * xform.sc);
      // Right transverse end girder bridging cleanly between FR (1044) & BR (1324)
      var endR = lerp(0.0, 304, frontRailP) * xform.sc;
      ctx.rect(xform.dx + 1022 * xform.sc, xform.dy + 296 * xform.sc, endR, 82 * xform.sc);
      ctx.clip();
      drawTightLayer(ctx, imgRails, 'compRails', xform, 0, 0, 1.0);
      ctx.restore();

      // Forged dark-steel joining collars tracking along the exact front header slope until center lock!
      if (frontRailP < 0.96) {
        var tipL = fx0 + fw * fHalf;
        var tipR = fx1 - fw * fHalf;
        var yL = xform.dy + lerp(276, 350, fHalf) * xform.sc;
        var yR = xform.dy + lerp(350, 276, fHalf) * xform.sc;
        ctx.save();
        ctx.fillStyle = '#233745';
        ctx.fillRect(tipL - 5 * xform.sc, yL, 9 * xform.sc, 18 * xform.sc);
        ctx.fillRect(tipR - 4 * xform.sc, yR, 9 * xform.sc, 18 * xform.sc);
        ctx.restore();
      }
    }
  }

  // 3A. FAR-LEFT END WALL slides HORIZONTALLY along its left perspective track from BL -> FL (NOT a vertical wipe!)
  function drawSlidingLeftEndWallV5(ctx, imgWall, xform, p) {
    if (!isDrawable(imgWall) || p <= 0.003) return;
    var curX = lerp(576, 298, p);
    var slideDx = lerp(24, 0, p);
    var slideDy = lerp(-4, 0, p);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(xform.dx + curX * xform.sc, xform.dy + 250 * xform.sc);
    ctx.lineTo(xform.dx + 586 * xform.sc, xform.dy + 248 * xform.sc);
    ctx.lineTo(xform.dx + 586 * xform.sc, xform.dy + 572 * xform.sc);
    ctx.lineTo(xform.dx + curX * xform.sc, xform.dy + 632 * xform.sc);
    ctx.closePath();
    ctx.clip();
    drawTightLayer(ctx, imgWall, 'compFarEnd', xform, slideDx, slideDy, 1.0);
    ctx.restore();
  }

  // 3B. FAR-BACK CORRUGATED WALL glides smoothly UP along true 4-point perspective-sloped rails with subtle dark steel top rim!
  function drawRisingBackWallV5(ctx, imgWall, xform, p) {
    if (!isDrawable(imgWall) || p <= 0.003) return;
    var curYL = lerp(568, 254, p);
    var curYR = lerp(710, 312, p);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(xform.dx + 570 * xform.sc, xform.dy + curYL * xform.sc);
    ctx.lineTo(xform.dx + 1312 * xform.sc, xform.dy + curYR * xform.sc);
    ctx.lineTo(xform.dx + 1312 * xform.sc, xform.dy + 732 * xform.sc);
    ctx.lineTo(xform.dx + 570 * xform.sc, xform.dy + 590 * xform.sc);
    ctx.closePath();
    ctx.clip();
    drawTightLayer(ctx, imgWall, 'compFarBack', xform, 0, lerp(14, 0, p), 1.0);
    ctx.restore();
    // Subtle dark oxidized top flange edge along rising back wall so it reads as solid steel sheet, not a 0mm clip!
    if (p > 0.04 && p < 0.96) {
      ctx.save();
      ctx.strokeStyle = '#1E3442';
      ctx.lineWidth = Math.max(2.0, 3.5 * xform.sc);
      ctx.beginPath();
      ctx.moveTo(xform.dx + 578 * xform.sc, xform.dy + (curYL + 1.5) * xform.sc);
      ctx.lineTo(xform.dx + 1300 * xform.sc, xform.dy + (curYR + 1.5) * xform.sc);
      ctx.stroke();
      ctx.restore();
    }
  }

  // 4. 3D-extruded beveled dark-steel flange polygon (eliminates 0mm sheet look!)
  function drawExtrudedPolyEdge(ctx, xform, pts, dx, dy, ls, depthY, fillStyle, alpha) {
    if (alpha <= 0.005) return;
    var cxOff = (1.0 - ls) * STAGE_W * 0.5;
    var cyOff = (1.0 - ls) * STAGE_H * 0.5;
    function tx(x) { return xform.dx + (x * ls + cxOff + dx) * xform.sc; }
    function ty(y) { return xform.dy + (y * ls + cyOff + dy) * xform.sc; }
    ctx.save();
    ctx.globalAlpha *= clamp01(alpha);
    ctx.fillStyle = fillStyle;
    ctx.beginPath();
    ctx.moveTo(tx(pts[0][0]), ty(pts[0][1]));
    for (var i = 1; i < pts.length; i++) ctx.lineTo(tx(pts[i][0]), ty(pts[i][1]));
    for (var j = pts.length - 1; j >= 0; j--) ctx.lineTo(tx(pts[j][0]), ty(pts[j][1] + depthY));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /* ==========================================================================
     V6 REMASTER STUDIO ASSEMBLY CORE (Beat 16B local aT: 0.00s .. 6.62s)
       - 0.00..0.56s: HERO A — Intimate elevated framing (MANY PACKAGES.)
       - 0.54..1.18s: Heavy steel sill & weathered oak deck datum rises cleanly
       - 0.56..2.22s: 3 material-distinct overlapping layers converge cleanly
       - 1.95..2.22s: MANY PACKAGES. exits COMPLETELY BEFORE steel columns rise!
       - 2.26..3.58s: Forged steel posts, bridging top girders, multi-axis far walls
                      as ONE STANDARDISED UNIT. enters crisply (2.36..2.74s)!
       - 3.58..4.52s: HERO B — 0.94s workshop-reference open-frame calm hold!
       - 4.52..5.54s: 3D-extruded roof + right-axis 4-bar doors + solid ★ MAERSK wall!
       - 5.54..6.62s: HERO C — 1.08s monumental completed container + softbox sheen!
     ========================================================================== */
  function renderStudioAssemblyV5(ctx, aT, clk, assets, opts) {
    opts = opts || {};
    var heroAClose = 1.0 - easeInOutCubic(seg(aT, 1.72, 3.85));
    var heroASettle = (1.0 - easeOutCubic(seg(aT, 0.0, 0.40))) * 0.020;
    var gatherIn = easeInOutCubic(seg(aT, 2.20, 4.85));
    var heroSettleOut = easeOutQuart(seg(aT, 5.35, 6.45));
    var exitGlide = opts.noFadeOut ? 0 : easeInOutCubic(seg(aT, 6.38, 6.82)) * 0.14;
    var baseZoom = 1.00 + heroASettle + heroAClose * 0.115 + gatherIn * 0.035 - heroSettleOut * 0.035 + exitGlide;
    var cx = lerp(800, 804, gatherIn - heroSettleOut) - exitGlide * 140;
    var cy = lerp(450, 404, heroAClose) + lerp(0, -4, gatherIn - heroSettleOut) - exitGlide * 28;

    var hw = STAGE_W * 0.5 * baseZoom, hh = STAGE_H * 0.5 * baseZoom;
    cx = Math.max(STAGE_W - hw, Math.min(hw, cx));
    cy = Math.max(STAGE_H - hh, Math.min(hh, cy));

    var xform = drawCoverImg(ctx, assets.stageClean, baseZoom, cx, cy, 1.0);
    if (!xform) return;

    // Seamless 0.00px lock into native v5_hero_closed.jpg once front wall reaches flush seat (aT >= 5.50s)
    var heroLockP = smoothstep(5.50, 5.62, aT);
    var shSpr = ensureShadowSprite();

    if (heroLockP < 0.996) {
      // 2. Heavy steel floor chassis & weathered oak floorboards rise cleanly out of floor datum (0.54..1.18s)
      var flP = easeHeavyMass(seg(aT, 0.54, 1.18));
      var flOp = smoothstep(0.54, 0.70, aT);
      drawStudioFloorShadow(ctx, xform, flP * (1.0 - heroLockP * 0.40));
      if (flOp > 0.005) {
        drawTightLayer(ctx, assets.compFloor, 'compFloor', xform, 0, lerp(16, 0, flP), flOp);
      }

      // 3. Back structural elements BEHIND cargo — strict mechanical causality (starts at 2.26s AFTER MANY PACKAGES. exits!)
      var postBackP  = easeHeavyMass(seg(aT, 2.26, 2.78));
      var postFrontP = easeHeavyMass(seg(aT, 2.34, 2.86));
      var backRailP  = easeIndustrial(seg(aT, 2.78, 3.20));
      var frontRailP = easeIndustrial(seg(aT, 2.86, 3.30));
      var farEndP    = easeIndustrial(seg(aT, 2.94, 3.44));
      var farBackP   = easeIndustrial(seg(aT, 3.04, 3.58));

      drawTelescopingPostsV5(ctx, assets.compPosts, xform, postBackP, 'back');
      drawSlidingLeftEndWallV5(ctx, assets.compFarEnd, xform, farEndP);
      drawRisingBackWallV5(ctx, assets.compFarBack, xform, farBackP);

      // 4. 11-UNIT ZERO-CLONE CARGO CONVERGENCE (ALL ALREADY GROUNDED ON DARK BASALT SLATE AT aT = 0.00s!)
      var drawnCargo = [];
      for (var ci = 0; ci < CARGO_PLAN.length; ci++) {
        var item = CARGO_PLAN[ci];
        var im = assets[item.key];
        if (!isDrawable(im)) continue;
        var dIm = dimOf(im);

        var uRaw = seg(aT, item.t0, item.t1);
        var uMove = item.layer === 1 ? easeHeavyMass(uRaw)
          : (item.layer === 2 ? easeIndustrial(uRaw) : easeSoftOrganic(uRaw));

        var dest = projectContainer3D(item.u, item.v, item.w);
        var arcLift = Math.sin(uMove * Math.PI) * item.lift;
        var curX = dest.x + item.sx * (1.0 - uMove);
        var startY = item.upper ? (dest.floorY + item.sy * 0.44) : (dest.y + item.sy);
        var curY = lerp(startY, dest.y, uMove) - arcLift;
        var curGroundY = item.upper ? lerp(startY, dest.y, smoothstep(0.45, 0.98, uMove)) : lerp(startY, dest.floorY, uMove);

        // Subtle tactile compression settle (1.5% gentle textile cushion ONLY for Layer 3 soft sacks/bale!)
        var squashY = 1.0;
        if (item.layer === 3 && uRaw > 0.92 && uRaw < 1.0) {
          squashY = 1.0 - Math.sin(((uRaw - 0.92) / 0.08) * Math.PI) * 0.018;
        }

        var drawH = item.sizeH * dest.h * squashY;
        var drawW = (item.sizeH * dest.h) * (dIm.w / dIm.h);
        var sortKey = (item.v * 1000) + (item.upper ? (uMove > 0.35 ? 250 : 1200) : 0) + (curGroundY * 0.1);
        drawnCargo.push({
          item: item, im: im, curX: curX, curY: curY, groundY: curGroundY,
          drawW: drawW, drawH: drawH, sortKey: sortKey, uMove: uMove
        });
      }
      drawnCargo.sort(function (a, b) { return a.sortKey - b.sortKey; });

      for (var di = 0; di < drawnCargo.length; di++) {
        var d = drawnCargo[di];
        var shHeight = Math.max(0, d.groundY - d.curY);
        var shTight = clamp01(1.0 - shHeight / 130.0);
        // Fast pre-cached soft directional floor/contact shadow sprite (ZERO per-frame createRadialGradient!)
        if (shTight > 0.04 && shSpr) {
          var sx = xform.dx + (d.curX + 12 + shHeight * 0.14) * xform.sc;
          var sy = xform.dy + (d.groundY + 2) * xform.sc;
          var srx = d.drawW * 0.52 * (1.22 - shTight * 0.22) * xform.sc;
          var sry = Math.max(8, d.drawW * 0.14 * (1.26 - shTight * 0.26) * xform.sc);
          ctx.save();
          ctx.globalAlpha *= shTight * (d.item.upper && d.uMove > 0.6 ? 0.38 : 0.60);
          ctx.translate(sx, sy);
          ctx.rotate(0.13);
          ctx.drawImage(shSpr, -srx, -sry, srx * 2, sry * 2);
          ctx.restore();
        }
        var px = xform.dx + d.curX * xform.sc;
        var py = xform.dy + d.curY * xform.sc;
        var pw = d.drawW * xform.sc;
        var ph = d.drawH * xform.sc;
        ctx.drawImage(d.im, px - pw * 0.5, py - ph * d.item.footY, pw, ph);
      }

      // 5. Progressive interior occlusion shadow cast by descending roof & closing ★ MAERSK wall (AFTER HERO B 0.94s calm hold!)
      var roofP      = easeHeavyMass(seg(aT, 4.52, 5.04));
      var doorsP     = easeIndustrial(seg(aT, 4.68, 5.20));
      var frontWallP = easeHeavyMass(seg(aT, 4.84, 5.54));

      var encShade = clamp01(smoothstep(0.25, 1.0, roofP) * 0.28 + smoothstep(0.38, 1.0, frontWallP) * 0.52);
      if (encShade > 0.01) {
        ctx.save();
        ctx.globalAlpha *= encShade;
        ctx.fillStyle = '#09151E';
        ctx.beginPath();
        ctx.moveTo(xform.dx + 306 * xform.sc, xform.dy + 292 * xform.sc);
        ctx.lineTo(xform.dx + 1018 * xform.sc, xform.dy + 362 * xform.sc);
        ctx.lineTo(xform.dx + 1018 * xform.sc, xform.dy + 798 * xform.sc);
        ctx.lineTo(xform.dx + 312 * xform.sc, xform.dy + 622 * xform.sc);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // 6. Front thick forged corner columns + 4 Top Perimeter Header Girders (100% open interior during HERO B 3.58..4.52s!)
      drawTelescopingPostsV5(ctx, assets.compPosts, xform, postFrontP, 'front');
      drawExtendingTopRailsV5(ctx, assets.compRails, xform, backRailP, frontRailP);

      // 7. 3D-EXTRUDED CORRUGATED STEEL ROOF lowers cleanly onto locked top header rails (4.52..5.04s)
      if (aT >= 4.52) {
        var rfOp = smoothstep(4.52, 4.535, aT);
        var rfDy = lerp(-84, 0, roofP);
        drawExtrudedPolyEdge(ctx, xform, [[284, 276], [1046, 353], [1322, 304]], 0, rfDy, 1.0, 11.0, '#1A303E', rfOp * (1.0 - smoothstep(0.90, 1.0, roofP)));
        drawTightLayer(ctx, assets.compRoof, 'compRoof', xform, 0, rfDy, rfOp);
      }

      // 8. HEAVY 4-BAR DOUBLE DOORS track smoothly along the RIGHT-END PERSPECTIVE AXIS (4.68..5.20s)
      if (aT >= 4.68) {
        var drOp = smoothstep(4.68, 4.695, aT);
        var drDx = lerp(104, 0, doorsP);
        var drDy = lerp(-15, 0, doorsP);
        if (doorsP < 0.94) {
          ctx.save();
          ctx.globalAlpha *= drOp * (1.0 - smoothstep(0.84, 0.95, doorsP));
          ctx.fillStyle = '#182E3B';
          ctx.beginPath();
          ctx.moveTo(xform.dx + (1046 + drDx) * xform.sc, xform.dy + (348 + drDy) * xform.sc);
          ctx.lineTo(xform.dx + (1034 + drDx) * xform.sc, xform.dy + (346 + drDy) * xform.sc);
          ctx.lineTo(xform.dx + (1034 + drDx) * xform.sc, xform.dy + (836 + drDy) * xform.sc);
          ctx.lineTo(xform.dx + (1046 + drDx) * xform.sc, xform.dy + (838 + drDy) * xform.sc);
          ctx.closePath(); ctx.fill();
          ctx.restore();
        }
        drawTightLayer(ctx, assets.compDoors, 'compDoors', xform, drDx, drDy, drOp);
      }

      // 9. CLIMAX — SOLID 3D-EXTRUDED ★ MAERSK CORRUGATED INNER FRONT PANEL (4.84..5.54s)
      if (aT >= 4.84) {
        var fwRiseClip = easeOutQuart(seg(aT, 4.84, 4.98));
        var fwDx = lerp(-84, 0, frontWallP);
        var fwDy = lerp(38, 0, frontWallP);
        var fwScale = lerp(1.032, 1.00, frontWallP);
        var flangeVis = 1.0 - smoothstep(0.88, 0.98, frontWallP);

        ctx.save();
        if (fwRiseClip < 0.995) {
          var clipYL = lerp(632, 260, fwRiseClip);
          var clipYR = lerp(812, 330, fwRiseClip);
          ctx.beginPath();
          ctx.moveTo(0, xform.dy + clipYL * xform.sc);
          ctx.lineTo(STAGE_W, xform.dy + clipYR * xform.sc);
          ctx.lineTo(STAGE_W, STAGE_H);
          ctx.lineTo(0, STAGE_H);
          ctx.closePath();
          ctx.clip();
        }

        // Fast GPU cast shadow polygon behind approaching inner corrugated panel (ZERO Skia shadowBlur!)
        var cxOff = (1.0 - fwScale) * STAGE_W * 0.5;
        var cyOff = (1.0 - fwScale) * STAGE_H * 0.5;
        function ftx(x) { return xform.dx + (x * fwScale + cxOff + fwDx) * xform.sc; }
        function fty(y) { return xform.dy + (y * fwScale + cyOff + fwDy) * xform.sc; }
        if (flangeVis > 0.02) {
          ctx.save();
          ctx.globalAlpha *= flangeVis * 0.34;
          ctx.fillStyle = '#07121A';
          ctx.beginPath();
          ctx.moveTo(ftx(1014), fty(366));
          ctx.lineTo(ftx(1038), fty(360));
          ctx.lineTo(ftx(1036), fty(792));
          ctx.lineTo(ftx(1012), fty(797));
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        drawTightLayer(ctx, assets.compFrontWall, 'compFrontWall', xform, fwDx, fwDy, 1.0, fwScale);

        // Forged 3D beveled dark-steel right thickness flange + realistic oxidized top steel lip strictly matching inner panel!
        if (flangeVis > 0.01) {
          ctx.save();
          ctx.globalAlpha *= flangeVis;
          ctx.fillStyle = '#1B3444';
          ctx.beginPath();
          ctx.moveTo(ftx(1015), fty(363));
          ctx.lineTo(ftx(1025), fty(359));
          ctx.lineTo(ftx(1023), fty(794));
          ctx.lineTo(ftx(1013), fty(798));
          ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#4B7992';
          ctx.beginPath();
          ctx.moveTo(ftx(306), fty(293));
          ctx.lineTo(ftx(316), fty(289));
          ctx.lineTo(ftx(1025), fty(359));
          ctx.lineTo(ftx(1015), fty(363));
          ctx.closePath(); ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      }
    }

    // 10. HERO C — MONUMENTAL COMPLETED MAERSK CONTAINER PAYOFF (aT >= 5.50s, 1.12s calm authority + directional softbox sheen!)
    if (heroLockP > 0.004) {
      drawCoverImg(ctx, assets.heroClosed, baseZoom, cx, cy, heroLockP);

      var sheenP = seg(aT, 5.60, 6.42);
      if (sheenP > 0.005 && sheenP < 0.995) {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(xform.dx + 284 * xform.sc, xform.dy + 274 * xform.sc);
        ctx.lineTo(xform.dx + 1046 * xform.sc, xform.dy + 346 * xform.sc);
        ctx.lineTo(xform.dx + 1044 * xform.sc, xform.dy + 836 * xform.sc);
        ctx.lineTo(xform.dx + 291 * xform.sc, xform.dy + 646 * xform.sc);
        ctx.closePath();
        ctx.clip();

        var sweepX = xform.dx + lerp(160, 1220, easeInOutCubic(sheenP)) * xform.sc;
        var sweepW = 230 * xform.sc;
        var envS = Math.sin(sheenP * Math.PI);
        var sg = ctx.createLinearGradient(sweepX - sweepW, 240, sweepX + sweepW, 760);
        sg.addColorStop(0.00, 'rgba(248, 252, 255, 0.00)');
        sg.addColorStop(0.50, 'rgba(248, 252, 255, ' + (0.14 * envS).toFixed(3) + ')');
        sg.addColorStop(1.00, 'rgba(248, 252, 255, 0.00)');
        ctx.fillStyle = sg;
        ctx.fillRect(0, 0, STAGE_W, STAGE_H);
        ctx.restore();
      }
    }

    // 11. AUTHORITATIVE GALLERY TYPOGRAPHY (WP3 SEMANTIC TIMING FIX + HIGH-CONTRAST SUBTITLES!)
    //     State A (aT 0.04..2.22s): MANY PACKAGES. -> exits COMPLETELY BEFORE steel columns rise at aT=2.26s!
    //     State B (aT 2.38..5.50s): ONE STANDARDISED UNIT. / One common structural envelope.
    //     State B2 (aT 5.50..6.56s): ONE STANDARDISED UNIT. / One sealed transport unit.
    var capFadeOut = opts.noFadeOut ? 1.0 : (1.0 - smoothstep(6.28, 6.54, aT));
    var capIn = easeOutQuart(seg(aT, 0.04, 0.28));
    var capOp = capIn * capFadeOut;
    if (capOp > 0.015) {
      ctx.save();
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      if (aT < 2.24) {
        var opA = capOp * (1.0 - smoothstep(1.94, 2.22, aT));
        var dyA = lerp(0, -10, smoothstep(1.94, 2.22, aT));
        if (opA > 0.01) {
          ctx.globalAlpha = opA;
          ctx.font = '500 70px "Newsreader", "Source Serif 4", Georgia, serif';
          ctx.fillStyle = '#071B2A';
          ctx.fillText('Many packages.', 82, 122 + dyA);
          ctx.font = '500 34px "IBM Plex Sans", sans-serif';
          ctx.fillStyle = '#113044';
          ctx.fillText('Handled piece by piece.', 84, 170 + dyA);
        }
      } else {
        var opB = capOp * easeOutCubic(seg(aT, 2.36, 2.74));
        var dyB = lerp(12, 0, easeOutCubic(seg(aT, 2.36, 2.74)));
        if (opB > 0.01) {
          ctx.globalAlpha = opB;
          ctx.font = '500 70px "Newsreader", "Source Serif 4", Georgia, serif';
          ctx.fillStyle = '#0D567A';
          var wOne = ctx.measureText('One ').width;
          ctx.fillText('One ', 82, 122 + dyB);
          ctx.fillStyle = '#071B2A';
          ctx.fillText('standardised unit.', 82 + wOne, 122 + dyB);
          ctx.font = '500 34px "IBM Plex Sans", sans-serif';
          ctx.fillStyle = '#113044';
          var sealMorph = smoothstep(5.40, 5.68, aT);
          if (sealMorph < 0.5) {
            ctx.globalAlpha = opB * (1.0 - sealMorph * 2.0);
            ctx.fillText('One steel frame.', 84, 170 + dyB);
          } else {
            ctx.globalAlpha = opB * ((sealMorph - 0.5) * 2.0);
            ctx.fillText('One sealed transport unit.', 84, 170 + dyB);
          }
        }
      }
      ctx.restore();
    }

    ctx.fillStyle = ensureStaticGrads(ctx).flrVig;
    ctx.fillRect(0, STAGE_H - 56, STAGE_W, 56);
  }

  /* ==========================================================================
     ACT V (tSec 6.82s..7.95s -> INDEFINITE LIVING HOLD): DIRECT 1975 ADRIAN MAERSK ARRIVAL
       (Redundant 18-container pullback REMOVED — Beat 17 owns full 385-container vessel scale!)
     ========================================================================== */
  function renderAct5AdrianArrival(ctx, tSec, clk, adrianImg, adrianFg, alpha, rm) {
    var imgShip = state.bm.adrianImg || adrianImg;
    var imgFg   = state.bm.adrianFg  || adrianFg;
    ctx.save();
    ctx.globalAlpha *= clamp01(alpha === undefined ? 1.0 : alpha);

    var pullOut = rm ? 1.0 : easeOutQuart(seg(tSec, 6.82, 7.92));
    var settleDrift = rm ? 0 : Math.sin(clk * 0.24) * 0.0022;
    var adZoom = lerp(2.18, 1.34, pullOut) + settleDrift;
    var adCx = lerp(1560, 1050, pullOut);
    var adCy = lerp(890, 595, pullOut);

    var hw = STAGE_W * 0.5 * adZoom, hh = STAGE_H * 0.5 * adZoom;
    adCx = Math.max(STAGE_W - hw, Math.min(hw, adCx));
    adCy = Math.max(STAGE_H - hh, Math.min(hh, adCy));

    drawCoverImg(ctx, imgShip, adZoom, adCx, adCy, 1.0);

    var grads = ensureStaticGrads(ctx);
    ctx.fillStyle = grads.topSea; ctx.fillRect(0, 0, STAGE_W, STAGE_H);

    // Monumental depth-masked '1975' resolves cleanly behind Adrian Maersk superstructure
    var yrP = rm ? 1.0 : easeOutQuart(seg(tSec, 7.18, 7.90));
    if (yrP > 0.01) {
      ctx.save();
      ctx.globalAlpha *= yrP;
      ctx.font = '400 232px "Newsreader", "Source Serif 4", Georgia, serif';
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      var yrY = lerp(342, 308, yrP);
      ctx.fillStyle = 'rgba(8, 22, 32, 0.34)';
      ctx.fillText('1975', 857, yrY + 4);
      ctx.fillStyle = '#FCF9F2';
      ctx.fillText('1975', 854, yrY);
      ctx.restore();
    }

    if (isDrawable(imgFg)) {
      drawCoverImg(ctx, imgFg, adZoom, adCx, adCy, 1.0);
    }

    ctx.fillStyle = grads.lowSea; ctx.fillRect(0, 0, STAGE_W, STAGE_H);
    ctx.restore();
  }

  /* ==========================================================================
     BEAT 16A INDEPENDENT RENDERER (0.00s..2.65s -> INDEFINITE BREAK-BULK HOLD!)
     ========================================================================== */
  function renderBreakBulkOnly(ctx, tSec, clk, rm, opts) {
    var assets = resolveAssets(opts && opts.assets);
    if (!state.warmed) ensureWarmed(assets, null, null);
    state.lastEvent = 1;
    state.lastStageLabel = 'Historical break-bulk cargo (independent hold)';
    ctx.clearRect(0, 0, STAGE_W, STAGE_H);
    renderAct1BreakBulk(ctx, tSec, clk, assets, 1.0, { bridgeOut: false, rm: rm });
  }

  /* ==========================================================================
     BEAT 16B INDEPENDENT RENDERER (0.00s..7.95s -> INDEFINITE 1975 ADRIAN HOLD!)
       - 0.00..0.42s: Smooth cargo correspondence push from break-bulk quay into HERO A
       - 0.40..7.00s: V6 studio assembly (HERO A -> 3 cargo layers -> steel frame -> HERO B -> HERO C)
       - 6.82..7.95s -> HOLD: Direct motivated dissolve onto archival 1975 Adrian Maersk!
     ========================================================================== */
  function renderAssemblySolution(ctx, tSec, clk, adrianImg, adrianFg, rm, opts) {
    var assets = resolveAssets(opts && opts.assets);
    if (!state.warmed) ensureWarmed(assets, adrianImg, adrianFg);

    state.lastEvent = tSec < 0.42 ? 1 : (tSec < 2.65 ? 2 : (tSec < 5.95 ? 3 : (tSec < 7.00 ? 4 : 5)));
    state.lastStageLabel = state.lastEvent === 1
      ? 'Break-bulk cargo correspondence'
      : (state.lastEvent === 2
        ? 'Layered cargo organisation'
        : (state.lastEvent === 3
          ? 'Multi-axis structural assembly'
          : (state.lastEvent === 4
            ? 'One monumental Maersk container'
            : '1975 Adrian Mærsk arrival')));

    ctx.clearRect(0, 0, STAGE_W, STAGE_H);
    if (rm) {
      renderAct5AdrianArrival(ctx, 7.95, 0, adrianImg, adrianFg, 1.0, true);
      return;
    }

    if (tSec < 0.44) {
      var bridge12 = easeInOutCubic(seg(tSec, 0.20, 0.42));
      if (bridge12 < 0.996) {
        renderAct1BreakBulk(ctx, tSec, clk, assets, 1.0, { bridgeOut: true, rm: false });
      }
      if (bridge12 > 0.004) {
        ctx.save();
        ctx.globalAlpha = bridge12;
        renderStudioAssemblyV5(ctx, Math.max(0.0, tSec - 0.40), clk, assets, {});
        ctx.restore();
      }
      return;
    }

    if (tSec < 6.76) {
      renderStudioAssemblyV5(ctx, tSec - 0.40, clk, assets, {});
      return;
    }

    // Clean 2-phase Scandinavian maritime mist handoff (ZERO container-over-wake double-exposure ghosting!):
    //   6.76..7.00s: Monumental HERO C glides smoothly into overcast marine slate (#6D8693)
    //   7.00..7.26s: Archival 1975 Adrian Maersk emerges ALONE out of that slate into living hold!
    if (tSec < 7.00) {
      var toMist = easeInOutCubic(seg(tSec, 6.76, 7.00));
      renderStudioAssemblyV5(ctx, tSec - 0.40, clk, assets, {});
      ctx.save();
      ctx.globalAlpha = toMist;
      var gm1 = ctx.createLinearGradient(0, 0, 0, STAGE_H);
      gm1.addColorStop(0.0, '#8EA4B0');
      gm1.addColorStop(1.0, '#4E6876');
      ctx.fillStyle = gm1; ctx.fillRect(0, 0, STAGE_W, STAGE_H);
      ctx.restore();
      return;
    }

    renderAct5AdrianArrival(ctx, tSec, clk, adrianImg, adrianFg, 1.0, false);
    if (tSec < 7.28) {
      var fromMist = 1.0 - easeOutCubic(seg(tSec, 7.00, 7.28));
      ctx.save();
      ctx.globalAlpha = fromMist;
      var gm2 = ctx.createLinearGradient(0, 0, 0, STAGE_H);
      gm2.addColorStop(0.0, '#8EA4B0');
      gm2.addColorStop(1.0, '#4E6876');
      ctx.fillStyle = gm2; ctx.fillRect(0, 0, STAGE_W, STAGE_H);
      ctx.restore();
    }
  }

  // Dedicated Assembly-Only Proof renderer
  function renderAssemblyOnly(ctx, aT, clk, opts) {
    var assets = resolveAssets(opts && opts.assets);
    if (!state.warmed) ensureWarmed(assets, null, null);
    ctx.clearRect(0, 0, STAGE_W, STAGE_H);
    renderStudioAssemblyV5(ctx, aT, clk, assets, { noFadeOut: true });
  }

  global.CIFBeat16RevolutionEngine = {
    version: '6.0-remaster-split',
    renderBreakBulkOnly: renderBreakBulkOnly,
    renderAssemblySolution: renderAssemblySolution,
    render: renderAssemblySolution,
    renderAssemblyOnly: renderAssemblyOnly,
    warmup: function (adrianImg, adrianFg, assetsObj) {
      ensureWarmed(resolveAssets(assetsObj), adrianImg, adrianFg);
    },
    getState: function () {
      return {
        version: '6.0-remaster-split',
        event: state.lastEvent,
        stageLabel: state.lastStageLabel,
        cargoUnits: CARGO_PLAN.length,
        uniqueCargoModels: 10,
        structuralStages: 6,
        warmed: state.warmed,
        bitmapCount: Object.keys(state.bm).length
      };
    }
  };
})(window);
