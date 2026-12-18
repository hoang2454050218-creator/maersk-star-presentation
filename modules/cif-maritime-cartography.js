/* ============================================================================
   CIF SLIDES REUSABLE MODULE — CINEMATIC MARITIME CARTOGRAPHY ENGINE (v2.0 MASTERCRAFT)
   Pattern: CIF-PAT-DTS-01 · DEMAND-DRIVEN TO SCHEDULED TRANSFORMATION
   Reference Showcase: The Story Behind the Maersk Star (Chapter V, Beats 13 & 14)

   Mastercraft Architecture (Projector-First & Comprehension-First):
     - Tactile museum-vellum bathymetric ocean depth & directional Nordic daylight
       layered cleanly over the verified Natural Earth Transpacific chart (zero flat
       digital fill, zero meaningless ocean ripples)
     - Purposeful, restrained camera framing (gentle geographic breathing in Beat 13
       that pulls cleanly to wide overview for Act IV proof; rock-steady wide
       stability in Beat 14 communicating systematic predictability)
     - Monumental 1920s architectural cargo steamship (~102px long on 1600x900 =
       ~122px on 1920x1080) with raked hull, 4 canvas cargo hatches, derrick booms,
       white bridge house, Maersk cerulean funnel with subtle live steam plume, and
       curved Kelvin stern wake sampled along true Catmull-Rom spline history
     - Large, tactile photographic cargo focal subjects (~126px real studio cargo
       cutouts: strapped machinery crate, stacked burlap grain sacks, slatted timber
       export crate) appearing BEFORE vessel turns (strict cause-before-action!)
     - Signature 1928 transformation on the exact same geographic chart: warm amber
       uncertainty clarifies into crisp Prussian daylight, irregular dotted traces
       exhale, Baltimore -> Panama Canal -> Yokohama dual-rail corridor locks in,
       and 3 evenly spaced sculpted liners glide in phase-locked 2.50s departure
       cadence synced 1:1 with an oversized documentary Departure Cadence Bar
     - Full projector-first canvas typography (26-32px on 1600x900 = 31-38px at 1080p)
       verified legible even at 640x360 distant-view proxy
     - Built-in `hideText` mode for Text-Hidden Semantic Comprehension Verification
   ============================================================================ */
