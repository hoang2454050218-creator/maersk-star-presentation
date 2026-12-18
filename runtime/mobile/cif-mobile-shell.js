/* ============================================================================
   CIF SLIDES REUSABLE MODULE — FLAGSHIP MOBILE EXPERIENCE SHELL
   Zero-impact on Desktop (>1024px fine pointer).
   Provides:
     - Mode A: Portrait Audience (Exact 16:9 Stage + Canonical Context + 1-Hand Dock)
     - Mode B: Landscape Cinema Mode (Full 100dvw x 100dvh, Auto-Hide Controls, Safe Areas)
     - Zero-Reset Orientation Continuity (Portrait <-> Landscape preserves beat/progress/audio)
     - Safe Touch Swipe Gestures (28px edge guard, vertical/slider exclusion, toggleable)
     - Chapter & Beat Bottom Sheet, Unified Mobile Audio Sheet, Quality & Watch Mode Settings
     - Strict Privacy: NEVER exposes private presenter script, VN pronunciation, or recovery text
   ============================================================================ */
(function (global) {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function isMobileRoleBlocked() {
    var qs = new URLSearchParams(global.location.search || '');
    return qs.get('role') === 'presenter-console' || qs.get('dual') === 'audience' || qs.get('audience') === '1' || qs.get('chrome') === '0';
  }

  function shouldActivateMobileShell() {
    if (isMobileRoleBlocked()) return false;
    var qs = new URLSearchParams(global.location.search || '');
    if (qs.get('mobile') === '1') return true;
    if (qs.get('mobile') === '0') return false;
    var w = global.innerWidth || 1280;
    var h = global.innerHeight || 720;
    var minDim = Math.min(w, h);
    var coarse = Boolean(global.matchMedia && global.matchMedia('(pointer: coarse)').matches);
    // Activate on all phones (portrait/landscape <= 932x430) & tablets (<= 1024 with coarse touch OR <= 820 portrait)
    // NEVER activates on desktop 1366x768, 1920x1080, 2560x1440!
    if (w <= 960 && minDim <= 460) return true;        // phones portrait & landscape (320x568 .. 932x430)
    if (w <= 860 && h > w) return true;                // portrait tablets (768x1024, 820x1180)
    if (coarse && w <= 1180 && minDim <= 840) return true; // landscape touch tablets (1024x768, 1180x820)
    return false;
  }

  function bootMobileShell() {
    if (isMobileRoleBlocked() || !global.CIFDeck) return;

    var deck = global.CIFDeck;
    var manifest = deck.getManifest ? deck.getManifest() : {};
    var profile = global.CIFMobileProfile ? new global.CIFMobileProfile() : null;
    var viewportEl = document.querySelector('.cif-viewport');
    var stageEl = document.querySelector('.cif-stage');
    if (!viewportEl || !stageEl) return;

    var prefs = { swipeEnabled: true, watchMode: false };
    try {
      var saved = JSON.parse(global.localStorage.getItem('cif-mobile-prefs') || '{}');
      if (typeof saved.swipeEnabled === 'boolean') prefs.swipeEnabled = saved.swipeEnabled;
    } catch (_) {}
    function savePrefs() {
      try { global.localStorage.setItem('cif-mobile-prefs', JSON.stringify({ swipeEnabled: prefs.swipeEnabled })); } catch (_) {}
    }

    var state = {
      active: false,
      orientation: 'portrait', // portrait | landscape
      cinemaMode: false,
      hudVisible: true,
      hudTimer: null,
      audioPromptDismissed: false,
      activeSheet: null, // 'chapters' | 'audio' | 'settings' | null
      wasPausedBeforeSheet: false,
      watchTimer: null,
      lastSwipeTs: 0,
      toastTimer: null
    };

    // Build clean non-intrusive DOM containers (inserted around existing .cif-viewport WITHOUT recreating or moving scenes!)
    var topBar = document.createElement('header');
    topBar.className = 'mob-top-bar';
    topBar.innerHTML =
      '<div class="mob-top-id">' +
      '  <span class="mob-beat-chip" data-mob="beat-chip">01 / 25</span>' +
      '  <span class="mob-ch-mini" data-mob="ch-mini">—</span>' +
      '</div>' +
      '<div class="mob-top-acts">' +
      '  <button type="button" class="mob-icon-btn" data-mob-act="open-audio" aria-label="Âm thanh"><span data-mob="aud-ico">🔇</span></button>' +
      '  <button type="button" class="mob-icon-btn" data-mob-act="toggle-cinema" aria-label="Chế độ rạp chiếu">⛶ Rạp chiếu</button>' +
      '</div>';

    var animBar = document.createElement('div');
    animBar.className = 'mob-anim-bar';
    animBar.innerHTML = '<div class="mob-anim-fill" data-mob="anim-fill"></div>';

    var portraitCtx = document.createElement('section');
    portraitCtx.className = 'mob-portrait-ctx';
    portraitCtx.setAttribute('aria-label', 'Thông tin phân cảnh');
    portraitCtx.innerHTML =
      '<div class="mob-ctx-card">' +
      '  <div class="mob-ctx-eyebrow" data-mob="ctx-eyebrow">CHAPTER I</div>' +
      '  <h2 class="mob-ctx-title" data-mob="ctx-title">—</h2>' +
      '  <p class="mob-ctx-summary" data-mob="ctx-summary">—</p>' +
      '</div>' +
      '<div class="mob-audio-start" data-mob="audio-start">' +
      '  <div class="mob-audio-start-lbl">Âm thanh điện ảnh 48kHz — chọn chế độ bắt đầu:</div>' +
      '  <div class="mob-audio-start-btns">' +
      '    <button type="button" class="mob-btn-sound-go" data-mob-act="start-with-sound">🔊 Bật âm thanh</button>' +
      '    <button type="button" class="mob-btn-silent-go" data-mob-act="start-silent">🔇 Xem im lặng</button>' +
      '  </div>' +
      '</div>';

    var portraitDock = document.createElement('footer');
    portraitDock.className = 'mob-portrait-dock';
    portraitDock.innerHTML =
      '<div class="mob-deck-prog-wrap">' +
      '  <div class="mob-deck-prog-meta"><span data-mob="prog-left">Tiến độ bài: Beat 1 / 25 (Ver A)</span><span data-mob="prog-right">Hiệu ứng: 0%</span></div>' +
      '  <div class="mob-deck-prog-track"><div class="mob-deck-prog-fill" data-mob="deck-prog-fill" style="width:4%"></div></div>' +
      '</div>' +
      '<div class="mob-dock-primary">' +
      '  <button type="button" data-mob-act="prev" aria-label="Nhịp trước">← Trước</button>' +
      '  <button type="button" data-mob-act="pause" aria-label="Tạm dừng hoặc Tiếp tục"><span data-mob="pause-ico">⏸</span></button>' +
      '  <button type="button" class="mob-btn-next" data-mob-act="next" aria-label="Nhịp tiếp theo">Tiếp theo →</button>' +
      '</div>' +
      '<div class="mob-dock-secondary">' +
      '  <button type="button" data-mob-act="replay">↻ Phát lại</button>' +
      '  <button type="button" data-mob-act="open-chapters">☰ Chương</button>' +
      '  <button type="button" data-mob-act="open-audio"><span data-mob="aud-btn-lbl">🔊 Loa</span></button>' +
      '  <button type="button" data-mob-act="open-settings">⚙ Cài đặt</button>' +
      '</div>';

    // Landscape / Cinema Floating Auto-Hide HUD
    var cinemaHud = document.createElement('div');
    cinemaHud.className = 'mob-cinema-hud';
    cinemaHud.innerHTML =
      '<div class="mob-cinema-top">' +
      '  <div class="mob-cinema-pill"><span data-mob="c-beat" style="color:#38BDF8;font-family:monospace;">01/25</span><span data-mob="c-title">—</span></div>' +
      '  <div class="mob-cinema-top-btns">' +
      '    <button type="button" data-mob-act="open-chapters">☰ Chương</button>' +
      '    <button type="button" data-mob-act="open-audio"><span data-mob="c-aud-lbl">🔇 Loa</span></button>' +
      '    <button type="button" data-mob-act="open-settings">⚙</button>' +
      '    <button type="button" data-mob-act="toggle-cinema" data-mob="c-fs-btn">⛶ Toàn màn hình</button>' +
      '  </div>' +
      '</div>' +
      '<div class="mob-cinema-bottom">' +
      '  <div class="mob-cinema-bar">' +
      '    <button type="button" data-mob-act="prev">←</button>' +
      '    <button type="button" data-mob-act="pause"><span data-mob="c-pause-ico">⏸</span></button>' +
      '    <button type="button" data-mob-act="replay">↻</button>' +
      '    <button type="button" class="mob-c-next" data-mob-act="next">Tiếp theo →</button>' +
      '  </div>' +
      '</div>';

    // WebGL Fallback inside .cif-viewport
    var glFb = document.createElement('div');
    glFb.className = 'mob-webgl-fallback';
    glFb.innerHTML = '<img data-mob="gl-fb-img" alt="Canonical frame fallback" /><button type="button" class="mob-webgl-fb-pill" data-mob-act="retry-webgl">Đồ họa WebGL tạm dừng — Chạm để tải lại</button>';
    viewportEl.appendChild(glFb);

    // Bottom Sheet Modal
    var sheetBackdrop = document.createElement('div');
    sheetBackdrop.className = 'mob-sheet-backdrop';
    sheetBackdrop.innerHTML =
      '<div class="mob-sheet" role="dialog" aria-modal="true">' +
      '  <div class="mob-sheet-hdr"><h3 data-mob="sheet-title">—</h3><button type="button" class="mob-sheet-close" data-mob-act="close-sheet" aria-label="Đóng">✕</button></div>' +
      '  <div class="mob-sheet-body" data-mob="sheet-body"></div>' +
      '</div>';

    var toast = document.createElement('div');
    toast.className = 'mob-toast';

    // Insert cleanly around .cif-viewport in document.body
    document.body.insertBefore(topBar, viewportEl);
    viewportEl.insertAdjacentElement('afterend', animBar);
    animBar.insertAdjacentElement('afterend', portraitCtx);
    portraitCtx.insertAdjacentElement('afterend', portraitDock);
    document.body.appendChild(cinemaHud);
    document.body.appendChild(sheetBackdrop);
    document.body.appendChild(toast);

    function q(name) { return document.querySelector('[data-mob="' + name + '"]'); }

    function showToast(msg) {
      toast.textContent = msg;
      toast.classList.add('is-visible');
      if (state.toastTimer) clearTimeout(state.toastTimer);
      state.toastTimer = setTimeout(function () { toast.classList.remove('is-visible'); }, 2200);
    }

    function resetCinemaHudAutoHide() {
      state.hudVisible = true;
      cinemaHud.classList.remove('is-hidden');
      if (state.hudTimer) clearTimeout(state.hudTimer);
      if (state.orientation === 'landscape' || state.cinemaMode) {
        state.hudTimer = setTimeout(function () {
          if (!state.activeSheet) {
            state.hudVisible = false;
            cinemaHud.classList.add('is-hidden');
          }
        }, 3200);
      }
    }

    // Exact 16:9 Stage Scale (Zero crop, zero stretch, zero scene reset!)
    function applyMobileScale() {
      if (!state.active) return;
      var r = viewportEl.getBoundingClientRect();
      var availW = Math.max(240, r.width);
      var availH = Math.max(135, r.height);
      var sc = Math.min(availW / 1600, availH / 900);
      document.documentElement.style.setProperty('--cif-stage-scale', sc.toFixed(5));
      stageEl.style.transform = 'scale(' + sc.toFixed(5) + ')';
    }

    function updateResponsiveMode() {
      var want = shouldActivateMobileShell();
      state.active = want;
      document.body.classList.toggle('cif-mobile-active', want);
      if (!want) {
        var wasActive = document.body.classList.contains('cif-mobile-portrait') || document.body.classList.contains('cif-mobile-landscape');
        document.body.classList.remove('cif-mobile-portrait', 'cif-mobile-landscape', 'cif-mobile-cinema');
        stageEl.style.transform = '';
        if (wasActive && deck && typeof deck.updateScale === 'function') {
          global.requestAnimationFrame(function () { deck.updateScale(); });
        }
        return;
      }
      // Strictly never stay in broken legacy reader mode on mobile!
      document.body.classList.remove('cif-reader-mode');

      var w = global.innerWidth || 390;
      var h = global.innerHeight || 844;
      var isLand = (w > h) && (h <= 620 || w <= 1180);
      var prevOri = state.orientation;
      state.orientation = isLand ? 'landscape' : 'portrait';

      document.body.classList.toggle('cif-mobile-portrait', !isLand);
      document.body.classList.toggle('cif-mobile-landscape', isLand);
      document.body.classList.toggle('cif-mobile-cinema', state.cinemaMode);

      if (prevOri !== state.orientation && isLand) {
        resetCinemaHudAutoHide();
      }
      // Defer 1 frame so CSS layout settles before measuring exact viewportEl rect (zero reset of cue/audio!)
      global.requestAnimationFrame(applyMobileScale);
      setTimeout(applyMobileScale, 120);
    }

    // Public-Safe Audience Editorial Sanitizer (NEVER exposes director/engineering jargon!)
    var PUBLIC_BEAT_TITLES = {
      'beat-03-arrival-1883': '1883 · Captain Peter Mærsk Møller',
      'beat-04-lost-sailing-ship': 'Valkyrien · Lost off Scotland',
      'beat-08-prayed-recovery': 'A Prayer at Sea',
      'beat-12-company-identity': 'From Memory to Company Identity',
      'beat-17-385-containers': '385 Containers · Adrian Mærsk',
      'beat-21-historical-journey': 'Across Four Maritime Eras',
      'beat-22-the-world-changed': 'The world changed.',
      'beat-23-maersk-changed': 'Maersk changed with it.',
      'beat-24-the-star-remained': 'But the star remained.'
    };

    var PUBLIC_BEAT_CAPTIONS = {
      'beat-01-opening-star': 'The white seven-pointed Maersk star — a maritime emblem seen on vessels and containers worldwide.',
      'beat-02-modern-world': 'Its story began more than a century ago, long before Maersk became a global logistics leader.',
      'beat-03-arrival-1883': 'Turning back to 1883 and Danish maritime captain Peter Mærsk Møller in the age of sail.',
      'beat-04-lost-sailing-ship': 'Captain Peter Mærsk Møller lost his sailing barque Valkyrien in a fierce gale off the Scottish coast.',
      'beat-05-steam-engineering': 'Rather than stepping aside, he studied marine steam engineering to master a new era of shipping.',
      'beat-06-age-fifty': 'At age fifty, he qualified as a steamship master — proving courage to adapt at any stage of life.',
      'beat-07-anna-ill-at-sea': 'On an earlier voyage at sea, Peter’s wife Anna fell seriously ill far from home.',
      'beat-08-prayed-recovery': 'According to Maersk’s published family history, Peter prayed quietly for Anna’s recovery.',
      'beat-09-star-of-hope': 'A single star broke through dark storm clouds. Anna recovered, and the star endured as a memory of hope.',
      'beat-10-1886-laura-funnel': 'In 1886, Peter placed a white seven-pointed star on the blue funnel band of his steamship Laura in Anna’s honour.',
      'beat-11-1904-svendborg': 'In 1904, Peter and his son A.P. Møller founded Steamship Company Svendborg in Denmark.',
      'beat-12-company-identity': 'A personal symbol of gratitude and hope became the enduring house flag of a shipping company.',
      'beat-13-demand-driven-tramp': 'Early cargo voyages followed demand port-to-port across shifting global trade routes.',
      'beat-14-1928-ford-liner': 'A 1928 agreement with Ford transitioned Maersk from tramp shipping to scheduled liner services.',
      'beat-15-predictable-timetables': 'Fixed routes and predictable timetables enabled customers worldwide to plan supply chains reliably.',
      'beat-16a-break-bulk-cargo': 'Before containerisation, cargo was loaded and unloaded slowly piece by piece in break-bulk slings.',
      'beat-16b-container-assembly': 'Standardised steel containers unified loose cargo into modular units — launching aboard Adrian Mærsk in 1975.',
      'beat-17-385-containers': 'Adrian Mærsk departed in September 1975 carrying 385 standardised containers on its maiden containerised voyage.',
      'beat-18-sealed-steel-unit': 'Goods remained protected and sealed inside one standardised steel unit from origin to destination.',
      'beat-19-intermodal-transfer': 'Intermodal cranes transfer the same sealed container smoothly from ocean vessel directly to port terminals.',
      'beat-20-multiple-modes': 'From ship to truck and freight rail without repacking — forming modern connected global logistics.',
      'beat-21-historical-journey': 'From wooden sailing barques to steamships, scheduled liners, and global intermodal container fleets.',
      'beat-22-the-world-changed': 'Harbours, vessels, and global supply chains transformed beyond recognition over more than a century.',
      'beat-23-maersk-changed': 'Maersk adapted across every industrial era — evolving from a single ship into an integrated logistics network.',
      'beat-24-the-star-remained': 'Progress requires the courage to change, while identity gives that change meaning.'
    };

    function sanitizePublicTitle(raw, cueId) {
      if (cueId && PUBLIC_BEAT_TITLES[cueId]) return PUBLIC_BEAT_TITLES[cueId];
      var s = String(raw || '').replace(/^Beat\s+\d+[A-B]?\s*[—–-]\s*/i, '').trim();
      // Strip parenthetical technical/director notes while preserving clean historical years/ship names
      s = s.replace(/\s*\([^)]*(?:Invariant|Vertical Axis|Transformation|Spatial|Oren-Nayar|Multi-Axis|Cutaway|Match-Cut|Shared-Horizon|Documentary System|Closed Overcast|Woven Wool|Tear-Off|WebGL|Shader|3D|Hold|Optional|->|↔)[^)]*\)/gi, '').trim();
      s = s.replace(/\s*->\s*/g, ' · ').replace(/^["“]|["”]$/g, '').trim();
      return s || String(raw || '');
    }

    function normalizeChapterLabel(rawCh, sceneIndex) {
      var s = String(rawCh || ('Chapter ' + (sceneIndex + 1))).replace(/\s*\(\d{2}:\d{2}[^)]*\)/g, '').trim();
      s = s.replace(/\s*[—–-]\s*/g, ' · ');
      // Normalize ALL-CAPS CHAPTER headers to consistent Title Case
      if (s === s.toUpperCase() && s.length > 6) {
        s = s.toLowerCase().replace(/\b([a-z])/g, function (m) { return m.toUpperCase(); })
             .replace(/\b(Ii|Iii|Iv|Vi)\b/g, function (m) { return m.toUpperCase(); })
             .replace(/\b(To|Of|The|With|A)\b/g, function (m, w, off) { return off === 0 ? m : w.toLowerCase(); });
      }
      return s;
    }

    function getCanonicalAudienceCopy(st) {
      var scenes = Array.isArray(manifest.scenes) ? manifest.scenes : [];
      var scnMeta = scenes[st.sceneIndex] || {};
      var chTitle = normalizeChapterLabel(scnMeta.chapter || st.chapterHeader, st.sceneIndex);
      var beatTitle = sanitizePublicTitle(st.cueTitle || scnMeta.title || '', st.cueId);
      // Strictly PUBLIC beat-specific editorial caption ONLY (never private script/pronunciation/director notes!)
      var summary = (st.cueId && PUBLIC_BEAT_CAPTIONS[st.cueId]) || scnMeta.main_message || manifest.subtitle || '';
      return { chapter: chTitle, title: beatTitle, summary: summary };
    }

    function syncMobileUI() {
      if (!state.active) return;
      var st = deck.getOrchestratorState ? deck.getOrchestratorState() : null;
      if (!st) return;

      var beatNum = st.globalBeatIndex || 1;
      var beatTot = st.totalBeats || 25;
      var padBeat = String(beatNum).padStart(2, '0');
      var copy = getCanonicalAudienceCopy(st);

      if (q('beat-chip')) q('beat-chip').textContent = padBeat + ' / ' + beatTot;
      if (q('ch-mini')) q('ch-mini').textContent = copy.chapter;
      if (q('ctx-eyebrow')) q('ctx-eyebrow').innerHTML = esc(copy.chapter) + ' · <span style="white-space:nowrap;">BEAT ' + padBeat + '/' + beatTot + '</span>';
      if (q('ctx-title')) q('ctx-title').textContent = copy.title;
      if (q('ctx-summary')) q('ctx-summary').textContent = copy.summary;

      // Distinct Presentation Progress vs Animation Progress
      var animFrac = st.narrativeComplete ? 1 : (typeof st.revealProgress === 'number' ? Math.max(0, Math.min(1, st.revealProgress)) : 0);
      if (q('anim-fill')) q('anim-fill').style.transform = 'scaleX(' + animFrac.toFixed(3) + ')';
      if (q('prog-left')) q('prog-left').textContent = 'Tiến độ bài: Beat ' + beatNum + ' / ' + beatTot + ' (Ver ' + (st.scriptPath || 'A') + ')';
      if (q('prog-right')) q('prog-right').textContent = st.narrativeComplete ? 'Sẵn sàng bấm tiếp' : ('Hiệu ứng: ' + Math.round(animFrac * 100) + '%');
      if (q('deck-prog-fill')) q('deck-prog-fill').style.width = ((beatNum / Math.max(1, beatTot)) * 100).toFixed(1) + '%';

      // Landscape HUD
      if (q('c-beat')) q('c-beat').textContent = padBeat + '/' + beatTot;
      if (q('c-title')) q('c-title').textContent = copy.title;
      if (q('c-fs-btn')) q('c-fs-btn').textContent = (document.fullscreenElement || state.cinemaMode) ? '✕ Thoát rạp' : '⛶ Toàn màn hình';

      // Pause icons
      var pIco = st.paused ? '▶' : '⏸';
      if (q('pause-ico')) q('pause-ico').textContent = pIco;
      if (q('c-pause-ico')) q('c-pause-ico').textContent = pIco;

      // Audio state
      var aSt = (global.CIFAudio && typeof global.CIFAudio.getState === 'function') ? global.CIFAudio.getState() : null;
      var audioActive = Boolean(aSt && aSt.unlocked && !aSt.muted && aSt.mode !== 'silent');
      if (q('aud-ico')) q('aud-ico').textContent = audioActive ? '🔊' : '🔇';
      if (q('aud-btn-lbl')) q('aud-btn-lbl').textContent = audioActive ? '🔊 Loa' : '🔇 Tắt loa';
      if (q('c-aud-lbl')) q('c-aud-lbl').textContent = audioActive ? '🔊 Loa' : '🔇 Loa';
      if (q('audio-start')) {
        q('audio-start').classList.toggle('is-hidden', state.audioPromptDismissed || audioActive);
      }

      // WebGL context-loss fallback frame
      if (profile && profile.contextLost) {
        var thumb = 'qa/cue-thumbs/' + encodeURIComponent(st.sceneId) + '/' + encodeURIComponent(st.cueId) + '.jpg';
        if (q('gl-fb-img')) q('gl-fb-img').src = thumb;
        glFb.classList.add('is-visible');
      } else {
        glFb.classList.remove('is-visible');
      }

      // Watch Mode auto-advance (ONLY when explicitly enabled by user — never overrides Live Presenter!)
      scheduleWatchTick(st);
    }

    function scheduleWatchTick(st) {
      if (state.watchTimer) { clearTimeout(state.watchTimer); state.watchTimer = null; }
      if (!prefs.watchMode || !st || st.paused || state.activeSheet) return;
      if (st.globalBeatIndex >= st.totalBeats) {
        prefs.watchMode = false;
        showToast('Đã kết thúc chế độ Xem tự động');
        return;
      }
      if (st.narrativeComplete) {
        state.watchTimer = setTimeout(function () {
          if (prefs.watchMode && !state.activeSheet && !deck.isMotionPaused()) {
            deck.smartNext({ bypassDebounce: true });
          }
        }, 4200);
      }
    }

    // Bottom Sheets (Chapters / Audio / Settings)
    function openSheet(kind) {
      if (!state.activeSheet) {
        state.wasPausedBeforeSheet = deck.isMotionPaused ? deck.isMotionPaused() : false;
        if (!state.wasPausedBeforeSheet && deck.pauseMotion) deck.pauseMotion(true);
      }
      state.activeSheet = kind;
      renderSheet();
      sheetBackdrop.classList.add('is-open');
    }

    function closeSheet() {
      sheetBackdrop.classList.remove('is-open');
      state.activeSheet = null;
      if (!state.wasPausedBeforeSheet && deck.isMotionPaused && deck.isMotionPaused()) {
        deck.pauseMotion(false);
      }
      syncMobileUI();
    }

    function renderSheet() {
      var st = deck.getOrchestratorState();
      var titleEl = q('sheet-title');
      var bodyEl = q('sheet-body');
      if (!titleEl || !bodyEl || !st) return;

      if (state.activeSheet === 'chapters') {
        titleEl.textContent = 'Điều hướng 6 Chương · ' + st.totalBeats + ' Nhịp (Ver ' + (st.scriptPath || 'A') + ')';
        var seq = deck.getDeckBeatSequence ? deck.getDeckBeatSequence(st.scriptPath || 'A') : [];
        var scenes = manifest.scenes || [];
        var html = scenes.map(function (scn, sIdx) {
          var scBeats = seq.filter(function (b) { return b.sceneIndex === sIdx; });
          var firstCid = (scBeats[0] && scBeats[0].cueDef && scBeats[0].cueDef.cueId) || (scBeats[0] && scBeats[0].cueId) || '';
          var thumb = firstCid ? ('qa/cue-thumbs/' + encodeURIComponent(scn.scene_id) + '/' + encodeURIComponent(firstCid) + '.jpg') : '';
          return '<div class="mob-ch-item">' +
            '<div class="mob-ch-row" data-jump-scene="' + sIdx + '">' +
            '  <img src="' + esc(thumb) + '" alt="' + esc(scn.title) + '" loading="lazy" />' +
            '  <div style="min-width:0;">' +
            '    <div style="font-size:11px;color:#38BDF8;font-weight:700;">CHƯƠNG 0' + (sIdx + 1) + ' · ' + scBeats.length + ' NHỊP</div>' +
            '    <div style="font-size:14.5px;font-weight:700;color:#F8FAFC;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(scn.title) + '</div>' +
            '    <div class="mob-ch-desc">' + esc(scn.main_message || '') + '</div>' +
            '  </div>' +
            '</div>' +
            '<div class="mob-beat-chips">' +
            scBeats.map(function (b) {
              var cid = (b.cueDef && b.cueDef.cueId) || b.cueId || '';
              var rawT = String((b.cueDef && (b.cueDef.title || b.cueDef.label)) || cid || '');
              var cleanT = sanitizePublicTitle(rawT, cid);
              var isCur = (b.sceneId === st.sceneId && cid === st.cueId);
              return '<button type="button" class="mob-beat-chip-btn' + (isCur ? ' is-current' : '') + '" data-jump-beat="' + esc(b.sceneId) + '::' + esc(cid) + '">#' + String(b.globalBeatIndex).padStart(2, '0') + ' · ' + esc(cleanT) + '</button>';
            }).join('') +
            '</div></div>';
        }).join('');
        bodyEl.innerHTML = html;
      } else if (state.activeSheet === 'audio') {
        titleEl.textContent = 'Âm thanh trình chiếu (48 kHz)';
        var aSt = (global.CIFAudio && global.CIFAudio.getState) ? global.CIFAudio.getState() : { mode: 'speaker', volume: 0.85, unlocked: false, muted: false };
        var volPct = Math.round((aSt.volume || 0.85) * 100);
        bodyEl.innerHTML =
          '<div class="mob-setting-row"><span>Trạng thái loa</span><strong style="color:' + (aSt.unlocked && !aSt.muted && aSt.mode !== 'silent' ? '#4ADE80' : '#EAB676') + ';">' + (aSt.unlocked ? (aSt.muted || aSt.mode === 'silent' ? 'Đang tắt tiếng' : 'Đang bật · ' + esc(aSt.mode)) : 'Chưa mở khóa (bấm Bật âm thanh)') + '</strong></div>' +
          '<div class="mob-setting-row"><span>Chế độ âm thanh</span><div class="mob-setting-btns">' +
          '  <button type="button" class="' + (aSt.mode === 'speaker' ? 'is-active' : '') + '" data-aud-mode="speaker">Speaker</button>' +
          '  <button type="button" class="' + (aSt.mode === 'cinema' ? 'is-active' : '') + '" data-aud-mode="cinema">Cinema</button>' +
          '  <button type="button" class="' + (aSt.mode === 'silent' ? 'is-active' : '') + '" data-aud-mode="silent">Silent</button>' +
          '</div></div>' +
          '<div class="mob-setting-row" style="flex-direction:column;align-items:stretch;">' +
          '  <div style="display:flex;justify-content:space-between;"><span>Âm lượng</span><strong data-mob="vol-val">' + volPct + '%</strong></div>' +
          '  <input type="range" min="0" max="100" value="' + volPct + '" data-mob-vol style="width:100%;height:36px;accent-color:#38BDF8;" />' +
          '</div>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">' +
          '  <button type="button" class="mob-btn-sound-go" style="min-height:46px;border-radius:9px;font-weight:700;" data-mob-act="start-with-sound">🔊 Mở khóa / Bật loa</button>' +
          '  <button type="button" class="mob-btn-silent-go" style="min-height:46px;border-radius:9px;font-weight:700;" data-mob-act="test-sound">♪ Thử âm thanh</button>' +
          '</div>';
      } else if (state.activeSheet === 'settings') {
        titleEl.textContent = 'Cài đặt Di động & Hiệu năng';
        var qSt = profile ? profile.getState() : { userPref: 'AUTO', activeProfile: 'HIGH', dprCap: 2, measuredFps: 60 };
        var curVer = st.scriptPath || 'A';
        bodyEl.innerHTML =
          '<div class="mob-setting-row"><span>Phiên bản bài</span><div class="mob-setting-btns">' +
          '  <button type="button" class="' + (curVer === 'A' ? 'is-active' : '') + '" data-mob-ver="A">Ver A (25 · 3m40s)</button>' +
          '  <button type="button" class="' + (curVer === 'B' ? 'is-active' : '') + '" data-mob-ver="B">Ver B (23 · 2m58s)</button>' +
          '</div></div>' +
          '<div class="mob-setting-row" style="flex-direction:column;align-items:stretch;gap:8px;">' +
          '  <div style="display:flex;justify-content:space-between;"><span>Chất lượng đồ họa</span><span style="font-size:12px;color:#38BDF8;">Đang chạy: ' + esc(qSt.activeProfile) + ' (DPR≤' + qSt.dprCap + ')</span></div>' +
          '  <div class="mob-setting-btns">' +
          ['AUTO', 'HIGH', 'BALANCED', 'COMPATIBILITY', 'REDUCED_MOTION'].map(function (p) {
            var lbl = { AUTO: 'Tự động', HIGH: 'Cao', BALANCED: 'Cân bằng', COMPATIBILITY: 'Tương thích', REDUCED_MOTION: 'Giảm chuyển động' }[p];
            return '<button type="button" class="' + (qSt.userPref === p ? 'is-active' : '') + '" data-mob-qual="' + p + '">' + lbl + '</button>';
          }).join('') +
          '  </div>' +
          '</div>' +
          '<div class="mob-setting-row"><span>Vuốt ngang chuyển nhịp</span><button type="button" class="' + (prefs.swipeEnabled ? 'is-active' : '') + '" style="min-height:40px;padding:0 14px;border-radius:7px;" data-mob-act="toggle-swipe">' + (prefs.swipeEnabled ? 'Đang bật' : 'Đã tắt') + '</button></div>' +
          '<div class="mob-setting-row"><div><div>Chế độ Xem tự động (Watch Mode)</div><div style="font-size:11.5px;color:#8B98AB;">Chỉ dùng khi tự xem, không ghi đè chế độ thuyết trình</div></div><button type="button" class="' + (prefs.watchMode ? 'is-active' : '') + '" style="min-height:40px;padding:0 14px;border-radius:7px;" data-mob-act="toggle-watch">' + (prefs.watchMode ? 'Đang bật' : 'Tắt') + '</button></div>' +
          '<div class="mob-setting-row"><span>Công cụ riêng cho Diễn giả</span><div class="mob-setting-btns">' +
          '  <a href="presenter.html" style="display:inline-flex;align-items:center;min-height:40px;padding:0 12px;border-radius:7px;background:#162232;border:1px solid #2A3D55;color:#7DD3FC;text-decoration:none;font-size:12.5px;font-weight:600;">Presenter ↗</a>' +
          '  <a href="rehearsal.html" style="display:inline-flex;align-items:center;min-height:40px;padding:0 12px;border-radius:7px;background:#162232;border:1px solid #2A3D55;color:#EAB676;text-decoration:none;font-size:12.5px;font-weight:600;">Luyện nói ↗</a>' +
          '</div></div>';
      }
    }

    function toggleCinemaFullscreen() {
      var docEl = document.documentElement;
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(function () {});
        state.cinemaMode = false;
        updateResponsiveMode();
        return;
      }
      if (state.cinemaMode) {
        state.cinemaMode = false;
        updateResponsiveMode();
        return;
      }
      state.cinemaMode = true;
      updateResponsiveMode();
      resetCinemaHudAutoHide();
      var req = docEl.requestFullscreen || docEl.webkitRequestFullscreen;
      if (typeof req === 'function') {
        try {
          var pr = req.call(docEl);
          if (pr && typeof pr.catch === 'function') {
            pr.catch(function () { showToast('Đang dùng Chế độ Rạp chiếu toàn khung hình'); });
          }
        } catch (_) {
          showToast('Đang dùng Chế độ Rạp chiếu toàn khung hình');
        }
      } else {
        showToast('Đang dùng Chế độ Rạp chiếu toàn khung hình');
      }
    }

    // Unified Click Handler
    document.addEventListener('click', function (e) {
      if (!state.active) return;

      // Backdrop click closes sheet
      if (e.target === sheetBackdrop) { closeSheet(); return; }

      var jumpScene = e.target.closest('[data-jump-scene]');
      if (jumpScene && sheetBackdrop.contains(jumpScene)) {
        var si = parseInt(jumpScene.getAttribute('data-jump-scene'), 10);
        state.wasPausedBeforeSheet = false;
        closeSheet();
        deck.goTo(si, true, 0);
        return;
      }
      var jumpBeat = e.target.closest('[data-jump-beat]');
      if (jumpBeat) {
        var parts = jumpBeat.getAttribute('data-jump-beat').split('::');
        state.wasPausedBeforeSheet = false;
        closeSheet();
        deck.goToCue(parts[0], parts[1], { settled: false });
        return;
      }
      var audMode = e.target.closest('[data-aud-mode]');
      if (audMode) {
        var m = audMode.getAttribute('data-aud-mode');
        if (global.CIFAudio) {
          if (m !== 'silent' && global.CIFAudio.startPresentationWithSound && !global.CIFAudio.getState().unlocked) {
            global.CIFAudio.startPresentationWithSound();
          }
          global.CIFAudio.setMode(m);
        }
        state.audioPromptDismissed = true;
        renderSheet();
        syncMobileUI();
        return;
      }
      var verBtn = e.target.closest('[data-mob-ver]');
      if (verBtn) {
        deck.setScriptPath(verBtn.getAttribute('data-mob-ver'));
        renderSheet();
        syncMobileUI();
        return;
      }
      var qualBtn = e.target.closest('[data-mob-qual]');
      if (qualBtn && profile) {
        profile.setPreference(qualBtn.getAttribute('data-mob-qual'));
        renderSheet();
        showToast('Đồ họa: ' + profile.getState().activeProfile);
        return;
      }

      var actBtn = e.target.closest('[data-mob-act]');
      if (!actBtn) return;
      var act = actBtn.getAttribute('data-mob-act');
      if (act === 'next') { deck.smartNext({ bypassDebounce: true }); if (state.orientation === 'landscape' || state.cinemaMode) resetCinemaHudAutoHide(); }
      else if (act === 'prev') { deck.smartPrev({ bypassDebounce: true }); if (state.orientation === 'landscape' || state.cinemaMode) resetCinemaHudAutoHide(); }
      else if (act === 'pause') { deck.pauseMotion(); syncMobileUI(); }
      else if (act === 'replay') { deck.replayCue(); if (state.orientation === 'landscape' || state.cinemaMode) resetCinemaHudAutoHide(); }
      else if (act === 'open-chapters') openSheet('chapters');
      else if (act === 'open-audio') openSheet('audio');
      else if (act === 'open-settings') openSheet('settings');
      else if (act === 'close-sheet') closeSheet();
      else if (act === 'toggle-cinema') toggleCinemaFullscreen();
      else if (act === 'start-with-sound') {
        state.audioPromptDismissed = true;
        if (global.CIFAudio) {
          if (global.CIFAudio.startPresentationWithSound) global.CIFAudio.startPresentationWithSound();
          if (global.CIFAudio.setMode) global.CIFAudio.setMode('speaker');
          if (global.CIFAudio.setMuted) global.CIFAudio.setMuted(false);
        }
        if (state.activeSheet === 'audio') renderSheet();
        syncMobileUI();
        showToast('Đã bật âm thanh (Speaker Mode)');
      } else if (act === 'start-silent') {
        state.audioPromptDismissed = true;
        if (global.CIFAudio && global.CIFAudio.setMode) global.CIFAudio.setMode('silent');
        syncMobileUI();
        showToast('Chế độ xem không tiếng');
      } else if (act === 'test-sound') {
        if (global.CIFAudio && global.CIFAudio.testSound) global.CIFAudio.testSound();
        showToast('Đang thử âm thanh...');
      } else if (act === 'toggle-swipe') {
        prefs.swipeEnabled = !prefs.swipeEnabled;
        savePrefs();
        renderSheet();
      } else if (act === 'toggle-watch') {
        prefs.watchMode = !prefs.watchMode;
        renderSheet();
        syncMobileUI();
        showToast(prefs.watchMode ? 'Đã bật Xem tự động' : 'Đã tắt Xem tự động');
      } else if (act === 'retry-webgl') {
        if (profile) profile.contextLost = false;
        glFb.classList.remove('is-visible');
        deck.replayCue();
      }
    });

    // Smooth Volume Slider inside Audio Sheet
    document.addEventListener('input', function (e) {
      if (e.target && e.target.matches('[data-mob-vol]')) {
        var v = Number(e.target.value || 85);
        if (q('vol-val')) q('vol-val').textContent = v + '%';
        if (global.CIFAudio && global.CIFAudio.setVolume) global.CIFAudio.setVolume(v / 100);
      }
    });

    // Safe Touch Gesture Engine (WP3 — Edge-Guarded, Scroll/Slider/Pinch-Safe!)
    var touchStart = null;
    viewportEl.addEventListener('touchstart', function (e) {
      if (!state.active || state.activeSheet) return;
      if (!e.touches || e.touches.length !== 1) { touchStart = null; return; } // never interfere with pinch-zoom
      var t = e.touches[0];
      // Exclude left/right 28px browser-back gesture zones!
      if (t.clientX < 28 || t.clientX > (global.innerWidth - 28)) { touchStart = null; return; }
      if (e.target && e.target.closest('button, input, select, a, .mob-sheet')) { touchStart = null; return; }
      touchStart = { x: t.clientX, y: t.clientY, ts: Date.now() };
    }, { passive: true });

    viewportEl.addEventListener('touchend', function (e) {
      if (!state.active || !touchStart || state.activeSheet) return;
      var t = e.changedTouches && e.changedTouches[0];
      var s = touchStart;
      touchStart = null;
      if (!t) return;
      var dx = t.clientX - s.x;
      var dy = t.clientY - s.y;
      var dt = Date.now() - s.ts;

      // Single clean tap on Landscape / Cinema -> toggle HUD visibility!
      if (Math.abs(dx) < 12 && Math.abs(dy) < 12 && dt < 320) {
        if (state.orientation === 'landscape' || state.cinemaMode) {
          if (state.hudVisible) {
            state.hudVisible = false;
            cinemaHud.classList.add('is-hidden');
            if (state.hudTimer) clearTimeout(state.hudTimer);
          } else {
            resetCinemaHudAutoHide();
          }
        }
        return;
      }

      // Safe horizontal swipe (only when enabled, dominant horizontal axis, debounced 320ms!)
      if (!prefs.swipeEnabled) return;
      var sel = global.getSelection ? String(global.getSelection()) : '';
      if (sel && sel.length > 0) return;
      if (dt > 750 || Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.8) return;
      if (Date.now() - state.lastSwipeTs < 320) return;
      state.lastSwipeTs = Date.now();
      if (dx < 0) deck.smartNext({ bypassDebounce: true });
      else deck.smartPrev({ bypassDebounce: true });
      if (state.orientation === 'landscape' || state.cinemaMode) resetCinemaHudAutoHide();
    }, { passive: true });

    // Audio recovery after app background/resume (WP10)
    document.addEventListener('visibilitychange', function () {
      if (!state.active) return;
      if (document.hidden && global.CIFAudio && global.CIFAudio.pause) {
        try { global.CIFAudio.pause(); } catch (_) {}
      } else if (!document.hidden && global.CIFAudio && global.CIFAudio.resume) {
        var aSt = global.CIFAudio.getState ? global.CIFAudio.getState() : null;
        if (aSt && aSt.unlocked && !aSt.muted && aSt.mode !== 'silent' && !deck.isMotionPaused()) {
          try { global.CIFAudio.resume(); } catch (_) {}
        }
      }
    });

    if (profile) {
      profile.onContextLoss = function (lost) {
        syncMobileUI();
        if (lost) showToast('GPU tạm ngắt — đang hiển thị khung hình dự phòng');
      };
    }

    // Zero-Reset Orientation & Viewport Resize Listeners (WP12)
    global.addEventListener('resize', updateResponsiveMode);
    global.addEventListener('orientationchange', function () { setTimeout(updateResponsiveMode, 80); });
    if (global.visualViewport) {
      global.visualViewport.addEventListener('resize', applyMobileScale);
    }
    document.addEventListener('fullscreenchange', function () {
      if (!document.fullscreenElement && state.orientation === 'portrait') {
        state.cinemaMode = false;
      }
      updateResponsiveMode();
    });

    // Expose clean test/debug API for automated QA matrix
    global.CIFMobileShell = {
      isActive: function () { return state.active; },
      getState: function () {
        return {
          active: state.active,
          orientation: state.orientation,
          cinemaMode: state.cinemaMode,
          hudVisible: state.hudVisible,
          activeSheet: state.activeSheet,
          swipeEnabled: prefs.swipeEnabled,
          watchMode: prefs.watchMode,
          quality: profile ? profile.getState() : null
        };
      },
      openSheet: openSheet,
      closeSheet: closeSheet,
      toggleCinema: toggleCinemaFullscreen,
      setQuality: function (p) { if (profile) profile.setPreference(p); },
      simulateWebGLContextLoss: function (lost) {
        if (profile) { profile.contextLost = Boolean(lost); profile.onContextLoss(Boolean(lost)); }
      },
      refresh: function () { updateResponsiveMode(); syncMobileUI(); }
    };

    updateResponsiveMode();
    syncMobileUI();
    setInterval(syncMobileUI, 260);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootMobileShell);
  } else {
    bootMobileShell();
  }
})(typeof window !== 'undefined' ? window : globalThis);
