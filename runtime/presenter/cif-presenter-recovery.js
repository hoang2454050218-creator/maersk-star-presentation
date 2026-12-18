/* ============================================================================
   CIF SLIDES REUSABLE MODULE — Presentation Recovery System (v2.0)
   Unified Live Stage + Speaker Recovery (100% offline, NEVER resets to Beat 1):
     1. Reconnect Audience Window preserving exact active beat
     2. Resync / Restore Current Beat on Audience Stage
     3. Jump directly to any Beat (Ver A or Ver B)
     4. Toggle Audience Blackout (pure black stage curtain — zero leaked text!)
     5. Toggle Audience Audio Mute (Audience stays sole audio owner)
     6. Instant "Forgot My Line" Rescue Packet (summary, short EN line, ruby, VI, bridge)
   ============================================================================ */
(function (global) {
  'use strict';

  function CIFPresenterRecovery(schema, sync) {
    this.schema = schema;
    this.sync = sync;
    this.open = false;
    this.activeTab = 'SCRIPT'; // SCRIPT | STAGE | JUMP
  }

  CIFPresenterRecovery.prototype.toggle = function (force, tab) {
    this.open = typeof force === 'boolean' ? force : !this.open;
    if (this.open && tab) this.activeTab = tab;
    return this.open;
  };

  CIFPresenterRecovery.prototype.setTab = function (tab) {
    if (tab === 'SCRIPT' || tab === 'STAGE' || tab === 'JUMP') {
      this.activeTab = tab;
    }
    return this.activeTab;
  };

  CIFPresenterRecovery.prototype.getPacket = function (cue, version) {
    if (!cue) {
      return {
        beatNum: 1,
        beatTitle: 'Presentation',
        mainIdea: 'Giới thiệu hình ảnh trọng tâm trên màn hình.',
        en: 'Let us look at the key moment shown on screen.',
        pron: '',
        vi: 'Hãy cùng nhìn vào khoảnh khắc chính trên màn hình.',
        bridgeNext: 'And this leads us to the next step of the story.',
        bridgeNextVi: 'Và điều này dẫn sang bước tiếp theo của câu chuyện.',
        facts: [],
        chapterTitle: '',
        chapterKeywords: []
      };
    }
    var rec = cue.recovery || {};
    var ch = this.schema.getChapterByIndex(cue.chapterIndex);
    var pos = this.schema.getPosition(cue.sceneId, cue.cueId, version || 'A');
    var nextCue = pos && pos.next;

    var bridgeEn = '';
    var bridgeVi = '';
    if (nextCue) {
      var nextFirst = (nextCue.phrasesA && nextCue.phrasesA[0] && nextCue.phrasesA[0].en) || nextCue.englishScriptA || '';
      bridgeEn = 'Moving forward: "' + nextFirst + '"';
      bridgeVi = 'Bấm Next → sang Beat ' + String(pos.displayNumber + 1).padStart(2, '0') + ' (' + nextCue.title + ') và đọc câu mở đầu.';
    } else {
      bridgeEn = 'Thank you very much for listening.';
      bridgeVi = 'Nhịp cuối — mỉm cười cảm ơn và giữ hình cho phần Q&A.';
    }

    var mainIdea = cue.keywordCue
      ? (cue.keywordCue + (rec.vi ? (' — ' + rec.vi) : ''))
      : (rec.vi || cue.visualDescription || cue.title);

    return {
      beatNum: pos ? pos.displayNumber : cue.actualBeatIndex,
      beatTitle: cue.title,
      mainIdea: mainIdea,
      en: rec.en || cue.englishScriptB || cue.englishScriptA || '',
      pron: rec.pron || '',
      vi: rec.vi || '',
      bridgeNext: bridgeEn,
      bridgeNextVi: bridgeVi,
      facts: Array.isArray(rec.facts) ? rec.facts : [],
      chapterTitle: ch ? ch.title : cue.chapter,
      chapterTitleVi: ch ? ch.titleVi : cue.chapterVi,
      chapterKeywords: ch && Array.isArray(ch.keywords) ? ch.keywords : []
    };
  };

  CIFPresenterRecovery.prototype.reconnectAudiencePreservingCue = function (cue, version) {
    if (!this.sync) return { ok: false };
    var preserve = cue
      ? { sceneId: cue.sceneId, cueId: cue.cueId, beatIndex: cue.actualBeatIndex || 1, version: version || 'A' }
      : this.sync.lastKnownCue;
    return this.sync.openAudienceWindow(preserve);
  };

  CIFPresenterRecovery.prototype.resyncCurrentBeat = function (cue, version) {
    if (!this.sync) return { ok: false };
    var target = cue
      ? { sceneId: cue.sceneId, cueId: cue.cueId, beatIndex: cue.actualBeatIndex || 1, version: version || 'A' }
      : this.sync.lastKnownCue;
    return this.sync.restoreCurrentBeat(target);
  };

  global.CIFPresenterRecovery = CIFPresenterRecovery;
})(typeof window !== 'undefined' ? window : globalThis);
