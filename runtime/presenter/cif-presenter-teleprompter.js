/* ============================================================================
   CIF SLIDES REUSABLE MODULE — Adaptive Teleprompter & Runtime Smart Cue Engine
   Speaking Modes:
     - GUIDED    : Full sentence + inline difficult-word ruby + optional meaning
     - NATURAL   : Clean keywords & core talking points only (high eye contact)
     - REHEARSAL : Focused practice mode with local audio & timing analytics
   Pacing Modes (Honest by Design!):
     - MANUAL           : [DEFAULT] User taps phrase or ↑/↓ (never fakes progress!)
     - ESTIMATED_PACING : Explicitly labeled WPM timer estimate (NOT voice!)
     - VOICE_TRACKING   : Opt-in Web Speech API (OFF by default; never auto-clicks!)
   Smart Cue Action States (driven by real Audience runtime telemetry):
     WAIT | SPEAK | EMPHASIZE | HOLD | CLICK | RECOVER
   ============================================================================ */
(function (global) {
  'use strict';

  var P = global.CIFPresenterProtocol || {
    SMART_CUE: { WAIT: 'WAIT', SPEAK: 'SPEAK', EMPHASIZE: 'EMPHASIZE', HOLD: 'HOLD', CLICK: 'CLICK', RECOVER: 'RECOVER' }
  };

  function CIFPresenterTeleprompter(schema) {
    this.schema = schema;
    this.speakingMode = 'GUIDED';    // GUIDED | NATURAL | REHEARSAL
    this.pacingMode = 'MANUAL';      // MANUAL | ESTIMATED_PACING | VOICE_TRACKING
    this.targetWpm = 128;            // Used ONLY when user opts into ESTIMATED_PACING
    this.fontScale = 1.0;            // 0.85 .. 1.40

    this.activeCueKey = '';
    this.activePhraseIndex = 0;
    this.activePhraseCount = 1;
    this.phraseEnteredAtMs = Date.now();
    this.phraseAutoPaused = false;
    this.beatEnteredAtMs = Date.now();
  }

  CIFPresenterTeleprompter.prototype.setSpeakingMode = function (mode) {
    var m = String(mode || 'GUIDED').toUpperCase();
    if (m === 'GUIDED' || m === 'NATURAL' || m === 'REHEARSAL') {
      this.speakingMode = m;
    }
    return this.speakingMode;
  };

  CIFPresenterTeleprompter.prototype.setPacingMode = function (mode) {
    var m = String(mode || 'MANUAL').toUpperCase();
    if (m === 'MANUAL' || m === 'ESTIMATED_PACING' || m === 'VOICE_TRACKING') {
      this.pacingMode = m;
    }
    this.phraseEnteredAtMs = Date.now();
    return this.pacingMode;
  };

  CIFPresenterTeleprompter.prototype.setTargetWpm = function (wpm) {
    this.targetWpm = Math.max(95, Math.min(165, parseInt(wpm, 10) || 128));
    return this.targetWpm;
  };

  CIFPresenterTeleprompter.prototype.adjustFontScale = function (delta) {
    this.fontScale = Math.round(Math.max(0.85, Math.min(1.40, this.fontScale + delta)) * 100) / 100;
    return this.fontScale;
  };

  CIFPresenterTeleprompter.prototype.onCueChanged = function (cue, version) {
    var phrases = this.schema.getPhrases(cue, version);
    this.activeCueKey = cue ? cue.key : '';
    this.activePhraseIndex = 0;
    this.activePhraseCount = Math.max(1, phrases.length);
    this.beatEnteredAtMs = Date.now();
    this.phraseEnteredAtMs = Date.now();
    this.phraseAutoPaused = false;
  };

  CIFPresenterTeleprompter.prototype.setPhraseIndex = function (idx, opts) {
    var clamped = Math.max(0, Math.min(this.activePhraseCount - 1, idx));
    var changed = clamped !== this.activePhraseIndex;
    this.activePhraseIndex = clamped;
    this.phraseEnteredAtMs = Date.now();
    if (opts && opts.manualOverride && this.pacingMode === 'ESTIMATED_PACING') {
      this.phraseAutoPaused = true;
    }
    return changed;
  };

  CIFPresenterTeleprompter.prototype.nextPhrase = function () {
    return this.setPhraseIndex(this.activePhraseIndex + 1, { manualOverride: false });
  };

  CIFPresenterTeleprompter.prototype.prevPhrase = function () {
    return this.setPhraseIndex(this.activePhraseIndex - 1, { manualOverride: true });
  };

  CIFPresenterTeleprompter.prototype.estimatePhraseDurationSec = function (phrase) {
    if (!phrase) return 3.2;
    var words = global.CIFPresenterSchema ? global.CIFPresenterSchema.countWords(phrase.en) : 6;
    var speakSec = Math.max(1.8, (words / (this.targetWpm / 60)));
    var pauseAfter = Number(phrase.pauseAfterSec || 0.35);
    return speakSec + pauseAfter;
  };

  CIFPresenterTeleprompter.prototype.tickEstimatedPacing = function (cue, version, audienceState, connInfo) {
    if (this.pacingMode !== 'ESTIMATED_PACING' || this.phraseAutoPaused || !cue) return false;
    if (audienceState && audienceState.paused) return false;
    var phrases = this.schema.getPhrases(cue, version);
    if (!phrases.length || this.activePhraseIndex >= phrases.length - 1) return false;
    var waitSec = Number(cue.waitSec || 0);
    var beatElapsed = (Date.now() - this.beatEnteredAtMs) / 1000;
    if (this.activePhraseIndex === 0 && waitSec > 0.4 && beatElapsed < waitSec) return false;
    var curDur = this.estimatePhraseDurationSec(phrases[this.activePhraseIndex]);
    if (((Date.now() - this.phraseEnteredAtMs) / 1000) >= curDur) {
      this.activePhraseIndex += 1;
      this.phraseEnteredAtMs = Date.now();
      return true;
    }
    return false;
  };

  /**
   * Computes the runtime-linked Smart Cue State (WAIT | SPEAK | EMPHASIZE | HOLD | CLICK | RECOVER)
   * grounded directly in real Audience playback/connection telemetry!
   */
  CIFPresenterTeleprompter.prototype.computeSmartCue = function (cue, version, audienceState, envelope, connInfo, nextCue) {
    var conn = connInfo || {};
    var env = envelope || {};
    var st = audienceState || {};

    // 1. RECOVER — Audience disconnected or reconnecting during live session
    if (conn.connectionState === 'DISCONNECTED' || conn.connectionState === 'RECONNECTING') {
      return {
        type: P.SMART_CUE.RECOVER,
        badge: 'RECOVER',
        tone: 'recover',
        primary: conn.connectionState === 'RECONNECTING'
          ? 'Đang nối lại tín hiệu Khán giả — cứ nói tự nhiên.'
          : 'Chưa nối cửa sổ Khán giả — bấm Mở/Khôi phục để đồng bộ đúng nhịp.',
        secondary: 'Lời thoại vẫn giữ nguyên đúng Beat hiện tại.'
      };
    }

    // 2. PAUSED (Audience explicitly paused)
    if (env.playbackState === 'PAUSED' || st.paused) {
      return {
        type: P.SMART_CUE.HOLD,
        badge: 'HOLD · PAUSED',
        tone: 'hold',
        primary: 'Hình ảnh Khán giả đang tạm dừng — bấm Tiếp tục (P) khi sẵn sàng.',
        secondary: cue && cue.title ? cue.title : ''
      };
    }

    // 3. WAIT — Active reveal animation still unfolding within cue.waitSec window
    var waitSec = Number((cue && cue.waitSec) || 0);
    var elapsed = typeof env.sceneElapsedTime === 'number' && env.sceneElapsedTime > 0
      ? env.sceneElapsedTime
      : ((Date.now() - this.beatEnteredAtMs) / 1000);
    var isRevealing = (env.playbackState === 'REVEALING' || env.playbackState === 'TRANSITIONING' || (!st.narrativeComplete && env.cueProgress < 0.35));
    if (waitSec >= 0.6 && elapsed < waitSec && isRevealing) {
      var left = Math.max(0.1, waitSec - elapsed);
      return {
        type: P.SMART_CUE.WAIT,
        badge: 'WAIT · ' + left.toFixed(1) + 's',
        tone: 'wait',
        primary: 'Chờ hiệu ứng mở hình trước khi cất giọng.',
        secondary: 'Reveal ' + Math.round((env.cueProgress || 0) * 100) + '%'
      };
    }

    var phrases = this.schema.getPhrases(cue, version);
    var onLastPhrase = this.activePhraseIndex >= Math.max(0, phrases.length - 1);
    var activePhrase = phrases[this.activePhraseIndex] || null;
    var revealDone = Boolean(st.narrativeComplete) || env.playbackState === 'HOLDING';
    var intendedSec = Number((cue && (version === 'B' ? cue.intendedSpeakingSecB : cue.intendedSpeakingSecA)) || 6);
    var pauseSec = Number((cue && cue.pauseSec) || 0);

    // 4. HOLD — Deliberate emotional/visual pause beat after animation finishes
    if (revealDone && pauseSec >= 1.8 && elapsed >= intendedSec * 0.75 && elapsed < (intendedSec + pauseSec)) {
      return {
        type: P.SMART_CUE.HOLD,
        badge: 'HOLD · ' + pauseSec.toFixed(1) + 's',
        tone: 'hold',
        primary: (cue && cue.pauseGuidance) || 'Giữ khoảng lặng ngắn cho khán giả cảm nhận khung hình.',
        secondary: 'Không cần bấm vội.'
      };
    }

    // 5. CLICK — Animation complete & ready to advance to next beat!
    if (revealDone && ((onLastPhrase && elapsed >= Math.max(2.0, intendedSec * 0.8)) || elapsed >= (intendedSec + pauseSec + 1.0))) {
      return {
        type: P.SMART_CUE.CLICK,
        badge: nextCue ? 'CLICK NEXT →' : 'FINISH',
        tone: 'click',
        primary: nextCue
          ? ((cue && cue.nextAction) || ('Sẵn sàng bấm Next → sang ' + nextCue.title))
          : 'Nhịp cuối đã hoàn tất — mỉm cười cảm ơn & giữ hình cho Q&A.',
        secondary: nextCue ? ('Kế tiếp: ' + nextCue.title) : ''
      };
    }

    // 6. EMPHASIZE — Active phrase contains a highlighted emphasis word or beat stress anchor
    var hasEmph = activePhrase && /\*\*[^*]+\*\*/.test(activePhrase.enStress || activePhrase.en || '');
    if (hasEmph || (cue && cue.stress && elapsed < intendedSec * 0.7)) {
      var emphMatch = activePhrase && (activePhrase.enStress || activePhrase.en || '').match(/\*\*([^*]+)\*\*/);
      var keyWord = (emphMatch && emphMatch[1]) || (cue && cue.stress) || '';
      return {
        type: P.SMART_CUE.EMPHASIZE,
        badge: 'EMPHASIZE',
        tone: 'emphasize',
        primary: keyWord ? ('Nhấn giọng rõ: "' + keyWord + '"') : 'Nhấn rõ từ khóa in sáng.',
        secondary: revealDone ? 'Khung hình đã ổn định' : ('Hiệu ứng đang chạy · ' + Math.round((env.cueProgress || 0) * 100) + '%')
      };
    }

    // 7. SPEAK — Smooth steady speaking
    return {
      type: P.SMART_CUE.SPEAK,
      badge: 'SPEAK',
      tone: 'speak',
      primary: 'Nói chậm, rõ, tự tin theo từng cụm.',
      secondary: revealDone ? 'Màn hình đang giữ khung hình' : ('Hiệu ứng đồng bộ · ' + Math.round((env.cueProgress || 0) * 100) + '%')
    };
  };

  global.CIFPresenterTeleprompter = CIFPresenterTeleprompter;
})(typeof window !== 'undefined' ? window : globalThis);