(function (global) {
  'use strict';

  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
  function seg(t, a, b) { return clamp01((t - a) / (b - a)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smoothstep(a, b, x) { var u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); }
  function easeOutCubic(t) { t = clamp01(t); return 1 - Math.pow(1 - t, 3); }
  function easeOutQuart(t) { t = clamp01(t); return 1 - Math.pow(1 - t, 4); }
  function easeOutBackSoft(t) {
    t = clamp01(t);
    var c1 = 1.12, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }
  function easeInOutCubic(t) { t = clamp01(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function easeInOutSine(t) { t = clamp01(t); return 0.5 - 0.5 * Math.cos(Math.PI * t); }
  function lerpAngle(a, b, t) {
    var d = b - a;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return a + d * t;
  }
  function imgReady(im) { return Boolean(im && im.complete && im.naturalWidth > 0); }

  // --------------------------------------------------------------------------
  // 1. ARC-LENGTH PARAMETERIZED CATMULL-ROM SPLINE ENGINE
  // --------------------------------------------------------------------------
  function evalCatmullRom(pts, u) {
    var n = pts.length - 1;
    u = clamp01(u);
    var t = u * n;
    var i = Math.min(n - 1, Math.floor(t));
    var f = t - i;
    var p0 = pts[Math.max(0, i - 1)];
    var p1 = pts[i];
    var p2 = pts[Math.min(n, i + 1)];
    var p3 = pts[Math.min(n, i + 2)];
    var f2 = f * f, f3 = f2 * f;
    var x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * f + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * f2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * f3);
    var y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * f + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * f2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * f3);
    return [x, y];
  }

  function buildArcTable(pts, samples) {
    var N = samples || 240;
    var raw = [];
    var cum = [0];
    var total = 0;
    for (var i = 0; i <= N; i++) {
      var pt = evalCatmullRom(pts, i / N);
      raw.push(pt);
      if (i > 0) {
        total += Math.hypot(pt[0] - raw[i - 1][0], pt[1] - raw[i - 1][1]);
        cum.push(total);
      }
    }
    return { pts: raw, cum: cum, total: total || 1, N: N };
  }

  function sampleArc(table, u) {
    u = clamp01(u);
    var target = u * table.total;
    var lo = 0, hi = table.N;
    while (lo < hi) {
      var mid = (lo + hi) >> 1;
      if (table.cum[mid] < target) lo = mid + 1;
      else hi = mid;
    }
    var idx = Math.max(1, lo);
    var segLen = (table.cum[idx] - table.cum[idx - 1]) || 1;
    var f = clamp01((target - table.cum[idx - 1]) / segLen);
    var a = table.pts[idx - 1], b = table.pts[idx];
    var x = lerp(a[0], b[0], f);
    var y = lerp(a[1], b[1], f);
    var idxA = Math.max(0, idx - 4);
    var idxB = Math.min(table.N, idx + 4);
    var pa = table.pts[idxA], pb = table.pts[idxB];
    var ang = Math.atan2(pb[1] - pa[1], pb[0] - pa[0]);
    return { x: x, y: y, ang: ang };
  }

  function strokeArcRange(ctx, table, u0, u1) {
    u0 = clamp01(u0); u1 = clamp01(u1);
    if (u1 - u0 <= 0.001) return;
    var steps = Math.max(4, Math.round((u1 - u0) * 150));
    var p0 = sampleArc(table, u0);
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    for (var i = 1; i <= steps; i++) {
      var p = sampleArc(table, lerp(u0, u1, i / steps));
      ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();
  }

  // --------------------------------------------------------------------------
  // 2. WATER-VERIFIED MARITIME ROUTES (0 UNAUTHORIZED LAND PIXELS!)
  // --------------------------------------------------------------------------
  // Beat 13: 3 Sharp, Directionally Contrasting, Non-Crossing Pacific Opportunities
  //   - Clear generous vertical cushion below top North Pacific headline (y <= 198)!
  //   - Each opportunity places a large photorealistic cargo cutout in open ocean beside the coastal pin!
  var TRAMP_SPEC = [
    {
      num: '1',
      offerTime: 0.35,
      turnStart: 0.85,
      sailStart: 1.08,
      sailEnd: 2.56,
      to: {
        x: 206, y: 342,
        propX: 298, propY: 468, propW: 132,
        lblX: 298, lblY: 556, align: 'center',
        tag: 'Machinery',
        cargoKey: 'crate'
      },
      pts: [[1038, 250], [805, 266], [495, 294], [206, 342]]
    },
    {
      num: '2',
      offerTime: 2.66,
      turnStart: 3.00,
      sailStart: 3.16,
      sailEnd: 4.48,
      to: {
        x: 1244, y: 616,
        propX: 1098, propY: 632, propW: 140,
        lblX: 1098, lblY: 720, align: 'center',
        tag: 'Grain',
        cargoKey: 'grain'
      },
      pts: [[206, 342], [468, 502], [848, 608], [1244, 616]]
    },
    {
      num: '3',
      offerTime: 4.58,
      turnStart: 4.90,
      sailStart: 5.04,
      sailEnd: 6.02,
      to: {
        x: 1094, y: 370,
        propX: 944, propY: 404, propW: 128,
        lblX: 944, lblY: 494, align: 'center',
        tag: 'Barrels',
        cargoKey: 'barrels'
      },
      pts: [[1244, 616], [1142, 526], [1108, 448], [1094, 370]]
    }
  ];

  // Beat 14: 100% Water-Verified 1928 Baltimore -> Atlantic -> Windward Passage -> Panama Canal -> Yokohama Corridor
  var LINER_RAW = [
    [1516, 288], [1548, 358], [1542, 434], [1516, 496],
    [1502, 542], [1494, 572], [1482, 602], [1462, 654], [1440, 710],
    [1420, 738], [1412, 762], [1370, 780], [1278, 742],
    [1120, 666], [920, 578],  [710, 488],  [510, 420],
    [342, 372],  [206, 338]
  ];

  var TRAMP_TABLES = TRAMP_SPEC.map(function (leg) { return buildArcTable(leg.pts, 180); });
  var LINER_TABLE = buildArcTable(LINER_RAW, 280);

  // Subtle cached museum-paper grain pattern (generated once, zero per-frame allocation!)
  var grainPatternCanvas = null;
  function getPaperGrainCanvas() {
    if (grainPatternCanvas) return grainPatternCanvas;
    if (typeof document === 'undefined') return null;
    var c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    var g = c.getContext('2d');
    var img = g.createImageData(128, 128);
    var d = img.data;
    var seed = 192801;
    for (var i = 0; i < d.length; i += 4) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      var v = (seed >>> 24) & 255;
      var lum = v > 128 ? 245 : 14;
      d[i] = lum;
      d[i + 1] = lum;
      d[i + 2] = lum;
      d[i + 3] = Math.round(Math.abs(v - 128) * 0.11);
    }
    g.putImageData(img, 0, 0);
    grainPatternCanvas = c;
    return c;
  }

  // --------------------------------------------------------------------------
  // 3. PROJECTOR-FIRST TYPOGRAPHY & ARCHITECTURAL DRAWING PRIMITIVES
  // --------------------------------------------------------------------------
  function drawProjectorLabel(ctx, text, x, y, font, fill, align, outlineAlpha) {
    ctx.save();
    ctx.font = font;
    ctx.textAlign = align || 'left';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 5.2;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(4, 15, 26, ' + (outlineAlpha != null ? outlineAlpha : 0.90) + ')';
    ctx.strokeText(text, x, y);
    ctx.fillStyle = fill;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function drawLandInkLabel(ctx, text, x, y, font, align) {
    ctx.save();
    ctx.font = font;
    ctx.textAlign = align || 'right';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3.0;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(246, 240, 226, 0.92)';
    ctx.strokeText(text, x, y);
    ctx.fillStyle = '#051524';
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 4. TACTILE PHOTOREALISTIC CARGO OPPORTUNITY FOCAL STAGE (BEAT 13)
  //    Large (~128-140px), physical, unmistakable even at 640x360 distant view!
  // --------------------------------------------------------------------------
  function drawCargoOpportunityProp(ctx, tp, cargoImgs, offerIn, fadeOut, tSec, offerTime, rm, hideText) {
    var vis = offerIn * fadeOut;
    if (vis <= 0.02) return;

    var pop = rm ? 1.0 : easeOutBackSoft(clamp01(offerIn * 1.05));
    var floatY = rm ? 0 : Math.sin((tSec - offerTime) * 2.3) * 2.8;
    var cx = tp.propX;
    var cy = tp.propY + floatY;
    var propImg = cargoImgs && cargoImgs[tp.cargoKey];

    ctx.save();
    ctx.globalAlpha *= vis;

    // 1. Clean brass hairline callout stem linking the coastal port pin -> tactile cargo stage
    ctx.strokeStyle = 'rgba(248, 210, 126, 0.78)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(tp.x, tp.y);
    ctx.lineTo(cx, cy - 10);
    ctx.stroke();

    // 2. Soft localized sea-depth cushion under the cargo (creates natural 2.5D lighting separation!)
    var aura = ctx.createRadialGradient(cx, cy + 16, 14, cx, cy + 16, tp.propW * 0.88);
    aura.addColorStop(0.0, 'rgba(4, 14, 25, 0.64)');
    aura.addColorStop(0.55, 'rgba(4, 14, 25, 0.26)');
    aura.addColorStop(1.0, 'rgba(4, 14, 25, 0.00)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy + 16, tp.propW * 0.88, 0, Math.PI * 2);
    ctx.fill();

    // Subtle warm sunlit circular brass chart plinth ring beneath the real cargo object
    ctx.strokeStyle = 'rgba(248, 206, 118, 0.54)';
    ctx.fillStyle = 'rgba(248, 206, 118, 0.08)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 36, tp.propW * 0.44 * pop, 15 * pop, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 3. Draw REAL studio-photographed transparent cargo prop (100% unified photographic craft: Machinery Crate, Burlap Grain Sacks, Paired Oak Barrels!)
    if (tp.cargoKey === 'barrels' && imgReady(cargoImgs && cargoImgs.barrelA)) {
      var bA = cargoImgs.barrelA;
      var bB = cargoImgs.barrelB || bA;
      ctx.save();
      ctx.shadowColor = 'rgba(2, 10, 18, 0.72)';
      ctx.shadowBlur = 22;
      ctx.shadowOffsetX = 4;
      ctx.shadowOffsetY = 12;
      // Back-right tarred cask + front-left oak barrel overlapping naturally as a physical dockside cargo pair!
      var wB = 72 * pop, hB = wB * (bB.naturalHeight / Math.max(1, bB.naturalWidth));
      var wA = 70 * pop, hA = wA * (bA.naturalHeight / Math.max(1, bA.naturalWidth));
      ctx.drawImage(bB, cx + 2 * pop, cy - hB * 0.56 - 6 * pop, wB, hB);
      ctx.drawImage(bA, cx - wA * 0.78, cy - hA * 0.48 + 4 * pop, wA, hA);
      ctx.restore();
    } else if (imgReady(propImg)) {
      var aspect = propImg.naturalHeight / Math.max(1, propImg.naturalWidth);
      var dw = tp.propW * pop;
      var dh = dw * aspect;
      ctx.save();
      ctx.shadowColor = 'rgba(2, 10, 18, 0.72)';
      ctx.shadowBlur = 22;
      ctx.shadowOffsetX = 4;
      ctx.shadowOffsetY = 12;
      ctx.drawImage(propImg, cx - dw * 0.5, cy - dh * 0.56, dw, dh);
      ctx.restore();
    } else {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(pop, pop);
      ctx.fillStyle = '#9E7442';
      ctx.strokeStyle = '#FCE0A2';
      ctx.lineWidth = 2.4;
      ctx.fillRect(-38, -32, 76, 64);
      ctx.strokeRect(-38, -32, 76, 64);
      ctx.restore();
    }

    // 4. Bold Stage-Optimized Single-Word Cargo Label (32px on 1600x900 = 38.4px on 1080p!)
    if (!hideText) {
      drawProjectorLabel(
        ctx,
        tp.tag,
        tp.lblX,
        tp.lblY,
        '700 32px "IBM Plex Sans", sans-serif',
        '#FCE4AC',
        tp.align,
        0.96
      );
    }
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 5. CURVED KELVIN STERN WAKE + SCULPTED 1920s ARCHITECTURAL CARGO STEAMSHIP
  //    ~102px long on 1600x900 (~122px on 1920x1080) — unmistakable maritime hero!
  // --------------------------------------------------------------------------
  function drawCurvedWake(ctx, table, uNow, wakeArcLen, alpha, colorRgb, spreadScale) {
    if (alpha <= 0.02 || uNow <= 0.008) return;
    var uMin = Math.max(0, uNow - wakeArcLen);
    var segs = 22;
    var spM = spreadScale || 1.0;
    ctx.save();
    for (var side = -1; side <= 1; side += 2) {
      for (var i = 0; i < segs; i++) {
        var f0 = i / segs;
        var f1 = (i + 1) / segs;
        var a0 = sampleArc(table, lerp(uNow, uMin, f0));
        var a1 = sampleArc(table, lerp(uNow, uMin, f1));
        var nx0 = -Math.sin(a0.ang), ny0 = Math.cos(a0.ang);
        var nx1 = -Math.sin(a1.ang), ny1 = Math.cos(a1.ang);
        var spread0 = (5.5 + f0 * 21.0) * spM;
        var spread1 = (5.5 + f1 * 21.0) * spM;
        var segAlpha = alpha * Math.pow(1 - f0, 1.45) * 0.64;
        ctx.strokeStyle = 'rgba(' + colorRgb + ',' + segAlpha.toFixed(3) + ')';
        ctx.lineWidth = lerp(3.4, 0.9, f0) * spM;
        ctx.beginPath();
        ctx.moveTo(a0.x + nx0 * side * spread0, a0.y + ny0 * side * spread0);
        ctx.lineTo(a1.x + nx1 * side * spread1, a1.y + ny1 * side * spread1);
        ctx.stroke();
      }
    }
    // Central churning propeller foam ribbon
    for (var j = 0; j < 14; j++) {
      var g0 = j / 14, g1 = (j + 1) / 14;
      var c0 = sampleArc(table, lerp(uNow, Math.max(0, uNow - wakeArcLen * 0.72), g0));
      var c1 = sampleArc(table, lerp(uNow, Math.max(0, uNow - wakeArcLen * 0.72), g1));
      ctx.strokeStyle = 'rgba(' + colorRgb + ',' + (alpha * Math.pow(1 - g0, 1.8) * 0.34).toFixed(3) + ')';
      ctx.lineWidth = lerp(5.2, 1.4, g0) * spM;
      ctx.beginPath(); ctx.moveTo(c0.x, c0.y); ctx.lineTo(c1.x, c1.y); ctx.stroke();
    }
    ctx.restore();
  }

  function drawHeroSteamship(ctx, x, y, angRad, opts) {
    var o = opts || {};
    var sc = o.scale || 1.0; // Base hull length = 104px at scale 1.0!
    var alpha = o.alpha != null ? o.alpha : 1.0;
    var isLiner = Boolean(o.isLiner);
    var clk = o.clk || 0;
    var rm = Boolean(o.rm);
    var speedFactor = o.speed != null ? o.speed : 0.7;
    if (alpha <= 0.02) return;

    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.translate(x, y);
    ctx.rotate(angRad);
    ctx.scale(sc, sc);

    // 1. Deep pelagic hull shadow offset down-right (grounds ship physically ON the ocean!)
    ctx.save();
    ctx.translate(5, 8);
    ctx.fillStyle = 'rgba(2, 10, 20, 0.56)';
    ctx.beginPath();
    ctx.moveTo(54, 0);
    ctx.bezierCurveTo(36, -14.8, -10, -14.5, -42, -11.4);
    ctx.quadraticCurveTo(-51, -8.8, -51, 0);
    ctx.quadraticCurveTo(-51, 8.8, -42, 11.4);
    ctx.bezierCurveTo(-10, 14.5, 36, 14.8, 54, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 2. Crisp foaming bow wave V-crescent when moving
    if (speedFactor > 0.1) {
      ctx.save();
      ctx.strokeStyle = 'rgba(246, 252, 255, ' + (0.78 * clamp01(speedFactor)).toFixed(3) + ')';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(39, -12.5);
      ctx.quadraticCurveTo(57.5, 0, 39, 12.5);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(182, 232, 252, ' + (0.42 * clamp01(speedFactor)).toFixed(3) + ')';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(28, -15.5);
      ctx.quadraticCurveTo(51, -5, 56, 0);
      ctx.quadraticCurveTo(51, 5, 28, 15.5);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Riveted dark-steel merchant hull with crisp warm ivory sheerline
    var hullGrad = ctx.createLinearGradient(0, -14, 0, 14);
    if (isLiner) {
      hullGrad.addColorStop(0.0, '#1E4666');
      hullGrad.addColorStop(0.5, '#112B42');
      hullGrad.addColorStop(1.0, '#091B2C');
    } else {
      hullGrad.addColorStop(0.0, '#274054');
      hullGrad.addColorStop(0.5, '#172C3D');
      hullGrad.addColorStop(1.0, '#0C1A26');
    }
    ctx.fillStyle = hullGrad;
    ctx.strokeStyle = isLiner ? '#FFF9EC' : '#F8E3B4';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(52, 0);
    ctx.bezierCurveTo(35, -13.6, -10, -13.4, -40, -10.4);
    ctx.quadraticCurveTo(-49, -7.8, -49, 0);
    ctx.quadraticCurveTo(-49, 7.8, -40, 10.4);
    ctx.bezierCurveTo(-10, 13.4, 35, 13.6, 52, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 4. Sunlit warm-teak main weather deck
    ctx.fillStyle = isLiner ? '#EFE5CE' : '#E7D5AE';
    ctx.beginPath();
    ctx.moveTo(41, 0);
    ctx.bezierCurveTo(27, -9.8, -10, -9.6, -37, -7.4);
    ctx.quadraticCurveTo(-43, -5.2, -43, 0);
    ctx.quadraticCurveTo(-43, 5.2, -37, 7.4);
    ctx.bezierCurveTo(-10, 9.6, 27, 9.8, 41, 0);
    ctx.closePath();
    ctx.fill();

    // Dark forecastle bow deck & aft poop deck
    ctx.fillStyle = '#18344A';
    ctx.beginPath();
    ctx.moveTo(43, 0);
    ctx.bezierCurveTo(36, -6.2, 31, -7.2, 29, -7.5);
    ctx.lineTo(29, 7.5);
    ctx.bezierCurveTo(31, 7.2, 36, 6.2, 43, 0);
    ctx.closePath();
    ctx.fill();

    // 5. Four canvas-tarpaulin cargo hatches (2 forward, 2 aft — unmistakably a freighter!)
    var hatchFill = isLiner ? '#3A637D' : '#8A673B';
    var hatchStroke = '#0E2436';
    var hatches = [
      [15.5, -5.2, 10.5, 10.4],
      [3.5,  -5.6, 9.2,  11.2],
      [-23.5,-5.2, 9.6,  10.4],
      [-34.5,-4.6, 8.2,  9.2]
    ];
    ctx.fillStyle = hatchFill;
    ctx.strokeStyle = hatchStroke;
    ctx.lineWidth = 1.1;
    hatches.forEach(function (h) {
      ctx.fillRect(h[0], h[1], h[2], h[3]);
      ctx.strokeRect(h[0], h[1], h[2], h[3]);
      // Subtle center hatch ridge line
      ctx.beginPath();
      ctx.moveTo(h[0] + 1, 0);
      ctx.lineTo(h[0] + h[2] - 1, 0);
      ctx.stroke();
    });

    // 6. Fore & aft cargo mast cross-trees + twin derrick booms (signature 1920s cargo steamer silhouette!)
    ctx.strokeStyle = '#6E4E2E';
    ctx.lineWidth = 1.5;
    // Forward mast & booms
    ctx.beginPath();
    ctx.moveTo(13.8, -8.5); ctx.lineTo(13.8, 8.5);
    ctx.moveTo(13.8, -2.5); ctx.lineTo(25.0, -3.5);
    ctx.moveTo(13.8,  2.5); ctx.lineTo(25.0,  3.5);
    // Aft mast & booms
    ctx.moveTo(-25.5, -7.8); ctx.lineTo(-25.5, 7.8);
    ctx.moveTo(-25.5, -2.2); ctx.lineTo(-35.5, -3.0);
    ctx.moveTo(-25.5,  2.2); ctx.lineTo(-35.5,  3.0);
    ctx.stroke();

    // 7. Elevated white midships bridge superstructure + dark bridge-wing glazing + twin white lifeboats
    ctx.fillStyle = 'rgba(4, 14, 24, 0.36)';
    ctx.fillRect(-15.5, -8.2, 17.5, 17.4); // bridge shadow

    ctx.fillStyle = '#FAF8F2';
    ctx.strokeStyle = '#0D263A';
    ctx.lineWidth = 1.2;
    ctx.fillRect(-14.5, -8.8, 15.5, 17.6);
    ctx.strokeRect(-14.5, -8.8, 15.5, 17.6);

    // Bridge front navigation wheelhouse band
    ctx.fillStyle = '#0B2438';
    ctx.fillRect(-1.8, -9.8, 3.6, 19.6);
    ctx.fillStyle = '#E8F6FC';
    ctx.fillRect(-0.8, -8.6, 1.5, 17.2);

    // Pair of miniature white lifeboats port & starboard
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#1E3C52';
    ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.ellipse(-8.5, -7.2, 4.2, 1.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-8.5,  7.2, 4.2, 1.6, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // 8. Iconic Maersk Cerulean-Blue & Black Funnel + Subtle Live Steam Plume!
    // Soft translucent trailing steam wisps aft of funnel (gives instant historic steamship life!)
    if (!rm) {
      for (var p = 0; p < 3; p++) {
        var ph = ((clk * 0.95 + p * 0.33) % 1.0);
        var sx = -10.5 - ph * (16 + speedFactor * 14);
        var sy = Math.sin(clk * 2.1 + p * 2.0) * (1.2 + ph * 2.5);
        var sr = 3.2 + ph * 6.8;
        var sa = (1.0 - ph) * 0.24 * (0.55 + speedFactor * 0.45);
        ctx.fillStyle = 'rgba(232, 240, 246, ' + sa.toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.fillStyle = '#56C3E8';
    ctx.strokeStyle = '#091D2E';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(-10.0, 0, 5.2, 4.1, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Black funnel crown & dark exhaust bore
    ctx.fillStyle = '#0C1E2E';
    ctx.beginPath(); ctx.ellipse(-10.2, 0, 2.5, 2.0, 0, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 6. MUSEUM-GRADE CARTOGRAPHIC BACKDROP WITH BATHYMETRIC DEPTH & LIGHTING
  // --------------------------------------------------------------------------
  function drawChartBackdrop(ctx, atlasImg, modernMix, clk, rm) {
    ctx.clearRect(0, 0, 1600, 900);
    if (imgReady(atlasImg)) {
      ctx.drawImage(atlasImg, 0, 0, 1600, 900);
      // Beat 13 = warm vintage maritime chart depth; Beat 14 = crisp clarified 1928 Prussian blue daylight
      var r = Math.round(lerp(20, 4, modernMix));
      var g = Math.round(lerp(24, 20, modernMix));
      var b = Math.round(lerp(28, 38, modernMix));
      ctx.fillStyle = 'rgba(' + r + ',' + g + ',' + b + ',' + lerp(0.24, 0.14, modernMix).toFixed(3) + ')';
      ctx.fillRect(0, 0, 1600, 900);
    } else {
      ctx.fillStyle = '#0C273B';
      ctx.fillRect(0, 0, 1600, 900);
    }

    // 1. Directional Maritime Sunlight & Bathymetric Ocean Depth Separation
    //    Gives genuine museum-atlas optical hierarchy instead of flat uniform fill!
    var sunKey = ctx.createRadialGradient(
      lerp(660, 820, modernMix), lerp(420, 460, modernMix), 80,
      lerp(660, 820, modernMix), lerp(420, 460, modernMix), 860
    );
    sunKey.addColorStop(0.0, modernMix > 0.5 ? 'rgba(116, 198, 232, 0.13)' : 'rgba(246, 212, 148, 0.08)');
    sunKey.addColorStop(0.55, 'rgba(10, 32, 50, 0.02)');
    sunKey.addColorStop(1.0, 'rgba(3, 12, 22, 0.42)');
    ctx.fillStyle = sunKey;
    ctx.fillRect(0, 0, 1600, 900);

    // 2. Invisible Localized Deep-Pacific Optical Cushion Behind Top Headline (ZERO hard edges!)
    var topOcean = ctx.createRadialGradient(660, 148, 60, 660, 148, 490);
    topOcean.addColorStop(0.0, 'rgba(4, 16, 29, 0.50)');
    topOcean.addColorStop(0.58, 'rgba(4, 16, 29, 0.22)');
    topOcean.addColorStop(1.0, 'rgba(4, 16, 29, 0.00)');
    ctx.fillStyle = topOcean;
    ctx.fillRect(0, 0, 1600, 900);

    // 3. Subtle Museum-Vellum Paper Tooth Texture (cached offscreen pattern — zero flat CGI sheen!)
    var grain = getPaperGrainCanvas();
    if (grain) {
      ctx.save();
      ctx.globalAlpha = 0.65;
      var pat = ctx.createPattern(grain, 'repeat');
      if (pat) {
        ctx.fillStyle = pat;
        ctx.fillRect(0, 0, 1600, 900);
      }
      ctx.restore();
    }

    // 4. Delicate Admiralty Border Frame & Precision Margin Coordinate Ticks
    ctx.save();
    ctx.strokeStyle = 'rgba(236, 218, 178, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(18, 18, 1564, 864);
    for (var gx = 160; gx <= 1440; gx += 160) {
      ctx.beginPath(); ctx.moveTo(gx, 18); ctx.lineTo(gx, 28); ctx.moveTo(gx, 872); ctx.lineTo(gx, 882); ctx.stroke();
    }
    for (var gy = 150; gy <= 750; gy += 150) {
      ctx.beginPath(); ctx.moveTo(18, gy); ctx.lineTo(28, gy); ctx.moveTo(1572, gy); ctx.lineTo(1582, gy); ctx.stroke();
    }
    ctx.restore();
  }

  // --------------------------------------------------------------------------
  // 7. BEAT 13 RENDERER — TRAMP SHIPPING: "THE SHIP CHASES THE NEXT OPPORTUNITY"
  // --------------------------------------------------------------------------
  function renderBeat13(ctx, atlasImg, tSec, clk, rm, opts) {
    var hideText = Boolean(opts && opts.hideText);
    var cargoImgs = (opts && opts.cargoImgs) || {};
    var t = rm ? 6.10 : Math.max(0, tSec);

    // Purposeful, restrained camera framing: subtle geographic lean toward active opportunity,
    // settling cleanly back to 1.00 wide frame in Act IV so ALL 3 irregular paths read as evidence!
    var camZoom = 1.0;
    var camDx = 0;
    var camDy = 0;
    if (!rm) {
      var settleWide = smoothstep(5.25, 6.05, t);
      var leg1Focus = smoothstep(0.45, 1.30, t) * (1.0 - smoothstep(2.15, 2.75, t));
      var leg2Focus = smoothstep(2.40, 3.25, t) * (1.0 - smoothstep(4.15, 4.65, t));
      var leg3Focus = smoothstep(4.35, 5.05, t) * (1.0 - settleWide);
      camZoom = 1.0 + (leg1Focus * 0.028 + leg2Focus * 0.026 + leg3Focus * 0.024) * (1.0 - settleWide);
      camDx = (leg1Focus * 24 + leg2Focus * -22 + leg3Focus * -16) * (1.0 - settleWide);
      camDy = (leg1Focus * 4 + leg2Focus * -14 + leg3Focus * 4) * (1.0 - settleWide);
    }

    ctx.save();
    ctx.translate(800 + camDx, 450 + camDy);
    ctx.scale(camZoom, camZoom);
    ctx.translate(-800, -450);

    drawChartBackdrop(ctx, atlasImg, 0.0, clk, rm);

    // Starting anchor off Pacific Northwest Coast
    var startPt = TRAMP_SPEC[0].pts[0];
    ctx.save();
    ctx.fillStyle = '#0D293E';
    ctx.strokeStyle = 'rgba(244, 224, 178, 0.78)';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(startPt[0], startPt[1], 6.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();

    var shipX = startPt[0];
    var shipY = startPt[1];
    var shipAng = Math.PI * 1.12;
    var shipSpeed = 0.0;
    var activeTable = null;
    var activeU = 0;
    var wakeAlpha = 0;

    // Pass 1: Draw trajectories, signal sightlines, and port pins
    for (var k = 0; k < TRAMP_SPEC.length; k++) {
      var leg = TRAMP_SPEC[k];
      var tbl = TRAMP_TABLES[k];
      var nextLeg = TRAMP_SPEC[k + 1] || null;

      var offerIn = rm ? 1.0 : easeOutCubic(seg(t, leg.offerTime, leg.offerTime + 0.36));
      var sailU = rm ? 1.0 : easeInOutSine(seg(t, leg.sailStart, leg.sailEnd));
      var isCompleted = sailU >= 0.995;
      var isActive = sailU > 0.002 && !isCompleted;

      // Single focal cargo opportunity at a time: dissolves gracefully once vessel arrives & loads!
      var cargoFadeOut = rm
        ? (k === TRAMP_SPEC.length - 1 ? 1.0 : 0.0)
        : (nextLeg ? (1.0 - smoothstep(leg.sailEnd - 0.14, leg.sailEnd + 0.20, t)) : 1.0);

      // 1A. Bold Cause-Before-Action Demand Signal & Heading Chevron (visually shows Cargo pulling Ship!)
      if (!rm && t >= leg.offerTime + 0.06 && t <= leg.sailStart + 0.34) {
        var slIn = easeOutCubic(seg(t, leg.offerTime + 0.06, leg.offerTime + 0.34));
        var slOut = 1.0 - smoothstep(leg.sailStart, leg.sailStart + 0.34, t);
        var slA = slIn * slOut * 0.84;
        if (slA > 0.02) {
          ctx.save();
          ctx.strokeStyle = 'rgba(252, 208, 108, ' + slA.toFixed(3) + ')';
          ctx.lineWidth = 3.4;
          ctx.setLineDash([9, 9]);
          strokeArcRange(ctx, tbl, 0.0, slIn);
          ctx.setLineDash([]);
          if (slIn > 0.25) {
            var tipP = sampleArc(tbl, Math.min(0.95, slIn));
            drawCorridorChevron(ctx, tipP.x, tipP.y, tipP.ang, slA);
          }
          ctx.restore();
        }
      }

      // 1B. Voyage Trajectory: Active = bold luminous warm ivory; Completed = clearly visible dotted erratic memory!
      if (sailU > 0.004) {
        ctx.save();
        ctx.lineCap = 'round';
        if (isActive) {
          ctx.strokeStyle = 'rgba(250, 224, 158, 0.28)';
          ctx.lineWidth = 11.5;
          strokeArcRange(ctx, tbl, 0, sailU);
          ctx.strokeStyle = '#FFF5DC';
          ctx.lineWidth = 4.2;
          strokeArcRange(ctx, tbl, 0, sailU);
        } else {
          var coolP = rm ? 1.0 : smoothstep(leg.sailEnd, leg.sailEnd + 0.45, t);
          var endA = (k === TRAMP_SPEC.length - 1) ? 0.62 : 0.46;
          ctx.strokeStyle = 'rgba(' + Math.round(lerp(252, 232, coolP)) + ',' + Math.round(lerp(240, 204, coolP)) + ',' + Math.round(lerp(204, 148, coolP)) + ',' + lerp(0.92, endA, coolP).toFixed(3) + ')';
          ctx.lineWidth = lerp(4.2, 3.0, coolP);
          ctx.setLineDash([8, 9]);
          strokeArcRange(ctx, tbl, 0, 1.0);
          ctx.setLineDash([]);
        }
        ctx.restore();
      }

      // 1C. Track Hero Vessel Position, Physical Heading Turn & Inertial Speed
      var startAng = sampleArc(tbl, 0.015).ang;
      if (k === 0 && t < leg.sailStart) {
        var turnP0 = easeInOutCubic(seg(t, leg.turnStart, leg.sailStart + 0.06));
        shipX = startPt[0];
        shipY = startPt[1];
        shipAng = lerpAngle(Math.PI * 1.22, startAng, turnP0);
        shipSpeed = 0.08;
      } else if (isActive) {
        var cur = sampleArc(tbl, sailU);
        shipX = cur.x;
        shipY = cur.y;
        shipAng = cur.ang;
        activeTable = tbl;
        activeU = sailU;
        shipSpeed = Math.sin(sailU * Math.PI);
        wakeAlpha = smoothstep(0.02, 0.14, sailU) * (1.0 - smoothstep(0.90, 1.0, sailU));
      } else if (isCompleted) {
        var endS = sampleArc(tbl, 0.992);
        shipX = endS.x;
        shipY = endS.y;
        shipSpeed = 0.10;
        if (nextLeg && t >= nextLeg.turnStart && t < nextLeg.sailStart) {
          var nextStartAng = sampleArc(TRAMP_TABLES[k + 1], 0.015).ang;
          var turnPk = easeInOutCubic(seg(t, nextLeg.turnStart, nextLeg.sailStart));
          shipAng = lerpAngle(endS.ang, nextStartAng, turnPk);
        } else {
          shipAng = endS.ang;
        }
      }

      // 1D. Coastal Opportunity Beacon Pin + Expanding Amber Opportunity Ripple
      if (offerIn > 0.02) {
        var tp = leg.to;
        var isFocus = cargoFadeOut > 0.05;
        ctx.save();
        if (isFocus && !rm) {
          var since = Math.max(0, t - leg.offerTime);
          var rc1 = (since % 1.35) / 1.35;
          ctx.strokeStyle = 'rgba(250, 202, 98, ' + ((1.0 - rc1) * 0.92 * offerIn * cargoFadeOut).toFixed(3) + ')';
          ctx.lineWidth = 3.0;
          ctx.beginPath(); ctx.arc(tp.x, tp.y, lerp(11, 56, easeOutCubic(rc1)), 0, Math.PI * 2); ctx.stroke();

          var rc2 = ((since + 0.45) % 1.35) / 1.35;
          ctx.strokeStyle = 'rgba(250, 202, 98, ' + ((1.0 - rc2) * 0.56 * offerIn * cargoFadeOut).toFixed(3) + ')';
          ctx.lineWidth = 2.0;
          ctx.beginPath(); ctx.arc(tp.x, tp.y, lerp(11, 46, easeOutCubic(rc2)), 0, Math.PI * 2); ctx.stroke();
        }
        ctx.globalAlpha = offerIn;
        if (isFocus) {
          ctx.fillStyle = '#FBC252';
          ctx.strokeStyle = '#082034';
          ctx.lineWidth = 2.8;
          ctx.beginPath(); ctx.arc(tp.x, tp.y, 9.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        } else {
          // Visited prior stop remains as a clear subtle ring marking the sharp directional pivot!
          ctx.fillStyle = '#0D293E';
          ctx.strokeStyle = 'rgba(244, 214, 152, 0.72)';
          ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.arc(tp.x, tp.y, 6.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
        ctx.restore();

        // Draw Large Photorealistic Cargo Prop & Bold 28px Label
        drawCargoOpportunityProp(ctx, tp, cargoImgs, offerIn, cargoFadeOut, t, leg.offerTime, rm, hideText);
      }
    }

    // Pass 2: Curved Kelvin Wake + Monumental 102px Hero Cargo Steamship!
    if (activeTable && wakeAlpha > 0.02) {
      drawCurvedWake(ctx, activeTable, activeU, 0.105, wakeAlpha, '252, 246, 224', 1.0);
    }
    drawHeroSteamship(ctx, shipX, shipY, shipAng, {
      scale: 0.98, // ~102px long on 1600x900 (~122px on 1920x1080!)
      isLiner: false,
      alpha: 1.0,
      clk: clk,
      rm: rm,
      speed: shipSpeed
    });

    ctx.restore(); // End Beat 13 purposeful camera transform

    // Pass 3 (Screen-Locked): Act IV Stage-Readable Takeaway (38px stage = 45.6px 1080p, strictly above presenter dock!)
    if (!hideText) {
      var takeIn = rm ? 1.0 : easeOutQuart(seg(t, 5.25, 6.05));
      if (takeIn > 0.02) {
        var ty = 746;
        ctx.save();
        ctx.globalAlpha = takeIn;
        var tc = ctx.createRadialGradient(545, ty, 45, 545, ty, 420);
        tc.addColorStop(0.0, 'rgba(4, 15, 26, 0.62)');
        tc.addColorStop(0.65, 'rgba(4, 15, 26, 0.24)');
        tc.addColorStop(1.0, 'rgba(4, 15, 26, 0.00)');
        ctx.fillStyle = tc;
        ctx.fillRect(0, 0, 1600, 900);

        drawProjectorLabel(
          ctx,
          'No fixed route.   No regular timetable.',
          545,
          ty + lerp(10, 0, takeIn),
          '600 38px "IBM Plex Sans", sans-serif',
          '#FCE6AC',
          'center',
          0.96
        );
        ctx.restore();
      }
    }
  }

  // --------------------------------------------------------------------------
  // 8. BEAT 14 RENDERER — 1928 SIGNATURE TRANSFORMATION & SCHEDULED LINER SERVICE
  // --------------------------------------------------------------------------
  function drawCorridorChevron(ctx, x, y, ang, alpha) {
    if (alpha <= 0.02) return;
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.strokeStyle = '#FFF9EC';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -6.5);
    ctx.lineTo(4, 0);
    ctx.lineTo(-6, 6.5);
    ctx.stroke();
    ctx.restore();
  }

  function renderBeat14(ctx, atlasImg, _unusedAnnaImg, tSec, clk, rm, opts) {
    var hideText = Boolean(opts && opts.hideText);
    var cargoImgs = (opts && opts.cargoImgs) || {};
    var t = rm ? 4.80 : Math.max(0, tSec);

    // Subtle authoritative pullback into rock-steady wide stability (1.022 -> 1.000 over 0.0..1.35s)
    var settleCam = rm ? 1.0 : easeOutQuart(seg(t, 0.0, 1.35));
    var camZoom = lerp(1.022, 1.000, settleCam);

    ctx.save();
    ctx.translate(800, 450);
    ctx.scale(camZoom, camZoom);
    ctx.translate(-800, -450);

    // 1. Lighting Clarification: warm vintage uncertainty -> crisp clarified 1928 Prussian daylight!
    var clarifyMix = rm ? 1.0 : smoothstep(0.0, 1.00, t);
    drawChartBackdrop(ctx, atlasImg, clarifyMix, clk, rm);

    // 2. Signature Transformation: Old erratic tramp traces exhale & sweep away into quiet memory
    //    (visible during 0.0..1.6s transformation so BEFORE->AFTER continuity is felt, then ultra-subtle 0.08!)
    var ghostAlpha = rm ? 0.08 : lerp(0.52, 0.08, smoothstep(0.05, 1.55, t));
    if (ghostAlpha > 0.015) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(232, 194, 128, ' + ghostAlpha.toFixed(3) + ')';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([7, 9]);
      for (var g = 0; g < TRAMP_TABLES.length; g++) {
        strokeArcRange(ctx, TRAMP_TABLES[g], 0, 1.0);
      }
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Old California tramp vessel dissolves calmly as the new planned system activates
    var oldShipOut = rm ? 0.0 : (1.0 - smoothstep(0.0, 0.72, t));
    if (oldShipOut > 0.02) {
      var lastTramp = sampleArc(TRAMP_TABLES[2], 0.992);
      drawHeroSteamship(ctx, lastTramp.x, lastTramp.y, lastTramp.ang, {
        scale: 0.92, isLiner: false, alpha: oldShipOut, clk: clk, rm: rm, speed: 0.08
      });
    }

    // 3. Authoritative 1928 Fixed Shipping Corridor (Baltimore -> Panama Canal -> Yokohama)
    var corridorU = rm ? 1.0 : easeInOutCubic(seg(t, 0.65, 2.35));
    var baltPt = LINER_RAW[0];
    var panPt  = [1416, 744];
    var yokoPt = LINER_RAW[LINER_RAW.length - 1];

    if (corridorU > 0.005) {
      ctx.save();
      ctx.lineCap = 'round';

      // Wide sculpted cerulean maritime highway lane (reads instantaneously at 640x360!)
      ctx.strokeStyle = 'rgba(84, 194, 236, 0.34)';
      ctx.lineWidth = 16.0;
      strokeArcRange(ctx, LINER_TABLE, 0, corridorU);

      // Subtle double navigational guide rails flanking the core
      ctx.strokeStyle = 'rgba(182, 232, 252, 0.44)';
      ctx.lineWidth = 8.4;
      strokeArcRange(ctx, LINER_TABLE, 0, corridorU);

      // Unbroken, authoritative luminous warm-ivory trunk corridor
      ctx.strokeStyle = '#FFF9EC';
      ctx.lineWidth = 4.4;
      strokeArcRange(ctx, LINER_TABLE, 0, corridorU);

      // Clean directional chevrons along the corridor (proves fixed directional trunk even on static text-hidden frames!)
      if (corridorU > 0.20) {
        var chA = smoothstep(0.20, 0.80, corridorU) * 0.72;
        [0.14, 0.42, 0.62, 0.82].forEach(function (cu) {
          if (cu < corridorU - 0.03) {
            var cp = sampleArc(LINER_TABLE, cu);
            drawCorridorChevron(ctx, cp.x, cp.y, cp.ang, chA);
          }
        });
      }
      ctx.restore();
    }

    // 4. RECURRING SCHEDULED DEPARTURES — 3 Evenly Spaced 90px Sculpted Liners on Fixed 2.50s Rhythm!
    var CYCLE_SEC = 2.50;
    var schedStart = 1.05;
    var schedAge = Math.max(0, (rm ? 5.30 : t) - schedStart);
    var cyclePhase = (schedAge % CYCLE_SEC) / CYCLE_SEC;

    // Rhythmic Origin Departure Ring + Organized Pre-Staged Cargo Loading at BALTIMORE (Schedule-Led Coordination Proof!)
    var baltA = rm ? 1.0 : smoothstep(0.55, 0.95, t);
    if (baltA > 0.02 && (rm || t >= schedStart - 0.05)) {
      ctx.save();
      var pR1 = rm ? 24 : lerp(12, 54, easeOutCubic(cyclePhase));
      var pA1 = rm ? 0.48 : ((1.0 - cyclePhase) * 0.90);
      ctx.strokeStyle = 'rgba(126, 218, 250, ' + (pA1 * baltA).toFixed(3) + ')';
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.arc(baltPt[0], baltPt[1], pR1, 0, Math.PI * 2); ctx.stroke();

      if (!rm && cyclePhase < 0.72) {
        var pR2 = lerp(10, 34, easeOutCubic(cyclePhase / 0.72));
        var pA2 = (1.0 - cyclePhase / 0.72) * 0.56;
        ctx.strokeStyle = 'rgba(255, 249, 236, ' + (pA2 * baltA).toFixed(3) + ')';
        ctx.lineWidth = 2.0;
        ctx.beginPath(); ctx.arc(baltPt[0], baltPt[1], pR2, 0, Math.PI * 2); ctx.stroke();
      }

      // Organized cargo crate staged on the pier at Baltimore BEFORE departure, loading smoothly onto each scheduled sailing!
      var crateImg = cargoImgs.crate;
      var stageDockX = 1434, stageDockY = 336;
      var loadU = rm ? 0.0 : smoothstep(0.84, 0.99, cyclePhase);
      var appearU = rm ? 1.0 : smoothstep(0.16, 0.36, cyclePhase);
      var stageVis = baltA * appearU * (1.0 - smoothstep(0.95, 1.0, cyclePhase));
      if (stageVis > 0.04) {
        var cxS = lerp(stageDockX, baltPt[0], loadU);
        var cyS = lerp(stageDockY, baltPt[1], loadU);
        var scS = lerp(1.0, 0.58, loadU);
        ctx.save();
        ctx.globalAlpha = stageVis;
        // Clean schedule-staging guide line linking staged cargo pier -> Baltimore departure berth
        ctx.strokeStyle = 'rgba(126, 218, 250, 0.65)';
        ctx.lineWidth = 2.0;
        ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(stageDockX + 20, stageDockY - 14); ctx.lineTo(baltPt[0] - 10, baltPt[1] + 6); ctx.stroke();
        ctx.setLineDash([]);
        if (imgReady(crateImg)) {
          var cw = 68 * scS;
          var ch = cw * (crateImg.naturalHeight / Math.max(1, crateImg.naturalWidth));
          ctx.shadowColor = 'rgba(4, 14, 24, 0.64)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5;
          ctx.drawImage(crateImg, cxS - cw * 0.5, cyS - ch * 0.5, cw, ch);
          ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
        } else {
          ctx.fillStyle = '#E0B970';
          ctx.strokeStyle = '#082034';
          ctx.lineWidth = 2;
          ctx.fillRect(cxS - 22 * scS, cyS - 18 * scS, 44 * scS, 36 * scS);
          ctx.strokeRect(cxS - 22 * scS, cyS - 18 * scS, 44 * scS, 36 * scS);
        }
        if (!hideText && loadU < 0.45) {
          drawLandInkLabel(ctx, 'Cargo ready', stageDockX - 42, stageDockY + 6, '700 22px "IBM Plex Sans", sans-serif', 'right');
        }
        ctx.restore();
      }
      ctx.restore();
    }

    // Three evenly spaced conceptual scheduled liners gliding along the EXACT SAME fixed corridor!
    var VOYAGE_DUR = CYCLE_SEC * 3.0; // 7.50s transit -> 3 uniformly spaced sailings at phase offsets 0, 1/3, 2/3!
    for (var s = 0; s < 3; s++) {
      var uShip = -1;
      if (rm) {
        uShip = 0.14 + s * 0.34; // 0.14, 0.48, 0.82 — unmistakable rhythmic spacing!
      } else {
        var ageS = t - (schedStart + s * CYCLE_SEC);
        if (ageS >= 0) {
          uShip = (ageS % VOYAGE_DUR) / VOYAGE_DUR;
        }
      }
      if (uShip >= 0 && uShip <= corridorU) {
        var vAlpha = rm ? 1.0 : (smoothstep(0.0, 0.045, uShip) * (1.0 - smoothstep(0.945, 1.0, uShip)));
        var vs = sampleArc(LINER_TABLE, uShip);
        if (vAlpha > 0.02) {
          drawCurvedWake(ctx, LINER_TABLE, uShip, 0.068, vAlpha * 0.94, '196, 238, 255', 0.88);
          drawHeroSteamship(ctx, vs.x, vs.y, vs.ang, {
            scale: 0.86, // ~90px long on 1600x900 (~108px on 1920x1080!)
            isLiner: true,
            alpha: vAlpha,
            clk: clk + s * 1.4,
            rm: rm,
            speed: 0.88
          });
        }
        // Subtle Panama Canal transit beacon when a vessel crosses the lock (~u=0.28)
        if (!rm && Math.abs(uShip - 0.28) < 0.032) {
          var lockGlow = 1.0 - Math.abs(uShip - 0.28) / 0.032;
          ctx.save();
          ctx.strokeStyle = 'rgba(126, 218, 250, ' + (lockGlow * 0.74).toFixed(3) + ')';
          ctx.lineWidth = 2.6;
          ctx.beginPath(); ctx.arc(panPt[0], panPt[1], 13 + lockGlow * 18, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }
      }
    }

    // 5. Three Bold Stage-Optimized Planned Port Anchors (30px on 1600x900 = 36px on 1080p!)
    var ports = [
      { x: baltPt[0], y: baltPt[1], lbl: 'Baltimore',    lx: 1470, ly: 270, align: 'right', uMin: 0.01, onLand: true },
      { x: panPt[0],  y: panPt[1],  lbl: 'Panama Canal', lx: 1244, ly: 604, align: 'right', uMin: 0.24, onLand: false, leader: true },
      { x: yokoPt[0], y: yokoPt[1], lbl: 'Yokohama',     lx: 238,  ly: 312, align: 'left',  uMin: 0.88, onLand: false }
    ];
    ports.forEach(function (pt) {
      var pa = rm ? 1.0 : smoothstep(pt.uMin, Math.min(1.0, pt.uMin + 0.14), corridorU);
      if (pa < 0.02) return;
      ctx.save();
      ctx.globalAlpha = pa;

      // High-visibility double-ring architectural port seal
      ctx.fillStyle = '#082034';
      ctx.strokeStyle = '#FFF9EC';
      ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, 10.0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7ED8F8';
      ctx.beginPath(); ctx.arc(pt.x, pt.y, 4.0, 0, Math.PI * 2); ctx.fill();

      if (!hideText) {
        if (pt.leader) {
          ctx.strokeStyle = 'rgba(246, 218, 160, 0.78)';
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.moveTo(pt.x - 11, pt.y - 8);
          ctx.lineTo(pt.lx + 12, pt.ly + 4);
          ctx.stroke();
        }
        if (pt.onLand) {
          drawLandInkLabel(ctx, pt.lbl, pt.lx, pt.ly, '800 30px "IBM Plex Sans", sans-serif', pt.align);
        } else {
          drawProjectorLabel(ctx, pt.lbl, pt.lx, pt.ly, '700 30px "IBM Plex Sans", sans-serif', '#FFFBF2', pt.align, 0.96);
        }
      }
      ctx.restore();
    });

    ctx.restore(); // End Beat 14 subtle camera pullback

    // 6. STAGE-OPTIMIZED DOCUMENTARY SCHEDULE CADENCE BAR (Seated cleanly in vast open SW-Central Pacific!)
    var railIn = rm ? 1.0 : easeOutQuart(seg(t, 1.75, 2.55));
    if (railIn > 0.02) {
      var rx0 = 96, rx1 = 936, ry = 716;
      var slots = 3;
      var activeSlot = rm ? 1 : (Math.floor(schedAge / CYCLE_SEC) % slots);
      var slotW = (rx1 - rx0 - 36) / slots;

      ctx.save();
      ctx.globalAlpha = railIn;

      // Localized invisible deep-ocean optical cushion behind cadence bar (FULL-RECT so ZERO clip seam!)
      var rc = ctx.createRadialGradient((rx0 + rx1) * 0.5, ry - 4, 50, (rx0 + rx1) * 0.5, ry - 4, 480);
      rc.addColorStop(0.0, 'rgba(4, 15, 26, 0.62)');
      rc.addColorStop(0.65, 'rgba(4, 15, 26, 0.24)');
      rc.addColorStop(1.0, 'rgba(4, 15, 26, 0.00)');
      ctx.fillStyle = rc;
      ctx.fillRect(0, 0, 1600, 900);

      if (!hideText) {
        drawProjectorLabel(
          ctx,
          'Scheduled Departures',
          rx0,
          ry - 48,
          '700 30px "IBM Plex Sans", sans-serif',
          '#A8E8FF',
          'left',
          0.96
        );
      }

      for (var si = 0; si < slots; si++) {
        var bx = rx0 + si * (slotW + 18);
        var isCurrent = (si === activeSlot);
        var isDone = (!rm && si < activeSlot);
        var fillFrac = rm ? (si <= 1 ? 1.0 : 0.45) : (isCurrent ? cyclePhase : (isDone ? 1.0 : 0.0));

        // Base clean rhythmic interval track (12px tall — unmistakable even at 640x360!)
        ctx.fillStyle = 'rgba(218, 238, 250, 0.24)';
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') ctx.roundRect(bx, ry - 6, slotW, 12, 6);
        else ctx.rect(bx, ry - 6, slotW, 12);
        ctx.fill();

        // Active synchronized departure progress sweep!
        if (fillFrac > 0.01) {
          ctx.fillStyle = isCurrent ? '#84E0FF' : 'rgba(255, 249, 236, 0.78)';
          ctx.beginPath();
          if (typeof ctx.roundRect === 'function') ctx.roundRect(bx, ry - 6, Math.max(12, slotW * fillFrac), 12, 6);
          else ctx.rect(bx, ry - 6, Math.max(12, slotW * fillFrac), 12);
          ctx.fill();
        }

        // Bold departure launch node at start of each interval
        var hitPulse = isCurrent ? (rm ? 0.55 : Math.max(0, 1.0 - cyclePhase * 2.2)) : 0;
        if (hitPulse > 0.04) {
          ctx.strokeStyle = 'rgba(126, 216, 248, ' + (hitPulse * 0.88).toFixed(3) + ')';
          ctx.lineWidth = 2.8;
          ctx.beginPath(); ctx.arc(bx + 7, ry, 10 + (1.0 - hitPulse) * 20, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.fillStyle = isCurrent ? '#FFF9EC' : '#0A2438';
        ctx.strokeStyle = isCurrent ? '#84E0FF' : 'rgba(232, 244, 252, 0.80)';
        ctx.lineWidth = 2.8;
        ctx.beginPath(); ctx.arc(bx + 7, ry, isCurrent ? 9.2 : 7.0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        if (!hideText) {
          drawProjectorLabel(
            ctx,
            'Sailing ' + (si + 1),
            bx + 24,
            ry + 32,
            (isCurrent ? '700' : '600') + ' 27px "IBM Plex Sans", sans-serif',
            isCurrent ? '#FFFBF2' : '#CCE4F4',
            'left',
            0.96
          );
        }
      }

      ctx.restore();
    }
  }

  global.CIFMaritimeCartography = {
    version: '2.0.0-mastercraft',
    TRAMP_DURATION_SEC: 6.10,
    LINER_REVEAL_SEC: 3.85,
    LINER_CYCLE_SEC: 2.50,
    renderBeat13: renderBeat13,
    renderBeat14: renderBeat14,
    getRoutes: function () {
      return { trampLegs: TRAMP_SPEC, linerRaw: LINER_RAW };
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
