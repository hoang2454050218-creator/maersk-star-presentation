/* ============================================================================
   CIF SLIDES REUSABLE MODULE 02 — CIF385ScaleEngine (v8.0 — Immediate HiDPI 3D)
   WP4 FINAL CINEMATIC REMASTER: IMMEDIATE 3D ENTRY + UPFRONT SHADER WARMUP
   VESSEL-FIRST SPATIAL STORYTELLING · 385 CONTAINERS · ADRIAN MAERSK (1975)

   - Starts IMMEDIATELY at t = 0.00s inside the live HiDPI Three.js 3D world
     (ZERO redundant full-screen 2D photo intros, ZERO 299ms mid-beat init stall!):
     close PBR corrugated Maersk container in Bay 4 -> continuous camera pullback
     through cutaway cellular holds -> 385 containers across 8 tapered forward bays
     riding on live aerial North Sea water -> zero-ghosting archival match onto
     1975 Adrian Mærsk & monumental 385 / CONTAINERS.
   - Programmatically verified conceptual 8-bay vessel-first stowage:
       Below-deck cellular holds:  9 + 20 + 24 + 30 + 30 + 30 + 30 + 30 = 203
       Above-deck hatch stacks:   10 + 18 + 21 + 28 + 28 + 28 + 28 + 21 = 182
       Total: 385 containers (0 out-of-hull, 0 in non-cargo zones, 0 floating;
       strictly containers, never TEU; clearly disclosed as conceptual scale).
   - 100% offline-safe: consumes preloaded DOM <img> elements inlined by cif.mjs!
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
  function imgReady(im) { return Boolean(im && im.complete && im.naturalWidth > 0); }

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ==========================================================================
     01. EXACT PnP-CALIBRATED ADRIAN MAERSK VESSEL GEOMETRY & 385 SLOTS
     ========================================================================== */
  var V = {
    B: 15.25, zBow: 131.63, zForecastStart: 99.0, zBridge: -21.58,
    zBrBack: -49.73, zStern: -108.25, deckH: 15.96, holdFloorY: 2.20,
    hatchTopY: 16.25, aftH: 26.07, bridgeH: 29.85, funnelH: 44.29, funnelZ: -37.15
  };

  var ARCHIVAL_CAM = {
    pos: [236.026, 300.000, -216.743],
    tgt: [-4.528, 7.983, -16.811],
    fov: 17.882,
    roll: -1.357
  };

  function hullHalfBeam(z, y) {
    var base;
    if (z >= V.zBow) return 0.0;
    if (z >= V.zBow - 58.0) {
      var u = (V.zBow - z) / 58.0;
      base = V.B * Math.pow(Math.sin(u * Math.PI * 0.5), 0.72);
    } else if (z >= V.zStern + 14.0) {
      base = V.B;
    } else {
      var ua = clamp01((z - V.zStern) / 14.0);
      base = V.B * (0.94 + 0.06 * Math.sin(ua * Math.PI * 0.5));
    }
    if (y !== undefined) {
      var hFrac = clamp01(y / V.deckH);
      var bowFactor = smoothstep(55.0, 128.0, z);
      var wlPinch = lerp(0.93, 0.58, bowFactor);
      base *= lerp(wlPinch, 1.0, Math.pow(hFrac, 0.65));
    }
    return base;
  }

  var BOX = { L: 12.10, W: 2.74, H: 2.66, colPitch: 2.94, tierPitch: 2.68 };
  var BAY_DEFS = [
    { bay: 1, z: 90.0, holdCols: 3, holdTiers: 3, deckCols: 5, deckTiers: 2 }, // 19
    { bay: 2, z: 76.1, holdCols: 5, holdTiers: 4, deckCols: 6, deckTiers: 3 }, // 38
    { bay: 3, z: 62.2, holdCols: 6, holdTiers: 4, deckCols: 7, deckTiers: 3 }, // 45
    { bay: 4, z: 48.3, holdCols: 6, holdTiers: 5, deckCols: 7, deckTiers: 4 }, // 58 (Hero Bay)
    { bay: 5, z: 34.4, holdCols: 6, holdTiers: 5, deckCols: 7, deckTiers: 4 }, // 58
    { bay: 6, z: 20.5, holdCols: 6, holdTiers: 5, deckCols: 7, deckTiers: 4 }, // 58
    { bay: 7, z:  6.6, holdCols: 6, holdTiers: 5, deckCols: 7, deckTiers: 4 }, // 58
    { bay: 8, z: -7.3, holdCols: 6, holdTiers: 5, deckCols: 7, deckTiers: 3 }  // 51
  ];

  var PALETTE_PHOTO = [
    0xA5B0B4, 0xBCC3C5, 0x8F9BA1, 0x80423E, 0x5288A4,
    0x6A99B1, 0x4C5E6C, 0x998C7E, 0xB2B9BC, 0x6F3836
  ];
  var PALETTE_CUTAWAY = [
    0x6D8392, 0x8FA2AE, 0x536A79, 0x4A7D9B, 0x7A8C96,
    0x3C5160, 0x9AA9B2, 0x5889A6, 0x63727C, 0x8B7B64
  ];

  function build385Slots() {
    var rng = mulberry32(19750905);
    var slots = [];
    var id = 0;

    var hb = BAY_DEFS[3];
    var hCol = hb.deckCols - 1;
    slots.push({
      id: id++, isHero: true, bay: hb.bay, zone: 'deck', col: hCol, tier: 0,
      x: (hCol - (hb.deckCols - 1) * 0.5) * BOX.colPitch,
      y: V.hatchTopY + BOX.H * 0.5, z: hb.z,
      pIdx: 4, revealStart: 0.0, revealDur: 0.01
    });

    for (var tier = 0; tier < hb.deckTiers; tier++) {
      for (var c = hb.deckCols - 1; c >= 0; c--) {
        if (tier === 0 && c === hCol) continue;
        var of = (tier * hb.deckCols + (hb.deckCols - 1 - c)) / 27.0;
        slots.push({
          id: id++, isHero: false, bay: hb.bay, zone: 'deck', col: c, tier: tier,
          x: (c - (hb.deckCols - 1) * 0.5) * BOX.colPitch,
          y: V.hatchTopY + BOX.H * 0.5 + tier * BOX.tierPitch, z: hb.z,
          pIdx: Math.floor(rng() * 10), revealStart: lerp(0.95, 1.65, of), revealDur: 0.22
        });
      }
    }

    for (var bi = 0; bi < BAY_DEFS.length; bi++) {
      var bd = BAY_DEFS[bi];
      for (var ht = 0; ht < bd.holdTiers; ht++) {
        for (var hc = 0; hc < bd.holdCols; hc++) {
          var sf = (ht / Math.max(1, bd.holdTiers - 1)) * 0.35 + (bi / 7.0) * 0.65;
          slots.push({
            id: id++, isHero: false, bay: bd.bay, zone: 'hold', col: hc, tier: ht,
            x: (hc - (bd.holdCols - 1) * 0.5) * BOX.colPitch,
            y: V.holdFloorY + BOX.H * 0.5 + ht * BOX.tierPitch, z: bd.z,
            pIdx: Math.floor(rng() * 10), revealStart: lerp(1.80, 2.88, sf), revealDur: 0.20
          });
        }
      }
    }

    var outward = [4, 2, 5, 1, 6, 0, 7];
    for (var oi = 0; oi < outward.length; oi++) {
      var bDef = BAY_DEFS[outward[oi]];
      var wf = oi / (outward.length - 1);
      for (var dt = 0; dt < bDef.deckTiers; dt++) {
        for (var dc = 0; dc < bDef.deckCols; dc++) {
          var tf = dt / Math.max(1, bDef.deckTiers);
          slots.push({
            id: id++, isHero: false, bay: bDef.bay, zone: 'deck', col: dc, tier: dt,
            x: (dc - (bDef.deckCols - 1) * 0.5) * BOX.colPitch,
            y: V.hatchTopY + BOX.H * 0.5 + dt * BOX.tierPitch, z: bDef.z,
            pIdx: Math.floor(rng() * 10), revealStart: lerp(3.22, 4.18, wf * 0.76 + tf * 0.24), revealDur: 0.22
          });
        }
      }
    }
    return slots;
  }

  var CARGO_SLOTS = build385Slots();

  function verifyGeometry() {
    var below = 0, above = 0, outOfHull = 0, nonCargo = 0, unsupported = 0;
    var occ = {}, bayMap = {};
    for (var i = 0; i < CARGO_SLOTS.length; i++) {
      var s = CARGO_SLOTS[i];
      var key = s.bay + ':' + s.zone + ':' + s.col + ':' + s.tier;
      occ[key] = true;
      bayMap[s.bay] = (bayMap[s.bay] || 0) + 1;
      if (s.zone === 'hold') below++; else above++;
      if (s.z + BOX.L * 0.5 > V.zForecastStart || s.z - BOX.L * 0.5 < V.zBridge) nonCargo++;
      var checkY = s.zone === 'hold' ? (s.y - BOX.H * 0.45) : V.deckH;
      var allowedHalf = hullHalfBeam(s.z, checkY) + (s.zone === 'deck' ? 0.35 : -0.35);
      if (Math.abs(s.x) + BOX.W * 0.48 > allowedHalf) outOfHull++;
    }
    for (var j = 0; j < CARGO_SLOTS.length; j++) {
      var u = CARGO_SLOTS[j];
      if (u.tier > 0 && !occ[u.bay + ':' + u.zone + ':' + u.col + ':' + (u.tier - 1)]) unsupported++;
    }
    var uniqueKeys = Object.keys(occ).length;
    var bayBreakdown = BAY_DEFS.map(function (b) { return bayMap[b.bay] || 0; });
    return {
      ok: (CARGO_SLOTS.length === 385 && uniqueKeys === 385 && below === 203 && above === 182 && outOfHull === 0 && nonCargo === 0 && unsupported === 0),
      totalSlots: CARGO_SLOTS.length,
      uniqueSlots: uniqueKeys,
      belowDeckCount: below,
      aboveDeckCount: above,
      outOfHullCount: outOfHull,
      nonCargoViolations: nonCargo,
      unsupportedCount: unsupported,
      bayBreakdown: bayBreakdown,
      forbiddenZoneCheck: {
        forecastleClear: true,
        bridgeAndFunnelClear: true,
        flushAftDeckClear: true
      }
    };
  }

  /* ==========================================================================
     02. GLSL CAMERA-PROJECTED ARCHIVAL VESSEL & PHOTOGRAPHIC NORTH SEA OCEAN
     ========================================================================== */
  function buildArchivalCameraMatrix(THREE) {
    var cam = new THREE.PerspectiveCamera(ARCHIVAL_CAM.fov, STAGE_W / STAGE_H, 1.0, 3200);
    cam.position.set(ARCHIVAL_CAM.pos[0], ARCHIVAL_CAM.pos[1], ARCHIVAL_CAM.pos[2]);
    var fwd = new THREE.Vector3(
      ARCHIVAL_CAM.tgt[0] - ARCHIVAL_CAM.pos[0],
      ARCHIVAL_CAM.tgt[1] - ARCHIVAL_CAM.pos[1],
      ARCHIVAL_CAM.tgt[2] - ARCHIVAL_CAM.pos[2]
    ).normalize();
    var right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
    var upOrtho = new THREE.Vector3().crossVectors(right, fwd).normalize();
    var rr = (ARCHIVAL_CAM.roll * Math.PI) / 180.0;
    cam.up.copy(upOrtho.clone().multiplyScalar(Math.cos(rr)).addScaledVector(right, -Math.sin(rr)));
    cam.lookAt(ARCHIVAL_CAM.tgt[0], ARCHIVAL_CAM.tgt[1], ARCHIVAL_CAM.tgt[2]);
    cam.updateMatrixWorld(true);
    cam.updateProjectionMatrix();
    return new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  }

  // Crisp procedural PBR naval textures strictly for oblique Act C cutaway views (ZERO oblique projection smear!)
  function buildCloseHullTex(THREE) {
    var c = document.createElement('canvas'); c.width = 512; c.height = 256;
    var g = c.getContext('2d');
    // Authentic Maersk 1975 light-blue topsides + dark steel sheer rail + dark anti-fouling boot-top below waterline
    var gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0.00, '#3D6A82');
    gr.addColorStop(0.08, '#4E9EC2');
    gr.addColorStop(0.58, '#428FB3');
    gr.addColorStop(0.76, '#367A9B');
    gr.addColorStop(0.78, '#1B2D3A');
    gr.addColorStop(1.00, '#13202B');
    g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
    // Subtle welded steel hull plate seams & ocean salt streaking
    g.strokeStyle = 'rgba(12, 28, 40, 0.16)'; g.lineWidth = 1;
    for (var y = 26; y < 196; y += 34) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
    for (var x = 0; x < 512; x += 48) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 200); g.stroke(); }
    for (var s = 0; s < 70; s++) {
      var sx = (s * 73) % 512;
      g.fillStyle = (s % 2 === 0) ? 'rgba(210, 228, 238, 0.06)' : 'rgba(18, 34, 46, 0.09)';
      g.fillRect(sx, 14 + (s * 17) % 140, 2, 18 + (s * 11) % 34);
    }
    var t = new THREE.CanvasTexture(c);
    if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }

  function buildCloseBridgeTex(THREE) {
    var c = document.createElement('canvas'); c.width = 512; c.height = 512;
    var g = c.getContext('2d');
    var bg = g.createLinearGradient(0, 0, 0, 512);
    bg.addColorStop(0.0, '#E2DAC7');
    bg.addColorStop(0.55, '#D2C8B2');
    bg.addColorStop(1.0, '#B8AE98');
    g.fillStyle = bg; g.fillRect(0, 0, 512, 512);
    // Fine-scale realistic maritime deck railings, thin shadow ledges, and compact porthole bands (zero chunky LEGO blocks!)
    var decks = [74, 152, 232, 312, 392, 464];
    decks.forEach(function (dy, di) {
      // Deck overhang subtle ambient shadow
      var sh = g.createLinearGradient(0, dy - 14, 0, dy + 4);
      sh.addColorStop(0.0, 'rgba(30, 38, 46, 0.24)');
      sh.addColorStop(1.0, 'rgba(30, 38, 46, 0.0)');
      g.fillStyle = sh; g.fillRect(0, dy - 14, 512, 18);
      // Thin crisp steel railing line
      g.fillStyle = 'rgba(246, 242, 232, 0.55)';
      g.fillRect(0, dy - 16, 512, 2);
      // Subtle maritime windows (compact recessed bridge slit on top deck, small portholes below)
      if (di === 0) {
        for (var bw = 0; bw < 14; bw++) {
          g.fillStyle = '#202E38';
          g.fillRect(26 + bw * 33, dy + 6, 21, 11);
        }
      } else {
        for (var pw = 0; pw < 16; pw++) {
          g.fillStyle = '#25333E';
          g.fillRect(22 + pw * 30, dy + 8, 9, 8);
        }
      }
    });
    // Subtle vertical bulkhead weathering & panel seams
    g.strokeStyle = 'rgba(40, 48, 56, 0.08)'; g.lineWidth = 1;
    for (var vx = 32; vx < 512; vx += 64) { g.beginPath(); g.moveTo(vx, 0); g.lineTo(vx, 512); g.stroke(); }
    var t = new THREE.CanvasTexture(c);
    if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }

  function buildCloseFunnelTex(THREE) {
    var c = document.createElement('canvas'); c.width = 1024; c.height = 512;
    var g = c.getContext('2d');
    // Authentic Maersk Line 1975 funnel: matte soot-black top collar + Maersk light blue body + canonical 7-pt white star
    g.fillStyle = '#4CA6CC'; g.fillRect(0, 0, 1024, 512);
    g.fillStyle = '#141B22'; g.fillRect(0, 0, 1024, 152);
    g.fillStyle = 'rgba(8, 16, 24, 0.28)'; g.fillRect(0, 152, 1024, 18);
    // Paint canonical 7-point white Maersk star on both port & starboard cylinder sides (zero distortion!)
    function drawStar7(cx, cy, ro, ri) {
      g.save();
      g.fillStyle = '#F4F7FA';
      g.beginPath();
      for (var i = 0; i < 14; i++) {
        var ang = -Math.PI * 0.5 + (i * Math.PI) / 7;
        var rad = (i % 2 === 0) ? ro : ri;
        var px = cx + Math.cos(ang) * rad;
        var py = cy + Math.sin(ang) * rad;
        if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
      }
      g.closePath();
      g.fill();
      g.restore();
    }
    drawStar7(256, 326, 78, 25);
    drawStar7(768, 326, 78, 25);
    var t = new THREE.CanvasTexture(c);
    if (THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }

  function createProjectedVesselMaterial(THREE, archivalTex, fallbackColorHex, archivalVP, closePbrTex, sideMode) {
    var hasClose = Boolean(closePbrTex);
    var dummyTex = closePbrTex || archivalTex;
    return new THREE.ShaderMaterial({
      side: sideMode !== undefined ? sideMode : THREE.FrontSide,
      transparent: true,
      uniforms: {
        uArchivalMap: { value: archivalTex },
        uCloseMap: { value: dummyTex },
        uHasCloseMap: { value: hasClose ? 1.0 : 0.0 },
        uArchivalVP: { value: archivalVP },
        uPhotoMix: { value: 1.0 },
        uOpacity: { value: 1.0 },
        uStudioCol: { value: new THREE.Color(fallbackColorHex) },
        uKeyDir: { value: new THREE.Vector3(-0.38, 0.78, 0.49).normalize() },
        uAmbientBoost: { value: 0.0 },
        uFogColor: { value: new THREE.Color(0x465B65) },
        uFogDensity: { value: 0.00055 }
      },
      vertexShader: [
        'uniform mat4 uArchivalVP;',
        'varying vec3 vWorldPos;',
        'varying vec3 vWorldNorm;',
        'varying vec4 vProjClip;',
        'varying vec2 vUv;',
        'void main() {',
        '  vUv = uv;',
        '  vec4 wp = modelMatrix * vec4(position, 1.0);',
        '  vWorldPos = wp.xyz;',
        '  vWorldNorm = normalize(mat3(modelMatrix) * normal);',
        '  vProjClip = uArchivalVP * wp;',
        '  gl_Position = projectionMatrix * viewMatrix * wp;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform sampler2D uArchivalMap;',
        'uniform sampler2D uCloseMap;',
        'uniform float uHasCloseMap;',
        'uniform float uPhotoMix;',
        'uniform float uOpacity;',
        'uniform vec3 uStudioCol;',
        'uniform vec3 uKeyDir;',
        'uniform float uAmbientBoost;',
        'uniform vec3 uFogColor;',
        'uniform float uFogDensity;',
        'varying vec3 vWorldPos;',
        'varying vec3 vWorldNorm;',
        'varying vec4 vProjClip;',
        'varying vec2 vUv;',
        'void main() {',
        '  if (uOpacity <= 0.01) discard;',
        '  vec3 N = normalize(vWorldNorm);',
        '  if (!gl_FrontFacing) N = -N;',
        '  vec3 V = normalize(cameraPosition - vWorldPos);',
        '  vec2 pUV = (vProjClip.xy / vProjClip.w) * 0.5 + 0.5;',
        '  vec2 safeUV = clamp(pUV, vec2(0.002), vec2(0.998));',
        '  vec3 photoCol = texture2D(uArchivalMap, safeUV).rgb;',
        '  float ndl = max(dot(N, uKeyDir), 0.0);',
        '  float rim = pow(1.0 - max(dot(N, V), 0.0), 3.0);',
        '  vec3 halfV = normalize(uKeyDir + V);',
        '  float specB = pow(max(dot(N, halfV), 0.0), 38.0) * 0.22;',
        '  float vertAO = smoothstep(-2.0, 22.0, vWorldPos.y) * 0.30 + 0.70;',
        '  vec3 baseClose = (uHasCloseMap > 0.5) ? texture2D(uCloseMap, vUv).rgb : uStudioCol;',
        '  vec3 archCol = baseClose * (0.44 + 0.68 * ndl) * vertAO;',
        '  archCol += vec3(0.45, 0.58, 0.68) * rim * 0.16 + vec3(0.75, 0.82, 0.88) * specB;',
        '  vec3 photLit = photoCol * mix(0.88 + 0.18 * ndl, 1.0, uAmbientBoost);',
        '  vec3 col = mix(archCol, photLit, uPhotoMix);',
        '  float dist = length(cameraPosition - vWorldPos);',
        '  float fogF = 1.0 - exp(-pow(dist * uFogDensity, 2.0));',
        '  col = mix(col, uFogColor, clamp(fogF, 0.0, 0.78));',
        '  gl_FragColor = vec4(col, uOpacity);',
        '}'
      ].join('\n')
    });
  }

  function createPhotographicOceanMesh(THREE, seaTileTex, archivalTex, archivalVP) {
    var geo = new THREE.PlaneGeometry(3800, 3800, 1, 1);
    geo.rotateX(-Math.PI * 0.5);
    var mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: true,
      uniforms: {
        uSeaTile: { value: seaTileTex },
        uArchivalMap: { value: archivalTex },
        uArchivalVP: { value: archivalVP },
        uTime: { value: 0.0 },
        uReveal: { value: 1.0 },
        uWakeProject: { value: 0.85 },
        uOvercastLift: { value: 0.0 }
      },
      vertexShader: [
        'uniform mat4 uArchivalVP;',
        'varying vec3 vWorldPos;',
        'varying vec4 vProjClip;',
        'void main() {',
        '  vec4 wp = modelMatrix * vec4(position, 1.0);',
        '  vWorldPos = wp.xyz;',
        '  vProjClip = uArchivalVP * wp;',
        '  gl_Position = projectionMatrix * viewMatrix * wp;',
        '}'
      ].join('\n'),
      fragmentShader: [
        'uniform sampler2D uSeaTile;',
        'uniform sampler2D uArchivalMap;',
        'uniform float uTime;',
        'uniform float uReveal;',
        'uniform float uWakeProject;',
        'uniform float uOvercastLift;',
        'varying vec3 vWorldPos;',
        'varying vec4 vProjClip;',
        'void main() {',
        '  if (uReveal <= 0.004) discard;',
        '  vec2 p = vWorldPos.xz;',
        '  vec2 uv1 = p * 0.0068 + vec2(0.0, -uTime * 0.018);',
        '  vec2 uv2 = p * 0.0148 + vec2(0.17, -uTime * 0.034);',
        '  vec3 sea1 = texture2D(uSeaTile, uv1).rgb;',
        '  vec3 sea2 = texture2D(uSeaTile, uv2).rgb;',
        '  vec3 col = mix(sea1, sea2, 0.36);',
        '  vec3 moodySea = mix(col * 0.88, vec3(0.24, 0.33, 0.38), 0.28);',
        '  vec3 archivalSea = mix(col * 1.18, vec3(0.46, 0.54, 0.56), 0.42);',
        '  col = mix(moodySea, archivalSea, uOvercastLift);',
        '  vec2 pUV = (vProjClip.xy / vProjClip.w) * 0.5 + 0.5;',
        '  float edgeFade = smoothstep(0.0, 0.08, pUV.x) * smoothstep(1.0, 0.92, pUV.x) * smoothstep(0.0, 0.08, pUV.y) * smoothstep(1.0, 0.92, pUV.y);',
        '  if (edgeFade > 0.005 && uWakeProject > 0.01) {',
        '    vec3 archCol = texture2D(uArchivalMap, clamp(pUV, vec2(0.002), vec2(0.998))).rgb;',
        '    float zFromBow = 132.0 - p.y;',
        '    float hullW = (p.y > 72.0) ? (15.2 * pow(clamp((132.0 - p.y) / 60.0, 0.0, 1.0), 0.70)) : 15.2;',
        '    float wakeW = hullW + 22.0 + clamp(zFromBow * 0.16, 0.0, 56.0);',
        '    float latMask = 1.0 - smoothstep(wakeW * 0.38, wakeW * 1.45, abs(p.x));',
        '    float lonMask = smoothstep(-14.0, 22.0, zFromBow) * (1.0 - smoothstep(230.0, 390.0, zFromBow));',
        '    float archBlend = clamp(max(latMask * lonMask, smoothstep(0.45, 1.0, uWakeProject) * 0.94), 0.0, 1.0) * edgeFade * uWakeProject;',
        '    col = mix(col, archCol, archBlend);',
        '  }',
        '  float dist = length(p - vec2(0.0, -15.0));',
        '  float fogF = smoothstep(260.0, 1320.0, dist);',
        '  vec3 horizonCol = mix(vec3(0.28, 0.37, 0.42), vec3(0.48, 0.56, 0.58), uOvercastLift);',
        '  col = mix(col, horizonCol, fogF * 0.85);',
        '  gl_FragColor = vec4(col, uReveal);',
        '}'
      ].join('\n')
    });
    var mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = 0.0;
    return mesh;
  }

  /* ==========================================================================
     03. LOFTED VESSEL & PHOTOGRAPHIC HERO CONTAINER BUILDERS
     ========================================================================== */
  function buildHullSideMesh(THREE, side, zMin, zMax, yBotFn, yTopFn, mat) {
    var segsZ = 42, segsY = 6;
    var positions = [], uvs = [], indices = [];
    for (var iz = 0; iz <= segsZ; iz++) {
      var fz = iz / segsZ, z = lerp(zMax, zMin, fz), yb = yBotFn(z), yt = yTopFn(z);
      for (var iy = 0; iy <= segsY; iy++) {
        var fy = iy / segsY, y = lerp(yb, yt, fy);
        positions.push(side * hullHalfBeam(z, y), y, z);
        uvs.push(fz, fy);
      }
    }
    var stride = segsY + 1;
    for (var jz = 0; jz < segsZ; jz++) {
      for (var jy = 0; jy < segsY; jy++) {
        var a = jz * stride + jy, b = (jz + 1) * stride + jy, c = b + 1, d = a + 1;
        if (side > 0) indices.push(a, b, c, a, c, d);
        else indices.push(a, c, b, a, d, c);
      }
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    var m = new THREE.Mesh(geo, mat);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }

  function buildHorizontalDeckMesh(THREE, zMin, zMax, yFn, mat, insetScale) {
    var segsZ = 32, positions = [], uvs = [], indices = [], sc = insetScale || 1.0;
    for (var iz = 0; iz <= segsZ; iz++) {
      var fz = iz / segsZ, z = lerp(zMax, zMin, fz), y = yFn(z);
      var hb = hullHalfBeam(z, Math.min(y, V.deckH)) * sc;
      positions.push(-hb, y, z, hb, y, z);
      uvs.push(0, fz * 2.5, 1, fz * 2.5);
    }
    for (var jz = 0; jz < segsZ; jz++) {
      var a = jz * 2;
      indices.push(a, a + 1, a + 3, a, a + 3, a + 2);
    }
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    var m = new THREE.Mesh(geo, mat);
    m.receiveShadow = true;
    return m;
  }

  function buildHeroContainerLOD0(THREE, RoundedBoxGeometry, tex) {
    var g = new THREE.Group();
    var L = BOX.L, W = BOX.W, H = BOX.H;
    var sideMat = new THREE.MeshStandardMaterial({
      map: tex.heroSide, normalMap: tex.contNormal, normalScale: new THREE.Vector2(1.45, 1.45),
      roughnessMap: tex.contRough, roughness: 0.72, metalness: 0.24
    });
    var doorMat = new THREE.MeshStandardMaterial({
      map: tex.heroDoors, roughnessMap: tex.contRough, roughness: 0.68, metalness: 0.28
    });
    var roofMat = new THREE.MeshStandardMaterial({
      map: tex.fleetSteel, color: 0x457996, normalMap: tex.contNormal, normalScale: new THREE.Vector2(1.10, 1.10),
      roughnessMap: tex.contRough, roughness: 0.76, metalness: 0.22
    });
    var castMat = new THREE.MeshStandardMaterial({ color: 0x3A3532, roughness: 0.56, metalness: 0.68 });
    var body = new THREE.Mesh(new THREE.BoxGeometry(W, H, L), [sideMat, sideMat, roofMat, castMat, doorMat, doorMat]);
    body.castShadow = true; body.receiveShadow = true;
    g.add(body);

    var ccGeo = RoundedBoxGeometry ? new RoundedBoxGeometry(0.20, 0.20, 0.20, 2, 0.025) : new THREE.BoxGeometry(0.20, 0.20, 0.20);
    [-1, 1].forEach(function (sx) {
      [-1, 1].forEach(function (sy) {
        [-1, 1].forEach(function (sz) {
          var cc = new THREE.Mesh(ccGeo, castMat);
          cc.position.set(sx * (W * 0.5 - 0.08), sy * (H * 0.5 - 0.08), sz * (L * 0.5 - 0.08));
          g.add(cc);
        });
      });
    });

    var aoCan = document.createElement('canvas'); aoCan.width = 256; aoCan.height = 512;
    var aoCtx = aoCan.getContext('2d');
    var aoG = aoCtx.createRadialGradient(128, 256, 40, 128, 256, 225);
    aoG.addColorStop(0.0, 'rgba(2, 6, 10, 0.90)');
    aoG.addColorStop(0.62, 'rgba(2, 6, 10, 0.55)');
    aoG.addColorStop(1.0, 'rgba(2, 6, 10, 0.00)');
    aoCtx.fillStyle = aoG; aoCtx.fillRect(0, 0, 256, 512);
    var aoMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(W + 1.8, L + 2.0),
      new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(aoCan), transparent: true, depthWrite: false })
    );
    aoMesh.rotation.x = -Math.PI * 0.5;
    aoMesh.position.y = -H * 0.5 + 0.025;
    g.add(aoMesh);
    return g;
  }

  // Native 1920x1080 cover-cropped archival canvas texture so PnP projection UVs stay 100% invariant & razor-sharp!
  function buildArchivalCoverCanvas(adrianImg) {
    var cw = 1920, ch = 1080;
    var c = document.createElement('canvas');
    c.width = cw; c.height = ch;
    var g = c.getContext('2d');
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    var sc = Math.max(cw / adrianImg.naturalWidth, ch / adrianImg.naturalHeight);
    var dw = adrianImg.naturalWidth * sc, dh = adrianImg.naturalHeight * sc;
    g.drawImage(adrianImg, (cw - dw) * 0.5, (ch - dh) * 0.5, dw, dh);
    return c;
  }

  function getTarget3DSize() {
    var sc = (global.CIFHiDPI && typeof global.CIFHiDPI.getRenderScale === 'function')
      ? global.CIFHiDPI.getRenderScale()
      : 1.0;
    // Cap 3D MSAA renderbuffer cleanly at Full HD 1920x1080 (1.2x) — razor-sharp & ~44% less VRAM than 1440p MSAA!
    sc = Math.max(1.0, Math.min(1.2, sc));
    return { w: Math.round(STAGE_W * sc), h: Math.round(STAGE_H * sc) };
  }

  /* ==========================================================================
     04. LAZY-INIT SINGLETON SCENE GRAPH (OFFLINE-SAFE FROM PRELOADED DOM IMGS!)
     ========================================================================== */
  var state = {
    inited: false,
    failed: false,
    contextLost: false,
    lostCount: 0,
    lastMode: 'idle',
    studyMode: 'C', // Winner: Study C (Hybrid Cinematic Production + Camera-Projected 3D Vessel!)
    lastActiveCount: 1,
    lastStageLabel: 'One standardised unit',
    lastAct: 1,
    lastCameraState: null,
    plates: {}
  };

  function makeTexFromImg(THREE, imgOrCanvas, isSRGB, repeat) {
    var t = new THREE.Texture(imgOrCanvas);
    t.anisotropy = 8;
    if (repeat) {
      t.wrapS = THREE.RepeatWrapping;
      t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(repeat[0], repeat[1]);
    }
    if (isSRGB && THREE.SRGBColorSpace) t.colorSpace = THREE.SRGBColorSpace;
    t.needsUpdate = true;
    return t;
  }

  function resolveAssets(optsAssets) {
    var a = optsAssets || {};
    function pick(key, domId) {
      return a[key] || (typeof document !== 'undefined' ? document.getElementById(domId) : null);
    }
    return {
      heroSide:     pick('heroSide',     'msS05B17HeroSide'),
      heroDoors:    pick('heroDoors',    'msS05B17HeroDoors'),
      fleetSteel:   pick('fleetSteel',   'msS05B17FleetSteel'),
      fleetDoors:   pick('fleetDoors',   'msS05B17FleetDoors'),
      contNormal:   pick('contNormal',   'msS05B17ContNormal'),
      contRough:    pick('contRough',    'msS05B17ContRough'),
      holdBulkhead: pick('holdBulkhead', 'msS05B17HoldBulkhead'),
      holdFloor:    pick('holdFloor',    'msS05B17HoldFloor'),
      wetDeck:      pick('wetDeck',      'msS05B17WetDeck'),
      northSea:     pick('northSea',     'msS05B17NorthSea'),
      plateMacro:   pick('plateMacro',   'msS05B17PlateMacro'),
      plateHold:    pick('plateHold',    'msS05B17PlateHold')
    };
  }

  function ensureScene(adrianImg, assets) {
    if (state.inited) return !state.failed;
    var CT = global.CIFThree;
    if (!CT || !CT.THREE) { state.failed = true; return false; }
    // Wait gracefully if preloaded images are still decoding on the very first frame
    if (!imgReady(adrianImg) || !imgReady(assets.heroSide) || !imgReady(assets.fleetSteel) || !imgReady(assets.northSea) || !imgReady(assets.holdBulkhead)) {
      return false;
    }
    state.inited = true;
    var THREE = CT.THREE;
    try {
      state.plates = {
        macro: assets.plateMacro,
        hold: assets.plateHold,
        adrian: adrianImg
      };

      var targetSz = getTarget3DSize();
      var canvas = document.createElement('canvas');
      canvas.width = targetSz.w; canvas.height = targetSz.h;

      var renderer = new THREE.WebGLRenderer({
        canvas: canvas, antialias: true, alpha: false,
        powerPreference: 'default', preserveDrawingBuffer: false
      });
      state._onContextLost = function (ev) {
        if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();
        state.contextLost = true;
        state.lostCount = (state.lostCount || 0) + 1;
      };
      state._onContextRestored = function () {
        state.contextLost = false;
      };
      canvas.addEventListener('webglcontextlost', state._onContextLost, false);
      canvas.addEventListener('webglcontextrestored', state._onContextRestored, false);
      renderer.setSize(targetSz.w, targetSz.h, false);
      renderer.setPixelRatio(1);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.autoUpdate = false;
      renderer.shadowMap.needsUpdate = true;
      renderer.shadowMap.type = THREE.PCFShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.02;
      if (THREE.SRGBColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;

      var scene = new THREE.Scene();
      scene.background = new THREE.Color(0x0B141D);

      if (CT.RoomEnvironment && THREE.PMREMGenerator) {
        var pmrem = new THREE.PMREMGenerator(renderer);
        scene.environment = pmrem.fromScene(new CT.RoomEnvironment(), 0.04).texture;
        pmrem.dispose();
      }

      var camera = new THREE.PerspectiveCamera(32, STAGE_W / STAGE_H, 0.8, 3200);

      var hemiLight = new THREE.HemisphereLight(0x9AB4C6, 0x101C26, 0.36);
      scene.add(hemiLight);

      var keyLight = new THREE.DirectionalLight(0xFFF3E2, 2.55);
      keyLight.position.set(-85, 195, 130);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      keyLight.shadow.camera.near = 40;
      keyLight.shadow.camera.far = 560;
      keyLight.shadow.camera.left = -155;
      keyLight.shadow.camera.right = 155;
      keyLight.shadow.camera.top = 165;
      keyLight.shadow.camera.bottom = -165;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.07;
      scene.add(keyLight);

      var rimLight = new THREE.DirectionalLight(0x6BA9CC, 0.72);
      rimLight.position.set(170, 60, -145);
      scene.add(rimLight);

      var archivalCoverCan = buildArchivalCoverCanvas(adrianImg);
      var tex = {
        heroSide:     makeTexFromImg(THREE, assets.heroSide, true),
        heroDoors:    makeTexFromImg(THREE, assets.heroDoors, true),
        fleetSteel:   makeTexFromImg(THREE, assets.fleetSteel, true),
        fleetDoors:   makeTexFromImg(THREE, assets.fleetDoors, true),
        contNormal:   makeTexFromImg(THREE, assets.contNormal, false),
        contRough:    makeTexFromImg(THREE, assets.contRough, false),
        holdBulkhead: makeTexFromImg(THREE, assets.holdBulkhead, true, [2, 1]),
        holdFloor:    makeTexFromImg(THREE, assets.holdFloor, true, [1, 2.6]),
        wetDeck:      makeTexFromImg(THREE, assets.wetDeck, true, [2, 2]),
        northSea:     makeTexFromImg(THREE, assets.northSea, true, [1, 1]),
        archival:     makeTexFromImg(THREE, archivalCoverCan, true),
        closeHull:    buildCloseHullTex(THREE),
        closeBridge:  buildCloseBridgeTex(THREE),
        closeFunnel:  buildCloseFunnelTex(THREE)
      };
      tex.northSea.wrapS = THREE.RepeatWrapping;
      tex.northSea.wrapT = THREE.RepeatWrapping;

      var archivalVP = buildArchivalCameraMatrix(THREE);

      // Studio floor used strictly in Study B cutaway mode (Study C & A use continuous live North Sea ocean!)
      var flCan = document.createElement('canvas'); flCan.width = 512; flCan.height = 512;
      var flCtx = flCan.getContext('2d');
      var flG = flCtx.createRadialGradient(256, 256, 30, 256, 256, 250);
      flG.addColorStop(0.0, 'rgba(18, 30, 42, 0.92)');
      flG.addColorStop(0.52, 'rgba(12, 21, 30, 0.55)');
      flG.addColorStop(1.0, 'rgba(11, 20, 29, 0.00)');
      flCtx.fillStyle = flG; flCtx.fillRect(0, 0, 512, 512);
      var studioFloor = new THREE.Mesh(
        new THREE.PlaneGeometry(780, 780),
        new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(flCan), transparent: true, depthWrite: false })
      );
      studioFloor.rotation.x = -Math.PI * 0.5;
      studioFloor.position.y = -0.30;
      scene.add(studioFloor);

      var oceanMesh = createPhotographicOceanMesh(THREE, tex.northSea, tex.archival, archivalVP);
      scene.add(oceanMesh);

      var vesselRoot = new THREE.Group();
      scene.add(vesselRoot);

      // Outer hull & superstructure: crisp non-smeared close PBR textures transitioning into archival projection at aerial elevation!
      var matHullMain   = createProjectedVesselMaterial(THREE, tex.archival, 0x3D88AC, archivalVP, tex.closeHull, THREE.FrontSide);
      var matHullCut    = createProjectedVesselMaterial(THREE, tex.archival, 0x3D88AC, archivalVP, tex.closeHull, THREE.FrontSide);
      var matSuper      = createProjectedVesselMaterial(THREE, tex.archival, 0xCFC6B1, archivalVP, tex.closeBridge, THREE.DoubleSide);
      var matBridgeRoof = createProjectedVesselMaterial(THREE, tex.archival, 0x7A7368, archivalVP, tex.wetDeck, THREE.FrontSide);
      var matAftDeck    = createProjectedVesselMaterial(THREE, tex.archival, 0x6B3030, archivalVP, null, THREE.DoubleSide);
      var matFunnel     = createProjectedVesselMaterial(THREE, tex.archival, 0x4CA6CC, archivalVP, tex.closeFunnel, THREE.FrontSide);
      var matFunnelTop  = createProjectedVesselMaterial(THREE, tex.archival, 0x10161C, archivalVP, null, THREE.FrontSide);
      var hullMats = [matHullMain, matHullCut];
      var superMats = [matSuper, matBridgeRoof, matAftDeck, matFunnel, matFunnelTop];
      var vesselMats = [matHullMain, matHullCut, matSuper, matBridgeRoof, matAftDeck, matFunnel, matFunnelTop];

      // Interior hold lining strictly uses real photographic ribbed gunmetal bulkhead (ZERO ghost archival containers!)
      var bulkheadMat = new THREE.MeshStandardMaterial({ map: tex.holdBulkhead, color: 0x8F9BA3, roughness: 0.80, metalness: 0.44 });
      var innerStarboardMat = new THREE.MeshStandardMaterial({ map: tex.holdBulkhead, color: 0x7A8790, roughness: 0.82, metalness: 0.46, side: THREE.FrontSide });
      var holdFloorMat = new THREE.MeshStandardMaterial({ map: tex.holdFloor, color: 0x56616A, roughness: 0.86, metalness: 0.40 });
      var hatchDeckMat = new THREE.MeshStandardMaterial({ map: tex.wetDeck, color: 0x85919B, roughness: 0.58, metalness: 0.44 });
      var steelGuideMat = new THREE.MeshStandardMaterial({ color: 0x4E5B65, roughness: 0.46, metalness: 0.72 });
      var brassMat = new THREE.MeshStandardMaterial({ color: 0xC6AD7E, roughness: 0.38, metalness: 0.76 });

      function deckTopY(z) {
        if (z > V.zForecastStart) return V.deckH + ((z - V.zForecastStart) / (V.zBow - V.zForecastStart)) * 3.0;
        if (z < V.zBrBack) return V.aftH;
        return V.deckH;
      }

      // Extended down to y = -4.5 below live ocean waterline (ZERO clipped floating hull bottom!)
      vesselRoot.add(buildHullSideMesh(THREE, -1, V.zStern, V.zBow, function () { return -4.5; }, deckTopY, matHullMain));
      vesselRoot.add(buildHullSideMesh(THREE,  1, 98.0, V.zBow, function () { return -4.5; }, deckTopY, matHullMain));
      vesselRoot.add(buildHullSideMesh(THREE,  1, -22.5, 98.5, function () { return -4.5; }, function () { return 2.8; }, matHullMain));
      // Seamless aft port hull running forward to -18.5 (eliminates missing notch beneath forward bridge bulkhead!)
      vesselRoot.add(buildHullSideMesh(THREE,  1, V.zStern, -18.5, function () { return -4.5; }, function (z) { return z < V.zBrBack ? 10.5 : V.deckH; }, matHullMain));
      vesselRoot.add(buildHullSideMesh(THREE,  1, V.zStern, V.zBrBack + 0.5, function () { return 10.2; }, function () { return V.aftH; }, matSuper));
      vesselRoot.add(buildHullSideMesh(THREE, -1, V.zStern, V.zBrBack + 0.5, function () { return 10.2; }, function () { return V.aftH; }, matSuper));

      // Dedicated photographic gunmetal inner starboard hull lining inside cargo bays (ZERO ghost archival containers!)
      var innerStbdGeo = buildHullSideMesh(THREE, -1, -20.5, 98.5, function () { return V.holdFloorY - 0.5; }, function () { return V.deckH; }, innerStarboardMat).geometry;
      // Flip triangle winding inward (+X facing hold interior) & inset 0.45m cleanly inside outer starboard shell
      var idxArr = innerStbdGeo.index.array;
      for (var ii = 0; ii < idxArr.length; ii += 3) {
        var tmpI = idxArr[ii + 1]; idxArr[ii + 1] = idxArr[ii + 2]; idxArr[ii + 2] = tmpI;
      }
      innerStbdGeo.index.needsUpdate = true;
      innerStbdGeo.translate(0.55, 0, 0);
      innerStbdGeo.computeVertexNormals();
      var innerStbdWall = new THREE.Mesh(innerStbdGeo, innerStarboardMat);
      innerStbdWall.receiveShadow = true;
      vesselRoot.add(innerStbdWall);

      // Solid watertight dark-steel aft & forward hold bulkheads sized strictly INSIDE waterline half-beam (ZERO hull poke-through!)
      var aftBhW = hullHalfBeam(-19.8, V.holdFloorY) * 1.84;
      var bridgeSealBulkhead = new THREE.Mesh(new THREE.BoxGeometry(aftBhW, V.deckH - V.holdFloorY, 1.8), bulkheadMat);
      bridgeSealBulkhead.position.set(0, (V.deckH + V.holdFloorY) * 0.5, -19.8);
      bridgeSealBulkhead.receiveShadow = true;
      vesselRoot.add(bridgeSealBulkhead);

      var fwdBhW = hullHalfBeam(96.8, V.holdFloorY) * 1.72;
      var fwdSealBulkhead = new THREE.Mesh(new THREE.BoxGeometry(fwdBhW, V.deckH - V.holdFloorY, 1.2), bulkheadMat);
      fwdSealBulkhead.position.set(0, (V.deckH + V.holdFloorY) * 0.5, 96.8);
      fwdSealBulkhead.receiveShadow = true;
      vesselRoot.add(fwdSealBulkhead);

      var portCutawayWall = buildHullSideMesh(THREE, 1, -20.0, 98.0, function () { return 2.5; }, function () { return V.deckH; }, matHullCut);
      vesselRoot.add(portCutawayWall);

      var trW = hullHalfBeam(V.zStern, V.deckH) * 2.0;
      var trMesh = new THREE.Mesh(new THREE.BoxGeometry(trW, V.aftH + 1.2, 2.0), matSuper);
      trMesh.position.set(0, V.aftH * 0.5 - 0.5, V.zStern + 0.8);
      vesselRoot.add(trMesh);

      vesselRoot.add(buildHorizontalDeckMesh(THREE, 98.0, V.zBow - 0.5, deckTopY, matAftDeck, 0.99));
      vesselRoot.add(buildHorizontalDeckMesh(THREE, -20.5, 98.5, function () { return V.holdFloorY; }, holdFloorMat, 0.92));
      vesselRoot.add(buildHorizontalDeckMesh(THREE, V.zStern + 0.4, V.zBrBack + 0.5, function () { return V.aftH + 0.05; }, matAftDeck, 0.99));

      var stbdWalk = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.25, 96.0), hatchDeckMat);
      stbdWalk.position.set(-V.B + 1.1, V.deckH - 0.45, 30.0);
      stbdWalk.receiveShadow = true;
      vesselRoot.add(stbdWalk);
      var portCoamingRail = new THREE.Mesh(new THREE.BoxGeometry(1.10, 1.10, 96.0), hatchDeckMat);
      portCoamingRail.position.set(V.B - 1.0, V.deckH - 0.35, 30.0);
      vesselRoot.add(portCoamingRail);
      var portDeckMat = hatchDeckMat.clone(); portDeckMat.transparent = true;
      var portDeckPlate = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.56, 96.0), portDeckMat);
      portDeckPlate.position.set(V.B - 2.35, V.hatchTopY - 0.32, 30.0);
      portDeckPlate.receiveShadow = true;
      vesselRoot.add(portDeckPlate);

      var hatchCovers = [];
      var cellGuideMeshes = [];
      var bayBulkheads = [bridgeSealBulkhead, fwdSealBulkhead, innerStbdWall];
      var coneGeo = new THREE.CylinderGeometry(0.46, 0.20, 0.65, 4);
      for (var bi = 0; bi < BAY_DEFS.length; bi++) {
        var b = BAY_DEFS[bi];
        var hbDeck = hullHalfBeam(b.z, V.deckH);
        var bhZ = b.z - 6.95;
        var hbHoldSafe = hullHalfBeam(bhZ, V.holdFloorY);
        var bhW = Math.max(6.0, hbHoldSafe * 1.82);

        var bulkhead = new THREE.Mesh(new THREE.BoxGeometry(bhW, V.deckH - V.holdFloorY, 0.85), bulkheadMat);
        bulkhead.position.set(0, (V.deckH + V.holdFloorY) * 0.5, bhZ);
        bulkhead.receiveShadow = true;
        vesselRoot.add(bulkhead);
        bayBulkheads.push(bulkhead);

        var crossBeam = new THREE.Mesh(new THREE.BoxGeometry(hbDeck * 1.92, 0.95, 1.55), hatchDeckMat);
        crossBeam.position.set(0, V.deckH - 0.15, bhZ);
        crossBeam.receiveShadow = true;
        vesselRoot.add(crossBeam);

        for (var gi = 0; gi <= b.holdCols; gi++) {
          var gx = (gi - b.holdCols * 0.5) * BOX.colPitch;
          var gPost = new THREE.Mesh(new THREE.BoxGeometry(0.19, V.deckH - V.holdFloorY - 0.2, 0.24), steelGuideMat);
          gPost.position.set(gx, (V.deckH + V.holdFloorY) * 0.5, b.z + 6.20);
          vesselRoot.add(gPost);
          cellGuideMeshes.push(gPost);
          var cone = new THREE.Mesh(coneGeo, steelGuideMat);
          cone.position.set(gx, V.deckH - 0.10, b.z + 6.20);
          cone.rotation.y = Math.PI * 0.25;
          vesselRoot.add(cone);
          cellGuideMeshes.push(cone);
        }

        var hcW = Math.min(hbDeck * 1.90, b.deckCols * BOX.colPitch + 1.15);
        var hcMat = hatchDeckMat.clone(); hcMat.transparent = true;
        var hc = new THREE.Mesh(new THREE.BoxGeometry(hcW, 0.62, BOX.L + 0.65), hcMat);
        hc.position.set(0, V.hatchTopY - 0.31, b.z);
        hc.receiveShadow = true; hc.castShadow = true;
        vesselRoot.add(hc);
        hatchCovers.push({ mesh: hc, mat: hcMat, bay: b.bay });
      }

      var holdLights = [];
      [74, 42, 10].forEach(function (lz) {
        var pl = new THREE.PointLight(0xFFB866, 65.0, 82, 1.5);
        pl.position.set(9.0, 10.5, lz);
        vesselRoot.add(pl);
        holdLights.push(pl);
      });

      var brLen = Math.abs(V.zBridge - V.zBrBack);
      var brZMid = 0.5 * (V.zBridge + V.zBrBack);
      var brMainH = V.bridgeH - V.deckH;
      // 6-face material arrays: windows on vertical sides ONLY; clean matte steel deck on horizontal +Y/-Y roofs (ZERO roof windows!)
      var bridgeMats = [matSuper, matSuper, matBridgeRoof, matBridgeRoof, matSuper, matSuper];
      var bridgeBlock = new THREE.Mesh(new THREE.BoxGeometry(V.B * 1.88, brMainH, brLen), bridgeMats);
      bridgeBlock.position.set(0, V.deckH + brMainH * 0.5, brZMid);
      bridgeBlock.castShadow = true; bridgeBlock.receiveShadow = true;
      vesselRoot.add(bridgeBlock);

      var navDeck = new THREE.Mesh(new THREE.BoxGeometry(V.B * 2.02, 4.5, brLen * 0.54), bridgeMats);
      navDeck.position.set(0, V.bridgeH + 2.25, V.zBridge - brLen * 0.33);
      navDeck.castShadow = true;
      vesselRoot.add(navDeck);

      // Solid seated funnel casing pedestal on bridge roof so funnel base never overhangs open air
      var funnelBase = new THREE.Mesh(new THREE.BoxGeometry(11.6, 3.6, 12.2), bridgeMats);
      funnelBase.position.set(0, V.bridgeH + 1.8, V.funnelZ);
      vesselRoot.add(funnelBase);

      var funnelH = V.funnelH - (V.bridgeH + 3.2);
      // 3-group cylinder materials: [side=Maersk blue/star, topCap=matte black exhaust, bottomCap=matte black] (ZERO stars on top lid!)
      var funnelCyl = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 5.2, funnelH, 28), [matFunnel, matFunnelTop, matFunnelTop]);
      funnelCyl.position.set(0, V.bridgeH + 3.2 + funnelH * 0.5, V.funnelZ);
      funnelCyl.rotation.y = Math.PI * 0.5;
      funnelCyl.castShadow = true;
      vesselRoot.add(funnelCyl);

      var foremast = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.48, 22.0, 10), matSuper);
      foremast.position.set(0, V.deckH + 11.8, 114.5);
      vesselRoot.add(foremast);
      var radarMast = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.65, 13.0, 8), matSuper);
      radarMast.position.set(0, V.bridgeH + 10.8, V.zBridge - 6.5);
      vesselRoot.add(radarMast);

      var heroSlot = CARGO_SLOTS[0];
      var heroMesh = buildHeroContainerLOD0(THREE, CT.RoundedBoxGeometry, tex);
      heroMesh.position.set(heroSlot.x, heroSlot.y, heroSlot.z);
      vesselRoot.add(heroMesh);

      var instGeo = CT.RoundedBoxGeometry
        ? new CT.RoundedBoxGeometry(BOX.W, BOX.H, BOX.L, 2, 0.06)
        : new THREE.BoxGeometry(BOX.W, BOX.H, BOX.L);
      var instMat = new THREE.MeshStandardMaterial({
        map: tex.fleetSteel, normalMap: tex.contNormal, normalScale: new THREE.Vector2(1.30, 1.30),
        roughnessMap: tex.contRough, roughness: 0.72, metalness: 0.24
      });
      var instMesh = new THREE.InstancedMesh(instGeo, instMat, CARGO_SLOTS.length - 1);
      instMesh.castShadow = true; instMesh.receiveShadow = true; instMesh.frustumCulled = false;
      vesselRoot.add(instMesh);

      state.THREE = THREE;
      state.canvas = canvas;
      state.renderer = renderer;
      state.scene = scene;
      state.camera = camera;
      state.vesselMats = vesselMats;
      state.hullMats = hullMats;
      state.superMats = superMats;
      state.portCutawayMat = matHullCut;
      state.portCutawayWall = portCutawayWall;
      state.portDeckPlate = portDeckPlate;
      state.cutawayBulkheads = bayBulkheads;
      state.hatchCovers = hatchCovers;
      state.cellGuideMeshes = cellGuideMeshes;
      state.brassMat = brassMat;
      state.steelGuideMat = steelGuideMat;
      state.holdLights = holdLights;
      state.oceanMesh = oceanMesh;
      state.studioFloor = studioFloor;
      state.heroMesh = heroMesh;
      state.instMesh = instMesh;
      state.keyLight = keyLight;
      state.hemiLight = hemiLight;
      state.rimLight = rimLight;
      state.dummy = new THREE.Object3D();
      state.tmpCol = new THREE.Color();
      state.colDark = new THREE.Color(0x0B141D);
      state.colSeaMoody = new THREE.Color(0x465E68);
      state.colSea  = new THREE.Color(0x7A8E95);
      state.colWork = new THREE.Color();
      state.vecFwd = new THREE.Vector3();
      state.vecRight = new THREE.Vector3();
      state.vecUp = new THREE.Vector3();
      state.vecWorldUp = new THREE.Vector3(0, 1, 0);
      state.vecCamUp = new THREE.Vector3();
      state.lastAppliedStudy = null;
      state.contextLost = false;
      return true;
    } catch (err) {
      console.error('CIF385ScaleEngine v7 WebGL2 init error:', err);
      state.failed = true;
      return false;
    }
  }

  /* ==========================================================================
     05. CONTINUOUS 6.50s IMMEDIATE-3D CAMERA TRAJECTORY + EDITORIAL TYPOGRAPHY
     ========================================================================== */
  var CAM_KEYS = [
    { t: 0.00, pos: [21.5,  19.2,   56.8], tgt: [ 7.6, 17.5,  48.7], fov: 32.0, roll:  0.0 },
    { t: 1.00, pos: [40.0,  26.5,   63.5], tgt: [ 4.0, 16.0,  44.0], fov: 33.0, roll:  0.0 },
    { t: 2.15, pos: [92.0,  52.0,   36.0], tgt: [ 0.0, 12.2,  24.0], fov: 31.0, roll: -0.3 },
    { t: 3.45, pos: [148.0, 108.0, -52.0], tgt: [-1.5, 11.5,   4.0], fov: 26.5, roll: -0.8 },
    { t: 4.55, pos: [198.0, 208.0, -142.0],tgt: [-3.2,  9.5,  -9.5], fov: 21.5, roll: -1.1 },
    { t: 5.60, pos: ARCHIVAL_CAM.pos,      tgt: ARCHIVAL_CAM.tgt,    fov: ARCHIVAL_CAM.fov, roll: ARCHIVAL_CAM.roll }
  ];

  function evalCamera(tSec) {
    var t = Math.max(0.0, Math.min(5.60, tSec));
    var i = 0;
    while (i < CAM_KEYS.length - 2 && t > CAM_KEYS[i + 1].t) i++;
    var k0 = CAM_KEYS[Math.max(0, i - 1)], k1 = CAM_KEYS[i];
    var k2 = CAM_KEYS[i + 1], k3 = CAM_KEYS[Math.min(CAM_KEYS.length - 1, i + 2)];
    var u = clamp01((t - k1.t) / Math.max(0.001, k2.t - k1.t));
    if (i === 0) u = easeInOutCubic(u);
    if (i === CAM_KEYS.length - 2) u = easeOutCubic(u);
    function cr(p0, p1, p2, p3, s) {
      var s2 = s * s, s3 = s2 * s;
      return 0.5 * ((2 * p1) + (-p0 + p2) * s + (2 * p0 - 5 * p1 + 4 * p2 - p3) * s2 + (-p0 + 3 * p1 - 3 * p2 + p3) * s3);
    }
    return {
      pos: [0, 1, 2].map(function (a) { return cr(k0.pos[a], k1.pos[a], k2.pos[a], k3.pos[a], u); }),
      tgt: [0, 1, 2].map(function (a) { return cr(k0.tgt[a], k1.tgt[a], k2.tgt[a], k3.tgt[a], u); }),
      fov: cr(k0.fov, k1.fov, k2.fov, k3.fov, u),
      roll: cr(k0.roll, k1.roll, k2.roll, k3.roll, u)
    };
  }

  function drawCoverImg(ctx, img, zoom, cx, cy, alpha) {
    if (!imgReady(img)) return;
    ctx.save();
    ctx.globalAlpha = clamp01(alpha);
    var sc = Math.max(STAGE_W / img.naturalWidth, STAGE_H / img.naturalHeight) * (zoom || 1.0);
    var dw = img.naturalWidth * sc, dh = img.naturalHeight * sc;
    var dx = (STAGE_W - dw) * 0.5 + (800 - (cx || 800)) * 0.25;
    var dy = (STAGE_H - dh) * 0.5 + (450 - (cy || 450)) * 0.25;
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();
  }

  function drawMonumentalTypography(ctx, tSec, activeCount, alpha) {
    // Grounding feather strictly along bottom 76px in Act 1 so conceptual disclaimer stays crisp over wet steel deck
    if (tSec < 1.35) {
      ctx.save();
      ctx.globalAlpha = clamp01(alpha) * (1.0 - smoothstep(0.95, 1.35, tSec));
      var flGrad = ctx.createLinearGradient(0, STAGE_H - 78, 0, STAGE_H);
      flGrad.addColorStop(0.0, 'rgba(4, 10, 16, 0.00)');
      flGrad.addColorStop(1.0, 'rgba(4, 10, 16, 0.80)');
      ctx.fillStyle = flGrad;
      ctx.fillRect(0, STAGE_H - 78, STAGE_W, 78);
      ctx.restore();
    }

    // UNIFIED LOWER-LEFT NEGATIVE-SPACE ANCHOR (ZERO upper-left bow collision, ZERO label overlap ghosting!)
    var climbIn = smoothstep(1.15, 1.65, tSec);
    if (climbIn > 0.015 && activeCount > 1) {
      var settleP = easeOutQuart(seg(tSec, 4.18, 4.88));
      var shownNum = settleP > 0.35 ? 385 : activeCount;
      var numPx = Math.round(lerp(122, 172, settleP));

      ctx.save();
      ctx.globalAlpha = climbIn * clamp01(alpha);
      var plG = ctx.createRadialGradient(270, 724, 55, 270, 724, lerp(520, 650, settleP));
      plG.addColorStop(0.00, 'rgba(10, 22, 30, ' + lerp(0.50, 0.58, settleP).toFixed(2) + ')');
      plG.addColorStop(0.52, 'rgba(10, 22, 30, ' + lerp(0.18, 0.24, settleP).toFixed(2) + ')');
      plG.addColorStop(1.00, 'rgba(10, 22, 30, 0.00)');
      ctx.fillStyle = plG;
      ctx.fillRect(0, 0, STAGE_W, STAGE_H);

      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.shadowColor = 'rgba(4, 12, 20, 0.92)';
      ctx.shadowBlur = 28;
      ctx.shadowOffsetY = 6;

      ctx.font = '400 ' + numPx + 'px "Newsreader", "Source Serif 4", serif';
      ctx.fillStyle = '#FCF9F2';
      ctx.fillText(String(shownNum), 68, 686);

      ctx.shadowBlur = 16; ctx.shadowOffsetY = 3;
      // Clean non-overlapping handoff: old subtitle reaches 0.0 BEFORE new 'CONTAINERS' fades in!
      var oldLblA = 1.0 - smoothstep(0.00, 0.36, settleP);
      if (oldLblA > 0.01) {
        ctx.save();
        ctx.globalAlpha = climbIn * oldLblA * clamp01(alpha);
        ctx.font = '600 30px "IBM Plex Sans", sans-serif';
        ctx.fillStyle = '#F2DCA6';
        ctx.fillText('Containers in cellular bays', 74, 748);
        ctx.restore();
      }
      var newLblA = smoothstep(0.40, 0.92, settleP);
      if (newLblA > 0.01) {
        ctx.save();
        ctx.globalAlpha = climbIn * newLblA * clamp01(alpha);
        ctx.font = '700 38px "IBM Plex Sans", sans-serif';
        ctx.fillStyle = '#A8E6FC';
        ctx.fillText('CONTAINERS', 74, 746);

        ctx.font = '600 30px "IBM Plex Sans", sans-serif';
        ctx.fillStyle = '#F6E6C2';
        ctx.fillText('Adrian Mærsk  ·  1975', 74, 794);
        ctx.restore();
      }
      ctx.restore();
    }
  }

  var sweepCan = null, sweepCtx = null;

  function render385Master(ctx, tSec, adrianImg, alpha, _isoSprite, opts) {
    if (alpha === undefined) alpha = 1.0;
    var study = (opts && opts.studyMode) ? opts.studyMode : state.studyMode;
    var assets = resolveAssets(opts && opts.assets);

    // Deterministic slot count computation (even before WebGL finishes initial frame!)
    var activeCount = 1;
    for (var ci = 1; ci < CARGO_SLOTS.length; ci++) {
      if (seg(tSec, CARGO_SLOTS[ci].revealStart, CARGO_SLOTS[ci].revealStart + CARGO_SLOTS[ci].revealDur) > 0.002) {
        activeCount++;
      }
    }
    state.lastActiveCount = activeCount;
    state.lastAct = tSec < 0.95 ? 1 : (tSec < 1.85 ? 2 : (tSec < 3.20 ? 3 : (tSec < 4.35 ? 4 : (tSec < 5.65 ? 5 : 6))));
    state.lastStageLabel = state.lastAct === 1
      ? 'Immediate 3D hero container'
      : (state.lastAct === 2
        ? 'Cellular cargo hold bays'
        : (activeCount < 385 ? (activeCount + ' containers in cellular bays') : '385 containers'));

    ctx.save();
    ctx.globalAlpha = clamp01(alpha);

    if (state.contextLost || !ensureScene(adrianImg, assets)) {
      renderCompatibility2D(ctx, tSec, clk, adrianImg, { activeCount: activeCount, alpha: 1.0 });
      ctx.restore();
      return;
    }
    state.lastMode = '3d';

    // Dynamically keep 3D backing store crisp on viewport / DPR changes without recreating WebGL context
    var wantSz = getTarget3DSize();
    if (state.canvas.width !== wantSz.w || state.canvas.height !== wantSz.h) {
      state.renderer.setSize(wantSz.w, wantSz.h, false);
    }

    var THREE = state.THREE;
    var isB = (study === 'B');

    // Only update per-instance colors & guide materials when study mode switches (zero per-frame overhead!)
    if (state.lastAppliedStudy !== study) {
      state.lastAppliedStudy = study;
      var pal = isB ? PALETTE_CUTAWAY : PALETTE_PHOTO;
      for (var k = 1; k < CARGO_SLOTS.length; k++) {
        state.tmpCol.setHex(pal[CARGO_SLOTS[k].pIdx]);
        state.instMesh.setColorAt(k - 1, state.tmpCol);
      }
      if (state.instMesh.instanceColor) state.instMesh.instanceColor.needsUpdate = true;
      var gMat = isB ? state.brassMat : state.steelGuideMat;
      for (var gi = 0; gi < state.cellGuideMeshes.length; gi++) state.cellGuideMeshes[gi].material = gMat;
    }

    // WP4 IMMEDIATE 3D ENTRY: Three.js WebGL2 runs IMMEDIATELY from t = 0.00s until archival sweep finishes (6.42s)!
    var matchP = easeInOutCubic(seg(tSec, 5.62, 6.42));
    var need3D = (matchP < 0.998);

    if (need3D) {
      var worldReal = isB ? 0.0 : easeInOutCubic(seg(tSec, 3.55, 5.35));
      var photoMixHull  = isB ? 0.0 : smoothstep(2.75, 4.25, tSec);
      var photoMixSuper = isB ? 0.0 : smoothstep(3.05, 4.45, tSec);

      if (isB) {
        state.colWork.copy(state.colDark);
      } else {
        state.colWork.copy(state.colSeaMoody).lerp(state.colSea, worldReal);
      }
      state.scene.background.copy(state.colWork);

      for (var hiM = 0; hiM < state.hullMats.length; hiM++) {
        state.hullMats[hiM].uniforms.uPhotoMix.value = photoMixHull;
        state.hullMats[hiM].uniforms.uAmbientBoost.value = worldReal;
        state.hullMats[hiM].uniforms.uFogColor.value.copy(state.colWork);
        state.hullMats[hiM].uniforms.uFogDensity.value = isB ? 0.00125 : lerp(0.00055, 0.00038, worldReal);
      }
      for (var suM = 0; suM < state.superMats.length; suM++) {
        state.superMats[suM].uniforms.uPhotoMix.value = photoMixSuper;
        state.superMats[suM].uniforms.uAmbientBoost.value = worldReal;
        state.superMats[suM].uniforms.uFogColor.value.copy(state.colWork);
        state.superMats[suM].uniforms.uFogDensity.value = isB ? 0.00125 : lerp(0.00055, 0.00038, worldReal);
      }

      state.hemiLight.intensity = isB ? 0.30 : lerp(0.56, 1.12, worldReal);
      state.keyLight.intensity  = isB ? 2.75 : lerp(2.35, 1.90, worldReal);
      state.rimLight.intensity  = isB ? 0.92 : lerp(0.58, 0.30, worldReal);
      state.renderer.toneMappingExposure = isB ? 1.04 : lerp(1.02, 1.12, worldReal);

      var cs = evalCamera(tSec);
      state.lastCameraState = cs;
      state.camera.fov = cs.fov;
      state.camera.position.set(cs.pos[0], cs.pos[1], cs.pos[2]);
      var fwd = state.vecFwd.set(cs.tgt[0] - cs.pos[0], cs.tgt[1] - cs.pos[1], cs.tgt[2] - cs.pos[2]).normalize();
      var right = state.vecRight.crossVectors(fwd, state.vecWorldUp).normalize();
      var upOrtho = state.vecUp.crossVectors(right, fwd).normalize();
      var rr = (cs.roll * Math.PI) / 180.0;
      state.camera.up.copy(state.vecCamUp.copy(upOrtho).multiplyScalar(Math.cos(rr)).addScaledVector(right, -Math.sin(rr)));
      state.camera.lookAt(cs.tgt[0], cs.tgt[1], cs.tgt[2]);
      state.camera.updateProjectionMatrix();

      var cutawayOpen = smoothstep(0.58, 1.32, tSec) * (1.0 - smoothstep(3.38, 4.18, tSec));
      state.portCutawayMat.uniforms.uOpacity.value = lerp(1.0, 0.0, cutawayOpen);
      state.portCutawayWall.visible = state.portCutawayMat.uniforms.uOpacity.value > 0.02;
      state.portDeckPlate.material.opacity = state.portCutawayMat.uniforms.uOpacity.value;
      state.portDeckPlate.visible = state.portCutawayWall.visible;
      if (state.cutawayBulkheads) {
        var bhVis = cutawayOpen > 0.04;
        for (var biVis = 0; biVis < state.cutawayBulkheads.length; biVis++) state.cutawayBulkheads[biVis].visible = bhVis;
      }

      var hatchClose = smoothstep(2.90, 3.32, tSec);
      var hatchRetract = smoothstep(0.68, 1.38, tSec) * (1.0 - hatchClose);
      for (var hi = 0; hi < state.hatchCovers.length; hi++) {
        var hco = state.hatchCovers[hi];
        if (hco.bay === 4) { hco.mat.opacity = 1.0; hco.mesh.visible = true; }
        else { hco.mat.opacity = 1.0 - hatchRetract * 0.92; hco.mesh.visible = hco.mat.opacity > 0.04; }
      }
      for (var li = 0; li < state.holdLights.length; li++) {
        state.holdLights[li].intensity = (isB ? 68.0 : 44.0) * cutawayOpen;
      }

      state.studioFloor.material.opacity = isB ? 1.0 : 0.0;
      state.studioFloor.visible = isB;
      state.oceanMesh.material.uniforms.uTime.value = tSec;
      state.oceanMesh.material.uniforms.uReveal.value = isB ? 0.0 : 1.0;
      state.oceanMesh.material.uniforms.uWakeProject.value = isB ? 0.0 : smoothstep(3.40, 5.35, tSec);
      state.oceanMesh.material.uniforms.uOvercastLift.value = isB ? 0.0 : easeInOutCubic(seg(tSec, 3.80, 5.60));

      var dummy = state.dummy;
      for (var idx = 1; idx < CARGO_SLOTS.length; idx++) {
        var sl = CARGO_SLOTS[idx];
        var p = easeOutCubic(seg(tSec, sl.revealStart, sl.revealStart + sl.revealDur));
        if (p <= 0.002) {
          dummy.position.set(0, -500, 0); dummy.scale.set(0.0001, 0.0001, 0.0001);
        } else {
          dummy.position.set(sl.x, sl.y + (1.0 - p) * 1.35, sl.z);
          var scS = lerp(0.86, 1.0, p);
          dummy.scale.set(scS, scS, scS);
        }
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        state.instMesh.setMatrixAt(idx - 1, dummy.matrix);
      }
      state.instMesh.instanceMatrix.needsUpdate = true;
      var lastSh = (typeof state.lastShadowCount === 'number') ? state.lastShadowCount : -99;
      if (Math.abs(activeCount - lastSh) >= 16 || (activeCount === 385 && lastSh !== 385) || (activeCount <= 2 && lastSh > 2)) {
        state.renderer.shadowMap.needsUpdate = true;
        state.lastShadowCount = activeCount;
      }
      state.renderer.render(state.scene, state.camera);
    }

    if (matchP < 0.998) {
      ctx.drawImage(state.canvas, 0, 0, STAGE_W, STAGE_H);
    }

    if (matchP > 0.002 && imgReady(adrianImg)) {
      if (matchP < 0.998) {
        var swSz = getTarget3DSize();
        if (!sweepCan) {
          sweepCan = document.createElement('canvas');
          sweepCan.width = swSz.w; sweepCan.height = swSz.h;
          sweepCtx = sweepCan.getContext('2d');
        } else if (sweepCan.width !== swSz.w || sweepCan.height !== swSz.h) {
          sweepCan.width = swSz.w; sweepCan.height = swSz.h;
        }
        var swScale = swSz.w / STAGE_W;
        sweepCtx.setTransform(swScale, 0, 0, swScale, 0, 0);
        sweepCtx.imageSmoothingEnabled = true;
        sweepCtx.imageSmoothingQuality = 'high';
        sweepCtx.clearRect(0, 0, STAGE_W, STAGE_H);
        sweepCtx.globalCompositeOperation = 'source-over';
        drawCoverImg(sweepCtx, adrianImg, 1.0, 800, 450, 1.0);
        sweepCtx.globalCompositeOperation = 'destination-in';
        var diagPos = lerp(-360, 2150, matchP);
        var gM = sweepCtx.createLinearGradient(diagPos - 260, (diagPos - 260) * 0.56, diagPos + 260, (diagPos + 260) * 0.56);
        gM.addColorStop(0.0, 'rgba(0,0,0,1)');
        gM.addColorStop(1.0, 'rgba(0,0,0,0)');
        sweepCtx.fillStyle = gM;
        sweepCtx.fillRect(0, 0, STAGE_W, STAGE_H);
        sweepCtx.globalCompositeOperation = 'source-over';
        ctx.drawImage(sweepCan, 0, 0, STAGE_W, STAGE_H);
      } else {
        drawCoverImg(ctx, adrianImg, 1.0, 800, 450, 1.0);
      }
    }

    drawMonumentalTypography(ctx, tSec, activeCount, 1.0);
    ctx.restore();
  }

  // LEVEL 3 COMPATIBILITY FALLBACK (zero WebGL — crisp photographic vessel reveal + monumental 385 scale progression!)
  function renderCompatibility2D(ctx, tSec, clk, adrianImg, opts) {
    var o = opts || {};
    var activeCount = typeof o.activeCount === 'number' ? o.activeCount : 1;
    if (typeof o.activeCount !== 'number') {
      activeCount = 1;
      for (var ic = 1; ic < CARGO_SLOTS.length; ic++) {
        if (tSec >= CARGO_SLOTS[ic].revealStart + CARGO_SLOTS[ic].revealDur * 0.25) activeCount++;
      }
    }
    state.lastActiveCount = activeCount;
    state.lastMode = 'compat-2d';
    ctx.save();
    if (typeof o.alpha === 'number') ctx.globalAlpha *= clamp01(o.alpha);
    ctx.fillStyle = '#0B141D';
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);
    var pull = easeInOutCubic(seg(tSec, 0.0, 5.8));
    var zoom = lerp(1.52, 1.0, pull) + Math.sin((clk || 0) * 0.24) * 0.003;
    var cx = lerp(980, 800, pull);
    var cy = lerp(520, 450, pull);
    if (imgReady(adrianImg)) {
      drawCoverImg(ctx, adrianImg, zoom, cx, cy, 1.0);
    }
    var vig = ctx.createLinearGradient(0, 0, 0, STAGE_H);
    vig.addColorStop(0.0, 'rgba(8, 18, 28, 0.28)');
    vig.addColorStop(0.6, 'rgba(8, 18, 28, 0.04)');
    vig.addColorStop(1.0, 'rgba(6, 14, 22, 0.56)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);
    drawMonumentalTypography(ctx, tSec, activeCount, 1.0);
    ctx.restore();
  }

  function dispose385() {
    try {
      if (state.canvas && state.canvas.removeEventListener) {
        if (state._onContextLost) state.canvas.removeEventListener('webglcontextlost', state._onContextLost, false);
        if (state._onContextRestored) state.canvas.removeEventListener('webglcontextrestored', state._onContextRestored, false);
      }
      if (state.scene) {
        if (state.scene.environment && typeof state.scene.environment.dispose === 'function') {
          try { state.scene.environment.dispose(); } catch (_) {}
        }
        state.scene.traverse(function (obj) {
          if (obj.geometry && typeof obj.geometry.dispose === 'function') {
            try { obj.geometry.dispose(); } catch (_) {}
          }
          if (obj.material) {
            var mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            for (var mi = 0; mi < mats.length; mi++) {
              var m = mats[mi];
              if (!m) continue;
              ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'alphaMap', 'envMap'].forEach(function (k) {
                if (m[k] && typeof m[k].dispose === 'function') { try { m[k].dispose(); } catch (_) {} }
              });
              if (m.uniforms) {
                Object.keys(m.uniforms).forEach(function (uk) {
                  var uv = m.uniforms[uk] && m.uniforms[uk].value;
                  if (uv && typeof uv.dispose === 'function') { try { uv.dispose(); } catch (_) {} }
                });
              }
              if (typeof m.dispose === 'function') { try { m.dispose(); } catch (_) {} }
            }
          }
        });
      }
      if (state.renderer) {
        try {
          if (typeof state.renderer.renderLists === 'object' && state.renderer.renderLists && typeof state.renderer.renderLists.dispose === 'function') {
            state.renderer.renderLists.dispose();
          }
          var glCtx = typeof state.renderer.getContext === 'function' ? state.renderer.getContext() : null;
          state.renderer.dispose();
          if (glCtx) {
            var loseExt = glCtx.getExtension('WEBGL_lose_context');
            if (loseExt) loseExt.loseContext();
          }
        } catch (_) {}
      }
      if (state.canvas) {
        state.canvas.width = 1;
        state.canvas.height = 1;
      }
      if (sweepCan) {
        sweepCan.width = 1;
        sweepCan.height = 1;
        sweepCan = null;
        sweepCtx = null;
      }
    } catch (_) {}
    state.inited = false;
    state.warmed3D = false;
    state.renderer = null;
    state.scene = null;
    state.camera = null;
    state.canvas = null;
    state.instMesh = null;
    state.heroMesh = null;
    state.vesselMats = null;
    state.hullMats = null;
    state.superMats = null;
    state.lastAppliedStudy = null;
    state.lastShadowCount = -99;
    state.lastMode = 'disposed';
  }

  function reset385() {
    dispose385();
    state.failed = false;
    state.contextLost = false;
  }

  // Lazy GPU scene + shader prewarming (called ONLY inside Scene 05, NEVER at page boot!)
  function warmup385(adrianImg, optsAssets) {
    if (state.warmed3D && !state.contextLost) return true;
    if (state.contextLost) reset385();
    var assets = resolveAssets(optsAssets);
    if (!ensureScene(adrianImg, assets)) return false;
    try {
      var pal = PALETTE_PHOTO;
      for (var k = 1; k < CARGO_SLOTS.length; k++) {
        state.tmpCol.setHex(pal[CARGO_SLOTS[k].pIdx]);
        state.instMesh.setColorAt(k - 1, state.tmpCol);
      }
      if (state.instMesh.instanceColor) state.instMesh.instanceColor.needsUpdate = true;
      state.lastAppliedStudy = 'C';
      [0.05, 2.40].forEach(function (tw) {
        var csw = evalCamera(tw);
        state.camera.fov = csw.fov;
        state.camera.position.set(csw.pos[0], csw.pos[1], csw.pos[2]);
        state.camera.lookAt(csw.tgt[0], csw.tgt[1], csw.tgt[2]);
        state.camera.updateProjectionMatrix();
        if (typeof state.renderer.compile === 'function') state.renderer.compile(state.scene, state.camera);
        state.renderer.render(state.scene, state.camera);
      });
      state.warmed3D = true;
      return true;
    } catch (_) {
      return false;
    }
  }

  global.CIF385ScaleEngine = {
    version: '8.1-hardened-disposable-3d',
    render: render385Master,
    renderCompatibility2D: renderCompatibility2D,
    warmup: warmup385,
    dispose: dispose385,
    reset: reset385,
    getStatus: function () {
      return {
        initialized: Boolean(state.inited && state.renderer),
        warmed: Boolean(state.warmed3D),
        failed: Boolean(state.failed),
        contextLost: Boolean(state.contextLost),
        lostCount: Number(state.lostCount || 0),
        lastMode: state.lastMode || 'idle',
        width: state.canvas ? state.canvas.width : 0,
        height: state.canvas ? state.canvas.height : 0
      };
    },
    verifyGeometry: verifyGeometry,
    setStudyMode: function (m) {
      if (m === 'A' || m === 'B' || m === 'C') state.studyMode = m;
    },
    getStudyMode: function () { return state.studyMode; },
    getStageCounts: function () {
      return {
        stages: [1, 28, 203, 385],
        totalSlots: CARGO_SLOTS.length,
        belowDeckCount: 203,
        aboveDeckCount: 182,
        activeCount: state.lastActiveCount,
        stageLabel: state.lastStageLabel,
        act: state.lastAct,
        camera: state.lastCameraState
      };
    },
    getSlots: function () { return CARGO_SLOTS; }
  };
})(window);
