/* ============================================================================
   CIF SLIDES REUSABLE MODULE — Presenter Schema & Canonical Cue Resolver
   Resolves presentation beats strictly by stable sceneId::cueId keys.
   Supports Version A/B sequences, honest word counts, and generic fallback.
   ============================================================================ */
(function (global) {
  'use strict';

  function makeKey(sceneId, cueId) {
    return String(sceneId || '') + '::' + String(cueId || '');
  }

  function countWords(text) {
    var clean = String(text || '').replace(/\[[^\]]+\]/g, '');
    var m = clean.match(/[A-Za-z0-9ÆæØø'-]+/g);
    return m ? m.length : 0;
  }

  function buildFallbackData(manifest) {
    var m = manifest || {};
    var scenes = Array.isArray(m.scenes) ? m.scenes : [];
    var cues = scenes.map(function (sc, idx) {
      var sid = sc.scene_id || ('scene-' + (idx + 1));
      var cid = 'cue-01';
      var en = sc.main_message || sc.title || ('Scene ' + (idx + 1));
      return {
        key: makeKey(sid, cid),
        sceneId: sid,
        cueId: cid,
        chapterIndex: idx + 1,
        chapter: sc.chapter || sc.title || ('Scene ' + (idx + 1)),
        chapterVi: sc.title || '',
        title: sc.title || ('Scene ' + (idx + 1)),
        keywordCue: sc.title || '',
        actualBeatIndex: idx + 1,
        versionA: true,
        versionB: true,
        verBIndex: idx + 1,
        englishScriptA: en,
        englishScriptB: en,
        wordCountA: countWords(en),
        wordCountB: countWords(en),
        phrasesA: [{ id: 'p1', en: en, enStress: en, pron: '', vi: '', pauseAfterSec: 0.5, pauseLabel: '' }],
        phrasesB: [{ id: 'p1', en: en, enStress: en, pron: '', vi: '', pauseAfterSec: 0.5, pauseLabel: '' }],
        stress: '',
        visualDescription: sc.narrative_role || '',
        actionSummary: '[CLICK] → [SPEAK] → [NEXT]',
        revealSec: 2.0,
        waitSec: 0.5,
        pauseSec: 0.5,
        intendedSpeakingSecA: Math.max(3, Math.round(countWords(en) / 2.1)),
        intendedSpeakingSecB: Math.max(3, Math.round(countWords(en) / 2.1)),
        targetDurationA: sc.duration_sec || 10,
        targetDurationB: sc.duration_sec || 10,
        nextAction: 'Press → to advance.',
        pauseGuidance: '',
        recovery: { en: en, pron: '', vi: '', facts: [] },
        difficultVocabulary: [],
        thumb: ''
      };
    });
    return {
      schemaVersion: 'cif-presenter-data/fallback',
      projectId: m.project_id || m.slug || 'default',
      deckTitle: m.title || 'CIF Presentation',
      examDate: '',
      frozenCommit: '',
      timing: {
        versionA: { beats: cues.length, wordCount: cues.reduce(function (a, c) { return a + c.wordCountA; }, 0), targetSec: cues.reduce(function (a, c) { return a + c.targetDurationA; }, 0), hardMaxSec: 240 },
        versionB: { beats: cues.length, wordCount: cues.reduce(function (a, c) { return a + c.wordCountB; }, 0), targetSec: cues.reduce(function (a, c) { return a + c.targetDurationB; }, 0), hardMaxSec: 210, skippedKeys: [] }
      },
      pronunciationDisclosure: { vi: '', en: '' },
      pronunciationAuditLog: [],
      chapters: scenes.map(function (sc, idx) {
        return { index: idx + 1, id: 'ch-' + (idx + 1), title: sc.chapter || sc.title || ('Scene ' + (idx + 1)), titleVi: '', sceneId: sc.scene_id, keywords: [sc.main_message || sc.title || ''] };
      }),
      cues: cues,
      lexicon: [],
      qaBank: []
    };
  }

  function CIFPresenterSchema(rawData, manifest) {
    this.data = (rawData && Array.isArray(rawData.cues) && rawData.cues.length > 0)
      ? rawData
      : buildFallbackData(manifest);
    this.byKey = Object.create(null);
    this.byCueId = Object.create(null);
    this.byScene = Object.create(null);
    var self = this;
    this.data.cues.forEach(function (c) {
      var k = c.key || makeKey(c.sceneId, c.cueId);
      c.key = k;
      self.byKey[k] = c;
      if (c.cueId) self.byCueId[c.cueId] = c;
      if (!self.byScene[c.sceneId]) self.byScene[c.sceneId] = [];
      self.byScene[c.sceneId].push(c);
    });
  }

  CIFPresenterSchema.prototype.getMeta = function () {
    return this.data;
  };

  CIFPresenterSchema.prototype.getSequence = function (version) {
    var isB = String(version || 'A').toUpperCase() === 'B';
    return this.data.cues.filter(function (c) { return isB ? Boolean(c.versionB) : Boolean(c.versionA); });
  };

  CIFPresenterSchema.prototype.getCue = function (sceneId, cueId) {
    var k = makeKey(sceneId, cueId);
    if (this.byKey[k]) return this.byKey[k];
    if (cueId && this.byCueId[cueId]) return this.byCueId[cueId];
    if (sceneId && this.byScene[sceneId] && this.byScene[sceneId][0]) return this.byScene[sceneId][0];
    return this.data.cues[0] || null;
  };

  CIFPresenterSchema.prototype.getPosition = function (sceneId, cueId, version) {
    var seq = this.getSequence(version);
    var cue = this.getCue(sceneId, cueId);
    var idx = -1;
    if (cue) {
      for (var i = 0; i < seq.length; i++) {
        if (seq[i].key === cue.key) { idx = i; break; }
      }
    }
    if (idx < 0 && cue) {
      // Cue is skipped in Ver B (e.g. #13 or #18) — find closest active beat cleanly
      for (var j = 0; j < seq.length; j++) {
        if (seq[j].actualBeatIndex >= cue.actualBeatIndex) { idx = j; break; }
      }
      if (idx < 0) idx = seq.length - 1;
    }
    if (idx < 0) idx = 0;
    return {
      version: String(version || 'A').toUpperCase() === 'B' ? 'B' : 'A',
      index: idx,
      displayNumber: idx + 1,
      total: seq.length,
      cue: seq[idx] || cue,
      prev: idx > 0 ? seq[idx - 1] : null,
      next: idx < seq.length - 1 ? seq[idx + 1] : null,
      sequence: seq
    };
  };

  CIFPresenterSchema.prototype.getPhrases = function (cue, version) {
    if (!cue) return [];
    var isB = String(version || 'A').toUpperCase() === 'B';
    var arr = (isB && Array.isArray(cue.phrasesB) && cue.phrasesB.length > 0) ? cue.phrasesB : cue.phrasesA;
    return Array.isArray(arr) ? arr : [];
  };

  CIFPresenterSchema.prototype.getBeatTargetSec = function (cue, version) {
    if (!cue) return 8;
    var isB = String(version || 'A').toUpperCase() === 'B';
    return isB ? (cue.targetDurationB || cue.targetDurationA || 8) : (cue.targetDurationA || 8);
  };

  CIFPresenterSchema.prototype.getPlannedElapsedBefore = function (sceneId, cueId, version) {
    var pos = this.getPosition(sceneId, cueId, version);
    var sum = 0;
    for (var i = 0; i < pos.index; i++) {
      sum += this.getBeatTargetSec(pos.sequence[i], pos.version);
    }
    return sum;
  };

  CIFPresenterSchema.prototype.getPlannedRemainingFrom = function (sceneId, cueId, version) {
    var pos = this.getPosition(sceneId, cueId, version);
    var sum = 0;
    for (var i = pos.index; i < pos.sequence.length; i++) {
      sum += this.getBeatTargetSec(pos.sequence[i], pos.version);
    }
    return sum;
  };

  CIFPresenterSchema.prototype.getTotalTargetSec = function (version) {
    var seq = this.getSequence(version);
    var self = this;
    return seq.reduce(function (acc, c) { return acc + self.getBeatTargetSec(c, version); }, 0);
  };

  CIFPresenterSchema.prototype.getChapterByIndex = function (chIdx) {
    var list = this.data.chapters || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].index === chIdx) return list[i];
    }
    return list[0] || null;
  };

  CIFPresenterSchema.prototype.getChapterCues = function (chIdx, version) {
    return this.getSequence(version).filter(function (c) { return c.chapterIndex === chIdx; });
  };

  CIFPresenterSchema.prototype.verifyIntegrity = function () {
    var seqA = this.getSequence('A');
    var seqB = this.getSequence('B');
    var wordsA = seqA.reduce(function (a, c) { return a + countWords(c.englishScriptA); }, 0);
    var wordsB = seqB.reduce(function (a, c) { return a + countWords(c.englishScriptB); }, 0);
    var secA = this.getTotalTargetSec('A');
    var secB = this.getTotalTargetSec('B');
    return {
      ok: seqA.length > 0 && seqB.length > 0,
      versionABeats: seqA.length,
      versionBBeats: seqB.length,
      versionAWords: wordsA,
      versionBWords: wordsB,
      versionASec: secA,
      versionBSec: secB
    };
  };

  CIFPresenterSchema.makeKey = makeKey;
  CIFPresenterSchema.countWords = countWords;
  global.CIFPresenterSchema = CIFPresenterSchema;
})(typeof window !== 'undefined' ? window : globalThis);
