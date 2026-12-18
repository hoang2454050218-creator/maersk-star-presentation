/* ============================================================================
   CIF SLIDES REUSABLE MODULE 06 — CIFBeatAudio
   48 kHz Speech-Safe WebAudio Choreography Engine
   - Modes: 'speaker' (default speech-safe), 'cinema' (+2.4 dB), 'silent'
   - Strict zero-leakage cancellation on early beat advance, pause, or replay
   - Supports decoded .m4a stems + procedural physical foley & harmonic chimes
   ============================================================================ */
(function (global) {
  'use strict';

  function CIFBeatAudio(audioMap) {
    this.audioMap = audioMap || {};
    this.ctx = null;
    this.master = null;
    this.buffers = {};
    this.nodes = [];
    this.timers = [];
    this.mode = 'speaker';
  }

  CIFBeatAudio.prototype.ensure = function () {
    if (!this.ctx) {
      var AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC({ sampleRate: 48000 });
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.85;
      this.master.connect(this.ctx.destination);
    }
    return this.ctx;
  };

  CIFBeatAudio.prototype.preload = function () {
    var self = this, ac = this.ensure();
    if (!ac) return Promise.resolve();
    return Promise.all(Object.keys(this.audioMap).map(function (k) {
      if (self.buffers[k]) return Promise.resolve();
      return fetch(self.audioMap[k]).then(function (r) { return r.arrayBuffer(); })
        .then(function (ab) { return ac.decodeAudioData(ab); })
        .then(function (buf) { self.buffers[k] = buf; })
        .catch(function () {});
    }));
  };

  CIFBeatAudio.prototype.setMode = function (mode) {
    this.mode = mode || 'speaker';
    if (this.mode === 'silent') this.stopAll();
  };

  CIFBeatAudio.prototype.stopAll = function () {
    this.timers.forEach(function (id) { clearTimeout(id); });
    this.timers = [];
    this.nodes.forEach(function (n) { try { n.stop(); } catch (_) {} });
    this.nodes = [];
  };

  CIFBeatAudio.prototype.sched = function (ms, fn) {
    this.timers.push(setTimeout(fn, ms));
  };

  CIFBeatAudio.prototype.playBuf = function (key, gainVal, loop, fadeIn, durSec) {
    if (this.mode === 'silent' || !this.ctx || !this.buffers[key]) return;
    var src = this.ctx.createBufferSource();
    src.buffer = this.buffers[key];
    src.loop = Boolean(loop);
    var g = this.ctx.createGain();
    var now = this.ctx.currentTime;
    var mult = this.mode === 'cinema' ? 1.18 : 0.88;
    var target = gainVal * mult;
    if (fadeIn > 0.01) {
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(target, now + fadeIn);
    } else {
      g.gain.setValueAtTime(target, now);
    }
    src.connect(g);
    g.connect(this.master);
    src.start(now);
    if (durSec && durSec > 0.2) {
      g.gain.setValueAtTime(target, now + Math.max(0.05, durSec - 0.35));
      g.gain.linearRampToValueAtTime(0.0001, now + durSec);
      src.stop(now + durSec + 0.05);
    }
    this.nodes.push(src);
  };

  CIFBeatAudio.prototype.playNoise = function (dur, freq, q, gainVal, atk) {
    if (this.mode === 'silent' || !this.ctx) return;
    var sr = this.ctx.sampleRate, len = Math.floor(sr * dur);
    var buf = this.ctx.createBuffer(1, len, sr), ch = buf.getChannelData(0);
    for (var i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    var src = this.ctx.createBufferSource(); src.buffer = buf;
    var flt = this.ctx.createBiquadFilter(); flt.type = 'bandpass'; flt.frequency.value = freq; flt.Q.value = q;
    var g = this.ctx.createGain(), now = this.ctx.currentTime;
    var mult = this.mode === 'cinema' ? 1.15 : 0.88;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gainVal * mult, now + (atk || 0.04));
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(flt); flt.connect(g); g.connect(this.master);
    src.start(now);
    this.nodes.push(src);
  };

  CIFBeatAudio.prototype.playTone = function (freq, dur, gainVal, type) {
    if (this.mode === 'silent' || !this.ctx) return;
    var osc = this.ctx.createOscillator();
    osc.type = type || 'triangle';
    osc.frequency.value = freq;
    var g = this.ctx.createGain(), now = this.ctx.currentTime;
    var mult = this.mode === 'cinema' ? 1.15 : 0.88;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gainVal * mult, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g); g.connect(this.master);
    osc.start(now); osc.stop(now + dur + 0.05);
    this.nodes.push(osc);
  };

  global.CIFBeatAudio = CIFBeatAudio;
})(window);
