/* ============================================================================
   CIF SLIDES REUSABLE MODULE 03 — CIFSteamCausality (v7.0 Living Visual Craft)
   100% Mechanically Coherent, Vivid & Instantly Self-Explanatory Steam Propulsion:
   - LIVING SAIL vs. STEAM HEADWIND DUEL (top-left integrated blueprint sea lanes):
       * Visually PROVES why Peter switched from sail to steam in 2 seconds!
       * Opposing wind gusts (<-) stall & rock the sailing barque; the steamship
         drives steadily forward (->) leaving a crisp wake trail!
   - STRICT SEQUENTIAL PHYSICAL CAUSALITY (ZERO simultaneous startup!):
       Step 1 (0.00..1.85s): 1. HEAT — Firebox roars, 32 live boiling bubbles churn
                              above fire-tubes, real boiler-dome pressure gauge needle
                              at exact (1279, 183) sweeps up to operating pressure;
                              pistons & propeller stay COMPLETELY STILL!
       Step 2 (1.50..3.15s): 2. STEAM PRESSURE — Dense pressurized steam jets & glowing
                              pulse waves shoot down the overhead copper manifold into
                              the upper HP/LP cylinder bores.
       Step 3 (2.90..4.55s): 3. PISTONS & CRANK — Expanding steam pushes HP/LP pistons
                              down (live synchronized downward force arrows inside bores
                              on each power stroke!) -> C2-smooth crankshaft startup!
       Step 4 (4.20..6.00s): 4. PROPELLER THRUST — Turned-steel shaft drives 4-blade
                              cast-bronze screw -> aquamarine cavitation jet blasts aft
                              while illuminated forward thrust indicator drives vessel right!
       Hold   (6.00s+):      Full linked operational steam cycle runs smoothly forever.
   ============================================================================ */
