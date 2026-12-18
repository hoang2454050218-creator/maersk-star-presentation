/* ============================================================================
   CIF SLIDES REUSABLE MODULE — Smart 6-Mode Rehearsal & Honest History Engine (WP11)
   Modes:
     RUN        — Full Run / Chapter Practice / Beat Practice / Memory Practice
     TRANSITION — Practice exact closing phrase of Beat N -> click -> opening of Beat N+1
     VOCAB      — Difficult terminology & Danish proper-name pronunciation lab
     QA         — Lecturer Q&A preparation with trap-question highlights
     REPORT     — Local rehearsal history, time allocation, self-reported confidence,
                  optional speech-tracking alignment stats, JSON export & reset
   Explicitly discloses NO automated spoken pronunciation scoring. 100% localStorage.
   ============================================================================ */
(function (global) {
  'use strict';

  function CIFPresenterRehearsal(schema, timing) {
    this.schema = schema;
    this.timing = timing;
    this.projectId = (schema.getMeta() && schema.getMeta().projectId) || 'default';
    this.storageKey = 'cif-rehearsal-stats:' + this.projectId;
    this.activeTab = 'RUN'; // RUN | TRANSITION | VOCAB | QA | REPORT
    this.practiceMode = 'FULL_RUN'; // FULL_RUN | CHAPTER | BEAT | MEMORY
    this.memoryStage = 0; // 0: Full | 1: Hide Meaning | 2: Hide Pronunciation | 3: Keywords Only
    this.qaIndex = 0;
    this.qaAnswerVisible = false;
    this.transitionIndex = 0;
    this.selfConfidence = 3; // 1..5 self-reported speaker confidence
    this.history = this._loadHistory();
  }

  CIFPresenterRehearsal.prototype._loadHistory = function () {
    try {
      var raw = global.localStorage.getItem(this.storageKey);
      var parsed = raw ? JSON.parse(raw) : null;
      if (parsed && Array.isArray(parsed.sessions)) {
        if (!parsed.flaggedBeats || typeof parsed.flaggedBeats !== 'object') parsed.flaggedBeats = {};
        return parsed;
      }
    } catch (_) {}
    return { sessions: [], flaggedBeats: {} };
  };

  CIFPresenterRehearsal.prototype._saveHistory = function () {
    try {
      global.localStorage.setItem(this.storageKey, JSON.stringify(this.history));
    } catch (_) {}
  };

  CIFPresenterRehearsal.prototype.setPracticeMode = function (mode) {
    var m = String(mode || 'FULL_RUN').toUpperCase();
    if (m === 'FULL_RUN' || m === 'CHAPTER' || m === 'BEAT' || m === 'MEMORY') {
      this.practiceMode = m;
    }
    return this.practiceMode;
  };

  CIFPresenterRehearsal.prototype.setMemoryStage = function (stage) {
    this.memoryStage = Math.max(0, Math.min(3, parseInt(stage, 10) || 0));
    return this.memoryStage;
  };

  CIFPresenterRehearsal.prototype.setSelfConfidence = function (score) {
    this.selfConfidence = Math.max(1, Math.min(5, parseInt(score, 10) || 3));
    return this.selfConfidence;
  };

  CIFPresenterRehearsal.prototype.toggleFlagBeat = function (cue) {
    if (!cue || !cue.key) return false;
    if (!this.history.flaggedBeats) this.history.flaggedBeats = {};
    if (this.history.flaggedBeats[cue.key]) {
      delete this.history.flaggedBeats[cue.key];
      this._saveHistory();
      return false;
    }
    this.history.flaggedBeats[cue.key] = {
      key: cue.key,
      beatIndex: cue.actualBeatIndex || cue.beatNumber || 1,
      title: cue.title || cue.cueId,
      ts: Date.now()
    };
    this._saveHistory();
    return true;
  };

  CIFPresenterRehearsal.prototype.isBeatFlagged = function (key) {
    return Boolean(this.history && this.history.flaggedBeats && this.history.flaggedBeats[key]);
  };

  CIFPresenterRehearsal.prototype.getFlaggedList = function () {
    var map = (this.history && this.history.flaggedBeats) || {};
    return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return a.beatIndex - b.beatIndex; });
  };

  CIFPresenterRehearsal.prototype.getTransitionPairs = function (version) {
    var seq = this.schema.getSequence(version);
    var pairs = [];
    for (var i = 0; i < seq.length - 1; i++) {
      var a = seq[i];
      var b = seq[i + 1];
      var pa = this.schema.getPhrases(a, version);
      var pb = this.schema.getPhrases(b, version);
      pairs.push({
        index: i,
        fromNum: i + 1,
        toNum: i + 2,
        fromCue: a,
        toCue: b,
        closingPhrase: pa[pa.length - 1] || { en: a.englishScriptA, pron: '', vi: '' },
        openingPhrase: pb[0] || { en: b.englishScriptA, pron: '', vi: '' },
        clickHint: a.nextAction || ('Bấm → sang Beat ' + String(i + 2).padStart(2, '0'))
      });
    }
    return pairs;
  };

  CIFPresenterRehearsal.prototype.resetStats = function () {
    this.history = { sessions: [], flaggedBeats: {} };
    this._saveHistory();
    if (this.timing) this.timing.reset();
  };

  CIFPresenterRehearsal.prototype.exportJson = function () {
    return JSON.stringify({
      exportedAt: new Date().toISOString(),
      projectId: this.projectId,
      note: 'Local rehearsal log (timing, replays, self-flagged difficult beats, self-reported confidence). Does NOT contain automated phoneme scoring.',
      flaggedBeats: this.getFlaggedList(),
      sessions: this.history.sessions || []
    }, null, 2);
  };

  CIFPresenterRehearsal.prototype.recordSession = function (version, speechMetrics) {
    if (!this.timing) return null;
    var snap = this.timing.getSessionBreakdown(version);
    if (snap.totalDurationSec < 2) return snap;
    var entry = Object.assign({
      ts: Date.now(),
      dateText: new Date().toLocaleString(),
      selfConfidence: this.selfConfidence,
      flaggedCount: this.getFlaggedList().length,
      speechTelemetry: (speechMetrics && speechMetrics.spokenWordCount >= 8)
        ? { estimatedWpm: speechMetrics.estimatedWpm, spokenWordCount: speechMetrics.spokenWordCount, hesitationCount: speechMetrics.hesitationCount }
        : null
    }, snap);
    this.history.sessions.unshift(entry);
    if (this.history.sessions.length > 25) this.history.sessions = this.history.sessions.slice(0, 25);
    this._saveHistory();
    return entry;
  };

  CIFPresenterRehearsal.prototype.getLatestReport = function (version) {
    var live = this.timing ? this.timing.getSessionBreakdown(version) : null;
    var source = (live && live.totalDurationSec >= 2)
      ? live
      : (this.history.sessions[0] || live);
    if (!source) return null;

    var priorities = [];
    this.getFlaggedList().forEach(function (f) {
      priorities.push({
        beatIndex: f.beatIndex,
        title: f.title,
        reason: '★ Bạn đã tự đánh dấu nhịp này cần luyện lại.'
      });
    });
    (source.overTargetBeats || []).slice().sort(function (a, b) { return b.overSec - a.overSec; }).slice(0, 4).forEach(function (b) {
      if (!priorities.some(function (p) { return p.beatIndex === b.beatIndex; })) {
        priorities.push({
          beatIndex: b.beatIndex,
          title: b.title,
          reason: 'Vượt mục tiêu +' + b.overSec.toFixed(1) + 's (' + b.actualSec.toFixed(1) + 's / ' + b.targetSec + 's) — tập gọn nhịp nói.'
        });
      }
    });
    (source.replayedBeats || []).forEach(function (b) {
      if (!priorities.some(function (p) { return p.beatIndex === b.beatIndex; })) {
        priorities.push({
          beatIndex: b.beatIndex,
          title: b.title,
          reason: 'Đã phát lại ' + b.replays + ' lần trong buổi tập — nên đọc thêm 2 lượt.'
        });
      }
    });

    return {
      source: source,
      priorities: priorities,
      flaggedCount: this.getFlaggedList().length,
      sessionCount: this.history.sessions.length,
      sessions: this.history.sessions.slice(0, 8),
      selfConfidence: this.selfConfidence,
      honestyNotice: 'Báo cáo đo trực tiếp thời lượng nói, tạm dừng, phát lại, nhịp tự đánh dấu và độ tự tin bạn tự chấm. Hệ thống KHÔNG tự chấm điểm phát âm từng âm vị.'
    };
  };

  global.CIFPresenterRehearsal = CIFPresenterRehearsal;
})(typeof window !== 'undefined' ? window : globalThis);
