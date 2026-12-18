/* ============================================================================
   CIF SLIDES REUSABLE MODULE — Optional Opt-In Speech Tracking Engine (WP5)
   STRICT SAFETY GUARANTEES:
     1. Microphone is ALWAYS OFF by default (both LIVE and REHEARSAL).
     2. Never auto-starts; requires explicit user opt-in action.
     3. Explicitly discloses when browser speech recognition uses cloud servers
        (Chrome / Edge Web Speech API is NOT offline).
     4. Never stores raw microphone audio.
     5. NEVER auto-advances Audience slides — only guides private phrase focus!
     6. Tolerant Vietnamese-accent fuzzy matching; holds steady on low confidence
        and yields immediately to manual override.
     7. Never claims phoneme-level pronunciation grading from transcript text.
   ============================================================================ */
(function (global) {
  'use strict';

  var STOP_WORDS = {
    'the': 1, 'a': 1, 'an': 1, 'and': 1, 'to': 1, 'of': 1, 'in': 1, 'on': 1,
    'at': 1, 'it': 1, 'is': 1, 'was': 1, 'as': 1, 'for': 1, 'by': 1, 'or': 1
  };

  function tokenize(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/mærsk/g, 'maersk')
      .replace(/møller/g, 'moller')
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean);
  }

  // Phonetic-friendly similarity for Vietnamese-accented English ASR variance (e.g., Maersk -> mask/mersk/mars)
  function tokenApproxEqual(a, b) {
    if (a === b) return true;
    if (a.length >= 4 && b.length >= 4 && (a.indexOf(b.slice(0, 4)) === 0 || b.indexOf(a.slice(0, 4)) === 0)) return true;
    if ((a === 'maersk' || b === 'maersk') && /^(maersk|mersk|mask|mars|merk|morsk|myers|mark)$/.test(a === 'maersk' ? b : a)) return true;
    if ((a === 'valkyrien' || b === 'valkyrien') && /^(valkyrie|valkyrien|valk|walkyrie|valkyrian)$/.test(a === 'valkyrien' ? b : a)) return true;
    if ((a === 'svendborg' || b === 'svendborg') && /^(svendborg|svenborg|svend|sven|spendboard)$/.test(a === 'svendborg' ? b : a)) return true;
    if ((a === 'tramp' || b === 'tramp') && /^(tramp|trump|champ|clamp|tram)$/.test(a === 'tramp' ? b : a)) return true;
    // Levenshtein distance <= 1 for short words, <= 2 for longer words
    if (Math.abs(a.length - b.length) > 2) return false;
    var la = a.length, lb = b.length;
    if (la < 3 || lb < 3) return false;
    var prev = [], cur = [];
    for (var j = 0; j <= lb; j++) prev[j] = j;
    for (var i = 1; i <= la; i++) {
      cur[0] = i;
      for (var k = 1; k <= lb; k++) {
        var cost = a[i - 1] === b[k - 1] ? 0 : 1;
        cur[k] = Math.min(prev[k] + 1, cur[k - 1] + 1, prev[k - 1] + cost);
      }
      var tmp = prev; prev = cur; cur = tmp;
    }
    var dist = prev[lb];
    return dist <= (Math.max(la, lb) >= 7 ? 2 : 1);
  }

  function scorePhraseMatch(spokenTokens, phraseText) {
    var target = tokenize(phraseText);
    if (!target.length || !spokenTokens.length) return { score: 0, matchedWords: 0, totalWords: target.length };
    var windowTokens = spokenTokens.slice(-Math.max(14, target.length + 6));
    var weightedHit = 0;
    var weightedTotal = 0;
    var matchedWords = 0;
    for (var i = 0; i < target.length; i++) {
      var tw = target[i];
      var w = STOP_WORDS[tw] ? 0.45 : 1.0;
      weightedTotal += w;
      var hit = false;
      for (var j = 0; j < windowTokens.length; j++) {
        if (tokenApproxEqual(tw, windowTokens[j])) { hit = true; break; }
      }
      if (hit) {
        weightedHit += w;
        matchedWords++;
      }
    }
    return {
      score: weightedTotal > 0 ? (weightedHit / weightedTotal) : 0,
      matchedWords: matchedWords,
      totalWords: target.length
    };
  }

  function CIFPresenterSpeechTracker(options) {
    var opts = options || {};
    var SR = global.SpeechRecognition || global.webkitSpeechRecognition || null;
    this.supported = Boolean(SR);
    this._SR = SR;
    this.recognition = null;

    this.active = false; // HARD DEFAULT: MICROPHONE ALWAYS OFF!
    this.status = this.supported ? 'OFF' : 'UNSUPPORTED'; // OFF | LISTENING | LOW_CONFIDENCE | DENIED | ERROR | UNSUPPORTED
    this.lastTranscript = '';
    this.lastConfidence = 0;
    this.lastError = '';
    this.lastSpeechTs = 0;
    this.startedTs = 0;
    this.spokenWordCount = 0;
    this.estimatedWpm = 0;
    this.completedPhrases = Object.create(null);
    this.skippedHints = [];
    this.hesitationCount = 0;
    this.longPauseActive = false;

    this.getContext = typeof opts.getContext === 'function' ? opts.getContext : function () { return null; };
    this.onPhraseMatch = typeof opts.onPhraseMatch === 'function' ? opts.onPhraseMatch : function () {};
    this.onStatusChange = typeof opts.onStatusChange === 'function' ? opts.onStatusChange : function () {};

    this._pauseCheckTimer = null;
  }

  CIFPresenterSpeechTracker.prototype.getPrivacyDisclosure = function () {
    return 'Nhận dạng giọng nói (Web Speech API) là tính năng TÙY CHỌN (tắt mặc định). Trên Chrome/Edge, giọng nói có thể được trình duyệt gửi lên máy chủ nhận dạng đám mây (không hoạt động offline). Hệ thống không lưu file ghi âm và KHÔNG BAO GIỜ tự bấm chuyển slide khán giả.';
  };

  CIFPresenterSpeechTracker.prototype.start = function () {
    if (!this.supported) {
      this.status = 'UNSUPPORTED';
      this.lastError = 'Trình duyệt không hỗ trợ Web Speech API — vẫn dùng đủ Smart Pacing và điều khiển thủ công.';
      this.onStatusChange(this.getState());
      return { ok: false, reason: 'unsupported' };
    }
    if (this.active) return { ok: true };
    if (global.navigator && global.navigator.onLine === false) {
      this.status = 'ERROR';
      this.lastError = 'Đang ngoại tuyến (offline) — Web Speech API của trình duyệt cần Internet. Hãy dùng Smart Pacing hoặc thủ công.';
      this.onStatusChange(this.getState());
      return { ok: false, reason: 'offline' };
    }

    var self = this;
    try {
      var rec = new this._SR();
      rec.lang = 'en-US';
      rec.continuous = true;
      rec.interimResults = true;
      rec.maxAlternatives = 2;

      rec.onstart = function () {
        self.active = true;
        self.status = 'LISTENING';
        self.lastError = '';
        if (!self.startedTs) self.startedTs = Date.now();
        self.lastSpeechTs = Date.now();
        self.onStatusChange(self.getState());
      };

      rec.onresult = function (ev) {
        if (!self.active) return;
        var fullChunk = '';
        var confSum = 0, confN = 0;
        var finalAddedWords = 0;
        for (var i = ev.resultIndex; i < ev.results.length; i++) {
          var r = ev.results[i];
          if (r && r[0]) {
            fullChunk += ' ' + r[0].transcript;
            if (typeof r[0].confidence === 'number' && r[0].confidence > 0) {
              confSum += r[0].confidence;
              confN++;
            }
            if (r.isFinal) {
              finalAddedWords += tokenize(r[0].transcript).length;
            }
          }
        }
        var clean = fullChunk.trim();
        if (!clean) return;
        self.lastTranscript = clean;
        self.lastConfidence = confN > 0 ? (confSum / confN) : 0.72;
        self.lastSpeechTs = Date.now();
        self.longPauseActive = false;

        if (finalAddedWords > 0) {
          self.spokenWordCount += finalAddedWords;
          var elapsedMin = Math.max(0.08, (Date.now() - self.startedTs) / 60000);
          if (self.spokenWordCount >= 8) {
            self.estimatedWpm = Math.round(Math.min(220, Math.max(55, self.spokenWordCount / elapsedMin)));
          }
        }

        self._evaluateAgainstPhrases(clean, self.lastConfidence);
        self.onStatusChange(self.getState());
      };

      rec.onerror = function (ev) {
        var code = (ev && ev.error) || 'unknown';
        if (code === 'not-allowed' || code === 'service-not-allowed') {
          self.active = false;
          self.status = 'DENIED';
          self.lastError = 'Quyền micro bị từ chối — toàn bộ chức năng teleprompter và trình chiếu vẫn hoạt động bình thường.';
          self._clearPauseTimer();
        } else if (code === 'network') {
          self.active = false;
          self.status = 'ERROR';
          self.lastError = 'Dịch vụ nhận dạng giọng nói trình duyệt không kết nối được mạng — chuyển sang chế độ thủ công/Smart Pacing.';
          self._clearPauseTimer();
        } else if (code === 'no-speech') {
          // Quietly keep listening without alarm
          return;
        } else {
          self.lastError = 'Lỗi nhận dạng giọng nói (' + code + ') — giữ nguyên vị trí lời thoại.';
        }
        self.onStatusChange(self.getState());
      };

      rec.onend = function () {
        if (self.active) {
          // Seamless browser restart if user kept speech tracking ON
          try { rec.start(); } catch (_) {
            self.active = false;
            self.status = 'OFF';
            self._clearPauseTimer();
            self.onStatusChange(self.getState());
          }
        }
      };

      this.recognition = rec;
      rec.start();
      this._startPauseTimer();
      return { ok: true };
    } catch (err) {
      this.active = false;
      this.status = 'ERROR';
      this.lastError = 'Không thể khởi động micro (' + String(err && err.message || err) + ').';
      this.onStatusChange(this.getState());
      return { ok: false, reason: 'start_failed' };
    }
  };

  CIFPresenterSpeechTracker.prototype._startPauseTimer = function () {
    this._clearPauseTimer();
    var self = this;
    this._pauseCheckTimer = setInterval(function () {
      if (!self.active) return;
      var silenceSec = (Date.now() - self.lastSpeechTs) / 1000;
      if (silenceSec >= 4.2 && !self.longPauseActive) {
        self.longPauseActive = true;
        self.hesitationCount += 1;
        self.onStatusChange(self.getState());
      }
    }, 800);
  };

  CIFPresenterSpeechTracker.prototype._clearPauseTimer = function () {
    if (this._pauseCheckTimer) {
      clearInterval(this._pauseCheckTimer);
      this._pauseCheckTimer = null;
    }
  };

  CIFPresenterSpeechTracker.prototype._evaluateAgainstPhrases = function (transcript, confidence) {
    var ctx = this.getContext();
    if (!ctx || !Array.isArray(ctx.phrases) || !ctx.phrases.length) return;
    if (confidence < 0.40) {
      this.status = 'LOW_CONFIDENCE';
      return; // Hold steady on low confidence — NEVER jump unexpectedly!
    }
    this.status = 'LISTENING';
    var spoken = tokenize(transcript);
    var curIdx = ctx.activePhraseIndex || 0;
    var phrases = ctx.phrases;

    var curRes = scorePhraseMatch(spoken, phrases[curIdx].en);
    // Check if current phrase reached strong completion (>= 66%) -> gently cue next phrase!
    if (curRes.score >= 0.66 && curIdx < phrases.length - 1) {
      this.completedPhrases[ctx.cueKey + '::' + curIdx] = true;
      this.onPhraseMatch(curIdx + 1, { reason: 'phrase_completed', confidence: curRes.score });
      return;
    }

    // Also detect if speaker naturally jumped ahead to next phrase (score >= 0.62)
    if (curIdx + 1 < phrases.length) {
      var nextRes = scorePhraseMatch(spoken, phrases[curIdx + 1].en);
      if (nextRes.score >= 0.62 && nextRes.score > curRes.score + 0.14) {
        if (curRes.score < 0.30) {
          this.skippedHints.push({ cueKey: ctx.cueKey, phraseIdx: curIdx, en: phrases[curIdx].en });
          if (this.skippedHints.length > 10) this.skippedHints.shift();
        }
        this.onPhraseMatch(curIdx + 1, { reason: 'following_next', confidence: nextRes.score });
      }
    }
  };

  CIFPresenterSpeechTracker.prototype.stop = function () {
    this.active = false;
    this._clearPauseTimer();
    if (this.recognition) {
      try { this.recognition.onend = null; this.recognition.stop(); } catch (_) {}
      this.recognition = null;
    }
    if (this.status !== 'UNSUPPORTED' && this.status !== 'DENIED') {
      this.status = 'OFF';
    }
    this.longPauseActive = false;
    this.onStatusChange(this.getState());
  };

  CIFPresenterSpeechTracker.prototype.resetMetrics = function () {
    this.startedTs = this.active ? Date.now() : 0;
    this.spokenWordCount = 0;
    this.estimatedWpm = 0;
    this.completedPhrases = Object.create(null);
    this.skippedHints = [];
    this.hesitationCount = 0;
    this.longPauseActive = false;
  };

  CIFPresenterSpeechTracker.prototype.getState = function () {
    return {
      supported: this.supported,
      active: this.active,
      status: this.status,
      lastTranscript: this.lastTranscript,
      lastConfidence: Math.round((this.lastConfidence || 0) * 100),
      lastError: this.lastError,
      estimatedWpm: this.estimatedWpm,
      spokenWordCount: this.spokenWordCount,
      hesitationCount: this.hesitationCount,
      longPauseActive: this.longPauseActive,
      skippedCount: this.skippedHints.length,
      privacyDisclosure: this.getPrivacyDisclosure()
    };
  };

  CIFPresenterSpeechTracker.prototype.destroy = function () {
    this.stop();
  };

  CIFPresenterSpeechTracker.scorePhraseMatch = scorePhraseMatch;
  global.CIFPresenterSpeechTracker = CIFPresenterSpeechTracker;
})(typeof window !== 'undefined' ? window : globalThis);
