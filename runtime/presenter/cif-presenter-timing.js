/* ============================================================================
   CIF SLIDES REUSABLE MODULE — Intelligent Presentation Time Coach (WP8)
   Context-aware session mode distinction:
     LIVE_PRESENTATION | FULL_REHEARSAL | CHAPTER_PRACTICE | SINGLE_BEAT_PRACTICE | FREE_SEEK
   Measures separately: speaking time, animation time, waiting time, paused time,
   replay time (excluded cleanly from full-run speaking time), and actual elapsed.
   NEVER generates false "Nhanh -1m22s" alerts during seek or single-beat practice!
   ============================================================================ */
(function (global) {
  'use strict';

  function fmtMmSs(sec) {
    var s = Math.max(0, Math.round(sec || 0));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  }

  function fmtSignedSec(sec) {
    var r = Math.round(sec || 0);
    if (r === 0) return '00s';
    var sign = r > 0 ? '+' : '−';
    var a = Math.abs(r);
    if (a < 60) return sign + String(a).padStart(2, '0') + 's';
    return sign + Math.floor(a / 60) + 'm' + String(a % 60).padStart(2, '0') + 's';
  }

  function CIFPresenterTiming(schema) {
    this.schema = schema;
    this.sessionMode = 'LIVE_PRESENTATION'; // LIVE_PRESENTATION | FULL_REHEARSAL | CHAPTER_PRACTICE | SINGLE_BEAT_PRACTICE | FREE_SEEK
    this.practiceChapterIndex = 1;
    this.practiceBeatKey = '';
    this.reset();
  }

  CIFPresenterTiming.prototype.setSessionMode = function (mode, opts) {
    var allowed = {
      LIVE_PRESENTATION: 1,
      FULL_REHEARSAL: 1,
      CHAPTER_PRACTICE: 1,
      SINGLE_BEAT_PRACTICE: 1,
      FREE_SEEK: 1
    };
    this.sessionMode = allowed[mode] ? mode : 'LIVE_PRESENTATION';
    if (opts && typeof opts.chapterIndex === 'number') this.practiceChapterIndex = opts.chapterIndex;
    if (opts && typeof opts.beatKey === 'string') this.practiceBeatKey = opts.beatKey;
    return this.sessionMode;
  };

  CIFPresenterTiming.prototype.reset = function () {
    this.started = false;
    this.paused = false;
    this.startWallMs = 0;
    this.pausedTotalMs = 0;
    this.pauseStartedMs = 0;
    this.beatEnteredWallMs = Date.now();
    this.beatPausedMs = 0;
    this.currentBeatKey = '';
    this.lastDisplayIndex = -1;
    this.inReplaySegment = false;

    // Granular separate time buckets (seconds)
    this.buckets = {
      speakingSec: 0,
      animationSec: 0,
      waitingSec: 0,
      pausedSec: 0,
      replaySec: 0
    };
    this.lastTickMs = Date.now();
    this.beatDurations = Object.create(null); // key -> active speaking+wait seconds (excludes replays!)
    this.beatReplays = Object.create(null);   // key -> count
    this.beatsVisited = Object.create(null);  // key -> true
  };

  CIFPresenterTiming.prototype.start = function (mode) {
    if (mode) this.setSessionMode(mode);
    if (this.started) {
      if (this.paused) this.setPaused(false);
      return;
    }
    var now = Date.now();
    this.started = true;
    if (!this.startWallMs) this.startWallMs = now;
    this.paused = false;
    this.startWallMs = now;
    this.pausedTotalMs = 0;
    this.pauseStartedMs = 0;
    this.beatEnteredWallMs = now;
    this.beatPausedMs = 0;
    this.lastTickMs = now;
  };

  CIFPresenterTiming.prototype.setPaused = function (isPaused) {
    var want = Boolean(isPaused);
    if (!this.started || want === this.paused) return;
    var now = Date.now();
    if (want) {
      this.paused = true;
      this.pauseStartedMs = now;
    } else {
      var delta = Math.max(0, now - this.pauseStartedMs);
      this.pausedTotalMs += delta;
      this.beatPausedMs += delta;
      this.buckets.pausedSec += delta / 1000;
      this.paused = false;
      this.pauseStartedMs = 0;
      this.lastTickMs = now;
    }
  };

  /**
   * Accumulates granular speaking / animation / waiting / replay buckets on every UI tick (250ms).
   */
  CIFPresenterTiming.prototype.sampleTick = function (cue, audienceState) {
    var now = Date.now();
    var dt = Math.min(1.0, Math.max(0, (now - this.lastTickMs) / 1000));
    this.lastTickMs = now;
    if (!this.started || dt <= 0) return;
    if (this.paused) return;
    if (this.inReplaySegment) {
      this.buckets.replaySec += dt;
      return;
    }
    var beatElapsed = this.getBeatElapsedSec(now);
    var waitSec = (cue && cue.waitSec) || 0;
    var revealSec = (cue && cue.revealSec) || 0;
    var st = audienceState || {};
    var revealDone = Boolean(st.narrativeComplete) || beatElapsed >= revealSec;
    if (waitSec > 0.3 && beatElapsed < waitSec) {
      this.buckets.waitingSec += dt;
    } else if (!revealDone) {
      this.buckets.animationSec += dt;
      this.buckets.speakingSec += dt; // speaker often speaks concurrently with reveal
    } else {
      this.buckets.speakingSec += dt;
    }
  };

  CIFPresenterTiming.prototype.syncToJump = function (sceneId, cueId, version, targetMode) {
    var now = Date.now();
    var pos = this.schema.getPosition(sceneId, cueId, version);
    var cue = pos.cue;
    if (targetMode) {
      this.setSessionMode(targetMode, { chapterIndex: cue ? cue.chapterIndex : 1, beatKey: cue ? cue.key : '' });
    } else if (this.sessionMode !== 'CHAPTER_PRACTICE' && this.sessionMode !== 'SINGLE_BEAT_PRACTICE') {
      // Seeking out-of-order enters FREE_SEEK so false ahead/behind warnings NEVER fire!
      this.setSessionMode('FREE_SEEK');
    }
    this.started = true;
    if (!this.startWallMs) this.startWallMs = now;
    this.paused = false;
    this.inReplaySegment = false;
    this.currentBeatKey = cue ? cue.key : '';
    this.lastDisplayIndex = pos.index;
    this.beatEnteredWallMs = now;
    this.beatPausedMs = 0;
    this.lastTickMs = now;
    if (cue && cue.key) this.beatsVisited[cue.key] = true;
  };

  CIFPresenterTiming.prototype.onBeatChanged = function (cueKey, isReplay, metaPos) {
    var now = Date.now();
    if (this.currentBeatKey && this.started) {
      var spent = this.getBeatElapsedSec(now);
      if (this.inReplaySegment) {
        // Replay time is isolated — NEVER inflated into primary full-run speaking time!
        this.pausedTotalMs += Math.round(spent * 1000);
      } else {
        this.beatDurations[this.currentBeatKey] = (this.beatDurations[this.currentBeatKey] || 0) + spent;
      }
    }
    if (isReplay && cueKey) {
      this.beatReplays[cueKey] = (this.beatReplays[cueKey] || 0) + 1;
      this.inReplaySegment = true;
    } else {
      this.inReplaySegment = false;
      // Detect non-sequential jump (e.g., audience jumped from Beat 01 straight to Beat 14!)
      if (metaPos && typeof metaPos.index === 'number') {
        var isFullMode = (this.sessionMode === 'LIVE_PRESENTATION' || this.sessionMode === 'FULL_REHEARSAL');
        if (isFullMode && this.lastDisplayIndex >= 0 && Math.abs(metaPos.index - this.lastDisplayIndex) > 1) {
          this.sessionMode = 'FREE_SEEK';
        } else if (isFullMode && this.lastDisplayIndex < 0 && metaPos.index > 1) {
          // Opened or joined mid-deck -> FREE_SEEK (never pretend we sped through beats 1..N in 0 seconds!)
          this.sessionMode = 'FREE_SEEK';
        }
        this.lastDisplayIndex = metaPos.index;
      }
    }
    this.currentBeatKey = cueKey || '';
    if (cueKey) this.beatsVisited[cueKey] = true;
    this.beatEnteredWallMs = now;
    this.beatPausedMs = 0;
    this.lastTickMs = now;
  };

  CIFPresenterTiming.prototype.getElapsedSec = function (nowMs) {
    if (!this.started) return 0;
    var now = nowMs || Date.now();
    var extraPause = this.paused ? Math.max(0, now - this.pauseStartedMs) : 0;
    var replayNow = this.inReplaySegment ? this.getBeatElapsedSec(now) : 0;
    return Math.max(0, (now - this.startWallMs - this.pausedTotalMs - extraPause) / 1000 - replayNow);
  };

  CIFPresenterTiming.prototype.getBeatElapsedSec = function (nowMs) {
    var now = nowMs || Date.now();
    var extraPause = this.paused ? Math.max(0, now - this.pauseStartedMs) : 0;
    return Math.max(0, (now - this.beatEnteredWallMs - this.beatPausedMs - extraPause) / 1000);
  };

  CIFPresenterTiming.prototype.getSnapshot = function (sceneId, cueId, version) {
    var now = Date.now();
    var ver = String(version || 'A').toUpperCase() === 'B' ? 'B' : 'A';
    var pos = this.schema.getPosition(sceneId, cueId, ver);
    var cue = pos.cue;
    var totalTargetSec = this.schema.getTotalTargetSec(ver);
    var hardMaxSec = (ver === 'B') ? 210 : 240;
    var currentBeatTargetSec = this.schema.getBeatTargetSec(cue, ver);
    var elapsedSec = this.getElapsedSec(now);
    var beatElapsedSec = this.getBeatElapsedSec(now);
    var plannedBeforeSec = this.schema.getPlannedElapsedBefore(sceneId, cueId, ver);
    var plannedCurrentFraction = Math.min(currentBeatTargetSec, beatElapsedSec);
    var plannedElapsedSec = this.started ? (plannedBeforeSec + plannedCurrentFraction) : plannedBeforeSec;
    var remainingAfterCurrentSec = Math.max(0, this.schema.getPlannedRemainingFrom(sceneId, cueId, ver) - currentBeatTargetSec);
    var currentBeatRemainingSec = Math.max(0, currentBeatTargetSec - beatElapsedSec);
    var remainingTargetSec = currentBeatRemainingSec + remainingAfterCurrentSec;

    // Chapter-level pacing
    var chIndex = cue ? cue.chapterIndex : 1;
    var chCues = this.schema.getChapterCues(chIndex, ver);
    var chPlannedSec = 0;
    var chActualSec = 0;
    var self = this;
    chCues.forEach(function (c) {
      chPlannedSec += self.schema.getBeatTargetSec(c, ver);
      if (self.beatDurations[c.key]) chActualSec += self.beatDurations[c.key];
      if (c.key === (cue && cue.key) && self.started && !self.inReplaySegment) chActualSec += beatElapsedSec;
    });

    // Context-aware pacing evaluation by Session Mode!
    var isFullTrack = (this.sessionMode === 'LIVE_PRESENTATION' || this.sessionMode === 'FULL_REHEARSAL');
    var estimatedFinishSec = (this.started && isFullTrack) ? (elapsedSec + remainingTargetSec) : totalTargetSec;
    var deltaSec = (this.started && isFullTrack) ? (estimatedFinishSec - totalTargetSec) : 0;

    var modeLabels = {
      LIVE_PRESENTATION: 'TRÌNH CHIẾU',
      FULL_REHEARSAL: 'TẬP TOÀN BÀI',
      CHAPTER_PRACTICE: 'TẬP CHƯƠNG ' + chIndex,
      SINGLE_BEAT_PRACTICE: 'TẬP NHỊP #' + String(pos.displayNumber).padStart(2, '0'),
      FREE_SEEK: 'XEM TỰ DO'
    };

    var level = 'ON_TRACK';
    var statusLabelVi = 'Đúng tiến độ';
    var deltaDisplay = '00s';
    var adviceVi = '';

    if (!this.started) {
      level = 'IDLE';
      statusLabelVi = 'Sẵn sàng';
      deltaDisplay = 'Mục tiêu ' + fmtMmSs(totalTargetSec);
    } else if (this.sessionMode === 'FREE_SEEK') {
      // NEVER complain about full-deck delta when seeking freely!
      level = 'SEEK';
      statusLabelVi = 'Xem tự do';
      deltaDisplay = 'Nhịp ' + Math.floor(beatElapsedSec) + 's/' + currentBeatTargetSec + 's';
      adviceVi = (cue && cue.pauseSec >= 2.0)
        ? 'Giữ khoảng lặng cho cảnh này.'
        : '';
    } else if (this.sessionMode === 'SINGLE_BEAT_PRACTICE') {
      var bDiff = beatElapsedSec - currentBeatTargetSec;
      deltaDisplay = Math.floor(beatElapsedSec) + 's / ' + currentBeatTargetSec + 's';
      if (bDiff > 3.5) {
        level = 'SLIGHTLY_BEHIND';
        statusLabelVi = 'Hơi dài cho nhịp này';
        adviceVi = 'Nhịp này đang dài hơn mục tiêu — thử dùng ý chính gọn hơn.';
      } else {
        level = 'ON_TRACK';
        statusLabelVi = 'Đúng nhịp mục tiêu';
        adviceVi = (cue && cue.pauseSec >= 2.0) ? 'Giữ khoảng lặng cho cảnh này.' : 'Đang đúng tiến độ nhịp này.';
      }
    } else if (this.sessionMode === 'CHAPTER_PRACTICE') {
      var chDiff = chActualSec - chPlannedSec;
      deltaDisplay = 'Ch.' + chIndex + ': ' + Math.floor(chActualSec) + 's/' + Math.round(chPlannedSec) + 's';
      if (chDiff > 8) {
        level = 'SLIGHTLY_BEHIND';
        statusLabelVi = 'Chương hơi chậm';
        adviceVi = 'Chương này chậm hơn mục tiêu — có thể rút gọn câu nối ở nhịp sau.';
      } else {
        level = 'ON_TRACK';
        statusLabelVi = 'Chương đúng tiến độ';
        adviceVi = 'Đang đúng tiến độ chương ' + chIndex + '.';
      }
    } else {
      // FULL_REHEARSAL or LIVE_PRESENTATION
      deltaDisplay = fmtSignedSec(deltaSec);
      if (estimatedFinishSec > hardMaxSec) {
        level = 'AT_RISK';
        statusLabelVi = 'Cần rút gọn nhẹ';
        adviceVi = 'Dự báo ' + fmtMmSs(estimatedFinishSec) + ' (ước tính) — nếu cần rút ngắn, sử dụng ý chính ở nhịp tới.';
      } else if (deltaSec >= 9) {
        level = 'SLIGHTLY_BEHIND';
        statusLabelVi = 'Hơi chậm nhẹ';
        adviceVi = 'Dự báo chậm ' + fmtSignedSec(deltaSec) + ' (ước tính) — giữ câu gọn, không cần nói gấp.';
      } else if (deltaSec <= -14 && pos.displayNumber >= 5) {
        level = 'AHEAD';
        statusLabelVi = 'Có thể chậm hơn chút';
        adviceVi = 'Có thể nói chậm hơn một chút — hít thở đều và giữ khoảng lặng cảm xúc.';
      } else {
        level = 'ON_TRACK';
        statusLabelVi = 'Đang đúng tiến độ';
        adviceVi = (cue && cue.pauseSec >= 2.0) ? 'Giữ khoảng lặng cho cảnh này.' : '';
      }
    }

    return {
      started: this.started,
      paused: this.paused,
      sessionMode: this.sessionMode,
      sessionModeLabelVi: modeLabels[this.sessionMode] || 'TRÌNH CHIẾU',
      isFullTrack: isFullTrack,
      inReplaySegment: this.inReplaySegment,
      version: ver,
      elapsedSec: elapsedSec,
      elapsedText: fmtMmSs(elapsedSec),
      plannedElapsedSec: plannedElapsedSec,
      plannedElapsedText: fmtMmSs(plannedElapsedSec),
      deltaSec: deltaSec,
      deltaText: deltaDisplay,
      beatElapsedSec: beatElapsedSec,
      currentBeatTargetSec: currentBeatTargetSec,
      remainingTargetSec: remainingTargetSec,
      remainingText: fmtMmSs(remainingTargetSec),
      totalTargetSec: totalTargetSec,
      totalTargetText: fmtMmSs(totalTargetSec),
      hardMaxSec: hardMaxSec,
      estimatedFinishSec: estimatedFinishSec,
      estimatedFinishText: isFullTrack ? ('Dự báo ' + fmtMmSs(estimatedFinishSec)) : (modeLabels[this.sessionMode] || 'Tự do'),
      chapterIndex: chIndex,
      chapterPlannedSec: chPlannedSec,
      chapterActualSec: chActualSec,
      buckets: {
        speakingSec: Math.round(this.buckets.speakingSec * 10) / 10,
        animationSec: Math.round(this.buckets.animationSec * 10) / 10,
        waitingSec: Math.round(this.buckets.waitingSec * 10) / 10,
        pausedSec: Math.round(this.buckets.pausedSec * 10) / 10,
        replaySec: Math.round(this.buckets.replaySec * 10) / 10
      },
      beatsVisitedCount: Object.keys(this.beatsVisited).length,
      level: level,
      statusLabelVi: statusLabelVi,
      adviceVi: adviceVi
    };
  };

  CIFPresenterTiming.prototype.getSessionBreakdown = function (version) {
    var ver = String(version || 'A').toUpperCase() === 'B' ? 'B' : 'A';
    var seq = this.schema.getSequence(ver);
    var now = Date.now();
    var self = this;
    var beatStats = seq.map(function (c) {
      var activeNow = (c.key === self.currentBeatKey && self.started && !self.inReplaySegment) ? self.getBeatElapsedSec(now) : 0;
      var actual = (self.beatDurations[c.key] || 0) + activeNow;
      var target = self.schema.getBeatTargetSec(c, ver);
      return {
        key: c.key,
        beatIndex: c.actualBeatIndex,
        title: c.title,
        chapterIndex: c.chapterIndex,
        chapter: c.chapter,
        targetSec: target,
        actualSec: Math.round(actual * 10) / 10,
        overSec: Math.round((actual - target) * 10) / 10,
        replays: self.beatReplays[c.key] || 0,
        visited: Boolean(self.beatsVisited[c.key])
      };
    });
    var chaptersMap = Object.create(null);
    beatStats.forEach(function (bs) {
      if (!chaptersMap[bs.chapterIndex]) {
        chaptersMap[bs.chapterIndex] = { chapterIndex: bs.chapterIndex, chapter: bs.chapter, targetSec: 0, actualSec: 0 };
      }
      chaptersMap[bs.chapterIndex].targetSec += bs.targetSec;
      chaptersMap[bs.chapterIndex].actualSec += bs.actualSec;
    });
    var chapterStats = Object.keys(chaptersMap).sort(function (a, b) { return Number(a) - Number(b); }).map(function (k) {
      var it = chaptersMap[k];
      it.actualSec = Math.round(it.actualSec * 10) / 10;
      return it;
    });
    return {
      sessionMode: this.sessionMode,
      totalDurationSec: Math.round(this.getElapsedSec(now) * 10) / 10,
      targetTotalSec: this.schema.getTotalTargetSec(ver),
      version: ver,
      beatsCompleted: beatStats.filter(function (b) { return b.visited; }).length,
      totalBeats: seq.length,
      buckets: {
        speakingSec: Math.round(this.buckets.speakingSec * 10) / 10,
        animationSec: Math.round(this.buckets.animationSec * 10) / 10,
        waitingSec: Math.round(this.buckets.waitingSec * 10) / 10,
        pausedSec: Math.round(this.buckets.pausedSec * 10) / 10,
        replaySec: Math.round(this.buckets.replaySec * 10) / 10
      },
      chapters: chapterStats,
      beats: beatStats,
      overTargetBeats: beatStats.filter(function (b) { return b.actualSec > 0 && b.overSec >= 2.5; }),
      replayedBeats: beatStats.filter(function (b) { return b.replays > 0; })
    };
  };

  CIFPresenterTiming.fmtMmSs = fmtMmSs;
  CIFPresenterTiming.fmtSignedSec = fmtSignedSec;
  global.CIFPresenterTiming = CIFPresenterTiming;
})(typeof window !== 'undefined' ? window : globalThis);
