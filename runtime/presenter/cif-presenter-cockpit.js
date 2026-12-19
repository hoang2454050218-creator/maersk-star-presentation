/* ============================================================================
   CIF PRESENTER INTELLIGENCE STUDIO — Broadcast Control Controller (v2.0)
   4-Zone Calm Architecture answering all 7 Live Presenter Questions at 1 glance:
     1. What is the audience seeing right now?  -> 46% 16:9 Confidence Monitor
     2. Which beat is active right now?         -> Audience-authoritative beat badge
     3. Is animation revealing/playing/holding? -> Live Effect Telemetry strip
     4. What exact English sentence do I say?   -> Clean Teleprompter stage
     5. How do I pronounce difficult words?     -> Inline ruby under difficult words
     6. When to wait, emphasize, hold, click?   -> Runtime-linked Smart Cue strip
     7. What if I forget or lose connection?    -> 1-click non-resetting Recovery
   ============================================================================ */
(function (global) {
  'use strict';

  function shouldActivate() {
    if (global.__CIF_FORCE_COCKPIT__) return true;
    try {
      var role = new URLSearchParams(global.location.search).get('role');
      return role === 'presenter-console';
    } catch (_) {
      return false;
    }
  }
  if (!shouldActivate()) return;

  function esc(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function pad2(n) { return String(Math.max(0, n | 0)).padStart(2, '0'); }

  function boot() {
    var rawData = global.CIF_PRESENTER_DATA || null;
    if (!rawData && !global.CIFPresenterSchema) return;

    var schema = new global.CIFPresenterSchema(rawData, null);
    var sync = new global.CIFPresenterSync({
      projectId: (schema.getMeta() && schema.getMeta().projectId) || 'default'
    });
    var monitor = new global.CIFPresenterMonitor({ sync: sync });
    var pron = new global.CIFPresenterPronunciation(schema);
    var timing = new global.CIFPresenterTiming(schema);
    var tele = new global.CIFPresenterTeleprompter(schema);
    var speech = new global.CIFPresenterSpeechTracker({});
    var coach = new global.CIFPresenterCoach();
    var recovery = new global.CIFPresenterRecovery(schema, sync);
    var rehearsal = new global.CIFPresenterRehearsal(schema, timing);

    var defaultMode = String(global.__CIF_DEFAULT_APP_MODE__ || 'live').toLowerCase();
    var startInRehearsal = defaultMode === 'rehearsal';
    tele.setSpeakingMode(startInRehearsal ? 'REHEARSAL' : 'GUIDED');
    coach.setLiveMode(!startInRehearsal);
    timing.setSessionMode(startInRehearsal ? 'FULL_REHEARSAL' : 'LIVE_PRESENTATION');

    // Load persisted user preferences (safe defaults!)
    var PREF_KEY = 'cif-presenter-studio-v2-prefs';
    var prefs = {};
    try { prefs = JSON.parse(global.localStorage.getItem(PREF_KEY) || '{}') || {}; } catch (_) {}
    if (prefs.pronMode) pron.setMode(prefs.pronMode);
    if (typeof prefs.showVi === 'boolean') pron.setShowVi(prefs.showVi);
    if (typeof prefs.fontScale === 'number') { tele.fontScale = Math.max(0.85, Math.min(1.4, prefs.fontScale)); }
    if (typeof prefs.leftPct === 'number') {
      document.documentElement.style.setProperty('--pc-left-pct', Math.max(36, Math.min(58, prefs.leftPct)) + '%');
    }

    function savePrefs() {
      try {
        global.localStorage.setItem(PREF_KEY, JSON.stringify({
          pronMode: pron.mode,
          showVi: pron.showVi,
          fontScale: tele.fontScale,
          leftPct: parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pc-left-pct')) || 46
        }));
      } catch (_) {}
    }

    // Core Studio State (Audience is authoritative when connected!)
    var initialCue = (sync.lastKnownCue && schema.getCue(sync.lastKnownCue.sceneId, sync.lastKnownCue.cueId)) || schema.getSequence('A')[0];
    var app = {
      version: (sync.lastKnownCue && sync.lastKnownCue.version === 'B') ? 'B' : 'A',
      sceneId: initialCue ? initialCue.sceneId : '',
      cueId: initialCue ? initialCue.cueId : '',
      audienceState: sync.lastAudienceState || null,
      envelope: sync.lastEnvelope || null,
      connInfo: sync.getConnectionInfo(),
      settingsOpen: false,
      wizardOpen: false,
      confirmVersionTarget: null, // 'A' | 'B' | null
      lexSearch: '',
      pendingNavLabel: '',
      statusToast: ''
    };

    if (initialCue) {
      tele.onCueChanged(initialCue, app.version);
      monitor.setFallbackThumb(initialCue.thumb || '');
    }

    function getCurrentPos() {
      return schema.getPosition(app.sceneId, app.cueId, app.version);
    }

    // Bind speech tracker context
    speech.getContext = function () {
      var pos = getCurrentPos();
      return {
        cueKey: pos.cue ? pos.cue.key : '',
        phrases: schema.getPhrases(pos.cue, app.version),
        activePhraseIndex: tele.activePhraseIndex
      };
    };
    speech.onPhraseMatch = function (nextIdx) {
      if (tele.pacingMode === 'VOICE_TRACKING') {
        if (tele.setPhraseIndex(nextIdx, { manualOverride: false })) {
          renderScriptArea();
          renderSmartCue();
        }
      }
    };
    speech.onStatusChange = function () {
      renderSmartCue();
      if (app.settingsOpen) renderSettingsDrawer();
    };
    coach.onChange = function () {
      if (tele.speakingMode === 'REHEARSAL') renderScriptArea();
    };

    // =========================================================================
    // MOUNT BROADCAST 4-ZONE SHELL
    // =========================================================================
    var existing = document.getElementById('cif-studio-root');
    if (existing) existing.remove();

    var root = document.createElement('div');
    root.id = 'cif-studio-root';
    root.innerHTML = [
      // A. TOP STATUS BAR
      '<header class="pc-topbar" role="banner">',
      '  <div class="pc-top-left">',
      '    <span class="pc-beat-pill" data-el="beat-pill">01 / 26 <span class="pc-ver-chip" data-el="ver-chip">Ver A</span></span>',
      '    <span class="pc-chapter-label" data-el="chapter-label">CHAPTER 01</span>',
      '  </div>',
      '  <div class="pc-top-center" title="Thời gian thực tế / Mục tiêu">',
      '    <span class="pc-timer-val" data-el="timer-val">00:00</span>',
      '    <span class="pc-timer-target" data-el="timer-target">/ 03:40</span>',
      '    <span class="pc-timer-status" data-el="timer-status" data-level="IDLE">Sẵn sàng</span>',
      '  </div>',
      '  <div class="pc-top-right">',
      '    <button type="button" class="pc-conn-pill" data-el="conn-pill" data-action="open-wizard" data-conn="CONNECTING" title="Trạng thái 2 Màn hình & Hướng dẫn thiết lập">',
      '      <span class="pc-conn-dot"></span>',
      '      <span data-el="conn-text">Connecting…</span>',
      '    </button>',
      '    <div class="pc-mode-seg" role="tablist" aria-label="Speaking mode">',
      '      <button type="button" class="pc-mode-btn" data-action="mode" data-mode="GUIDED">Guided</button>',
      '      <button type="button" class="pc-mode-btn" data-action="mode" data-mode="NATURAL">Natural</button>',
      '      <button type="button" class="pc-mode-btn" data-action="mode" data-mode="REHEARSAL">Rehearsal</button>',
      '    </div>',
      '    <button type="button" class="pc-icon-btn" data-action="toggle-settings" aria-label="Cài đặt">⚙ Cài đặt</button>',
      '  </div>',
      '  <div class="pc-topbar-progress" data-el="top-progress" style="width:4%"></div>',
      '</header>',

      // MAIN WORKSPACE SPLIT
      '<main class="pc-main">',
      // B. LEFT WORKSPACE — 46% 16:9 AUDIENCE CONFIDENCE MONITOR
      '  <section class="pc-left" aria-label="Audience Confidence Monitor">',
      '    <div class="pc-mon-header">',
      '      <div class="pc-mon-title-row">',
      '        <span class="pc-section-kicker">Audience Stage</span>',
      '        <span class="pc-source-badge" data-el="source-badge" data-tone="static">STATIC PREVIEW</span>',
      '      </div>',
      '      <div class="pc-mon-actions">',
      '        <button type="button" class="pc-mini-btn" data-action="toggle-monitor-focus" data-el="focus-mon-btn" title="Phóng to màn hình giám sát">⤢ Focus</button>',
      '      </div>',
      '    </div>',

      '    <div class="pc-stage-frame" data-el="stage-frame" data-stale="false" data-live-capture="false" data-blackout="false">',
      '      <img class="pc-stage-img" data-el="stage-img" alt="Audience stage preview" />',
      '      <video class="pc-stage-video" data-el="stage-video" autoplay muted playsinline></video>',
      '      <span class="pc-blackout-tag">■ BLACKOUT ĐANG BẬT (KHÁN GIẢ THẤY MÀN ĐEN)</span>',
      '      <div class="pc-stale-banner" data-el="stale-banner">',
      '        <div class="pc-stale-copy">',
      '          <div class="pc-stale-title" data-el="stale-title">Mất kết nối cửa sổ Khán giả</div>',
      '          <div class="pc-stale-sub" data-el="stale-sub">Khung hình hiện tại là ảnh cũ (STALE) — không phải LIVE.</div>',
      '        </div>',
      '        <button type="button" class="pc-reconnect-cta" data-action="reconnect-audience">↻ Kết nối lại</button>',
      '      </div>',
      '    </div>',

      '    <div class="pc-effect-strip">',
      '      <div class="pc-effect-top">',
      '        <span class="pc-playback-pill" data-el="playback-pill" data-playback="HOLDING">HOLDING</span>',
      '        <span class="pc-effect-meta" data-el="effect-meta">Elapsed 0.0s · Frame —</span>',
      '      </div>',
      '      <div class="pc-cue-bar-track"><div class="pc-cue-bar-fill" data-el="cue-bar" style="width:100%"></div></div>',
      '    </div>',

      '    <div class="pc-upnext-card" data-el="upnext-card">',
      '      <img class="pc-upnext-thumb" data-el="upnext-thumb" alt="Next beat preview" />',
      '      <div class="pc-upnext-body">',
      '        <div class="pc-upnext-kicker" data-el="upnext-kicker">UP NEXT · BEAT 02</div>',
      '        <div class="pc-upnext-title" data-el="upnext-title">—</div>',
      '        <div class="pc-upnext-hint" data-el="upnext-hint">—</div>',
      '      </div>',
      '    </div>',
      '  </section>',

      '  <div class="pc-splitter" data-el="splitter" title="Kéo để chỉnh tỉ lệ màn hình"></div>',

      // C. RIGHT WORKSPACE — SMART CUE + INLINE RUBY TELEPROMPTER
      '  <section class="pc-right" aria-label="Adaptive Teleprompter">',
      '    <div class="pc-smart-cue" data-el="smart-cue">',
      '      <div class="pc-smart-cue-left">',
      '        <span class="pc-cue-badge" data-el="cue-badge" data-tone="speak">SPEAK</span>',
      '        <span class="pc-cue-primary" data-el="cue-primary">Nói chậm, rõ, tự tin theo từng cụm.</span>',
      '      </div>',
      '      <div class="pc-cue-right" data-el="cue-right"></div>',
      '    </div>',

      '    <div class="pc-script-stage" data-el="script-stage"></div>',

      '    <div class="pc-next-line-strip" data-el="next-line-strip">',
      '      <div class="pc-next-line-copy">',
      '        <div class="pc-next-line-kicker" data-el="next-line-kicker">CÂU MỞ NHỊP TIẾP THEO</div>',
      '        <div class="pc-next-line-text" data-el="next-line-text">—</div>',
      '      </div>',
      '      <div class="pc-phrase-nav" data-el="phrase-nav">',
      '        <button type="button" class="pc-mini-btn" data-action="prev-phrase" title="Cụm trước (↑)">↑ Cụm</button>',
      '        <button type="button" class="pc-mini-btn" data-action="next-phrase" title="Cụm sau (↓)">↓ Cụm</button>',
      '      </div>',
      '    </div>',
      '  </section>',
      '</main>',

      // D. BOTTOM CONTROL BAR — EXACTLY 5 ESSENTIAL STAGE CONTROLS!
      '<footer class="pc-dock" role="toolbar" aria-label="Stage controls">',
      '  <button type="button" class="pc-dock-btn" data-el="btn-prev" data-action="prev" title="Previous (←)">← <span class="pc-btn-txt">Previous</span> <span class="pc-kbd">←</span></button>',
      '  <button type="button" class="pc-dock-btn" data-el="btn-replay" data-action="replay" title="Replay (R)">↻ <span class="pc-btn-txt">Replay</span> <span class="pc-kbd">R</span></button>',
      '  <button type="button" class="pc-dock-btn" data-el="btn-pause" data-action="pause" title="Pause / Resume (P)">⏸ <span class="pc-btn-txt">Pause</span> <span class="pc-kbd">P</span></button>',
      '  <button type="button" class="pc-dock-btn is-recovery" data-el="btn-recovery" data-action="toggle-recovery" title="Recovery (E)">⚠ <span class="pc-btn-txt">Recovery</span> <span class="pc-kbd">E</span></button>',
      '  <button type="button" class="pc-dock-btn pc-dock-next" data-el="btn-next" data-action="next">',
      '    <span class="pc-dock-next-copy">',
      '      <span class="pc-dock-next-kicker" data-el="next-kicker">NEXT BEAT</span>',
      '      <span class="pc-dock-next-label" data-el="next-label">Next →</span>',
      '    </span>',
      '    <span class="pc-kbd">Space / →</span>',
      '  </button>',
      '</footer>',

      // SLIDE-OVER SETTINGS DRAWER
      '<div class="pc-backdrop" data-el="drawer-backdrop" data-action="close-overlays"></div>',
      '<aside class="pc-drawer" data-el="settings-drawer" aria-label="Settings"></aside>',

      // UNIFIED MODAL LAYER (5-Step Setup Wizard | Recovery Panel | Version Confirm)
      '<div class="pc-backdrop" data-el="modal-backdrop">',
      '  <div class="pc-modal" data-el="modal-box" role="dialog" aria-modal="true"></div>',
      '</div>'
    ].join('\n');

    document.body.appendChild(root);
    document.documentElement.style.setProperty('--pc-font-scale', String(tele.fontScale));

    var els = {};
    root.querySelectorAll('[data-el]').forEach(function (n) { els[n.getAttribute('data-el')] = n; });
    monitor.attachVideoElement(els['stage-video']);

    // =========================================================================
    // SPLITTER DRAG (36% .. 58% Left Monitor Width)
    // =========================================================================
    (function initSplitter() {
      var dragging = false;
      els['splitter'].addEventListener('pointerdown', function (ev) {
        dragging = true;
        els['splitter'].classList.add('is-dragging');
        els['splitter'].setPointerCapture(ev.pointerId);
      });
      els['splitter'].addEventListener('pointermove', function (ev) {
        if (!dragging) return;
        var pct = Math.max(36, Math.min(58, (ev.clientX / Math.max(600, window.innerWidth)) * 100));
        root.classList.remove('is-monitor-focus');
        monitor.focusExpanded = false;
        document.documentElement.style.setProperty('--pc-left-pct', pct.toFixed(1) + '%');
      });
      var endDrag = function () {
        if (!dragging) return;
        dragging = false;
        els['splitter'].classList.remove('is-dragging');
        savePrefs();
      };
      els['splitter'].addEventListener('pointerup', endDrag);
      els['splitter'].addEventListener('pointercancel', endDrag);
    })();

    // =========================================================================
    // AUTHORITATIVE NAVIGATION & COMMAND ACTIONS
    // =========================================================================
    function applyLocalCueFallback(targetCue, isReplay) {
      if (!targetCue) return;
      var changed = (targetCue.sceneId !== app.sceneId || targetCue.cueId !== app.cueId);
      app.sceneId = targetCue.sceneId;
      app.cueId = targetCue.cueId;
      sync._persistSnapshot({ sceneId: targetCue.sceneId, cueId: targetCue.cueId, beatIndex: targetCue.actualBeatIndex || 1, version: app.version });
      if (changed || isReplay) {
        tele.onCueChanged(targetCue, app.version);
        monitor.setFallbackThumb(targetCue.thumb || '');
        if (!timing.started) timing.start(tele.speakingMode === 'REHEARSAL' ? 'FULL_REHEARSAL' : 'LIVE_PRESENTATION');
        timing.onBeatChanged(targetCue.key, Boolean(isReplay), getCurrentPos());
        coach.stop();
      }
      renderAll();
    }

    function cmdNext() {
      var pos = getCurrentPos();
      if (!pos.next) return;
      if (sync.connected) {
        var res = sync.sendCommand('smartNext', {});
        if (res.sent) {
          app.pendingNavLabel = 'Đang đồng bộ Beat ' + pad2(pos.displayNumber + 1) + '…';
          renderDock();
        }
      } else {
        applyLocalCueFallback(pos.next, false);
      }
    }

    function cmdPrev() {
      var pos = getCurrentPos();
      if (!pos.prev) return;
      if (sync.connected) {
        var res = sync.sendCommand('smartPrev', {});
        if (res.sent) {
          app.pendingNavLabel = 'Đang đồng bộ Beat ' + pad2(pos.displayNumber - 1) + '…';
          renderDock();
        }
      } else {
        applyLocalCueFallback(pos.prev, false);
      }
    }

    function cmdReplay() {
      var pos = getCurrentPos();
      if (sync.connected) {
        sync.sendCommand('replayCue', {});
      }
      applyLocalCueFallback(pos.cue, true);
    }

    function cmdPause() {
      if (sync.connected) {
        var currentlyPaused = Boolean(app.audienceState && app.audienceState.paused);
        sync.sendCommand('pause', { paused: !currentlyPaused });
        timing.setPaused(!currentlyPaused);
      } else {
        timing.setPaused(!timing.paused);
      }
      renderAll();
    }

    function cmdJumpToBeat(sceneId, cueId) {
      var target = schema.getCue(sceneId, cueId);
      if (!target) return;
      timing.syncToJump(target.sceneId, target.cueId, app.version);
      if (sync.connected) {
        sync.sendCommand('goToBeat', { sceneId: target.sceneId, cueId: target.cueId, settled: false }, { bypassNavLock: true });
      } else {
        applyLocalCueFallback(target, false);
      }
      recovery.toggle(false);
      renderModals();
    }

    function cmdSwitchVersionConfirmed(ver) {
      var targetVer = ver === 'B' ? 'B' : 'A';
      app.version = targetVer;
      app.confirmVersionTarget = null;
      if (sync.connected) {
        sync.sendCommand('setScriptPath', { mode: targetVer }, { bypassNavLock: true });
      }
      var pos = getCurrentPos();
      if (pos.cue) {
        app.sceneId = pos.cue.sceneId;
        app.cueId = pos.cue.cueId;
        tele.onCueChanged(pos.cue, app.version);
      }
      renderAll();
      renderModals();
      if (app.settingsOpen) renderSettingsDrawer();
    }

    // =========================================================================
    // RENDER FUNCTIONS (Fast, Targeted DOM Updates)
    // =========================================================================
    function getVerMeta(v) {
      var tm = (schema.data && schema.data.timing) ? (v === 'B' ? schema.data.timing.versionB : schema.data.timing.versionA) : null;
      var beats = schema.getSequence(v).length;
      var sec = schema.getTotalTargetSec(v);
      var m = Math.floor(sec / 60), s = Math.round(sec % 60);
      var durTxt = '~' + m + 'm' + (s < 10 ? '0' : '') + s + 's';
      var shortLbl = (tm && tm.shortLabel) ? tm.shortLabel : ('Ver ' + v);
      var fullLbl = (tm && tm.label) ? tm.label : ('Ver ' + v);
      return { shortLabel: shortLbl, label: fullLbl, beats: beats, durTxt: durTxt };
    }

    function renderTopBar() {
      var pos = getCurrentPos();
      var cue = pos.cue;
      var snap = timing.getSnapshot(app.sceneId, app.cueId, app.version);
      var vm = getVerMeta(app.version);

      els['beat-pill'].innerHTML = 'BEAT ' + pad2(pos.displayNumber) + ' / ' + pad2(pos.total) +
        ' <span class="pc-ver-chip">' + esc(vm.shortLabel) + '</span>';
      els['chapter-label'].textContent = cue ? (cue.chapter + ' · ' + cue.title) : '';

      els['timer-val'].textContent = snap.elapsedText;
      els['timer-target'].textContent = '/ ' + snap.totalTargetText;
      els['timer-status'].textContent = snap.statusLabelVi;
      els['timer-status'].setAttribute('data-level', snap.level);

      var pct = pos.total > 0 ? Math.round((pos.displayNumber / pos.total) * 100) : 0;
      els['top-progress'].style.width = pct + '%';

      // Honest Connection Pill
      var ci = app.connInfo || sync.getConnectionInfo();
      els['conn-pill'].setAttribute('data-conn', ci.connectionState);
      var ackLast = ci.telemetry && ci.telemetry.ackLatencyMs && ci.telemetry.ackLatencyMs.last;
      if (ci.connectionState === 'LIVE') {
        els['conn-text'].textContent = 'LIVE' + (ackLast != null ? (' · ' + Math.round(ackLast) + 'ms') : ' · 2 Màn hình');
      } else if (ci.connectionState === 'RECONNECTING') {
        els['conn-text'].textContent = 'RECONNECTING…';
      } else if (ci.connectionState === 'CONNECTING') {
        els['conn-text'].textContent = 'CONNECTING…';
      } else {
        els['conn-text'].textContent = 'DISCONNECTED · Mở 2 Màn hình';
      }

      // Active Mode button
      root.querySelectorAll('.pc-mode-btn').forEach(function (btn) {
        btn.classList.toggle('is-active', btn.getAttribute('data-mode') === tele.speakingMode);
      });
    }

    function renderMonitor() {
      var pos = getCurrentPos();
      var m = monitor.getState();
      var ci = app.connInfo || sync.getConnectionInfo();
      var env = app.envelope || {};

      els['source-badge'].textContent = m.badge;
      els['source-badge'].setAttribute('data-tone', m.tone);
      els['source-badge'].title = m.detail;

      var isStale = (m.sourceMode === 'STALE_PREVIEW' || ci.connectionState === 'DISCONNECTED' || ci.connectionState === 'RECONNECTING');
      els['stage-frame'].setAttribute('data-stale', isStale ? 'true' : 'false');
      els['stage-frame'].setAttribute('data-live-capture', m.isLiveCapture ? 'true' : 'false');
      els['stage-frame'].setAttribute('data-blackout', ci.blackout ? 'true' : 'false');

      var imgSrc = m.displaySrc || (pos.cue && pos.cue.thumb) || '';
      if (imgSrc && els['stage-img'].getAttribute('src') !== imgSrc) {
        els['stage-img'].setAttribute('src', imgSrc);
      }

      els['focus-mon-btn'].classList.toggle('is-active', monitor.focusExpanded);
      root.classList.toggle('is-monitor-focus', monitor.focusExpanded);

      // Honest Stale / Disconnect Banner inside Monitor
      var showBanner = (!m.isLiveCapture && (ci.connectionState === 'DISCONNECTED' || ci.connectionState === 'RECONNECTING' || m.sourceMode === 'STALE_PREVIEW'));
      els['stale-banner'].classList.toggle('is-visible', showBanner);
      if (showBanner) {
        if (ci.connectionState === 'RECONNECTING') {
          els['stale-title'].textContent = 'Đang khôi phục kết nối Khán giả…';
          els['stale-sub'].textContent = 'Giữ nguyên Beat ' + pad2(pos.displayNumber) + ' — không bị nhảy về đầu bài.';
        } else {
          els['stale-title'].textContent = 'Cửa sổ Khán giả đã ngắt kết nối';
          els['stale-sub'].textContent = 'Khung hình là STALE PREVIEW (không phải LIVE). Bấm để mở lại đúng Beat ' + pad2(pos.displayNumber) + '.';
        }
      }

      // Real-time Effect Telemetry Bar
      var pbState = ci.inFlight ? 'TRANSITIONING' : (env.playbackState || (app.audienceState && app.audienceState.paused ? 'PAUSED' : 'HOLDING'));
      els['playback-pill'].textContent = pbState;
      els['playback-pill'].setAttribute('data-playback', pbState);
      var elapsedStr = (typeof env.sceneElapsedTime === 'number' ? env.sceneElapsedTime.toFixed(1) : timing.getBeatElapsedSec().toFixed(1)) + 's';
      var frameStr = m.isLiveCapture
        ? 'Live Capture Video'
        : (!ci.connected ? 'Offline' : (m.frameAgeMs != null ? (m.frameAgeMs < 1500 ? (m.frameAgeMs + 'ms') : (pbState === 'HOLDING' ? 'Settled' : (Math.round(m.frameAgeMs / 1000) + 's stale'))) : '—'));
      var resInfo = (m.width && m.height && !m.isLiveCapture && ci.connected) ? (' · ' + m.width + '×' + m.height) : '';
      els['effect-meta'].textContent = 'Elapsed ' + elapsedStr + ' · Frame ' + frameStr + resInfo + (m.captureMs ? (' · ' + m.captureMs + 'ms') : '');

      var cuePct = Math.round(Math.max(0.04, Math.min(1, typeof env.cueProgress === 'number' ? env.cueProgress : 1)) * 100);
      els['cue-bar'].style.width = cuePct + '%';

      // Up Next Card
      var nextCue = pos.next;
      if (nextCue) {
        els['upnext-kicker'].textContent = 'UP NEXT · BEAT ' + pad2(pos.displayNumber + 1) + ' / ' + pad2(pos.total);
        els['upnext-title'].textContent = nextCue.title;
        els['upnext-hint'].textContent = (pos.cue && pos.cue.nextAction) || nextCue.visualDescription || '';
        if (nextCue.thumb && els['upnext-thumb'].getAttribute('src') !== nextCue.thumb) {
          els['upnext-thumb'].setAttribute('src', nextCue.thumb);
        }
        els['upnext-thumb'].style.visibility = nextCue.thumb ? 'visible' : 'hidden';
      } else {
        els['upnext-kicker'].textContent = 'FINAL BEAT · Q&A READY';
        els['upnext-title'].textContent = 'Kết thúc bài thuyết trình';
        els['upnext-hint'].textContent = 'Giữ hình ngôi sao và mỉm cười đón câu hỏi của giảng viên.';
        els['upnext-thumb'].style.visibility = 'hidden';
      }
    }

    function renderSmartCue() {
      var pos = getCurrentPos();
      var ci = app.connInfo || sync.getConnectionInfo();
      var sc = tele.computeSmartCue(pos.cue, app.version, app.audienceState, app.envelope, ci, pos.next);

      els['cue-badge'].textContent = sc.badge;
      els['cue-badge'].setAttribute('data-tone', sc.tone);
      els['cue-primary'].textContent = sc.primary;

      var rightChips = [];
      if (app.envelope && app.envelope.failsafe && Number(app.envelope.failsafe.level) >= 2) {
        var fs = app.envelope.failsafe;
        var fsLbl = fs.level === 4 ? 'FAILSAFE L4 · HERO STILL' : (fs.level === 3 ? 'FAILSAFE L3 · 2D SAFE' : 'FAILSAFE L2 · RECOVERED');
        rightChips.push('<span class="pc-flag-pill" style="background:rgba(245,158,11,0.22);border-color:rgba(245,158,11,0.65);color:#fde68a;" title="' + esc(fs.reason || '') + '">🛡 ' + fsLbl + '</span>');
      }
      if (ci.blackout) rightChips.push('<span class="pc-flag-pill">■ BLACKOUT</span>');
      if (ci.audioMuted) rightChips.push('<span class="pc-flag-pill">🔇 MUTED</span>');
      if (tele.pacingMode === 'ESTIMATED_PACING') {
        rightChips.push('<span class="pc-pacing-tag">Est. ' + tele.targetWpm + ' WPM (Timer)</span>');
      } else if (tele.pacingMode === 'VOICE_TRACKING') {
        var st = speech.getState();
        rightChips.push('<span class="pc-pacing-tag">' + (st.active ? ('🎙 Mic ' + st.lastConfidence + '%') : '🎙 Mic OFF') + '</span>');
      } else {
        rightChips.push('<span class="pc-pacing-tag">Manual</span>');
      }
      els['cue-right'].innerHTML = rightChips.join('');
    }

    function renderScriptArea() {
      var pos = getCurrentPos();
      var cue = pos.cue;
      if (!cue) return;
      var phrases = schema.getPhrases(cue, app.version);

      // Next Beat Opening Line Footer
      if (pos.next) {
        var nxtP = schema.getPhrases(pos.next, app.version)[0];
        els['next-line-kicker'].textContent = 'CÂU MỞ NHỊP TIẾP THEO · BEAT ' + pad2(pos.displayNumber + 1) + ' (' + pos.next.title + ')';
        els['next-line-text'].textContent = (nxtP && nxtP.en) || pos.next.englishScriptA || '';
      } else {
        els['next-line-kicker'].textContent = 'KẾT THÚC BÀI NÓI';
        els['next-line-text'].textContent = 'Thank you for listening.';
      }
      els['phrase-nav'].style.display = (tele.speakingMode === 'GUIDED' && phrases.length > 1) ? 'flex' : 'none';

      // MODE 1: GUIDED PRESENTATION (Clean Inline Ruby under Difficult Words Only!)
      if (tele.speakingMode === 'GUIDED') {
        var html = phrases.map(function (p, idx) {
          var stateCls = idx === tele.activePhraseIndex ? 'is-active' : (idx < tele.activePhraseIndex ? 'is-past' : 'is-upcoming');
          var badgeTxt = idx === tele.activePhraseIndex
            ? ('● ĐANG NÓI · CỤM ' + (idx + 1) + ' / ' + phrases.length)
            : (idx < tele.activePhraseIndex ? ('✓ ĐÃ QUA · CỤM ' + (idx + 1)) : ('TIẾP THEO · CỤM ' + (idx + 1)));
          var enSource = p.enStress || p.en || '';
          var rubyHtml = pron.renderInlineSentenceHtml(enSource);
          var viHtml = (pron.showVi && p.vi) ? ('<div class="pc-vi-line">' + esc(p.vi) + '</div>') : '';
          var pauseHint = p.pauseLabel ? ('<span>' + esc(p.pauseLabel) + '</span>') : '';
          return [
            '<article class="pc-phrase-card ' + stateCls + '" data-action="select-phrase" data-phrase-idx="' + idx + '">',
            '  <div class="pc-phrase-meta"><span>' + badgeTxt + '</span>' + pauseHint + '</div>',
            '  <div class="pc-en-line">' + rubyHtml + '</div>',
            viHtml,
            '</article>'
          ].join('');
        }).join('');
        els['script-stage'].innerHTML = html;
        return;
      }

      // MODE 2: NATURAL PRESENTATION (Keywords & Eye-Contact Anchors!)
      if (tele.speakingMode === 'NATURAL') {
        var fullEn = (app.version === 'B' ? cue.englishScriptB : cue.englishScriptA) || '';
        var hardWords = pron.getDifficultEntriesForSentence(fullEn);
        var rec = recovery.getPacket(cue, app.version);
        var chipsHtml = hardWords.slice(0, 8).map(function (w) {
          return '<div class="pc-natural-chip"><strong>' + esc(w.displayWord) + '</strong><span>' + w.viApproxHtml + '</span></div>';
        }).join('');
        var factsHtml = (rec.facts && rec.facts.length)
          ? ('<ul class="pc-natural-facts">' + rec.facts.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>')
          : '';
        els['script-stage'].innerHTML = [
          '<div class="pc-natural-box">',
          '  <div class="pc-section-kicker">NATURAL MODE · TỪ KHÓA & Ý CHÍNH (GIAO TIẾP MẮT)</div>',
          '  <div class="pc-natural-headline">' + esc(cue.keywordCue || cue.title) + '</div>',
          '  <div class="pc-natural-summary">' + esc(rec.vi || cue.visualDescription) + '</div>',
          chipsHtml ? ('<div><div class="pc-section-kicker" style="margin-bottom:8px;">TỪ KHÓ CẦN CHÚ Ý TRONG NHỊP NÀY</div><div class="pc-natural-chips">' + chipsHtml + '</div></div>') : '',
          factsHtml,
          '</div>'
        ].join('');
        return;
      }

      // MODE 3: REHEARSAL STUDIO (Local Audio Listening, Transitions, Pronunciation Lab, Q&A, Report)
      renderRehearsalStage(pos, phrases);
    }

    function renderRehearsalStage(pos, phrases) {
      var cue = pos.cue;
      var tab = rehearsal.activeTab || 'RUN';
      var tabsHtml = [
        '<div class="pc-reh-tabs">',
        '  <button type="button" class="pc-reh-tab ' + (tab === 'RUN' ? 'is-active' : '') + '" data-action="reh-tab" data-tab="RUN">Luyện câu & Âm thanh</button>',
        '  <button type="button" class="pc-reh-tab ' + (tab === 'TRANSITION' ? 'is-active' : '') + '" data-action="reh-tab" data-tab="TRANSITION">Luyện nhịp chuyển</button>',
        '  <button type="button" class="pc-reh-tab ' + (tab === 'VOCAB' ? 'is-active' : '') + '" data-action="reh-tab" data-tab="VOCAB">Từ điển Đan Mạch & Logistics</button>',
        '  <button type="button" class="pc-reh-tab ' + (tab === 'QA' ? 'is-active' : '') + '" data-action="reh-tab" data-tab="QA">Hỏi đáp Q&A</button>',
        '  <button type="button" class="pc-reh-tab ' + (tab === 'REPORT' ? 'is-active' : '') + '" data-action="reh-tab" data-tab="REPORT">Phân tích tốc độ</button>',
        '</div>'
      ].join('');

      var body = '';
      if (tab === 'RUN') {
        var cs = coach.getStatus();
        var activeP = phrases[tele.activePhraseIndex] || phrases[0] || { en: cue.englishScriptA };
        var flagged = rehearsal.isBeatFlagged(cue.key);
        body = [
          '<div class="pc-audio-practice-bar">',
          '  <button type="button" class="pc-mini-btn is-active" data-action="coach-speak-phrase">🔊 Nghe cụm đang chọn</button>',
          '  <button type="button" class="pc-mini-btn" data-action="coach-speak-beat">▶ Nghe cả Beat</button>',
          '  <button type="button" class="pc-mini-btn" data-action="coach-stop">■ Dừng</button>',
          '  <button type="button" class="pc-mini-btn ' + (cs.rate === 0.75 ? 'is-active' : '') + '" data-action="coach-rate" data-rate="0.75">0.75×</button>',
          '  <button type="button" class="pc-mini-btn ' + (cs.rate === 0.85 ? 'is-active' : '') + '" data-action="coach-rate" data-rate="0.85">0.85×</button>',
          '  <button type="button" class="pc-mini-btn ' + (cs.rate === 1.0 ? 'is-active' : '') + '" data-action="coach-rate" data-rate="1.0">1.0×</button>',
          '  <button type="button" class="pc-mini-btn ' + (flagged ? 'is-active' : '') + '" data-action="toggle-flag">' + (flagged ? '★ Đã đánh dấu khó' : '☆ Đánh dấu luyện lại') + '</button>',
          '  <span class="pc-setting-note" style="width:100%;">Giọng luyện tập cục bộ (chỉ hoạt động ở Rehearsal, tự khóa hoàn toàn khi LIVE): ' + esc(cs.warning || cs.activeVoiceName) + '</span>',
          '</div>',
          phrases.map(function (p, idx) {
            var cls = idx === tele.activePhraseIndex ? 'is-active' : 'is-upcoming';
            return '<article class="pc-phrase-card ' + cls + '" data-action="select-phrase" data-phrase-idx="' + idx + '">' +
              '<div class="pc-phrase-meta"><span>Cụm ' + (idx + 1) + ' / ' + phrases.length + '</span><span>' + esc(p.pauseLabel || '') + '</span></div>' +
              '<div class="pc-en-line">' + pron.renderInlineSentenceHtml(p.enStress || p.en) + '</div>' +
              (pron.showVi && p.vi ? ('<div class="pc-vi-line">' + esc(p.vi) + '</div>') : '') +
            '</article>';
          }).join('')
        ].join('');
      } else if (tab === 'TRANSITION') {
        var pairs = rehearsal.getTransitionPairs(app.version);
        var idx = Math.min(pairs.length - 1, Math.max(0, pos.index));
        var pair = pairs[idx];
        body = pair ? [
          '<div class="pc-phrase-card is-active">',
          '  <div class="pc-phrase-meta"><span>KẾT THÚC BEAT ' + pad2(pair.fromNum) + '</span><span>ĐỌC CÂU NÀY TRƯỚC KHI BẤM →</span></div>',
          '  <div class="pc-en-line">' + pron.renderInlineSentenceHtml(pair.closingPhrase.en) + '</div>',
          '</div>',
          '<div class="pc-setting-note" style="text-align:center;color:#7dd3fc;font-weight:700;">▼ ' + esc(pair.clickHint) + ' ▼</div>',
          '<div class="pc-phrase-card is-upcoming">',
          '  <div class="pc-phrase-meta"><span>MỞ ĐẦU BEAT ' + pad2(pair.toNum) + ' (' + esc(pair.toCue.title) + ')</span></div>',
          '  <div class="pc-en-line">' + pron.renderInlineSentenceHtml(pair.openingPhrase.en) + '</div>',
          '</div>'
        ].join('') : '<div class="pc-setting-note">Đã ở nhịp cuối cùng.</div>';
      } else if (tab === 'VOCAB') {
        var q = app.lexSearch.toLowerCase().trim();
        var list = pron.getFullLexicon().filter(function (it) {
          if (!q) return true;
          return (it.word || '').toLowerCase().indexOf(q) >= 0 || (it.meaningVi || '').toLowerCase().indexOf(q) >= 0;
        });
        body = [
          '<div class="pc-setting-note">' + esc(pron.getDisclosure()) + '</div>',
          '<input type="search" value="' + esc(app.lexSearch) + '" data-action="lex-search" placeholder="Tìm từ (Maersk, Valkyrien, Svendborg, containerisation...)" style="padding:9px 12px;border-radius:9px;border:1px solid var(--pc-border-strong);background:var(--pc-surface-2);color:#fff;font-family:inherit;font-size:13px;" />',
          '<div class="pc-lex-grid">' + list.slice(0, 36).map(function (it) {
            return '<div class="pc-lex-card">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
                '<span class="pc-lex-word">' + esc(it.word) + (it.isDanishApprox ? ' 🇩🇰' : '') + '</span>' +
                '<button type="button" class="pc-mini-btn" data-action="coach-speak-word" data-word="' + esc(it.word) + '">🔊</button>' +
              '</div>' +
              '<div class="pc-lex-ipa">' + esc(it.ipa) + '</div>' +
              '<div class="pc-lex-pron">' + esc(it.pron) + '</div>' +
              (it.danishNote ? ('<div class="pc-lex-note">' + esc(it.danishNote) + '</div>') : (it.meaningVi ? ('<div class="pc-lex-note">' + esc(it.meaningVi) + '</div>') : '')) +
            '</div>';
          }).join('') + '</div>'
        ].join('');
      } else if (tab === 'QA') {
        var qaList = (schema.getMeta().qaBank) || [];
        var qItem = qaList[rehearsal.qaIndex % Math.max(1, qaList.length)];
        body = qItem ? [
          '<div style="display:flex;justify-content:space-between;align-items:center;">',
          '  <span class="pc-section-kicker">Câu hỏi ' + ((rehearsal.qaIndex % qaList.length) + 1) + ' / ' + qaList.length + '</span>',
          '  <div style="display:flex;gap:6px;"><button type="button" class="pc-mini-btn" data-action="qa-prev">← Trước</button><button type="button" class="pc-mini-btn" data-action="qa-next">Câu tiếp →</button></div>',
          '</div>',
          '<div class="pc-phrase-card is-active">',
          '  <div class="pc-en-line" style="font-size:21px;line-height:1.5;">' + esc(qItem.questionEn || qItem.q || '') + '</div>',
          '  <div class="pc-vi-line">' + esc(qItem.questionVi || '') + '</div>',
          '</div>',
          '<div class="pc-phrase-card is-upcoming">',
          '  <div class="pc-phrase-meta"><span>GỢI Ý TRẢ LỜI NGẮN GỌN</span></div>',
          '  <div class="pc-en-line" style="font-size:18px;line-height:1.8;">' + pron.renderInlineSentenceHtml(qItem.answerEn || qItem.a || '') + '</div>',
          '  <div class="pc-vi-line">' + esc(qItem.answerVi || '') + '</div>',
          '</div>'
        ].join('') : '<div class="pc-setting-note">Chưa có ngân hàng Q&A cho bộ slide này.</div>';
      } else if (tab === 'REPORT') {
        var rep = rehearsal.getLatestReport(app.version);
        var src = rep && rep.source;
        body = src ? [
          '<div class="pc-telemetry-grid">',
          '  <div class="pc-tel-box"><div class="pc-tel-k">Tổng thời lượng luyện</div><div class="pc-tel-v">' + src.totalDurationSec + 's / ' + src.targetTotalSec + 's</div></div>',
          '  <div class="pc-tel-box"><div class="pc-tel-k">Số nhịp đã đi qua</div><div class="pc-tel-v">' + src.beatsCompleted + ' / ' + src.totalBeats + '</div></div>',
          '  <div class="pc-tel-box"><div class="pc-tel-k">Thời gian nói / chờ</div><div class="pc-tel-v">' + src.buckets.speakingSec + 's / ' + src.buckets.waitingSec + 's</div></div>',
          '  <div class="pc-tel-box"><div class="pc-tel-k">Tạm dừng / Phát lại</div><div class="pc-tel-v">' + src.buckets.pausedSec + 's / ' + src.buckets.replaySec + 's</div></div>',
          '</div>',
          '<div class="pc-setting-note">' + esc(rep.honestyNotice) + '</div>',
          '<div style="display:flex;gap:8px;"><button type="button" class="pc-mini-btn is-active" data-action="reh-save-session">Lưu phiên luyện tập</button><button type="button" class="pc-mini-btn" data-action="reh-reset">Đặt lại bộ đếm</button></div>'
        ].join('') : '<div class="pc-setting-note">Bắt đầu chạy bài để ghi nhận số liệu thời lượng thực tế.</div>';
      }

      els['script-stage'].innerHTML = tabsHtml + body;
    }

    function renderDock() {
      var pos = getCurrentPos();
      var ci = app.connInfo || sync.getConnectionInfo();
      var paused = Boolean((app.audienceState && app.audienceState.paused) || (!ci.connected && timing.paused));

      els['btn-prev'].disabled = !pos.prev || ci.inFlight;
      els['btn-pause'].classList.toggle('is-paused', paused);
      els['btn-pause'].innerHTML = (paused ? '▶ <span class="pc-btn-txt">Resume</span>' : '⏸ <span class="pc-btn-txt">Pause</span>') + ' <span class="pc-kbd">P</span>';

      var nextBtn = els['btn-next'];
      nextBtn.disabled = !pos.next || ci.inFlight;
      nextBtn.classList.toggle('is-pending', Boolean(ci.inFlight));

      if (ci.inFlight) {
        els['next-kicker'].textContent = 'AWAITING AUDIENCE ACK';
        els['next-label'].textContent = app.pendingNavLabel || 'Đang đồng bộ Khán giả…';
      } else if (pos.next) {
        els['next-kicker'].textContent = 'NEXT · BEAT ' + pad2(pos.displayNumber + 1) + ' / ' + pad2(pos.total);
        els['next-label'].textContent = pos.next.title + ' →';
      } else {
        els['next-kicker'].textContent = 'END OF PRESENTATION';
        els['next-label'].textContent = 'Hoàn tất bài nói';
      }
    }

    function renderSettingsDrawer() {
      var open = app.settingsOpen;
      els['drawer-backdrop'].classList.toggle('is-open', open);
      els['settings-drawer'].classList.toggle('is-open', open);
      if (!open) return;

      var m = monitor.getState();
      var ci = app.connInfo || sync.getConnectionInfo();
      var tel = ci.telemetry || {};
      var st = speech.getState();

      els['settings-drawer'].innerHTML = [
        '<div class="pc-drawer-head">',
        '  <h2>⚙ Cài đặt Presenter Studio</h2>',
        '  <button type="button" class="pc-mini-btn" data-action="close-overlays">✕ Đóng</button>',
        '</div>',
        '<div class="pc-drawer-body">',

        // 0. Speaking Mode (Also accessible on narrow mobile screens!)
        '  <div class="pc-setting-group">',
        '    <div class="pc-setting-title">Chế độ trình diễn</div>',
        '    <div style="display:flex;gap:6px;">',
        '      <button type="button" class="pc-choice-btn ' + (tele.speakingMode === 'GUIDED' ? 'is-active' : '') + '" data-action="mode" data-mode="GUIDED">Guided</button>',
        '      <button type="button" class="pc-choice-btn ' + (tele.speakingMode === 'NATURAL' ? 'is-active' : '') + '" data-action="mode" data-mode="NATURAL">Natural</button>',
        '      <button type="button" class="pc-choice-btn ' + (tele.speakingMode === 'REHEARSAL' ? 'is-active' : '') + '" data-action="mode" data-mode="REHEARSAL">Rehearsal</button>',
        '    </div>',
        '  </div>',

        // 1. Pronunciation Display Modes (All 5 options!)
        '  <div class="pc-setting-group">',
        '    <div class="pc-setting-title">1. Phiên âm & Hỗ trợ đọc tiếng Anh</div>',
        '    <div class="pc-choice-grid">',
        '      <button type="button" class="pc-choice-btn ' + (pron.mode === 'DIFFICULT_ONLY' ? 'is-active' : '') + '" data-action="pron-mode" data-val="DIFFICULT_ONLY">Từ khó & Tên riêng (Mặc định)</button>',
        '      <button type="button" class="pc-choice-btn ' + (pron.mode === 'ENGLISH_ONLY' ? 'is-active' : '') + '" data-action="pron-mode" data-val="ENGLISH_ONLY">Chỉ tiếng Anh (English Only)</button>',
        '      <button type="button" class="pc-choice-btn ' + (pron.mode === 'FULL_PRONUNCIATION' ? 'is-active' : '') + '" data-action="pron-mode" data-val="FULL_PRONUNCIATION">Phiên âm cả câu (Full)</button>',
        '      <button type="button" class="pc-choice-btn ' + (pron.mode === 'IPA_MODE' ? 'is-active' : '') + '" data-action="pron-mode" data-val="IPA_MODE">Chuẩn quốc tế IPA</button>',
        '    </div>',
        '    <div class="pc-toggle-row">',
        '      <span>Hiển thị nghĩa tiếng Việt dưới câu</span>',
        '      <button type="button" class="pc-mini-btn ' + (pron.showVi ? 'is-active' : '') + '" data-action="toggle-vi">' + (pron.showVi ? 'Đang bật' : 'Đang tắt') + '</button>',
        '    </div>',
        '    <div class="pc-setting-note">' + esc(pron.getDisclosure()) + '</div>',
        '  </div>',

        // 2. Font Scale
        '  <div class="pc-setting-group">',
        '    <div class="pc-setting-title">2. Cỡ chữ Teleprompter (' + Math.round(tele.fontScale * 100) + '%)</div>',
        '    <div style="display:flex;gap:8px;">',
        '      <button type="button" class="pc-choice-btn" data-action="font-dec">A− Nhỏ hơn</button>',
        '      <button type="button" class="pc-choice-btn" data-action="font-reset">100%</button>',
        '      <button type="button" class="pc-choice-btn" data-action="font-inc">A+ Lớn hơn</button>',
        '    </div>',
        '  </div>',

        // 3. Honest Pacing Mode
        '  <div class="pc-setting-group">',
        '    <div class="pc-setting-title">3. Nhịp tô sáng cụm lời thoại</div>',
        '    <div class="pc-choice-grid">',
        '      <button type="button" class="pc-choice-btn ' + (tele.pacingMode === 'MANUAL' ? 'is-active' : '') + '" data-action="pacing-mode" data-val="MANUAL">Thủ công (Khuyên dùng)</button>',
        '      <button type="button" class="pc-choice-btn ' + (tele.pacingMode === 'ESTIMATED_PACING' ? 'is-active' : '') + '" data-action="pacing-mode" data-val="ESTIMATED_PACING">Estimated Pacing (WPM Timer)</button>',
        '    </div>',
        tele.pacingMode === 'ESTIMATED_PACING' ? (
          '<div style="display:flex;gap:6px;">' +
          [115, 128, 145].map(function (w) {
            return '<button type="button" class="pc-mini-btn ' + (tele.targetWpm === w ? 'is-active' : '') + '" data-action="set-wpm" data-val="' + w + '">' + w + ' WPM</button>';
          }).join('') + '</div><div class="pc-setting-note">Chế độ ước tính theo đồng hồ WPM — KHÔNG nghe giọng thật, luôn bấm ↑/↓ để chỉnh tay.</div>'
        ) : '',
        '    <div class="pc-toggle-row">',
        '      <span>🎙 Opt-in Voice Tracking (Bám cụm bằng Micro)</span>',
        '      <button type="button" class="pc-mini-btn ' + (st.active ? 'is-active' : '') + '" data-action="toggle-mic">' + (st.active ? 'Đang nghe · Tắt' : 'Bật (Tùy chọn)') + '</button>',
        '    </div>',
        '    <div class="pc-setting-note">' + esc(st.lastError || st.privacyDisclosure) + '</div>',
        '  </div>',

        // 4. Audience Monitor & Dual-Screen
        '  <div class="pc-setting-group">',
        '    <div class="pc-setting-title">4. Màn hình Khán giả & Dual-Screen</div>',
        '    <div class="pc-choice-grid">',
        '      <button type="button" class="pc-choice-btn ' + (m.quality === 'normal' ? 'is-active' : '') + '" data-action="mon-quality" data-val="normal">HD 720p (Sắc nét · Tự bảo vệ 60fps)</button>',
        '      <button type="button" class="pc-choice-btn ' + (m.quality === 'low' ? 'is-active' : '') + '" data-action="mon-quality" data-val="low">Eco 360p/540p (Máy nhẹ)</button>',
        '    </div>',
        '    <div style="display:flex;flex-wrap:wrap;gap:8px;">',
        '      <button type="button" class="pc-mini-btn ' + (m.isLiveCapture ? 'is-active' : '') + '" data-action="toggle-live-capture">' + (m.isLiveCapture ? '■ Dừng Live Screen Capture' : '● Bật Live Screen Capture (Audio OFF)') + '</button>',
        '      <button type="button" class="pc-mini-btn" data-action="open-wizard">🖥 Hướng dẫn 5 bước 2 Màn hình</button>',
        '    </div>',
        '    <div class="pc-toggle-row">',
        '      <span>■ Audience Blackout (Tạm phủ đen màn chiếu)</span>',
        '      <button type="button" class="pc-mini-btn ' + (ci.blackout ? 'is-active' : '') + '" data-action="toggle-blackout">' + (ci.blackout ? 'Đang Blackout · Tắt' : 'Bật Blackout') + '</button>',
        '    </div>',
        '    <div class="pc-toggle-row">',
        '      <span>🔇 Tắt tiếng màn hình Khán giả</span>',
        '      <button type="button" class="pc-mini-btn ' + (ci.audioMuted ? 'is-active' : '') + '" data-action="toggle-mute">' + (ci.audioMuted ? 'Đang Mute · Bật loa' : 'Tắt tiếng') + '</button>',
        '    </div>',
        '  </div>',

        // 5. Deck Version (Protected by Confirmation Dialog!)
        '  <div class="pc-setting-group">',
        '    <div class="pc-setting-title">5. Phiên bản kịch bản (Cần xác nhận khi đổi)</div>',
        '    <div class="pc-choice-grid">',
        (function () {
          var vA = getVerMeta('A'), vB = getVerMeta('B');
          return '      <button type="button" class="pc-choice-btn ' + (app.version === 'A' ? 'is-active' : '') + '" data-action="request-ver" data-val="A">' + esc(vA.label) + ' · ' + vA.beats + ' beats (' + vA.durTxt + ')</button>\n' +
            '      <button type="button" class="pc-choice-btn ' + (app.version === 'B' ? 'is-active' : '') + '" data-action="request-ver" data-val="B">' + esc(vB.label) + ' · ' + vB.beats + ' beats (' + vB.durTxt + ')</button>';
        })(),
        '    </div>',
        '  </div>',

        // 6. Live Telemetry
        '  <div class="pc-setting-group">',
        '    <div class="pc-setting-title">6. Chẩn đoán đồng bộ thời gian thực</div>',
        '    <div class="pc-telemetry-grid">',
        '      <div class="pc-tel-box"><div class="pc-tel-k">Command ACK Latency</div><div class="pc-tel-v">' + (tel.ackLatencyMs && tel.ackLatencyMs.avg != null ? (tel.ackLatencyMs.avg + ' ms') : '—') + '</div></div>',
        '      <div class="pc-tel-box"><div class="pc-tel-k">State Sync Latency</div><div class="pc-tel-v">' + (tel.syncLatencyMs && tel.syncLatencyMs.avg != null ? (tel.syncLatencyMs.avg + ' ms') : '—') + '</div></div>',
        '      <div class="pc-tel-box"><div class="pc-tel-k">Dropped / Blocked Dup Cmds</div><div class="pc-tel-v">' + (tel.droppedCommands || 0) + ' / ' + (tel.duplicateCommands || 0) + '</div></div>',
        '      <div class="pc-tel-box"><div class="pc-tel-k">Window Management API</div><div class="pc-tel-v">' + (ci.displayInfo && ci.displayInfo.apiSupported ? ci.displayInfo.permissionState : 'Fallback (Win+Shift+→)') + '</div></div>',
        '    </div>',
        '  </div>',
        '</div>'
      ].join('\n');
    }

    function renderModals() {
      var showAny = Boolean(app.wizardOpen || recovery.open || app.confirmVersionTarget);
      els['modal-backdrop'].classList.toggle('is-open', showAny);
      if (!showAny) return;

      // Modal 1: Version Switch Confirmation Guard
      if (app.confirmVersionTarget) {
        var tv = app.confirmVersionTarget;
        var curM = getVerMeta(app.version);
        var tgtM = getVerMeta(tv);
        els['modal-box'].innerHTML = [
          '<div class="pc-modal-head"><h2>Xác nhận chuyển sang ' + esc(tgtM.label) + '?</h2><button type="button" class="pc-mini-btn" data-action="cancel-ver">✕ Hủy</button></div>',
          '<div class="pc-modal-body">',
          '  <div class="pc-setting-note" style="font-size:14px;color:var(--pc-text);">Bạn sắp đổi kịch bản trình chiếu từ <strong>' + esc(curM.label) + '</strong> sang <strong>' + esc(tgtM.label) + ' (' + tgtM.beats + ' beats · ' + tgtM.durTxt + ')</strong>. Thao tác này sẽ đồng bộ sang màn hình Khán giả.</div>',
          '  <div style="display:flex;gap:10px;justify-content:flex-end;">',
          '    <button type="button" class="pc-dock-btn" data-action="cancel-ver">Giữ nguyên ' + esc(curM.shortLabel) + '</button>',
          '    <button type="button" class="pc-dock-btn pc-dock-next" style="flex:0 0 auto;" data-action="confirm-ver" data-val="' + tv + '">Xác nhận đổi sang Ver ' + tv + '</button>',
          '  </div>',
          '</div>'
        ].join('');
        return;
      }

      // Modal 2: 5-Step Dual-Screen Setup Wizard
      if (app.wizardOpen) {
        var ci = app.connInfo || sync.getConnectionInfo();
        var chk = ci.setupChecklist || {};
        var di = ci.displayInfo || {};
        var pos = getCurrentPos();
        els['modal-box'].innerHTML = [
          '<div class="pc-modal-head"><h2>🖥 Thiết lập Trình chiếu 2 Màn hình (5 bước chuẩn lớp học)</h2><button type="button" class="pc-mini-btn" data-action="close-overlays">✕ Đóng</button></div>',
          '<div class="pc-modal-body">',
          '  <div class="pc-wizard-step ' + (chk.extendedDisplayConfirmed ? 'is-done' : '') + '">',
          '    <span class="pc-step-num">1</span>',
          '    <div><strong>Bật chế độ Mở rộng màn hình (Extend Display)</strong><div class="pc-setting-note">Nhấn <code>Win + P</code> → chọn <strong>Extend</strong>. ' + esc(di.lastNote || '') + '</div></div>',
          '    <button type="button" class="pc-mini-btn" data-action="detect-displays">' + (di.apiSupported ? 'Kiểm tra màn hình' : 'Đã bật Extend ✓') + '</button>',
          '  </div>',
          '  <div class="pc-wizard-step ' + (chk.audienceOpened || ci.connected ? 'is-done' : '') + '">',
          '    <span class="pc-step-num">2</span>',
          '    <div><strong>Mở Cửa sổ Khán giả (Audience Stage)</strong><div class="pc-setting-note">Mở cửa sổ trình chiếu sạch hoàn toàn (không lộ lời thoại/phiên âm), giữ nguyên đúng Beat ' + pad2(pos.displayNumber) + '.</div></div>',
          '    <button type="button" class="pc-mini-btn is-active" data-action="reconnect-audience">Mở Audience Stage</button>',
          '  </div>',
          '  <div class="pc-wizard-step ' + (chk.movedToSecondScreen ? 'is-done' : '') + '">',
          '    <span class="pc-step-num">3</span>',
          '    <div><strong>Đưa Cửa sổ Khán giả sang Màn hình chiếu</strong><div class="pc-setting-note">Chọn cửa sổ Khán giả rồi nhấn <code>Win + Shift + →</code> (hoặc kéo sang màn hình chiếu). Trình duyệt không tự đặt màn hình nếu thiếu quyền hệ điều hành.</div></div>',
          '    <button type="button" class="pc-mini-btn" data-action="check-step" data-step="movedToSecondScreen">' + (chk.movedToSecondScreen ? 'Đã chuyển ✓' : 'Xác nhận đã chuyển') + '</button>',
          '  </div>',
          '  <div class="pc-wizard-step ' + (chk.fullscreenAndAudioChecked ? 'is-done' : '') + '">',
          '    <span class="pc-step-num">4</span>',
          '    <div><strong>Toàn màn hình (F) & Kiểm tra Loa Khán giả</strong><div class="pc-setting-note">Màn hình Khán giả là nguồn phát âm thanh duy nhất (tránh vang đôi).</div></div>',
          '    <div style="display:flex;gap:6px;"><button type="button" class="pc-mini-btn" data-action="aud-fullscreen">Toàn màn hình</button><button type="button" class="pc-mini-btn" data-action="aud-test-sound">🔊 Test Loa</button></div>',
          '  </div>',
          '  <div class="pc-wizard-step ' + (ci.connected ? 'is-done' : '') + '">',
          '    <span class="pc-step-num">5</span>',
          '    <div><strong>Xác nhận Đồng bộ LIVE & Confidence Monitor</strong><div class="pc-setting-note">Trạng thái hiện tại: <strong>' + esc(ci.connectionState) + '</strong> · Monitor: <strong>' + esc(monitor.getState().badge) + '</strong>. (Tùy chọn nâng cấp Live Screen Capture trong Cài đặt.)</div></div>',
          '    <button type="button" class="pc-mini-btn" data-action="resync-beat">↻ Kiểm tra đồng bộ</button>',
          '  </div>',
          '  <div class="pc-setting-note">Lưu ý trung thực: Thử nghiệm máy chiếu vật lý cần thực hiện trực tiếp trên phần cứng HDMI tại lớp học.</div>',
          '</div>'
        ].join('');
        return;
      }

      // Modal 3: Unified Presentation Recovery Panel (Forgot Line | Stage & Audio Rescue | Jump to Beat)
      if (recovery.open) {
        var rPos = getCurrentPos();
        var pkt = recovery.getPacket(rPos.cue, app.version);
        var ci2 = app.connInfo || sync.getConnectionInfo();
        var rTab = recovery.activeTab || 'SCRIPT';
        var tabBar = [
          '<div class="pc-reh-tabs">',
          '  <button type="button" class="pc-reh-tab ' + (rTab === 'SCRIPT' ? 'is-active' : '') + '" data-action="rec-tab" data-tab="SCRIPT">⚡ Quên lời thoại (Cứu nhanh)</button>',
          '  <button type="button" class="pc-reh-tab ' + (rTab === 'STAGE' ? 'is-active' : '') + '" data-action="rec-tab" data-tab="STAGE">🖥 Cứu kết nối · Blackout · Loa</button>',
          '  <button type="button" class="pc-reh-tab ' + (rTab === 'JUMP' ? 'is-active' : '') + '" data-action="rec-tab" data-tab="JUMP">↷ Nhảy thẳng tới Beat</button>',
          '</div>'
        ].join('');

        var tabBody = '';
        if (rTab === 'SCRIPT') {
          tabBody = [
            '<div class="pc-setting-note">Không cần hoảng — màn hình Khán giả vẫn giữ nguyên Beat ' + pad2(rPos.displayNumber) + '. Đọc 1 câu cứu ngắn dưới đây rồi nối sang nhịp tiếp theo:</div>',
            '<div class="pc-phrase-card is-active">',
            '  <div class="pc-phrase-meta"><span>CÂU CỨU NGẮN GỌN · BEAT ' + pad2(rPos.displayNumber) + '</span><span>100% OFFLINE</span></div>',
            '  <div class="pc-en-line">' + pron.renderInlineSentenceHtml(pkt.en) + '</div>',
            '  <div class="pc-vi-line">' + esc(pkt.vi) + '</div>',
            '</div>',
            '<div class="pc-phrase-card is-upcoming">',
            '  <div class="pc-phrase-meta"><span>Ý CHÍNH & CÂU NỐI SANG NHỊP TIẾP</span></div>',
            '  <div style="font-size:14px;color:var(--pc-text);font-weight:600;">' + esc(pkt.mainIdea) + '</div>',
            '  <div class="pc-vi-line" style="color:var(--pc-sky-bright);">' + esc(pkt.bridgeNext) + '</div>',
            '</div>'
          ].join('');
        } else if (rTab === 'STAGE') {
          tabBody = [
            '<div class="pc-choice-grid">',
            '  <button type="button" class="pc-choice-btn is-active" data-action="reconnect-audience">↻ Mở / Kết nối lại Khán giả (Giữ Beat ' + pad2(rPos.displayNumber) + ')</button>',
            '  <button type="button" class="pc-choice-btn" data-action="resync-beat">⇄ Đồng bộ lại đúng Beat hiện tại</button>',
            '  <button type="button" class="pc-choice-btn ' + (ci2.blackout ? 'is-active' : '') + '" data-action="toggle-blackout">' + (ci2.blackout ? '■ Tắt Audience Blackout' : '■ Bật Audience Blackout (Màn đen)') + '</button>',
            '  <button type="button" class="pc-choice-btn ' + (ci2.audioMuted ? 'is-active' : '') + '" data-action="toggle-mute">' + (ci2.audioMuted ? '🔊 Bật lại Loa Khán giả' : '🔇 Tắt tiếng Loa Khán giả') + '</button>',
            '</div>',
            '<div class="pc-setting-note">Mọi thao tác kết nối lại đều phục hồi chính xác Beat ' + pad2(rPos.displayNumber) + ' — KHÔNG BAO GIỜ tự nhảy về Beat 01.</div>'
          ].join('');
        } else if (rTab === 'JUMP') {
          var seq = schema.getSequence(app.version);
          tabBody = '<div class="pc-jump-grid">' + seq.map(function (c, i) {
            var isCur = (c.sceneId === app.sceneId && c.cueId === app.cueId);
            return '<button type="button" class="pc-jump-item ' + (isCur ? 'is-current' : '') + '" data-action="jump-beat" data-scene="' + esc(c.sceneId) + '" data-cue="' + esc(c.cueId) + '">' +
              '<div style="font-family:var(--pc-font-mono);font-size:11px;color:var(--pc-sky-bright);">BEAT ' + pad2(i + 1) + '</div>' +
              '<div style="font-size:13px;font-weight:700;margin-top:2px;">' + esc(c.title) + '</div>' +
            '</button>';
          }).join('') + '</div>';
        }

        els['modal-box'].innerHTML = [
          '<div class="pc-modal-head"><h2>⚠ Presentation Recovery — Beat ' + pad2(rPos.displayNumber) + '</h2><button type="button" class="pc-mini-btn" data-action="close-overlays">✕ Đóng (Esc)</button></div>',
          '<div class="pc-modal-body">' + tabBar + tabBody + '</div>'
        ].join('');
      }
    }

    function renderAll() {
      renderTopBar();
      renderMonitor();
      renderSmartCue();
      renderScriptArea();
      renderDock();
    }

    // =========================================================================
    // WIRE AUTHORITATIVE SYNC & MONITOR CALLBACKS
    // =========================================================================
    sync.onState = function (pkt) {
      if (!pkt || !pkt.state) return;
      app.audienceState = pkt.state;
      app.envelope = pkt.envelope || app.envelope;
      app.connInfo = sync.getConnectionInfo();
      app.pendingNavLabel = '';

      if (pkt.state.scriptPath && (pkt.state.scriptPath === 'A' || pkt.state.scriptPath === 'B')) {
        app.version = pkt.state.scriptPath;
      }

      var newScene = pkt.state.sceneId;
      var newCue = pkt.state.cueId;
      var beatChanged = (newScene && (newScene !== app.sceneId || newCue !== app.cueId));

      if (newScene) {
        app.sceneId = newScene;
        app.cueId = newCue || app.cueId;
      }

      monitor.ingestStatePreview(pkt.stagePreview, app.envelope);

      if (beatChanged) {
        var pos = getCurrentPos();
        if (pos.cue) {
          tele.onCueChanged(pos.cue, app.version);
          monitor.setFallbackThumb(pos.cue.thumb || '');
          if (!timing.started) timing.start(tele.speakingMode === 'REHEARSAL' ? 'FULL_REHEARSAL' : 'LIVE_PRESENTATION');
          timing.onBeatChanged(pos.cue.key, false, pos);
          coach.stop();
        }
        renderAll();
      } else {
        renderTopBar();
        renderMonitor();
        renderSmartCue();
        renderDock();
      }
      if (app.wizardOpen) renderModals();
      if (app.settingsOpen) renderSettingsDrawer();
    };

    sync.onLiveFrame = function (framePkt) {
      monitor.ingestLiveFrame(framePkt);
      renderMonitor();
    };

    sync.onConnectionChange = function (info) {
      app.connInfo = info;
      monitor.refreshStaleness();
      renderTopBar();
      renderMonitor();
      renderSmartCue();
      renderDock();
      if (app.wizardOpen || recovery.open) renderModals();
      if (app.settingsOpen) renderSettingsDrawer();
    };

    sync.onCommandStatus = function (st) {
      app.connInfo = sync.getConnectionInfo();
      if (st.status !== 'in_flight') app.pendingNavLabel = '';
      renderDock();
      if (app.settingsOpen) renderSettingsDrawer();
    };

    monitor.onChange = function () {
      renderMonitor();
      if (app.settingsOpen) renderSettingsDrawer();
    };

    // =========================================================================
    // EVENT DELEGATION (Single Clean Click/Input Handler)
    // =========================================================================
    root.addEventListener('click', function (ev) {
      var target = ev.target && ev.target.closest ? ev.target.closest('[data-action]') : null;
      if (!target) return;
      var action = target.getAttribute('data-action');
      var pos = getCurrentPos();

      if (action === 'next') cmdNext();
      else if (action === 'prev') cmdPrev();
      else if (action === 'replay') cmdReplay();
      else if (action === 'pause') cmdPause();
      else if (action === 'toggle-recovery') {
        app.settingsOpen = false;
        app.wizardOpen = false;
        recovery.toggle();
        renderSettingsDrawer();
        renderModals();
      }
      else if (action === 'toggle-settings') {
        app.wizardOpen = false;
        recovery.toggle(false);
        app.settingsOpen = !app.settingsOpen;
        renderSettingsDrawer();
        renderModals();
      }
      else if (action === 'open-wizard') {
        app.settingsOpen = false;
        recovery.toggle(false);
        app.wizardOpen = true;
        renderSettingsDrawer();
        renderModals();
      }
      else if (action === 'close-overlays') {
        app.settingsOpen = false;
        app.wizardOpen = false;
        app.confirmVersionTarget = null;
        recovery.toggle(false);
        renderSettingsDrawer();
        renderModals();
      }
      else if (action === 'mode') {
        var m = target.getAttribute('data-mode');
        tele.setSpeakingMode(m);
        coach.setLiveMode(m !== 'REHEARSAL');
        if (m === 'REHEARSAL') timing.setSessionMode('FULL_REHEARSAL');
        else timing.setSessionMode('LIVE_PRESENTATION');
        renderAll();
      }
      else if (action === 'toggle-monitor-focus') {
        monitor.toggleFocusExpanded();
        renderMonitor();
      }
      else if (action === 'reconnect-audience') {
        recovery.reconnectAudiencePreservingCue(pos.cue, app.version);
        renderAll();
        if (app.wizardOpen || recovery.open) renderModals();
      }
      else if (action === 'resync-beat') {
        recovery.resyncCurrentBeat(pos.cue, app.version);
        renderAll();
      }
      else if (action === 'detect-displays') {
        if (sync.displayInfo.apiSupported) {
          sync.detectExtendedDisplays().then(function () { if (app.wizardOpen) renderModals(); });
        } else {
          sync.updateChecklistStep('extendedDisplayConfirmed', true);
          if (app.wizardOpen) renderModals();
        }
      }
      else if (action === 'check-step') {
        sync.updateChecklistStep(target.getAttribute('data-step'), true);
        if (app.wizardOpen) renderModals();
      }
      else if (action === 'aud-fullscreen') {
        sync.sendCommand('requestFullscreen', {}, { bypassNavLock: true });
        sync.updateChecklistStep('fullscreenAndAudioChecked', true);
        if (app.wizardOpen) renderModals();
      }
      else if (action === 'aud-test-sound') {
        sync.sendCommand('testAudio', {}, { bypassNavLock: true });
        sync.updateChecklistStep('fullscreenAndAudioChecked', true);
        if (app.wizardOpen) renderModals();
      }
      else if (action === 'select-phrase') {
        var pIdx = parseInt(target.getAttribute('data-phrase-idx'), 10) || 0;
        tele.setPhraseIndex(pIdx, { manualOverride: true });
        renderScriptArea();
        renderSmartCue();
      }
      else if (action === 'next-phrase') {
        tele.nextPhrase();
        renderScriptArea();
        renderSmartCue();
      }
      else if (action === 'prev-phrase') {
        tele.prevPhrase();
        renderScriptArea();
        renderSmartCue();
      }
      else if (action === 'pron-mode') {
        pron.setMode(target.getAttribute('data-val'));
        savePrefs();
        renderScriptArea();
        renderSettingsDrawer();
      }
      else if (action === 'toggle-vi') {
        pron.setShowVi(!pron.showVi);
        savePrefs();
        renderScriptArea();
        renderSettingsDrawer();
      }
      else if (action === 'font-inc') {
        tele.adjustFontScale(0.1);
        document.documentElement.style.setProperty('--pc-font-scale', String(tele.fontScale));
        savePrefs();
        renderSettingsDrawer();
      }
      else if (action === 'font-dec') {
        tele.adjustFontScale(-0.1);
        document.documentElement.style.setProperty('--pc-font-scale', String(tele.fontScale));
        savePrefs();
        renderSettingsDrawer();
      }
      else if (action === 'font-reset') {
        tele.fontScale = 1.0;
        document.documentElement.style.setProperty('--pc-font-scale', '1');
        savePrefs();
        renderSettingsDrawer();
      }
      else if (action === 'pacing-mode') {
        var pm = target.getAttribute('data-val');
        tele.setPacingMode(pm);
        if (pm !== 'VOICE_TRACKING' && speech.active) speech.stop();
        renderSmartCue();
        renderSettingsDrawer();
      }
      else if (action === 'set-wpm') {
        tele.setTargetWpm(target.getAttribute('data-val'));
        renderSmartCue();
        renderSettingsDrawer();
      }
      else if (action === 'toggle-mic') {
        if (speech.active) {
          speech.stop();
          tele.setPacingMode('MANUAL');
        } else {
          tele.setPacingMode('VOICE_TRACKING');
          speech.start();
        }
        renderSmartCue();
        renderSettingsDrawer();
      }
      else if (action === 'mon-quality') {
        monitor.setQuality(target.getAttribute('data-val'));
        renderSettingsDrawer();
      }
      else if (action === 'toggle-live-capture') {
        if (monitor.isLiveCaptureActive()) monitor.stopLiveCapture();
        else monitor.startLiveCapture();
      }
      else if (action === 'toggle-blackout') {
        sync.setBlackout(!sync.blackout);
        if (recovery.open) renderModals();
        if (app.settingsOpen) renderSettingsDrawer();
      }
      else if (action === 'toggle-mute') {
        sync.setAudioMute(!sync.audioMuted);
        if (recovery.open) renderModals();
        if (app.settingsOpen) renderSettingsDrawer();
      }
      else if (action === 'request-ver') {
        var wantVer = target.getAttribute('data-val');
        if (wantVer && wantVer !== app.version) {
          app.settingsOpen = false;
          app.confirmVersionTarget = wantVer;
          renderSettingsDrawer();
          renderModals();
        }
      }
      else if (action === 'confirm-ver') {
        cmdSwitchVersionConfirmed(target.getAttribute('data-val'));
      }
      else if (action === 'cancel-ver') {
        app.confirmVersionTarget = null;
        renderModals();
      }
      else if (action === 'rec-tab') {
        recovery.setTab(target.getAttribute('data-tab'));
        renderModals();
      }
      else if (action === 'jump-beat') {
        cmdJumpToBeat(target.getAttribute('data-scene'), target.getAttribute('data-cue'));
      }
      else if (action === 'reh-tab') {
        rehearsal.activeTab = target.getAttribute('data-tab');
        renderScriptArea();
      }
      else if (action === 'coach-speak-phrase') {
        var phs = schema.getPhrases(pos.cue, app.version);
        var curP = phs[tele.activePhraseIndex] || phs[0];
        if (curP) coach.speak(curP.en);
      }
      else if (action === 'coach-speak-beat') {
        coach.speak(app.version === 'B' ? pos.cue.englishScriptB : pos.cue.englishScriptA);
      }
      else if (action === 'coach-speak-word') {
        coach.speak(target.getAttribute('data-word'));
      }
      else if (action === 'coach-stop') {
        coach.stop();
      }
      else if (action === 'coach-rate') {
        coach.setRate(parseFloat(target.getAttribute('data-rate')));
        renderScriptArea();
      }
      else if (action === 'toggle-flag') {
        rehearsal.toggleFlagBeat(pos.cue);
        renderScriptArea();
      }
      else if (action === 'qa-prev') {
        rehearsal.qaIndex = Math.max(0, rehearsal.qaIndex - 1);
        renderScriptArea();
      }
      else if (action === 'qa-next') {
        rehearsal.qaIndex += 1;
        renderScriptArea();
      }
      else if (action === 'reh-save-session') {
        rehearsal.recordSession(app.version, speech.getState());
        renderScriptArea();
      }
      else if (action === 'reh-reset') {
        rehearsal.resetStats();
        renderAll();
      }
    });

    root.addEventListener('input', function (ev) {
      if (ev.target && ev.target.getAttribute('data-action') === 'lex-search') {
        app.lexSearch = ev.target.value || '';
        renderScriptArea();
        var inp = els['script-stage'].querySelector('[data-action="lex-search"]');
        if (inp) { inp.focus(); inp.selectionStart = inp.selectionEnd = inp.value.length; }
      }
    });

    // Keyboard shortcuts (Presenter-safe, never fires inside inputs!)
    global.addEventListener('keydown', function (ev) {
      if (ev.target && (/^(INPUT|TEXTAREA|SELECT)$/i.test(ev.target.tagName))) return;
      if (ev.key === 'Escape') {
        app.settingsOpen = false;
        app.wizardOpen = false;
        app.confirmVersionTarget = null;
        recovery.toggle(false);
        renderSettingsDrawer();
        renderModals();
        return;
      }
      if (app.wizardOpen || app.confirmVersionTarget) return;

      if (ev.key === 'ArrowRight' || ev.key === ' ' || ev.key === 'PageDown') {
        ev.preventDefault();
        cmdNext();
      } else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp') {
        ev.preventDefault();
        cmdPrev();
      } else if (ev.key === 'ArrowDown') {
        ev.preventDefault();
        tele.nextPhrase();
        renderScriptArea();
        renderSmartCue();
      } else if (ev.key === 'ArrowUp') {
        ev.preventDefault();
        tele.prevPhrase();
        renderScriptArea();
        renderSmartCue();
      } else if (ev.key === 'r' || ev.key === 'R') {
        ev.preventDefault();
        cmdReplay();
      } else if (ev.key === 'p' || ev.key === 'P') {
        ev.preventDefault();
        cmdPause();
      } else if (ev.key === 'e' || ev.key === 'E') {
        ev.preventDefault();
        recovery.toggle();
        renderModals();
      } else if (ev.key === 'b' || ev.key === 'B') {
        ev.preventDefault();
        sync.setBlackout(!sync.blackout);
      } else if (ev.key === 'm' || ev.key === 'M') {
        ev.preventDefault();
        sync.setAudioMute(!sync.audioMuted);
      }
    });

    // =========================================================================
    // 250ms TICK LOOP (Live Timer, Estimated Pacing, Smart Cue, Stale Monitor)
    // =========================================================================
    setInterval(function () {
      var pos = getCurrentPos();
      timing.sampleTick(pos.cue, app.audienceState);
      if (tele.tickEstimatedPacing(pos.cue, app.version, app.audienceState, app.connInfo)) {
        renderScriptArea();
      }
      monitor.refreshStaleness();
      renderTopBar();
      renderMonitor();
      renderSmartCue();
    }, 250);

    // Expose clean API for workshop developers & automated acceptance suite
    global.CIFPresenterStudio = {
      schema: schema,
      sync: sync,
      monitor: monitor,
      pronunciation: pron,
      timing: timing,
      teleprompter: tele,
      speech: speech,
      coach: coach,
      recovery: recovery,
      rehearsal: rehearsal,
      getState: function () {
        var pos = getCurrentPos();
        return {
          version: app.version,
          sceneId: app.sceneId,
          cueId: app.cueId,
          beatNumber: pos.displayNumber,
          totalBeats: pos.total,
          speakingMode: tele.speakingMode,
          pacingMode: tele.pacingMode,
          pronunciationMode: pron.mode,
          showVi: pron.showVi,
          connection: sync.getConnectionInfo(),
          monitor: monitor.getState(),
          envelope: app.envelope,
          smartCue: tele.computeSmartCue(pos.cue, app.version, app.audienceState, app.envelope, sync.getConnectionInfo(), pos.next),
          telemetry: sync.getTelemetry()
        };
      },
      actions: {
        next: cmdNext,
        prev: cmdPrev,
        replay: cmdReplay,
        pause: cmdPause,
        jumpToBeat: cmdJumpToBeat,
        switchVersionConfirmed: cmdSwitchVersionConfirmed,
        setBlackout: function (on) { return sync.setBlackout(on); },
        setAudioMute: function (on) { return sync.setAudioMute(on); },
        openWizard: function () { app.settingsOpen = false; recovery.toggle(false); app.wizardOpen = true; renderSettingsDrawer(); renderModals(); },
        openSettings: function () { app.wizardOpen = false; recovery.toggle(false); app.settingsOpen = true; renderModals(); renderSettingsDrawer(); },
        openRecovery: function (tab) { app.settingsOpen = false; app.wizardOpen = false; recovery.toggle(true, tab || 'SCRIPT'); renderSettingsDrawer(); renderModals(); },
        closeOverlays: function () { app.settingsOpen = false; app.wizardOpen = false; app.confirmVersionTarget = null; recovery.toggle(false); renderSettingsDrawer(); renderModals(); }
      }
    };

    renderAll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(typeof window !== 'undefined' ? window : globalThis);
