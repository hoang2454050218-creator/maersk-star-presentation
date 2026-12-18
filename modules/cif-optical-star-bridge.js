/* ============================================================================
   CIF SLIDES REUSABLE MODULE 05 — CIFStarBridge
   Canonical Maersk 7-Point Star Geometry (maeu.svg Fill-11 rInner/rOuter =
   0.358625), Sub-Pixel Anchor Coordinates, Volumetric Sea-Mist Veil, and
   Forged Cast-Iron & Brass Archival Top Tear-Off Rail with Perforated Seam.
   ============================================================================ */
(function (global) {
  'use strict';

  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }

  var STAR_RATIO = 0.358625;

  function drawCanonicalStar(ctx, cx, cy, R, rotRad, fillStyle) {
    var rIn = R * STAR_RATIO;
    var base = -Math.PI * 0.5 + (rotRad || 0);
    var step = Math.PI / 7.0;
    ctx.beginPath();
    for (var i = 0; i < 14; i++) {
      var rad = (i % 2 === 0) ? R : rIn;
      var a = base + i * step;
      var x = cx + Math.cos(a) * rad;
      var y = cy + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    if (fillStyle) {
      ctx.fillStyle = fillStyle;
      ctx.fill();
    }
  }

  // Physical forged cast-iron & brass top binding bar with micro-perforated paper tear seam (Section 14!)
  function drawArchivalTearOffRail(ctx, liftY) {
    if (liftY <= -44) return;
    ctx.save();
    ctx.translate(0, liftY);
    var rg = ctx.createLinearGradient(0, 0, 0, 28);
    rg.addColorStop(0.0, '#222A33');
    rg.addColorStop(0.55, '#141A22');
    rg.addColorStop(1.0, '#090D12');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, 1600, 28);
    // Brass bevel highlight line along bottom edge of iron clamp
    ctx.fillStyle = 'rgba(232, 207, 156, 0.38)';
    ctx.fillRect(0, 27, 1600, 1.5);
    // Cast shadow beneath binding bar
    var sh = ctx.createLinearGradient(0, 28, 0, 48);
    sh.addColorStop(0.0, 'rgba(3, 8, 14, 0.58)');
    sh.addColorStop(1.0, 'rgba(3, 8, 14, 0.0)');
    ctx.fillStyle = sh;
    ctx.fillRect(0, 28, 1600, 20);
    // Perforated paper tear-off pinholes right below the clamp!
    ctx.fillStyle = 'rgba(22, 18, 12, 0.52)';
    for (var px = 36; px < 1570; px += 14) {
      ctx.beginPath(); ctx.arc(px, 34, 1.35, 0, Math.PI * 2); ctx.fill();
    }
    // 3 forged brass binding studs
    [320, 800, 1280].forEach(function (rx) {
      var bg = ctx.createRadialGradient(rx - 2, 12, 1, rx, 14, 7.5);
      bg.addColorStop(0.0, '#F6E0AC');
      bg.addColorStop(0.68, '#9A7C46');
      bg.addColorStop(1.0, '#3D2F18');
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.arc(rx, 14, 7, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  }

  function drawVolumetricMist(ctx, progress, xFrom, xTo, r, g, b, peakAlpha) {
    var env = Math.sin(clamp01(progress) * Math.PI);
    if (env <= 0.005) return;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (var i = 0; i < 4; i++) {
      var frac = clamp01(progress + (i - 1.5) * 0.07);
      var cx = lerp(xFrom, xTo, frac);
      var cy = 360 + (i % 2 === 0 ? -70 : 120) + Math.sin(progress * 4.0 + i) * 35;
      var rad = 640 + i * 110;
      var gr = ctx.createRadialGradient(cx, cy, 40, cx, cy, rad);
      gr.addColorStop(0.0, 'rgba(' + r + ',' + g + ',' + b + ',' + (peakAlpha * env * (0.85 - i * 0.14)).toFixed(3) + ')');
      gr.addColorStop(0.55, 'rgba(' + r + ',' + g + ',' + b + ',' + (peakAlpha * env * 0.30).toFixed(3) + ')');
      gr.addColorStop(1.0, 'rgba(' + r + ',' + g + ',' + b + ',0)');
      ctx.fillStyle = gr;
      ctx.fillRect(0, 0, 1600, 900);
    }
    ctx.restore();
  }

  // Offscreen generator for letterpress-dated full-bleed 1920x1080 chronicle pages
  function buildChronicleLeaf(img, yearStr, eraSub, warmRag) {
    var c = document.createElement('canvas');
    c.width = 1920; c.height = 1080;
    var g = c.getContext('2d');
    g.fillStyle = '#0B1622';
    g.fillRect(0, 0, 1920, 1080);
    if (img && img.naturalWidth) {
      var sc = Math.max(1920 / img.naturalWidth, 1080 / img.naturalHeight);
      var dw = img.naturalWidth * sc, dh = img.naturalHeight * sc;
      g.drawImage(img, (1920 - dw) * 0.5, (1080 - dh) * 0.5, dw, dh);
    }
    if (warmRag) {
      g.fillStyle = 'rgba(218, 200, 168, 0.14)';
      g.fillRect(0, 0, 1920, 1080);
    }
    if (yearStr !== '1883') {
      var rg = g.createRadialGradient(250, 155, 20, 250, 155, 420);
      rg.addColorStop(0.0, 'rgba(6, 14, 24, 0.56)');
      rg.addColorStop(1.0, 'rgba(6, 14, 24, 0.00)');
      g.fillStyle = rg;
      g.fillRect(0, 0, 1920, 1080);
    }
    g.strokeStyle = yearStr === '1883' ? 'rgba(92, 72, 46, 0.42)' : 'rgba(232, 207, 156, 0.45)';
    g.lineWidth = 2;
    g.beginPath(); g.moveTo(96, 62); g.lineTo(1824, 62); g.stroke();
    g.font = '400 132px "Newsreader", Georgia, serif';
    g.fillStyle = yearStr === '1883' ? '#1E150C' : '#F8F4EA';
    g.shadowColor = yearStr === '1883' ? 'rgba(246, 238, 218, 0.50)' : 'rgba(3, 10, 18, 0.86)';
    g.shadowBlur = yearStr === '1883' ? 8 : 18;
    g.textAlign = 'left';
    g.textBaseline = 'top';
    g.fillText(yearStr, 104, 80);
    g.font = '600 22px "IBM Plex Sans", sans-serif';
    g.fillStyle = yearStr === '1883' ? '#3B2C1B' : '#E8CF9C';
    g.fillText(eraSub, 108, 218);
    return c;
  }

  global.CIFStarBridge = {
    STAR_RATIO: STAR_RATIO,
    drawCanonicalStar: drawCanonicalStar,
    drawArchivalTearOffRail: drawArchivalTearOffRail,
    drawVolumetricMist: drawVolumetricMist,
    buildChronicleLeaf: buildChronicleLeaf
  };
})(window);
