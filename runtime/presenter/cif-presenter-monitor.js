/* ============================================================================
   CIF SLIDES REUSABLE MODULE — Broadcast Audience Confidence Monitor (v2.0)
   Honest Source Classification (NEVER fakes LIVE!):
     - LIVE_CAPTURE             : Real screen/tab video stream via getDisplayMedia(audio:false)
     - SYNCHRONIZED_SIMULATION  : Real-time 640x360 adaptive frames from Audience Stage
     - STATIC_PREVIEW           : Curated keyframe fallback (offline/rehearsal/eco off)
     - STALE_PREVIEW            : Automatically flagged when Audience disconnects OR
                                  active motion frame age > 2000ms!
   Protects Audience 60 FPS first (zero Presenter WebGL, zero audio capture).
   ============================================================================ */
(function (global) {
  'use strict';

  var P = global.CIFPresenterProtocol || {
    PREVIEW_SOURCE: {
      LIVE_CAPTURE: 'LIVE_CAPTURE',
      SYNCHRONIZED_SIMULATION: 'SYNCHRONIZED_SIMULATION',
      STATIC_PREVIEW: 'STATIC_PREVIEW',
      STALE_PREVIEW: 'STALE_PREVIEW',
      DISCONNECTED: 'DISCONNECTED'
    }
  };

  function CIFPresenterMonitor(options) {
    var opts = options || {};
    this.sync = opts.sync || null;
    this.onChange = typeof opts.onChange === 'function' ? opts.onChange : function () {};

    this.liveStream = null;
    this.videoEl = null;
    this.captureSupported = Boolean(global.navigator && global.navigator.mediaDevices && typeof global.navigator.mediaDevices.getDisplayMedia === 'function');

    this.quality = 'normal'; // normal (640x360 adaptive) | low (448x252) | off (static thumbnail only)
    this.focusExpanded = false; // Monitor Focus Mode toggle

    this.lastFrameUrl = '';
    this.lastFrameTs = 0;
    this.lastFrameSeq = 0;
    this.lastCaptureMs = 0;
    this.lastWidth = 0;
    this.lastHeight = 0;
    this.lastFallbackThumb = '';
    this.frameTimestamps = [];
    this.measuredFps = 0;
    this.errorNote = '';
    this.blackoutActive = false;

    this.sourceMode = P.PREVIEW_SOURCE.STATIC_PREVIEW;
  }

  CIFPresenterMonitor.prototype.attachVideoElement = function (el) {
    this.videoEl = el || null;
    if (this.videoEl && this.liveStream) {
      try {
        this.videoEl.srcObject = this.liveStream;
        this.videoEl.muted = true;
        this.videoEl.play().catch(function () {});
      } catch (_) {}
    }
  };

  CIFPresenterMonitor.prototype.isLiveCaptureActive = function () {
    return Boolean(this.liveStream && this.liveStream.active);
  };

  CIFPresenterMonitor.prototype.startLiveCapture = function () {
    var self = this;
    if (!this.captureSupported) {
      this.errorNote = 'Trình duyệt không hỗ trợ getDisplayMedia — tiếp tục dùng Synchronized Simulation từ cửa sổ Khán giả.';
      this.onChange(this.getState());
      return Promise.resolve({ ok: false, reason: 'unsupported' });
    }
    this.errorNote = '';
    // Hard audio:false rule: Audience Stage is ALWAYS the sole audio owner!
    return global.navigator.mediaDevices.getDisplayMedia({
      video: { frameRate: { ideal: 24, max: 30 }, width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false
    }).then(function (stream) {
      self.stopLiveCapture(true);
      self.liveStream = stream;
      var track = stream.getVideoTracks()[0];
      if (track) {
        track.onended = function () { self.stopLiveCapture(false); };
      }
      if (self.videoEl) {
        self.videoEl.srcObject = stream;
        self.videoEl.muted = true;
        self.videoEl.play().catch(function () {});
      }
      self._recomputeSourceMode();
      self.onChange(self.getState());
      return { ok: true };
    }).catch(function () {
      self.errorNote = 'Bạn đã hủy chia sẻ màn hình — giữ nguyên Synchronized Simulation.';
      self._recomputeSourceMode();
      self.onChange(self.getState());
      return { ok: false, reason: 'cancelled' };
    });
  };

  CIFPresenterMonitor.prototype.stopLiveCapture = function (silent) {
    if (this.liveStream) {
      try { this.liveStream.getTracks().forEach(function (t) { t.stop(); }); } catch (_) {}
      this.liveStream = null;
    }
    if (this.videoEl) {
      try { this.videoEl.srcObject = null; } catch (_) {}
    }
    this._recomputeSourceMode();
    if (!silent) this.onChange(this.getState());
  };

  CIFPresenterMonitor.prototype.setQuality = function (quality) {
    var q = (quality === 'low' || quality === 'off') ? quality : 'normal';
    this.quality = q;
    if (this.sync) this.sync.setPreviewQuality(q);
    this._recomputeSourceMode();
    this.onChange(this.getState());
    return q;
  };

  CIFPresenterMonitor.prototype.toggleFocusExpanded = function (force) {
    this.focusExpanded = typeof force === 'boolean' ? force : !this.focusExpanded;
    this.onChange(this.getState());
    return this.focusExpanded;
  };

  CIFPresenterMonitor.prototype.setFallbackThumb = function (url) {
    if (url) this.lastFallbackThumb = String(url);
  };

  CIFPresenterMonitor.prototype.ingestLiveFrame = function (packet) {
    if (!packet || !packet.dataUrl) return;
    var now = Date.now();
    this.lastFrameUrl = packet.dataUrl;
    this.lastFrameTs = Number(packet.ts || now);
    this.lastFrameSeq = Number(packet.frameSeq || (this.lastFrameSeq + 1));
    this.lastCaptureMs = Number(packet.captureMs || 0);
    if (packet.width) this.lastWidth = Number(packet.width);
    if (packet.height) this.lastHeight = Number(packet.height);

    this.frameTimestamps.push(now);
    while (this.frameTimestamps.length > 0 && (now - this.frameTimestamps[0]) > 2500) {
      this.frameTimestamps.shift();
    }
    this.measuredFps = this.frameTimestamps.length >= 2
      ? Math.round((this.frameTimestamps.length / 2.5) * 10) / 10
      : (this.frameTimestamps.length > 0 ? 1 : 0);

    this._recomputeSourceMode();
    this.onChange(this.getState());
  };

  CIFPresenterMonitor.prototype.ingestStatePreview = function (previewUrl, envelope) {
    if (envelope && typeof envelope.blackout === 'boolean') {
      this.blackoutActive = envelope.blackout;
    }
    if (previewUrl) {
      if (String(previewUrl).indexOf('data:image/') === 0) {
        this.lastFrameUrl = previewUrl;
        this.lastFrameTs = Date.now();
      } else {
        this.lastFallbackThumb = previewUrl;
      }
    }
    this._recomputeSourceMode();
  };

  CIFPresenterMonitor.prototype.refreshStaleness = function () {
    var prev = this.sourceMode;
    this._recomputeSourceMode();
    return prev !== this.sourceMode;
  };

  CIFPresenterMonitor.prototype._recomputeSourceMode = function () {
    if (this.isLiveCaptureActive()) {
      this.sourceMode = P.PREVIEW_SOURCE.LIVE_CAPTURE;
      return;
    }
    var connState = this.sync ? this.sync.connectionState : 'DISCONNECTED';
    var connected = Boolean(this.sync && this.sync.connected);
    var env = (this.sync && this.sync.lastEnvelope) || {};
    var isMoving = env.playbackState === 'PLAYING' || env.playbackState === 'REVEALING';

    if (!connected) {
      // Honest degradation: NEVER show LIVE when disconnected!
      this.sourceMode = this.lastFrameUrl ? P.PREVIEW_SOURCE.STALE_PREVIEW : P.PREVIEW_SOURCE.STATIC_PREVIEW;
      return;
    }
    if (this.quality === 'off') {
      this.sourceMode = P.PREVIEW_SOURCE.STATIC_PREVIEW;
      return;
    }
    if (this.lastFrameUrl) {
      var age = Date.now() - this.lastFrameTs;
      if (connState === 'RECONNECTING' || (isMoving && age > 2200)) {
        this.sourceMode = P.PREVIEW_SOURCE.STALE_PREVIEW;
      } else {
        this.sourceMode = P.PREVIEW_SOURCE.SYNCHRONIZED_SIMULATION;
      }
      return;
    }
    this.sourceMode = P.PREVIEW_SOURCE.STATIC_PREVIEW;
  };

  CIFPresenterMonitor.prototype.getState = function () {
    this._recomputeSourceMode();
    var ageMs = this.lastFrameTs > 0 ? Math.max(0, Date.now() - this.lastFrameTs) : null;
    var resTxt = (this.lastWidth && this.lastHeight) ? (this.lastWidth + '×' + this.lastHeight) : (this.quality === 'low' ? '640×360 / 540p' : '960×540 / 720p HD');
    var labelMap = {
      LIVE_CAPTURE: { badge: 'LIVE CAPTURE', tone: 'live', detail: 'Ghi hình trực tiếp cửa sổ/màn hình Khán giả (không thu âm thanh).' },
      SYNCHRONIZED_SIMULATION: { badge: 'SYNCHRONIZED SIMULATION', tone: 'sync', detail: 'Khung hình HD đồng bộ thời gian thực từ cửa sổ Khán giả (' + resTxt + ').' },
      STATIC_PREVIEW: { badge: 'STATIC PREVIEW', tone: 'static', detail: 'Ảnh minh họa tĩnh (chưa kết nối Khán giả hoặc đang bật chế độ tiết kiệm).' },
      STALE_PREVIEW: { badge: 'STALE PREVIEW', tone: 'stale', detail: 'Khung hình đã cũ hoặc mất kết nối Khán giả — không phải hình ảnh LIVE hiện tại!' },
      DISCONNECTED: { badge: 'DISCONNECTED', tone: 'stale', detail: 'Chưa kết nối cửa sổ Khán giả.' }
    };
    var meta = labelMap[this.sourceMode] || labelMap.STATIC_PREVIEW;
    return {
      sourceMode: this.sourceMode,
      badge: meta.badge,
      tone: meta.tone,
      detail: meta.detail,
      isLiveCapture: this.isLiveCaptureActive(),
      captureSupported: this.captureSupported,
      quality: this.quality,
      focusExpanded: this.focusExpanded,
      blackoutActive: this.blackoutActive,
      displaySrc: this.lastFrameUrl || this.lastFallbackThumb || '',
      hasLiveFrame: Boolean(this.lastFrameUrl),
      frameAgeMs: ageMs,
      frameSeq: this.lastFrameSeq,
      measuredFps: this.measuredFps,
      captureMs: this.lastCaptureMs,
      width: this.lastWidth,
      height: this.lastHeight,
      errorNote: this.errorNote
    };
  };

  CIFPresenterMonitor.prototype.destroy = function () {
    this.stopLiveCapture(true);
  };

  global.CIFPresenterMonitor = CIFPresenterMonitor;
})(typeof window !== 'undefined' ? window : globalThis);