(function (global) {
  'use strict';

  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function seg(t, a, b) { return clamp01((t - a) / (b - a)); }
  function smoothstep(a, b, x) { var u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); }
  function ready(im) {
    return Boolean(im && ((im.complete && im.naturalWidth > 0) || (typeof ImageBitmap !== 'undefined' && im instanceof ImageBitmap && im.width > 0)));
  }
  function imW(im) { return (im && (im.naturalWidth || im.width)) || 1; }
  function imH(im) { return (im && (im.naturalHeight || im.height)) || 1; }

  var STEAM_PIPE_PTS = [
    [1168, 212], [1090, 200], [1008, 148], [918, 124], [818, 124], [742, 134], [716, 174], [716, 218]
  ];
  function samplePipe(u) {
    u = clamp01(u);
    var f = u * (STEAM_PIPE_PTS.length - 1);
    var i = Math.min(STEAM_PIPE_PTS.length - 2, Math.floor(f));
    var k = f - i;
    return [
      lerp(STEAM_PIPE_PTS[i][0], STEAM_PIPE_PTS[i + 1][0], k),
      lerp(STEAM_PIPE_PTS[i][1], STEAM_PIPE_PTS[i + 1][1], k)
    ];
  }
  function samplePipeTangent(u) {
    var a = samplePipe(Math.max(0, u - 0.02));
    var b = samplePipe(Math.min(1, u + 0.02));
    return Math.atan2(b[1] - a[1], b[0] - a[0]);
  }

  function integrateMechanicalPhase(tSec, tStart, rampDur, omegaRadSec) {
    var u = tSec - tStart;
    if (u <= 0) return 0;
    if (u < rampDur) {
      var r = u / rampDur;
      return omegaRadSec * rampDur * (r * r * r - 0.5 * r * r * r * r);
    }
    return omegaRadSec * (0.5 * rampDur + (u - rampDur));
  }

  function drawTurnedSteelShaft(ctx, x0, x1, shaftY, halfR, rotPhase, fireboxGlow) {
    var w = x1 - x0;
    if (w <= 1) return;
    ctx.save();
    ctx.fillStyle = 'rgba(4, 6, 8, 0.72)';
    ctx.fillRect(x0, shaftY + halfR - 1, w, 5);

    var shG = ctx.createLinearGradient(0, shaftY - halfR, 0, shaftY + halfR);
    shG.addColorStop(0.00, '#13171B');
    shG.addColorStop(0.16, '#434A51');
    shG.addColorStop(0.32, '#9CA4AC');
    shG.addColorStop(0.45, '#CFD5DA');
    shG.addColorStop(0.62, '#545B62');
    shG.addColorStop(0.84, '#24292E');
    shG.addColorStop(1.00, '#0C0F12');
    ctx.fillStyle = shG;
    ctx.fillRect(x0, shaftY - halfR, w, halfR * 2);

    var glintY = shaftY - halfR * 0.65 + rotPhase * (halfR * 1.15);
    var gBand = ctx.createLinearGradient(0, glintY - 3, 0, glintY + 3);
    gBand.addColorStop(0.0, 'rgba(235, 240, 244, 0.0)');
    gBand.addColorStop(0.5, 'rgba(235, 240, 244, 0.30)');
    gBand.addColorStop(1.0, 'rgba(235, 240, 244, 0.0)');
    ctx.fillStyle = gBand;
    ctx.fillRect(x0 + 1, glintY - 3, w - 2, 6);

    if (fireboxGlow > 0.01) {
      var wG = ctx.createLinearGradient(x0, shaftY, x1, shaftY);
      wG.addColorStop(0.0, 'rgba(255, 160, 62, 0.0)');
      wG.addColorStop(1.0, 'rgba(255, 160, 62, ' + (0.22 * fireboxGlow).toFixed(3) + ')');
      ctx.fillStyle = wG;
      ctx.fillRect(x0, shaftY - halfR, w, halfR * 2);
    }

    ctx.strokeStyle = 'rgba(8, 10, 12, 0.72)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(x0, shaftY - halfR); ctx.lineTo(x1, shaftY - halfR);
    ctx.moveTo(x0, shaftY + halfR); ctx.lineTo(x1, shaftY + halfR);
    ctx.stroke();
    ctx.restore();
  }

  function drawBoltedFlangeCoupling(ctx, cx, shaftY, rotPhase) {
    ctx.save();
    ctx.fillStyle = 'rgba(4, 6, 8, 0.70)';
    ctx.fillRect(cx - 11, shaftY - 14, 22, 30);

    [-5.5, 1.0].forEach(function (dx) {
      var fg = ctx.createLinearGradient(0, shaftY - 14, 0, shaftY + 14);
      fg.addColorStop(0.00, '#1B2025');
      fg.addColorStop(0.26, '#626A72');
      fg.addColorStop(0.46, '#9AA2AA');
      fg.addColorStop(0.74, '#363C42');
      fg.addColorStop(1.00, '#101316');
      ctx.fillStyle = fg;
      ctx.fillRect(cx + dx, shaftY - 13, 4.8, 26);
    });
    ctx.fillStyle = '#090B0D';
    ctx.fillRect(cx - 0.6, shaftY - 13, 1.4, 26);

    for (var bi = 0; bi < 4; bi++) {
      var ang = rotPhase * Math.PI * 2 + bi * (Math.PI * 0.5);
      var cosA = Math.cos(ang);
      if (cosA < -0.15) continue;
      var by = shaftY + Math.sin(ang) * 9.5;
      var lit = 0.45 + 0.55 * Math.max(0, cosA);
      ctx.fillStyle = 'rgb(' + Math.round(186 * lit) + ',' + Math.round(160 * lit) + ',' + Math.round(112 * lit) + ')';
      ctx.fillRect(cx - 7.5, by - 1.7, 15, 3.4);
      ctx.fillStyle = 'rgba(12, 10, 8, 0.65)';
      ctx.fillRect(cx - 7.5, by + 1.2, 15, 0.9);
    }
    ctx.restore();
  }

  function drawCastIronMainBearing(ctx, cx, shaftY, flick) {
    ctx.save();
    var capW = 36, capH = 34;
    var x0 = cx - capW * 0.5, y0 = shaftY - capH * 0.5;

    ctx.fillStyle = 'rgba(5, 7, 9, 0.68)';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(x0 - 2, y0 + 2, capW + 4, capH + 3, 4) : ctx.rect(x0 - 2, y0 + 2, capW + 4, capH + 3);
    ctx.fill();

    var ironG = ctx.createLinearGradient(x0, y0, x0 + capW, y0 + capH);
    ironG.addColorStop(0.00, '#4F5352');
    ironG.addColorStop(0.32, '#343838');
    ironG.addColorStop(0.75, '#202324');
    ironG.addColorStop(1.00, '#141617');
    ctx.fillStyle = ironG;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(x0, y0, capW, capH, 4) : ctx.rect(x0, y0, capW, capH);
    ctx.fill();

    ctx.fillStyle = '#0D0F10';
    ctx.fillRect(x0, shaftY - 0.8, capW, 1.8);
    ctx.strokeStyle = 'rgba(204, 194, 174, 0.24)';
    ctx.lineWidth = 1.0;
    ctx.strokeRect(x0 + 0.5, y0 + 0.5, capW - 1, capH - 1);

    var brG = ctx.createLinearGradient(cx - 10, shaftY - 12, cx + 10, shaftY + 12);
    brG.addColorStop(0.0, '#D4B476');
    brG.addColorStop(0.45, '#8A6A36');
    brG.addColorStop(1.0, '#362712');
    ctx.fillStyle = brG;
    ctx.beginPath(); ctx.arc(cx, shaftY, 10.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#262B30';
    ctx.beginPath(); ctx.arc(cx, shaftY, 7.2, 0, Math.PI * 2); ctx.fill();

    var jG = ctx.createRadialGradient(cx - 2, shaftY - 2, 1, cx, shaftY, 7);
    jG.addColorStop(0.0, '#C2C8CE');
    jG.addColorStop(0.6, '#586068');
    jG.addColorStop(1.0, '#1A1E22');
    ctx.fillStyle = jG;
    ctx.beginPath(); ctx.arc(cx, shaftY, 6.8, 0, Math.PI * 2); ctx.fill();

    [-12.5, 12.5].forEach(function (bx) {
      ctx.fillStyle = '#181B1D';
      ctx.fillRect(cx + bx - 3, y0 - 4, 6, 5);
      ctx.fillStyle = '#7E827E';
      ctx.fillRect(cx + bx - 2.2, y0 - 3.5, 2.2, 3.5);
    });
    ctx.fillStyle = '#9C7B42';
    ctx.fillRect(cx - 2.5, y0 - 7.5, 5, 7.5);
    ctx.fillStyle = '#E4C484';
    ctx.fillRect(cx - 3.5, y0 - 9.0, 7, 2.2);

    var fRim = ctx.createLinearGradient(cx, y0, x0 + capW, y0);
    fRim.addColorStop(0.0, 'rgba(255, 160, 62, 0.0)');
    fRim.addColorStop(1.0, 'rgba(255, 160, 62, ' + (0.14 * flick).toFixed(3) + ')');
    ctx.fillStyle = fRim;
    ctx.fillRect(cx, y0, capW * 0.5, capH);
    ctx.restore();
  }

  var glowCache = null;
  function getGlowSprites() {
    if (glowCache) return glowCache;
    function makeGlow(r, g, b) {
      var c = document.createElement('canvas'); c.width = 64; c.height = 64;
      var gc = c.getContext('2d');
      var gr = gc.createRadialGradient(32, 32, 1, 32, 32, 32);
      gr.addColorStop(0.0, 'rgba(' + r + ',' + g + ',' + b + ',1.0)');
      gr.addColorStop(0.55, 'rgba(' + r + ',' + g + ',' + b + ',0.35)');
      gr.addColorStop(1.0, 'rgba(' + r + ',' + g + ',' + b + ',0.0)');
      gc.fillStyle = gr; gc.fillRect(0, 0, 64, 64);
      return c;
    }
    glowCache = {
      steam: makeGlow(248, 240, 224),
      pipe:  makeGlow(255, 236, 198),
      wash:  makeGlow(164, 228, 248),
      ember: makeGlow(255, 174, 72)
    };
    return glowCache;
  }

  function drawDirectionalChevron(ctx, x, y, angle, size, alpha, color) {
    if (alpha <= 0.02) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalAlpha = clamp01(alpha);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-size * 0.65, -size * 0.55);
    ctx.lineTo(size * 0.35, 0);
    ctx.lineTo(-size * 0.65, size * 0.55);
    ctx.stroke();
    ctx.restore();
  }

  // Draw live animated boiler pressure gauge needle locked dead-center on s05-steam-cutaway-vacant's real gauge (1279, 183)!
  function drawLiveBoilerGauge(ctx, pressure01, tSec, alpha) {
    var gx = 1279, gy = 183, r = 17.5;
    ctx.save();
    ctx.globalAlpha = clamp01(alpha);
    // Warm amber internal dial illumination as steam pressure climbs
    if (pressure01 > 0.04) {
      var dg = ctx.createRadialGradient(gx, gy, 2, gx, gy, r * 1.35);
      dg.addColorStop(0.0, 'rgba(255, 224, 152, ' + (0.42 * pressure01).toFixed(3) + ')');
      dg.addColorStop(0.7, 'rgba(240, 158, 56, ' + (0.20 * pressure01).toFixed(3) + ')');
      dg.addColorStop(1.0, 'rgba(240, 120, 32, 0.0)');
      ctx.fillStyle = dg;
      ctx.beginPath(); ctx.arc(gx, gy, r * 1.35, 0, Math.PI * 2); ctx.fill();
    }
    // Pressure arc indicator inside brass bezel
    var aStart = Math.PI * 0.78;
    var aEnd   = Math.PI * 2.22;
    var jitter = pressure01 > 0.7 ? Math.sin(tSec * 9.5) * 0.045 : 0;
    var ang = lerp(aStart, aEnd - 0.25, pressure01) + jitter;

    ctx.strokeStyle = pressure01 > 0.65 ? '#FFB952' : '#9FD8F0';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(gx, gy, r - 3.5, aStart, ang);
    ctx.stroke();

    // Forged blued-steel / brass needle pivoting cleanly from exact dial hub
    ctx.save();
    ctx.translate(gx, gy);
    ctx.rotate(ang);
    ctx.strokeStyle = '#18100A';
    ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(r - 4.5, 0); ctx.stroke();
    ctx.strokeStyle = '#D93B26';
    ctx.lineWidth = 1.9;
    ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(r - 5.0, 0); ctx.stroke();
    ctx.fillStyle = '#E6C27A';
    ctx.beginPath(); ctx.arc(0, 0, 2.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  // LIVING SAIL vs. STEAM HEADWIND DUEL (visually teaches WHY Peter switched to steam in 2 seconds!)
  // Positioned cleanly in upper-left dark sea sky (x=62..648, y=120..256), strictly zero overlap with copper pipe (x=716+)!
  function drawSailVsSteamDuel(ctx, tSec, propThrust, alpha) {
    var vis = smoothstep(0.35, 1.05, tSec) * clamp01(alpha);
    if (vis <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = vis;

    var x0 = 64, w = 556, ySail = 160, ySteam = 228;

    // Subtle dark glass blueprint cushion (softly feathered, zero harsh corporate border!)
    var panelG = ctx.createLinearGradient(x0 - 16, ySail - 34, x0 + w + 24, ySteam + 34);
    panelG.addColorStop(0.0, 'rgba(6, 14, 24, 0.78)');
    panelG.addColorStop(0.82, 'rgba(6, 14, 24, 0.56)');
    panelG.addColorStop(1.0, 'rgba(6, 14, 24, 0.0)');
    ctx.fillStyle = panelG;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(x0 - 14, ySail - 34, w + 34, 134, 10) : ctx.rect(x0 - 14, ySail - 34, w + 34, 134);
    ctx.fill();

    // Shared opposing headwind streaks (<- <-) blowing right-to-left across BOTH sea lanes!
    ctx.strokeStyle = 'rgba(176, 212, 236, 0.36)';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    for (var wi = 0; wi < 6; wi++) {
      var wu = ((tSec * 0.65 + wi * 0.17) % 1.0);
      var wx = lerp(x0 + w - 20, x0 + 145, wu);
      var wy = (wi % 2 === 0 ? ySail - 12 : ySteam - 14) + Math.sin(wi * 2.1) * 5;
      var wLen = 28 + (wi % 3) * 12;
      var wA = Math.sin(wu * Math.PI) * 0.55;
      ctx.strokeStyle = 'rgba(176, 214, 238, ' + wA.toFixed(3) + ')';
      ctx.beginPath();
      ctx.moveTo(wx, wy); ctx.lineTo(wx - wLen, wy);
      ctx.moveTo(wx - wLen + 5, wy - 3); ctx.lineTo(wx - wLen, wy); ctx.lineTo(wx - wLen + 5, wy + 3);
      ctx.stroke();
    }

    // Sea horizon hairlines for both lanes
    ctx.strokeStyle = 'rgba(164, 198, 224, 0.24)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x0 + 136, ySail + 12); ctx.lineTo(x0 + w - 16, ySail + 12);
    ctx.moveTo(x0 + 136, ySteam + 12); ctx.lineTo(x0 + w - 16, ySteam + 12);
    ctx.stroke();

    // --- LANE 1: SAILING BARQUE (Stalled & rocking backward against opposing wind!) ---
    ctx.font = '700 18px "IBM Plex Sans", sans-serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#B8CDDE';
    ctx.fillText('SAIL SHIP', x0, ySail - 4);
    ctx.font = '500 15px "IBM Plex Sans", sans-serif';
    ctx.fillStyle = '#E5A280';
    ctx.fillText('Stalls in headwind', x0, ySail + 15);

    var sailDriftX = x0 + 218 + Math.sin(tSec * 1.9) * 9 - smoothstep(0.8, 3.0, tSec) * 14;
    var sailRock = Math.sin(tSec * 2.6) * 0.08;
    ctx.save();
    ctx.translate(sailDriftX, ySail + 10);
    ctx.rotate(sailRock);
    // Wooden hull silhouette
    ctx.fillStyle = '#9FB5C8';
    ctx.beginPath();
    ctx.moveTo(-22, -2); ctx.lineTo(22, -2); ctx.lineTo(16, 4); ctx.lineTo(-17, 4); ctx.closePath(); ctx.fill();
    // Masts & luffing slack sails shivering in headwind
    ctx.strokeStyle = '#C8D9E6'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-9, -2); ctx.lineTo(-9, -24);
    ctx.moveTo(4, -2); ctx.lineTo(4, -26);
    ctx.stroke();
    var luff = Math.sin(tSec * 11.0) * 2.2;
    ctx.fillStyle = 'rgba(210, 224, 236, 0.70)';
    ctx.beginPath(); ctx.moveTo(-9, -22); ctx.quadraticCurveTo(-16 + luff, -13, -9, -5); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(4, -24); ctx.quadraticCurveTo(-3 + luff, -14, 4, -5); ctx.closePath(); ctx.fill();
    ctx.restore();

    // Small headwind label right of stalled sail ship
    ctx.font = '600 14px "IBM Plex Sans", sans-serif';
    ctx.fillStyle = 'rgba(236, 174, 132, 0.88)';
    ctx.fillText('← Headwind slows / stalls', x0 + 272, ySail + 1);

    // --- LANE 2: STEAMSHIP (Surging steadily forward right through the exact same headwind!) ---
    var steamActive = 0.35 + 0.65 * propThrust;
    ctx.font = '700 18px "IBM Plex Sans", sans-serif';
    ctx.fillStyle = '#FAD98C';
    ctx.fillText('STEAMSHIP', x0, ySteam - 4);
    ctx.font = '600 15px "IBM Plex Sans", sans-serif';
    ctx.fillStyle = '#9CE7FF';
    ctx.fillText('Engine drives forward', x0, ySteam + 15);

    // Steamship glides smoothly rightward continuously once propeller drives (or steadily after beat starts)
    var steamProg = ((Math.max(0, tSec - 1.2) * (0.14 + 0.14 * propThrust)) % 1.0);
    var steamX = lerp(x0 + 168, x0 + w - 58, steamProg);
    // Crisp glowing cyan wake trail behind steamship
    var wakeLen = Math.min(steamX - (x0 + 140), 130);
    if (wakeLen > 6) {
      var wkG = ctx.createLinearGradient(steamX - wakeLen, ySteam + 10, steamX - 18, ySteam + 10);
      wkG.addColorStop(0.0, 'rgba(130, 224, 255, 0.0)');
      wkG.addColorStop(1.0, 'rgba(154, 234, 255, ' + (0.78 * steamActive).toFixed(3) + ')');
      ctx.strokeStyle = wkG;
      ctx.lineWidth = 3.0;
      ctx.beginPath(); ctx.moveTo(steamX - wakeLen, ySteam + 10); ctx.lineTo(steamX - 18, ySteam + 10); ctx.stroke();
    }
    ctx.save();
    ctx.translate(steamX, ySteam + 10);
    // Iron steamship hull + deckhouse + funnel + trailing coal smoke!
    ctx.fillStyle = '#F6D794';
    ctx.beginPath();
    ctx.moveTo(-24, -3); ctx.lineTo(25, -3); ctx.lineTo(29, -6); ctx.lineTo(21, 4); ctx.lineTo(-20, 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#E8EEF4';
    ctx.fillRect(-10, -9, 14, 6);
    ctx.fillStyle = '#2B3A48';
    ctx.fillRect(-4, -18, 5, 11);
    // Trailing smoke puffs streaming aft (left)
    for (var sm = 0; sm < 3; sm++) {
      var spu = ((tSec * 1.4 + sm * 0.33) % 1.0);
      ctx.fillStyle = 'rgba(220, 232, 242, ' + ((1 - spu) * 0.50).toFixed(3) + ')';
      ctx.beginPath(); ctx.arc(-5 - spu * 26, -19 - spu * 5, 2.5 + spu * 4.5, 0, Math.PI * 2); ctx.fill();
    }
    // Bright forward direction chevron on bow
    drawDirectionalChevron(ctx, 36, -2, 0, 7.5, 0.90 * steamActive, '#9EE7FF');
    ctx.restore();

    ctx.restore();
  }

  function renderSteamCausality(ctx, bgImg, tSec, alpha, showLabels, parts) {
    if (alpha === undefined) alpha = 1.0;
    if (showLabels === undefined) showLabels = true;
    parts = parts || {};
    var W = 1600, H = 900;
    ctx.save();
    ctx.globalAlpha = clamp01(alpha);

    if (ready(bgImg)) {
      var bw = imW(bgImg), bh = imH(bgImg);
      var sc = Math.max(W / bw, H / bh);
      var dw = bw * sc, dh = bh * sc;
      ctx.drawImage(bgImg, (W - dw) * 0.5, (H - dh) * 0.5, dw, dh);
    } else {
      ctx.fillStyle = '#0D1217';
      ctx.fillRect(0, 0, W, H);
    }

    // STRICT SEQUENTIAL PHYSICAL CAUSALITY:
    //   0.00..1.85s: 1. HEAT (coal roars, boiling bubbles churn, boiler pressure gauge rises; pistons STILL!)
    //   1.45..3.10s: 2. STEAM PRESSURE (pressurized steam pulses shoot along copper pipe into cylinders)
    //   2.90..4.55s: 3. PISTONS & CRANK (steam force arrows push pistons down -> crankshaft accelerates from rest)
    //   4.20..6.00s: 4. PROPELLER THRUST (bronze propeller blasts water aft -> ship moves forward!)
    var heatAct    = smoothstep(0.00, 0.72, tSec);
    var gaugeP     = smoothstep(0.25, 1.75, tSec);
    var pipeFront  = smoothstep(1.45, 2.75, tSec);
    var steamVis   = smoothstep(1.45, 2.05, tSec);
    var mechRamp   = smoothstep(2.90, 4.15, tSec);
    var propThrust = smoothstep(4.20, 5.25, tSec);

    var dTheta  = integrateMechanicalPhase(tSec, 2.90, 1.25, 2.55);
    var thetaHP = 0.52 + dTheta;
    var thetaLP = thetaHP + Math.PI * 0.5;
    var rotPhase = ((thetaHP / (Math.PI * 2)) % 1 + 1) % 1;
    var flick = (0.86 + 0.09 * Math.sin(tSec * 2.8) + 0.05 * Math.cos(tSec * 6.1)) * (0.35 + 0.65 * heatAct);

    var focusBoiler = 0.80 + 0.36 * (heatAct * (1.0 - smoothstep(1.75, 2.55, tSec)));
    var focusPipe   = 0.74 + 0.44 * (smoothstep(1.45, 2.00, tSec) * (1.0 - smoothstep(3.05, 3.80, tSec)));
    var focusMech   = 0.76 + 0.34 * (smoothstep(2.85, 3.40, tSec) * (1.0 - smoothstep(4.50, 5.30, tSec)));
    var focusProp   = 0.76 + 0.38 * smoothstep(4.20, 5.05, tSec);

    // 1. Living Coal Firebox, Dancing Embers, Boiling Water Bubbles & Real Boiler Pressure Gauge
    var glows = getGlowSprites();
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    var fg = ctx.createRadialGradient(1256, 672, 18, 1256, 620, 295);
    fg.addColorStop(0.00, 'rgba(255, 186, 78, ' + (0.62 * flick * focusBoiler).toFixed(3) + ')');
    fg.addColorStop(0.45, 'rgba(232, 98, 28, ' + (0.32 * flick * focusBoiler).toFixed(3) + ')');
    fg.addColorStop(1.00, 'rgba(180, 46, 10, 0.0)');
    ctx.fillStyle = fg; ctx.fillRect(920, 340, 680, 500);

    // Dancing live coal embers rising inside furnace grate (x=1135..1410, y=620..700)
    if (heatAct > 0.05) {
      for (var em = 0; em < 16; em++) {
        var ep = (tSec * (0.68 + (em % 4) * 0.14) + em * 0.097) % 1.0;
        var ex = 1142 + ((em * 59) % 256) + Math.sin(tSec * 4.2 + em) * 6;
        var ey = lerp(698, 608, ep);
        var ea = Math.sin(ep * Math.PI) * 0.78 * heatAct * focusBoiler;
        ctx.globalAlpha = ea * clamp01(alpha);
        ctx.drawImage(glows.ember, ex - 6, ey - 6, 12, 12);
      }
    }

    // Churning boiling water bubbles rising from brass fire-tubes to water surface (y=455..388) + billowing steam dome!
    var boilVis = smoothstep(0.20, 1.05, tSec);
    if (boilVis > 0.01) {
      ctx.globalCompositeOperation = 'source-over';
      for (var bb = 0; bb < 26; bb++) {
        var bu = (tSec * (0.85 + (bb % 5) * 0.18) + bb * 0.137) % 1.0;
        var bbx = 1134 + ((bb * 43) % 278) + Math.sin(tSec * 5.0 + bb) * 4;
        var bby = lerp(468, 386, bu);
        var bbr = 2.2 + (bb % 3) * 1.4;
        ctx.strokeStyle = 'rgba(255, 246, 224, ' + (0.68 * Math.sin(bu * Math.PI) * boilVis).toFixed(3) + ')';
        ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.arc(bbx, bby, bbr, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.globalCompositeOperation = 'screen';
      for (var bv = 0; bv < 9; bv++) {
        var bp = (tSec * 0.42 + bv * 0.111) % 1.0;
        var bx = 1144 + ((bv * 47) % 256) + Math.sin(tSec * 2.1 + bv) * 9;
        var by = lerp(406, 276, bp);
        var ba = Math.sin(bp * Math.PI) * 0.28 * boilVis * focusBoiler;
        ctx.globalAlpha = ba * clamp01(alpha);
        ctx.drawImage(glows.steam, bx - 36, by - 36, 72, 72);
      }
    }

    // Pressurized steam flow shooting through overhead copper manifold!
    if (steamVis > 0.01) {
      ctx.save();
      ctx.globalAlpha = 0.38 * steamVis * focusPipe * clamp01(alpha);
      ctx.strokeStyle = '#FFE4A8';
      ctx.lineWidth = 9.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (var ps = 0; ps <= 24; ps++) {
        var pu = (ps / 24) * pipeFront;
        var ppt = samplePipe(pu);
        if (ps === 0) ctx.moveTo(ppt[0], ppt[1]);
        else ctx.lineTo(ppt[0], ppt[1]);
      }
      ctx.stroke();
      ctx.restore();

      for (var sp = 0; sp < 8; sp++) {
        var u = ((tSec * 0.62 + sp * (1.0 / 8.0)) % 1.0);
        if (u > pipeFront) continue;
        var pt = samplePipe(u);
        var env = Math.sin(u * Math.PI) * steamVis * focusPipe;
        ctx.globalAlpha = 0.52 * env * clamp01(alpha);
        ctx.drawImage(glows.pipe, pt[0] - 24, pt[1] - 24, 48, 48);
        if (sp % 2 === 0) {
          drawDirectionalChevron(ctx, pt[0], pt[1], samplePipeTangent(u), 9.5, 0.85 * env * clamp01(alpha), '#FFF5D6');
        }
      }
    }
    ctx.restore();

    // Real Boiler Dome Pressure Gauge animated needle at exact (1279, 183)!
    drawLiveBoilerGauge(ctx, gaugeP, tSec, alpha);

    var shaftY = 650;

    // 2. Machined Stern-Tube Cutaway Window & Rotating Turned-Steel Propeller Shaft
    ctx.save();
    ctx.fillStyle = '#0B0E11';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(296, shaftY - 10, 314, 20, 3) : ctx.rect(296, shaftY - 10, 314, 20);
    ctx.fill();
    drawTurnedSteelShaft(ctx, 226, 294, shaftY, 7.5, rotPhase, 0.0);
    drawTurnedSteelShaft(ctx, 298, 608, shaftY, 7.2, rotPhase, 0.15 * flick);
    drawBoltedFlangeCoupling(ctx, 396, shaftY, rotPhase);
    drawBoltedFlangeCoupling(ctx, 542, shaftY, rotPhase);
    ctx.strokeStyle = 'rgba(182, 188, 184, 0.28)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(298, shaftY - 10); ctx.lineTo(608, shaftY - 10);
    ctx.moveTo(298, shaftY + 10); ctx.lineTo(608, shaftY + 10);
    ctx.stroke();

    drawTurnedSteelShaft(ctx, 646, 786, shaftY, 8.2, rotPhase, 0.45 * flick);
    drawTurnedSteelShaft(ctx, 810, 950, shaftY, 8.2, rotPhase, 0.72 * flick);
    ctx.restore();

    // 3. DUAL-CYLINDER FORGED-METAL HP & LP STEAM ASSEMBLIES + LIVE POWER-STROKE FORCE ARROWS
    var imPiston = parts.piston;
    var imConrod = parts.conrod;
    var imCrank  = parts.crank;
    var imProp   = parts.propeller;

    var R = 25.5, L = 152;
    var cyls = [
      { x: 716, th: thetaHP, boreTop: 258, boreW: 68, pitL: 660, pitR: 774 },
      { x: 882, th: thetaLP, boreTop: 258, boreW: 72, pitL: 824, pitR: 936 }
    ];
    var cylCharge = smoothstep(2.45, 3.05, tSec);

    cyls.forEach(function (c) {
      var ux = c.x, th = c.th;
      var pinX = ux + R * Math.cos(th);
      var pinY = shaftY + R * Math.sin(th);
      var dx = pinX - ux;
      var crossY = pinY - Math.sqrt(Math.max(100, L * L - dx * dx));

      var pH = 192;
      var pTopY = crossY - pH * 0.81;
      // Power downstroke happens when d(pinY)/dt = R*cos(th)*omega > 0!
      var downPower = clamp01(Math.cos(th)) * mechRamp;
      var steamExpand = clamp01(Math.sin(th) * 0.55 + 0.45) * cylCharge;
      if (steamExpand > 0.04 && pTopY > c.boreTop + 4) {
        ctx.save();
        var boreSteam = ctx.createLinearGradient(0, c.boreTop, 0, pTopY + 6);
        boreSteam.addColorStop(0.0, 'rgba(255, 240, 198, ' + (0.54 * steamExpand * focusMech).toFixed(3) + ')');
        boreSteam.addColorStop(1.0, 'rgba(220, 214, 200, 0.08)');
        ctx.fillStyle = boreSteam;
        ctx.fillRect(ux - c.boreW * 0.48, c.boreTop + 2, c.boreW * 0.96, Math.max(0, pTopY - c.boreTop));

        // Vivid downward steam-force arrow inside cylinder chamber strictly during the power downstroke!
        if (downPower > 0.12 && (pTopY - c.boreTop) > 36) {
          var arrMidY = c.boreTop + (pTopY - c.boreTop) * 0.54;
          ctx.strokeStyle = 'rgba(255, 224, 134, ' + (0.92 * downPower).toFixed(3) + ')';
          ctx.lineWidth = 3.2;
          ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(ux, arrMidY - 14); ctx.lineTo(ux, arrMidY + 10);
          ctx.moveTo(ux - 8, arrMidY + 2); ctx.lineTo(ux, arrMidY + 11); ctx.lineTo(ux + 8, arrMidY + 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      ctx.save();
      ctx.beginPath();
      ctx.rect(c.pitL - 4, 520, (c.pitR - c.pitL) + 8, 187);
      ctx.clip();

      var pitG = ctx.createRadialGradient(ux, shaftY + 4, 12, ux, shaftY + 4, 62);
      pitG.addColorStop(0.0, 'rgba(4, 6, 8, 0.86)');
      pitG.addColorStop(0.75, 'rgba(6, 9, 12, 0.52)');
      pitG.addColorStop(1.0, 'rgba(6, 9, 12, 0.0)');
      ctx.fillStyle = pitG;
      ctx.beginPath(); ctx.arc(ux, shaftY + 4, 62, 0, Math.PI * 2); ctx.fill();

      if (ready(imCrank)) {
        ctx.save();
        ctx.translate(ux, shaftY);
        var crH = R / 0.3447;
        var crW = crH * (imW(imCrank) / imH(imCrank));
        ctx.rotate(th + Math.PI * 0.5);
        ctx.drawImage(imCrank, -crW * 0.4830, -crH * 0.5826, crW, crH);
        ctx.restore();
      }
      ctx.restore();

      if (ready(imPiston)) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(ux - c.boreW * 0.58, c.boreTop, c.boreW * 1.16, (crossY + 38) - c.boreTop);
        ctx.clip();
        var pW = pH * (imW(imPiston) / imH(imPiston));
        ctx.drawImage(imPiston, ux - pW * 0.5, pTopY, pW, pH);
        var boreAo = ctx.createLinearGradient(ux - c.boreW * 0.5, pTopY, ux + c.boreW * 0.5, pTopY);
        boreAo.addColorStop(0.00, 'rgba(6, 8, 10, 0.44)');
        boreAo.addColorStop(0.22, 'rgba(0, 0, 0, 0.00)');
        boreAo.addColorStop(0.76, 'rgba(0, 0, 0, 0.00)');
        boreAo.addColorStop(1.00, 'rgba(255, 166, 68, ' + (0.18 * flick).toFixed(3) + ')');
        ctx.fillStyle = boreAo;
        ctx.fillRect(ux - c.boreW * 0.5, c.boreTop, c.boreW, 148);
        ctx.restore();
      }

      if (ready(imConrod)) {
        ctx.save();
        var rodDist = Math.hypot(pinX - ux, pinY - crossY);
        var rodAngle = Math.atan2(pinY - crossY, pinX - ux) - Math.PI * 0.5;
        var drawH = rodDist / 0.7271;
        var drawW = drawH * (imW(imConrod) / imH(imConrod));
        ctx.save();
        ctx.translate(ux + 3, crossY + 2);
        ctx.rotate(rodAngle);
        ctx.fillStyle = 'rgba(4, 6, 8, 0.34)';
        ctx.fillRect(-drawW * 0.18, 0, drawW * 0.36, rodDist);
        ctx.restore();

        ctx.translate(ux, crossY);
        ctx.rotate(rodAngle);
        ctx.drawImage(imConrod, -drawW * 0.5, -drawH * 0.1220, drawW, drawH);
        ctx.restore();

        ctx.save();
        var jpG = ctx.createRadialGradient(pinX - 2, pinY - 2, 1, pinX, pinY, 8.5);
        jpG.addColorStop(0.0, '#D2D8DE');
        jpG.addColorStop(0.55, '#6B737A');
        jpG.addColorStop(1.0, '#1B1F23');
        ctx.fillStyle = jpG;
        ctx.beginPath(); ctx.arc(pinX, pinY, 7.6, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = 'rgba(10, 12, 14, 0.80)';
        ctx.lineWidth = 1.1;
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      var sumpG = ctx.createLinearGradient(0, 703, 0, 714);
      sumpG.addColorStop(0.0, 'rgba(10, 12, 14, 0.85)');
      sumpG.addColorStop(0.45, 'rgba(38, 42, 42, 0.72)');
      sumpG.addColorStop(1.0, 'rgba(20, 22, 24, 0.0)');
      ctx.fillStyle = sumpG;
      ctx.fillRect(c.pitL + 2, 703, (c.pitR - c.pitL) - 4, 11);
      ctx.restore();
    });

    drawCastIronMainBearing(ctx, 639, shaftY, flick);
    drawCastIronMainBearing(ctx, 798, shaftY, flick);
    drawCastIronMainBearing(ctx, 956, shaftY, flick);

    // 4. 4-Blade Bronze Propeller, Cavitation Jet & Illuminated Forward Keel Thrust Indicator
    var propX = 226, propY = shaftY;
    if (propThrust > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      var washBase = ctx.createRadialGradient(propX - 36, propY, 12, propX - 96, propY, 185);
      washBase.addColorStop(0.0, 'rgba(146, 222, 248, ' + (0.34 * propThrust * focusProp).toFixed(3) + ')');
      washBase.addColorStop(0.55, 'rgba(98, 176, 208, ' + (0.14 * propThrust * focusProp).toFixed(3) + ')');
      washBase.addColorStop(1.0, 'rgba(72, 134, 166, 0.0)');
      ctx.fillStyle = washBase;
      ctx.fillRect(0, propY - 150, propX + 10, 300);

      for (var wb = 0; wb < 20; wb++) {
        var wp = (tSec * 1.24 + wb * (1.0 / 20.0)) % 1.0;
        var wx = lerp(propX - 18, 14, wp);
        var wy = propY + Math.sin(wb * 2.4 + tSec * 5.2) * (9 + wp * 48);
        var wr = 6 + wp * 19;
        var wEnv = Math.sin(wp * Math.PI) * propThrust * focusProp;
        ctx.globalAlpha = 0.28 * wEnv * clamp01(alpha);
        ctx.drawImage(glows.wash, wx - wr, wy - wr, wr * 2, wr * 2);
      }

      for (var tc = 0; tc < 3; tc++) {
        var tu = (tSec * 0.78 + tc * 0.333) % 1.0;
        var tx = lerp(propX - 36, 46, tu);
        var tEnv = Math.sin(tu * Math.PI) * propThrust * focusProp;
        drawDirectionalChevron(ctx, tx, propY, Math.PI, 13, 0.78 * tEnv * clamp01(alpha), '#B6EFFF');
      }

      // Illuminated forward-propulsion glide line below hull keel (showing ship moving RIGHT ->!)
      var fwdA = propThrust * clamp01(alpha);
      ctx.globalAlpha = 0.88 * fwdA;
      var fwdG = ctx.createLinearGradient(1120, 772, 1520, 772);
      fwdG.addColorStop(0.0, 'rgba(130, 224, 255, 0.0)');
      fwdG.addColorStop(0.75, 'rgba(154, 234, 255, 0.85)');
      fwdG.addColorStop(1.0, 'rgba(255, 232, 168, 0.95)');
      ctx.strokeStyle = fwdG;
      ctx.lineWidth = 3.0;
      ctx.beginPath(); ctx.moveTo(1140, 772); ctx.lineTo(1522, 772); ctx.stroke();
      drawDirectionalChevron(ctx, 1528, 772, 0, 10, 0.95 * fwdA, '#FFE6A0');
      ctx.font = '700 18px "IBM Plex Sans", sans-serif';
      ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#B8ECFF';
      ctx.fillText('SHIP DRIVEN FORWARD', 1510, 760);
      ctx.restore();
    }

    ctx.save();
    if (ready(imProp)) {
      ctx.translate(propX, propY);
      ctx.scale(0.44, 1.0);
      ctx.rotate(thetaHP * 1.12);
      var prSz = 192;
      ctx.drawImage(imProp, -prSz * 0.5, -prSz * 0.5, prSz, prSz);
    }
    ctx.restore();

    ctx.save();
    var bossG = ctx.createRadialGradient(propX - 3, propY - 3, 1, propX, propY, 14);
    bossG.addColorStop(0.0, '#DFBE7E');
    bossG.addColorStop(0.55, '#8A6934');
    bossG.addColorStop(1.0, '#2C200E');
    ctx.fillStyle = bossG;
    ctx.beginPath(); ctx.ellipse(propX, propY, 11, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // 5. Living Sail vs. Steam Headwind Duel + Stage-Readable 4-Step Causal Callouts
    if (showLabels) {
      drawSailVsSteamDuel(ctx, tSec, propThrust, alpha);

      function drawStepCallout(x, y, title, detail, align, aVal, isActive) {
        if (aVal <= 0.02) return;
        ctx.save();
        ctx.globalAlpha = aVal * clamp01(alpha);
        ctx.textAlign = align;
        ctx.textBaseline = 'alphabetic';
        ctx.lineJoin = 'round';

        ctx.font = '700 26px "IBM Plex Sans", sans-serif';
        ctx.lineWidth = 6.5;
        ctx.strokeStyle = 'rgba(4, 9, 16, 0.92)';
        ctx.strokeText(title, x, y);
        ctx.fillStyle = isActive ? '#FAD98C' : '#EFF5FA';
        ctx.fillText(title, x, y);

        ctx.font = '500 21px "IBM Plex Sans", sans-serif';
        ctx.lineWidth = 5.5;
        ctx.strokeStyle = 'rgba(4, 9, 16, 0.90)';
        ctx.strokeText(detail, x, y + 28);
        ctx.fillStyle = isActive ? '#E8F6FF' : 'rgba(214, 228, 240, 0.92)';
        ctx.fillText(detail, x, y + 28);
        ctx.restore();
      }

      var settledAll = tSec >= 5.75;
      drawStepCallout(1544, 152, '1. HEAT', 'Fire boils water', 'right', smoothstep(0.28, 0.88, tSec), (tSec < 1.80) || settledAll);
      drawStepCallout(945, 64, '2. STEAM PRESSURE', 'Flows to cylinders', 'center', smoothstep(1.52, 2.15, tSec), (tSec >= 1.52 && tSec < 3.05) || settledAll);
      drawStepCallout(798, 738, '3. PISTONS & CRANK', 'Up-down turns shaft', 'center', smoothstep(2.90, 3.55, tSec), (tSec >= 2.90 && tSec < 4.45) || settledAll);
      drawStepCallout(74, 738, '4. PROPELLER THRUST', 'Water aft → Ship forward', 'left', smoothstep(4.20, 4.95, tSec), tSec >= 4.20);
    }

    ctx.restore();
  }

  global.CIFSteamCausality = {
    version: '7.0-living-visual-storytelling',
    render: renderSteamCausality
  };
})(window);
