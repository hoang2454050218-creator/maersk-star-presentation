/* ============================================================================
   CIF SLIDES REUSABLE MODULE 01 — CIFMultiplaneGL
   WebGL2 Optical Multi-Plane Compositor, Silhouette-Masked Normal Relighting,
   Multi-Octave FBM Ocean Refraction, Layered-Thickness 3D Cylindrical Rag-Paper
   Reversal, Physical Wind-Curtain Cloth Sweep & Shared-Horizon Transform.
   Zero external dependencies · Offline-bundle compatible · 0% GPU sleep ready.
   ============================================================================ */
(function (global) {
  'use strict';

  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }

  function getNativeRenderScale() {
    var dpr = (typeof global !== 'undefined' && global.devicePixelRatio) ? global.devicePixelRatio : 1;
    var vw = (typeof global !== 'undefined' && global.innerWidth) ? global.innerWidth * dpr : 1920;
    var vh = (typeof global !== 'undefined' && global.innerHeight) ? global.innerHeight * dpr : 1080;
    var sc = Math.max(vw / 1600, vh / 900);
    // Crisp Full-HD+ cap (1.0x..1.25x -> up to 2000x1125): cuts VRAM ~39% vs 2560x1440 with zero 1080p softness!
    return Math.max(1.0, Math.min(1.25, sc));
  }

  function syncCanvasBacking(canvas, ctx2d) {
    if (!canvas) return 1.0;
    var sc = getNativeRenderScale();
    var tw = Math.round(1600 * sc);
    var th = Math.round(900 * sc);
    if (canvas.width !== tw || canvas.height !== th) {
      canvas.width = tw;
      canvas.height = th;
    }
    if (ctx2d) {
      ctx2d.setTransform(sc, 0, 0, sc, 0, 0);
      ctx2d.imageSmoothingEnabled = true;
      ctx2d.imageSmoothingQuality = 'high';
    }
    return sc;
  }

  var VS_QUAD = [
    'attribute vec2 aPos;',
    'varying vec2 vUv;',
    'void main() {',
    '  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);',
    '  gl_Position = vec4(aPos, 0.0, 1.0);',
    '}'
  ].join('\n');

  // 1. Multi-Plane Optical Scene (Masked Normal Relighting + Organic FBM Ocean + Wool Drape + FG Matte)
  var FS_SCENE = [
    'precision highp float;',
    'varying vec2 vUv;',
    'uniform sampler2D uBase;',
    'uniform sampler2D uNormal;',
    'uniform sampler2D uWaterMask;',
    'uniform sampler2D uFg;',
    'uniform float uTime;',
    'uniform float uZoomBase;',
    'uniform vec2 uPanBase;',
    'uniform float uZoomFg;',
    'uniform vec2 uPanFg;',
    'uniform float uHasNormal;',
    'uniform float uHasWater;',
    'uniform float uHasFg;',
    'uniform vec3 uLightPos;',
    'uniform vec3 uLightColor;',
    'uniform float uLightStrength;',
    'uniform float uWaterStrength;',
    'uniform vec3 uWaterTint;',
    'uniform float uWaterSpeed;',
    'uniform float uWaterChannel;',
    'uniform float uWoolWave;',
    'uniform float uClothMaskOnly;',
    'uniform vec2 uAnchorUv;',
    'uniform float uAlpha;',
    'uniform float uVignette;',
    'vec2 xform(vec2 uv, float z, vec2 pan) { return (uv - 0.5) / max(z, 0.001) + 0.5 + pan; }',
    'float hash21(vec2 p) {',
    '  p = fract(p * vec2(123.34, 456.21));',
    '  p += dot(p, p + 45.32);',
    '  return fract(p.x * p.y);',
    '}',
    'float vnoise(vec2 p) {',
    '  vec2 i = floor(p); vec2 f = fract(p);',
    '  f = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),',
    '             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x), f.y);',
    '}',
    'void main() {',
    '  vec2 uv = xform(vUv, uZoomBase, uPanBase);',
    '  float woolShade = 1.0;',
    '  if (uWoolWave > 0.001) {',
    '    float flex = 1.0;',
    '    if (uClothMaskOnly > 0.5 && uHasWater > 0.5) {',
    '      flex = texture2D(uWaterMask, clamp(uv, vec2(0.001), vec2(0.999))).r;',
    '    } else {',
    '      float distA = length((uv - uAnchorUv) * vec2(1.77, 1.0));',
    '      flex = smoothstep(0.14, 0.54, distA);',
    '    }',
    '    float w1 = sin(uv.x * 7.8 - uTime * 2.15 + uv.y * 2.4);',
    '    float w2 = cos(uv.x * 13.6 - uTime * 2.85 - uv.y * 4.2);',
    '    float ampScale = (uClothMaskOnly > 0.5) ? 0.62 : 1.0;',
    '    uv.y += (w1 * 0.0062 + w2 * 0.0024) * uWoolWave * flex * ampScale;',
    '    uv.x += (w2 * 0.0028) * uWoolWave * flex * ampScale;',
    '    woolShade = 1.0 + (w1 * 0.068 + w2 * 0.028) * uWoolWave * flex;',
    '  }',
    '  vec2 uvc = clamp(uv, vec2(0.001), vec2(0.999));',
    '  float glint = 0.0;',
    '  if (uHasWater > 0.5 && uClothMaskOnly < 0.5) {',
    '    vec4 wmTex = texture2D(uWaterMask, uvc);',
    '    float wm = (uWaterChannel > 0.5) ? wmTex.g : wmTex.r;',
    '    if (wm > 0.01) {',
    '      float t = uTime * uWaterSpeed;',
    '      float depthScale = mix(0.45, 1.35, smoothstep(0.56, 0.96, uvc.y));',
    '      float n1 = vnoise(vec2(uv.x * 16.0 + t * 0.34, uv.y * 58.0 - t * 0.76));',
    '      float n2 = vnoise(vec2(uv.x * 38.0 - t * 0.46, uv.y * 124.0 + t * 1.02));',
    '      vec2 wOff = vec2((n1 - 0.5) * 0.0014 + (n2 - 0.5) * 0.00055, (n2 - 0.5) * 0.00048) * wm * uWaterStrength * depthScale;',
    '      uvc = clamp(uvc + wOff, vec2(0.001), vec2(0.999));',
    '      float ridge = smoothstep(0.68, 0.96, n1 * 0.55 + n2 * 0.45);',
    '      glint = ridge * ridge * wm * uWaterStrength * depthScale * 0.088;',
    '    }',
    '  }',
    '  vec3 col = texture2D(uBase, uvc).rgb * woolShade;',
    '  if (uHasNormal > 0.5 && uLightStrength > 0.001) {',
    '    vec3 N = normalize(texture2D(uNormal, uvc).rgb * 2.0 - 1.0);',
    '    vec3 L = normalize(uLightPos - vec3(vUv, 0.0));',
    '    float ndl = max(dot(N, L), 0.0);',
    '    vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));',
    '    float spec = pow(max(dot(N, H), 0.0), 10.0) * 0.08;',
    '    float distL = length((vUv - uLightPos.xy) * vec2(1.35, 1.0));',
    '    float beam = exp(-distL * distL * 2.2);',
    '    vec3 sheen = uLightColor * (ndl * 0.12 + spec) * beam * uLightStrength;',
    '    col += sheen * (1.0 - col * 0.65);',
    '  }',
    '  col += uWaterTint * glint;',
    '  if (uHasFg > 0.5) {',
    '    vec2 uvFg = xform(vUv, uZoomFg, uPanFg);',
    '    if (uvFg.x >= 0.0 && uvFg.x <= 1.0 && uvFg.y >= 0.0 && uvFg.y <= 1.0) {',
    '      vec4 fg = texture2D(uFg, uvFg);',
    '      col = mix(col, fg.rgb, fg.a);',
    '    }',
    '  }',
    '  if (uVignette > 0.001) {',
    '    float vd = length((vUv - 0.5) * vec2(1.15, 1.0));',
    '    col *= 1.0 - smoothstep(0.45, 0.92, vd) * uVignette;',
    '  }',
    '  gl_FragColor = vec4(col, uAlpha);',
    '}'
  ].join('\n');

  // 2. Layered-Thickness 3D Cylindrical Rag-Paper Reversal (Physical Wall-Mounted Tear-Off Pad!)
  var FS_PAPER = [
    'precision highp float;',
    'varying vec2 vUv;',
    'uniform sampler2D uFront;',
    'uniform sampler2D uBack;',
    'uniform float uPeel;',
    'uniform float uTime;',
    'uniform float uStackDepth;',
    'const float PI = 3.14159265;',
    'void main() {',
    '  vec2 uv = vUv;',
    '  // Keep surrounding dark weathered shipboard oak planks & forged cast-iron clamp bar RIGIDLY BOLTED!',
    '  // Only tear the physical cotton-rag page below the perforation seam (y >= 0.275, x in [0.125..0.865])!',
    '  float inPadX = step(0.122, uv.x) * step(uv.x, 0.870);',
    '  float inPadY = step(0.275, uv.y) * step(uv.y, 0.868);',
    '  float isLeaf = inPadX * inPadY;',
    '  if (isLeaf < 0.5) {',
    '    // Surrounding shipboard oak wall & iron clamp smoothly shift ambient lighting between eras without peeling!',
    '    vec3 wallF = texture2D(uFront, clamp(uv, 0.001, 0.999)).rgb;',
    '    vec3 wallB = texture2D(uBack, clamp(uv, 0.001, 0.999)).rgb;',
    '    float lightMix = smoothstep(0.15, 0.85, uPeel);',
    '    gl_FragColor = vec4(mix(wallF, wallB, lightMix), 1.0);',
    '    return;',
    '  }',
    '  // Normalized coordinates inside the physical cotton-rag calendar sheet [0..1]',
    '  vec2 pUv = vec2((uv.x - 0.122) / 0.748, (uv.y - 0.275) / 0.593);',
    '  vec2 axis = normalize(vec2(-0.76, -0.65));',
    '  float proj = dot(pUv - vec2(1.0, 1.0), axis);',
    '  float rollPos = mix(-0.18, 1.56, uPeel);',
    '  float R = 0.145;',
    '  float d = proj - rollPos;',
    '  float liveLight = 0.99 + 0.014 * sin(uTime * 1.4 - pUv.x * 2.1);',
    '  vec3 backCol = texture2D(uBack, clamp(uv, 0.001, 0.999)).rgb * liveLight;',
    '  float castSh = exp(-max(0.0, -d) * 11.5) * smoothstep(0.0, 0.06, uPeel) * (1.0 - smoothstep(0.88, 1.0, uPeel));',
    '  backCol *= (1.0 - 0.50 * castSh);',
    '  vec3 col = backCol;',
    '  if (d > 0.0) {',
    '    col = texture2D(uFront, clamp(uv, 0.001, 0.999)).rgb * liveLight;',
    '    float bendH = exp(-d * 20.0) * 0.075 * smoothstep(0.0, 0.05, uPeel);',
    '    col += vec3(bendH * 0.96, bendH * 0.92, bendH * 0.84);',
    '  } else if (d > -PI * R) {',
    '    float theta = -d / R;',
    '    float arcDist = sin(theta) * R;',
    '    vec2 sPUv = pUv - axis * (d + arcDist + theta * R * 0.55);',
    '    if (sPUv.x >= -0.02 && sPUv.x <= 1.02 && sPUv.y >= -0.02 && sPUv.y <= 1.02) {',
    '      vec2 sUv = vec2(0.122 + sPUv.x * 0.748, 0.275 + sPUv.y * 0.593);',
    '      vec3 frontBleed = texture2D(uFront, clamp(sUv, 0.001, 0.999)).rgb;',
    '      vec3 rag = mix(vec3(0.90, 0.85, 0.75), frontBleed, 0.14);',
    '      float cyl = 0.62 + 0.44 * sin(theta * 0.86 + 0.28);',
    '      float g = (fract(sin(dot(uv * 320.0, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.024;',
    '      col = rag * cyl + vec3(g);',
    '    }',
    '  }',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');

  // 3. Organic Ink-to-Sea Radial Bloom (Hull-Masked Ocean Swell — 100% Rock-Steady Horizon & Rigid Hull!)
  var FS_BLOOM = [
    'precision highp float;',
    'varying vec2 vUv;',
    'uniform sampler2D uEngraving;',
    'uniform sampler2D uLiveSea;',
    'uniform sampler2D uWaterMask;',
    'uniform float uHasWater;',
    'uniform float uBloom;',
    'uniform float uTime;',
    'float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }',
    'float vnoise(vec2 p) {',
    '  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x), f.y);',
    '}',
    'void main() {',
    '  vec2 uv = vUv;',
    '  // Slow steady optical camera settle — ZERO vertical horizon bobbing, ZERO rubber-warped wooden hull!',
    '  float z = mix(1.000, 1.030, uBloom);',
    '  vec2 uvc = clamp((uv - 0.5) / z + 0.5, 0.001, 0.999);',
    '  float wm = (uHasWater > 0.5) ? texture2D(uWaterMask, uvc).r : 0.0;',
    '  float depthScale = mix(0.40, 1.35, smoothstep(0.66, 0.98, uvc.y));',
    '  vec2 seaUv = uvc;',
    '  float glint = 0.0;',
    '  if (wm > 0.01 && uBloom > 0.05) {',
    '    float n1 = vnoise(vec2(uvc.x * 14.0 + uTime * 0.28, uvc.y * 54.0 - uTime * 0.62));',
    '    float n2 = vnoise(vec2(uvc.x * 34.0 - uTime * 0.36, uvc.y * 116.0 + uTime * 0.88));',
    '    vec2 wOff = vec2((n1 - 0.5) * 0.0014 + (n2 - 0.5) * 0.0005, (n2 - 0.5) * 0.00042) * wm * uBloom * depthScale;',
    '    seaUv = clamp(uvc + wOff, 0.001, 0.999);',
    '    float ridge = smoothstep(0.70, 0.96, n1 * 0.55 + n2 * 0.45);',
    '    glint = ridge * ridge * wm * uBloom * depthScale * 0.075;',
    '  }',
    '  vec3 cEng = texture2D(uEngraving, uvc).rgb;',
    '  vec3 cSea = texture2D(uLiveSea, seaUv).rgb + vec3(0.86, 0.94, 0.98) * glint;',
    '  float n = sin(uv.x * 18.0 + uv.y * 11.0) * 0.04 + cos(uv.x * 33.0 - uv.y * 27.0) * 0.025;',
    '  float dist = length((uv - vec2(0.62, 0.52)) * vec2(1.35, 1.0)) + n;',
    '  float front = mix(-0.15, 1.45, uBloom);',
    '  float m = smoothstep(front + 0.24, front - 0.16, dist);',
    '  gl_FragColor = vec4(mix(cEng, cSea, m), 1.0);',
    '}'
  ].join('\n');

  // 4. Physical Wind-Curtain Cloth Sweep (1904 Draped Wool Flag sweeps physically rightward unveiling Bridge-Wing Steel!)
  var FS_CLOTH_SWEEP = [
    'precision highp float;',
    'varying vec2 vUv;',
    'uniform sampler2D uCloth;',
    'uniform float uSweep;', // 0.0 = full wool frame, 1.0 = completely swept clear off right edge
    'uniform float uTime;',
    'uniform vec2 uAnchorUv;',
    'void main() {',
    '  vec2 uv = vUv;',
    '  float waveEdge = sin(uv.y * 5.8 - uTime * 3.4) * 0.042 + cos(uv.y * 11.4 + uTime * 2.1) * 0.018;',
    '  float edgeX = mix(-0.18, 1.24, uSweep) + waveEdge * sin(uSweep * 3.14159);',
    '  // Cast soft shadow onto underlying bridge-wing bulkhead right behind trailing wool hem!',
    '  if (uv.x < edgeX) {',
    '    float sh = exp(-(edgeX - uv.x) * 16.0) * 0.58 * (1.0 - smoothstep(0.88, 1.0, uSweep));',
    '    gl_FragColor = vec4(0.01, 0.03, 0.06, sh);',
    '    return;',
    '  }',
    '  // Pull wool texture physically rightward with billow compression & soft matte fold shading',
    '  float zW = 1.048;',
    '  vec2 panW = (uAnchorUv - 0.5) * (1.0 - 1.0 / zW);',
    '  vec2 cUv = (uv - 0.5) / zW + 0.5 + panW;',
    '  cUv.x -= max(0.0, edgeX) * 0.82;',
    '  float billow = sin(uv.x * 11.0 - uTime * 3.8 + uv.y * 3.5);',
    '  cUv.y += billow * 0.010 * smoothstep(0.0, 0.25, uSweep);',
    '  vec3 col = texture2D(uCloth, clamp(cUv, 0.001, 0.999)).rgb;',
    '  float foldSh = 1.0 + billow * 0.11 * (0.4 + 0.6 * uSweep);',
    '  // Natural dark wool stitched-selvedge edge shadow (ZERO bright white mask halo!)',
    '  float hem = exp(-(uv.x - edgeX) * 34.0) * 0.24 * sin(uSweep * 3.14159);',
    '  col = col * (foldSh - hem);',
    '  float alpha = smoothstep(edgeX - 0.004, edgeX + 0.018, uv.x);',
    '  gl_FragColor = vec4(col, alpha);',
    '}'
  ].join('\n');

  // 5. Shared-Horizon Meridian Transformation (1883 Engraved Sea -> Modern Global Dawn Ocean Horizon)
  var FS_HORIZON = [
    'precision highp float;',
    'varying vec2 vUv;',
    'uniform sampler2D uOld;',
    'uniform sampler2D uNew;',
    'uniform sampler2D uWaterMask;',
    'uniform float uSweep;',
    'uniform float uTime;',
    'float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }',
    'float vnoise(vec2 p) {',
    '  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x), f.y);',
    '}',
    'void main() {',
    '  vec2 uv = vUv;',
    '  float z = mix(1.055, 1.005, uSweep);',
    '  vec2 uvc = clamp((uv - 0.5) / z + 0.5, 0.001, 0.999);',
    '  float wm = texture2D(uWaterMask, uvc).r;',
    '  vec2 uvNew = uvc;',
    '  float glint = 0.0;',
    '  if (wm > 0.01) {',
    '    float n1 = vnoise(vec2(uvc.x * 16.0 + uTime * 0.30, uvc.y * 56.0 - uTime * 0.70));',
    '    float n2 = vnoise(vec2(uvc.x * 36.0 - uTime * 0.42, uvc.y * 120.0 + uTime * 0.95));',
    '    uvNew = clamp(uvc + vec2((n1 - 0.5) * 0.0011, (n2 - 0.5) * 0.0004) * wm, vec2(0.001), vec2(0.999));',
    '    float r = smoothstep(0.70, 0.96, n1 * 0.55 + n2 * 0.45);',
    '    glint = r * r * wm * 0.085;',
    '  }',
    '  vec3 cOld = texture2D(uOld, uvc).rgb;',
    '  vec3 cNew = texture2D(uNew, uvNew).rgb + vec3(1.0, 0.89, 0.70) * glint;',
    '  // Organic sweeping meridian sea-mist frontier moving left -> right',
    '  float wave = sin(uv.y * 8.5 - uTime * 1.4) * 0.035 + cos(uv.y * 17.0 + uTime * 0.9) * 0.016;',
    '  float front = mix(-0.24, 1.24, uSweep);',
    '  float m = smoothstep(front + 0.16, front - 0.14, uv.x + wave);',
    '  float seamGlow = exp(-pow((uv.x + wave - front) / 0.085, 2.0)) * sin(uSweep * 3.14159) * 0.24;',
    '  vec3 col = mix(cOld, cNew, m) + vec3(0.96, 0.86, 0.70) * seamGlow;',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');

  // 6. Dedicated Multi-Depth North Sea Storm Shader (WP4 Valkyrien: R=Rigid Ship, G=Layered Swell Ocean, B=Clouds + Restrained Sheet Flash)
  var FS_STORM = [
    'precision highp float;',
    'varying vec2 vUv;',
    'uniform sampler2D uBase;',
    'uniform sampler2D uMask;',
    'uniform float uTime;',
    'uniform float uZoom;',
    'uniform float uIntensity;',
    'uniform float uFlash;',
    'uniform float uShipHeave;',
    'uniform float uShipPitch;',
    'float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }',
    'float vnoise(vec2 p) {',
    '  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x), f.y);',
    '}',
    'void main() {',
    '  vec2 uv = clamp((vUv - 0.5) / max(uZoom, 0.001) + 0.5, vec2(0.001), vec2(0.999));',
    '  vec3 m = texture2D(uMask, uv).rgb;',
    '  float shipM = smoothstep(0.18, 0.72, m.r);',
    '  // Strictly zero ocean displacement on wooden ship hull/rigging and strictly zero displacement at horizon (y <= 0.56)!',
    '  float waterM = m.g * (1.0 - smoothstep(0.08, 0.42, m.r));',
    '  float cloudM = m.b * (1.0 - shipM);',
    '  float t = uTime;',
    '  vec2 sampUv = uv;',
    '  float foamCrest = 0.0;',
    '  if (shipM > 0.02) {',
    '    // Restrained rigid-body low-frequency ship heave & pitch strictly around waterline center of buoyancy (0.365, 0.650)',
    '    vec2 piv = vec2(0.365, 0.650);',
    '    vec2 d = (uv - piv) * vec2(1.7778, 1.0);',
    '    float ang = uShipPitch * shipM;',
    '    float ca = cos(ang), sa = sin(ang);',
    '    vec2 rotD = vec2(d.x * ca - d.y * sa, d.x * sa + d.y * ca);',
    '    sampUv = clamp(piv + rotD / vec2(1.7778, 1.0) + vec2(0.0, uShipHeave * shipM), vec2(0.001), vec2(0.999));',
    '  } else if (waterM > 0.01) {',
    '    // 3-octave anisotropic directional North Sea wave trains traveling right-to-left with the gale wind!',
    '    float depthScale = smoothstep(0.565, 0.96, uv.y);',
    '    float spd = 0.68 + 0.42 * uIntensity;',
    '    float swell = sin(uv.x * 9.5 + t * 1.45 * spd - uv.y * 14.0) * 0.5 + 0.5;',
    '    float n1 = vnoise(vec2(uv.x * 13.0 + t * 0.55 * spd, uv.y * 44.0 - t * 0.32 * spd));',
    '    float n2 = vnoise(vec2(uv.x * 32.0 + t * 0.85 * spd, uv.y * 105.0 + t * 0.48 * spd));',
    '    float amp = (0.55 + 0.85 * uIntensity) * depthScale * waterM;',
    '    vec2 wOff = vec2((n1 - 0.5) * 0.0038 + (n2 - 0.5) * 0.0014, (swell - 0.5) * 0.0022 + (n2 - 0.5) * 0.0009) * amp;',
    '    sampUv = clamp(uv + wOff, vec2(0.001), vec2(0.999));',
    '    float ridge = smoothstep(0.64, 0.94, n1 * 0.45 + n2 * 0.35 + swell * 0.20);',
    '    foamCrest = ridge * ridge * amp * (0.14 + 0.16 * uFlash);',
    '  }',
    '  vec3 col = texture2D(uBase, sampUv).rgb;',
    '  // Brooding storm atmosphere contrast escalation during Act II-III (preserves full documentary readability!)',
    '  float darken = mix(0.96, 0.86, uIntensity * 0.75) + 0.04 * (1.0 - cloudM);',
    '  col *= darken;',
    '  // ONE restrained Act III distant intra-cloud sheet lightning illumination strictly inside the northern storm cloud bank!',
    '  if (uFlash > 0.002) {',
    '    float boltSpot = exp(-pow(length((uv - vec2(0.54, 0.22)) * vec2(1.35, 1.95)), 2.0) * 2.2);',
    '    float cloudGlow = cloudM * boltSpot * uFlash;',
    '    col += vec3(0.46, 0.58, 0.72) * cloudGlow * 0.75;',
    '    // Subtle rim silhouette silver catchlight on sails & breaking ocean crests synced to cloud illumination',
    '    col += vec3(0.32, 0.44, 0.54) * shipM * uFlash * 0.14;',
    '    col += vec3(0.42, 0.54, 0.66) * waterM * smoothstep(0.58, 0.92, uv.y) * uFlash * 0.12;',
    '  }',
    '  col += vec3(0.76, 0.88, 0.96) * foamCrest;',
    '  float vd = length((vUv - 0.5) * vec2(1.12, 1.0));',
    '  col *= 1.0 - smoothstep(0.46, 0.95, vd) * (0.16 + 0.08 * uIntensity);',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');

  // 7. Horizon-Locked Temporal Harbour Era Shader (Beat 22: Live water on EVERY era + motivated depth-aware structural/occlusion reveals!)
  var FS_HARBOUR_ERA = [
    'precision highp float;',
    'varying vec2 vUv;',
    'uniform sampler2D uEraA;',
    'uniform sampler2D uEraB;',
    'uniform sampler2D uWaterMask;',
    'uniform float uMix;',
    'uniform float uMode;', // 0 = steam/structural vertical-horizon sweep, 1 = sharp right-to-left crane occlusion wipe, 2 = perspective golden-dawn radial expand
    'uniform float uTime;',
    'uniform float uZoom;',
    'uniform vec2 uPan;',
    'uniform vec3 uWaterTint;',
    'float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }',
    'float vnoise(vec2 p) {',
    '  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x), f.y);',
    '}',
    'void main() {',
    '  vec2 uvc = clamp((vUv - 0.5) / max(uZoom, 0.001) + 0.5 + uPan, vec2(0.001), vec2(0.999));',
    '  float wm = texture2D(uWaterMask, uvc).r;',
    '  // Extend live shimmering harbour water across left open basin (x < 0.42, y > 0.44) so ALL 4 eras have living water!',
    '  float basin = smoothstep(0.435, 0.465, uvc.y) * (1.0 - smoothstep(0.28, 0.52, uvc.x - (uvc.y - 0.44) * 0.42));',
    '  wm = max(wm, basin * 0.85);',
    '  vec2 seaUv = uvc;',
    '  float glint = 0.0;',
    '  if (wm > 0.01) {',
    '    float dScale = mix(0.45, 1.25, smoothstep(0.44, 0.96, uvc.y));',
    '    float n1 = vnoise(vec2(uvc.x * 18.0 + uTime * 0.28, uvc.y * 60.0 - uTime * 0.58));',
    '    float n2 = vnoise(vec2(uvc.x * 42.0 - uTime * 0.36, uvc.y * 128.0 + uTime * 0.82));',
    '    seaUv = clamp(uvc + vec2((n1 - 0.5) * 0.0012, (n2 - 0.5) * 0.00045) * wm * dScale, vec2(0.001), vec2(0.999));',
    '    float r = smoothstep(0.69, 0.95, n1 * 0.55 + n2 * 0.45);',
    '    glint = r * r * wm * dScale * 0.082;',
    '  }',
    '  vec3 colA = texture2D(uEraA, seaUv).rgb;',
    '  vec3 colB = texture2D(uEraB, seaUv).rgb;',
    '  float m = uMix;',
    '  vec3 seamAdd = vec3(0.0);',
    '  if (uMode < 0.5) {',
    '    // Mode 0 (Era I -> Era II): Organic industrial waterfront sweep rising along the quay line with warm coal-steam front!',
    '    float turb = sin(uvc.y * 12.0 - uTime * 1.8) * 0.035 + cos(uvc.x * 9.0 + uTime * 1.1) * 0.025;',
    '    float front = mix(-0.18, 1.18, uMix);',
    '    float axis = (1.0 - uvc.x) * 0.65 + (1.0 - uvc.y) * 0.35 + turb;',
    '    m = smoothstep(front + 0.11, front - 0.09, axis);',
    '    float band = exp(-pow((axis - front) / 0.075, 2.0)) * sin(uMix * 3.14159);',
    '    seamAdd = vec3(0.76, 0.80, 0.84) * band * 0.22;',
    '  } else if (uMode < 1.5) {',
    '    // Mode 1 (Era II -> Era III): Photographic sunlit harbour coastal-mist & golden-dawn waterfront sweep moving right -> left (ZERO dark CG bar!)',
    '    float turb = sin(uvc.y * 10.5 + uTime * 1.4) * 0.026 + cos(uvc.x * 8.0 - uTime * 1.1) * 0.018;',
    '    float edge = mix(1.18, -0.18, uMix) + (vUv.y - 0.5) * 0.08 + turb;',
    '    m = smoothstep(edge - 0.11, edge + 0.11, vUv.x);',
    '    float band = exp(-pow((vUv.x - edge) / 0.085, 2.0)) * sin(uMix * 3.14159);',
    '    seamAdd = vec3(0.94, 0.88, 0.78) * band * 0.24;',
    '  } else {',
    '    // Mode 2 (Era III -> Era IV): Perspective scale & golden-dawn floodlight expansion from quay apron outward!',
    '    float wave = sin(uvc.y * 9.0 - uTime * 1.2) * 0.028;',
    '    float dist = length((uvc - vec2(0.56, 0.54)) * vec2(1.15, 0.95)) + wave;',
    '    float front = mix(-0.14, 1.18, uMix);',
    '    m = smoothstep(front + 0.14, front - 0.10, dist);',
    '    float glow = exp(-pow((dist - front) / 0.09, 2.0)) * sin(uMix * 3.14159);',
    '    seamAdd = vec3(1.0, 0.86, 0.62) * glow * 0.22;',
    '  }',
    '  vec3 col = mix(colA, colB, clamp(m, 0.0, 1.0)) + seamAdd + uWaterTint * glint;',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');

  // 8. WP1 + WP2 Unified 3D-Projective PBR Opening Shader (ONE Physical Container Wall: Beat 01 Macro -> Beat 02 Wide Terminal)
  //    - Exact 3x3 projective homographies lock container panel & terminal surround 0.000px across all 4 corners & all 7 star points!
  //    - 6-step physical height-field self-shadowing casts REAL directional raking-sun shadows inside corrugated steel channels!
  //    - Controlled satin industrial enamel PBR (GGX microfacet specular + subtle ambient occlusion — zero plastic, zero glowing star!)
  var FS_OPENING_3D = [
    'precision highp float;',
    'varying vec2 vUv;',
    'uniform sampler2D uPanel;',
    'uniform sampler2D uPbr;',
    'uniform sampler2D uTerm;',
    'uniform mat3 uInvH;',       // Screen UV -> Flat Container Panel UV (0..1, 0..1)
    'uniform mat3 uTermInvH;',   // Screen UV -> Terminal Surround Photo UV (0..1, 0..1)
    'uniform float uMacroWrap;', // 1.0 in Beat 01 (clean steel rib extension for u<0), 0.0 in Beat 02 (real corner post & terminal emerge!)
    'uniform vec3 uSunDir;',     // Unit vector TOWARD directional Nordic morning sun (x<0 left, y<0 up, z>0 out)
    'uniform vec3 uSunColor;',
    'uniform float uSunPower;',
    'uniform float uAmbient;',
    'uniform float uSpecStrength;',
    'uniform float uShadowDepth;',
    'uniform float uExposure;',
    'uniform float uPanelBlend;', // 1.0 = dynamic PBR relit panel; blends smoothly to 0.0 once settled in wide sunlit terminal
    'uniform float uVignette;',
    'void main() {',
    '  vec3 pHom = uInvH * vec3(vUv, 1.0);',
    '  vec2 pUv = pHom.xy / max(pHom.z, 0.0001);',
    '  vec3 tHom = uTermInvH * vec3(vUv, 1.0);',
    '  vec2 tUv = tHom.xy / max(tHom.z, 0.0001);',
    '  // Check if pixel lies inside the physical 3D container panel [0..1] x [0..1]',
    '  float inX = smoothstep(-0.0025, 0.0025, pUv.x) * (1.0 - smoothstep(0.9975, 1.0025, pUv.x));',
    '  float inY = smoothstep(-0.0035, 0.0035, pUv.y) * (1.0 - smoothstep(0.9965, 1.0035, pUv.y));',
    '  float insidePanel = inX * inY;',
    '  // During Beat 01 macro (uMacroWrap > 0.5), extend clean blue steel ribs seamlessly left of u=0 (period = 1/26)',
    '  vec2 sampUv = pUv;',
    '  float usePanel = insidePanel;',
    '  if (uMacroWrap > 0.01 && pUv.x < 0.0) {',
    '    float ribP = 1.0 / 26.0;',
    '    // Sample clean unpainted blue ribs from x in [0.00..0.0385] (strictly left of star tip at 0.045!)',
    '    sampUv.x = mod(pUv.x, ribP);',
    '    sampUv.y = clamp(pUv.y, 0.002, 0.998);',
    '    usePanel = mix(insidePanel, 1.0, uMacroWrap);',
    '  }',
    '  vec3 termCol = (usePanel * uPanelBlend < 0.998) ? texture2D(uTerm, clamp(tUv, vec2(0.001), vec2(0.999))).rgb : vec3(0.0);',
    '  vec3 col = termCol;',
    '  if (usePanel > 0.002 && uPanelBlend > 0.002) {',
    '    vec2 cUv = clamp(sampUv, vec2(0.001), vec2(0.999));',
    '    vec3 alb = texture2D(uPanel, cUv).rgb;',
    '    vec3 pbr = texture2D(uPbr, cUv).rgb;',
    '    float nx = pbr.r * 2.0 - 1.0;',
    '    float ny = pbr.g * 2.0 - 1.0;',
    '    float nz = sqrt(max(0.08, 1.0 - nx * nx - ny * ny));',
    '    vec3 N = normalize(vec3(nx, ny, nz));',
    '    float h0 = pbr.b;',
    '    vec3 L = normalize(uSunDir);',
    '    // Physical 4-step height-field self-shadowing across corrugated steel channels (exact trapezoidal coverage, 33% lighter GPU cost!)',
    '    float xyLen = max(0.20, length(L.xy));',
    '    vec2 stepUv = (L.xy / xyLen) * vec2(0.0050, 0.0100);',
    '    float slopeStep = (L.z / xyLen) * 0.34;',
    '    float occ = 0.0;',
    '    for (int k = 1; k <= 4; k++) {',
    '      float fk = float(k);',
    '      vec2 suv = clamp(cUv + stepUv * fk, vec2(0.001), vec2(0.999));',
    '      float hk = texture2D(uPbr, suv).b;',
    '      float diff = hk - (h0 + slopeStep * fk);',
    '      occ = max(occ, smoothstep(0.015, 0.14, diff) * (1.0 - fk * 0.11));',
    '    }',
    '    float selfShadow = 1.0 - occ * uShadowDepth;',
    '    // Subtle cavity AO in deep recessed steel channels (grounding physical rib depth even in shadow)',
    '    float ao = mix(0.76, 1.02, h0);',
    '    float ndl = max(0.0, dot(N, L));',
    '    // Cool Nordic overcast sky hemisphere ambient + warm-neutral directional morning sun',
    '    vec3 skyAmb = vec3(0.68, 0.84, 0.98) * uAmbient * ao;',
    '    vec3 directDiff = uSunColor * ndl * uSunPower * selfShadow;',
    '    // Controlled GGX-like satin industrial enamel specular (rougher on matte white star paint vs cerulean steel!)',
    '    vec3 V = normalize(vec3((0.5 - vUv.x) * 0.45, (0.5 - vUv.y) * 0.26, 1.0));',
    '    vec3 H = normalize(L + V);',
    '    float ndh = max(0.0, dot(N, H));',
    '    float isWhitePaint = smoothstep(0.68, 0.84, alb.r) * (1.0 - smoothstep(0.06, 0.18, alb.b - alb.r));',
    '    float shininess = mix(24.0, 14.0, isWhitePaint);',
    '    float specMask = mix(1.0, 0.42, isWhitePaint);',
    '    float spec = pow(ndh, shininess) * uSpecStrength * specMask * selfShadow * smoothstep(0.02, 0.25, ndl);',
    '    vec3 pbrCol = alb * (skyAmb + directDiff) + uSunColor * spec;',
    '    // Gentle filmic tone curve preserving crisp white enamel detail without clipping or haloing',
    '    pbrCol *= uExposure;',
    '    pbrCol = pbrCol / (vec3(1.0) + max(vec3(0.0), pbrCol - vec3(0.86)) * 0.55);',
    '    col = mix(termCol, pbrCol, usePanel * uPanelBlend);',
    '  }',
    '  float vd = length((vUv - 0.5) * vec2(1.14, 1.0));',
    '  col *= 1.0 - smoothstep(0.45, 0.96, vd) * uVignette;',
    '  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);',
    '}'
  ].join('\n');

  // 9. WP3 Multi-Plane Depth-Stratified North Sea Background Shader (Beat 04: Empty Storm Sea + Horizon-Locked Multi-Octave Swells + Act I-IV Atmosphere)
  var FS_STORM_V4 = [
    'precision highp float;',
    'varying vec2 vUv;',
    'uniform sampler2D uBase;',
    'uniform float uTime;',
    'uniform float uZoom;',
    'uniform vec2 uPan;',
    'uniform float uStormDark;',  // 0.0 = Act I clearer gathering sea, 1.0 = Act III peak brooding storm, 0.45 = Act IV quiet slate dusk
    'uniform float uWaveSpeed;',
    'uniform float uFlash;',      // ONE restrained Act III intra-cloud flash strictly inside upper storm cloud bank!
    'float hash21(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }',
    'float vnoise(vec2 p) {',
    '  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);',
    '  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x), mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x), f.y);',
    '}',
    'void main() {',
    '  vec2 uv = clamp((vUv - 0.5) / max(uZoom, 0.001) + 0.5 + uPan, vec2(0.001), vec2(0.999));',
    '  // Horizon strictly locked at uv.y = 0.580 (zero horizon bobbing, zero vertical gelatin stretching!)',
    '  float seaM = smoothstep(0.578, 0.608, uv.y);',
    '  float skyM = 1.0 - seaM;',
    '  vec2 sampUv = uv;',
    '  float foamCrest = 0.0;',
    '  if (seaM > 0.005) {',
    '    // Perspective depth factor: distant swells move slow (0.35x), near swells move faster & fuller (1.35x)',
    '    float d = clamp((uv.y - 0.58) / 0.42, 0.0, 1.0);',
    '    float dScale = mix(0.28, 1.38, d * d);',
    '    float spd = uWaveSpeed * mix(0.45, 1.25, d);',
    '    float t = uTime;',
    '    float swell1 = sin(uv.x * 8.5 + t * 1.15 * spd - uv.y * 16.0);',
    '    float swell2 = sin(uv.x * 15.2 + t * 1.65 * spd + uv.y * 9.0) * 0.5;',
    '    float n1 = vnoise(vec2(uv.x * 12.0 + t * 0.48 * spd, uv.y * 38.0 - t * 0.22 * spd));',
    '    float n2 = vnoise(vec2(uv.x * 30.0 + t * 0.82 * spd, uv.y * 92.0 + t * 0.35 * spd));',
    '    vec2 wOff = vec2((n1 - 0.5) * 0.0046 + (n2 - 0.5) * 0.0018, (swell1 * 0.5 + swell2 * 0.3) * 0.0020 + (n2 - 0.5) * 0.0009) * seaM * dScale;',
    '    sampUv = clamp(uv + wOff, vec2(0.001, 0.582), vec2(0.999, 0.999));',
    '    float ridge = smoothstep(0.66, 0.94, n1 * 0.45 + n2 * 0.35 + (swell1 * 0.5 + 0.5) * 0.20);',
    '    foamCrest = ridge * ridge * seaM * dScale * (0.11 + 0.16 * uFlash);',
    '  }',
    '  vec3 col = texture2D(uBase, sampUv).rgb;',
    '  // Dynamic Act I -> II -> III -> IV atmospheric progression (clearer steel-slate in Act I -> heavy dark storm in Act III -> somber dusk in Act IV)',
    '  float skyGrade = mix(1.10, 0.78, uStormDark);',
    '  float seaGrade = mix(1.06, 0.84, uStormDark);',
    '  col *= mix(seaGrade, skyGrade, skyM);',
    '  // Subtle cold silver-slate northern intra-cloud sheet lightning strictly inside upper-mid storm cloud bank (NEVER an orb on ship!)',
    '  if (uFlash > 0.002) {',
    '    float cloudPocket = exp(-pow(length((uv - vec2(0.56, 0.22)) * vec2(1.25, 2.05)), 2.0) * 1.9);',
    '    float cloudLuma = smoothstep(0.18, 0.52, dot(col, vec3(0.3, 0.55, 0.15)));',
    '    col += vec3(0.42, 0.54, 0.68) * skyM * cloudPocket * (0.45 + 0.55 * cloudLuma) * uFlash * 0.78;',
    '    col += vec3(0.30, 0.42, 0.52) * seaM * smoothstep(0.58, 0.95, uv.y) * uFlash * 0.16;',
    '  }',
    '  col += vec3(0.72, 0.84, 0.92) * foamCrest;',
    '  float vd = length((vUv - 0.5) * vec2(1.10, 1.0));',
    '  col *= 1.0 - smoothstep(0.46, 0.96, vd) * (0.14 + 0.10 * uStormDark);',
    '  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);',
    '}'
  ].join('\n');

  // 10. Ultra-fast GPU Alpha-Blended Multi-Plane Layer Quad (Beat 04 Valkyrien Hull, Mid-Swell & Rogue Wave on WebGL2 -> 60fps!)
  var VS_LAYER_QUAD = [
    'attribute vec2 aPos;',
    'uniform vec4 uRect;',   // x, y, w, h in 1600x900 stage coords (top-left origin)
    'uniform vec2 uPivot;',  // rotation pivot in 1600x900 stage coords
    'uniform vec2 uRotCS;',  // (cos(theta), sin(theta))
    'varying vec2 vUv;',
    'void main() {',
    '  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);',
    '  vec2 p = uRect.xy + vUv * uRect.zw - uPivot;',
    '  vec2 r = vec2(p.x * uRotCS.x - p.y * uRotCS.y, p.x * uRotCS.y + p.y * uRotCS.x) + uPivot;',
    '  gl_Position = vec4((r.x / 1600.0) * 2.0 - 1.0, 1.0 - (r.y / 900.0) * 2.0, 0.0, 1.0);',
    '}'
  ].join('\n');

  var FS_LAYER_QUAD = [
    'precision mediump float;',
    'varying vec2 vUv;',
    'uniform sampler2D uTex;',
    'uniform float uAlpha;',
    'uniform vec3 uTint;',
    'void main() {',
    '  vec4 c = texture2D(uTex, vUv);',
    '  gl_FragColor = vec4(c.rgb * uTint, c.a * uAlpha);',
    '}'
  ].join('\n');

  function CIFMultiplaneGL(canvas) {
    this.canvas = canvas;
    this.disposed = false;
    this.contextLost = false;
    this._textures = [];
    this._programs = [];
    syncCanvasBacking(canvas, null);
    // antialias:false saves 4x MSAA fullscreen resolve bandwidth on Intel UHD D3D11 (all shaders draw linear-filtered textures!)
    this.gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: true, powerPreference: 'default' })
           || canvas.getContext('webgl',  { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: true, powerPreference: 'default' });
    var gl = this.gl;
    var self = this;
    this._onContextLost = function (e) {
      if (e && typeof e.preventDefault === 'function') e.preventDefault();
      self.contextLost = true;
    };
    this._onContextRestored = function () {
      self.contextLost = false;
    };
    if (canvas && canvas.addEventListener) {
      canvas.addEventListener('webglcontextlost', this._onContextLost, false);
      canvas.addEventListener('webglcontextrestored', this._onContextRestored, false);
    }
    this.isWebGL2 = (typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext);
    this.anisoExt = gl ? (gl.getExtension('EXT_texture_filter_anisotropic') || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic')) : null;
    this.maxAniso = this.anisoExt ? Math.min(8, gl.getParameter(this.anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 4) : 1;
    if (!gl) { this.contextLost = true; return; }
    this.progScene = this._makeProg(VS_QUAD, FS_SCENE);
    this.progPaper = this._makeProg(VS_QUAD, FS_PAPER);
    this.progBloom = this._makeProg(VS_QUAD, FS_BLOOM);
    this.progCloth = this._makeProg(VS_QUAD, FS_CLOTH_SWEEP);
    this.progHoriz = this._makeProg(VS_QUAD, FS_HORIZON);
    this.progStorm = this._makeProg(VS_QUAD, FS_STORM);
    this.progHarbour = this._makeProg(VS_QUAD, FS_HARBOUR_ERA);
    this.progOpening3D = this._makeProg(VS_QUAD, FS_OPENING_3D);
    this.progStormV4 = this._makeProg(VS_QUAD, FS_STORM_V4);
    this.progLayerQuad = this._makeProg(VS_LAYER_QUAD, FS_LAYER_QUAD);
    this._uCache = new WeakMap();
    this.quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    this.dummy = this.createTexture(null);
  }

  CIFMultiplaneGL.prototype.isContextLost = function () {
    return Boolean(this.disposed || this.contextLost || !this.gl || (typeof this.gl.isContextLost === 'function' && this.gl.isContextLost()));
  };

  CIFMultiplaneGL.prototype._compile = function (type, src) {
    var gl = this.gl, sh = gl.createShader(type);
    gl.shaderSource(sh, src); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) console.error('CIFMultiplaneGL shader:', gl.getShaderInfoLog(sh));
    return sh;
  };
  CIFMultiplaneGL.prototype._makeProg = function (vs, fs) {
    var gl = this.gl, pr = gl.createProgram();
    var shV = this._compile(gl.VERTEX_SHADER, vs);
    var shF = this._compile(gl.FRAGMENT_SHADER, fs);
    gl.attachShader(pr, shV);
    gl.attachShader(pr, shF);
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) console.error('CIFMultiplaneGL link:', gl.getProgramInfoLog(pr));
    try { gl.deleteShader(shV); gl.deleteShader(shF); } catch (_) {}
    if (this._programs) this._programs.push(pr);
    return pr;
  };
  CIFMultiplaneGL.prototype._bindQuad = function (pr) {
    var gl = this.gl;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quad);
    var loc = gl.getAttribLocation(pr, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  };
  CIFMultiplaneGL.prototype.createTexture = function (src) {
    if (this.isContextLost()) return null;
    var gl = this.gl, t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (src) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      if (this.isWebGL2) {
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      } else {
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      }
      if (this.anisoExt && this.maxAniso > 1) {
        gl.texParameterf(gl.TEXTURE_2D, this.anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, this.maxAniso);
      }
    } else {
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 0]));
    }
    if (t && this._textures) this._textures.push(t);
    return t;
  };
  CIFMultiplaneGL.prototype.clear = function (r, g, b) {
    if (this.isContextLost()) return;
    syncCanvasBacking(this.canvas, null);
    var gl = this.gl;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(r || 0.02, g || 0.05, b || 0.09, 1.0);
    gl.clear(gl.COLOR_BUFFER_BIT);
  };
  CIFMultiplaneGL.prototype._bindTex = function (pr, unit, tex, name) {
    var gl = this.gl;
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex || this.dummy);
    gl.uniform1i(gl.getUniformLocation(pr, name), unit);
  };
  CIFMultiplaneGL.prototype.drawScene = function (o) {
    var gl = this.gl, pr = this.progScene;
    this._bindQuad(pr);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    this._bindTex(pr, 0, o.base, 'uBase');
    this._bindTex(pr, 1, o.normal, 'uNormal');
    this._bindTex(pr, 2, o.waterMask, 'uWaterMask');
    this._bindTex(pr, 3, o.fg, 'uFg');
    gl.uniform1f(gl.getUniformLocation(pr, 'uTime'), o.time || 0);
    gl.uniform1f(gl.getUniformLocation(pr, 'uZoomBase'), o.zoomBase || 1.0);
    gl.uniform2f(gl.getUniformLocation(pr, 'uPanBase'), (o.panBase && o.panBase[0]) || 0, (o.panBase && o.panBase[1]) || 0);
    gl.uniform1f(gl.getUniformLocation(pr, 'uZoomFg'), o.zoomFg || 1.0);
    gl.uniform2f(gl.getUniformLocation(pr, 'uPanFg'), (o.panFg && o.panFg[0]) || 0, (o.panFg && o.panFg[1]) || 0);
    gl.uniform1f(gl.getUniformLocation(pr, 'uHasNormal'), o.normal ? 1.0 : 0.0);
    gl.uniform1f(gl.getUniformLocation(pr, 'uHasWater'), o.waterMask ? 1.0 : 0.0);
    gl.uniform1f(gl.getUniformLocation(pr, 'uHasFg'), o.fg ? 1.0 : 0.0);
    var lp = o.lightPos || [0.4, 0.35, 0.45];
    gl.uniform3f(gl.getUniformLocation(pr, 'uLightPos'), lp[0], lp[1], lp[2]);
    var lc = o.lightColor || [1.0, 0.96, 0.88];
    gl.uniform3f(gl.getUniformLocation(pr, 'uLightColor'), lc[0], lc[1], lc[2]);
    gl.uniform1f(gl.getUniformLocation(pr, 'uLightStrength'), o.lightStrength || 0.0);
    gl.uniform1f(gl.getUniformLocation(pr, 'uWaterStrength'), o.waterStrength || 0.0);
    var wt = o.waterTint || [0.92, 0.97, 1.0];
    gl.uniform3f(gl.getUniformLocation(pr, 'uWaterTint'), wt[0], wt[1], wt[2]);
    gl.uniform1f(gl.getUniformLocation(pr, 'uWaterSpeed'), o.waterSpeed || 1.0);
    gl.uniform1f(gl.getUniformLocation(pr, 'uWaterChannel'), o.waterChannel ? 1.0 : 0.0);
    gl.uniform1f(gl.getUniformLocation(pr, 'uWoolWave'), o.woolWave || 0.0);
    gl.uniform1f(gl.getUniformLocation(pr, 'uClothMaskOnly'), o.clothMaskOnly ? 1.0 : 0.0);
    var anc = o.anchorUv || [0.237, 0.5];
    gl.uniform2f(gl.getUniformLocation(pr, 'uAnchorUv'), anc[0], anc[1]);
    gl.uniform1f(gl.getUniformLocation(pr, 'uAlpha'), o.alpha === undefined ? 1.0 : o.alpha);
    gl.uniform1f(gl.getUniformLocation(pr, 'uVignette'), o.vignette || 0.0);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  };
  CIFMultiplaneGL.prototype.drawPaperChronicle = function (frontTex, backTex, peelAmt, timeSec, stackDepth) {
    var gl = this.gl, pr = this.progPaper;
    this._bindQuad(pr);
    gl.disable(gl.BLEND);
    this._bindTex(pr, 0, frontTex, 'uFront');
    this._bindTex(pr, 1, backTex, 'uBack');
    gl.uniform1f(gl.getUniformLocation(pr, 'uPeel'), clamp01(peelAmt));
    gl.uniform1f(gl.getUniformLocation(pr, 'uTime'), timeSec || 0);
    gl.uniform1f(gl.getUniformLocation(pr, 'uStackDepth'), stackDepth === undefined ? 1.0 : stackDepth);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  };
  CIFMultiplaneGL.prototype.drawInkBloom = function (engTex, seaTex, bloomAmt, timeSec, waterMaskTex) {
    var gl = this.gl, pr = this.progBloom;
    this._bindQuad(pr);
    gl.disable(gl.BLEND);
    this._bindTex(pr, 0, engTex, 'uEngraving');
    this._bindTex(pr, 1, seaTex, 'uLiveSea');
    this._bindTex(pr, 2, waterMaskTex || null, 'uWaterMask');
    gl.uniform1f(gl.getUniformLocation(pr, 'uHasWater'), waterMaskTex ? 1.0 : 0.0);
    gl.uniform1f(gl.getUniformLocation(pr, 'uBloom'), clamp01(bloomAmt));
    gl.uniform1f(gl.getUniformLocation(pr, 'uTime'), timeSec || 0);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  };
  CIFMultiplaneGL.prototype.drawClothSweep = function (clothTex, sweepAmt, timeSec, anchorUv) {
    var gl = this.gl, pr = this.progCloth;
    this._bindQuad(pr);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    this._bindTex(pr, 0, clothTex, 'uCloth');
    gl.uniform1f(gl.getUniformLocation(pr, 'uSweep'), clamp01(sweepAmt));
    gl.uniform1f(gl.getUniformLocation(pr, 'uTime'), timeSec || 0);
    var anc = anchorUv || [0.237, 0.5];
    gl.uniform2f(gl.getUniformLocation(pr, 'uAnchorUv'), anc[0], anc[1]);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  };
  CIFMultiplaneGL.prototype.drawHorizonTransform = function (oldTex, newTex, waterMaskTex, sweepAmt, timeSec) {
    var gl = this.gl, pr = this.progHoriz;
    this._bindQuad(pr);
    gl.disable(gl.BLEND);
    this._bindTex(pr, 0, oldTex, 'uOld');
    this._bindTex(pr, 1, newTex, 'uNew');
    this._bindTex(pr, 2, waterMaskTex, 'uWaterMask');
    gl.uniform1f(gl.getUniformLocation(pr, 'uSweep'), clamp01(sweepAmt));
    gl.uniform1f(gl.getUniformLocation(pr, 'uTime'), timeSec || 0);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  };
  CIFMultiplaneGL.prototype.drawStormOcean = function (o) {
    var gl = this.gl, pr = this.progStorm;
    this._bindQuad(pr);
    gl.disable(gl.BLEND);
    this._bindTex(pr, 0, o.base, 'uBase');
    this._bindTex(pr, 1, o.mask, 'uMask');
    gl.uniform1f(gl.getUniformLocation(pr, 'uTime'), o.time || 0);
    gl.uniform1f(gl.getUniformLocation(pr, 'uZoom'), o.zoom || 1.0);
    gl.uniform1f(gl.getUniformLocation(pr, 'uIntensity'), clamp01(o.intensity === undefined ? 0.5 : o.intensity));
    gl.uniform1f(gl.getUniformLocation(pr, 'uFlash'), clamp01(o.flash || 0));
    gl.uniform1f(gl.getUniformLocation(pr, 'uShipHeave'), o.shipHeave || 0);
    gl.uniform1f(gl.getUniformLocation(pr, 'uShipPitch'), o.shipPitch || 0);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  };
  CIFMultiplaneGL.prototype.drawHarbourEraWipe = function (o) {
    var gl = this.gl, pr = this.progHarbour;
    this._bindQuad(pr);
    gl.disable(gl.BLEND);
    this._bindTex(pr, 0, o.eraA, 'uEraA');
    this._bindTex(pr, 1, o.eraB, 'uEraB');
    this._bindTex(pr, 2, o.waterMask, 'uWaterMask');
    gl.uniform1f(gl.getUniformLocation(pr, 'uMix'), clamp01(o.mix || 0));
    gl.uniform1f(gl.getUniformLocation(pr, 'uMode'), o.mode || 0);
    gl.uniform1f(gl.getUniformLocation(pr, 'uTime'), o.time || 0);
    gl.uniform1f(gl.getUniformLocation(pr, 'uZoom'), o.zoom || 1.0);
    var pn = o.pan || [0, 0];
    gl.uniform2f(gl.getUniformLocation(pr, 'uPan'), pn[0], pn[1]);
    var wt = o.waterTint || [0.95, 0.92, 0.84];
    gl.uniform3f(gl.getUniformLocation(pr, 'uWaterTint'), wt[0], wt[1], wt[2]);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  };
  CIFMultiplaneGL.prototype._loc = function (pr, name) {
    var map = this._uCache.get(pr);
    if (!map) { map = Object.create(null); this._uCache.set(pr, map); }
    if (map[name] === undefined) map[name] = this.gl.getUniformLocation(pr, name);
    return map[name];
  };
  CIFMultiplaneGL.prototype.drawOpening3D = function (o) {
    var gl = this.gl, pr = this.progOpening3D;
    this._bindQuad(pr);
    gl.disable(gl.BLEND);
    this._bindTex(pr, 0, o.panel, 'uPanel');
    this._bindTex(pr, 1, o.pbr, 'uPbr');
    this._bindTex(pr, 2, o.term, 'uTerm');
    gl.uniformMatrix3fv(this._loc(pr, 'uInvH'), false, o.invH);
    gl.uniformMatrix3fv(this._loc(pr, 'uTermInvH'), false, o.termInvH);
    gl.uniform1f(this._loc(pr, 'uMacroWrap'), o.macroWrap || 0.0);
    var sd = o.sunDir || [-0.55, -0.25, 0.80];
    gl.uniform3f(this._loc(pr, 'uSunDir'), sd[0], sd[1], sd[2]);
    var sc = o.sunColor || [1.0, 0.97, 0.92];
    gl.uniform3f(this._loc(pr, 'uSunColor'), sc[0], sc[1], sc[2]);
    gl.uniform1f(this._loc(pr, 'uSunPower'), o.sunPower === undefined ? 0.85 : o.sunPower);
    gl.uniform1f(this._loc(pr, 'uAmbient'), o.ambient === undefined ? 0.35 : o.ambient);
    gl.uniform1f(this._loc(pr, 'uSpecStrength'), o.specStrength === undefined ? 0.22 : o.specStrength);
    gl.uniform1f(this._loc(pr, 'uShadowDepth'), o.shadowDepth === undefined ? 0.72 : o.shadowDepth);
    gl.uniform1f(this._loc(pr, 'uExposure'), o.exposure === undefined ? 1.0 : o.exposure);
    gl.uniform1f(this._loc(pr, 'uPanelBlend'), o.panelBlend === undefined ? 1.0 : o.panelBlend);
    gl.uniform1f(this._loc(pr, 'uVignette'), o.vignette === undefined ? 0.16 : o.vignette);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  };
  CIFMultiplaneGL.prototype.drawStormSeaBg = function (o) {
    var gl = this.gl, pr = this.progStormV4;
    this._bindQuad(pr);
    gl.disable(gl.BLEND);
    this._bindTex(pr, 0, o.base, 'uBase');
    gl.uniform1f(this._loc(pr, 'uTime'), o.time || 0);
    gl.uniform1f(this._loc(pr, 'uZoom'), o.zoom || 1.0);
    var pn = o.pan || [0, 0];
    gl.uniform2f(this._loc(pr, 'uPan'), pn[0], pn[1]);
    gl.uniform1f(this._loc(pr, 'uStormDark'), clamp01(o.stormDark === undefined ? 0.5 : o.stormDark));
    gl.uniform1f(this._loc(pr, 'uWaveSpeed'), o.waveSpeed === undefined ? 1.0 : o.waveSpeed);
    gl.uniform1f(this._loc(pr, 'uFlash'), clamp01(o.flash || 0));
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  };
  CIFMultiplaneGL.prototype.drawLayerQuad = function (o) {
    if (!o || !o.tex || (o.alpha !== undefined && o.alpha <= 0.002)) return;
    var gl = this.gl, pr = this.progLayerQuad;
    this._bindQuad(pr);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    this._bindTex(pr, 0, o.tex, 'uTex');
    gl.uniform4f(this._loc(pr, 'uRect'), o.x || 0, o.y || 0, o.w || 1600, o.h || 900);
    gl.uniform2f(this._loc(pr, 'uPivot'), o.pivotX !== undefined ? o.pivotX : (o.x || 0), o.pivotY !== undefined ? o.pivotY : (o.y || 0));
    var rot = o.rot || 0;
    gl.uniform2f(this._loc(pr, 'uRotCS'), Math.cos(rot), Math.sin(rot));
    gl.uniform1f(this._loc(pr, 'uAlpha'), clamp01(o.alpha === undefined ? 1.0 : o.alpha));
    var t = o.tint || [1.0, 1.0, 1.0];
    gl.uniform3f(this._loc(pr, 'uTint'), t[0], t[1], t[2]);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.disable(gl.BLEND);
  };
  CIFMultiplaneGL.prototype.releaseTextures = function () {
    if (!this.gl || this.contextLost) { this._textures = []; return; }
    var gl = this.gl;
    var keepDummy = this.dummy;
    for (var i = 0; i < (this._textures || []).length; i++) {
      var tx = this._textures[i];
      if (tx && tx !== keepDummy) {
        try { gl.deleteTexture(tx); } catch (_) {}
      }
    }
    this._textures = keepDummy ? [keepDummy] : [];
  };
  CIFMultiplaneGL.prototype.dispose = function () {
    if (this.disposed) return;
    this.disposed = true;
    try {
      if (this.canvas && this.canvas.removeEventListener) {
        if (this._onContextLost) this.canvas.removeEventListener('webglcontextlost', this._onContextLost, false);
        if (this._onContextRestored) this.canvas.removeEventListener('webglcontextrestored', this._onContextRestored, false);
      }
      if (this.gl) {
        var gl = this.gl;
        for (var i = 0; i < (this._textures || []).length; i++) { try { gl.deleteTexture(this._textures[i]); } catch (_) {} }
        for (var j = 0; j < (this._programs || []).length; j++) { try { gl.deleteProgram(this._programs[j]); } catch (_) {} }
        if (this.quad) { try { gl.deleteBuffer(this.quad); } catch (_) {} }
        var ext = gl.getExtension('WEBGL_lose_context');
        if (ext) ext.loseContext();
      }
      if (this.canvas) {
        this.canvas.width = 1;
        this.canvas.height = 1;
      }
    } catch (_) {}
    this._textures = [];
    this._programs = [];
    this.gl = null;
  };

  CIFMultiplaneGL.syncCanvas2D = syncCanvasBacking;
  CIFMultiplaneGL.getRenderScale = getNativeRenderScale;
  global.CIFHiDPI = { syncCanvas2D: syncCanvasBacking, getRenderScale: getNativeRenderScale };
  global.CIFMultiplaneGL = CIFMultiplaneGL;
})(window);
