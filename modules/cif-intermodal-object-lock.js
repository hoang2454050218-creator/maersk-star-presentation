/* ============================================================================
   CIF SLIDES REUSABLE MODULE 04 — CIFIntermodalEngine (v4 Ultra-Premium Craft)
   - Phase 1 (STS Gantry Portal): Uses our clean overcast-lit studio photograph
     ultra-b19-spreader-box.png (weathered mustard-yellow Bromma telescopic
     spreader locked physically onto weathered corrugated steel MSKU 1975 with
     exact canonical 7-point star — ZERO cyan fringe, ZERO pasted sticker look!)
     suspended cleanly from 4 braided dark steel cables rising from the exact
     spreader pulley sheaves up to the STS crane trolley boom!
   - Phase 2 (Alternative Mode A — Road): Matched overcast Nordic documentary
     semi-truck photograph (ultra-b20a-road-truck.jpg, verified 7-pt star!)
     with clamped horizontal camera glide (0px edge void).
   - Phase 3 (Alternative Mode B — Coupled Freight Rail): Matched overcast
     Nordic coupled electric freight train photograph (ultra-b20b-rail-consist.jpg,
     verified 7-pt star!) with clamped horizontal camera glide (0px edge void).
   ============================================================================ */
(function (global) {
  'use strict';

  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function seg(t, a, b) { return clamp01((t - a) / (b - a)); }
  function easeInOutCubic(t) { t = clamp01(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function easeOutCubic(t) { t = clamp01(t); return 1 - Math.pow(1 - t, 3); }
  function ready(im) { return Boolean(im && im.complete && im.naturalWidth > 0); }

  function drawCover(ctx, img, zoom, panX, panY) {
    if (!ready(img)) return;
    var W = 1600, H = 900;
    var sc = Math.max(W / img.naturalWidth, H / img.naturalHeight) * (zoom || 1.0);
    var dw = img.naturalWidth * sc, dh = img.naturalHeight * sc;
    var maxPx = Math.max(0, (dw - W) * 0.5);
    var maxPy = Math.max(0, (dh - H) * 0.5);
    var px = Math.max(-maxPx, Math.min(maxPx, panX || 0));
    var py = Math.max(-maxPy, Math.min(maxPy, panY || 0));
    ctx.drawImage(img, (W - dw) * 0.5 + px, (H - dh) * 0.5 + py, dw, dh);
  }

  function renderIntermodal(ctx, imgs, tSec) {
    var W = 1600, H = 900;
    ctx.fillStyle = '#07111C';
    ctx.fillRect(0, 0, W, H);

    // PHASE 1 (0.00..3.70s): Ship -> Unobstructed Open STS Crane Portal (Authentic Overcast Spreader + Container!)
    if (tSec < 3.70) {
      var fadeOut = 1.0 - seg(tSec, 3.30, 3.68);
      var hoistP = easeInOutCubic(seg(tSec, 0.25, 3.05));
      ctx.save();
      ctx.globalAlpha = fadeOut;
      drawCover(ctx, imgs.craneBg, lerp(1.04, 1.01, hoistP), 0, 0);

      var sway = Math.sin(tSec * 2.0) * (1.0 - hoistP) * 2.8;
      var bx = lerp(744, 766, easeInOutCubic(seg(tSec, 0.20, 1.45))) + sway;
      var by = lerp(552, 678, easeInOutCubic(seg(tSec, 0.45, 3.05)));
      var asmW = 194;
      var asmH = ready(imgs.ultraSpreaderBox) ? (asmW * (imgs.ultraSpreaderBox.naturalHeight / imgs.ultraSpreaderBox.naturalWidth)) : 86;

      // 4 taut multi-strand dark steel hoist cables anchored cleanly behind the overhead crane boom crossbeam!
      var cableTopY = 324;
      var sheaveY = by - asmH * 0.36;
      [-0.215, -0.195, 0.195, 0.215].forEach(function (frac) {
        var rx = bx + asmW * frac;
        ctx.strokeStyle = 'rgba(24, 32, 40, 0.90)';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(rx, cableTopY); ctx.lineTo(rx, sheaveY); ctx.stroke();
        ctx.strokeStyle = 'rgba(205, 214, 222, 0.36)';
        ctx.lineWidth = 0.6;
        ctx.beginPath(); ctx.moveTo(rx + 0.9, cableTopY); ctx.lineTo(rx + 0.9, sheaveY); ctx.stroke();
      });

      // Soft physical quay contact shadow intensifying naturally as the heavy container lowers toward concrete
      var qSh = ctx.createRadialGradient(bx, 756, 16, bx, 756, 122);
      qSh.addColorStop(0.0, 'rgba(10, 16, 22, ' + lerp(0.16, 0.44, hoistP).toFixed(3) + ')');
      qSh.addColorStop(1.0, 'rgba(10, 16, 22, 0.0)');
      ctx.fillStyle = qSh; ctx.fillRect(bx - 135, 738, 270, 38);

      if (ready(imgs.ultraSpreaderBox)) {
        ctx.drawImage(imgs.ultraSpreaderBox, bx - asmW * 0.5, by - asmH * 0.5, asmW, asmH);
      } else {
        if (ready(imgs.spreader)) ctx.drawImage(imgs.spreader, bx - 98, by - 62, 196, 26);
        if (ready(imgs.heroBox)) ctx.drawImage(imgs.heroBox, bx - 93, by - 39, 186, 78);
      }

      // Draw foreground steel gantry portal mask LAST so the crane crossbeam physically occludes the hoist cables!
      if (ready(imgs.craneMask)) {
        drawCover(ctx, imgs.craneMask, lerp(1.04, 1.01, hoistP), 0, 0);
      }
      ctx.restore();
    }

    // PHASE 2 (3.35..5.88s): ALTERNATIVE MODE A — DOCUMENTARY ROAD SEMI-TRUCK (Restrained Zoom, 100% Uncropped Cab & Open Quay Ahead!)
    if (tSec >= 3.35 && tSec < 5.90) {
      var inA = seg(tSec, 3.38, 3.74);
      var outA = 1.0 - seg(tSec, 5.46, 5.86);
      var driveA = easeOutCubic(seg(tSec, 3.45, 5.80));
      ctx.save();
      ctx.globalAlpha = inA * outA;
      // Positive -> negative panX smoothly tracks rightward along the semi-truck's forward direction while keeping 100% of cab & trailer inside frame!
      drawCover(ctx, imgs.docRoad || imgs.truckBg || imgs.unifiedQuay, lerp(1.04, 1.006, driveA), lerp(24, -18, driveA), 0);
      ctx.restore();
    }

    // PHASE 3 (5.48..8.00s+): ALTERNATIVE MODE B — DOCUMENTARY COUPLED FREIGHT RAIL (v6_b20b_rail_consist_hero.jpg)
    // Complete uncropped Siemens Vectron electric locomotive LEADING RIGHTWARD + headlights + open steel track ahead + coupled Maersk flatcar!
    if (tSec >= 5.48) {
      var inB = seg(tSec, 5.50, 5.88);
      var driveB = easeOutCubic(seg(tSec, 5.54, 7.98));
      ctx.save();
      ctx.globalAlpha = inB;
      // Restrained zoom (1.04 -> 1.005) & gentle rightward-tracking pan so leading locomotive nose + headlights + clear right track NEVER crop on any frame!
      drawCover(ctx, imgs.docRail || imgs.railBg || imgs.unifiedQuay, lerp(1.04, 1.005, driveB), lerp(26, -14, driveB), 0);
      ctx.restore();
    }
  }

  global.CIFIntermodalEngine = { render: renderIntermodal };
})(window);
