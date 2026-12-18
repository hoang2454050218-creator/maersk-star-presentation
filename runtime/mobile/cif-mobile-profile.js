/* ============================================================================
   CIF SLIDES REUSABLE MODULE — Mobile Adaptive Quality & WebGL Resilience
   Probes real hardware/WebGL capability & frame pacing (never UA-only!).
   Profiles: AUTO | HIGH | BALANCED | COMPATIBILITY | REDUCED_MOTION
   Handles DPR capping, background pause, and WebGL context-loss fallback.
   ============================================================================ */
(function (global) {
  'use strict';

  var STORAGE_KEY = 'cif-mobile-quality-pref';

  function probeCapabilities() {
    var caps = {
      dpr: Math.max(1, Number(global.devicePixelRatio || 1)),
      deviceMemoryGb: typeof navigator.deviceMemory === 'number' ? navigator.deviceMemory : null,
      cores: typeof navigator.hardwareConcurrency === 'number' ? navigator.hardwareConcurrency : null,
      reducedMotion: Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches),
      webgl: false,
      maxTextureSize: 0,
      softwareRenderer: false,
      rendererName: ''
    };
    try {
      var c = document.createElement('canvas');
      var gl = c.getContext('webgl2') || c.getContext('webgl') || c.getContext('experimental-webgl');
      if (gl) {
        caps.webgl = true;
        caps.maxTextureSize = Number(gl.getParameter(gl.MAX_TEXTURE_SIZE) || 0);
        var dbg = gl.getExtension('WEBGL_debug_renderer_info');
        if (dbg) {
          var r = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
          caps.rendererName = r;
          if (/swiftshader|llvmpipe|software|basic render/i.test(r)) caps.softwareRenderer = true;
        }
        var lose = gl.getExtension('WEBGL_lose_context');
        if (lose) lose.loseContext();
      }
    } catch (_) {}
    return caps;
  }

  function pickAutoProfile(caps) {
    if (caps.reducedMotion) return 'REDUCED_MOTION';
    if (!caps.webgl || caps.maxTextureSize < 2048 || caps.softwareRenderer) return 'COMPATIBILITY';
    if ((caps.deviceMemoryGb !== null && caps.deviceMemoryGb <= 2) || (caps.cores !== null && caps.cores <= 2)) {
      return 'COMPATIBILITY';
    }
    if ((caps.deviceMemoryGb !== null && caps.deviceMemoryGb <= 4) || (caps.cores !== null && caps.cores <= 4) || caps.dpr >= 2.5) {
      return 'BALANCED';
    }
    return 'HIGH';
  }

  function CIFMobileProfile() {
    this.caps = probeCapabilities();
    this.userPref = 'AUTO';
    try {
      var saved = global.localStorage.getItem(STORAGE_KEY);
      if (saved && ['AUTO', 'HIGH', 'BALANCED', 'COMPATIBILITY', 'REDUCED_MOTION'].indexOf(saved) >= 0) {
        this.userPref = saved;
      }
    } catch (_) {}
    this.activeProfile = this.userPref === 'AUTO' ? pickAutoProfile(this.caps) : this.userPref;
    this.dprCap = 2.0;
    this.contextLost = false;
    this.slowWindows = 0;
    this.measuredFps = 60;
    this.onChange = function () {};
    this.onContextLoss = function () {};

    this._applyProfile();
    this._bindWebGLGuardian();
    this._startFrameMonitor();
  }

  CIFMobileProfile.prototype._applyProfile = function () {
    var p = this.activeProfile;
    this.dprCap = (p === 'HIGH') ? Math.min(this.caps.dpr, 2.0) : (p === 'BALANCED' ? Math.min(this.caps.dpr, 1.5) : 1.0);
    var b = document.body;
    if (b) {
      b.setAttribute('data-cif-quality', p);
      b.classList.toggle('cif-quality-high', p === 'HIGH');
      b.classList.toggle('cif-quality-balanced', p === 'BALANCED');
      b.classList.toggle('cif-quality-compat', p === 'COMPATIBILITY');
      b.classList.toggle('cif-quality-reduced', p === 'REDUCED_MOTION');
    }
    document.documentElement.style.setProperty('--cif-mobile-dpr-cap', String(this.dprCap));
    if (global.CIFDeck && typeof global.CIFDeck.toggleMotion === 'function') {
      var wantReduced = (p === 'REDUCED_MOTION');
      var curReduced = document.body && document.body.classList.contains('cif-reduced-motion');
      if (wantReduced !== curReduced) {
        try { global.CIFDeck.toggleMotion(wantReduced); } catch (_) {}
      }
    }
    this.onChange(this.getState());
  };

  CIFMobileProfile.prototype.setPreference = function (pref) {
    var next = String(pref || 'AUTO').toUpperCase();
    if (['AUTO', 'HIGH', 'BALANCED', 'COMPATIBILITY', 'REDUCED_MOTION'].indexOf(next) < 0) return;
    this.userPref = next;
    try { global.localStorage.setItem(STORAGE_KEY, next); } catch (_) {}
    this.activeProfile = (next === 'AUTO') ? pickAutoProfile(this.caps) : next;
    this._applyProfile();
  };

  CIFMobileProfile.prototype._bindWebGLGuardian = function () {
    var self = this;
    document.addEventListener('webglcontextlost', function (ev) {
      try { ev.preventDefault(); } catch (_) {}
      self.contextLost = true;
      if (self.userPref === 'AUTO' && self.activeProfile !== 'COMPATIBILITY') {
        self.activeProfile = 'COMPATIBILITY';
        self._applyProfile();
      }
      self.onContextLoss(true);
    }, true);
    document.addEventListener('webglcontextrestored', function () {
      self.contextLost = false;
      self.onContextLoss(false);
    }, true);
  };

  CIFMobileProfile.prototype._startFrameMonitor = function () {
    var self = this;
    var frames = 0;
    var windowStart = performance.now();
    function tick(now) {
      if (!document.hidden) {
        frames++;
        var elapsed = now - windowStart;
        if (elapsed >= 2000) {
          var fps = Math.round((frames * 1000) / Math.max(1, elapsed));
          self.measuredFps = fps;
          frames = 0;
          windowStart = now;
          // Auto step-down ONLY under sustained mobile lag when in AUTO mode
          if (self.userPref === 'AUTO' && document.body && document.body.classList.contains('cif-mobile-active')) {
            if (fps > 0 && fps < 22) {
              self.slowWindows++;
              if (self.slowWindows >= 3) {
                self.slowWindows = 0;
                if (self.activeProfile === 'HIGH') { self.activeProfile = 'BALANCED'; self._applyProfile(); }
                else if (self.activeProfile === 'BALANCED') { self.activeProfile = 'COMPATIBILITY'; self._applyProfile(); }
              }
            } else {
              self.slowWindows = Math.max(0, self.slowWindows - 1);
            }
          }
        }
      } else {
        frames = 0;
        windowStart = now;
      }
      global.requestAnimationFrame(tick);
    }
    global.requestAnimationFrame(tick);
  };

  CIFMobileProfile.prototype.getState = function () {
    return {
      userPref: this.userPref,
      activeProfile: this.activeProfile,
      dprCap: this.dprCap,
      measuredFps: this.measuredFps,
      contextLost: this.contextLost,
      capabilities: this.caps
    };
  };

  global.CIFMobileProfile = CIFMobileProfile;
})(typeof window !== 'undefined' ? window : globalThis);
