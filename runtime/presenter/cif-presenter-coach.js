/* ============================================================================
   CIF SLIDES REUSABLE MODULE — Pronunciation Listening Studio (WP10)
   Private browser speechSynthesis engine for Rehearsal Mode ONLY.
   STRICT SAFETY GUARANTEES:
     1. Disabled & locked by default in LIVE presentation mode (never leaks onto
        classroom speakers!).
     2. Reads ONLY canonical English script (never Vietnamese phonetic strings).
     3. Supports 0.75x / 0.85x / 1.0x speeds + Repeat Current Phrase toggle.
     4. Checks real English voice availability; refuses to read in wrong language.
     5. Stops cleanly on beat change, rehearsal exit, or overlapping play request.
   ============================================================================ */
(function (global) {
  'use strict';

  function CIFPresenterCoach() {
    this.supported = typeof global.speechSynthesis !== 'undefined' && typeof global.SpeechSynthesisUtterance === 'function';
    this.voices = [];
    this.englishVoices = [];
    this.selectedVoiceURI = '';
    this.rate = 0.85; // Clean rehearsal default (0.75 | 0.85 | 1.0)
    this.repeatEnabled = false;
    this.liveMode = true; // HARD DEFAULT: locked OFF in LIVE mode!
    this.speaking = false;
    this.queueActive = false;
    this.lastWarning = '';
    this._repeatTimer = null;
    this.onChange = function () {};

    var self = this;
    if (this.supported) {
      this._loadVoices();
      if (typeof global.speechSynthesis.addEventListener === 'function') {
        global.speechSynthesis.addEventListener('voiceschanged', function () { self._loadVoices(); });
      } else {
        global.speechSynthesis.onvoiceschanged = function () { self._loadVoices(); };
      }
    }
  }

  CIFPresenterCoach.prototype._loadVoices = function () {
    if (!this.supported) return;
    try {
      var all = global.speechSynthesis.getVoices() || [];
      this.voices = all;
      this.englishVoices = all.filter(function (v) { return /^en(-|_)/i.test(v.lang || ''); });
      // Prefer local installed English voices (offline-safe!) over network voices
      this.englishVoices.sort(function (a, b) {
        var al = a.localService ? 0 : 1;
        var bl = b.localService ? 0 : 1;
        if (al !== bl) return al - bl;
        var aUs = /en-US|en-GB/i.test(a.lang) ? 0 : 1;
        var bUs = /en-US|en-GB/i.test(b.lang) ? 0 : 1;
        return aUs - bUs;
      });
      if (!this.selectedVoiceURI && this.englishVoices.length > 0) {
        this.selectedVoiceURI = this.englishVoices[0].voiceURI;
      }
      if (all.length > 0 && this.englishVoices.length === 0) {
        this.lastWarning = 'Không tìm thấy giọng tiếng Anh (en-US/en-GB) trên máy — tạm khóa phát âm để tránh đọc sai ngôn ngữ.';
      } else {
        this.lastWarning = '';
      }
      this.onChange(this.getStatus());
    } catch (_) {}
  };

  CIFPresenterCoach.prototype.setLiveMode = function (isLive) {
    this.liveMode = Boolean(isLive);
    if (this.liveMode) {
      this.repeatEnabled = false;
      this.stop();
    }
    this.onChange(this.getStatus());
  };

  CIFPresenterCoach.prototype.setRate = function (r) {
    var allowed = [0.75, 0.85, 1.0];
    var num = Number(r) || 0.85;
    // Snap cleanly to supported step if close, otherwise clamp
    var best = num;
    for (var i = 0; i < allowed.length; i++) {
      if (Math.abs(allowed[i] - num) < 0.04) { best = allowed[i]; break; }
    }
    this.rate = Math.max(0.60, Math.min(1.20, best));
    this.onChange(this.getStatus());
  };

  CIFPresenterCoach.prototype.setRepeat = function (on) {
    this.repeatEnabled = Boolean(on);
    if (!this.repeatEnabled && this._repeatTimer) {
      clearTimeout(this._repeatTimer);
      this._repeatTimer = null;
    }
    this.onChange(this.getStatus());
  };

  CIFPresenterCoach.prototype.setVoiceURI = function (uri) {
    this.selectedVoiceURI = String(uri || '');
    this.onChange(this.getStatus());
  };

  CIFPresenterCoach.prototype._getVoice = function () {
    if (!this.englishVoices.length) return null;
    for (var i = 0; i < this.englishVoices.length; i++) {
      if (this.englishVoices[i].voiceURI === this.selectedVoiceURI) return this.englishVoices[i];
    }
    return this.englishVoices[0];
  };

  CIFPresenterCoach.prototype.getStatus = function () {
    var v = this._getVoice();
    return {
      supported: this.supported,
      liveLocked: this.liveMode,
      speaking: this.speaking,
      rate: this.rate,
      repeatEnabled: this.repeatEnabled,
      voiceCount: this.englishVoices.length,
      localVoiceCount: this.englishVoices.filter(function (x) { return x.localService; }).length,
      hasOfflineVoice: this.englishVoices.some(function (x) { return x.localService; }),
      warning: this.lastWarning,
      activeVoiceName: v ? (v.name + ' (' + v.lang + (v.localService ? ' · offline' : ' · online') + ')') : 'Không có giọng tiếng Anh',
      voices: this.englishVoices.map(function (x) {
        return { uri: x.voiceURI, name: x.name, lang: x.lang, localService: Boolean(x.localService) };
      })
    };
  };

  CIFPresenterCoach.prototype.stop = function () {
    this.queueActive = false;
    this.speaking = false;
    if (this._repeatTimer) { clearTimeout(this._repeatTimer); this._repeatTimer = null; }
    if (this.supported) {
      try { global.speechSynthesis.cancel(); } catch (_) {}
    }
    this.onChange(this.getStatus());
  };

  CIFPresenterCoach.prototype.speak = function (text, customRate, opts) {
    if (this.liveMode) {
      return { ok: false, reason: 'blocked_in_live_mode' };
    }
    if (!this.supported || !text) {
      return { ok: false, reason: 'speech_synthesis_unavailable' };
    }
    // Check voices lazily if voiceschanged fired late
    if (!this.voices.length) this._loadVoices();
    var v = this._getVoice();
    if (this.voices.length > 0 && !v) {
      this.lastWarning = 'Máy chưa cài giọng tiếng Anh — không phát bằng giọng sai ngôn ngữ.';
      this.onChange(this.getStatus());
      return { ok: false, reason: 'no_english_voice' };
    }

    this.stop();
    var self = this;
    var clean = String(text).replace(/\*\*/g, '').replace(/\.\.\./g, ' ').replace(/—/g, ', ').trim();
    if (!clean) return { ok: false, reason: 'empty' };
    var useRepeat = Boolean((opts && opts.repeat) || this.repeatEnabled);

    function playOnce() {
      if (self.liveMode) return;
      var u = new global.SpeechSynthesisUtterance(clean);
      if (v) u.voice = v;
      u.lang = (v && v.lang) || 'en-US';
      u.rate = customRate || self.rate;
      u.pitch = 1.0;
      u.onstart = function () { self.speaking = true; self.onChange(self.getStatus()); };
      u.onend = function () {
        self.speaking = false;
        self.onChange(self.getStatus());
        if (useRepeat && self.repeatEnabled && !self.liveMode) {
          self._repeatTimer = setTimeout(playOnce, 650);
        }
      };
      u.onerror = function () { self.speaking = false; self.onChange(self.getStatus()); };
      try { global.speechSynthesis.speak(u); } catch (_) { self.speaking = false; }
    }

    playOnce();
    return { ok: true };
  };

  CIFPresenterCoach.prototype.speakSequence = function (items, customRate) {
    if (this.liveMode) return { ok: false, reason: 'blocked_in_live_mode' };
    if (!this.supported || !Array.isArray(items) || !items.length) return { ok: false, reason: 'unavailable' };
    if (!this.voices.length) this._loadVoices();
    var v = this._getVoice();
    if (this.voices.length > 0 && !v) {
      this.lastWarning = 'Máy chưa cài giọng tiếng Anh — không phát bằng giọng sai ngôn ngữ.';
      this.onChange(this.getStatus());
      return { ok: false, reason: 'no_english_voice' };
    }

    this.stop();
    var self = this;
    this.queueActive = true;
    var idx = 0;
    function next() {
      if (!self.queueActive || self.liveMode || idx >= items.length) {
        self.queueActive = false;
        self.speaking = false;
        self.onChange(self.getStatus());
        return;
      }
      var raw = String(items[idx++] || '').replace(/\*\*/g, '').replace(/\.\.\./g, ' ').replace(/—/g, ', ').trim();
      if (!raw) { next(); return; }
      var u = new global.SpeechSynthesisUtterance(raw);
      if (v) u.voice = v;
      u.lang = (v && v.lang) || 'en-US';
      u.rate = customRate || self.rate;
      u.onstart = function () { self.speaking = true; self.onChange(self.getStatus()); };
      u.onend = function () { setTimeout(next, 320); };
      u.onerror = function () { self.queueActive = false; self.speaking = false; self.onChange(self.getStatus()); };
      try { global.speechSynthesis.speak(u); } catch (_) { self.stop(); }
    }
    next();
    return { ok: true };
  };

  global.CIFPresenterCoach = CIFPresenterCoach;
})(typeof window !== 'undefined' ? window : globalThis);
