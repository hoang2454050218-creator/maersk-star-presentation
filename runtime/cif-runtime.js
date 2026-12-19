/* ==========================================================================
   CIF Slides — Intelligent Presentation Experience Runtime Engine (v0.8)
   Single Authoritative State Machine:
     READY | ENTERING | PLAYING | PAUSED | SETTLING | HOLDING | EXITING | ERROR | COMPLETED
   Three Unified Modes:
     Smart Presenter (default) | Director Review | Cinematic Auto (opt-in)
   Capabilities:
     Smart Next (Cases A-G), Smart Previous (settled), Instant Cue Replay,
     Blocking vs Ambient Narrative Completion, Strict 4-State Audience Mode,
     Compact Presenter Cockpit, Director Review Workspace, Review Addressability,
     Dual-Screen Sync (BroadcastChannel + localStorage), Presentation Resume,
     Rehearsal Guidance, Common Scene Contract + Legacy Compatibility Adapter
   ========================================================================== */

(function () {
  "use strict";

  const STAGE_W = 1600;
  const STAGE_H = 900;
  const VERSION = "0.8.0";

  const stage = document.querySelector(".cif-stage");
  const viewportEl = document.querySelector(".cif-viewport");
  const scenes = Array.from(document.querySelectorAll(".cif-scene"));
  if (!stage || scenes.length === 0) return;

  const manifestEl = document.getElementById("cif-deck-manifest");
  let manifest = { title: document.title, slug: "cif-deck", project_id: "cif-deck", scenes: [] };
  if (manifestEl) {
    try {
      manifest = Object.assign(manifest, JSON.parse(manifestEl.textContent || "{}"));
    } catch (_) {}
  }

  const params = new URLSearchParams(window.location.search);
  const isConsoleRole = params.get("role") === "presenter-console";
  const isDualAudience = params.get("dual") === "audience" || params.get("role") === "audience" || params.get("role") === "audience-stage";
  const isWebProtocol = window.location.protocol === "http:" || window.location.protocol === "https:";
  const revealAllSteps = params.get("allSteps") === "1";
  const earlyAdvanceImmediate = manifest.early_advance_policy === "immediate-next-beat";
  const hasBeatHierarchy = Boolean(manifest.presentation_hierarchy && manifest.presentation_hierarchy.presentation_beats_version_a);
  const verACount = (manifest.presentation_hierarchy && manifest.presentation_hierarchy.presentation_beats_version_a) || 25;
  const verBCount = (manifest.presentation_hierarchy && manifest.presentation_hierarchy.presentation_beats_version_b) || 23;
  const scriptPathStorageKey = "cif-script-path:" + (manifest.project_id || manifest.slug || "default");
  let scriptPath = (() => {
    const q = (params.get("script") || "").toUpperCase();
    if (q === "A" || q === "B") return q;
    if (hasBeatHierarchy) {
      try {
        const s = (localStorage.getItem(scriptPathStorageKey) || "").toUpperCase();
        if (s === "A" || s === "B") return s;
      } catch (_) {}
    }
    return "A";
  })();
  const forceHiddenChrome =
    params.get("chrome") === "0" || params.get("chrome") === "hidden" || params.get("audience") === "1" || isDualAudience;
  const startPresenterChrome =
    params.get("chrome") === "1" ||
    params.get("presenter") === "1" ||
    (isWebProtocol && !forceHiddenChrome && !revealAllSteps);
  let reducedMotion =
    params.get("reducedMotion") === "1" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let interactiveEnabled = (() => {
    const q = params.get("interactive");
    if (q === "0" || q === "false" || q === "off") return false;
    if (q === "1" || q === "true" || q === "on") return true;
    return manifest.interactive !== false;
  })();

  if (revealAllSteps) document.body.classList.add("cif-all-steps");
  if (reducedMotion) document.body.classList.add("cif-reduced-motion");
  if (isConsoleRole) document.body.setAttribute("data-cif-role", "presenter-console");
  else if (isDualAudience || forceHiddenChrome) document.body.setAttribute("data-cif-role", "audience-stage");
  document.body.setAttribute("data-cif-interactive", interactiveEnabled ? "on" : "off");
  if (window.CIFInteract && typeof window.CIFInteract.setEnabled === "function") {
    window.CIFInteract.setEnabled(interactiveEnabled);
  }

  // Persistent Cross-Scene Narrative State Bus (window.CIFState)
  const stateStore = Object.assign(
    Object.create(null),
    window.CIFState && typeof window.CIFState.snapshot === "function"
      ? window.CIFState.snapshot()
      : {}
  );
  const stateListeners = new Set();
  function syncDeclarativeStateDom() {
    document.querySelectorAll("[data-cif-state-text]").forEach((el) => {
      const key = el.getAttribute("data-cif-state-text");
      if (key && key in stateStore) el.textContent = String(stateStore[key]);
    });
  }
  const CIFState = {
    get(key, fallbackVal) { return key in stateStore ? stateStore[key] : fallbackVal; },
    set(key, val) {
      const prev = stateStore[key];
      stateStore[key] = val;
      syncDeclarativeStateDom();
      if (prev !== val) {
        stateListeners.forEach((fn) => { try { fn(key, val, { ...stateStore }); } catch (_) {} });
        window.dispatchEvent(new CustomEvent("cif:stateChanged", { detail: { key, value: val, state: { ...stateStore } } }));
      }
      return val;
    },
    patch(obj) {
      if (!obj || typeof obj !== "object") return;
      Object.keys(obj).forEach((k) => CIFState.set(k, obj[k]));
    },
    snapshot() { return { ...stateStore }; },
    reset(nextObj) {
      Object.keys(stateStore).forEach((k) => { delete stateStore[k]; });
      if (nextObj && typeof nextObj === "object") {
        Object.keys(nextObj).forEach((k) => { stateStore[k] = nextObj[k]; });
      }
      syncDeclarativeStateDom();
      stateListeners.forEach((fn) => { try { fn("*", null, { ...stateStore }); } catch (_) {} });
      window.dispatchEvent(new CustomEvent("cif:stateReset", { detail: { state: { ...stateStore } } }));
    },
    subscribe(fn) {
      if (typeof fn === "function") stateListeners.add(fn);
      return () => stateListeners.delete(fn);
    }
  };
  window.CIFState = CIFState;

  // Declarative Offline Asset Registry (window.CIFAssets)
  const assetRegistry = Object.assign(Object.create(null), window.CIFAssets || {});
  document.querySelectorAll('script.cif-scene-assets[type="application/json"]').forEach((el) => {
    try {
      const obj = JSON.parse(el.textContent || "{}");
      Object.keys(obj).forEach((k) => { assetRegistry[k] = obj[k]; });
    } catch (_) {}
  });
  window.CIFAssets = {
    get(id, fallback) { return id in assetRegistry ? assetRegistry[id] : fallback; },
    has(id) { return id in assetRegistry; },
    all() { return { ...assetRegistry }; }
  };

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // =========================================================================
  // AUTHORITATIVE SINGLE-SOURCE-OF-TRUTH ORCHESTRATOR STATE
  // =========================================================================
  const sceneAdapters = new Map(); // sceneId -> raw registered hooks/adapter
  const cachedCueDefs = new Map(); // sceneId -> normalized CueDef[]

  const orch = {
    mode: "presenter",          // "presenter" | "review" | "auto"
    chromeState: "hidden",      // "hidden" | "showing" | "visible" | "hiding"
    sceneIndex: 0,
    sceneId: scenes[0].getAttribute("data-scene-id") || "slide-1",
    sceneTitle: "",
    cueIndex: 0,
    cueId: "cue-0",
    cueCount: 1,
    cueTitle: "",
    beatId: "entry",
    phase: "READY",             // READY | ENTERING | PLAYING | PAUSED | SETTLING | HOLDING | EXITING | ERROR | COMPLETED
    narrativeComplete: false,
    blockingActive: false,
    ambientActive: false,
    pendingContent: false,
    revealProgress: 0,          // 0..1 or null
    progressDeterminate: false,
    nextAction: "START_REVEAL", // START_REVEAL | FINISH_REVEAL | NEXT_CUE | NEXT_SCENE | TRANSITIONING | RESUME | RECOVER
    nextActionLabel: "Start Reveal",
    nextTargetTitle: "",
    isSceneExit: false,
    transitionOwner: null,      // null | "morph" | "exit-handover" | "css-scene"
    paused: false,
    recovered: false,
    errorMessage: null,
    generationId: 1,
    lastInputTs: 0,
    cueEnteredAtPerf: 0,
    cueElapsedSec: 0,
    capabilities: { kind: "STATIC_SCENE", preciseSeek: false, replayCue: true, finishReveal: true, settledRestore: true, incomingTransition: false, outgoingTransition: false }
  };

  let overviewOpen = false;
  let notesOpen = false;
  let readerMode = false;
  let cockpitMinimal = false;
  let rehearsalEnabled = true;
  let startTime = Date.now();
  let speakerStartTime = Date.now();
  let lastSpeakerKey = "";
  let leaveTimer = null;
  let chromeTimer = null;
  let chromeRaf = null;
  let pendingExitCancel = null;
  let revealWatchdogTimer = null;
  let legacyCompletionTimer = null;
  let autoAdvanceTimer = null;
  let reviewTab = "scenes"; // "scenes" | "cues"
  let reviewSearchQuery = "";
  let lastReviewSceneIdx = -1;
  let resumePromptData = null;

  // Derived Chapters / Speakers from manifest (eliminates scene-local keydown hacks!)
  const chapters = [];
  (manifest.scenes || []).forEach((s, idx) => {
    const ch = (s && s.chapter) || "";
    if (ch && (!chapters.length || chapters[chapters.length - 1].chapter !== ch)) {
      chapters.push({ index: chapters.length + 1, chapter: ch, startIndex: idx, sceneId: s.scene_id || ("slide-" + (idx + 1)) });
    }
  });

  function getSceneEl(idx) {
    return scenes[Math.max(0, Math.min(scenes.length - 1, idx))];
  }

  function getSceneMeta(idx) {
    return (manifest.scenes && manifest.scenes[idx]) || {};
  }

  function getSceneIdByIndex(idx) {
    const el = getSceneEl(idx);
    const meta = getSceneMeta(idx);
    return (el && el.getAttribute("data-scene-id")) || meta.scene_id || ("slide-" + (idx + 1));
  }

  function extractAdapterCues(adapter) {
    if (!adapter) return null;
    if (typeof adapter.getCueDefinitions === "function") {
      try {
        const defs = adapter.getCueDefinitions();
        if (Array.isArray(defs) && defs.length > 0) return defs;
      } catch (_) {}
    }
    if (Array.isArray(adapter.cues) && adapter.cues.length > 0) return adapter.cues;
    return null;
  }

  function getMaxStep(sceneEl) {
    if (!sceneEl) return 0;
    const sid = sceneEl.getAttribute("data-scene-id") || "";
    const adapter = sceneAdapters.get(sid);
    const nativeDefs = extractAdapterCues(adapter);
    if (nativeDefs) return nativeDefs.length - 1;
    const stepNodes = Array.from(sceneEl.querySelectorAll("[data-step]"));
    if (stepNodes.length === 0) return 0;
    return Math.max(...stepNodes.map((n) => parseInt(n.getAttribute("data-step") || "1", 10)));
  }

  function getCueDefinitionsForScene(idx) {
    const el = getSceneEl(idx);
    const sid = getSceneIdByIndex(idx);
    const meta = getSceneMeta(idx);
    const adapter = sceneAdapters.get(sid);

    const nativeDefs = extractAdapterCues(adapter);
    if (nativeDefs) {
      cachedCueDefs.set(sid, nativeDefs);
      return nativeDefs;
    }
    if (cachedCueDefs.has(sid)) return cachedCueDefs.get(sid);

    // Synthesize honest cue definitions for Adapted Legacy / Static Scenes
    const maxStep = getMaxStep(el);
    const defs = [];
    const notesLines = String(meta.speaker_notes || "").split("\n").map((l) => l.trim()).filter(Boolean);
    for (let s = 0; s <= maxStep; s++) {
      let title = s === 0 ? (meta.title || sid) : ("Reveal Step " + s);
      const stepEl = s > 0 ? el.querySelector('[data-step="' + s + '"]') : null;
      if (stepEl) {
        const explicitTitle = stepEl.getAttribute("data-cue-title");
        const heading = stepEl.querySelector("h1,h2,h3,strong,p");
        const sample = explicitTitle || (heading && heading.textContent ? heading.textContent.trim().slice(0, 44) : "");
        if (sample) title = sample;
      }
      defs.push({
        cueId: "cue-" + s,
        sceneId: sid,
        speakerId: meta.chapter || "",
        title: title,
        narration: s === 0 ? (meta.main_message || notesLines[0] || "") : "",
        triggerPhrase: "",
        nextTriggerPhrase: "",
        suggestedSpeakingDuration: Math.round((meta.duration_sec || 60) / (maxStep + 1)),
        requiredRevealMs: s === 0 && maxStep === 0 ? 0 : 420,
        completionStrategy: "css-settle",
        ambientPolicy: "none",
        holdPolicy: "unlimited",
        beats: [
          { beatId: "entry", label: "Entry", timeSec: 0 },
          { beatId: "settled", label: "Settled", timeSec: s === 0 && maxStep === 0 ? 0 : 0.42 }
        ]
      });
    }
    cachedCueDefs.set(sid, defs);
    return defs;
  }

  function getDeckBeatSequence(mode) {
    const activeMode = (mode === "B" ? "B" : "A");
    const seq = [];
    for (let si = 0; si < scenes.length; si++) {
      const sid = getSceneIdByIndex(si);
      const cues = getCueDefinitionsForScene(si);
      for (let ci = 0; ci < cues.length; ci++) {
        const cd = cues[ci];
        if (!hasBeatHierarchy || !Array.isArray(cd.scriptModes) || cd.scriptModes.includes(activeMode)) {
          seq.push({ sceneIndex: si, sceneId: sid, cueIndex: ci, cueDef: cd });
        }
      }
    }
    const total = seq.length;
    for (let k = 0; k < total; k++) {
      seq[k].globalBeatIndex = k + 1;
      seq[k].totalBeats = total;
    }
    return seq;
  }

  function findBeatPosition(sceneIdx, cueIdx, mode) {
    const seq = getDeckBeatSequence(mode || scriptPath);
    if (seq.length === 0) return { index: -1, globalBeatIndex: 1, totalBeats: 1, current: null, prev: null, next: null, seq };
    let exact = -1;
    let lastBefore = -1;
    let firstAfter = -1;
    for (let k = 0; k < seq.length; k++) {
      const it = seq[k];
      if (it.sceneIndex === sceneIdx && it.cueIndex === cueIdx) { exact = k; break; }
      if (it.sceneIndex < sceneIdx || (it.sceneIndex === sceneIdx && it.cueIndex < cueIdx)) {
        lastBefore = k;
      } else if (firstAfter === -1) {
        firstAfter = k;
      }
    }
    if (exact >= 0) {
      return {
        index: exact,
        globalBeatIndex: seq[exact].globalBeatIndex,
        totalBeats: seq.length,
        current: seq[exact],
        prev: exact > 0 ? seq[exact - 1] : null,
        next: exact + 1 < seq.length ? seq[exact + 1] : null,
        seq
      };
    }
    const fallbackIdx = lastBefore >= 0 ? lastBefore : 0;
    return {
      index: fallbackIdx,
      globalBeatIndex: seq[fallbackIdx].globalBeatIndex,
      totalBeats: seq.length,
      current: seq[fallbackIdx],
      prev: lastBefore >= 0 ? seq[lastBefore] : null,
      next: firstAfter >= 0 ? seq[firstAfter] : null,
      seq
    };
  }

  function updateGlobalProgressBar() {
    if (hasBeatHierarchy) {
      const pos = findBeatPosition(orch.sceneIndex, orch.cueIndex, scriptPath);
      const pct = pos.totalBeats <= 1 ? 100 : (pos.globalBeatIndex / pos.totalBeats) * 100;
      progressBar.style.width = pct.toFixed(2) + "%";
    } else {
      const pct = scenes.length === 1 ? 100 : ((orch.sceneIndex + 1) / scenes.length) * 100;
      progressBar.style.width = pct.toFixed(2) + "%";
    }
  }

  function getSceneCapabilities(idx) {
    const el = getSceneEl(idx);
    const sid = getSceneIdByIndex(idx);
    const adapter = sceneAdapters.get(sid);
    const rawCaps = adapter && typeof adapter.getCapabilities === "function"
      ? (() => { try { return adapter.getCapabilities(); } catch (_) { return null; } })()
      : (adapter && adapter.capabilities && typeof adapter.capabilities === "object" ? adapter.capabilities : null);
    if (rawCaps) {
      return Object.assign({
        kind: "NATIVE_SMART_CUE",
        preciseSeek: Boolean(adapter && typeof adapter.seekBeat === "function"),
        replayCue: true,
        finishReveal: true,
        settledRestore: true,
        incomingTransition: false,
        outgoingTransition: typeof adapter.onBeforeNextScene === "function"
      }, rawCaps);
    }
    const maxStep = getMaxStep(el);
    const hasNativeCues = Boolean(extractAdapterCues(adapter) && adapter && typeof adapter.enterCue === "function");
    return {
      kind: hasNativeCues ? "NATIVE_SMART_CUE" : (maxStep === 0 && !adapter ? "STATIC_SCENE" : "ADAPTED_LEGACY_SCENE"),
      preciseSeek: Boolean(adapter && typeof adapter.seekBeat === "function"),
      replayCue: Boolean((adapter && typeof adapter.replayCue === "function") || maxStep >= 0),
      finishReveal: Boolean((adapter && typeof adapter.finishReveal === "function") || !hasNativeCues),
      settledRestore: Boolean((adapter && typeof adapter.restoreSettledState === "function") || !hasNativeCues),
      incomingTransition: false,
      outgoingTransition: Boolean(adapter && typeof adapter.onBeforeNextScene === "function")
    };
  }

  // =========================================================================
  // V2 PRODUCT DESIGN LAYER: BILINGUAL I18N (VI/EN), THUMBNAILS & HONEST STATE
  // =========================================================================
  const I18N = {
    vi: {
      presenter: "Trình chiếu",
      review: "Duyệt bài",
      auto: "Tự chạy",
      scenes: "Cảnh",
      cues: "Nhịp",
      searchPlaceholder: "Tìm theo tên hoặc số cảnh...",
      statusReady: "Sẵn sàng",
      statusPlaying: "Đang chạy hiệu ứng",
      statusPlayingShort: "Đang chạy",
      statusWaiting: "Đang chờ bạn",
      statusWaitingShort: "Chờ bạn",
      statusPaused: "Đang tạm dừng",
      statusPausedShort: "Tạm dừng",
      statusExiting: "Đang chuyển cảnh",
      statusRecovered: "Đã khôi phục an toàn",
      statusError: "Đang khôi phục…",
      statusFullHold: "Nội dung đã xuất hiện đầy đủ — Đang chờ bạn chuyển tiếp",
      statusFullPlay: "Đang trình diễn hiệu ứng — Bấm → để hiện trọn khung",
      statusFullPause: "Đang tạm dừng — Bấm → hoặc P để chạy tiếp",
      statusFullRec: "Đã tự động đưa về khung hình an toàn",
      actFinish: "Hoàn thành hiệu ứng",
      actFinishSub: "Hiện đủ khung, không bỏ nhịp",
      actNextCue: "Nhịp tiếp theo",
      actNextScene: "Cảnh tiếp theo",
      actStart: "Bắt đầu hiệu ứng",
      actResume: "Chạy tiếp",
      actSkipTrn: "Chuyển ngay",
      actRecover: "Khôi phục an toàn",
      actEnd: "Đã đến cuối bài",
      actEndSub: "Khung hình cuối đang được giữ",
      notes: "Ghi chú",
      inspector: "Chi tiết",
      fullscreen: "Toàn cảnh",
      replayCue: "Phát lại nhịp",
      restartScene: "Lại cảnh",
      resetDeck: "Về đầu bài",
      prevCue: "Nhịp trước",
      pause: "Tạm dừng",
      resume: "Chạy tiếp",
      copyLoc: "Sao chép vị trí",
      copyLink: "Chép link",
      capture: "Chụp khung",
      copied: "Đã chép ✓",
      linkCopied: "Đã chép link ✓",
      plateSaved: "Đã lưu ảnh ✓",
      refCopied: "Đã chép mốc ✓",
      sceneWord: "Cảnh",
      cueWord: "Nhịp",
      cuesCount: "nhịp",
      staticLbl: "Tĩnh",
      holdTitle: "Giữ chờ bạn",
      holdAmbient: "Môi trường đang chạy nền",
      holdStill: "Khung hình đứng yên",
      holdWaitPlay: "Chờ hoàn thành hiệu ứng",
      onboardText: "Nhấn <strong>→</strong> để trình diễn hoặc chuyển nhịp · Khung hình sẽ tự chờ khi sẵn sàng",
      resumePrompt: "Tiếp tục từ vị trí lần trước?",
      resumeGo: "Tiếp tục",
      resumeFresh: "Xem từ đầu",
      consoleBrand: "Màn hình Diễn giả",
      audienceViewing: "Khán giả đang xem",
      upNext: "Tiếp theo",
      currentScript: "Đang nói",
      whenReach: "Câu chuyển tiếp",
      pressNextHint: "Nhấn → để chuyển sang",
      noThumbFallback: "Chưa có ảnh xem trước",
      nextSpeakerLbl: "Người nói tiếp theo",
      speakFreely: "Trình bày tự nhiên theo nhịp của bạn.",
      syncLive: "Đã đồng bộ",
      syncWait: "Chờ cửa sổ chiếu",
      syncCache: "Bộ nhớ tạm",
      timerOn: "Đồng hồ: BẬT",
      timerOff: "Đồng hồ: TẮT",
      overviewClose: "Đóng (ESC)",
      overviewHint: "Nhấn ESC hoặc G để đóng",
      inspLocation: "Vị trí phản hồi",
      inspTransition: "Chuyển cảnh",
      inspRuntime: "Kỹ thuật",
      replayIn: "Chuyển cảnh vào",
      replayOut: "Chuyển cảnh ra",
      jumpEntry: "Xem đầu nhịp",
      jumpSettled: "Xem cuối nhịp",
      staticMode: "Chế độ tĩnh (tắt hiệu ứng)",
      openReview: "Mở Không gian Duyệt bài",
      openConsole: "Mở Màn hình Diễn giả (2 màn hình)",
      openOverview: "Tổng quan toàn bài",
      hideChrome: "Ẩn thanh điều khiển (Khán giả)",
      langSwitch: "Ngôn ngữ: Tiếng Việt",
      cuesInScene: "Nhịp trong cảnh",
      viewingTag: "Đang xem",
      showMore: "Hiển thị thêm cảnh…",
      legacyTimelineHint: "Nhảy mốc Đầu / Cuối",
      fullNotesToggle: "▸ Ghi chú toàn cảnh (tham khảo)",
      deckWord: "Bài",
      speakerWord: "Người nói",
      capNative: "Nhịp thông minh",
      capLegacy: "Tương thích tự động",
      capStatic: "Cảnh tĩnh",
      capSeek: "Tua chính xác",
      capKeyState: "Khôi phục mốc",
      revealLbl: "Hiệu ứng",
      inspScene: "Cảnh",
      inspCue: "Nhịp",
      inspBeat: "Mốc",
      inspPhase: "Trạng thái",
      inspTime: "Thời điểm",
      inspViewport: "Khung hình",
      inspContract: "Cơ chế",
      inspTimeline: "Dòng thời gian",
      inspAmbient: "Nền động",
      inspBuild: "Bản dựng",
      ambientOn: "Đang chạy",
      ambientOff: "Đứng yên",
      resetSplit: "Đặt lại tỷ lệ bố cục (54/46)",
      handoverImminent: "Sắp chuyển người nói",
      resizeHint: "Kéo để chỉnh tỷ lệ · Nhấp đúp để đặt lại",
      holdPausedSub: "Nhấn → hoặc P để chạy tiếp",
      consoleShort: "2 Màn hình",
      reviewShort: "Đạo diễn",
      overviewShort: "Cảnh",
      openStudio: "Mở CIF Slide Studio",
      wakeChrome: "▴ Điều khiển"
    },
    en: {
      presenter: "Presenter",
      review: "Director Review",
      auto: "Auto",
      scenes: "Scenes",
      cues: "Cues",
      searchPlaceholder: "Search scenes by title or number...",
      statusReady: "Ready",
      statusPlaying: "Playing reveal",
      statusPlayingShort: "Playing",
      statusWaiting: "Waiting for you",
      statusWaitingShort: "Ready",
      statusPaused: "Paused",
      statusPausedShort: "Paused",
      statusExiting: "Transitioning",
      statusRecovered: "Recovered safely",
      statusError: "Recovering…",
      statusFullHold: "Content revealed — Waiting for you to advance",
      statusFullPlay: "Playing reveal — Press → to finish safely",
      statusFullPause: "Paused — Press → or P to resume",
      statusFullRec: "Safely restored to settled frame",
      actFinish: "Finish reveal",
      actFinishSub: "Show full current frame without skipping",
      actNextCue: "Next cue",
      actNextScene: "Next scene",
      actStart: "Start reveal",
      actResume: "Resume",
      actSkipTrn: "Skip transition",
      actRecover: "Recover safely",
      actEnd: "End of presentation",
      actEndSub: "Final cue holding",
      notes: "Notes",
      inspector: "Inspector",
      fullscreen: "Inspect",
      replayCue: "Replay cue",
      restartScene: "Restart scene",
      resetDeck: "Reset deck",
      prevCue: "Previous",
      pause: "Pause",
      resume: "Resume",
      copyLoc: "Copy location",
      copyLink: "Copy link",
      capture: "Capture",
      copied: "Copied ✓",
      linkCopied: "Link copied ✓",
      plateSaved: "Saved ✓",
      refCopied: "Ref copied ✓",
      sceneWord: "Scene",
      cueWord: "Cue",
      cuesCount: "cues",
      staticLbl: "Static",
      holdTitle: "∞ Holding for you",
      holdAmbient: "Ambient motion running",
      holdStill: "Calm settled frame",
      holdWaitPlay: "Reveal in progress",
      onboardText: "Press <strong>→</strong> to present or advance · Frames hold cleanly when ready",
      resumePrompt: "Resume from your last position?",
      resumeGo: "Resume",
      resumeFresh: "Start over",
      consoleBrand: "Presenter Console",
      audienceViewing: "Audience view",
      upNext: "Up next",
      currentScript: "Speaking now",
      whenReach: "Transition line",
      pressNextHint: "Press → for",
      noThumbFallback: "Preview unavailable",
      nextSpeakerLbl: "Next speaker",
      speakFreely: "Speak freely at your own pace.",
      syncLive: "Synced",
      syncWait: "Waiting for stage",
      syncCache: "Cached",
      timerOn: "Timer: ON",
      timerOff: "Timer: OFF",
      overviewClose: "Close (ESC)",
      overviewHint: "Press ESC or G to close",
      inspLocation: "Review location",
      inspTransition: "Transitions",
      inspRuntime: "Technical",
      replayIn: "Replay incoming",
      replayOut: "Replay outgoing",
      jumpEntry: "Jump to entry",
      jumpSettled: "Jump to settled",
      staticMode: "Static mode (reduced motion)",
      openReview: "Open Director Review",
      openConsole: "Presenter Console (2 screens)",
      openOverview: "Scene overview",
      hideChrome: "Hide controls (Audience Mode)",
      langSwitch: "Language: English",
      cuesInScene: "Cues in scene",
      viewingTag: "Active",
      showMore: "Show more scenes…",
      legacyTimelineHint: "Entry / Settled jumps",
      fullNotesToggle: "▸ Full scene notes (reference)",
      deckWord: "Deck",
      speakerWord: "Speaker",
      capNative: "Smart Cue",
      capLegacy: "Legacy Adapter",
      capStatic: "Static Scene",
      capSeek: "Precise Seek",
      capKeyState: "Key-State Restore",
      revealLbl: "Reveal",
      inspScene: "Scene",
      inspCue: "Cue",
      inspBeat: "Beat",
      inspPhase: "Phase",
      inspTime: "Time",
      inspViewport: "Viewport",
      inspContract: "Contract",
      inspTimeline: "Timeline",
      inspAmbient: "Ambient",
      inspBuild: "Build",
      ambientOn: "Active",
      ambientOff: "Still",
      resetSplit: "Reset workspace split (54/46)",
      handoverImminent: "Speaker handover next",
      resizeHint: "Drag to resize · Double-click to reset",
      holdPausedSub: "Press → or P to resume",
      consoleShort: "2 Screens",
      reviewShort: "Director",
      overviewShort: "Scenes",
      openStudio: "Open CIF Slide Studio",
      wakeChrome: "▴ Controls"
    }
  };

  let uiLang = params.get("lang") || (() => { try { return localStorage.getItem("cif-ui-lang"); } catch (_) { return null; } })() || "vi";
  if (uiLang !== "vi" && uiLang !== "en") uiLang = "vi";
  const t = (k) => (I18N[uiLang] && I18N[uiLang][k]) || (I18N.vi && I18N.vi[k]) || k;

  let scriptFontSize = (() => { try { return parseInt(localStorage.getItem("cif-v3-script-size") || "28", 10); } catch (_) { return 28; } })();
  if (Number.isNaN(scriptFontSize) || scriptFontSize < 20 || scriptFontSize > 38) scriptFontSize = 28;
  document.documentElement.style.setProperty("--cif-script-size", scriptFontSize + "px");

  let consoleSplitPct = (() => { try { return parseFloat(localStorage.getItem("cif-v4-console-split") || "54"); } catch (_) { return 54; } })();
  if (!Number.isFinite(consoleSplitPct) || consoleSplitPct < 38 || consoleSplitPct > 64) consoleSplitPct = 54;
  document.documentElement.style.setProperty("--cif-con-left-pct", consoleSplitPct.toFixed(1) + "%");
  function setConsoleSplitPct(pct) {
    consoleSplitPct = Math.max(38, Math.min(64, Number(pct) || 54));
    document.documentElement.style.setProperty("--cif-con-left-pct", consoleSplitPct.toFixed(1) + "%");
    try { localStorage.setItem("cif-v4-console-split", consoleSplitPct.toFixed(1)); } catch (_) {}
  }

  // Uniform 14px Geometric Stroke Icon Language (Consistent Optical Weight Across Dock, Review & Console)
  const svgIc = (body) => '<svg class="cif-ic" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + '</svg>';
  const ICONS = {
    prev: svgIc('<path d="M12.5 8H3.5"/><path d="M7.5 4L3.5 8l4 4"/>'),
    next: svgIc('<path d="M3.5 8h9"/><path d="M8.5 4l4 4-4 4"/>'),
    replay: svgIc('<path d="M3.5 6.5A5 5 0 1 1 4.2 11.2"/><path d="M3.5 3.2v3.3h3.3"/>'),
    pause: svgIc('<path d="M5.5 3.5v9"/><path d="M10.5 3.5v9"/>'),
    play: svgIc('<path d="M5 3.5l7.5 4.5L5 12.5V3.5z" fill="currentColor" stroke="none"/>'),
    more: svgIc('<circle cx="3.5" cy="8" r="1" fill="currentColor" stroke="none"/><circle cx="8" cy="8" r="1" fill="currentColor" stroke="none"/><circle cx="12.5" cy="8" r="1" fill="currentColor" stroke="none"/>'),
    sidebar: svgIc('<rect x="2.2" y="3" width="11.6" height="10" rx="1.6"/><path d="M6 3v10"/>'),
    expand: svgIc('<path d="M3 6V3h3"/><path d="M10 3h3v3"/><path d="M13 10v3h-3"/><path d="M6 13H3v-3"/>'),
    density: svgIc('<path d="M3 4.5h10"/><path d="M3 8h10"/><path d="M3 11.5h10"/>'),
    search: svgIc('<circle cx="7.2" cy="7.2" r="4.2"/><path d="M10.4 10.4L13.5 13.5"/>'),
    swap: svgIc('<path d="M3 5.5h10"/><path d="M10.5 3L13 5.5 10.5 8"/><path d="M13 10.5H3"/><path d="M5.5 8L3 10.5 5.5 13"/>'),
    staticOff: svgIc('<circle cx="8" cy="8" r="5.5"/><path d="M4.2 4.2l7.6 7.6"/>'),
    screens: svgIc('<rect x="1.8" y="3.2" width="7.8" height="6.2" rx="1.2"/><path d="M9.6 5.6h3.4a1.2 1.2 0 0 1 1.2 1.2v4.8a1.2 1.2 0 0 1-1.2 1.2H6.6a1.2 1.2 0 0 1-1.2-1.2V9.4"/>'),
    grid: svgIc('<rect x="2.2" y="2.6" width="4.6" height="4.2" rx="0.9"/><rect x="9.2" y="2.6" width="4.6" height="4.2" rx="0.9"/><rect x="2.2" y="9.2" width="4.6" height="4.2" rx="0.9"/><rect x="9.2" y="9.2" width="4.6" height="4.2" rx="0.9"/>'),
    hideBar: svgIc('<path d="M4 6.2l4 4 4-4"/>')
  };

  let railCompact = (() => { try { return localStorage.getItem("cif-rail-compact") === "1"; } catch (_) { return false; } })();
  let onboardDismissed = (() => { try { return localStorage.getItem("cif-v2-onboarded") === "1"; } catch (_) { return false; } })();
  let inspectorOpen = false;
  let activePopoverKind = null;
  let reviewSceneSliceLimit = 60;
  const completedCues = new Set(); // Truthful completion tracking (direct jump never fakes prior cues!)
  const thumbCache = new Map();

  function getSceneThumbInfo(idx) {
    if (thumbCache.has(idx)) return thumbCache.get(idx);
    const el = getSceneEl(idx);
    const sid = getSceneIdByIndex(idx);
    const isHttp = window.location.protocol === "http:" || window.location.protocol === "https:";
    const qaSrc = isHttp ? ("qa/screenshots/" + encodeURIComponent(sid) + ".png") : "";
    let fallbackImg = "";
    if (el) {
      const imgs = Array.from(el.querySelectorAll("img[src]"));
      const hero = imgs.find((im) => {
        const s = im.getAttribute("src") || "";
        return s && !s.includes("icon") && !s.includes("logo-tiny");
      }) || imgs[0];
      if (hero) fallbackImg = hero.getAttribute("src") || "";
    }
    const bg = el ? (getComputedStyle(el).backgroundColor || "#131518") : "#131518";
    const info = { primary: qaSrc || fallbackImg, fallback: fallbackImg, bg: bg === "rgba(0, 0, 0, 0)" ? "#131518" : bg };
    thumbCache.set(idx, info);
    return info;
  }

  function renderThumbHtml(idx, label) {
    const info = getSceneThumbInfo(idx);
    const safeFb = escapeHtml(info.fallback || "");
    const safeNum = String(idx + 1).padStart(2, "0");
    if (!info.primary) {
      return '<div class="cif-rv-thumb" style="background:' + escapeHtml(info.bg) + ';"><span class="cif-rv-thumb-fallback">' + safeNum + '</span></div>';
    }
    return '<div class="cif-rv-thumb" style="background:' + escapeHtml(info.bg) + ';">' +
      '<img loading="lazy" src="' + escapeHtml(info.primary) + '" alt="' + escapeHtml(label || safeNum) + '"' +
      ' data-fb="' + safeFb + '"' +
      ' onerror="if(this.dataset.fb&&this.src!==this.dataset.fb&&!this.dataset.tried){this.dataset.tried=1;this.src=this.dataset.fb;}else{this.style.display=\'none\';if(this.nextElementSibling)this.nextElementSibling.style.display=\'block\';}" />' +
      '<span class="cif-rv-thumb-fallback" style="display:none;">' + safeNum + '</span>' +
      '</div>';
  }

  function cleanSceneDisplayTitle(idx) {
    const meta = getSceneMeta(idx);
    const raw = (meta && meta.title) || getSceneEl(idx).getAttribute("data-title") || ("Scene " + (idx + 1));
    // Strip redundant leading "04 — " when scene number is already displayed separately
    return raw.replace(/^\d{1,3}\s*[—–\-:]\s*/, "").trim() || raw;
  }

  function getEffectiveVisualOpacity(el, root) {
    let cur = el;
    let op = 1;
    while (cur && cur.nodeType === 1) {
      const cs = getComputedStyle(cur);
      if (cs.display === "none" || cs.visibility === "hidden" || cs.visibility === "collapse") return 0;
      const curOp = parseFloat(cs.opacity);
      if (!Number.isNaN(curOp)) op *= curOp;
      if (op <= 0.05) return 0;
      if (cur === root) break;
      cur = cur.parentElement;
    }
    return op;
  }

  const audienceSessionId = "aud-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 6);
  let syncStateSeq = 0;
  let previewQualityMode = "normal"; // "normal" (640x360 adaptive ~6fps) | "low" (448x252 ~2fps) | "off"
  let miniPreviewCanvas = null;
  let miniPreviewCtx = null;
  let lumaProbeCanvas = null;
  let lumaProbeCtx = null;
  const sceneHealthMap = Object.create(null);
  const runtimeErrorsLog = [];
  if (typeof window !== "undefined" && !isConsoleRole) {
    window.addEventListener("error", (ev) => {
      if (runtimeErrorsLog.length < 30) runtimeErrorsLog.push({ ts: Date.now(), msg: String((ev && ev.message) || "error") });
    });
    window.addEventListener("unhandledrejection", (ev) => {
      if (runtimeErrorsLog.length < 30) runtimeErrorsLog.push({ ts: Date.now(), msg: String((ev && ev.reason && ev.reason.message) || (ev && ev.reason) || "rejection") });
    });
  }
  function reportSceneHealth(sceneId, payload) {
    if (!sceneId || !payload) return;
    const prev = sceneHealthMap[sceneId] || null;
    const next = Object.assign({ sceneId, updatedAt: Date.now() }, payload);
    sceneHealthMap[sceneId] = next;
    const prevLvl = prev ? Number(prev.level || 1) : 1;
    const nextLvl = Number(next.level || 1);
    if (!isConsoleRole && consoleConnected && (prevLvl !== nextLvl || nextLvl >= 2)) {
      broadcastStateSnapshot(true);
    }
  }
  function getActiveFailsafe() {
    const h = sceneHealthMap[orch.sceneId];
    if (!h) return { level: 1, mode: "NORMAL", reason: "", beatId: orch.cueId || "", recoveredCount: 0 };
    return {
      level: Number(h.level || 1),
      mode: String(h.mode || "NORMAL"),
      reason: String(h.reason || ""),
      beatId: String(h.beatId || orch.cueId || ""),
      recoveredCount: Number(h.recoveredCount || 0)
    };
  }
  function getDiagnostics() {
    const h = sceneHealthMap[orch.sceneId] || null;
    const mem = (typeof performance !== "undefined" && performance.memory) ? {
      usedMB: Math.round((performance.memory.usedJSHeapSize / 1048576) * 10) / 10,
      totalMB: Math.round((performance.memory.totalJSHeapSize / 1048576) * 10) / 10
    } : null;
    const activeScn = getSceneEl(orch.sceneIndex);
    let brokenAssets = 0, loadedAssets = 0;
    if (activeScn) {
      activeScn.querySelectorAll("img").forEach((im) => {
        if (!im.getAttribute("src")) return;
        if (im.complete && im.naturalWidth > 0) loadedAssets++;
        else if (im.complete && im.naturalWidth === 0) brokenAssets++;
      });
    }
    return {
      sessionId: audienceSessionId,
      activeSceneId: orch.sceneId,
      activeBeatId: orch.cueId || orch.beatId || "",
      lifecycleState: computeProtocolPlaybackState(getPublicState()),
      lastHeartbeatTs: h ? h.lastHeartbeatTs : Date.now(),
      heartbeatAgeMs: h && h.lastHeartbeatTs ? Math.max(0, Date.now() - h.lastHeartbeatTs) : 0,
      lastFrameMs: h ? h.lastFrameMs : 0,
      failsafe: getActiveFailsafe(),
      webgl385: (window.CIF385ScaleEngine && typeof window.CIF385ScaleEngine.getStatus === "function") ? window.CIF385ScaleEngine.getStatus() : null,
      assetReadiness: { loaded: loadedAssets, broken: brokenAssets },
      previewCaptureMs: Math.round(lastLiveFrameCaptureMs * 10) / 10,
      previewFrameAgeMs: cachedMiniPreview.ts ? Math.max(0, Date.now() - cachedMiniPreview.ts) : null,
      memory: mem,
      errors: runtimeErrorsLog.slice(-10)
    };
  }
  let lastLiveFrameCaptureMs = 0;
  let lastLiveFrameSeq = 0;
  let settledFrameSentGen = -1;
  let liveFramePumpTimer = null;
  let audienceHeartbeatTimer = null;
  let audienceBlackout = false;
  let blackoutCurtainEl = null;
  let lastNavCmdWallMs = 0;
  let beatEnteredWallMs = Date.now();
  let lastTrackedBeatKey = "";
  let lastAudioModeBeforeMute = "speaker";
  let audienceMutedOverride = false;

  function ensureBlackoutCurtain() {
    if (isConsoleRole) return null;
    if (!blackoutCurtainEl) {
      blackoutCurtainEl = document.createElement("div");
      blackoutCurtainEl.id = "cif-audience-blackout-curtain";
      blackoutCurtainEl.setAttribute("aria-hidden", "true");
      blackoutCurtainEl.style.cssText = "position:fixed;inset:0;background:#000000;z-index:2147483000;opacity:0;pointer-events:none;transition:opacity 200ms ease;";
      document.body.appendChild(blackoutCurtainEl);
    }
    return blackoutCurtainEl;
  }

  function setAudienceBlackout(on) {
    if (isConsoleRole) return false;
    audienceBlackout = Boolean(on);
    const el = ensureBlackoutCurtain();
    if (el) {
      el.style.opacity = audienceBlackout ? "1" : "0";
      el.style.pointerEvents = audienceBlackout ? "auto" : "none";
    }
    document.body.toggleAttribute("data-cif-blackout", audienceBlackout);
    settledFrameSentGen = -1;
    broadcastStateSnapshot(false);
    return audienceBlackout;
  }

  function setAudienceAudioMute(muted) {
    if (isConsoleRole) return false;
    audienceMutedOverride = Boolean(muted);
    try {
      if (window.CIFAudio && typeof window.CIFAudio.getState === "function" && typeof window.CIFAudio.setMode === "function") {
        const cur = window.CIFAudio.getState();
        if (audienceMutedOverride) {
          if (cur && cur.mode && cur.mode !== "silent") lastAudioModeBeforeMute = cur.mode;
          window.CIFAudio.setMode("silent");
        } else {
          window.CIFAudio.setMode(lastAudioModeBeforeMute || "speaker");
        }
      }
    } catch (_) {}
    broadcastStateSnapshot(true);
    return audienceMutedOverride;
  }

  function computeProtocolPlaybackState(snap) {
    if (!snap) return "HOLDING";
    if (snap.paused) return "PAUSED";
    const p = String(snap.phase || "").toUpperCase();
    if (p === "TRANSITIONING" || p === "EXITING") return "TRANSITIONING";
    if (p === "ENTERING" || p === "REVEALING") return "REVEALING";
    if (p === "PLAYING" || p === "SETTLING") return snap.narrativeComplete ? "HOLDING" : "PLAYING";
    if (snap.narrativeComplete || p === "HOLDING" || p === "COMPLETED" || p === "READY") return "HOLDING";
    return "PLAYING";
  }

  function buildAuthoritativeEnvelopeFields(snap, extra) {
    const beatKey = (snap.sceneId || "") + "::" + (snap.cueId || "");
    if (beatKey !== lastTrackedBeatKey) {
      lastTrackedBeatKey = beatKey;
      beatEnteredWallMs = Date.now();
    }
    const playbackState = computeProtocolPlaybackState(snap);
    const transitionState = playbackState === "TRANSITIONING" ? "IN_TRANSITION" : (playbackState === "REVEALING" ? "REVEALING" : "STABLE");
    const sceneElapsedTime = Math.round(Math.max(0, (Date.now() - beatEnteredWallMs) / 1000) * 100) / 100;
    const cueProgress = Math.max(0, Math.min(1, Number(snap.revealProgress || (snap.narrativeComplete ? 1 : 0)) || 0));
    const audioMuted = audienceMutedOverride || Boolean(snap.audioStatus && (snap.audioStatus.muted || snap.audioStatus.mode === "silent"));
    const ext = extra || {};
    const seq = ext.reuseSeq ? syncStateSeq : (++syncStateSeq);
    const now = Date.now();
    return {
      sessionId: audienceSessionId,
      deckVersion: String(snap.scriptPath || scriptPath || "A"),
      runtimeVersion: String(VERSION || "v0.9"),
      activeBeatId: String(snap.cueId || snap.beatId || ""),
      beatIndex: Number(snap.globalBeatIndex || 1),
      activeSceneId: String(snap.sceneId || ""),
      transitionState: transitionState,
      playbackState: playbackState,
      sceneElapsedTime: sceneElapsedTime,
      cueProgress: cueProgress,
      sequenceNumber: seq,
      stateSeq: seq,
      timestamp: now,
      ts: now,
      commandId: ext.commandId || null,
      acknowledgement: ext.acknowledgement || null,
      connectionHealth: {
        status: "LIVE",
        captureMs: Math.round(lastLiveFrameCaptureMs * 10) / 10,
        previewQuality: previewQualityMode,
        consoleConnected: Boolean(consoleConnected)
      },
      failsafe: getActiveFailsafe(),
      blackout: Boolean(audienceBlackout),
      audioMuted: Boolean(audioMuted)
    };
  }

  function startAudienceHeartbeat() {
    if (isConsoleRole || audienceHeartbeatTimer) return;
    audienceHeartbeatTimer = setInterval(() => {
      if (isConsoleRole || !consoleConnected || !bc) return;
      const snap = getPublicState();
      const env = buildAuthoritativeEnvelopeFields(snap);
      try {
        bc.postMessage(Object.assign({ type: "cif:heartbeat", state: snap }, env));
      } catch (_) {}
    }, 900);
  }

  function stopAudienceHeartbeat() {
    if (audienceHeartbeatTimer) {
      clearInterval(audienceHeartbeatTimer);
      audienceHeartbeatTimer = null;
    }
  }

  function drawMediaCover(ctx2d, media, naturalW, naturalH, dx, dy, dw, dh) {
    if (!naturalW || !naturalH || dw <= 1 || dh <= 1) return;
    const srcAspect = naturalW / naturalH;
    const dstAspect = dw / dh;
    let sx = 0, sy = 0, sw = naturalW, sh = naturalH;
    if (srcAspect > dstAspect) {
      sw = naturalH * dstAspect;
      sx = (naturalW - sw) * 0.5;
    } else {
      sh = naturalW / dstAspect;
      sy = (naturalH - sh) * 0.5;
    }
    ctx2d.drawImage(media, sx, sy, sw, sh, dx, dy, dw, dh);
  }

  function probeCanvasMeanLuma(sourceCanvas) {
    try {
      // Dedicated tiny 32x18 readback canvas keeps the main 1280x720 miniPreviewCanvas GPU-accelerated (ZERO 720p CPU readback stall!)
      if (!lumaProbeCanvas) {
        lumaProbeCanvas = document.createElement("canvas");
        lumaProbeCanvas.width = 32;
        lumaProbeCanvas.height = 18;
        lumaProbeCtx = lumaProbeCanvas.getContext("2d", { willReadFrequently: true });
      }
      lumaProbeCtx.drawImage(sourceCanvas, 0, 0, 32, 18);
      const sample = lumaProbeCtx.getImageData(8, 4, 16, 10).data;
      let sum = 0, count = 0;
      for (let i = 0; i < sample.length; i += 16) {
        sum += 0.299 * sample[i] + 0.587 * sample[i + 1] + 0.114 * sample[i + 2];
        count++;
      }
      return count > 0 ? (sum / count) : 0;
    } catch (_) {
      return 32;
    }
  }

  function activeSceneHasPlayingVideo() {
    const activeScene = getSceneEl(orch.sceneIndex);
    if (!activeScene) return false;
    const vids = activeScene.querySelectorAll("video");
    for (let i = 0; i < vids.length; i++) {
      const v = vids[i];
      if (!v.paused && !v.ended && v.readyState >= 2 && getEffectiveVisualOpacity(v, activeScene) > 0.04) {
        return true;
      }
    }
    return false;
  }

  let cachedMiniPreview = { key: "", url: "", ts: 0, width: 0, height: 0 };
  let supportsWebpEncode = null;
  function encodePreviewCanvas(canvas, q) {
    // Hardware-SIMD libjpeg-turbo is ~15x faster than synchronous CPU libwebp (~5ms vs ~100ms at 720p),
    // keeping Audience 60 FPS butter-smooth while delivering razor-sharp q=0.90 1280x720 HD frames!
    return canvas.toDataURL("image/jpeg", Math.min(0.92, q));
  }

  function captureMiniStagePreview(forceFresh) {
    if (isConsoleRole || previewQualityMode === "off") return "";
    const isSettled = Boolean(orch.narrativeComplete || orch.paused) && !activeSceneHasPlayingVideo();
    const icRev = interactiveEnabled ? (getInteractionState().revision || 0) : 0;
    const key = orch.sceneId + "::" + orch.cueId + "::" + orch.beatId + "::" + (isSettled ? "hd720" : "play540") + "::r" + icRev;
    if (!forceFresh && cachedMiniPreview.key === key && cachedMiniPreview.url && (Date.now() - cachedMiniPreview.ts) < 200) {
      return cachedMiniPreview.url;
    }
    const activeScene = getSceneEl(orch.sceneIndex);
    if (!activeScene) return "";
    const adapter = sceneAdapters.get(orch.sceneId);
    const t0 = performance.now();
    // Ultra-sharp adaptive resolution with zero main-thread GPU/CPU readback thrash:
    //   - Settled / Holding / Paused (encoded ONCE -> 0 FPS cost!): full 1280x720 HD JPEG (960x540 in Eco mode)
    //   - Active motion: 768x432 JPEG (auto-backs off to 640x360 if capture > 10ms to guarantee 60fps Audience!)
    const adaptiveDown = !isSettled && previewQualityMode === "normal" && lastLiveFrameCaptureMs > 10;
    let outW = 768, outH = 432, encQ = 0.80;
    if (previewQualityMode === "low") {
      outW = isSettled ? 960 : 640;
      outH = isSettled ? 540 : 360;
      encQ = isSettled ? 0.82 : 0.72;
    } else if (isSettled) {
      outW = 1280;
      outH = 720;
      encQ = 0.90;
    } else if (adaptiveDown) {
      outW = 640;
      outH = 360;
      encQ = 0.74;
    }

    if (audienceBlackout) {
      try {
        if (!miniPreviewCanvas) {
          miniPreviewCanvas = document.createElement("canvas");
          miniPreviewCtx = miniPreviewCanvas.getContext("2d");
        }
        if (miniPreviewCanvas.width !== outW || miniPreviewCanvas.height !== outH) {
          miniPreviewCanvas.width = outW;
          miniPreviewCanvas.height = outH;
        }
        const x = miniPreviewCtx;
        x.fillStyle = "#000000";
        x.fillRect(0, 0, outW, outH);
        lastLiveFrameCaptureMs = performance.now() - t0;
        const url = encodePreviewCanvas(miniPreviewCanvas, 0.5);
        cachedMiniPreview = { key: key + "::blackout", url, ts: Date.now(), width: outW, height: outH };
        return url;
      } catch (_) {}
    }

    const imgs = Array.from(activeScene.querySelectorAll("img")).map((im) => ({
      el: im,
      op: (im.complete && im.naturalWidth > 0) ? getEffectiveVisualOpacity(im, activeScene) : 0
    })).filter((it) => it.op > 0.04);

    const videos = Array.from(activeScene.querySelectorAll("video")).map((v) => ({
      el: v,
      op: (v.readyState >= 2 && v.videoWidth > 0) ? getEffectiveVisualOpacity(v, activeScene) : 0
    })).filter((it) => it.op > 0.04);

    const canvases = Array.from(activeScene.querySelectorAll("canvas")).map((c) => ({
      el: c,
      op: (c.width > 0 && c.height > 0) ? getEffectiveVisualOpacity(c, activeScene) : 0
    })).filter((it) => it.op > 0.04);

    if (canvases.length > 0 || imgs.length > 0 || videos.length > 0) {
      try {
        if (adapter && typeof adapter.renderForCapture === "function") adapter.renderForCapture();
        if (!miniPreviewCanvas) {
          miniPreviewCanvas = document.createElement("canvas");
          miniPreviewCtx = miniPreviewCanvas.getContext("2d");
        }
        if (miniPreviewCanvas.width !== outW || miniPreviewCanvas.height !== outH) {
          miniPreviewCanvas.width = outW;
          miniPreviewCanvas.height = outH;
        }
        const x = miniPreviewCtx;
        x.imageSmoothingEnabled = true;
        x.imageSmoothingQuality = "high";
        const bg = getComputedStyle(activeScene).backgroundColor || "#08121E";
        x.fillStyle = bg === "rgba(0, 0, 0, 0)" ? "#08121E" : bg;
        x.fillRect(0, 0, outW, outH);
        const stRect = stage.getBoundingClientRect();
        const sx = (stRect.width / outW) || (STAGE_W / outW);
        const sy = (stRect.height / outH) || (STAGE_H / outH);
        let drew = 0;

        imgs.forEach(({ el: im, op }) => {
          try {
            const r = im.getBoundingClientRect();
            if (r.width > 4 && r.height > 4) {
              const dx = (r.left - stRect.left) / sx;
              const dy = (r.top - stRect.top) / sy;
              const dw = r.width / sx;
              const dh = r.height / sy;
              const fit = getComputedStyle(im).objectFit;
              x.save(); x.globalAlpha = op;
              if (fit === "cover") drawMediaCover(x, im, im.naturalWidth, im.naturalHeight, dx, dy, dw, dh);
              else x.drawImage(im, dx, dy, dw, dh);
              x.restore(); drew++;
            }
          } catch (_) {}
        });

        videos.forEach(({ el: v, op }) => {
          try {
            const r = v.getBoundingClientRect();
            if (r.width > 4 && r.height > 4) {
              const dx = (r.left - stRect.left) / sx;
              const dy = (r.top - stRect.top) / sy;
              const dw = r.width / sx;
              const dh = r.height / sy;
              const fit = getComputedStyle(v).objectFit;
              x.save(); x.globalAlpha = op;
              if (fit === "cover") drawMediaCover(x, v, v.videoWidth, v.videoHeight, dx, dy, dw, dh);
              else x.drawImage(v, dx, dy, dw, dh);
              x.restore(); drew++;
            }
          } catch (_) {}
        });

        canvases.forEach(({ el: c, op }) => {
          try {
            const r = c.getBoundingClientRect();
            if (r.width > 4 && r.height > 4) {
              x.save(); x.globalAlpha = op;
              x.drawImage(c, (r.left - stRect.left) / sx, (r.top - stRect.top) / sy, r.width / sx, r.height / sy);
              x.restore(); drew++;
            }
          } catch (_) {}
        });

        // Draw primary visible DOM headlines, subtitles & numeric callouts cleanly so typography appears sharp in monitor!
        try {
          const textEls = activeScene.querySelectorAll("h1, h2, h3, [data-cif-role='opening-headline'], [data-cif-role='standard-headline'], [data-cif-stage-title], .cif-hero-title, .cif-hero-sub");
          textEls.forEach((el) => {
            const op = getEffectiveVisualOpacity(el, activeScene);
            if (op < 0.14) return;
            const txt = (el.textContent || "").replace(/\s+/g, " ").trim();
            if (!txt || txt.length > 110) return;
            const r = el.getBoundingClientRect();
            if (r.width < 12 || r.height < 8) return;
            const cs = getComputedStyle(el);
            const fz = Math.max(12, Math.min(88, (parseFloat(cs.fontSize) || 32) / sx));
            const fam = (cs.fontFamily || "Georgia, serif").split(",")[0].trim() || "Georgia";
            x.save();
            x.globalAlpha = op;
            x.font = (cs.fontWeight || "600") + " " + fz.toFixed(1) + "px " + fam + ", Georgia, sans-serif";
            x.fillStyle = cs.color || "#F8FAFC";
            x.textBaseline = "top";
            x.shadowColor = "rgba(3, 10, 18, 0.88)";
            x.shadowBlur = Math.round(6 * (outW / 640));
            const tx = Math.max(8, (r.left - stRect.left) / sx);
            const ty = Math.max(6, (r.top - stRect.top) / sy);
            x.fillText(txt, tx, ty, Math.max(80, outW - tx - 14));
            x.restore();
          });
        } catch (_) {}

        if (drew > 0) {
          const meanLuma = probeCanvasMeanLuma(miniPreviewCanvas);
          lastLiveFrameCaptureMs = performance.now() - t0;
          if (meanLuma >= 4.2) {
            const url = encodePreviewCanvas(miniPreviewCanvas, encQ);
            cachedMiniPreview = { key, url, ts: Date.now(), width: outW, height: outH };
            return url;
          }
          // Transient near-black frame (fade-in or cleared WebGL buffer) -> never cache or overwrite!
          return "";
        }
      } catch (_) {}
    }
    const ti = getSceneThumbInfo(orch.sceneIndex);
    return ti.primary || ti.fallback || "";
  }

  function emitLiveFramePacket(forceFresh) {
    if (isConsoleRole || !consoleConnected || previewQualityMode === "off" || !bc) return;
    const url = captureMiniStagePreview(forceFresh !== false);
    if (!url || !url.startsWith("data:image/")) return;
    try {
      bc.postMessage({
        type: "cif:liveFrame",
        sessionId: audienceSessionId,
        frameSeq: ++lastLiveFrameSeq,
        ts: Date.now(),
        sceneId: orch.sceneId,
        cueId: orch.cueId,
        phase: orch.paused ? "PAUSED" : (orch.narrativeComplete ? "SETTLED" : "PLAYING"),
        paused: Boolean(orch.paused),
        narrativeComplete: Boolean(orch.narrativeComplete),
        revealProgress: Number(orch.revealProgress || 0),
        quality: previewQualityMode,
        width: cachedMiniPreview.width || 0,
        height: cachedMiniPreview.height || 0,
        captureMs: Math.round(lastLiveFrameCaptureMs * 10) / 10,
        dataUrl: url
      });
    } catch (_) {}
  }

  function stopLiveFramePump() {
    if (liveFramePumpTimer) {
      clearTimeout(liveFramePumpTimer);
      liveFramePumpTimer = null;
    }
  }

  function scheduleLiveFramePump() {
    if (isConsoleRole || !consoleConnected || previewQualityMode === "off") {
      stopLiveFramePump();
      return;
    }
    if (liveFramePumpTimer) return;
    const baseMs = previewQualityMode === "low" ? 560 : 280;
    const adaptiveMs = lastLiveFrameCaptureMs > 10 ? Math.max(baseMs, 480) : baseMs;
    liveFramePumpTimer = setTimeout(() => {
      liveFramePumpTimer = null;
      if (!consoleConnected || isConsoleRole || previewQualityMode === "off") return;
      const playingVid = activeSceneHasPlayingVideo();
      const needsMotion = !orch.paused && !audienceBlackout && (!orch.narrativeComplete || playingVid);
      if (needsMotion) {
        settledFrameSentGen = -1;
        emitLiveFramePacket(true);
        scheduleLiveFramePump();
      } else if (settledFrameSentGen !== orch.generationId) {
        settledFrameSentGen = orch.generationId;
        emitLiveFramePacket(true);
        // Idle JPEG encode once crisp settled frame has been delivered; lightweight 1.2s heartbeat keeps sync fresh!
      }
    }, adaptiveMs);
  }

  // Zero-WebGL Exact DOM Mirror Builder for Dual-Screen Presenter Console (100% typography + SVG + live canvas fidelity!)
  function buildStageMirrorHtml() {
    if (isConsoleRole || !consoleConnected) return "";
    const activeScene = getSceneEl(orch.sceneIndex);
    if (!activeScene) return "";
    const adapter = sceneAdapters.get(orch.sceneId);
    try {
      if (adapter && typeof adapter.renderForCapture === "function") adapter.renderForCapture();
      const origCanvases = Array.from(activeScene.querySelectorAll("canvas"));
      const canvasSnaps = origCanvases.map((c) => {
        const op = (c.width > 0 && c.height > 0) ? getEffectiveVisualOpacity(c, activeScene) : 0;
        if (op <= 0.05) return null;
        try {
          const tmp = document.createElement("canvas");
          const w = Math.min(640, c.width);
          const h = Math.max(1, Math.round(w * (c.height / Math.max(1, c.width))));
          tmp.width = w;
          tmp.height = h;
          tmp.getContext("2d").drawImage(c, 0, 0, w, h);
          return { url: tmp.toDataURL("image/jpeg", 0.78), css: c.style.cssText, cls: c.className };
        } catch (_) {
          return null;
        }
      });
      const clone = activeScene.cloneNode(true);
      clone.querySelectorAll("script").forEach((s) => s.remove());
      const clonedCanvases = Array.from(clone.querySelectorAll("canvas"));
      clonedCanvases.forEach((cc, idx) => {
        const snap = canvasSnaps[idx];
        if (snap && snap.url) {
          const img = document.createElement("img");
          img.src = snap.url;
          img.className = snap.cls || "";
          img.style.cssText = (snap.css || "") + ";width:100%;height:100%;object-fit:cover;display:block;";
          img.alt = "";
          cc.replaceWith(img);
        } else {
          cc.remove();
        }
      });
      return clone.outerHTML;
    } catch (_) {
      return "";
    }
  }

  // =========================================================================
  // RUNTIME CHROME DOM V2: FLOATING PRESENTER, DIRECTOR REVIEW, INSPECTOR, CONSOLE
  // =========================================================================
  const liveRegion = document.createElement("div");
  liveRegion.setAttribute("aria-live", "polite");
  liveRegion.style.cssText = "position:fixed;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);";
  document.body.appendChild(liveRegion);

  const progressTrack = document.createElement("div");
  progressTrack.className = "cif-progress-track";
  progressTrack.innerHTML = '<div class="cif-progress-bar"></div>';
  document.body.appendChild(progressTrack);
  const progressBar = progressTrack.querySelector(".cif-progress-bar");

  // 01. Single-Screen Floating Presenter Capsule (carries .cif-dock for QA compatibility!)
  const cockpit = document.createElement("nav");
  cockpit.className = "cif-cockpit cif-dock";
  cockpit.setAttribute("aria-label", "CIF Presenter Controls");
  cockpit.innerHTML = [
    '<div class="cif-ck-loc">',
    '  <div class="cif-ck-status-line">',
    '    <span class="cif-ui-dot" data-ck="status-dot" data-phase="READY"></span>',
    '    <span data-ck="status-pill" data-phase="READY">—</span>',
    '  </div>',
    '  <div class="cif-ck-sub-line" data-ck="sub-line">—</div>',
    '  <div class="cif-ck-mini-bar" data-ck="reveal-bar"><div class="cif-ck-mini-fill" data-ck="reveal-fill"></div></div>',
    '</div>',
    '<div class="cif-ui-sep"></div>',
    '<div class="cif-ck-actions">',
    '  <button type="button" class="cif-ui-btn is-icon is-subtle" data-act="prev" title="←">' + ICONS.prev + '</button>',
    '  <button type="button" class="cif-next-cta" data-act="next" data-action="NEXT_CUE">',
    '    <span class="cif-next-cta-col">',
    '      <span class="k" data-ck="next-action">—</span>',
    '      <span class="v" data-ck="next-target">—</span>',
    '    </span>',
    '    <span class="arr" aria-hidden="true">' + ICONS.next + '</span>',
    '  </button>',
    '  <button type="button" class="cif-ui-btn is-icon cif-ck-full-only" data-act="replay-cue" title="R">' + ICONS.replay + '</button>',
    '  <button type="button" class="cif-ui-btn is-icon cif-ck-full-only" data-act="pause" title="P">' + ICONS.pause + '</button>',
    '  <div class="cif-ui-sep cif-ck-full-only"></div>',
    '  <button type="button" class="cif-ui-btn is-subtle cif-ck-full-only" data-act="notes" title="N"><span data-i18n="notes">Ghi chú</span></button>',
    '  <button type="button" class="cif-ui-btn is-subtle cif-ck-full-only" data-act="console" title="Presenter Console (2 screens)">' + ICONS.screens + '<span data-i18n="consoleShort">2 Màn hình</span></button>',
    '  <button type="button" class="cif-ui-btn is-subtle cif-ck-full-only" data-act="review" title="V">' + ICONS.sidebar + '<span data-i18n="reviewShort">Đạo diễn</span></button>',
    '  <button type="button" class="cif-ui-btn is-subtle cif-ck-full-only" data-act="overview" title="G">' + ICONS.grid + '<span data-i18n="overviewShort">' + scenes.length + ' Cảnh</span></button>',
    '  <button type="button" class="cif-ui-btn is-icon is-subtle cif-ck-full-only" data-act="fullscreen" title="Toàn cảnh (F)">' + ICONS.expand + '</button>',
    '  <button type="button" class="cif-ui-btn is-icon is-subtle cif-ck-full-only" data-act="hide-chrome" title="Ẩn thanh điều khiển (H)">' + ICONS.hideBar + '</button>',
    '  <button type="button" class="cif-ui-btn is-icon is-subtle" data-act="more" title="⋯">' + ICONS.more + '</button>',
    '</div>'
  ].join("");
  document.body.appendChild(cockpit);

  // Fullscreen & Click-to-Reveal Audience Wake Pill (HTTP/HTTPS only; zero ghost UI when idle or in file:// QA)
  function matchesScreenBounds() {
    if (!isWebProtocol || !window.screen || window.screen.width < 1200) return false;
    return Math.abs(window.innerWidth - window.screen.width) <= 16 &&
           Math.abs(window.innerHeight - window.screen.height) <= 16;
  }
  let wasScreenMatch = matchesScreenBounds();
  let isF11Fullscreen = false;
  function isFullscreenLike() {
    return Boolean(document.fullscreenElement) || isF11Fullscreen;
  }
  let fsAutoHideTimer = null;
  let pointerInsideCockpit = false;

  function clearFsAutoHide() {
    if (fsAutoHideTimer !== null) { clearTimeout(fsAutoHideTimer); fsAutoHideTimer = null; }
  }
  function scheduleFsAutoHide() {
    clearFsAutoHide();
    if (!isWebProtocol || isConsoleRole || revealAllSteps) return;
    if (!isFullscreenLike() || orch.mode !== "presenter" || orch.chromeState !== "visible") return;
    if (pointerInsideCockpit || notesOpen || overviewOpen || popover.classList.contains("is-open")) return;
    fsAutoHideTimer = setTimeout(() => {
      fsAutoHideTimer = null;
      if (isFullscreenLike() && orch.mode === "presenter" && orch.chromeState === "visible" &&
          !pointerInsideCockpit && !notesOpen && !overviewOpen && !popover.classList.contains("is-open")) {
        setChromeMode("hidden", false);
      }
    }, 5000);
  }
  cockpit.addEventListener("pointerenter", () => { pointerInsideCockpit = true; clearFsAutoHide(); });
  cockpit.addEventListener("pointerleave", () => { pointerInsideCockpit = false; scheduleFsAutoHide(); });

  const audienceWake = document.createElement("button");
  audienceWake.type = "button";
  audienceWake.className = "cif-audience-wake";
  audienceWake.setAttribute("aria-label", "Show presenter controls");
  audienceWake.hidden = true;
  document.body.appendChild(audienceWake);
  let wakeTimer = null;
  function hideWakePill() {
    if (wakeTimer !== null) { clearTimeout(wakeTimer); wakeTimer = null; }
    audienceWake.classList.remove("is-awake");
    audienceWake.hidden = true;
  }
  function pingWakePill() {
    if (!isWebProtocol || isConsoleRole || revealAllSteps) return;
    if (orch.mode === "review" || orch.chromeState !== "hidden") { hideWakePill(); return; }
    audienceWake.textContent = t("wakeChrome");
    audienceWake.hidden = false;
    audienceWake.classList.add("is-awake");
    if (wakeTimer !== null) clearTimeout(wakeTimer);
    wakeTimer = setTimeout(() => {
      wakeTimer = null;
      audienceWake.classList.remove("is-awake");
      setTimeout(() => {
        if (!audienceWake.classList.contains("is-awake")) audienceWake.hidden = true;
      }, 180);
    }, 1800);
  }
  audienceWake.addEventListener("click", (ev) => {
    ev.stopPropagation();
    hideWakePill();
    setChromeMode("visible", false);
    scheduleFsAutoHide();
  });
  if (isWebProtocol && !isConsoleRole && !revealAllSteps) {
    let lastWakeMove = 0;
    window.addEventListener("pointermove", (ev) => {
      if (orch.mode === "review") return;
      if (orch.chromeState === "visible") {
        if (isFullscreenLike() && !pointerInsideCockpit) scheduleFsAutoHide();
        return;
      }
      if (orch.chromeState !== "hidden") return;
      const now = performance.now();
      if (now - lastWakeMove < 160) return;
      lastWakeMove = now;
      if (ev.clientY >= window.innerHeight - 68) pingWakePill();
    }, { passive: true });
    // Direct click on bottom-center edge zone opens the Presenter Command Dock when hidden
    document.addEventListener("click", (ev) => {
      if (orch.chromeState !== "hidden" || orch.mode !== "presenter" || ev.button !== 0) return;
      const tgt = ev.target;
      if (tgt && tgt.closest && tgt.closest("button, a, input, select, textarea, [data-cif-action], [data-cif-target], .cif-cockpit, .cif-popover")) return;
      if (ev.clientY >= window.innerHeight - 36 && Math.abs(ev.clientX - window.innerWidth * 0.5) <= 200) {
        hideWakePill();
        setChromeMode("visible", false);
        scheduleFsAutoHide();
      }
    });
  }

  // First-Time Contextual Onboarding Pill (Dismissed automatically after first -> or X)
  const onboardPill = document.createElement("div");
  onboardPill.className = "cif-onboard-pill";
  onboardPill.innerHTML = '<span data-onboard-text></span><button type="button" data-onboard-close aria-label="Close">✕</button>';
  document.body.appendChild(onboardPill);

  // Shared Progressive Disclosure Popover Menu
  const popover = document.createElement("div");
  popover.className = "cif-popover";
  popover.setAttribute("role", "menu");
  document.body.appendChild(popover);

  // Resume Banner (Presenter/Review only)
  const resumeBanner = document.createElement("div");
  resumeBanner.className = "cif-resume-banner";
  resumeBanner.innerHTML = [
    '<span data-resume="text"></span>',
    '<button type="button" class="cif-ui-btn is-primary" data-resume="go"></button>',
    '<button type="button" class="cif-ui-btn is-subtle" data-resume="fresh"></button>'
  ].join("");
  document.body.appendChild(resumeBanner);

  // 02. Director Review Workspace V2 (Top Bar, Resizable Navigator, Optional Inspector, Proportional Timeline)
  const reviewBar = document.createElement("header");
  reviewBar.className = "cif-review-bar";
  reviewBar.innerHTML = [
    '<div class="cif-rv-crumb">',
    '  <button type="button" class="cif-ui-btn is-icon" style="height:32px;width:32px;" data-rv="toggle-rail" title="Sidebar">' + ICONS.sidebar + '</button>',
    '  <span class="dim" data-rv="crumb-proj">' + escapeHtml(manifest.title || "CIF") + '</span>',
    '  <span class="dim">›</span>',
    '  <span class="mid" data-rv="crumb-scene">—</span>',
    '  <span class="dim">›</span>',
    '  <span class="cur" data-rv="crumb-cue">—</span>',
    '</div>',
    '<div class="cif-mode-switch" role="tablist">',
    '  <button type="button" data-mode="presenter"></button>',
    '  <button type="button" data-mode="review" class="is-active"></button>',
    '  <button type="button" data-mode="auto"></button>',
    '</div>',
    '<div class="cif-rv-top-right">',
    '  <span class="cif-rv-status-inline"><span class="cif-ui-dot" data-rv="status-dot" data-phase="READY"></span><span data-rv="status-pill" data-phase="READY">—</span></span>',
    '  <button type="button" class="cif-ui-btn is-subtle" style="height:32px;" data-rv="toggle-inspector" title="I"></button>',
    '  <button type="button" class="cif-ui-btn is-icon is-subtle" style="height:32px;width:32px;" data-rv="inspect-fs" title="ESC">' + ICONS.expand + '</button>',
    '  <button type="button" class="cif-ui-btn" style="height:32px;padding:0 8px;font-size:12px;" data-rv="toggle-lang">VI</button>',
    '</div>'
  ].join("");
  document.body.appendChild(reviewBar);

  const reviewRail = document.createElement("aside");
  reviewRail.className = "cif-review-rail" + (railCompact ? " is-compact" : "");
  reviewRail.setAttribute("aria-label", "Scene and Cue Navigator");
  reviewRail.innerHTML = [
    '<div class="cif-rv-head-row">',
    '  <div class="cif-rv-tabs">',
    '    <button type="button" data-rv-tab="scenes" class="is-active"></button>',
    '    <button type="button" data-rv-tab="cues"></button>',
    '  </div>',
    '  <button type="button" class="cif-ui-btn is-icon is-subtle" style="height:34px;width:34px;" data-rv="toggle-density" title="Compact / Thumbnails">' + ICONS.density + '</button>',
    '</div>',
    '<div class="cif-rv-search-wrap">' + ICONS.search + '<input type="search" class="cif-rv-search" data-rv="search" /></div>',
    '<div class="cif-rv-list" data-rv="list"></div>',
    '<div class="cif-rail-resizer" data-rv="resizer" aria-hidden="true"></div>'
  ].join("");
  document.body.appendChild(reviewRail);

  const inspector = document.createElement("aside");
  inspector.className = "cif-inspector";
  inspector.setAttribute("aria-label", "Contextual Inspector");
  document.body.appendChild(inspector);

  const reviewBottom = document.createElement("footer");
  reviewBottom.className = "cif-review-bottom";
  reviewBottom.innerHTML = [
    '<div class="cif-tl-row">',
    '  <div class="cif-tl-track-wrap">',
    '    <div class="cif-tl-markers" data-rv="beats"></div>',
    '    <div class="cif-tl-hit" data-rv="tl-hit" data-static="false">',
    '      <div class="cif-tl-rail" data-rv="tl-rail" data-phase="READY">',
    '        <div class="cif-tl-fill" data-rv="tl-fill"></div>',
    '        <div data-rv="tl-ticks"></div>',
    '        <div class="cif-tl-settled-cap"></div>',
    '        <div class="cif-tl-hover-line" data-rv="tl-hover-line"></div>',
    '        <div class="cif-tl-hover-tip" data-rv="tl-hover-tip">0.00s</div>',
    '        <div class="cif-tl-playhead" data-rv="tl-head"></div>',
    '      </div>',
    '    </div>',
    '  </div>',
    '  <div class="cif-tl-hold" data-rv="tl-hold" data-complete="false">',
    '    <div class="cif-tl-hold-top"><span data-rv="tl-hold-top">—</span><span class="cif-tl-tc" data-rv="tl-tc"></span></div>',
    '    <div class="cif-tl-hold-sub" data-rv="tl-hold-sub">—</div>',
    '  </div>',
    '</div>',
    '<div class="cif-rv-bottom-row">',
    '  <div class="cif-rv-grp">',
    '    <button type="button" class="cif-ui-btn is-icon is-subtle" data-rv="prev-cue" title="←">' + ICONS.prev + '</button>',
    '    <button type="button" class="cif-ui-btn is-icon is-subtle" data-rv="pause" title="Space / P">' + ICONS.pause + '</button>',
    '    <button type="button" class="cif-next-cta" data-rv="next-cue" data-action="NEXT_CUE">',
    '      <span class="cif-next-cta-col"><span class="k" data-rv="next-action">—</span></span>',
    '      <span class="arr" aria-hidden="true">' + ICONS.next + '</span>',
    '    </button>',
    '    <div class="cif-ui-sep cif-rv-hide-sm"></div>',
    '    <button type="button" class="cif-ui-btn is-subtle" data-rv="replay-cue" title="R"></button>',
    '    <button type="button" class="cif-ui-btn cif-rv-hide-sm" data-rv="restart-scene" title="Shift+R"></button>',
    '  </div>',
    '  <div class="cif-rv-grp">',
    '    <button type="button" class="cif-ui-btn is-subtle" data-rv="copy-ref"></button>',
    '    <button type="button" class="cif-ui-btn cif-rv-hide-sm" data-rv="copy-link"></button>',
    '    <button type="button" class="cif-ui-btn cif-rv-hide-sm" data-rv="capture-frame"></button>',
    '    <button type="button" class="cif-ui-btn is-icon is-subtle" data-rv="more" title="⋯">' + ICONS.more + '</button>',
    '  </div>',
    '</div>'
  ].join("");
  document.body.appendChild(reviewBottom);

  // Overview Modal (G)
  const overview = document.createElement("section");
  overview.className = "cif-overview";
  overview.setAttribute("aria-label", "Presentation Overview");
  overview.innerHTML =
    '<div class="cif-overview-header">' +
    '<div><strong>' + escapeHtml(manifest.title || document.title) +
    '</strong> <span data-ov-hint style="color:var(--cif-ui-ink-3);margin-left:10px;font-size:13px;"></span></div>' +
    '<button type="button" data-close-overview class="cif-ui-btn is-subtle"></button>' +
    '</div><div class="cif-overview-grid"></div>';
  document.body.appendChild(overview);
  const overviewGrid = overview.querySelector(".cif-overview-grid");

  // Speaker Notes Drawer (N) — includes A-/A+ Font Scaler, Script Sync & Up Next
  const notesDrawer = document.createElement("aside");
  notesDrawer.className = "cif-notes-drawer";
  notesDrawer.setAttribute("aria-label", "Speaker Notes");
  notesDrawer.innerHTML =
    '<div class="cif-notes-header">' +
    '  <span data-notes-title>—</span>' +
    '  <span style="display:flex;gap:6px;align-items:center;">' +
    (hasBeatHierarchy
      ? '    <button type="button" class="cif-ui-btn is-subtle" style="height:26px;padding:0 8px;font-size:11.5px;" data-script-mode="A">Ver A (' + verACount + ')</button>' +
        '    <button type="button" class="cif-ui-btn is-subtle" style="height:26px;padding:0 8px;font-size:11.5px;" data-script-mode="B">Ver B (' + verBCount + ')</button>'
      : '') +
    '    <span data-notes-rehearsal style="color:var(--cif-ui-ink-2);font-family:var(--cif-ui-mono);font-size:12px;margin-right:4px;">00:00</span>' +
    '    <button type="button" class="cif-ui-btn is-subtle" style="height:26px;padding:0 8px;font-size:12px;" data-font-delta="-2">A−</button>' +
    '    <button type="button" class="cif-ui-btn is-subtle" style="height:26px;padding:0 8px;font-size:12px;" data-font-delta="2">A+</button>' +
    '    <button type="button" class="cif-ui-btn is-subtle" style="height:26px;padding:0 8px;font-size:12px;" data-notes-toggle-timer>⏱</button>' +
    '  </span>' +
    '</div>' +
    '<div class="cif-notes-sync-block" data-notes-sync style="display:none;"></div>' +
    '<details class="cif-notes-details" data-notes-details><summary data-notes-summary></summary><p class="cif-notes-body" data-notes-body></p><div class="cif-notes-sources" data-notes-sources></div></details>';
  document.body.appendChild(notesDrawer);

  // 03. Dual-Screen Presenter Console V3 (?role=presenter-console — Two-Workspace Matte Split, ZERO cards/stripes!)
  const consoleRoot = document.createElement("div");
  consoleRoot.className = "cif-console-root";
  if (isConsoleRole) {
    consoleRoot.innerHTML = [
      '<header class="cif-con-top">',
      '  <div style="display:flex;align-items:center;gap:10px;min-width:0;">',
      '    <strong style="font-size:13.5px;font-weight:600;white-space:nowrap;" data-con="brand"></strong>',
      '    <span style="color:var(--cif-ui-ink-3);">/</span>',
      '    <span style="font-size:13px;color:var(--cif-ui-ink-2);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" data-con="deck-crumb">' + escapeHtml(manifest.title) + '</span>',
      '  </div>',
      '  <div class="cif-con-top-r">',
      (hasBeatHierarchy
        ? '    <span style="display:inline-flex;gap:3px;align-items:center;" data-con="script-toggle">' +
          '<button type="button" class="cif-ui-btn" style="height:28px;padding:0 8px;font-size:11.5px;" data-con-script="A">Ver A · 3m40s (' + verACount + ')</button>' +
          '<button type="button" class="cif-ui-btn" style="height:28px;padding:0 8px;font-size:11.5px;" data-con-script="B">Ver B · 2m58s (' + verBCount + ')</button>' +
          '</span>'
        : ''),
      '    <button type="button" class="cif-ui-btn" style="height:30px;font-family:var(--cif-ui-mono);font-variant-numeric:tabular-nums;font-size:12.5px;" data-con="toggle-rehearsal" title="Toggle timer"><span data-con="timer">00:00 · 00:00</span></button>',
      '    <span class="cif-con-sync-inline">',
      '      <span class="cif-ui-dot" data-con="sync-dot" data-phase="PLAYING"></span>',
      '      <span data-con="sync-pill">—</span>',
      '    </span>',
      '    <button type="button" class="cif-ui-btn" style="height:30px;padding:0 8px;font-size:12.5px;" data-con="toggle-lang">VI</button>',
      '  </div>',
      '</header>',
      '<main class="cif-con-main">',
      '  <section class="cif-con-left">',
      '    <div>',
      '      <div class="cif-con-sec-lbl"><span data-con="lbl-stage"></span><span data-con="scene-cue">—</span></div>',
      '      <div class="cif-con-stage-box" data-con="stage-box">',
      '        <div class="cif-con-mirror-wrap" data-con="mirror-wrap" style="display:none;"><div class="cif-con-mirror-stage" data-con="mirror-stage"></div></div>',
      '        <img class="cif-con-stage-img-fb" data-con="stage-img" alt="Current stage preview" style="display:none;" />',
      '        <div class="cif-con-stage-fallback" data-con="stage-fallback">—</div>',
      '      </div>',
      '      <div class="cif-con-status-strip">',
      '        <div class="cif-con-hairline" data-con="reveal-bar" data-phase="READY"><div class="cif-con-hairline-fill" data-con="reveal-fill"></div></div>',
      '        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">',
      '          <span style="display:inline-flex;align-items:center;gap:8px;font-size:13px;font-weight:500;color:var(--cif-ui-ink-1);">',
      '            <span class="cif-ui-dot" data-con="status-dot" data-phase="READY"></span>',
      '            <span data-con="status-pill" data-phase="READY">—</span>',
      '          </span>',
      '          <span style="font-size:12.5px;color:var(--cif-ui-ink-3);" data-con="ambient-info"></span>',
      '        </div>',
      '        <div class="cif-con-interact-strip" data-con="interact-strip"></div>',
      '      </div>',
      '    </div>',
      '    <div class="cif-con-upnext">',
      '      <div class="cif-con-upnext-thumb">',
      '        <img data-con="upnext-img" alt="Up next visual preview" style="display:none;" />',
      '        <div class="cif-con-upnext-badge" data-con="upnext-fb"><span class="num" data-con="upnext-fb-num"></span><span class="ttl" data-con="upnext-fb-ttl"></span></div>',
      '      </div>',
      '      <div style="min-width:0;display:flex;flex-direction:column;gap:4px;">',
      '        <div style="font-size:12px;color:var(--cif-ui-ink-3);"><span data-con="lbl-upnext"></span> · <span data-con="upnext-tag"></span></div>',
      '        <div style="font-size:16px;font-weight:600;color:var(--cif-ui-ink-1);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" data-con="upnext-title">—</div>',
      '        <div style="font-size:13px;color:var(--cif-ui-ink-2);line-height:1.45;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;" data-con="upnext-trig">—</div>',
      '      </div>',
      '    </div>',
      '  </section>',
      '  <div class="cif-con-resizer" data-con="resizer" role="separator" aria-orientation="vertical" tabindex="0" aria-label="Resize workspace" title="' + escapeHtml(t("resizeHint")) + '"></div>',
      '  <section class="cif-con-right">',
      '    <div class="cif-con-script-head">',
      '      <div style="display:flex;align-items:baseline;gap:10px;min-width:0;">',
      '        <span style="font-size:14.5px;font-weight:600;color:var(--cif-ui-ink-1);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" data-con="cue-title">—</span>',
      '      </div>',
      '      <div style="display:flex;gap:2px;">',
      '        <button type="button" class="cif-ui-btn" style="height:28px;padding:0 9px;font-size:12.5px;" data-font-delta="-2">A−</button>',
      '        <button type="button" class="cif-ui-btn" style="height:28px;padding:0 9px;font-size:12.5px;" data-font-delta="2">A+</button>',
      '      </div>',
      '    </div>',
      '    <div class="cif-con-script-scroll" data-con="script-scroll">',
      '      <div class="cif-con-script-inner">',
      '        <div>',
      '          <div class="cif-con-kicker" data-con="lbl-script"></div>',
      '          <div class="cif-con-now-say" data-con="now-say">—</div>',
      '        </div>',
      '        <div class="cif-con-handover" data-con="handover-box">',
      '          <div class="cif-con-kicker" data-con="lbl-reach"></div>',
      '          <div class="cif-con-next-say" data-con="trigger">—</div>',
      '          <div class="cif-con-next-hint" data-con="next-hint">—</div>',
      '        </div>',
      '      </div>',
      '    </div>',
      '    <div class="cif-con-script-foot">',
      '      <div class="cif-con-next-spk" data-con="next-speaker"></div>',
      '      <details class="cif-notes-details" data-con="notes-details"><summary data-con="notes-summary"></summary><div style="font-size:13px;line-height:1.65;color:var(--cif-ui-ink-2);white-space:pre-line;max-height:140px;overflow-y:auto;" data-con="full-notes"></div></details>',
      '    </div>',
      '  </section>',
      '</main>',
      '<footer class="cif-con-bottom">',
      '  <div style="display:flex;align-items:center;gap:4px;">',
      '    <button type="button" class="cif-ui-btn" style="height:36px;padding:0 12px;font-size:13px;" data-con="smart-prev"></button>',
      '    <button type="button" class="cif-ui-btn" style="height:36px;padding:0 12px;font-size:13px;" data-con="replay-cue"></button>',
      '    <button type="button" class="cif-ui-btn" style="height:36px;padding:0 12px;font-size:13px;" data-con="pause"></button>',
      '    <button type="button" class="cif-ui-btn is-icon" style="height:36px;width:36px;" data-con="more" title="⋯">' + ICONS.more + '</button>',
      '  </div>',
      '  <button type="button" class="cif-next-cta" data-con="smart-next" data-action="NEXT_CUE">',
      '    <span class="cif-next-cta-col">',
      '      <span class="k" data-con="next-action">—</span>',
      '      <span class="v" data-con="next-target">—</span>',
      '    </span>',
      '    <span class="arr" aria-hidden="true">' + ICONS.next + '</span>',
      '  </button>',
      '</footer>'
    ].join("");
  }
  document.body.appendChild(consoleRoot);

  // =========================================================================
  // DUAL-SCREEN SYNCHRONIZATION (BroadcastChannel + localStorage Fallback)
  // =========================================================================
  const syncChannelName = "cif-deck-sync:" + (manifest.project_id || manifest.slug || "default");
  const storageStateKey = "cif-sync-state:" + (manifest.project_id || manifest.slug || "default");
  const storageCmdKey = "cif-sync-cmd:" + (manifest.project_id || manifest.slug || "default");
  const resumeKey = "cif-resume:" + (manifest.project_id || manifest.slug || "default");
  let bc = null;
  let cmdSeq = 0;
  let lastProgressBroadcastTs = 0;
  let lastConsoleSyncMsg = null;
  let consoleConnected = false;
  const seenCmdIds = [];
  try {
    if (typeof BroadcastChannel === "function") bc = new BroadcastChannel(syncChannelName);
  } catch (_) {}

  function getUpNextPreview() {
    const cues = getCueDefinitionsForScene(orch.sceneIndex);
    const beatPos = hasBeatHierarchy ? findBeatPosition(orch.sceneIndex, orch.cueIndex, scriptPath) : null;
    const nxtItem = beatPos ? beatPos.next : null;
    const hasNextCue = hasBeatHierarchy ? Boolean(nxtItem && nxtItem.sceneIndex === orch.sceneIndex) : (orch.cueIndex < cues.length - 1);
    const hasNextScene = hasBeatHierarchy ? Boolean(nxtItem && nxtItem.sceneIndex !== orch.sceneIndex) : (orch.sceneIndex < scenes.length - 1);
    const curCue = cues[orch.cueIndex] || {};
    const isB = (scriptPath === "B");
    let nextSpeaker = "";
    let nextSpeakerChapter = "";
    let nextSpeakerSceneNum = 0;
    let nextSpeakerSceneTitle = "";
    let scenesUntilNextSpeaker = 999;
    const curCh = (getSceneMeta(orch.sceneIndex).chapter || "");
    for (let i = orch.sceneIndex + 1; i < scenes.length; i++) {
      const ch = getSceneMeta(i).chapter || "";
      if (ch && ch !== curCh) {
        nextSpeakerChapter = ch;
        nextSpeakerSceneNum = i + 1;
        nextSpeakerSceneTitle = cleanSceneDisplayTitle(i);
        nextSpeaker = ch + " (" + t("sceneWord") + " " + (i + 1) + ": " + nextSpeakerSceneTitle + ")";
        scenesUntilNextSpeaker = i - orch.sceneIndex;
        break;
      }
    }
    const cuesRemaining = Math.max(0, cues.length - 1 - orch.cueIndex);
    const nextSpeakerImminent = scenesUntilNextSpeaker === 1 && cuesRemaining <= 1;
    const nextSpeakerSoon = scenesUntilNextSpeaker === 1;
    const normTxt = (s) => String(s || "").replace(/[“”"'….\s]+/g, " ").trim().toLowerCase();
    const curTrigNorm = normTxt(curCue.triggerPhrase);
    const buildUpNextSub = (nxtCue, fallbackMsg) => {
      const ms = (nxtCue && Number(nxtCue.requiredRevealMs)) || 0;
      const amb = Boolean(nxtCue && nxtCue.ambientPolicy && nxtCue.ambientPolicy !== "none");
      const candidate = (nxtCue && nxtCue.narration) || fallbackMsg || "";
      if (candidate && normTxt(candidate) !== curTrigNorm) {
        return { text: candidate, quoted: true, revealMs: ms, hasAmbient: amb };
      }
      const durPart = ms > 0 ? (t("revealLbl") + " " + (ms / 1000).toFixed(1) + "s") : t("staticLbl");
      const holdPart = amb ? t("holdAmbient") : t("holdStill");
      return { text: durPart + " · " + holdPart, quoted: false, revealMs: ms, hasAmbient: amb };
    };
    const isHttp = window.location.protocol === "http:" || window.location.protocol === "https:";
    if (hasNextCue) {
      const nxt = (hasBeatHierarchy && nxtItem) ? nxtItem.cueDef : cues[orch.cueIndex + 1];
      const nxtCueNum = (hasBeatHierarchy && nxtItem) ? nxtItem.globalBeatIndex : (orch.cueIndex + 2);
      const nxtCueTot = (hasBeatHierarchy && nxtItem) ? nxtItem.totalBeats : cues.length;
      const cueThumb = (isHttp && nxt && nxt.cueId)
        ? ("qa/cue-thumbs/" + encodeURIComponent(orch.sceneId) + "/" + encodeURIComponent(nxt.cueId) + ".jpg")
        : "";
      const sub = hasBeatHierarchy
        ? { text: (isB && nxt && nxt.visualEventB) ? nxt.visualEventB : ((nxt && nxt.visualEvent) || (nxt && nxt.title) || ""), quoted: false, revealMs: (nxt && Number(nxt.requiredRevealMs)) || 0, hasAmbient: true }
        : buildUpNextSub(nxt, "");
      return {
        isNextScene: false,
        cueNum: nxtCueNum,
        cueCount: nxtCueTot,
        sceneNum: orch.sceneIndex + 1,
        sceneCount: scenes.length,
        tag: hasBeatHierarchy ? ("BEAT " + String(nxtCueNum).padStart(2, "0") + " / " + nxtCueTot) : (t("cueWord") + " " + (orch.cueIndex + 2) + " / " + cues.length),
        title: (nxt && (nxt.title || nxt.label)) || (t("cueWord") + " " + nxtCueNum),
        previewSub: sub.text,
        previewQuoted: sub.quoted,
        revealMs: sub.revealMs,
        hasAmbient: sub.hasAmbient,
        triggerPhrase: (nxt && ((isB && nxt.triggerPhraseB) ? nxt.triggerPhraseB : nxt.triggerPhrase)) || sub.text,
        thumb: cueThumb,
        fallbackThumb: "",
        badge: t("noThumbFallback"),
        nextSpeaker,
        nextSpeakerChapter,
        nextSpeakerSceneNum,
        nextSpeakerSceneTitle,
        scenesUntilNextSpeaker,
        nextSpeakerSoon,
        nextSpeakerImminent
      };
    }
    if (hasNextScene) {
      const targetSIdx = (hasBeatHierarchy && nxtItem) ? nxtItem.sceneIndex : (orch.sceneIndex + 1);
      const nxtSid = getSceneIdByIndex(targetSIdx);
      const nxtMeta = getSceneMeta(targetSIdx);
      const nxtCues = getCueDefinitionsForScene(targetSIdx);
      const firstCue = (hasBeatHierarchy && nxtItem) ? nxtItem.cueDef : (nxtCues[0] || null);
      const firstCueId = firstCue && firstCue.cueId;
      const ti = getSceneThumbInfo(targetSIdx);
      const cueThumb = (isHttp && firstCueId)
        ? ("qa/cue-thumbs/" + encodeURIComponent(nxtSid) + "/" + encodeURIComponent(firstCueId) + ".jpg")
        : (ti.primary || ti.fallback || "");
      const sub = hasBeatHierarchy
        ? { text: (isB && firstCue && firstCue.visualEventB) ? firstCue.visualEventB : ((firstCue && firstCue.visualEvent) || (firstCue && firstCue.title) || ""), quoted: false, revealMs: (firstCue && Number(firstCue.requiredRevealMs)) || 0, hasAmbient: true }
        : buildUpNextSub(firstCue, nxtMeta.main_message || "");
      return {
        isNextScene: true,
        cueNum: (hasBeatHierarchy && nxtItem) ? nxtItem.globalBeatIndex : 1,
        cueCount: (hasBeatHierarchy && nxtItem) ? nxtItem.totalBeats : nxtCues.length,
        sceneNum: targetSIdx + 1,
        sceneCount: scenes.length,
        tag: (hasBeatHierarchy && nxtItem) ? ("BEAT " + String(nxtItem.globalBeatIndex).padStart(2, "0") + " / " + nxtItem.totalBeats) : (t("sceneWord") + " " + (targetSIdx + 1) + " / " + scenes.length),
        title: (hasBeatHierarchy && firstCue && (firstCue.title || firstCue.label)) || cleanSceneDisplayTitle(targetSIdx),
        previewSub: sub.text,
        previewQuoted: sub.quoted,
        revealMs: sub.revealMs,
        hasAmbient: sub.hasAmbient,
        triggerPhrase: (firstCue && ((isB && firstCue.triggerPhraseB) ? firstCue.triggerPhraseB : firstCue.triggerPhrase)) || sub.text,
        thumb: cueThumb,
        fallbackThumb: ti.primary || ti.fallback || "",
        badge: t("noThumbFallback"),
        nextSpeaker,
        nextSpeakerChapter,
        nextSpeakerSceneNum,
        nextSpeakerSceneTitle,
        scenesUntilNextSpeaker,
        nextSpeakerSoon,
        nextSpeakerImminent
      };
    }
    return { isNextScene: false, cueNum: 0, cueCount: 0, sceneNum: 0, sceneCount: scenes.length, tag: "", title: t("actEnd"), previewSub: "", previewQuoted: false, revealMs: 0, hasAmbient: false, triggerPhrase: "", thumb: "", fallbackThumb: "", badge: "", nextSpeaker: "", nextSpeakerChapter: "", nextSpeakerSceneNum: 0, nextSpeakerSceneTitle: "", scenesUntilNextSpeaker: 999, nextSpeakerSoon: false, nextSpeakerImminent: false };
  }

  let mirrorRafPending = false;
  let pendingMirrorGenId = 0;
  let mirrorSettleTimer = null;
  let lastMirrorRefreshTs = 0;
  let continuousBroadcastTimer = null;

  function scheduleConsoleMirrorRefresh(genId) {
    if (isConsoleRole || !consoleConnected) return;
    pendingMirrorGenId = genId;
    if (mirrorRafPending) return;
    const now = performance.now();
    const waitMs = Math.max(0, 120 - (now - lastMirrorRefreshTs));
    mirrorRafPending = true;
    const run = () => {
      requestAnimationFrame(() => {
        mirrorRafPending = false;
        if (consoleConnected && pendingMirrorGenId === orch.generationId) {
          lastMirrorRefreshTs = performance.now();
          broadcastStateSnapshot(false);
        }
      });
    };
    if (waitMs > 16) setTimeout(run, waitMs);
    else requestAnimationFrame(run);

    if (mirrorSettleTimer !== null) clearTimeout(mirrorSettleTimer);
    mirrorSettleTimer = setTimeout(() => {
      mirrorSettleTimer = null;
      if (consoleConnected && pendingMirrorGenId === orch.generationId && !orch.narrativeComplete && !orch.paused) {
        lastMirrorRefreshTs = performance.now();
        broadcastStateSnapshot(false);
      }
    }, 650);
  }

  function broadcastStateSnapshot(skipPreviewCapture, ackExtra) {
    if (isConsoleRole) return;
    // Zero-cost fast path when no Dual-Screen Console is attached (eliminates main-thread JPEG & localStorage I/O!)
    if (!consoleConnected && skipPreviewCapture && !ackExtra) return;
    const snap = getPublicState();
    const preview = !consoleConnected
      ? ""
      : (skipPreviewCapture ? (cachedMiniPreview.url || getSceneThumbInfo(orch.sceneIndex).primary) : captureMiniStagePreview(true));
    const env = buildAuthoritativeEnvelopeFields(snap, ackExtra);
    const payload = Object.assign({
      type: "cif:syncState",
      previewQuality: previewQualityMode,
      state: snap,
      notes: getNotesSnapshot(),
      stagePreview: preview || "",
      stageMirrorHtml: "",
      timers: { startTime: startTime, speakerStartTime: speakerStartTime },
      upNext: getUpNextPreview()
    }, env);
    try { if (bc) bc.postMessage(payload); } catch (_) {}
    if (consoleConnected) {
      startAudienceHeartbeat();
      if (previewQualityMode !== "off") {
        settledFrameSentGen = -1;
        scheduleLiveFramePump();
      }
    }
    if (remoteBridge.connected && remoteBridge.code && remoteBridge.token) {
      try {
        const netThumb = (preview && !String(preview).startsWith("data:")) ? preview : (getSceneThumbInfo(orch.sceneIndex).primary || "");
        const netPayload = Object.assign({}, payload, { stageMirrorHtml: "", stagePreview: netThumb });
        fetch("/api/remote/event", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: remoteBridge.code, token: remoteBridge.token, role: "audience", payload: netPayload })
        }).catch(() => {});
      } catch (_) {}
    }
    if (!skipPreviewCapture || ackExtra) {
      // Never write large base64 JPEGs or DOM mirrors into synchronous localStorage!
      const safeStorageThumb = (preview && !String(preview).startsWith("data:")) ? preview : (getSceneThumbInfo(orch.sceneIndex).primary || "");
      const storagePayload = Object.assign({}, payload, { stageMirrorHtml: "", stagePreview: safeStorageThumb });
      try { localStorage.setItem(storageStateKey, JSON.stringify(storagePayload)); } catch (_) {}
    }
  }

  function emitCommandAck(cmdId, cmdName, acknowledged, rejectedReason) {
    if (isConsoleRole) return;
    const snap = getPublicState();
    const ackObj = {
      commandId: cmdId || null,
      cmd: cmdName || "",
      acknowledged: Boolean(acknowledged),
      rejectedReason: rejectedReason || null,
      appliedSceneId: snap.sceneId,
      appliedBeatId: snap.cueId || snap.beatId,
      beatIndex: snap.globalBeatIndex,
      ts: Date.now()
    };
    const env = buildAuthoritativeEnvelopeFields(snap, { reuseSeq: true, commandId: cmdId || null, acknowledgement: ackObj });
    const ackPayload = Object.assign({
      type: "cif:cmdAck",
      state: snap,
      ack: ackObj
    }, env);
    try { if (bc) bc.postMessage(ackPayload); } catch (_) {}
    try {
      if (window.opener && !window.opener.closed) {
        window.opener.postMessage(ackPayload, "*");
      }
    } catch (_) {}
  }

  function sendConsoleCommand(cmd, detail) {
    const cmdId = Date.now() + "-" + (++cmdSeq) + "-" + Math.random().toString(36).slice(2, 6);
    const payload = { type: "cif:consoleCmd", cmdId: cmdId, ts: Date.now(), cmd: cmd, detail: detail || {} };
    try { if (bc) bc.postMessage(payload); } catch (_) {}
    try { localStorage.setItem(storageCmdKey, JSON.stringify(payload)); } catch (_) {}
  }

  function handleRemoteMessage(msg) {
    if (!msg || typeof msg !== "object") return;
    if (isConsoleRole && msg.type === "cif:syncState") {
      lastConsoleSyncMsg = msg;
      if (msg.timers) {
        if (typeof msg.timers.startTime === "number") startTime = msg.timers.startTime;
        if (typeof msg.timers.speakerStartTime === "number") speakerStartTime = msg.timers.speakerStartTime;
      }
      renderConsoleView(msg.state, msg.notes, true, msg.stagePreview, msg.upNext, msg.stageMirrorHtml);
    } else if (!isConsoleRole && msg.type === "cif:consoleCmd") {
      consoleConnected = true;
      startAudienceHeartbeat();
      // Deduplicate BroadcastChannel + localStorage + postMessage multi-transport delivery via unique cmdId!
      if (msg.cmdId) {
        if (seenCmdIds.includes(msg.cmdId)) return;
        seenCmdIds.push(msg.cmdId);
        if (seenCmdIds.length > 128) seenCmdIds.shift();
      }
      const c = msg.cmd;
      const cid = msg.cmdId || null;
      if (c === "consoleDisconnect") {
        consoleConnected = false;
        stopLiveFramePump();
        stopAudienceHeartbeat();
        return;
      }
      if (c === "setPreviewQuality" && msg.detail && typeof msg.detail.quality === "string") {
        previewQualityMode = (msg.detail.quality === "low" || msg.detail.quality === "off") ? msg.detail.quality : "normal";
        if (previewQualityMode === "off") stopLiveFramePump();
        else { settledFrameSentGen = -1; emitLiveFramePacket(true); scheduleLiveFramePump(); }
        emitCommandAck(cid, c, true, null);
        broadcastStateSnapshot(true, { commandId: cid, acknowledgement: { commandId: cid, acknowledged: true } });
        return;
      }
      if (c === "requestLiveFrame") {
        emitLiveFramePacket(true);
        scheduleLiveFramePump();
        emitCommandAck(cid, c, true, null);
        return;
      }
      if (c === "setBlackout") {
        const want = msg.detail && typeof msg.detail.enabled === "boolean" ? msg.detail.enabled : !audienceBlackout;
        setAudienceBlackout(want);
        emitCommandAck(cid, c, true, null);
        return;
      }
      if (c === "setAudioMute") {
        const wantMute = msg.detail && typeof msg.detail.muted === "boolean" ? msg.detail.muted : !audienceMutedOverride;
        setAudienceAudioMute(wantMute);
        emitCommandAck(cid, c, true, null);
        return;
      }
      // Authoritative rapid-click anti-skip guard for Next / Prev (prevents accidental double/triple skip!)
      if (c === "smartNext" || c === "smartPrev") {
        const nowNav = Date.now();
        if (nowNav - lastNavCmdWallMs < 240) {
          emitCommandAck(cid, c, false, "nav_debounce_guard");
          return;
        }
        lastNavCmdWallMs = nowNav;
        if (c === "smartNext") smartNext({ bypassDebounce: true });
        else smartPrev({ bypassDebounce: true });
        emitCommandAck(cid, c, true, null);
        broadcastStateSnapshot(false, { commandId: cid, acknowledgement: { commandId: cid, acknowledged: true } });
        return;
      }
      if (c === "replayCue") {
        replayCue();
        emitCommandAck(cid, c, true, null);
        broadcastStateSnapshot(false, { commandId: cid, acknowledgement: { commandId: cid, acknowledged: true } });
      }
      else if (c === "pause") {
        const wantPause = msg.detail && typeof msg.detail.paused === "boolean" ? msg.detail.paused : undefined;
        pauseMotion(wantPause);
        emitCommandAck(cid, c, true, null);
        broadcastStateSnapshot(false, { commandId: cid, acknowledgement: { commandId: cid, acknowledged: true } });
      }
      else if (c === "restartScene") {
        replayScene();
        emitCommandAck(cid, c, true, null);
        broadcastStateSnapshot(false, { commandId: cid, acknowledgement: { commandId: cid, acknowledged: true } });
      }
      else if (c === "resetDeck") {
        resetDeck();
        emitCommandAck(cid, c, true, null);
        broadcastStateSnapshot(false, { commandId: cid, acknowledgement: { commandId: cid, acknowledged: true } });
      }
      else if (c === "requestSync" || c === "ping") {
        emitCommandAck(cid, c, true, null);
        broadcastStateSnapshot(c === "ping", { commandId: cid, acknowledgement: { commandId: cid, acknowledged: true } });
      }
      else if (c === "goToBeat" && msg.detail && msg.detail.sceneId) {
        goToCue(msg.detail.sceneId, msg.detail.cueId || 0, { settled: Boolean(msg.detail.settled) });
        emitCommandAck(cid, c, true, null);
        broadcastStateSnapshot(false, { commandId: cid, acknowledgement: { commandId: cid, acknowledged: true } });
      }
      else if (c === "testAudio") {
        try { if (window.CIFAudio && typeof window.CIFAudio.testSound === "function") window.CIFAudio.testSound(); } catch (_) {}
        emitCommandAck(cid, c, true, null);
        broadcastStateSnapshot(true, { commandId: cid, acknowledgement: { commandId: cid, acknowledged: true } });
      }
      else if (c === "setAudioMode" && msg.detail && typeof msg.detail.mode === "string") {
        audienceMutedOverride = msg.detail.mode === "silent";
        try { if (window.CIFAudio && typeof window.CIFAudio.setMode === "function") window.CIFAudio.setMode(msg.detail.mode); } catch (_) {}
        emitCommandAck(cid, c, true, null);
        broadcastStateSnapshot(true, { commandId: cid, acknowledgement: { commandId: cid, acknowledged: true } });
      }
      else if (c === "requestFullscreen") {
        toggleFullscreen();
        emitCommandAck(cid, c, true, null);
      }
      else if (c === "setScriptPath" && msg.detail && (msg.detail.mode === "A" || msg.detail.mode === "B")) {
        setScriptPath(msg.detail.mode);
        emitCommandAck(cid, c, true, null);
        broadcastStateSnapshot(false, { commandId: cid, acknowledgement: { commandId: cid, acknowledged: true } });
      }
      else if (c === "interact" && msg.detail && typeof msg.detail.action === "string") {
        if (msg.detail.sceneId && msg.detail.sceneId !== orch.sceneId) { emitCommandAck(cid, c, false, "scene_mismatch"); return; }
        if (msg.detail.cueId && msg.detail.cueId !== orch.cueId) { emitCommandAck(cid, c, false, "cue_mismatch"); return; }
        dispatchInteraction(msg.detail.action, msg.detail.payload || {}, { source: "console", cmdId: msg.cmdId });
        emitCommandAck(cid, c, true, null);
      } else if (c === "resetInteraction") {
        if (msg.detail && msg.detail.sceneId && msg.detail.sceneId !== orch.sceneId) { emitCommandAck(cid, c, false, "scene_mismatch"); return; }
        resetInteraction({ reason: "console" });
        emitCommandAck(cid, c, true, null);
      }
    }
  }
  if (bc) bc.onmessage = (ev) => handleRemoteMessage(ev.data);
  window.addEventListener("storage", (ev) => {
    if (!ev.newValue) return;
    if (isConsoleRole && ev.key === storageStateKey) {
      try { handleRemoteMessage(JSON.parse(ev.newValue)); } catch (_) {}
    } else if (!isConsoleRole && ev.key === storageCmdKey) {
      try { handleRemoteMessage(JSON.parse(ev.newValue)); } catch (_) {}
    }
  });
  if (!isConsoleRole) {
    let closeSent = false;
    const notifyClosing = () => {
      if (closeSent) return;
      closeSent = true;
      stopLiveFramePump();
      stopAudienceHeartbeat();
      const bye = { type: "cif:audienceClosing", sessionId: audienceSessionId, ts: Date.now(), sceneId: orch.sceneId, cueId: orch.cueId };
      try { if (bc) bc.postMessage(bye); } catch (_) {}
      try { localStorage.setItem(storageStateKey, JSON.stringify(bye)); } catch (_) {}
      try { if (window.opener && !window.opener.closed) window.opener.postMessage(bye, "*"); } catch (_) {}
    };
    window.addEventListener("beforeunload", notifyClosing);
    window.addEventListener("pagehide", notifyClosing);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && consoleConnected) {
        settledFrameSentGen = -1;
        broadcastStateSnapshot(false);
      }
    });
  }

  // =========================================================================
  // EXPERIMENTAL OPT-IN CROSS-DEVICE REMOTE SESSION BRIDGE (OFF BY DEFAULT!)
  // Activates ONLY when ?remoteSession=CODE&remoteToken=TOKEN is supplied
  // or explicitly initiated via CIFDeck.connectRemoteBridge().
  // =========================================================================
  const remoteBridge = { connected: false, code: "", token: "", es: null };
  function disconnectRemoteBridge() {
    if (remoteBridge.es) { try { remoteBridge.es.close(); } catch (_) {} remoteBridge.es = null; }
    remoteBridge.connected = false;
    remoteBridge.code = "";
    remoteBridge.token = "";
  }
  function connectRemoteBridge(code, token) {
    disconnectRemoteBridge();
    if (isConsoleRole || !code || !token || typeof EventSource !== "function") return false;
    remoteBridge.code = String(code).trim().toUpperCase();
    remoteBridge.token = String(token).trim();
    const url = "/api/remote/stream?code=" + encodeURIComponent(remoteBridge.code) + "&token=" + encodeURIComponent(remoteBridge.token) + "&role=audience";
    try {
      const es = new EventSource(url);
      remoteBridge.es = es;
      es.addEventListener("ready", () => {
        remoteBridge.connected = true;
        consoleConnected = true;
        broadcastStateSnapshot(false);
      });
      es.addEventListener("msg", (ev) => {
        try { handleRemoteMessage(JSON.parse(ev.data)); } catch (_) {}
      });
      es.addEventListener("disconnected", () => { disconnectRemoteBridge(); });
      es.onerror = () => { remoteBridge.connected = false; };
      return true;
    } catch (_) {
      return false;
    }
  }
  const qsRemCode = params.get("remoteSession");
  const qsRemTok = params.get("remoteToken");
  if (!isConsoleRole && qsRemCode && qsRemTok) {
    setTimeout(() => connectRemoteBridge(qsRemCode, qsRemTok), 150);
  }

  // =========================================================================
  // CHROME VISIBILITY (4-STATE MACHINE: hidden | showing | visible | hiding)
  // =========================================================================
  function clearChromeTimers() {
    if (chromeTimer !== null) { clearTimeout(chromeTimer); chromeTimer = null; }
    if (chromeRaf !== null) { cancelAnimationFrame(chromeRaf); chromeRaf = null; }
  }

  function commitChromeHidden() {
    clearChromeTimers();
    orch.chromeState = "hidden";
    document.body.setAttribute("data-chrome-state", "hidden");
    document.body.classList.add("cif-hide-chrome");
    cockpit.hidden = true;
    cockpit.inert = true;
    cockpit.setAttribute("aria-hidden", "true");
    progressTrack.hidden = true;
    progressTrack.setAttribute("aria-hidden", "true");
    resumeBanner.classList.remove("is-open");
    if (notesOpen) {
      notesOpen = false;
      notesDrawer.classList.remove("is-open");
    }
    if (overviewOpen) {
      overviewOpen = false;
      overview.classList.remove("is-open");
    }
    closePopover();
    onboardPill.classList.remove("is-open");
    hideWakePill();
    clearFsAutoHide();
    syncAffordancePolicy();
    updateScale();
  }

  function commitChromeVisible() {
    clearChromeTimers();
    orch.chromeState = "visible";
    document.body.classList.remove("cif-hide-chrome");
    cockpit.hidden = false;
    cockpit.inert = false;
    cockpit.removeAttribute("aria-hidden");
    progressTrack.hidden = false;
    progressTrack.removeAttribute("aria-hidden");
    document.body.setAttribute("data-chrome-state", "visible");
    hideWakePill();
    scheduleFsAutoHide();
    if (resumePromptData && orch.mode !== "auto") {
      resumeBanner.classList.add("is-open");
    }
    if (!onboardDismissed && !forceHiddenChrome && !isDualAudience && orch.mode === "presenter" && !reducedMotion && !revealAllSteps && window.innerWidth > 1180) {
      onboardPill.querySelector("[data-onboard-text]").innerHTML = t("onboardText");
      onboardPill.classList.add("is-open");
    }
    syncAffordancePolicy();
    updateScale();
    syncUi();
  }

  function setChromeMode(target, immediate) {
    const wantVisible = target === "visible" || target === true;
    clearChromeTimers();
    if (wantVisible) {
      if (orch.chromeState === "visible") return;
      document.body.classList.remove("cif-hide-chrome");
      cockpit.hidden = false;
      cockpit.inert = false;
      cockpit.removeAttribute("aria-hidden");
      progressTrack.hidden = false;
      progressTrack.removeAttribute("aria-hidden");
      if (immediate || reducedMotion) { commitChromeVisible(); return; }
      orch.chromeState = "showing";
      document.body.setAttribute("data-chrome-state", "showing");
      void cockpit.offsetWidth;
      chromeRaf = requestAnimationFrame(() => { chromeRaf = null; commitChromeVisible(); });
    } else {
      if (orch.chromeState === "hidden") return;
      if (document.activeElement && cockpit.contains(document.activeElement)) {
        try { document.activeElement.blur(); } catch (_) {}
      }
      cockpit.inert = true;
      cockpit.setAttribute("aria-hidden", "true");
      progressTrack.setAttribute("aria-hidden", "true");
      if (immediate || reducedMotion) { commitChromeHidden(); return; }
      orch.chromeState = "hiding";
      document.body.setAttribute("data-chrome-state", "hiding");
      const onDone = (ev) => {
        if (ev && ev.target !== cockpit) return;
        cockpit.removeEventListener("transitionend", onDone);
        if (orch.chromeState === "hiding") commitChromeHidden();
      };
      cockpit.addEventListener("transitionend", onDone);
      chromeTimer = setTimeout(() => {
        cockpit.removeEventListener("transitionend", onDone);
        if (orch.chromeState === "hiding") commitChromeHidden();
      }, 210);
    }
  }

  function toggleChrome() {
    if (orch.mode === "review") { setMode("presenter"); setChromeMode("visible", false); return; }
    const vis = orch.chromeState === "visible" || orch.chromeState === "showing";
    setChromeMode(vis ? "hidden" : "visible", false);
  }

  // =========================================================================
  // STAGE SCALING (RESPECTS AUDIENCE 0px PAD & REVIEW WORKSPACE BOUNDS)
  // =========================================================================
  function updateScale() {
    if (isConsoleRole) return;
    if (document.body.classList.contains("cif-mobile-active")) {
      document.body.classList.remove("cif-reader-mode");
      return;
    }
    if (window.innerWidth < 760 && !params.has("forceStage") && orch.mode !== "review" && !window.__CIF_MOBILE_SHELL_ENABLED__) {
      document.body.classList.add("cif-reader-mode");
      return;
    }
    if (!readerMode) document.body.classList.remove("cif-reader-mode");

    let availW = window.innerWidth;
    let availH = window.innerHeight;
    if (orch.mode === "review" && viewportEl && !document.body.classList.contains("cif-review-fullscreen-inspect")) {
      const r = viewportEl.getBoundingClientRect();
      if (r.width > 120 && r.height > 80) {
        const cs = getComputedStyle(viewportEl);
        const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
        const padY = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
        availW = Math.max(240, r.width - padX - 8);
        availH = Math.max(135, r.height - padY - 8);
      }
    } else {
      const pad = (orch.chromeState === "hidden" || forceHiddenChrome) ? 0 : 16;
      availW = Math.max(320, window.innerWidth - pad);
      availH = Math.max(200, window.innerHeight - pad);
    }
    const scale = Math.min(availW / STAGE_W, availH / STAGE_H);
    document.documentElement.style.setProperty("--cif-stage-scale", scale.toFixed(5));
  }

  // =========================================================================
  // LIFECYCLE TIMERS, CANCELLATION & PREDICTIVE NEXT COMPUTATION
  // =========================================================================
  function clearAsyncTimers() {
    if (revealWatchdogTimer !== null) { clearTimeout(revealWatchdogTimer); revealWatchdogTimer = null; }
    if (legacyCompletionTimer !== null) { clearTimeout(legacyCompletionTimer); legacyCompletionTimer = null; }
    if (autoAdvanceTimer !== null) { clearTimeout(autoAdvanceTimer); autoAdvanceTimer = null; }
  }

  function cancelPendingExit() {
    if (typeof pendingExitCancel === "function") {
      const fn = pendingExitCancel;
      pendingExitCancel = null;
      orch.transitionOwner = null;
      try { fn(); } catch (_) {}
      window.dispatchEvent(new CustomEvent("cif:exitCancelled", { detail: { sceneId: orch.sceneId } }));
    }
  }

  function computePredictiveNext() {
    const cues = getCueDefinitionsForScene(orch.sceneIndex);
    const curCue = cues[orch.cueIndex] || cues[0];
    const beatPos = hasBeatHierarchy ? findBeatPosition(orch.sceneIndex, orch.cueIndex, scriptPath) : null;
    const nxtItem = beatPos ? beatPos.next : null;
    const hasNextCue = hasBeatHierarchy ? Boolean(nxtItem && nxtItem.sceneIndex === orch.sceneIndex) : (orch.cueIndex < cues.length - 1);
    const hasNextScene = hasBeatHierarchy ? Boolean(nxtItem && nxtItem.sceneIndex !== orch.sceneIndex) : (orch.sceneIndex < scenes.length - 1);

    orch.isSceneExit = false;
    if (orch.phase === "ERROR") {
      orch.nextAction = "RECOVER";
      orch.nextActionLabel = t("actRecover");
      orch.nextTargetTitle = (curCue && (curCue.title || curCue.label)) || cleanSceneDisplayTitle(orch.sceneIndex);
    } else if (orch.paused || orch.phase === "PAUSED") {
      orch.nextAction = "RESUME";
      orch.nextActionLabel = t("actResume");
      orch.nextTargetTitle = (curCue && (curCue.title || curCue.label)) || cleanSceneDisplayTitle(orch.sceneIndex);
    } else if (orch.phase === "EXITING") {
      orch.nextAction = "TRANSITIONING";
      orch.nextActionLabel = t("actSkipTrn");
      orch.nextTargetTitle = hasNextScene ? cleanSceneDisplayTitle(nxtItem ? nxtItem.sceneIndex : orch.sceneIndex + 1) : "";
      orch.isSceneExit = true;
    } else if (orch.phase === "READY" && !orch.narrativeComplete) {
      orch.nextAction = "START_REVEAL";
      orch.nextActionLabel = t("actStart");
      orch.nextTargetTitle = (curCue && (curCue.title || curCue.label)) || cleanSceneDisplayTitle(orch.sceneIndex);
    } else if (!earlyAdvanceImmediate && (orch.phase === "PLAYING" || orch.phase === "ENTERING" || orch.phase === "SETTLING")) {
      orch.nextAction = "FINISH_REVEAL";
      orch.nextActionLabel = t("actFinish");
      orch.nextTargetTitle = t("actFinishSub");
    } else if (hasNextCue) {
      orch.nextAction = "NEXT_CUE";
      orch.nextActionLabel = hasBeatHierarchy ? ("Beat " + String(nxtItem.globalBeatIndex).padStart(2, "0") + " / " + nxtItem.totalBeats) : t("actNextCue");
      const nxt = nxtItem ? nxtItem.cueDef : cues[orch.cueIndex + 1];
      orch.nextTargetTitle = (nxt && (nxt.title || nxt.label)) || (t("cueWord") + " " + (orch.cueIndex + 2));
    } else if (hasNextScene) {
      orch.nextAction = "NEXT_SCENE";
      orch.nextActionLabel = hasBeatHierarchy ? ("Beat " + String(nxtItem.globalBeatIndex).padStart(2, "0") + " / " + nxtItem.totalBeats) : t("actNextScene");
      const nxtIdx = nxtItem ? nxtItem.sceneIndex : (orch.sceneIndex + 1);
      const nxtDef = nxtItem ? nxtItem.cueDef : null;
      orch.nextTargetTitle = (nxtDef && (nxtDef.title || nxtDef.label)) || (String(nxtIdx + 1).padStart(2, "0") + " — " + cleanSceneDisplayTitle(nxtIdx));
      orch.isSceneExit = true;
    } else if (earlyAdvanceImmediate && !orch.narrativeComplete && (orch.phase === "PLAYING" || orch.phase === "ENTERING" || orch.phase === "SETTLING")) {
      orch.nextAction = "FINISH_REVEAL";
      orch.nextActionLabel = t("actFinish");
      orch.nextTargetTitle = t("actEndSub");
    } else {
      orch.nextAction = "END_OF_DECK";
      orch.nextActionLabel = t("actEnd");
      orch.nextTargetTitle = t("actEndSub");
    }
  }

  function getPublicState() {
    computePredictiveNext();
    const cues = getCueDefinitionsForScene(orch.sceneIndex);
    const curCue = cues[orch.cueIndex] || {};
    const beatPos = hasBeatHierarchy ? findBeatPosition(orch.sceneIndex, orch.cueIndex, scriptPath) : null;
    return {
      version: VERSION,
      mode: orch.mode,
      chromeState: orch.chromeState,
      sceneIndex: orch.sceneIndex,
      sceneCount: scenes.length,
      sceneId: orch.sceneId,
      sceneTitle: orch.sceneTitle,
      cueIndex: orch.cueIndex,
      cueCount: orch.cueCount,
      cueId: orch.cueId,
      cueTitle: orch.cueTitle,
      beatId: orch.beatId,
      hasBeatHierarchy: hasBeatHierarchy,
      scriptPath: scriptPath,
      globalBeatIndex: beatPos ? beatPos.globalBeatIndex : (orch.cueIndex + 1),
      totalBeats: beatPos ? beatPos.totalBeats : orch.cueCount,
      chapterHeader: curCue.chapterHeader || (getSceneMeta(orch.sceneIndex).chapter || ""),
      groupId: curCue.groupId || "",
      phase: orch.phase,
      narrativeComplete: orch.narrativeComplete,
      blockingActive: orch.blockingActive,
      ambientActive: orch.ambientActive,
      pendingContent: orch.pendingContent,
      revealProgress: orch.revealProgress,
      progressDeterminate: orch.progressDeterminate,
      canAdvance: earlyAdvanceImmediate || orch.narrativeComplete || orch.phase === "HOLDING" || orch.phase === "COMPLETED" || orch.phase === "READY",
      nextAction: orch.nextAction,
      nextActionLabel: orch.nextActionLabel,
      nextTargetTitle: orch.nextTargetTitle,
      isSceneExit: orch.isSceneExit,
      transitionOwner: orch.transitionOwner,
      audioStatus: (window.CIFAudio && typeof window.CIFAudio.getState === "function")
        ? (() => {
            try {
              const a = window.CIFAudio.getState();
              return { status: a.status, unlocked: Boolean(a.unlocked), mode: a.mode, muted: Boolean(a.muted) };
            } catch (_) { return null; }
          })()
        : null,
      paused: orch.paused,
      blackout: Boolean(audienceBlackout),
      audioMuted: Boolean(audienceMutedOverride),
      recovered: orch.recovered,
      errorMessage: orch.errorMessage,
      generationId: orch.generationId,
      capabilities: orch.capabilities,
      interactiveEnabled: interactiveEnabled,
      interaction: getInteractionState()
    };
  }

  // =========================================================================
  // INTERACTION INTELLIGENCE BRIDGE (v0.9.1-flagship — OPTIONAL SCENE CONTRACT)
  // =========================================================================
  const EMPTY_INTERACTION_STATE = Object.freeze({
    supported: false,
    level: "L2",
    maturity: null,
    policy: "NONE",
    exitPolicy: null,
    state: "NONE",
    canonicalState: "NONE",
    dirty: false,
    executing: false,
    revision: 0,
    lastFeedback: null,
    actions: Object.freeze([]),
    actionLog: Object.freeze([])
  });

  function syncAffordancePolicy() {
    if (isConsoleRole || !stage) return;
    let policy = "presenter";
    if (!interactiveEnabled) policy = "disabled";
    else if (orch.mode === "auto") policy = "auto";
    else if (orch.mode === "review") policy = "review";
    else if (orch.chromeState === "hidden" || forceHiddenChrome) policy = "audience";
    stage.setAttribute("data-cif-affordance-policy", policy);
  }

  function getActiveInteractionContract(sceneIdOverride) {
    if (!interactiveEnabled) return null;
    const adapter = sceneAdapters.get(sceneIdOverride || orch.sceneId);
    return adapter && adapter.interaction && typeof adapter.interaction === "object" ? adapter.interaction : null;
  }

  function getInteractionState() {
    const ic = getActiveInteractionContract();
    if (!ic) return EMPTY_INTERACTION_STATE;
    try {
      const snap = typeof ic.getSnapshot === "function" ? ic.getSnapshot() : {};
      const actions = typeof ic.getActions === "function"
        ? ic.getActions(orch.cueIndex)
        : (Array.isArray(ic.actions) ? ic.actions : []);
      const log = typeof ic.getLog === "function" ? ic.getLog() : [];
      const guidance = typeof ic.getGuidance === "function" ? (ic.getGuidance(orch.cueIndex) || null) : null;
      return {
        supported: ic.policy !== "NON_INTERACTIVE_INTENTIONAL",
        level: ic.level || "L3",
        maturity: ic.maturity || "R2",
        policy: ic.policy || "CONTEXTUAL_OPTIONAL",
        exitPolicy: ic.exitPolicy || "restore-canonical",
        state: snap.state || "IDLE",
        canonicalState: snap.canonicalState || "IDLE",
        params: snap.params || {},
        dirty: Boolean(snap.dirty),
        executing: Boolean(snap.executing),
        revision: Number(snap.revision) || 0,
        lastFeedback: snap.lastFeedback || null,
        guidance,
        actions: Array.isArray(actions) ? actions : [],
        actionLog: Array.isArray(log) ? log.slice(-24) : []
      };
    } catch (err) {
      return {
        supported: false,
        level: ic.level || "L3",
        maturity: ic.maturity || null,
        policy: "ERROR_FALLBACK",
        exitPolicy: ic.exitPolicy || "restore-canonical",
        state: "ERROR",
        canonicalState: "IDLE",
        params: {},
        dirty: false,
        executing: false,
        revision: 0,
        lastFeedback: { accepted: false, reasonCode: "CONTRACT_ERROR", presenterHint: String(err && err.message || err) },
        actions: [],
        actionLog: []
      };
    }
  }

  function notifyInteractionMutated(opts) {
    const o = opts || {};
    const continuous = Boolean(o.continuous || o.source === "pointer-drag");
    if (continuous) {
      if (continuousBroadcastTimer === null) {
        continuousBroadcastTimer = setTimeout(() => {
          continuousBroadcastTimer = null;
          syncUi();
          scheduleConsoleMirrorRefresh(orch.generationId);
          broadcastStateSnapshot(true);
        }, 55);
      }
      return;
    }
    syncUi();
    scheduleConsoleMirrorRefresh(orch.generationId);
    broadcastStateSnapshot(true);
  }

  function dispatchInteraction(action, payload, opts) {
    const o = opts || {};
    if (!interactiveEnabled) {
      return { accepted: false, reasonCode: "INTERACTIVE_DISABLED" };
    }
    const ic = getActiveInteractionContract();
    if (!ic || ic.policy === "NON_INTERACTIVE_INTENTIONAL" || typeof ic.dispatch !== "function") {
      return { accepted: false, reasonCode: "NO_INTERACTION_CONTRACT" };
    }
    if (orch.mode === "auto" && !o.allowInAuto) {
      return { accepted: false, reasonCode: "AUTO_MODE_BYPASS" };
    }
    const genId = orch.generationId;
    const continuous = Boolean(o.continuous || o.source === "pointer-drag");
    try {
      const safePayload = (window.CIFInteract && typeof window.CIFInteract.sanitizeValue === "function")
        ? (window.CIFInteract.sanitizeValue(payload && typeof payload === "object" ? payload : {}, 0) || {})
        : (payload && typeof payload === "object" ? payload : {});
      const res = ic.dispatch(action, safePayload, {
        sceneId: orch.sceneId,
        cueIndex: orch.cueIndex,
        cueId: orch.cueId,
        generationId: genId,
        isCurrentGeneration: () => genId === orch.generationId,
        mode: orch.mode,
        source: o.source || "stage",
        continuous,
        reducedMotion: reducedMotion
      });
      notifyInteractionMutated({ continuous, source: o.source });
      if (!continuous) {
        window.dispatchEvent(new CustomEvent("cif:interactionStateChanged", {
          detail: { sceneId: orch.sceneId, cueId: orch.cueId, result: res, state: getInteractionState() }
        }));
        if (window.parent && window.parent !== window) {
          window.parent.postMessage({
            type: "cif:interactionChanged",
            scene_id: orch.sceneId,
            cue_id: orch.cueId,
            result: res,
            interaction: getInteractionState(),
            telemetry: window.CIFInteract ? window.CIFInteract.getTelemetry() : null
          }, "*");
        }
      }
      return res;
    } catch (err) {
      return { accepted: false, reasonCode: "INTERACTION_ERROR", error: String(err && err.message || err) };
    }
  }

  function resetInteraction(opts) {
    const o = opts || {};
    if (window.CIFInteract && typeof window.CIFInteract.cancelAllManipulations === "function") {
      window.CIFInteract.cancelAllManipulations(o.reason || "reset");
    }
    const ic = getActiveInteractionContract(o.sceneId);
    if (!ic) return false;
    try {
      if (typeof ic.reset === "function") {
        ic.reset(Object.assign({ sceneId: o.sceneId || orch.sceneId, cueIndex: orch.cueIndex, generationId: orch.generationId }, o));
      } else if (typeof ic.resolveCanonicalExit === "function") {
        ic.resolveCanonicalExit(Object.assign({ reason: "reset", sceneId: o.sceneId || orch.sceneId, cueIndex: orch.cueIndex, generationId: orch.generationId }, o));
      }
      if (!o.silent) {
        syncUi();
        scheduleConsoleMirrorRefresh(orch.generationId);
        broadcastStateSnapshot(true);
        window.dispatchEvent(new CustomEvent("cif:interactionStateChanged", {
          detail: { sceneId: orch.sceneId, cueId: orch.cueId, reset: true, state: getInteractionState() }
        }));
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function resolveInteractionCanonicalExit(reason, sceneIdOverride) {
    if (window.CIFInteract && typeof window.CIFInteract.cancelAllManipulations === "function") {
      window.CIFInteract.cancelAllManipulations(reason || "canonical-exit");
    }
    const ic = getActiveInteractionContract(sceneIdOverride);
    if (!ic) return false;
    const snap = typeof ic.getSnapshot === "function" ? ic.getSnapshot() : {};
    if (!snap.dirty && !snap.executing) return false;
    try {
      if (typeof ic.resolveCanonicalExit === "function") {
        ic.resolveCanonicalExit({
          reason: reason || "smartNext",
          sceneId: sceneIdOverride || orch.sceneId,
          cueIndex: orch.cueIndex,
          cueId: orch.cueId,
          generationId: orch.generationId
        });
      } else if (typeof ic.reset === "function") {
        ic.reset({ reason: reason || "smartNext", toCanonical: true });
      }
      window.dispatchEvent(new CustomEvent("cif:canonicalExitResolved", {
        detail: { sceneId: sceneIdOverride || orch.sceneId, cueId: orch.cueId, reason: reason || "smartNext", state: getInteractionState() }
      }));
      return true;
    } catch (_) {
      return false;
    }
  }

  function cleanupActiveInteraction(mode, opts) {
    const o = opts || {};
    if (continuousBroadcastTimer !== null) {
      clearTimeout(continuousBroadcastTimer);
      continuousBroadcastTimer = null;
    }
    if (window.CIFInteract && typeof window.CIFInteract.cancelAllManipulations === "function") {
      window.CIFInteract.cancelAllManipulations(mode || "transition");
    }
    if (mode === "canonical-exit") {
      return resolveInteractionCanonicalExit(o.reason || "smartNext", o.sceneId);
    }
    return resetInteraction({ reason: mode || "transition", sceneId: o.sceneId, clearLog: Boolean(o.clearLog), silent: true });
  }

  function setInteractiveEnabled(flag) {
    const next = Boolean(flag);
    if (next === interactiveEnabled) return interactiveEnabled;
    if (!next) {
      resolveInteractionCanonicalExit("disable");
    }
    interactiveEnabled = next;
    document.body.setAttribute("data-cif-interactive", interactiveEnabled ? "on" : "off");
    if (window.CIFInteract && typeof window.CIFInteract.setEnabled === "function") {
      window.CIFInteract.setEnabled(interactiveEnabled);
    }
    syncAffordancePolicy();
    syncUi();
    scheduleConsoleMirrorRefresh(orch.generationId);
    broadcastStateSnapshot(false);
    return interactiveEnabled;
  }

  function buildCleanBaseUrl() {
    try {
      const u = new URL(window.location.href);
      u.searchParams.delete("mode");
      u.hash = "";
      return u.toString();
    } catch (_) {
      return window.location.href.split("#")[0].split("?")[0];
    }
  }

  function getReviewLocation() {
    const st = getPublicState();
    const vp = window.innerWidth + "x" + window.innerHeight;
    const rev = manifest.build_revision || manifest.quality_contract || "v0.8";
    const stateStr = st.narrativeComplete ? "settled" : st.phase.toLowerCase();
    let istatePart = "";
    if (interactiveEnabled && st.interaction && st.interaction.supported && st.interaction.dirty) {
      try {
        const ser = JSON.stringify({ state: st.interaction.state, params: st.interaction.params || {} });
        if (ser.length <= 1800) istatePart = "&istate=" + encodeURIComponent(ser);
      } catch (_) {}
    }
    const deepHash =
      "#scene=" + encodeURIComponent(st.sceneId) +
      "&cue=" + encodeURIComponent(st.cueId) +
      "&beat=" + encodeURIComponent(st.beatId) +
      "&state=" + encodeURIComponent(stateStr) +
      "&mode=review" +
      istatePart;
    const baseUrl = buildCleanBaseUrl();
    const refParts = [manifest.slug || manifest.project_id, st.sceneId, st.cueId];
    if (st.beatId && st.beatId !== stateStr) refParts.push(st.beatId);
    refParts.push(stateStr);
    return {
      project: manifest.slug || manifest.project_id,
      scene: st.sceneId,
      sceneIndex: st.sceneIndex + 1,
      cue: st.cueId,
      cueIndex: st.cueIndex + 1,
      cueTitle: st.cueTitle,
      beat: st.beatId,
      phase: st.phase,
      state: stateStr,
      timestampSec: Math.round(orch.cueElapsedSec * 100) / 100,
      viewport: vp,
      buildRevision: rev,
      deepLink: baseUrl + deepHash,
      compactRef: refParts.join(" / ")
    };
  }

  // Real-time Address Bar Sync (Fixes Owner's Section 19 Audit Finding!)
  function syncUrlHash() {
    if (isConsoleRole) return;
    const st = getPublicState();
    const stateStr = st.narrativeComplete ? "settled" : st.phase.toLowerCase();
    const newHash = orch.mode === "review"
      ? "#scene=" + encodeURIComponent(st.sceneId) +
        "&cue=" + encodeURIComponent(st.cueId) +
        "&beat=" + encodeURIComponent(st.beatId) +
        "&state=" + encodeURIComponent(stateStr) +
        "&mode=review"
      : (hasBeatHierarchy
          ? "#scene=" + encodeURIComponent(st.sceneId) + "&cue=" + encodeURIComponent(st.cueId)
          : "#scene=" + encodeURIComponent(st.sceneId));
    if (window.location.hash !== newHash) {
      try { history.replaceState(null, "", newHash); } catch (_) {}
    }
  }

  function emitStateSync(eventName) {
    const snap = getPublicState();
    syncUi();
    broadcastStateSnapshot();
    window.dispatchEvent(new CustomEvent("cif:stateSync", { detail: snap }));
    if (eventName) {
      window.dispatchEvent(new CustomEvent(eventName, { detail: snap }));
    }
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({
        type: "cif:sceneChanged",
        index: snap.sceneIndex,
        total: snap.sceneCount,
        scene_id: snap.sceneId,
        step: snap.cueIndex,
        max_step: Math.max(0, snap.cueCount - 1),
        title: snap.sceneTitle,
        cue_id: snap.cueId,
        cue_title: snap.cueTitle,
        beat_id: snap.beatId,
        phase: snap.phase,
        narrative_complete: snap.narrativeComplete,
        next_action: snap.nextAction,
        next_target: snap.nextTargetTitle,
        mode: snap.mode,
        state: CIFState.snapshot()
      }, "*");
    }
  }

  function persistResumeCheckpoint() {
    if (isConsoleRole || !orch.narrativeComplete || orch.mode === "auto") return;
    try {
      localStorage.setItem(resumeKey, JSON.stringify({
        deckId: manifest.project_id || manifest.slug,
        buildRevision: manifest.quality_contract || "rc7",
        sceneId: orch.sceneId,
        sceneIndex: orch.sceneIndex,
        cueId: orch.cueId,
        cueIndex: orch.cueIndex,
        cueTitle: orch.cueTitle,
        settled: true,
        savedAt: Date.now()
      }));
    } catch (_) {}
  }

  function scheduleCinematicAutoIfActive(genId) {
    if (orch.mode !== "auto" || orch.paused || reducedMotion) return;
    if (genId !== orch.generationId || !orch.narrativeComplete) return;
    const cues = getCueDefinitionsForScene(orch.sceneIndex);
    const cur = cues[orch.cueIndex];
    const holdMs = (cur && typeof cur.autoHoldMs === "number") ? cur.autoHoldMs : 1900;
    if (autoAdvanceTimer !== null) clearTimeout(autoAdvanceTimer);
    autoAdvanceTimer = setTimeout(() => {
      autoAdvanceTimer = null;
      if (orch.mode !== "auto" || orch.paused || genId !== orch.generationId) return;
      if (orch.sceneIndex === scenes.length - 1 && orch.cueIndex >= orch.cueCount - 1) return;
      smartNext({ bypassDebounce: true, fromAuto: true });
    }, holdMs);
  }

  // Authoritative Narrative Completion Receiver
  function markNarrativeComplete(genId, opts) {
    if (genId !== orch.generationId) return false;
    clearAsyncTimers();
    const o = opts || {};
    const ambient = Boolean(o.ambient);
    const prevPhase = orch.phase;
    orch.narrativeComplete = true;
    orch.blockingActive = false;
    orch.ambientActive = ambient;
    orch.pendingContent = false;
    orch.revealProgress = 1;
    orch.progressDeterminate = true;
    orch.beatId = o.beatId || "settled";
    const cues = getCueDefinitionsForScene(orch.sceneIndex);
    const curCue = cues[orch.cueIndex] || cues[0];
    if (curCue) {
      const matchedBeat = Array.isArray(curCue.beats) ? curCue.beats.find((b) => b.beatId === orch.beatId) : null;
      const settledSec = (matchedBeat && typeof matchedBeat.timeSec === "number")
        ? matchedBeat.timeSec
        : ((typeof curCue.requiredRevealMs === "number" && curCue.requiredRevealMs > 0) ? curCue.requiredRevealMs / 1000 : orch.cueElapsedSec);
      orch.cueElapsedSec = settledSec;
    }
    orch.phase = ambient ? "HOLDING" : "COMPLETED";
    orch.recovered = Boolean(o.recovered);
    if (!o.recovered) orch.errorMessage = null;
    if (!o.settledJump && !o.recovered) {
      completedCues.add(orch.sceneId + "::" + orch.cueId);
    }
    syncUrlHash();
    persistResumeCheckpoint();
    emitStateSync(prevPhase !== orch.phase ? "cif:beatStateChanged" : null);
    scheduleConsoleMirrorRefresh(genId);
    window.dispatchEvent(new CustomEvent("cif:narrativeComplete", { detail: getPublicState() }));
    scheduleCinematicAutoIfActive(genId);
    return true;
  }

  function reportRevealProgress(genId, frac, beatId, elapsedSec) {
    if (genId !== orch.generationId) return;
    if (typeof frac === "number" && Number.isFinite(frac)) {
      orch.revealProgress = Math.max(0, Math.min(1, frac));
      orch.progressDeterminate = true;
    } else {
      orch.revealProgress = null;
      orch.progressDeterminate = false;
    }
    if (beatId) orch.beatId = beatId;
    if (typeof elapsedSec === "number") orch.cueElapsedSec = elapsedSec;
    syncProgressOnly();
  }

  function handleRevealFailure(genId, reason) {
    if (genId !== orch.generationId) return;
    clearAsyncTimers();
    orch.phase = "ERROR";
    orch.blockingActive = false;
    orch.errorMessage = String(reason || "Reveal completion failure");
    emitStateSync("cif:beatStateChanged");

    // Non-blocking safe recovery to settled state (never traps presenter, never fakes COMPLETED!)
    const adapter = sceneAdapters.get(orch.sceneId);
    try {
      if (adapter && typeof adapter.cancel === "function") adapter.cancel(makeCueCtx(genId));
      if (adapter && typeof adapter.restoreSettledState === "function") {
        adapter.restoreSettledState(makeCueCtx(genId, { settled: true, recovery: true }));
      }
    } catch (_) {}
    orch.narrativeComplete = true;
    orch.pendingContent = false;
    orch.recovered = true;
    orch.phase = "HOLDING";
    orch.beatId = "recovered";
    orch.revealProgress = 1;
    emitStateSync("cif:recovery");
  }

  function makeCueCtx(genId, extra) {
    const activeScene = getSceneEl(orch.sceneIndex);
    const cues = getCueDefinitionsForScene(orch.sceneIndex);
    const cueDef = cues[orch.cueIndex] || cues[0];
    return Object.assign({
      sceneId: orch.sceneId,
      index: orch.sceneIndex,
      sceneEl: activeScene,
      step: orch.cueIndex,
      cueIndex: orch.cueIndex,
      cueId: (cueDef && cueDef.cueId) || ("cue-" + orch.cueIndex),
      cue: cueDef,
      generationId: genId,
      mode: orch.mode,
      reducedMotion: reducedMotion,
      state: CIFState.snapshot(),
      reportProgress: (frac, beatId, sec) => reportRevealProgress(genId, frac, beatId, sec),
      completeNarrative: (opts) => markNarrativeComplete(genId, opts),
      failReveal: (err) => handleRevealFailure(genId, err)
    }, extra || {});
  }

  // =========================================================================
  // LEGACY & NATIVE CUE ACTIVATION ENGINE
  // =========================================================================
  function syncSteps(sceneEl, stepVal) {
    const stepNodes = Array.from(sceneEl.querySelectorAll("[data-step]"));
    if (stepNodes.length === 0) return 0;
    stepNodes.forEach((n) => {
      const req = parseInt(n.getAttribute("data-step") || "1", 10);
      n.classList.toggle("is-step-visible", revealAllSteps || reducedMotion || req <= stepVal);
    });
    return getMaxStep(sceneEl);
  }

  function invokeRawHook(sceneEl, hookName, payload) {
    if (!sceneEl) return;
    const sid = sceneEl.getAttribute("data-scene-id") || "";
    const adapter = sceneAdapters.get(sid);
    if (adapter && typeof adapter[hookName] === "function") {
      try { return adapter[hookName](payload); } catch (err) {
        if (hookName === "enterCue" || hookName === "onStep" || hookName === "onEnter") {
          handleRevealFailure(orch.generationId, err && err.message ? err.message : String(err));
        }
      }
    }
  }

  function measureLegacyTransitionMs(sceneEl, stepVal) {
    if (reducedMotion || revealAllSteps) return 0;
    const targets = stepVal > 0
      ? Array.from(sceneEl.querySelectorAll('[data-step="' + stepVal + '"]'))
      : Array.from(sceneEl.querySelectorAll("[data-animate]"));
    let maxMs = 0;
    targets.forEach((el) => {
      const cs = getComputedStyle(el);
      const durs = String(cs.transitionDuration || "0s").split(",").map((s) => parseFloat(s) * (s.includes("ms") ? 1 : 1000) || 0);
      const dels = String(cs.transitionDelay || "0s").split(",").map((s) => parseFloat(s) * (s.includes("ms") ? 1 : 1000) || 0);
      const m = Math.max(...durs) + Math.max(...dels);
      if (m > maxMs) maxMs = m;
    });
    return Math.min(2500, Math.round(maxMs));
  }

  function activateCue(cueIndex, opts) {
    const o = opts || {};
    const activeScene = getSceneEl(orch.sceneIndex);
    const sid = orch.sceneId;
    const adapter = sceneAdapters.get(sid);
    const cues = getCueDefinitionsForScene(orch.sceneIndex);
    const clampedCue = Math.max(0, Math.min(cues.length - 1, cueIndex));
    const cueDef = cues[clampedCue] || cues[0];
    const settledImmediate = Boolean(o.settled || reducedMotion || revealAllSteps);

    clearAsyncTimers();
    cancelPendingExit();

    const genId = ++orch.generationId;
    orch.cueIndex = clampedCue;
    orch.cueCount = cues.length;
    orch.cueId = (cueDef && cueDef.cueId) || ("cue-" + clampedCue);
    orch.cueTitle = (cueDef && (cueDef.title || cueDef.label)) || orch.sceneTitle;
    orch.beatId = settledImmediate ? "settled" : "entry";
    updateGlobalProgressBar();
    orch.paused = false;
    orch.recovered = false;
    orch.errorMessage = null;
    orch.cueEnteredAtPerf = performance.now();
    orch.cueElapsedSec = 0;
    document.body.classList.remove("cif-motion-paused");

    syncSteps(activeScene, clampedCue);

    const isNative = Boolean(adapter && typeof adapter.enterCue === "function");
    const ctx = makeCueCtx(genId, { settled: settledImmediate, isSceneEnter: Boolean(o.isSceneEnter), isReplay: Boolean(o.isReplay) });

    if (isNative) {
      if (settledImmediate && typeof adapter.restoreSettledState === "function") {
        orch.phase = "SETTLING";
        orch.blockingActive = false;
        orch.pendingContent = false;
        try {
          adapter.restoreSettledState(ctx);
        } catch (err) {
          handleRevealFailure(genId, err && err.message);
          return;
        }
        const ambient = Boolean(cueDef && cueDef.ambientPolicy && cueDef.ambientPolicy !== "none" && !reducedMotion);
        markNarrativeComplete(genId, { ambient: ambient, beatId: "settled", settledJump: Boolean(o.settledJump) });
      } else {
        orch.phase = "PLAYING";
        orch.narrativeComplete = false;
        orch.blockingActive = true;
        orch.ambientActive = Boolean(cueDef && cueDef.ambientPolicy && cueDef.ambientPolicy !== "none");
        orch.pendingContent = true;
        orch.revealProgress = 0;
        orch.progressDeterminate = Boolean(cueDef && cueDef.requiredRevealMs > 0);
        try {
          adapter.enterCue(ctx);
        } catch (err) {
          handleRevealFailure(genId, err && err.message);
          return;
        }
        // Emit AFTER enterCue() has switched active cue layers so Console never captures Cue N-1!
        if (genId === orch.generationId && !orch.narrativeComplete) {
          emitStateSync("cif:beatStateChanged");
          scheduleConsoleMirrorRefresh(genId);
        }
        // Recovery watchdog ONLY triggers ERROR->RECOVERED if real scene completion callback is lost!
        const reqMs = (cueDef && typeof cueDef.requiredRevealMs === "number") ? cueDef.requiredRevealMs : 8000;
        const recoveryMs = Math.max(4500, reqMs + 5500);
        revealWatchdogTimer = setTimeout(() => {
          revealWatchdogTimer = null;
          if (genId === orch.generationId && !orch.narrativeComplete && !orch.paused) {
            handleRevealFailure(genId, "Completion signal missed (recovery watchdog)");
          }
        }, recoveryMs);
      }
    } else {
      // Adapted Legacy Scene or Static Scene
      const hookName = o.isSceneEnter ? "onEnter" : (o.isReplay ? "onReplay" : "onStep");
      invokeRawHook(activeScene, hookName, ctx);
      const durMs = settledImmediate ? 0 : measureLegacyTransitionMs(activeScene, clampedCue);
      if (durMs <= 20) {
        markNarrativeComplete(genId, { ambient: false, beatId: "settled" });
      } else {
        orch.phase = "PLAYING";
        orch.narrativeComplete = false;
        orch.blockingActive = true;
        orch.ambientActive = false;
        orch.pendingContent = true;
        orch.revealProgress = null;
        orch.progressDeterminate = false;
        emitStateSync("cif:beatStateChanged");
        legacyCompletionTimer = setTimeout(() => {
          legacyCompletionTimer = null;
          markNarrativeComplete(genId, { ambient: false, beatId: "settled" });
        }, durMs + 30);
      }
    }

    syncUrlHash();
    window.dispatchEvent(new CustomEvent("cif:stepChanged", {
      detail: { sceneId: sid, index: orch.sceneIndex, sceneEl: activeScene, step: clampedCue, cueId: orch.cueId }
    }));
  }

  function finishCurrentReveal() {
    if (orch.narrativeComplete) return true;
    const genId = orch.generationId;
    const adapter = sceneAdapters.get(orch.sceneId);
    const cues = getCueDefinitionsForScene(orch.sceneIndex);
    const cueDef = cues[orch.cueIndex] || cues[0];
    clearAsyncTimers();
    orch.phase = "SETTLING";
    try {
      if (adapter && typeof adapter.finishReveal === "function") {
        adapter.finishReveal(makeCueCtx(genId, { settled: true }));
      } else if (adapter && typeof adapter.restoreSettledState === "function") {
        adapter.restoreSettledState(makeCueCtx(genId, { settled: true }));
      }
    } catch (err) {
      handleRevealFailure(genId, err && err.message);
      return false;
    }
    if (genId === orch.generationId && !orch.narrativeComplete) {
      const ambient = Boolean(cueDef && cueDef.ambientPolicy && cueDef.ambientPolicy !== "none" && !reducedMotion);
      markNarrativeComplete(genId, { ambient: ambient, beatId: "settled" });
    }
    return true;
  }

  // =========================================================================
  // SCENE SWITCHING, MORPHS & MEDIA
  // =========================================================================
  function manageSceneMedia(activeScene) {
    scenes.forEach((scn) => {
      scn.querySelectorAll("video, audio").forEach((m) => {
        if (scn === activeScene && !reducedMotion && !orch.paused) {
          if (m.hasAttribute("data-autoplay")) m.play().catch(() => {});
        } else {
          try { m.pause(); } catch (_) {}
        }
      });
    });
  }

  // =========================================================================
  // STAGE-SPACE OPTICAL SEAM HANDOFF LAYER (Option D Hybrid — #cif-seam-stage)
  // =========================================================================
  let seamLayerEl = null;
  let seamSafetyTimer = null;
  let seamAnims = [];
  let seamHandoffPacket = null;
  let isCommitKeepingSeam = false;
  let deferredDisposes = [];
  let cutHoldRaf1 = null;
  let cutHoldRaf2 = null;

  function ensureSeamLayer() {
    if (!seamLayerEl || !seamLayerEl.parentNode) {
      seamLayerEl = stage.querySelector("#cif-seam-stage");
      if (!seamLayerEl) {
        seamLayerEl = document.createElement("div");
        seamLayerEl.id = "cif-seam-stage";
        seamLayerEl.setAttribute("aria-hidden", "true");
        stage.appendChild(seamLayerEl);
      }
    }
    return seamLayerEl;
  }

  function clearSeamLayer() {
    if (seamSafetyTimer) { clearTimeout(seamSafetyTimer); seamSafetyTimer = null; }
    seamAnims.forEach((a) => { try { a.cancel(); } catch (_) {} });
    seamAnims = [];
    if (seamLayerEl) {
      while (seamLayerEl.firstChild) seamLayerEl.removeChild(seamLayerEl.firstChild);
    }
  }

  function armSeamSafety(ms) {
    if (seamSafetyTimer) clearTimeout(seamSafetyTimer);
    seamSafetyTimer = setTimeout(() => { clearSeamLayer(); }, Math.max(400, ms));
  }

  function star7PolygonPoints(cx, cy, rOut, rIn) {
    const pts = [];
    for (let i = 0; i < 14; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI) / 7;
      const r = i % 2 === 0 ? rOut : rIn;
      pts.push((cx + r * Math.cos(ang)).toFixed(2) + "," + (cy + r * Math.sin(ang)).toFixed(2));
    }
    return pts.join(" ");
  }

  window.CIFSeam = {
    getLayer: ensureSeamLayer,
    clear: clearSeamLayer,
    trackAnim: (anim) => { if (anim) seamAnims.push(anim); return anim; },
    armSafety: armSeamSafety,
    fadeOutAndClear: (ms = 320, delayMs = 0) => {
      if (!seamLayerEl || !seamLayerEl.firstChild) return;
      const children = Array.from(seamLayerEl.children);
      armSeamSafety(delayMs + ms + 250);
      children.forEach((ch) => {
        try {
          const curOp = getComputedStyle(ch).opacity || "1";
          const a = ch.animate([{ opacity: parseFloat(curOp) }, { opacity: 0 }], {
            duration: ms, delay: delayMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards"
          });
          seamAnims.push(a);
          a.finished.then(() => { if (ch.parentNode) ch.parentNode.removeChild(ch); }).catch(() => {});
        } catch (_) {
          if (ch.parentNode) ch.parentNode.removeChild(ch);
        }
      });
    },
    setHandoff: (packet) => { seamHandoffPacket = packet ? { ...packet, ts: performance.now() } : null; },
    peekHandoff: (expectedToId) => {
      if (!seamHandoffPacket) return null;
      if (performance.now() - seamHandoffPacket.ts > 6000) { seamHandoffPacket = null; return null; }
      if (expectedToId && seamHandoffPacket.toSceneId && seamHandoffPacket.toSceneId !== expectedToId) return null;
      return seamHandoffPacket;
    },
    consumeHandoff: (expectedToId) => {
      const pkt = window.CIFSeam.peekHandoff(expectedToId);
      if (pkt) seamHandoffPacket = null;
      return pkt;
    },
    star7Points: star7PolygonPoints,
    measureStageRect: (el) => measureStageRect(el),
    isReducedMotion: () => Boolean(reducedMotion),
  };

  function flushDeferredDispose() {
    if (cutHoldRaf1 !== null) { cancelAnimationFrame(cutHoldRaf1); cutHoldRaf1 = null; }
    if (cutHoldRaf2 !== null) { cancelAnimationFrame(cutHoldRaf2); cutHoldRaf2 = null; }
    if (deferredDisposes.length === 0) return;
    const queue = deferredDisposes.slice();
    deferredDisposes = [];
    queue.forEach((item) => {
      if (item.done) return;
      item.done = true;
      try { item.run(); } catch (_) {}
    });
  }

  function clearTransitionClasses() {
    if (leaveTimer) { clearTimeout(leaveTimer); leaveTimer = null; }
    flushDeferredDispose();
    scenes.forEach((s) => {
      s.classList.remove(
        "is-leaving",
        "is-entering-crossfade",
        "is-entering-backward",
        "is-entering-reduced",
        "is-entering-chapter-wipe",
        "is-entering-depth-zoom",
        "is-entering-iris",
        "is-entering-cut"
      );
      s.style.removeProperty("--cif-scene-xfade-ms");
      s.style.removeProperty("--cif-iris-x");
      s.style.removeProperty("--cif-iris-y");
    });
    if (orch.transitionOwner === "css-scene") orch.transitionOwner = null;
  }

  let activeMorphLayer = null;
  let activeMorphAnims = [];
  let morphSafetyTimer = null;

  function cleanupMorph() {
    if (morphSafetyTimer) { clearTimeout(morphSafetyTimer); morphSafetyTimer = null; }
    activeMorphAnims.forEach((a) => { try { a.cancel(); } catch (_) {} });
    activeMorphAnims = [];
    stage.querySelectorAll(".cif-morph-hidden").forEach((el) => el.classList.remove("cif-morph-hidden"));
    if (activeMorphLayer && activeMorphLayer.parentNode) activeMorphLayer.parentNode.removeChild(activeMorphLayer);
    activeMorphLayer = null;
    if (orch.transitionOwner === "morph") orch.transitionOwner = null;
  }

  function measureStageRect(el) {
    const stRect = stage.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const sx = stRect.width / STAGE_W || 1;
    const sy = stRect.height / STAGE_H || 1;
    return { left: (r.left - stRect.left) / sx, top: (r.top - stRect.top) / sy, width: r.width / sx, height: r.height / sy };
  }

  function runMorphTransition(fromScene, toScene, commitSwitch) {
    cleanupMorph();
    const fromMap = new Map();
    fromScene.querySelectorAll("[data-cif-morph]").forEach((el) => {
      const id = el.getAttribute("data-cif-morph");
      if (id && !fromMap.has(id)) fromMap.set(id, el);
    });
    if (fromMap.size === 0) { commitSwitch(); return true; }

    const pairs = [];
    toScene.querySelectorAll("[data-cif-morph]").forEach((toEl) => {
      const id = toEl.getAttribute("data-cif-morph");
      if (id && fromMap.has(id)) {
        const fEl = fromMap.get(id);
        const fcs = getComputedStyle(fEl);
        const fr = measureStageRect(fEl);
        const visible = fcs.display !== "none" && fcs.visibility !== "hidden" && parseFloat(fcs.opacity || "0") > 0.02 && fr.width >= 2 && fr.height >= 2;
        if (visible) pairs.push({ id, fromEl: fEl, toEl });
      }
    });
    if (pairs.length === 0) { commitSwitch(); return true; }

    const snapshots = pairs.map((p) => {
      const cs = getComputedStyle(p.fromEl);
      return { ...p, fromRect: measureStageRect(p.fromEl), fromBg: cs.backgroundColor, fromColor: cs.color, fromRadius: cs.borderRadius };
    });

    orch.transitionOwner = "morph";
    commitSwitch();

    const layer = document.createElement("div");
    layer.className = "cif-morph-layer";
    stage.appendChild(layer);
    activeMorphLayer = layer;

    let maxDur = 0;
    snapshots.forEach((snap) => {
      const toRect = measureStageRect(snap.toEl);
      if (snap.fromRect.width < 1 || snap.fromRect.height < 1 || toRect.width < 1 || toRect.height < 1) return;
      const toCs = getComputedStyle(snap.toEl);
      let clone;
      if (snap.toEl.namespaceURI === "http://www.w3.org/2000/svg") {
        const wrapSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        wrapSvg.setAttribute("viewBox", `0 0 ${Math.max(1, Math.round(toRect.width))} ${Math.max(1, Math.round(toRect.height))}`);
        wrapSvg.setAttribute("width", String(toRect.width));
        wrapSvg.setAttribute("height", String(toRect.height));
        const inner = snap.toEl.cloneNode(true);
        inner.removeAttribute("id");
        wrapSvg.appendChild(inner);
        clone = wrapSvg;
      } else {
        clone = snap.toEl.cloneNode(true);
        clone.removeAttribute("id");
      }
      clone.style.position = "absolute";
      clone.style.margin = "0";
      clone.style.left = toRect.left + "px";
      clone.style.top = toRect.top + "px";
      clone.style.width = toRect.width + "px";
      clone.style.height = toRect.height + "px";
      clone.style.transformOrigin = "top left";
      clone.style.willChange = "transform, opacity";
      layer.appendChild(clone);
      snap.toEl.classList.add("cif-morph-hidden");

      const dx = snap.fromRect.left - toRect.left;
      const dy = snap.fromRect.top - toRect.top;
      const sx = snap.fromRect.width / toRect.width;
      const sy = snap.fromRect.height / toRect.height;
      const dur = parseInt(snap.toEl.getAttribute("data-morph-duration") || "620", 10);
      if (dur > maxDur) maxDur = dur;

      const anim = clone.animate([
        { transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`, borderRadius: snap.fromRadius, backgroundColor: snap.fromBg, color: snap.fromColor },
        { transform: "translate(0px, 0px) scale(1, 1)", borderRadius: toCs.borderRadius, backgroundColor: toCs.backgroundColor, color: toCs.color }
      ], { duration: dur, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "both" });
      activeMorphAnims.push(anim);
    });

    if (activeMorphAnims.length === 0) { cleanupMorph(); return true; }
    morphSafetyTimer = setTimeout(() => cleanupMorph(), maxDur + 120);
    Promise.all(activeMorphAnims.map((a) => a.finished.catch(() => {}))).then(() => cleanupMorph());
    return true;
  }

  function applySceneSwitch(index, updateHash = true, initialCue = null, transitionOverride = null, settledMode = false) {
    const clamped = Math.max(0, Math.min(scenes.length - 1, index));
    const prevScene = getSceneEl(orch.sceneIndex);
    const prevSid = orch.sceneId;
    const isSceneChange = clamped !== orch.sceneIndex;

    clearAsyncTimers();
    clearTransitionClasses();
    if (!isCommitKeepingSeam) {
      clearSeamLayer();
      seamHandoffPacket = null;
    }

    const activeScene = getSceneEl(clamped);
    const meta = getSceneMeta(clamped);
    const sceneId = getSceneIdByIndex(clamped);
    const prevAdapter = (isSceneChange && prevScene) ? sceneAdapters.get(prevSid) : null;
    const nextAdapter = sceneAdapters.get(sceneId);
    const trName = transitionOverride || activeScene.getAttribute("data-transition") || meta.transition || "crossfade";
    const isBackwardFade = trName === "backward-fade";
    const isReducedFade = isSceneChange && reducedMotion && !revealAllSteps && trName !== "cut";
    const animateTransition = isSceneChange && !revealAllSteps && (isReducedFade || (!reducedMotion && trName !== "cut"));
    const declaredMs = parseInt(activeScene.getAttribute("data-transition-ms") || "", 10);
    const enterDurMs = isReducedFade
      ? 200
      : isBackwardFade
        ? 260
        : (Number.isFinite(declaredMs) && declaredMs > 0
            ? declaredMs
            : (trName === "chapter-wipe" ? 480 : trName === "depth-zoom" ? 520 : trName === "iris" ? 620 : 420));

    let pendingTeardown = null;
    if (isSceneChange && prevScene) {
      cleanupActiveInteraction("scene-exit", { sceneId: prevSid });
      if (prevAdapter) {
        // Defer dispose() until leaving scene finishes fading / incoming WebGL paints first frame (BUG-RT-02 fix!)
        try {
          if (typeof prevAdapter.onCommitFreeze === "function") {
            prevAdapter.onCommitFreeze({ sceneId: prevSid, nextSceneId: sceneId });
          }
        } catch (_) {}
        pendingTeardown = {
          sceneId: prevSid,
          done: false,
          run: () => {
            try { if (typeof prevAdapter.cancel === "function") prevAdapter.cancel({ sceneId: prevSid }); } catch (_) {}
            try { if (typeof prevAdapter.onExit === "function") prevAdapter.onExit({ sceneId: prevSid, nextSceneId: sceneId }); } catch (_) {}
            try { if (typeof prevAdapter.dispose === "function") prevAdapter.dispose({ sceneId: prevSid }); } catch (_) {}
          }
        };
      }
    } else if (!isSceneChange) {
      cleanupActiveInteraction("same-scene-goTo", { sceneId: prevSid });
    }

    orch.sceneIndex = clamped;
    orch.sceneId = sceneId;
    orch.sceneTitle = meta.title || activeScene.getAttribute("data-title") || sceneId;
    orch.capabilities = getSceneCapabilities(clamped);

    // Track speaker handover timer cleanly
    const spKey = meta.chapter || "";
    if (spKey && spKey !== lastSpeakerKey) {
      lastSpeakerKey = spKey;
      speakerStartTime = Date.now();
    }

    const nextBg = getComputedStyle(activeScene).backgroundColor;
    if (nextBg && nextBg !== "rgba(0, 0, 0, 0)" && nextBg !== "transparent") {
      stage.style.backgroundColor = nextBg;
    }

    // Optional synchronous offscreen pre-paint hook (e.g., S13 Canvas2D vellum chart — prevents blank beige flash!)
    if (isSceneChange && nextAdapter && typeof nextAdapter.prepareEntry === "function") {
      try {
        nextAdapter.prepareEntry({
          fromSceneId: prevSid,
          toSceneId: sceneId,
          direction: isBackwardFade ? "backward" : (isCommitKeepingSeam ? "forward" : (clamped > (prevScene ? scenes.indexOf(prevScene) : -1) ? "forward" : "jump")),
          settled: Boolean(settledMode),
          reducedMotion: Boolean(reducedMotion),
          handoff: window.CIFSeam.peekHandoff(sceneId),
        });
      } catch (_) {}
    }

    scenes.forEach((scn, idx) => {
      const active = idx === clamped;
      scn.classList.toggle("is-active", active);
      scn.setAttribute("aria-hidden", active ? "false" : "true");
    });

    if (animateTransition && prevScene) {
      prevScene.classList.add("is-leaving");
      activeScene.style.setProperty("--cif-scene-xfade-ms", enterDurMs + "ms");
      const enterCls = isReducedFade
        ? "is-entering-reduced"
        : isBackwardFade
          ? "is-entering-backward"
          : trName === "chapter-wipe"
            ? "is-entering-chapter-wipe"
            : trName === "depth-zoom"
              ? "is-entering-depth-zoom"
              : trName === "iris"
                ? "is-entering-iris"
                : "is-entering-crossfade";
      if (trName === "iris") {
        const ix = activeScene.getAttribute("data-iris-x") || "50%";
        const iy = activeScene.getAttribute("data-iris-y") || "44%";
        activeScene.style.setProperty("--cif-iris-x", ix);
        activeScene.style.setProperty("--cif-iris-y", iy);
      }
      activeScene.classList.add(enterCls);
      orch.transitionOwner = "css-scene";
      if (pendingTeardown) deferredDisposes.push(pendingTeardown);
      leaveTimer = setTimeout(() => {
        prevScene.classList.remove("is-leaving");
        activeScene.classList.remove(enterCls);
        activeScene.style.removeProperty("--cif-scene-xfade-ms");
        activeScene.style.removeProperty("--cif-iris-x");
        activeScene.style.removeProperty("--cif-iris-y");
        leaveTimer = null;
        flushDeferredDispose();
        if (orch.transitionOwner === "css-scene") orch.transitionOwner = null;
      }, enterDurMs + 56);
    } else if (isSceneChange && prevScene) {
      // Atomic 'cut': disable CSS opacity transition on incoming scene & keep leaving pixels underneath for 2 rAFs
      // so WebGL/Canvas2D paints its very first frame with ZERO black hole or gap!
      activeScene.classList.add("is-entering-cut");
      prevScene.classList.add("is-leaving");
      if (pendingTeardown) deferredDisposes.push(pendingTeardown);
      cutHoldRaf1 = requestAnimationFrame(() => {
        cutHoldRaf1 = null;
        cutHoldRaf2 = requestAnimationFrame(() => {
          cutHoldRaf2 = null;
          prevScene.classList.remove("is-leaving");
          activeScene.classList.remove("is-entering-cut");
          flushDeferredDispose();
        });
      });
    }

    const cues = getCueDefinitionsForScene(clamped);
    let targetCue = 0;
    if (initialCue === "settled" || initialCue === "last") {
      targetCue = Math.max(0, cues.length - 1);
      settledMode = true;
    } else if (typeof initialCue === "number") {
      targetCue = Math.max(0, Math.min(cues.length - 1, initialCue));
    } else if (typeof initialCue === "string") {
      const found = cues.findIndex((c) => c.cueId === initialCue);
      targetCue = found >= 0 ? found : 0;
    } else if (revealAllSteps || reducedMotion) {
      targetCue = Math.max(0, cues.length - 1);
      settledMode = true;
    }

    updateGlobalProgressBar();
    liveRegion.textContent = "Scene " + (clamped + 1) + " of " + scenes.length + ": " + orch.sceneTitle;

    if (updateHash) {
      const newHash = orch.mode === "review"
        ? "#scene=" + encodeURIComponent(sceneId) + "&cue=" + encodeURIComponent((cues[targetCue] && cues[targetCue].cueId) || ("cue-" + targetCue)) + "&mode=review"
        : "#scene=" + encodeURIComponent(sceneId);
      if (window.location.hash !== newHash) {
        try { history.replaceState(null, "", newHash); } catch (_) {}
      }
    }

    syncDeclarativeStateDom();
    manageSceneMedia(activeScene);
    updateNotes();
    if (overviewOpen) renderOverview();

    activateCue(targetCue, { isSceneEnter: true, settled: settledMode });

    window.dispatchEvent(new CustomEvent("cif:sceneActivated", {
      detail: { sceneId, index: clamped, sceneEl: activeScene, step: orch.cueIndex, cueId: orch.cueId }
    }));
  }

  function goTo(index, updateHash = true, initialCue = null, transitionOverride = null, settledMode = false) {
    cancelPendingExit();
    cleanupMorph();
    const clamped = Math.max(0, Math.min(scenes.length - 1, index));
    if (clamped === orch.sceneIndex && !transitionOverride && initialCue === null && !settledMode) {
      applySceneSwitch(clamped, updateHash, initialCue, transitionOverride, settledMode);
      return;
    }
    const fromScene = getSceneEl(orch.sceneIndex);
    const toScene = getSceneEl(clamped);

    if (!reducedMotion && !revealAllSteps && fromScene !== toScene && transitionOverride !== "cut" && !settledMode) {
      const didMorph = runMorphTransition(fromScene, toScene, () =>
        applySceneSwitch(clamped, updateHash, initialCue, transitionOverride, settledMode)
      );
      if (didMorph) return;
    }
    applySceneSwitch(clamped, updateHash, initialCue, transitionOverride, settledMode);
  }

  function goToCue(sceneRef, cueRef, opts) {
    const o = opts || {};
    let idx = typeof sceneRef === "number" ? sceneRef : scenes.findIndex((s) => s.getAttribute("data-scene-id") === sceneRef);
    if (idx < 0) idx = orch.sceneIndex;
    const cues = getCueDefinitionsForScene(idx);
    let cIdx = typeof cueRef === "number" ? cueRef : cues.findIndex((c) => c.cueId === cueRef);
    if (cIdx < 0) cIdx = 0;

    if (idx !== orch.sceneIndex) {
      goTo(idx, o.updateHash !== false, cIdx, o.transition || "cut", Boolean(o.settled));
    } else {
      cleanupActiveInteraction("goToCue");
      activateCue(cIdx, { settled: Boolean(o.settled), isReplay: Boolean(o.isReplay) });
    }
  }

  // =========================================================================
  // SMART NEXT, SMART PREVIOUS & INSTANT REPLAY (SECTIONS 10-13)
  // =========================================================================
  function triggerSceneExitHandover(targetIdx, targetCueIdx) {
    const startCueIdx = typeof targetCueIdx === "number" ? targetCueIdx : 0;
    const fromId = orch.sceneId;
    const toId = getSceneIdByIndex(targetIdx);
    const adapter = sceneAdapters.get(fromId);

    if (!revealAllSteps && !reducedMotion && adapter && typeof adapter.onBeforeNextScene === "function") {
      let committed = false;
      const genId = ++orch.generationId;
      clearAsyncTimers();
      orch.phase = "EXITING";
      orch.transitionOwner = "exit-handover";
      orch.blockingActive = true;
      emitStateSync("cif:beatStateChanged");
      window.dispatchEvent(new CustomEvent("cif:exitStarted", { detail: { fromSceneId: fromId, toSceneId: toId } }));

      let cancelFn = null;
      try {
        cancelFn = adapter.onBeforeNextScene({
          fromSceneId: fromId,
          toSceneId: toId,
          generationId: genId,
          commit: (trOverride) => {
            if (committed || genId !== orch.generationId) return;
            committed = true;
            pendingExitCancel = null;
            orch.transitionOwner = null;
            window.dispatchEvent(new CustomEvent("cif:exitCommitted", { detail: { fromSceneId: fromId, toSceneId: toId } }));
            isCommitKeepingSeam = true;
            try {
              goTo(targetIdx, true, startCueIdx, trOverride || "cut", false);
            } finally {
              isCommitKeepingSeam = false;
            }
          }
        });
      } catch (err) {
        pendingExitCancel = null;
        orch.transitionOwner = null;
        goTo(targetIdx, true, startCueIdx, "cut", false);
        return;
      }
      if (typeof cancelFn === "function" && !committed) {
        pendingExitCancel = () => {
          try { cancelFn(); } catch (_) {}
        };
        return;
      }
      if (committed) return;
    }
    goTo(targetIdx, true, startCueIdx);
  }

  function smartNext(opts) {
    const o = opts || {};
    const now = performance.now();
    const minGapMs = earlyAdvanceImmediate ? 180 : 140;
    // Guard accidental rapid double-activation except intentional double-Next fast-cut during EXITING
    if (!o.bypassDebounce && orch.phase !== "EXITING" && (now - orch.lastInputTs) < minGapMs) {
      return { action: "DEBOUNCED", state: getPublicState() };
    }
    orch.lastInputTs = now;
    if (!onboardDismissed) {
      onboardDismissed = true;
      onboardPill.classList.remove("is-open");
      try { localStorage.setItem("cif-v2-onboarded", "1"); } catch (_) {}
    }

    // CASE G: ERROR -> safe recovery
    if (orch.phase === "ERROR") {
      handleRevealFailure(orch.generationId, orch.errorMessage || "Recovered by presenter");
      return { action: "RECOVER", state: getPublicState() };
    }
    // CASE F: PAUSED -> resume cleanly without silently skipping content!
    if (orch.paused || orch.phase === "PAUSED") {
      pauseMotion(false);
      return { action: "RESUME", state: getPublicState() };
    }
    // CASE E: EXITING -> single transition ownership; deliberate second Next fast-cuts safely
    if (orch.phase === "EXITING" && pendingExitCancel) {
      const nextIdx = Math.min(scenes.length - 1, orch.sceneIndex + 1);
      cleanupActiveInteraction("canonical-exit", { reason: "fast-commit-exit" });
      cancelPendingExit();
      clearSeamLayer();
      seamHandoffPacket = null;
      goTo(nextIdx, true, 0, "cut", false);
      return { action: "FAST_COMMIT_EXIT", state: getPublicState() };
    }
    // CASE A: READY (unstarted)
    if (orch.phase === "READY" && !orch.narrativeComplete) {
      activateCue(orch.cueIndex, { settled: false });
      return { action: "START_REVEAL", state: getPublicState() };
    }
    // CASE B: PLAYING / ENTERING / SETTLING
    if (!orch.narrativeComplete && (orch.phase === "PLAYING" || orch.phase === "ENTERING" || orch.phase === "SETTLING")) {
      cleanupActiveInteraction("canonical-exit", { reason: earlyAdvanceImmediate ? "early-advance" : "finish-reveal" });
      finishCurrentReveal();
      if (!earlyAdvanceImmediate) {
        return { action: "FINISH_REVEAL", state: getPublicState() };
      }
      // Single-Click Early Advance (Section 06): settle/cancel current transition AND advance directly to next semantic beat!
      const nextAfterEarly = hasBeatHierarchy ? findBeatPosition(orch.sceneIndex, orch.cueIndex, scriptPath).next : null;
      if (hasBeatHierarchy) {
        if (!nextAfterEarly) return { action: "FINISH_REVEAL", state: getPublicState() };
        if (nextAfterEarly.sceneIndex === orch.sceneIndex) {
          activateCue(nextAfterEarly.cueIndex, { settled: false });
          return { action: "EARLY_NEXT_CUE", state: getPublicState() };
        }
        goTo(nextAfterEarly.sceneIndex, true, nextAfterEarly.cueIndex, null, false);
        return { action: "EARLY_NEXT_SCENE", state: getPublicState() };
      }
      if (orch.cueIndex < orch.cueCount - 1) {
        activateCue(orch.cueIndex + 1, { settled: false });
        return { action: "EARLY_NEXT_CUE", state: getPublicState() };
      }
      if (orch.sceneIndex < scenes.length - 1) {
        goTo(orch.sceneIndex + 1, true, 0, null, false);
        return { action: "EARLY_NEXT_SCENE", state: getPublicState() };
      }
      return { action: "FINISH_REVEAL", state: getPublicState() };
    }
    // CASE C & D: HOLDING / COMPLETED -> advance strictly one semantic beat along active script path!
    if (hasBeatHierarchy) {
      const nxtItem = findBeatPosition(orch.sceneIndex, orch.cueIndex, scriptPath).next;
      if (!nxtItem) return { action: "END_OF_DECK", state: getPublicState() };
      cleanupActiveInteraction("canonical-exit", { reason: "smartNext-beat" });
      if (nxtItem.sceneIndex === orch.sceneIndex) {
        activateCue(nxtItem.cueIndex, { settled: false });
        return { action: "NEXT_CUE", state: getPublicState() };
      }
      triggerSceneExitHandover(nxtItem.sceneIndex, nxtItem.cueIndex);
      return { action: "NEXT_SCENE", state: getPublicState() };
    }
    if (orch.cueIndex < orch.cueCount - 1) {
      cleanupActiveInteraction("canonical-exit", { reason: "smartNext-cue" });
      activateCue(orch.cueIndex + 1, { settled: false });
      return { action: "NEXT_CUE", state: getPublicState() };
    }
    if (orch.sceneIndex < scenes.length - 1) {
      cleanupActiveInteraction("canonical-exit", { reason: "smartNext-scene" });
      triggerSceneExitHandover(orch.sceneIndex + 1, 0);
      return { action: "NEXT_SCENE", state: getPublicState() };
    }
    return { action: "END_OF_DECK", state: getPublicState() };
  }

  function smartPrev(opts) {
    const o = opts || {};
    const now = performance.now();
    if (!o.bypassDebounce && (now - orch.lastInputTs) < 140) {
      return { action: "DEBOUNCED", state: getPublicState() };
    }
    orch.lastInputTs = now;
    cleanupActiveInteraction("smartPrev");

    // Cancel active scene exit handover cleanly back to current scene settled final cue
    if (pendingExitCancel || orch.phase === "EXITING") {
      cancelPendingExit();
      clearSeamLayer();
      seamHandoffPacket = null;
      activateCue(orch.cueIndex, { settled: true });
      return { action: "CANCEL_EXIT", state: getPublicState() };
    }
    if (hasBeatHierarchy) {
      const adapter = sceneAdapters.get(orch.sceneId);
      if (!orch.narrativeComplete && (orch.phase === "PLAYING" || orch.phase === "ENTERING")) {
        try { if (adapter && typeof adapter.cancel === "function") adapter.cancel(makeCueCtx(orch.generationId)); } catch (_) {}
      }
      const prevItem = findBeatPosition(orch.sceneIndex, orch.cueIndex, scriptPath).prev;
      if (!prevItem) {
        if (!orch.narrativeComplete) {
          activateCue(orch.cueIndex, { settled: true });
          return { action: "RESTORE_CUE_ENTRY", state: getPublicState() };
        }
        return { action: "START_OF_DECK", state: getPublicState() };
      }
      if (prevItem.sceneIndex === orch.sceneIndex) {
        activateCue(prevItem.cueIndex, { settled: true });
        return { action: "PREV_SETTLED_CUE", state: getPublicState() };
      }
      clearSeamLayer();
      seamHandoffPacket = null;
      goTo(prevItem.sceneIndex, true, prevItem.cueIndex, "backward-fade", true);
      return { action: "PREV_SETTLED_SCENE", state: getPublicState() };
    }
    // Mid-reveal PLAYING: cancel active reveal cleanly back to previous settled cue (or entry of Cue 0)
    if (!orch.narrativeComplete && (orch.phase === "PLAYING" || orch.phase === "ENTERING")) {
      const adapter = sceneAdapters.get(orch.sceneId);
      try { if (adapter && typeof adapter.cancel === "function") adapter.cancel(makeCueCtx(orch.generationId)); } catch (_) {}
      if (orch.cueIndex > 0) {
        activateCue(orch.cueIndex - 1, { settled: true });
        return { action: "PREV_SETTLED_CUE", state: getPublicState() };
      }
      activateCue(0, { settled: true });
      return { action: "RESTORE_CUE_ENTRY", state: getPublicState() };
    }
    // Settled HOLDING / COMPLETED: jump directly to SETTLED state of previous cue (no forced replay!)
    if (orch.cueIndex > 0) {
      activateCue(orch.cueIndex - 1, { settled: true });
      return { action: "PREV_SETTLED_CUE", state: getPublicState() };
    }
    // Cue 0 -> previous scene's final settled cue cleanly (asymmetric soft 260ms dissolve — Section 44)
    if (orch.sceneIndex > 0) {
      clearSeamLayer();
      seamHandoffPacket = null;
      goTo(orch.sceneIndex - 1, true, "settled", "backward-fade", true);
      return { action: "PREV_SETTLED_SCENE", state: getPublicState() };
    }
    return { action: "START_OF_DECK", state: getPublicState() };
  }

  // Backward-compatible programmatic stepNext / stepPrev (used by temporal_qa.py & existing harnesses)
  function stepNext() {
    cleanupActiveInteraction("canonical-exit", { reason: "stepNext" });
    if (revealAllSteps || reducedMotion) {
      if (orch.sceneIndex + 1 < scenes.length) goTo(orch.sceneIndex + 1, true, 0);
      return false;
    }
    if (orch.cueIndex < orch.cueCount - 1) {
      activateCue(orch.cueIndex + 1, { settled: false });
      return true;
    }
    if (orch.sceneIndex + 1 < scenes.length) {
      if (pendingExitCancel) {
        cancelPendingExit();
        goTo(orch.sceneIndex + 1, true, 0, "cut", false);
        return false;
      }
      triggerSceneExitHandover(orch.sceneIndex + 1);
      return false;
    }
    return false;
  }

  function stepPrev() {
    return smartPrev({ bypassDebounce: true }).action !== "START_OF_DECK";
  }

  // Instant Replay: Current Cue ONLY (Section 13)
  function replayCue() {
    const adapter = sceneAdapters.get(orch.sceneId);
    cleanupActiveInteraction("replayCue");
    cancelPendingExit();
    clearSeamLayer();
    seamHandoffPacket = null;
    cleanupMorph();
    clearAsyncTimers();
    try { if (adapter && typeof adapter.cancel === "function") adapter.cancel(makeCueCtx(orch.generationId)); } catch (_) {}
    if (adapter && typeof adapter.replayCue === "function") {
      const cues = getCueDefinitionsForScene(orch.sceneIndex);
      const cueDef = cues[orch.cueIndex] || cues[0];
      const genId = ++orch.generationId;
      orch.paused = false;
      orch.recovered = false;
      orch.narrativeComplete = false;
      orch.blockingActive = true;
      orch.pendingContent = true;
      orch.beatId = "entry";
      orch.phase = "PLAYING";
      orch.revealProgress = 0;
      orch.progressDeterminate = Boolean(cueDef && cueDef.requiredRevealMs > 0);
      document.body.classList.remove("cif-motion-paused");
      emitStateSync("cif:beatStateChanged");
      try {
        adapter.replayCue(makeCueCtx(genId, { isReplay: true }));
      } catch (err) {
        handleRevealFailure(genId, err && err.message);
        return;
      }
      const reqMs = (cueDef && typeof cueDef.requiredRevealMs === "number") ? cueDef.requiredRevealMs : 8000;
      const recoveryMs = Math.max(4500, reqMs + 5500);
      revealWatchdogTimer = setTimeout(() => {
        revealWatchdogTimer = null;
        if (genId === orch.generationId && !orch.narrativeComplete && !orch.paused) {
          handleRevealFailure(genId, "Completion signal missed on replay (recovery watchdog)");
        }
      }, recoveryMs);
    } else {
      activateCue(orch.cueIndex, { settled: false, isReplay: true });
    }
    window.dispatchEvent(new CustomEvent("cif:cueReplayed", { detail: getPublicState() }));
  }

  // Restart Current Scene from Cue 0 (Shift+R)
  function replayScene() {
    const adapter = sceneAdapters.get(orch.sceneId);
    cleanupActiveInteraction("replayScene");
    cancelPendingExit();
    cleanupMorph();
    clearAsyncTimers();
    try { if (adapter && typeof adapter.cancel === "function") adapter.cancel(makeCueCtx(orch.generationId)); } catch (_) {}
    const activeScene = getSceneEl(orch.sceneIndex);
    const animated = Array.from(activeScene.querySelectorAll("[data-animate]"));
    animated.forEach((el) => {
      el.style.transition = "none";
      el.style.opacity = "0";
      el.style.transform = "translateY(14px)";
    });
    activeScene.classList.remove("is-active");
    void activeScene.offsetWidth;
    animated.forEach((el) => {
      el.style.transition = "";
      el.style.opacity = "";
      el.style.transform = "";
    });
    activeScene.classList.add("is-active");
    activateCue(0, { settled: false, isReplay: true });
    window.dispatchEvent(new CustomEvent("cif:sceneReplayed", { detail: { sceneId: orch.sceneId, index: orch.sceneIndex } }));
  }

  function pauseMotion(force) {
    const nextPaused = typeof force === "boolean" ? force : !orch.paused;
    if (nextPaused === orch.paused) return;
    if (nextPaused && window.CIFInteract && typeof window.CIFInteract.cancelAllManipulations === "function") {
      window.CIFInteract.cancelAllManipulations("pause");
    }
    orch.paused = nextPaused;
    document.body.classList.toggle("cif-motion-paused", nextPaused);
    const activeScene = getSceneEl(orch.sceneIndex);
    if (typeof document.getAnimations === "function") {
      try {
        document.getAnimations().forEach((anim) => {
          const target = anim.effect && anim.effect.target;
          if (target && activeScene.contains(target)) {
            if (nextPaused) anim.pause();
            else anim.play();
          }
        });
      } catch (_) {}
    }
    manageSceneMedia(activeScene);
    const adapter = sceneAdapters.get(orch.sceneId);
    try {
      if (nextPaused) {
        if (adapter && typeof adapter.pause === "function") adapter.pause(makeCueCtx(orch.generationId));
        else if (adapter && typeof adapter.onPause === "function") adapter.onPause({ sceneId: orch.sceneId, paused: true });
      } else {
        if (adapter && typeof adapter.resume === "function") adapter.resume(makeCueCtx(orch.generationId));
        else if (adapter && typeof adapter.onResume === "function") adapter.onResume({ sceneId: orch.sceneId, paused: false });
      }
    } catch (_) {}

    if (nextPaused) {
      clearAsyncTimers();
      orch._phaseBeforePause = orch.phase;
      orch.phase = "PAUSED";
    } else {
      const cues = getCueDefinitionsForScene(orch.sceneIndex);
      const cueDef = cues[orch.cueIndex] || cues[0];
      orch.phase = orch._phaseBeforePause || (orch.narrativeComplete ? (orch.ambientActive ? "HOLDING" : "COMPLETED") : "PLAYING");
      if (!orch.narrativeComplete) {
        const genId = orch.generationId;
        const reqMs = (cueDef && typeof cueDef.requiredRevealMs === "number") ? cueDef.requiredRevealMs : 8000;
        const remMs = Math.max(2000, Math.round(reqMs * (1 - (orch.revealProgress || 0))) + 5500);
        if (adapter && typeof adapter.enterCue === "function") {
          revealWatchdogTimer = setTimeout(() => {
            revealWatchdogTimer = null;
            if (genId === orch.generationId && !orch.narrativeComplete && !orch.paused) {
              handleRevealFailure(genId, "Completion signal missed after resume (recovery watchdog)");
            }
          }, remMs);
        } else {
          legacyCompletionTimer = setTimeout(() => {
            legacyCompletionTimer = null;
            if (genId === orch.generationId && !orch.paused) {
              markNarrativeComplete(genId, { ambient: false, beatId: "settled" });
            }
          }, 420);
        }
      }
      scheduleCinematicAutoIfActive(orch.generationId);
    }
    emitStateSync("cif:beatStateChanged");
  }

  function resetDeck() {
    cleanupActiveInteraction("resetDeck", { clearLog: true });
    cancelPendingExit();
    cleanupMorph();
    clearAsyncTimers();
    startTime = Date.now();
    speakerStartTime = Date.now();
    completedCues.clear();
    CIFState.reset();
    scenes.forEach((scn) => {
      const sid = scn.getAttribute("data-scene-id") || "";
      const ad = sceneAdapters.get(sid);
      try {
        if (ad && ad.interaction && typeof ad.interaction.reset === "function") {
          ad.interaction.reset({ sceneId: sid, clearLog: true, reason: "resetDeck" });
        }
        if (ad && typeof ad.onReset === "function") ad.onReset({ sceneId: sid });
      } catch (_) {}
    });
    goTo(0, true, 0, "cut", false);
  }

  function seekBeat(cueIndex, timeSec, beatId) {
    const adapter = sceneAdapters.get(orch.sceneId);
    const cues = getCueDefinitionsForScene(orch.sceneIndex);
    const targetCue = Math.max(0, Math.min(cues.length - 1, cueIndex));
    const cueDef = cues[targetCue] || cues[0];
    cleanupActiveInteraction("seekBeat");
    clearAsyncTimers();
    cancelPendingExit();
    try {
      if (adapter && typeof adapter.cancel === "function") adapter.cancel(makeCueCtx(orch.generationId));
      if (adapter && typeof adapter.pause === "function") adapter.pause(makeCueCtx(orch.generationId));
    } catch (_) {}
    const genId = ++orch.generationId;
    orch.cueIndex = targetCue;
    orch.cueId = (cueDef && cueDef.cueId) || ("cue-" + targetCue);
    orch.cueTitle = (cueDef && cueDef.title) || orch.sceneTitle;
    orch.beatId = beatId || ("t=" + Number(timeSec || 0).toFixed(2) + "s");
    orch.cueElapsedSec = Number(timeSec || 0);
    orch.paused = true;
    orch.phase = "PAUSED";
    syncSteps(getSceneEl(orch.sceneIndex), targetCue);

    if (adapter && typeof adapter.seekBeat === "function") {
      try {
        adapter.seekBeat(makeCueCtx(genId, { timeSec: Number(timeSec || 0), beatId: orch.beatId }));
      } catch (err) {
        handleRevealFailure(genId, err && err.message);
        return false;
      }
      const reqSec = ((cueDef && cueDef.requiredRevealMs) || 0) / 1000;
      const ambient = Boolean(cueDef && cueDef.ambientPolicy && cueDef.ambientPolicy !== "none" && !reducedMotion);
      orch.revealProgress = reqSec > 0 ? Math.max(0, Math.min(1, orch.cueElapsedSec / reqSec)) : 1;
      orch.progressDeterminate = true;
      orch.narrativeComplete = reqSec <= 0 || orch.cueElapsedSec >= reqSec - 0.05;
      orch.blockingActive = !orch.narrativeComplete;
      orch.pendingContent = !orch.narrativeComplete;
      orch.ambientActive = ambient;
      orch._phaseBeforePause = orch.narrativeComplete ? (ambient ? "HOLDING" : "COMPLETED") : "PLAYING";
      syncUrlHash();
      emitStateSync("cif:beatStateChanged");
      scheduleConsoleMirrorRefresh(genId);
      return true;
    }
    // Honest fallback for legacy scenes without preciseSeek: key-state restore!
    activateCue(targetCue, { settled: Number(timeSec || 0) > 0 });
    return false;
  }

  function replayIncomingTransition() {
    if (orch.sceneIndex <= 0) { replayScene(); return; }
    const targetIdx = orch.sceneIndex;
    const prevIdx = targetIdx - 1;
    goTo(prevIdx, false, "settled", "cut", true);
    const expectedGen = orch.generationId;
    setTimeout(() => {
      if (orch.generationId === expectedGen && orch.sceneIndex === prevIdx) {
        triggerSceneExitHandover(targetIdx);
      }
    }, 120);
  }

  function replayOutgoingTransition() {
    if (orch.sceneIndex >= scenes.length - 1) return;
    const targetIdx = orch.sceneIndex + 1;
    activateCue(orch.cueCount - 1, { settled: true });
    const expectedGen = orch.generationId;
    setTimeout(() => {
      if (orch.generationId === expectedGen) {
        triggerSceneExitHandover(targetIdx);
      }
    }, 80);
  }

  function setMode(nextMode) {
    const valid = ["presenter", "review", "auto"].includes(nextMode) ? nextMode : "presenter";
    if (valid === orch.mode) return;
    if (autoAdvanceTimer !== null) { clearTimeout(autoAdvanceTimer); autoAdvanceTimer = null; }
    orch.mode = valid;
    document.body.setAttribute("data-cif-mode", valid);
    document.body.classList.remove("cif-review-fullscreen-inspect");

    if (valid === "review") {
      // Review workspace wraps stage cleanly, preserves exact current position without autoplay!
      if (window.innerWidth <= 980) document.body.classList.add("cif-review-rail-collapsed");
      commitChromeHidden();
      renderReviewList(true);
      updateScale();
    } else if (valid === "auto") {
      if (window.CIFInteract && typeof window.CIFInteract.cancelAllManipulations === "function") {
        window.CIFInteract.cancelAllManipulations("auto-mode");
      }
      updateScale();
      if (orch.narrativeComplete && !orch.paused) scheduleCinematicAutoIfActive(orch.generationId);
    } else {
      // Returning from Review -> Presenter keeps exact position, NO autoplay!
      setChromeMode("visible", true);
      updateScale();
    }
    syncAffordancePolicy();
    syncUrlHash();
    emitStateSync("cif:modeChanged");
  }

  // =========================================================================
  // UI SYNCHRONIZATION V2 (EVENT-DRIVEN — CALM HUMAN LANGUAGE & ZERO DEVTOOL CLUTTER!)
  // =========================================================================
  function getStatusLabel(st, compact) {
    if (st.phase === "ERROR") return t("statusError");
    if (st.recovered) return t("statusRecovered");
    if (st.phase === "PAUSED") return compact ? t("statusPausedShort") : t("statusPaused");
    if (st.phase === "EXITING") return t("statusExiting");
    if (st.phase === "PLAYING" || st.phase === "ENTERING" || st.phase === "SETTLING") {
      if (compact) return t("statusPlayingShort");
      return st.progressDeterminate && typeof st.revealProgress === "number"
        ? t("statusPlaying") + " · " + Math.round(st.revealProgress * 100) + "%"
        : t("statusPlaying") + "…";
    }
    if (st.phase === "HOLDING" || st.phase === "COMPLETED") return compact ? t("statusWaitingShort") : t("statusWaiting");
    return t("statusReady");
  }

  function getNaturalFullStatus(st) {
    if (st.recovered) return t("statusRecovered");
    if (st.phase === "PAUSED") return t("statusPaused");
    if (st.phase === "EXITING") return t("statusExiting");
    if (!st.narrativeComplete) return t("statusPlaying");
    return t("statusWaiting");
  }

  let lastProgressUiTs = 0;
  let lastProgressUiPct = -1;
  const ckBarEl = cockpit.querySelector('[data-ck="reveal-bar"]');
  const ckFillEl = cockpit.querySelector('[data-ck="reveal-fill"]');
  const ckPillEl = cockpit.querySelector('[data-ck="status-pill"]');
  const rvTlFillEl = reviewBottom.querySelector('[data-rv="tl-fill"]');
  const rvTlHeadEl = reviewBottom.querySelector('[data-rv="tl-head"]');
  const rvTlRailEl = reviewBottom.querySelector('[data-rv="tl-rail"]');
  const rvTlTcEl = reviewBottom.querySelector('[data-rv="tl-tc"]');

  function getLocalizedActionLabel(action, fallback) {
    if (action === "RECOVER") return t("actRecover");
    if (action === "RESUME") return t("actResume");
    if (action === "TRANSITIONING") return t("actSkipTrn");
    if (action === "START_REVEAL") return t("actStart");
    if (action === "FINISH_REVEAL") return t("actFinish");
    if (action === "NEXT_CUE") return t("actNextCue");
    if (action === "NEXT_SCENE") return t("actNextScene");
    if (action === "END_OF_DECK") return t("actEnd");
    return fallback || "—";
  }

  function formatTimelineTimecode(cur) {
    const isStatic = !cur || (cur.requiredRevealMs || 0) <= 0;
    if (isStatic) return t("staticLbl");
    const totalSec = Math.max(0.01, (cur.requiredRevealMs || 0) / 1000);
    const curSec = orch.narrativeComplete
      ? totalSec
      : (typeof orch.cueElapsedSec === "number" && orch.cueElapsedSec > 0
          ? Math.min(totalSec, orch.cueElapsedSec)
          : Math.max(0, Math.min(totalSec, (typeof orch.revealProgress === "number" ? orch.revealProgress : 0) * totalSec)));
    return curSec.toFixed(2) + "s / " + totalSec.toFixed(2) + "s";
  }

  function syncProgressOnly() {
    const now = performance.now();
    if (!isConsoleRole && (now - lastProgressBroadcastTs) >= 240) {
      lastProgressBroadcastTs = now;
      broadcastStateSnapshot(true);
    }
    if (orch.chromeState === "hidden" && orch.mode !== "review" && !isConsoleRole) return;
    const pct = typeof orch.revealProgress === "number" ? Math.round(orch.revealProgress * 100) : 0;
    if (pct === lastProgressUiPct || ((now - lastProgressUiTs) < 140 && pct > 0 && pct < 100)) return;
    lastProgressUiPct = pct;
    lastProgressUiTs = now;
    const fracStr = (Math.max(0, Math.min(100, pct)) / 100).toFixed(4);
    // GPU-composited scaleX progress bar (ZERO layout/paint thrash over live WebGL!)
    if (orch.mode !== "review") {
      if (ckBarEl) ckBarEl.setAttribute("data-phase", orch.phase);
      if (ckFillEl && orch.progressDeterminate) ckFillEl.style.transform = "scaleX(" + fracStr + ")";
      if (ckPillEl && orch.phase === "PLAYING") ckPillEl.textContent = getStatusLabel(orch, window.innerWidth <= 1180);
    } else {
      if (rvTlRailEl) rvTlRailEl.setAttribute("data-phase", orch.phase);
      if (rvTlFillEl && orch.progressDeterminate) rvTlFillEl.style.transform = "scaleX(" + fracStr + ")";
      if (rvTlHeadEl && orch.progressDeterminate) rvTlHeadEl.style.left = pct + "%";
      if (rvTlTcEl) {
        const cues = getCueDefinitionsForScene(orch.sceneIndex);
        rvTlTcEl.textContent = "· " + formatTimelineTimecode(cues[orch.cueIndex] || cues[0]);
      }
    }
  }

  function setStaticI18nLabels() {
    const q = (root, sel) => root.querySelector(sel);
    // Cockpit static labels
    const ckNotes = q(cockpit, '[data-i18n="notes"]');
    if (ckNotes) ckNotes.textContent = t("notes");
    const ckCon = q(cockpit, '[data-i18n="consoleShort"]');
    if (ckCon) ckCon.textContent = t("consoleShort");
    const ckRev = q(cockpit, '[data-i18n="reviewShort"]');
    if (ckRev) ckRev.textContent = t("reviewShort");
    const ckOv = q(cockpit, '[data-i18n="overviewShort"]');
    if (ckOv) ckOv.textContent = scenes.length + " " + t("overviewShort");
    if (audienceWake && !audienceWake.hidden) audienceWake.textContent = t("wakeChrome");
    // Resume banner
    if (q(resumeBanner, '[data-resume="go"]')) q(resumeBanner, '[data-resume="go"]').textContent = t("resumeGo");
    if (q(resumeBanner, '[data-resume="fresh"]')) q(resumeBanner, '[data-resume="fresh"]').textContent = t("resumeFresh");
    // Review Bar
    if (q(reviewBar, 'button[data-mode="presenter"]')) q(reviewBar, 'button[data-mode="presenter"]').textContent = t("presenter");
    if (q(reviewBar, 'button[data-mode="review"]')) q(reviewBar, 'button[data-mode="review"]').textContent = t("review");
    if (q(reviewBar, 'button[data-mode="auto"]')) q(reviewBar, 'button[data-mode="auto"]').textContent = t("auto");
    if (q(reviewBar, '[data-rv="toggle-inspector"]')) q(reviewBar, '[data-rv="toggle-inspector"]').textContent = t("inspector");
    if (q(reviewBar, '[data-rv="toggle-lang"]')) q(reviewBar, '[data-rv="toggle-lang"]').textContent = uiLang.toUpperCase();
    // Review Rail
    const cuesLen = getCueDefinitionsForScene(orch.sceneIndex).length;
    if (q(reviewRail, '[data-rv-tab="scenes"]')) q(reviewRail, '[data-rv-tab="scenes"]').textContent = t("scenes") + " (" + scenes.length + ")";
    if (q(reviewRail, '[data-rv-tab="cues"]')) q(reviewRail, '[data-rv-tab="cues"]').textContent = t("cues") + " (" + cuesLen + ")";
    if (q(reviewRail, '[data-rv="search"]')) q(reviewRail, '[data-rv="search"]').placeholder = t("searchPlaceholder");
    // Review Bottom
    if (q(reviewBottom, '[data-rv="replay-cue"]')) q(reviewBottom, '[data-rv="replay-cue"]').innerHTML = ICONS.replay + "<span>" + escapeHtml(t("replayCue")) + "</span>";
    if (q(reviewBottom, '[data-rv="restart-scene"]')) q(reviewBottom, '[data-rv="restart-scene"]').innerHTML = ICONS.replay + "<span>" + escapeHtml(t("restartScene")) + "</span>";
    if (q(reviewBottom, '[data-rv="copy-ref"]')) q(reviewBottom, '[data-rv="copy-ref"]').textContent = t("copyLoc");
    if (q(reviewBottom, '[data-rv="copy-link"]')) q(reviewBottom, '[data-rv="copy-link"]').textContent = t("copyLink");
    if (q(reviewBottom, '[data-rv="capture-frame"]')) q(reviewBottom, '[data-rv="capture-frame"]').textContent = t("capture");
    // Overview
    if (q(overview, '[data-ov-hint]')) q(overview, '[data-ov-hint]').textContent = t("overviewHint");
    if (q(overview, '[data-close-overview]')) q(overview, '[data-close-overview]').textContent = t("overviewClose");
    // Console
    if (isConsoleRole) {
      if (q(consoleRoot, '[data-con="brand"]')) q(consoleRoot, '[data-con="brand"]').textContent = t("consoleBrand");
      if (q(consoleRoot, '[data-con="lbl-stage"]')) q(consoleRoot, '[data-con="lbl-stage"]').textContent = t("audienceViewing");
      if (q(consoleRoot, '[data-con="lbl-upnext"]')) q(consoleRoot, '[data-con="lbl-upnext"]').textContent = t("upNext");
      if (q(consoleRoot, '[data-con="lbl-script"]')) q(consoleRoot, '[data-con="lbl-script"]').textContent = t("currentScript");
      if (q(consoleRoot, '[data-con="lbl-reach"]')) q(consoleRoot, '[data-con="lbl-reach"]').textContent = t("whenReach");
      if (q(consoleRoot, '[data-con="smart-prev"]')) q(consoleRoot, '[data-con="smart-prev"]').innerHTML = ICONS.prev + "<span>" + escapeHtml(t("prevCue")) + "</span>";
      if (q(consoleRoot, '[data-con="replay-cue"]')) q(consoleRoot, '[data-con="replay-cue"]').innerHTML = ICONS.replay + "<span>" + escapeHtml(t("replayCue")) + "</span>";
      if (q(consoleRoot, '[data-con="pause"]')) q(consoleRoot, '[data-con="pause"]').innerHTML = ICONS.pause + "<span>" + escapeHtml(t("pause")) + "</span>";
      if (q(consoleRoot, '[data-con="resizer"]')) q(consoleRoot, '[data-con="resizer"]').title = t("resizeHint");
    }
  }

  function syncUi() {
    const st = getPublicState();
    setStaticI18nLabels();
    const isNarrow = window.innerWidth <= 1180;
    const statusText = getStatusLabel(st, isNarrow);
    const fullStatusText = getStatusLabel(st, false);

    // 1. Single-Screen Floating Presenter Capsule
    const ckDot = cockpit.querySelector('[data-ck="status-dot"]');
    const ckPill = cockpit.querySelector('[data-ck="status-pill"]');
    const ckSub = cockpit.querySelector('[data-ck="sub-line"]');
    const ckBar = cockpit.querySelector('[data-ck="reveal-bar"]');
    const ckFill = cockpit.querySelector('[data-ck="reveal-fill"]');
    const ckNextBtn = cockpit.querySelector('[data-act="next"]');
    const ckNextAct = cockpit.querySelector('[data-ck="next-action"]');
    const ckNextTgt = cockpit.querySelector('[data-ck="next-target"]');
    const ckPause = cockpit.querySelector('[data-act="pause"]');

    if (ckDot) { ckDot.setAttribute("data-phase", st.phase); ckDot.setAttribute("data-recovered", String(st.recovered)); }
    if (ckPill) {
      ckPill.textContent = statusText;
      ckPill.setAttribute("data-phase", st.phase);
      ckPill.setAttribute("data-recovered", String(st.recovered));
    }
    if (ckSub) {
      const iSt = st.interaction;
      const expSuffix = interactiveEnabled && iSt && iSt.supported && (iSt.dirty || iSt.executing)
        ? " · Interactive (→ advances)"
        : "";
      ckSub.textContent = st.hasBeatHierarchy
        ? ("BEAT " + String(st.globalBeatIndex).padStart(2, "0") + "/" + st.totalBeats + " · " + (st.cueTitle || cleanSceneDisplayTitle(st.sceneIndex)) + expSuffix)
        : (t("sceneWord") + " " + (st.sceneIndex + 1) + " · " + t("cueWord") + " " + (st.cueIndex + 1) + "/" + st.cueCount + " · " + (st.cueTitle || cleanSceneDisplayTitle(st.sceneIndex)) + expSuffix);
    }
    if (ckBar) ckBar.setAttribute("data-phase", st.phase);
    if (ckFill) {
      const f = st.progressDeterminate && typeof st.revealProgress === "number" ? Math.max(0, Math.min(1, st.revealProgress)) : (st.narrativeComplete ? 1 : 0);
      ckFill.style.transform = "scaleX(" + f.toFixed(4) + ")";
    }
    if (ckNextBtn) ckNextBtn.setAttribute("data-action", st.nextAction);
    if (ckNextAct) ckNextAct.textContent = st.nextActionLabel;
    if (ckNextTgt) ckNextTgt.textContent = st.nextTargetTitle;
    if (ckPause) {
      ckPause.innerHTML = st.paused ? ICONS.play : ICONS.pause;
      ckPause.setAttribute("aria-pressed", String(st.paused));
    }

    // 2. Director Review Workspace V2 (ONLY update DOM when in Review mode!)
    if (orch.mode === "review") {
      reviewBar.querySelectorAll(".cif-mode-switch button").forEach((b) => {
        b.classList.toggle("is-active", b.getAttribute("data-mode") === orch.mode);
      });
      const rvScene = reviewBar.querySelector('[data-rv="crumb-scene"]');
      const rvCue = reviewBar.querySelector('[data-rv="crumb-cue"]');
      const rvDot = reviewBar.querySelector('[data-rv="status-dot"]');
      const rvPill = reviewBar.querySelector('[data-rv="status-pill"]');
      const rvInspBtn = reviewBar.querySelector('[data-rv="toggle-inspector"]');
      if (rvScene) rvScene.textContent = t("sceneWord") + " " + String(st.sceneIndex + 1).padStart(2, "0") + " · " + cleanSceneDisplayTitle(st.sceneIndex);
      if (rvCue) rvCue.textContent = st.cueTitle || (t("cueWord") + " " + (st.cueIndex + 1));
      if (rvDot) { rvDot.setAttribute("data-phase", st.phase); rvDot.setAttribute("data-recovered", String(st.recovered)); }
      if (rvPill) {
        rvPill.textContent = fullStatusText;
        rvPill.setAttribute("data-phase", st.phase);
        rvPill.setAttribute("data-recovered", String(st.recovered));
      }
      if (rvInspBtn) rvInspBtn.setAttribute("aria-pressed", String(inspectorOpen));

      const rvNextBtn = reviewBottom.querySelector('[data-rv="next-cue"]');
      const rvNextAct = reviewBottom.querySelector('[data-rv="next-action"]');
      const rvPause = reviewBottom.querySelector('[data-rv="pause"]');
      if (rvNextBtn) rvNextBtn.setAttribute("data-action", st.nextAction);
      if (rvNextAct) rvNextAct.textContent = st.nextActionLabel;
      if (rvPause) rvPause.innerHTML = st.paused ? ICONS.play : ICONS.pause;

      renderReviewList(st.sceneIndex !== lastReviewSceneIdx);
      renderSemanticTimeline();
      if (inspectorOpen) renderInspector(st);
    }

    if (notesOpen) updateNotes();
  }

  // Scalable Scene & Cue Navigator V2 (Cached Thumbnails + Full Readable Titles + Honest Cue Dots)
  function renderReviewList(forceRebuild) {
    const listEl = reviewRail.querySelector('[data-rv="list"]');
    if (!listEl) return;
    lastReviewSceneIdx = orch.sceneIndex;
    const q = reviewSearchQuery.trim().toLowerCase();

    if (reviewTab === "cues") {
      const cues = getCueDefinitionsForScene(orch.sceneIndex);
      const filtered = cues.map((c, i) => ({ c, i })).filter(({ c, i }) => !q || (c.title + " " + c.cueId + " " + (i + 1)).toLowerCase().includes(q));
      listEl.innerHTML = filtered.map(({ c, i }) => {
        const active = i === orch.cueIndex;
        const done = completedCues.has(orch.sceneId + "::" + c.cueId);
        const dotCls = active ? " is-cur" : (done ? " is-done" : "");
        const durTag = c.requiredRevealMs > 0 ? (c.requiredRevealMs / 1000).toFixed(1) + "s" : t("staticLbl");
        return '<button type="button" class="cif-rv-cue-item' + (active ? " is-active" : "") + '" data-jump-cue="' + i + '" title="' + escapeHtml(c.title + " (" + c.cueId + ")") + '">' +
          '<span style="display:flex;align-items:center;gap:9px;min-width:0;">' +
          '<span class="cif-cue-dot' + dotCls + '"></span>' +
          '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + String(i + 1).padStart(2, "0") + ' · ' + escapeHtml(c.title) + '</span></span>' +
          '<span class="cif-cue-dur">' + durTag + '</span>' +
          '</button>';
      }).join("");
    } else {
      const matches = [];
      for (let i = 0; i < scenes.length; i++) {
        const sid = getSceneIdByIndex(i);
        const ttl = cleanSceneDisplayTitle(i);
        if (!q || (sid + " " + ttl + " " + (i + 1)).toLowerCase().includes(q)) {
          matches.push({ i, sid, ttl, cuesCount: getCueDefinitionsForScene(i).length });
        }
      }
      const totalMatches = matches.length;
      const winSize = Math.min(totalMatches, reviewSceneSliceLimit);
      let start = 0;
      if (totalMatches > winSize) {
        const curPos = matches.findIndex((x) => x.i === orch.sceneIndex);
        start = Math.max(0, Math.min(totalMatches - winSize, (curPos >= 0 ? curPos : 0) - 18));
      }
      const slice = matches.slice(start, start + winSize);
      const inlineCues = !q && scenes.length <= 40 ? getCueDefinitionsForScene(orch.sceneIndex) : [];

      const rowsHtml = slice.map((item) => {
        const active = item.i === orch.sceneIndex;
        const num = String(item.i + 1).padStart(2, "0");
        const subText = item.cuesCount + " " + t("cuesCount") + (active ? " · " + t("viewingTag") : "");
        let block = '<button type="button" class="cif-rv-scn-item' + (active ? " is-active" : "") + '" data-jump-scene="' + item.i + '" title="' + escapeHtml(num + " · " + item.ttl + " [" + item.sid + "]") + '">' +
          renderThumbHtml(item.i, item.ttl) +
          '<span class="cif-rv-num-compact">' + num + '</span>' +
          '<span style="min-width:0;display:flex;flex-direction:column;">' +
          '<span class="cif-rv-scn-title">' + num + ' · ' + escapeHtml(item.ttl) + '</span>' +
          '<span class="cif-rv-scn-sub">' + escapeHtml(subText) + '</span>' +
          '</span></button>';
        if (active && inlineCues.length > 1) {
          block += '<div class="cif-rv-section-hdr"><span>' + t("cuesInScene") + ' ' + num + '</span><span>' + (orch.cueIndex + 1) + ' / ' + inlineCues.length + '</span></div>' +
            inlineCues.map((c, ci) => {
              const isC = ci === orch.cueIndex;
              const isD = completedCues.has(orch.sceneId + "::" + c.cueId);
              const dCls = isC ? " is-cur" : (isD ? " is-done" : "");
              const dTag = c.requiredRevealMs > 0 ? (c.requiredRevealMs / 1000).toFixed(1) + "s" : t("staticLbl");
              return '<button type="button" class="cif-rv-cue-item' + (isC ? " is-active" : "") + '" data-jump-cue="' + ci + '" title="' + escapeHtml(c.title) + '">' +
                '<span style="display:flex;align-items:center;gap:8px;min-width:0;">' +
                '<span class="cif-cue-dot' + dCls + '"></span>' +
                '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + String(ci + 1).padStart(2, "0") + ' · ' + escapeHtml(c.title) + '</span></span>' +
                '<span class="cif-cue-dur">' + dTag + '</span></button>';
            }).join("");
        }
        return block;
      }).join("");

      const moreBtn = totalMatches > slice.length
        ? '<button type="button" class="cif-ui-btn is-subtle" style="width:100%;margin-top:6px;font-size:12px;" data-rv="load-more">' + t("showMore") + ' (' + slice.length + '/' + totalMatches + ')</button>'
        : "";
      listEl.innerHTML = rowsHtml + moreBtn;
      if (forceRebuild) {
        const actEl = listEl.querySelector(".cif-rv-scn-item.is-active");
        if (actEl && typeof actEl.scrollIntoView === "function") {
          try { actEl.scrollIntoView({ block: "nearest" }); } catch (_) {}
        }
      }
    }
  }

  // TRUE Proportional Semantic Timeline + Decoupled Smart Hold Tail (Sections 16 & 17)
  function renderSemanticTimeline() {
    const beatsEl = reviewBottom.querySelector('[data-rv="beats"]');
    const ticksEl = reviewBottom.querySelector('[data-rv="tl-ticks"]');
    const hitEl = reviewBottom.querySelector('[data-rv="tl-hit"]');
    const railEl = reviewBottom.querySelector('[data-rv="tl-rail"]');
    const fillEl = reviewBottom.querySelector('[data-rv="tl-fill"]');
    const headEl = reviewBottom.querySelector('[data-rv="tl-head"]');
    const holdBox = reviewBottom.querySelector('[data-rv="tl-hold"]');
    const holdTop = reviewBottom.querySelector('[data-rv="tl-hold-top"]');
    const tcEl = reviewBottom.querySelector('[data-rv="tl-tc"]');
    const holdSub = reviewBottom.querySelector('[data-rv="tl-hold-sub"]');
    if (!beatsEl || !railEl) return;

    const cues = getCueDefinitionsForScene(orch.sceneIndex);
    const cur = cues[orch.cueIndex] || cues[0];
    const totalSec = Math.max(0.001, ((cur && cur.requiredRevealMs) || 0) / 1000);
    const isStatic = !cur || (cur.requiredRevealMs || 0) <= 0;
    const rawBeats = (cur && Array.isArray(cur.beats) && cur.beats.length > 0)
      ? cur.beats
      : (isStatic
          ? [{ beatId: "settled", label: (cur && cur.title) || t("staticLbl"), timeSec: 0 }]
          : [{ beatId: "entry", label: t("jumpEntry"), timeSec: 0 }, { beatId: "settled", label: t("jumpSettled"), timeSec: totalSec }]);

    const isSingleStatic = isStatic || rawBeats.length === 1;
    if (hitEl) hitEl.setAttribute("data-static", String(isSingleStatic));

    const maxBeatT = Math.max(totalSec, ...rawBeats.map((b) => Number(b.timeSec || 0)));
    const denom = maxBeatT > 0.01 ? maxBeatT : 1;

    let lastLabelPct = -20;
    const pinsHtml = [];
    const ticksHtml = [];
    if (isSingleStatic) {
      const b0 = rawBeats[0] || { beatId: "settled", label: (cur && cur.title) || t("staticLbl"), timeSec: 0 };
      const cleanLbl = String(b0.label || "")
        .replace(/^\d{1,2}\.\d{2}\s*[·\-–:]\s*/, "")
        .replace(/\s*\(0%\s*GPU[^)]*\)/gi, "")
        .trim() || t("staticLbl");
      pinsHtml.push(
        '<button type="button" class="cif-tl-pin is-first is-active" style="left:0%;" data-seek-t="0" data-seek-beat="' + escapeHtml(b0.beatId || "settled") + '" title="' + escapeHtml(cleanLbl) + '">' +
        '<span class="lbl">' + escapeHtml(cleanLbl) + '</span>' +
        '<span class="tm">' + escapeHtml(t("staticLbl")) + '</span></button>'
      );
    } else {
      // Calibrated minor time ruler ticks (quiet 1s or 0.5s intervals along rail)
      const stepSec = denom <= 2.5 ? 0.5 : (denom <= 10 ? 1 : 2);
      for (let tTick = stepSec; tTick < denom - 0.15; tTick += stepSec) {
        const mpct = (tTick / denom) * 100;
        if (mpct > 2 && mpct < 98) {
          ticksHtml.push('<span class="cif-tl-tick-minor" style="left:' + mpct.toFixed(1) + '%;"></span>');
        }
      }
      const minGapPct = window.innerWidth <= 1180 ? 20 : 15;
      rawBeats.forEach((b, idx) => {
        const pct = Math.max(0, Math.min(100, (Number(b.timeSec || 0) / denom) * 100));
        const isFirst = idx === 0 || pct <= 2;
        const isLast = idx === rawBeats.length - 1 || pct >= 98;
        const isAct = b.beatId === orch.beatId || (b.beatId === "settled" && orch.narrativeComplete);
        const tStr = typeof b.timeSec === "number" ? b.timeSec.toFixed(2) + "s" : "";
        if (!isFirst && !isLast) {
          ticksHtml.push('<span class="cif-tl-tick" style="left:' + pct.toFixed(1) + '%;"></span>');
        }
        // Prevent label overlap on short/crowded timelines while keeping first & last always visible
        const showLabel = isFirst || isLast || (pct - lastLabelPct >= minGapPct && (100 - pct) >= minGapPct);
        if (showLabel) lastLabelPct = pct;
        const cleanLbl = String(b.label || "")
          .replace(/^\d{1,2}\.\d{2}\s*[·\-–:]\s*/, "")
          .replace(/\s*\(0%\s*GPU[^)]*\)/gi, "")
          .trim() || String(b.label || "");
        const cls = "cif-tl-pin" + (isFirst ? " is-first" : "") + (isLast ? " is-last" : "") + (isAct ? " is-active" : "");
        pinsHtml.push(
          '<button type="button" class="' + cls + '" style="left:' + pct.toFixed(2) + '%;" data-seek-t="' + (b.timeSec || 0) + '" data-seek-beat="' + escapeHtml(b.beatId) + '" title="' + escapeHtml(cleanLbl + " (" + tStr + ")") + '">' +
          '<span class="lbl">' + (showLabel ? escapeHtml(cleanLbl) : "•") + '</span>' +
          '<span class="tm">' + (showLabel ? tStr : "") + '</span></button>'
        );
      });
    }
    beatsEl.innerHTML = pinsHtml.join("");
    if (ticksEl) ticksEl.innerHTML = ticksHtml.join("");

    const progPct = (isSingleStatic || orch.narrativeComplete) ? 100 : (orch.progressDeterminate && typeof orch.revealProgress === "number" ? Math.round(orch.revealProgress * 100) : 0);
    railEl.setAttribute("data-phase", isSingleStatic ? "COMPLETED" : orch.phase);
    if (fillEl) fillEl.style.transform = "scaleX(" + (Math.max(0, Math.min(100, progPct)) / 100).toFixed(4) + ")";
    if (headEl) headEl.style.left = progPct + "%";

    // Quiet Inline Hold & Live Timecode Status (Truthful PAUSED vs PLAYING vs HOLD — NO contradictions!)
    if (holdBox) {
      const isPaused = orch.phase === "PAUSED" || Boolean(orch.paused);
      holdBox.setAttribute("data-complete", String(Boolean((orch.narrativeComplete || isSingleStatic) && !isPaused)));
      const hasAmbient = Boolean(cur && cur.ambientPolicy && cur.ambientPolicy !== "none");
      if (holdTop) {
        const topLabel = isPaused
          ? t("statusPaused")
          : ((orch.narrativeComplete || isSingleStatic) ? t("holdTitle") : t("statusPlaying"));
        holdTop.innerHTML = '<span class="cif-ui-dot" data-phase="' + escapeHtml(isPaused ? "PAUSED" : orch.phase) + '"></span><span>' + escapeHtml(topLabel) + '</span>';
      }
      if (tcEl) {
        tcEl.textContent = "· " + formatTimelineTimecode(cur);
      }
      if (holdSub) {
        holdSub.textContent = isPaused
          ? t("holdPausedSub")
          : (isSingleStatic
              ? (hasAmbient ? t("holdAmbient") : t("holdStill"))
              : (!orch.narrativeComplete
                  ? t("holdWaitPlay")
                  : (!orch.capabilities.preciseSeek ? t("legacyTimelineHint") : (hasAmbient ? t("holdAmbient") : t("holdStill")))));
      }
    }
  }

  // Optional Collapsible Right Contextual Inspector (Technical IDs live HERE, never cluttering primary UI!)
  function renderInspector(st) {
    const loc = getReviewLocation();
    const prevName = st.sceneIndex > 0 ? cleanSceneDisplayTitle(st.sceneIndex - 1) : "—";
    const nextName = st.sceneIndex < scenes.length - 1 ? cleanSceneDisplayTitle(st.sceneIndex + 1) : "—";
    const kindLbl = st.capabilities.kind === "NATIVE_SMART_CUE" ? t("capNative") : (st.capabilities.kind === "STATIC_SCENE" ? t("capStatic") : t("capLegacy"));
    const seekLbl = st.capabilities.preciseSeek ? t("capSeek") : t("capKeyState");

    inspector.innerHTML = [
      '<div class="cif-insp-sec">',
      '  <div class="cif-insp-h">' + escapeHtml(t("inspLocation")) + '</div>',
      '  <div class="cif-insp-kv"><span class="k">' + escapeHtml(t("inspScene")) + '</span><span class="v">' + escapeHtml(loc.scene) + '</span></div>',
      '  <div class="cif-insp-kv"><span class="k">' + escapeHtml(t("inspCue")) + '</span><span class="v">' + escapeHtml(loc.cue) + '</span></div>',
      '  <div class="cif-insp-kv"><span class="k">' + escapeHtml(t("inspBeat")) + '</span><span class="v">' + escapeHtml(loc.beat) + '</span></div>',
      '  <div class="cif-insp-kv"><span class="k">' + escapeHtml(t("inspPhase")) + '</span><span class="v">' + escapeHtml(st.phase) + '</span></div>',
      '  <div class="cif-insp-kv"><span class="k">' + escapeHtml(t("inspTime")) + '</span><span class="v">' + loc.timestampSec.toFixed(2) + 's</span></div>',
      '  <div class="cif-insp-kv"><span class="k">' + escapeHtml(t("inspViewport")) + '</span><span class="v">' + escapeHtml(loc.viewport) + '</span></div>',
      '  <div class="cif-insp-actions">',
      '    <button type="button" class="cif-ui-btn" data-insp="copy-ref">' + escapeHtml(t("copyLoc")) + '</button>',
      '    <button type="button" class="cif-ui-btn" data-insp="copy-link">' + escapeHtml(t("copyLink")) + '</button>',
      '  </div>',
      '</div>',
      '<div class="cif-insp-sec">',
      '  <div class="cif-insp-h">' + escapeHtml(t("inspTransition")) + '</div>',
      '  <div style="font-size:12px;color:var(--cif-ui-ink-2);line-height:1.45;">' + escapeHtml(prevName) + ' → <strong style="color:var(--cif-ui-ink-1);font-weight:500;">' + escapeHtml(cleanSceneDisplayTitle(st.sceneIndex)) + '</strong> → ' + escapeHtml(nextName) + '</div>',
      '  <div class="cif-insp-actions">',
      '    <button type="button" class="cif-ui-btn" data-insp="replay-in">' + ICONS.swap + '<span>' + escapeHtml(t("replayIn")) + '</span></button>',
      '    <button type="button" class="cif-ui-btn" data-insp="replay-out">' + ICONS.swap + '<span>' + escapeHtml(t("replayOut")) + '</span></button>',
      '  </div>',
      '</div>',
      '<div class="cif-insp-sec">',
      '  <div class="cif-insp-h">' + escapeHtml(t("inspRuntime")) + '</div>',
      '  <div class="cif-insp-kv"><span class="k">' + escapeHtml(t("inspContract")) + '</span><span class="v">' + escapeHtml(kindLbl) + '</span></div>',
      '  <div class="cif-insp-kv"><span class="k">' + escapeHtml(t("inspTimeline")) + '</span><span class="v">' + escapeHtml(seekLbl) + '</span></div>',
      '  <div class="cif-insp-kv"><span class="k">' + escapeHtml(t("inspAmbient")) + '</span><span class="v">' + escapeHtml(st.ambientActive ? t("ambientOn") : t("ambientOff")) + '</span></div>',
      '  <div class="cif-insp-kv"><span class="k">' + escapeHtml(t("inspBuild")) + '</span><span class="v">' + escapeHtml(loc.buildRevision) + '</span></div>',
      '  <div class="cif-insp-actions">',
      '    <button type="button" class="cif-ui-btn" data-insp="static-mode">' + ICONS.staticOff + '<span>' + escapeHtml(t("staticMode")) + '</span></button>',
      '  </div>',
      '</div>',
      (st.interaction && (st.interaction.supported || st.interaction.policy === "NON_INTERACTIVE_INTENTIONAL") ? [
        '<div class="cif-insp-sec">',
        '  <div class="cif-insp-h">Interaction Intelligence</div>',
        '  <div class="cif-insp-kv"><span class="k">Class</span><span class="v">' + escapeHtml(st.interaction.level + " · " + (st.interaction.maturity || "R2")) + '</span></div>',
        '  <div class="cif-insp-kv"><span class="k">Policy</span><span class="v">' + escapeHtml(st.interaction.policy) + '</span></div>',
        '  <div class="cif-insp-kv"><span class="k">State</span><span class="v">' + escapeHtml(st.interaction.state) + (st.interaction.dirty ? " *" : "") + '</span></div>',
        '  <div class="cif-insp-kv"><span class="k">Actions</span><span class="v">' + String((st.interaction.actionLog || []).length) + '</span></div>',
        (st.interaction.lastFeedback && st.interaction.lastFeedback.presenterHint
          ? '  <div style="font-size:12px;color:var(--cif-ui-ink-2);line-height:1.4;">' + escapeHtml(st.interaction.lastFeedback.presenterHint) + '</div>'
          : ''),
        (st.interaction.supported
          ? '  <div class="cif-insp-actions"><button type="button" class="cif-ui-btn" data-insp="reset-interaction">Reset State</button></div>'
          : ''),
        '</div>'
      ].join("") : (!interactiveEnabled ? [
        '<div class="cif-insp-sec">',
        '  <div class="cif-insp-h">Interaction Intelligence</div>',
        '  <div class="cif-insp-kv"><span class="k">Policy</span><span class="v">DISABLED (Cinematic Fallback)</span></div>',
        '</div>'
      ].join("") : ''))
    ].join("");
  }

  function getNotesSnapshot() {
    const meta = getSceneMeta(orch.sceneIndex);
    const cues = getCueDefinitionsForScene(orch.sceneIndex);
    const curCue = cues[orch.cueIndex] || {};
    const beatPos = hasBeatHierarchy ? findBeatPosition(orch.sceneIndex, orch.cueIndex, scriptPath) : null;
    const nxtItem = beatPos ? beatPos.next : null;
    const nxtCue = hasBeatHierarchy ? (nxtItem ? nxtItem.cueDef : null) : (cues[orch.cueIndex + 1] || null);
    const isB = (scriptPath === "B");
    const curNar = (isB && curCue.narrationB) ? curCue.narrationB : (curCue.narration || meta.main_message || "");
    const nxtTrig = nxtCue
      ? ((isB && nxtCue.triggerPhraseB) ? nxtCue.triggerPhraseB : (nxtCue.triggerPhrase || curCue.nextTriggerPhrase || ""))
      : (hasBeatHierarchy ? "" : (curCue.triggerPhrase || ""));
    const nxtVis = nxtCue
      ? ((isB && nxtCue.visualEventB) ? nxtCue.visualEventB : (nxtCue.visualEvent || curCue.nextVisualEvent || nxtCue.title || nxtCue.label || ""))
      : "";
    return {
      sceneTitle: cleanSceneDisplayTitle(orch.sceneIndex),
      sceneId: orch.sceneId,
      chapter: curCue.chapterHeader || meta.chapter || "",
      hasBeatHierarchy: hasBeatHierarchy,
      scriptPath: scriptPath,
      globalBeatIndex: beatPos ? beatPos.globalBeatIndex : (orch.cueIndex + 1),
      totalBeats: beatPos ? beatPos.totalBeats : orch.cueCount,
      narration: curNar,
      triggerPhrase: hasBeatHierarchy ? nxtTrig : (curCue.triggerPhrase || ""),
      nextTriggerPhrase: nxtTrig,
      nextVisualEvent: nxtVis,
      nextCueTitle: nxtCue ? (nxtCue.title || nxtCue.label || "") : (orch.sceneIndex + 1 < scenes.length && !hasBeatHierarchy ? cleanSceneDisplayTitle(orch.sceneIndex + 1) : t("actEnd")),
      fullNotes: meta.speaker_notes || getSceneEl(orch.sceneIndex).getAttribute("data-notes") || "",
      sources: Array.isArray(meta.sources) ? meta.sources : []
    };
  }

  function updateNotes() {
    const ns = getNotesSnapshot();
    if (hasBeatHierarchy) {
      notesDrawer.querySelector("[data-notes-title]").textContent =
        (ns.chapter || cleanSceneDisplayTitle(orch.sceneIndex)) + " · BEAT " + String(ns.globalBeatIndex).padStart(2, "0") + " / " + ns.totalBeats;
      notesDrawer.querySelectorAll("button[data-script-mode]").forEach((b) => {
        b.classList.toggle("is-primary", b.getAttribute("data-script-mode") === scriptPath);
        b.classList.toggle("is-subtle", b.getAttribute("data-script-mode") !== scriptPath);
      });
    } else {
      notesDrawer.querySelector("[data-notes-title]").textContent =
        t("notes") + " · " + t("sceneWord") + " " + (orch.sceneIndex + 1) + "/" + scenes.length + " · " + t("cueWord") + " " + (orch.cueIndex + 1) + "/" + orch.cueCount;
    }
    const syncBox = notesDrawer.querySelector("[data-notes-sync]");
    const hasStructured = Boolean(ns.narration || ns.triggerPhrase || ns.nextVisualEvent);
    if (syncBox) {
      if (hasStructured && hasBeatHierarchy) {
        syncBox.style.display = "flex";
        syncBox.innerHTML =
          '<div class="cif-notes-now"><div style="font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:var(--cif-ui-ink-3);margin-bottom:4px;">CURRENT</div>“' + escapeHtml(ns.narration) + '”</div>' +
          (ns.nextTriggerPhrase
            ? '<div class="cif-notes-trig">' +
              '<div style="font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:var(--cif-ui-ink-3);margin-bottom:4px;">NEXT</div>' +
              '<div style="color:var(--cif-ui-ink-1);font-weight:600;">“' + escapeHtml(ns.nextTriggerPhrase) + '”</div>' +
              '<div style="font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:var(--cif-ui-ink-3);margin-top:8px;">NEXT VISUAL</div>' +
              '<div style="font-size:13px;color:var(--cif-ui-ink-2);margin-top:2px;">' + escapeHtml(ns.nextVisualEvent || ns.nextCueTitle) + '</div>' +
              '</div>'
            : '<div class="cif-notes-trig"><div style="font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:var(--cif-ui-ink-3);margin-bottom:4px;">FINAL HOLD</div><div style="color:var(--cif-ui-ink-2);">Speak closing lesson & “Thank you for listening.” — No click needed.</div></div>');
      } else if (hasStructured) {
        syncBox.style.display = "flex";
        syncBox.innerHTML =
          (ns.narration ? '<div class="cif-notes-now">“' + escapeHtml(ns.narration) + '”</div>' : "") +
          (ns.triggerPhrase ? '<div class="cif-notes-trig"><div style="font-size:12px;color:var(--cif-ui-ink-3);margin-bottom:4px;">' + escapeHtml(t("whenReach")) + '</div><div style="color:var(--cif-ui-ink-1);">“' + escapeHtml(ns.triggerPhrase) + '”</div><div style="font-size:12px;color:var(--cif-ui-ink-3);margin-top:4px;">' + escapeHtml(t("pressNextHint")) + ' ' + escapeHtml(ns.nextCueTitle) + '</div></div>' : "");
      } else {
        syncBox.style.display = "none";
      }
    }
    const det = notesDrawer.querySelector("[data-notes-details]");
    const sum = notesDrawer.querySelector("[data-notes-summary]");
    const bodyEl = notesDrawer.querySelector("[data-notes-body]");
    if (sum) sum.textContent = t("fullNotesToggle");
    if (bodyEl) bodyEl.textContent = ns.fullNotes;
    if (det) {
      det.style.display = ns.fullNotes ? "block" : "none";
      det.open = !hasStructured;
    }
    notesDrawer.querySelector("[data-notes-sources]").textContent = ns.sources.length > 0 ? ns.sources.join(" | ") : "";
  }

  function renderOverview() {
    overviewGrid.innerHTML = "";
    scenes.forEach((scn, idx) => {
      const meta = getSceneMeta(idx);
      const title = cleanSceneDisplayTitle(idx);
      const num = String(idx + 1).padStart(2, "0");
      const cuesCnt = getCueDefinitionsForScene(idx).length;
      const ti = getSceneThumbInfo(idx);
      const card = document.createElement("button");
      card.type = "button";
      card.className = "cif-overview-card" + (idx === orch.sceneIndex ? " is-current" : "");
      card.innerHTML =
        (ti.primary ? '<div style="width:100%;aspect-ratio:16/9;border-radius:7px;overflow:hidden;background:' + escapeHtml(ti.bg) + ';margin-bottom:8px;"><img loading="lazy" src="' + escapeHtml(ti.primary) + '" alt="' + escapeHtml(title) + '" style="width:100%;height:100%;object-fit:cover;display:block;" onerror="this.style.display=\'none\'" /></div>' : "") +
        '<div style="display:flex;justify-content:space-between;font-size:12px;color:var(--cif-ui-ink-3);"><span>' + t("sceneWord") + ' ' + num + '</span><span>' + cuesCnt + ' ' + t("cuesCount") + '</span></div>' +
        '<strong style="font-size:15px;line-height:1.35;color:var(--cif-ui-ink-1);">' + escapeHtml(title) + '</strong>' +
        '<span style="font-size:12.5px;color:var(--cif-ui-ink-2);line-height:1.45;">' + escapeHtml(meta.main_message || "") + '</span>';
      card.addEventListener("click", () => { goTo(idx); toggleOverview(false); });
      overviewGrid.appendChild(card);
    });
  }

  function scaleConsoleMirror() {
    if (!isConsoleRole) return;
    const box = consoleRoot.querySelector('[data-con="stage-box"]');
    const mir = consoleRoot.querySelector('[data-con="mirror-stage"]');
    if (!box || !mir) return;
    const r = box.getBoundingClientRect();
    if (r.width > 40 && r.height > 20) {
      const sc = Math.min(r.width / STAGE_W, r.height / STAGE_H);
      mir.style.transform = "scale(" + sc.toFixed(5) + ")";
    }
  }
  if (isConsoleRole && typeof ResizeObserver === "function") {
    const sBox = consoleRoot.querySelector('[data-con="stage-box"]');
    if (sBox) {
      try { new ResizeObserver(() => scaleConsoleMirror()).observe(sBox); } catch (_) {}
    }
  }

  let lastConsoleMirrorHtml = "";
  let lastConsoleCueKey = "";
  function renderConsoleView(st, notes, isLive, stagePreview, upNext, stageMirrorHtml) {
    if (!isConsoleRole || !st) return;
    setStaticI18nLabels();
    const q = (sel) => consoleRoot.querySelector('[data-con="' + sel + '"]');
    if (q("sync-pill")) q("sync-pill").textContent = isLive ? t("syncLive") : t("syncCache");
    if (q("sync-dot")) q("sync-dot").setAttribute("data-phase", isLive ? "HOLDING" : "PLAYING");
    if (st.hasBeatHierarchy) {
      const beatBadge = "BEAT " + String(st.globalBeatIndex || 1).padStart(2, "0") + " / " + (st.totalBeats || verACount);
      if (q("deck-crumb")) q("deck-crumb").textContent = (st.chapterHeader || manifest.title || "") + " · " + beatBadge;
      if (q("scene-cue")) q("scene-cue").textContent = beatBadge + " · " + (st.cueTitle || cleanSceneDisplayTitle(st.sceneIndex));
      if (q("cue-title")) q("cue-title").textContent = (st.chapterHeader || cleanSceneDisplayTitle(st.sceneIndex)) + " — " + beatBadge;
      const curScript = st.scriptPath || scriptPath || "A";
      consoleRoot.querySelectorAll("button[data-con-script]").forEach((b) => {
        b.classList.toggle("is-primary", b.getAttribute("data-con-script") === curScript);
      });
    } else {
      if (q("deck-crumb")) q("deck-crumb").textContent = (manifest.title || "") + " · " + t("sceneWord") + " " + (st.sceneIndex + 1) + " / " + st.sceneCount;
      if (q("scene-cue")) q("scene-cue").textContent = t("cueWord") + " " + (st.cueIndex + 1) + " / " + st.cueCount + " · " + (st.cueTitle || cleanSceneDisplayTitle(st.sceneIndex));
      if (q("cue-title")) q("cue-title").textContent = st.cueTitle || cleanSceneDisplayTitle(st.sceneIndex);
    }

    // Stage 16:9 Live Visual Mirror (100% typography + SVG + live canvas fidelity, ZERO duplicate WebGL!)
    const mWrap = q("mirror-wrap");
    const mStage = q("mirror-stage");
    const sImg = q("stage-img");
    const sFb = q("stage-fallback");
    if (stageMirrorHtml && mWrap && mStage) {
      if (stageMirrorHtml !== lastConsoleMirrorHtml) {
        lastConsoleMirrorHtml = stageMirrorHtml;
        mStage.innerHTML = stageMirrorHtml;
      }
      mWrap.style.display = "flex";
      if (sImg) sImg.style.display = "none";
      if (sFb) sFb.style.display = "none";
      scaleConsoleMirror();
    } else if (lastConsoleMirrorHtml && mWrap && mWrap.style.display === "flex" && !stageMirrorHtml && isLive) {
      // Preserve existing crisp live DOM mirror during 240ms progress-only ticks!
      scaleConsoleMirror();
    } else {
      if (mWrap) mWrap.style.display = "none";
      const previewUrl = stagePreview || getSceneThumbInfo(st.sceneIndex).primary;
      if (sImg && previewUrl) {
        sImg.src = previewUrl;
        sImg.style.display = "block";
        if (sFb) sFb.style.display = "none";
        sImg.onerror = () => { sImg.style.display = "none"; if (sFb) { sFb.style.display = "block"; sFb.textContent = st.cueTitle || st.sceneTitle; } };
      } else if (sFb) {
        if (sImg) sImg.style.display = "none";
        sFb.style.display = "block";
        sFb.textContent = st.cueTitle || st.sceneTitle;
      }
    }

    // Calm Natural Status Strip
    if (q("status-dot")) { q("status-dot").setAttribute("data-phase", st.phase); q("status-dot").setAttribute("data-recovered", String(Boolean(st.recovered))); }
    if (q("status-pill")) {
      q("status-pill").textContent = getNaturalFullStatus(st);
      q("status-pill").setAttribute("data-phase", st.phase);
      q("status-pill").setAttribute("data-recovered", String(Boolean(st.recovered)));
    }
    if (q("ambient-info")) q("ambient-info").textContent = st.ambientActive ? t("holdAmbient") : (st.narrativeComplete ? t("holdStill") : "");
    if (q("reveal-bar")) q("reveal-bar").setAttribute("data-phase", st.phase);
    if (q("reveal-fill")) {
      const rf = st.narrativeComplete ? 1 : (st.progressDeterminate && typeof st.revealProgress === "number" ? Math.max(0, Math.min(1, st.revealProgress)) : 0);
      q("reveal-fill").style.transform = "scaleX(" + rf.toFixed(4) + ")";
    }

    // Quiet Contextual Semantic Interaction Strip in Dual-Screen Console (diff-patched to never drop clicks!)
    const iStrip = q("interact-strip");
    if (iStrip) {
      const iSt = st.interaction;
      const allowStrip = st.interactiveEnabled !== false && iSt && iSt.supported && Array.isArray(iSt.actions) && iSt.actions.length > 0;
      if (allowStrip) {
        iStrip.classList.add("has-actions");
        const g = (iSt.guidance && typeof iSt.guidance === "object") ? iSt.guidance : null;
        const gOperable = g && g.operable ? String(g.operable) : "";
        const gStatus = g && g.status ? String(g.status) : (iSt.dirty ? "Modified · Esc resets" : "Canonical hold");
        const gNext = g && g.nextBehavior ? String(g.nextBehavior) : "→ advances & restores";
        const hintText = (iSt.lastFeedback && iSt.lastFeedback.presenterHint) ? String(iSt.lastFeedback.presenterHint) : "";
        const sig = iSt.actions.map((a) => a.action + ":" + a.label + ":" + (a.disabled ? "1" : "0") + ":" + JSON.stringify(a.payload || {})).join("|") + "::" + (iSt.dirty ? "1" : "0") + "::" + (iSt.lastFeedback && iSt.lastFeedback.accepted === false ? "R:" : "A:") + hintText + "::" + gOperable + "::" + gStatus + "::" + gNext;
        if (iStrip.getAttribute("data-sig") !== sig) {
          iStrip.setAttribute("data-sig", sig);
          const hintColor = iSt.lastFeedback && iSt.lastFeedback.accepted === false ? "#E5B96E" : "var(--cif-ui-ink-3)";
          const metaRow = '<div class="cif-con-interact-meta">' +
            '<span class="cif-con-interact-badge">Interactive</span>' +
            (gOperable ? '<span class="cif-con-interact-operable">' + escapeHtml(gOperable) + '</span>' : '') +
            '<span class="cif-con-interact-status" data-con-i-status>' + escapeHtml(gStatus) + '</span>' +
            '<span class="cif-con-interact-next">' + escapeHtml(gNext) + '</span>' +
            '</div>';
          const btnsRow = '<div class="cif-con-interact-btns">' +
            iSt.actions.map((act) =>
              '<button type="button" class="cif-con-interact-btn' + (act.active ? ' is-active' : '') + '"' + (act.disabled ? ' disabled style="opacity:0.48;cursor:not-allowed;"' : '') + ' data-con-interact="' + escapeHtml(act.action) + '" data-con-payload="' + escapeHtml(JSON.stringify(act.payload || {})) + '">' + escapeHtml(act.label) + '</button>'
            ).join("") +
            (iSt.dirty ? '<button type="button" class="cif-con-interact-btn" data-con="reset-interaction">Reset (Esc)</button>' : '') +
            (hintText
              ? '<span style="font-size:12px;color:' + hintColor + ';margin-left:4px;">' + escapeHtml(hintText) + '</span>'
              : '') +
            '</div>';
          iStrip.innerHTML = metaRow + btnsRow;
        } else {
          const btns = iStrip.querySelectorAll("button[data-con-interact]");
          iSt.actions.forEach((act, idx) => {
            if (btns[idx]) {
              btns[idx].classList.toggle("is-active", Boolean(act.active));
              btns[idx].disabled = Boolean(act.disabled);
            }
          });
        }
      } else {
        iStrip.classList.remove("has-actions");
        if (iStrip.getAttribute("data-sig") !== "") {
          iStrip.setAttribute("data-sig", "");
          iStrip.innerHTML = "";
        }
      }
    }

    // Actual Next-Cue Visual Preview — Locally localized via Console's active uiLang (100% VI/EN parity!)
    const u = upNext || {};
    if (q("toggle-lang")) q("toggle-lang").textContent = uiLang.toUpperCase();
    const localUpTag = u.isNextScene && u.sceneNum
      ? (t("sceneWord") + " " + u.sceneNum + " / " + (u.sceneCount || st.sceneCount))
      : (!u.isNextScene && u.cueNum
          ? (t("cueWord") + " " + u.cueNum + " / " + (u.cueCount || st.cueCount))
          : (u.tag || ""));
    if (q("upnext-tag")) q("upnext-tag").textContent = localUpTag;
    if (q("upnext-title")) q("upnext-title").textContent = u.title || st.nextTargetTitle || "—";
    if (q("upnext-trig")) {
      if (u.previewQuoted && u.previewSub) {
        q("upnext-trig").textContent = "“" + u.previewSub + "”";
      } else if (typeof u.revealMs === "number" && (u.cueNum || u.sceneNum)) {
        const durPart = u.revealMs > 0 ? (t("revealLbl") + " " + (u.revealMs / 1000).toFixed(1) + "s") : t("staticLbl");
        const holdPart = u.hasAmbient ? t("holdAmbient") : t("holdStill");
        q("upnext-trig").textContent = durPart + " · " + holdPart;
      } else {
        const subTxt = u.previewSub || u.triggerPhrase || "";
        q("upnext-trig").textContent = subTxt || t("speakFreely");
      }
    }
    const uImg = q("upnext-img");
    const uFb = q("upnext-fb");
    const uFbNum = q("upnext-fb-num");
    const uFbTtl = q("upnext-fb-ttl");
    if (uFbNum) uFbNum.textContent = t("noThumbFallback");
    if (uFbTtl) uFbTtl.textContent = u.title || st.nextTargetTitle || "";
    if (uImg && u.thumb) {
      uImg.dataset.triedFb = "";
      uImg.src = u.thumb;
      uImg.style.display = "block";
      if (uFb) uFb.style.display = "none";
      uImg.onerror = () => {
        if (u.fallbackThumb && !uImg.dataset.triedFb && uImg.src !== u.fallbackThumb) {
          uImg.dataset.triedFb = "1";
          uImg.src = u.fallbackThumb;
        } else {
          uImg.style.display = "none";
          if (uFb) uFb.style.display = "flex";
        }
      };
    } else {
      if (uImg) uImg.style.display = "none";
      if (uFb) uFb.style.display = "flex";
    }

    // Primary Transport CTA (100% localized locally in Console's active uiLang!)
    const localActionLabel = getLocalizedActionLabel(st.nextAction, st.nextActionLabel);
    const localActionTarget = st.nextAction === "FINISH_REVEAL"
      ? t("actFinishSub")
      : (st.nextAction === "END_OF_DECK" ? t("actEndSub") : st.nextTargetTitle);
    if (q("next-action")) q("next-action").textContent = localActionLabel;
    if (q("next-target")) q("next-target").textContent = localActionTarget;
    if (q("smart-next")) q("smart-next").setAttribute("data-action", st.nextAction);
    if (q("pause")) q("pause").innerHTML = (st.paused ? ICONS.play : ICONS.pause) + "<span>" + escapeHtml(st.paused ? t("resume") : t("pause")) + "</span>";

    // Speaker Script (Commanding Matte Teleprompter — Stable Upper-Third Reading Anchor, ZERO stripe!)
    const cueKey = (st.sceneId || "") + "::" + (st.cueId || "") + "::" + st.cueIndex;
    if (cueKey !== lastConsoleCueKey) {
      lastConsoleCueKey = cueKey;
      const sc = q("script-scroll");
      if (sc) sc.scrollTop = 0;
    }
    if (notes) {
      const hasStructured = Boolean(notes.narration || notes.triggerPhrase || notes.nextTriggerPhrase);
      if (st.hasBeatHierarchy) {
        if (q("lbl-script")) q("lbl-script").textContent = "CURRENT";
        if (q("lbl-reach")) q("lbl-reach").textContent = "NEXT";
        if (q("now-say")) q("now-say").textContent = notes.narration ? ("“" + notes.narration + "”") : "—";
        if (q("trigger")) q("trigger").textContent = notes.nextTriggerPhrase ? ("“" + notes.nextTriggerPhrase + "”") : "Final hold — speak closing lesson & thank you.";
        if (q("next-hint")) q("next-hint").textContent = notes.nextVisualEvent ? ("NEXT VISUAL: " + notes.nextVisualEvent) : (notes.nextCueTitle ? ("NEXT VISUAL: " + notes.nextCueTitle) : "Indefinite living dawn hold — no further click required.");
      } else {
        if (q("now-say")) q("now-say").textContent = notes.narration ? ("“" + notes.narration + "”") : "—";
        if (q("trigger")) q("trigger").textContent = notes.triggerPhrase ? ("“" + notes.triggerPhrase + "”") : t("speakFreely");
        if (q("next-hint")) q("next-hint").textContent = notes.nextCueTitle ? (t("pressNextHint") + " " + notes.nextCueTitle) : "";
      }
      if (q("notes-summary")) q("notes-summary").textContent = t("fullNotesToggle");
      if (q("full-notes")) q("full-notes").textContent = notes.fullNotes || "";
      if (q("notes-details")) {
        q("notes-details").style.display = notes.fullNotes ? "block" : "none";
        if (!hasStructured) q("notes-details").open = true;
      }
      const spkEl = q("next-speaker");
      if (spkEl) {
        spkEl.classList.remove("is-soon", "is-imminent");
        const localNextSpk = u.nextSpeakerChapter && u.nextSpeakerSceneNum
          ? (u.nextSpeakerChapter + " (" + t("sceneWord") + " " + u.nextSpeakerSceneNum + ": " + (u.nextSpeakerSceneTitle || "") + ")")
          : (u.nextSpeaker || "");
        if (localNextSpk && u.nextSpeakerImminent) {
          spkEl.classList.add("is-imminent");
          spkEl.innerHTML = escapeHtml(t("handoverImminent")) + " · <strong>" + escapeHtml(localNextSpk) + "</strong>";
        } else if (localNextSpk && u.nextSpeakerSoon) {
          spkEl.classList.add("is-soon");
          spkEl.innerHTML = escapeHtml(t("nextSpeakerLbl")) + " · " + escapeHtml(localNextSpk);
        } else {
          // Context over constant visibility: hide speaker handover when >= 2 scenes away!
          spkEl.textContent = "";
        }
      }
    }
  }

  // =========================================================================
  // REAL COPY & FRAME CAPTURE UTILITIES (SECTION 20 — ZERO FAKE BUTTONS!)
  // =========================================================================
  function copyTextToClipboard(text, btnEl, okLabel) {
    const done = () => {
      if (!btnEl) return;
      const orig = btnEl.textContent;
      btnEl.textContent = okLabel || "Copied ✓";
      setTimeout(() => { btnEl.textContent = orig; }, 1400);
    };
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }
  function fallbackCopy(text, cb) {
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.cssText = "position:fixed;left:-9999px;top:0;";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      if (cb) cb();
    } catch (_) {}
  }

  function captureCurrentFrame(btnEl) {
    const activeScene = getSceneEl(orch.sceneIndex);
    const adapter = sceneAdapters.get(orch.sceneId);
    const loc = getReviewLocation();
    const fname = (loc.scene + "-" + loc.cue + "-" + loc.state + ".png").replace(/[^a-z0-9._-]+/gi, "-");
    // Synchronously re-render WebGL backbuffer in this exact frame turn before canvas drawImage!
    try {
      if (adapter && typeof adapter.renderForCapture === "function") {
        adapter.renderForCapture(makeCueCtx(orch.generationId));
      }
    } catch (_) {}

    const canvases = Array.from(activeScene.querySelectorAll("canvas")).map((c) => ({
      el: c,
      op: (c.width > 0 && c.height > 0) ? getEffectiveVisualOpacity(c, activeScene) : 0
    })).filter((it) => it.op > 0.05);
    const imgs = Array.from(activeScene.querySelectorAll("img")).map((im) => ({
      el: im,
      op: (im.complete && im.naturalWidth > 0) ? getEffectiveVisualOpacity(im, activeScene) : 0
    })).filter((it) => it.op > 0.05);

    let dataUrl = null;
    if (canvases.length > 0 || imgs.length > 0) {
      try {
        const out = document.createElement("canvas");
        out.width = STAGE_W;
        out.height = STAGE_H;
        const x = out.getContext("2d");
        const sceneBg = getComputedStyle(activeScene).backgroundColor || "#07101B";
        x.fillStyle = sceneBg === "rgba(0, 0, 0, 0)" ? "#07101B" : sceneBg;
        x.fillRect(0, 0, STAGE_W, STAGE_H);
        let painted = 0;
        const stRect = stage.getBoundingClientRect();
        const sx = stRect.width / STAGE_W || 1;
        const sy = stRect.height / STAGE_H || 1;
        imgs.forEach(({ el: im, op }) => {
          try {
            const r = im.getBoundingClientRect();
            if (r.width > 2 && r.height > 2) {
              x.save();
              x.globalAlpha = op;
              x.drawImage(im, (r.left - stRect.left) / sx, (r.top - stRect.top) / sy, r.width / sx, r.height / sy);
              x.restore();
              painted++;
            }
          } catch (_) {}
        });
        canvases.forEach(({ el: c, op }) => {
          try {
            const r = c.getBoundingClientRect();
            if (r.width > 2 && r.height > 2) {
              x.save();
              x.globalAlpha = op;
              x.drawImage(c, (r.left - stRect.left) / sx, (r.top - stRect.top) / sy, r.width / sx, r.height / sy);
              x.restore();
              painted++;
            }
          } catch (_) {}
        });
        if (painted > 0) {
          // Stamp subtle review reference footer so plate is self-identifying & honest
          x.fillStyle = "rgba(8, 13, 21, 0.72)";
          x.fillRect(0, STAGE_H - 36, STAGE_W, 36);
          x.fillStyle = "#E2E8F0";
          x.font = "600 15px monospace";
          x.fillText("CIF VISUAL PLATE · " + loc.compactRef + " · t=" + loc.timestampSec + "s", 18, STAGE_H - 13);
          dataUrl = out.toDataURL("image/png");
        }
      } catch (_) {}
    }
    if (dataUrl) {
      const a = document.createElement("a");
      a.href = dataUrl;
      a.download = fname;
      a.click();
      if (btnEl) {
        const orig = btnEl.textContent;
        btnEl.textContent = t("plateSaved");
        setTimeout(() => { btnEl.textContent = orig; }, 1400);
      }
      return { ok: true, filename: fname, method: "composited-plate" };
    }
    // Honest fallback for pure DOM/vector scenes: copies structured frame reference instead of saving a blank PNG
    copyTextToClipboard(JSON.stringify(loc, null, 2), btnEl, t("refCopied"));
    return { ok: false, fallback: "copied_reference", location: loc };
  }

  // =========================================================================
  // TOGGLES & EVENT LISTENERS (SINGLE AUTHORITATIVE INPUT OWNER)
  // =========================================================================
  function toggleOverview(force) {
    overviewOpen = typeof force === "boolean" ? force : !overviewOpen;
    overview.classList.toggle("is-open", overviewOpen);
    if (overviewOpen) renderOverview();
  }

  function toggleNotes(force) {
    if (isDualAudience) return;
    notesOpen = typeof force === "boolean" ? force : !notesOpen;
    notesDrawer.classList.toggle("is-open", notesOpen);
    const btn = cockpit.querySelector('[data-act="notes"]');
    if (btn) btn.setAttribute("aria-pressed", String(notesOpen));
    if (notesOpen) updateNotes();
  }

  function toggleReader(force) {
    readerMode = typeof force === "boolean" ? force : !readerMode;
    document.body.classList.toggle("cif-reader-mode", readerMode);
    updateScale();
  }

  function toggleMotion(force) {
    reducedMotion = typeof force === "boolean" ? force : !reducedMotion;
    document.body.classList.toggle("cif-reduced-motion", reducedMotion);
    activateCue(orch.cueIndex, { settled: reducedMotion });
    manageSceneMedia(getSceneEl(orch.sceneIndex));
    emitStateSync("cif:beatStateChanged");
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      if (orch.mode === "presenter") setChromeMode("hidden", false);
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  }

  function openPresenterConsoleWindow() {
    consoleConnected = true;
    const base = window.location.href.split("#")[0].split("?")[0];
    let url = base + "?role=presenter-console" + (interactiveEnabled ? "" : "&interactive=0");
    // On web / local-server deployments, launch lightweight standalone presenter.html (ZERO duplicate scene DOM/images/WebGL in renderer process!)
    if (window.location.protocol !== "file:") {
      try {
        const dirBase = base.endsWith("/") ? base : base.replace(/\/[^/]*$/, "/");
        url = dirBase + "presenter.html" + (interactiveEnabled ? "" : "?interactive=0");
      } catch (_) {}
    }
    const w = window.open(url, "cif_presenter_console", "width=1280,height=780");
    setTimeout(() => broadcastStateSnapshot(false), 450);
    return w;
  }

  function jumpToChapter(chapterNum) {
    const target = chapters[chapterNum - 1];
    if (target) {
      goTo(target.startIndex, true, 0, "cut", false);
      return true;
    }
    return false;
  }

  // Language & Script Font Size helpers
  function toggleUiLang() {
    uiLang = uiLang === "vi" ? "en" : "vi";
    try { localStorage.setItem("cif-ui-lang", uiLang); } catch (_) {}
    if (isConsoleRole && lastConsoleSyncMsg) {
      renderConsoleView(lastConsoleSyncMsg.state, lastConsoleSyncMsg.notes, true, lastConsoleSyncMsg.stagePreview, lastConsoleSyncMsg.upNext, lastConsoleSyncMsg.stageMirrorHtml);
    } else {
      syncUi();
    }
  }

  function adjustScriptFont(delta) {
    scriptFontSize = Math.max(20, Math.min(38, scriptFontSize + delta));
    document.documentElement.style.setProperty("--cif-script-size", scriptFontSize + "px");
    try { localStorage.setItem("cif-v3-script-size", String(scriptFontSize)); } catch (_) {}
  }

  function toggleInspector(force) {
    inspectorOpen = typeof force === "boolean" ? force : !inspectorOpen;
    if (inspectorOpen && window.innerWidth <= 1180) {
      document.body.classList.add("cif-review-rail-collapsed");
    }
    document.body.classList.toggle("cif-inspector-open", inspectorOpen);
    updateScale();
    if (inspectorOpen) renderInspector(getPublicState());
    const btn = reviewBar.querySelector('[data-rv="toggle-inspector"]');
    if (btn) btn.setAttribute("aria-pressed", String(inspectorOpen));
  }

  function closePopover() {
    activePopoverKind = null;
    popover.classList.remove("is-open");
  }

  function openPopover(kind, anchorEl) {
    if (activePopoverKind === kind && popover.classList.contains("is-open")) {
      closePopover();
      return;
    }
    onboardPill.classList.remove("is-open");
    activePopoverKind = kind;
    let items = [];
    if (kind === "cockpit") {
      const compactMenu = window.innerWidth <= 1180;
      items = (compactMenu ? [
        { act: "notes", label: t("notes"), kbd: "N" },
        { act: "replay-cue", label: t("replayCue"), kbd: "R" },
        { act: "pause", label: orch.paused ? t("resume") : t("pause"), kbd: "P" },
        { div: true }
      ] : []).concat([
        { act: "review", label: t("openReview"), kbd: "V" },
        { act: "console", label: t("openConsole"), kbd: "↗" },
        { act: "overview", label: t("openOverview"), kbd: "G" },
        { act: "fullscreen", label: t("fullscreen"), kbd: "F" },
        { act: "restart-scene", label: t("restartScene"), kbd: "⇧R" },
        { act: "reduced-motion", label: t("staticMode"), kbd: "M" },
        ...(isWebProtocol ? [{ act: "studio", label: t("openStudio"), kbd: "↗" }] : []),
        { div: true },
        { act: "toggle-lang", label: t("langSwitch"), kbd: "VI/EN" },
        { act: "hide-chrome", label: t("hideChrome"), kbd: "H", muted: true }
      ]);
    } else if (kind === "review") {
      items = [
        { act: "jump-entry", label: t("jumpEntry"), kbd: "⏮" },
        { act: "jump-settled", label: t("jumpSettled"), kbd: "⏭" },
        { div: true },
        { act: "replay-in", label: t("replayIn"), kbd: "⇄" },
        { act: "replay-out", label: t("replayOut"), kbd: "⇄" },
        { div: true },
        { act: "copy-link", label: t("copyLink"), kbd: "🔗" },
        { act: "capture-frame", label: t("capture"), kbd: "📷" },
        { act: "static-mode", label: t("staticMode"), kbd: "M" },
        { act: "toggle-inspector", label: t("inspector"), kbd: "I" }
      ];
    } else if (kind === "console") {
      items = [
        { act: "con-restart", label: t("restartScene"), kbd: "⇧R" },
        { act: "con-reset", label: t("resetDeck"), kbd: "⌥⇧R" },
        { div: true },
        { act: "con-reset-split", label: t("resetSplit"), kbd: "54/46" },
        { act: "toggle-lang", label: t("langSwitch"), kbd: "VI/EN" }
      ];
    }

    popover.innerHTML = items.map((it) => {
      if (it.div) return '<div class="cif-pop-div"></div>';
      return '<button type="button" class="cif-pop-item' + (it.muted ? " is-muted" : "") + '" data-pop="' + it.act + '">' +
        '<span>' + escapeHtml(it.label) + '</span><span class="cif-pop-kbd">' + escapeHtml(it.kbd || "") + '</span></button>';
    }).join("");

    popover.classList.add("is-open");
    const r = anchorEl.getBoundingClientRect();
    const popW = 288;
    const popH = popover.offsetHeight || 280;
    const left = Math.max(12, Math.min(window.innerWidth - popW - 12, r.right - popW));
    const top = r.top - popH - 10 > 12 ? (r.top - popH - 10) : Math.min(window.innerHeight - popH - 12, r.bottom + 8);
    popover.style.left = Math.round(left) + "px";
    popover.style.top = Math.round(top) + "px";
  }

  popover.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-pop]");
    if (!btn) return;
    const a = btn.getAttribute("data-pop");
    closePopover();
    if (a === "notes") toggleNotes();
    else if (a === "replay-cue") replayCue();
    else if (a === "pause") pauseMotion();
    else if (a === "review") setMode("review");
    else if (a === "console") openPresenterConsoleWindow();
    else if (a === "overview") toggleOverview();
    else if (a === "fullscreen") toggleFullscreen();
    else if (a === "studio") window.open("/studio/", "_blank", "noopener");
    else if (a === "restart-scene") replayScene();
    else if (a === "reduced-motion" || a === "static-mode") toggleMotion();
    else if (a === "toggle-lang") toggleUiLang();
    else if (a === "hide-chrome") setChromeMode("hidden", false);
    else if (a === "jump-entry") seekBeat(orch.cueIndex, 0, "entry");
    else if (a === "jump-settled") activateCue(orch.cueIndex, { settled: true, settledJump: true });
    else if (a === "replay-in") replayIncomingTransition();
    else if (a === "replay-out") replayOutgoingTransition();
    else if (a === "copy-link") copyTextToClipboard(getReviewLocation().deepLink, reviewBottom.querySelector('[data-rv="copy-link"]'), t("linkCopied"));
    else if (a === "capture-frame") captureCurrentFrame(reviewBottom.querySelector('[data-rv="capture-frame"]'));
    else if (a === "toggle-inspector") toggleInspector();
    else if (a === "con-restart") sendConsoleCommand("restartScene");
    else if (a === "con-reset") sendConsoleCommand("resetDeck");
    else if (a === "con-reset-split") { setConsoleSplitPct(54); scaleConsoleMirror(); }
  });

  document.addEventListener("click", (e) => {
    if (!popover.classList.contains("is-open")) return;
    if (popover.contains(e.target) || e.target.closest('[data-act="more"], [data-rv="more"], [data-con="more"]')) return;
    closePopover();
  });

  // Onboarding Pill dismiss
  onboardPill.addEventListener("click", (e) => {
    if (e.target.closest("[data-onboard-close]")) {
      onboardDismissed = true;
      onboardPill.classList.remove("is-open");
      try { localStorage.setItem("cif-v2-onboarded", "1"); } catch (_) {}
    }
  });

  // Cockpit clicks
  cockpit.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-act]");
    if (!btn) return;
    const act = btn.getAttribute("data-act");
    if (act === "prev") smartPrev();
    else if (act === "next") smartNext();
    else if (act === "replay-cue") replayCue();
    else if (act === "pause") pauseMotion();
    else if (act === "notes") toggleNotes();
    else if (act === "console") openPresenterConsoleWindow();
    else if (act === "review") setMode("review");
    else if (act === "overview") toggleOverview();
    else if (act === "fullscreen") toggleFullscreen();
    else if (act === "hide-chrome") setChromeMode("hidden", false);
    else if (act === "more") openPopover("cockpit", btn);
  });

  // Resume Banner clicks
  resumeBanner.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-resume]");
    if (!btn) return;
    const act = btn.getAttribute("data-resume");
    resumeBanner.classList.remove("is-open");
    if (act === "go" && resumePromptData) {
      const d = resumePromptData;
      resumePromptData = null;
      goToCue(d.sceneId, d.cueId, { settled: true });
    } else {
      resumePromptData = null;
      try { localStorage.removeItem(resumeKey); } catch (_) {}
    }
  });

  // Review Bar clicks
  reviewBar.addEventListener("click", (e) => {
    const mBtn = e.target.closest("button[data-mode]");
    if (mBtn) { setMode(mBtn.getAttribute("data-mode")); return; }
    const btn = e.target.closest("button[data-rv]");
    if (!btn) return;
    const a = btn.getAttribute("data-rv");
    if (a === "toggle-rail") { document.body.classList.toggle("cif-review-rail-collapsed"); updateScale(); }
    else if (a === "toggle-inspector") toggleInspector();
    else if (a === "inspect-fs") { document.body.classList.toggle("cif-review-fullscreen-inspect"); updateScale(); }
    else if (a === "toggle-lang") toggleUiLang();
  });

  // Resizable Left Navigator Drag Handle
  const railResizer = reviewRail.querySelector('[data-rv="resizer"]');
  if (railResizer) {
    railResizer.addEventListener("mousedown", (ev) => {
      ev.preventDefault();
      const onMove = (m) => {
        const w = Math.max(220, Math.min(420, m.clientX));
        document.documentElement.style.setProperty("--cif-review-rail-w", w + "px");
        updateScale();
      };
      const onUp = () => {
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      };
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
    });
  }

  // Review Rail clicks & search
  reviewRail.addEventListener("click", (e) => {
    const tabBtn = e.target.closest("button[data-rv-tab]");
    if (tabBtn) {
      reviewTab = tabBtn.getAttribute("data-rv-tab");
      reviewRail.querySelectorAll(".cif-rv-tabs button").forEach((b) => b.classList.toggle("is-active", b === tabBtn));
      renderReviewList(true);
      return;
    }
    const cueBtn = e.target.closest("button[data-jump-cue]");
    if (cueBtn) {
      const ci = parseInt(cueBtn.getAttribute("data-jump-cue"), 10);
      activateCue(ci, { settled: true, settledJump: true });
      return;
    }
    const scnBtn = e.target.closest("button[data-jump-scene]");
    if (scnBtn) {
      const si = parseInt(scnBtn.getAttribute("data-jump-scene"), 10);
      goTo(si, true, 0, "cut", true);
      return;
    }
    const rvBtn = e.target.closest("button[data-rv]");
    if (!rvBtn) return;
    const a = rvBtn.getAttribute("data-rv");
    if (a === "toggle-density") {
      railCompact = !railCompact;
      reviewRail.classList.toggle("is-compact", railCompact);
      try { localStorage.setItem("cif-rail-compact", railCompact ? "1" : "0"); } catch (_) {}
    } else if (a === "load-more") {
      reviewSceneSliceLimit += 60;
      renderReviewList(true);
    }
  });
  const searchInput = reviewRail.querySelector('[data-rv="search"]');
  if (searchInput) {
    searchInput.addEventListener("input", () => {
      reviewSearchQuery = searchInput.value || "";
      renderReviewList(true);
    });
  }

  // Contextual Inspector clicks
  inspector.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-insp]");
    if (!btn) return;
    const a = btn.getAttribute("data-insp");
    if (a === "copy-ref") copyReviewLocationPacket(btn);
    else if (a === "copy-link") copyTextToClipboard(getReviewLocation().deepLink, btn, t("linkCopied"));
    else if (a === "replay-in") replayIncomingTransition();
    else if (a === "replay-out") replayOutgoingTransition();
    else if (a === "static-mode") toggleMotion();
    else if (a === "reset-interaction") resetInteraction({ reason: "inspector" });
  });

  function copyReviewLocationPacket(btnEl) {
    const loc = getReviewLocation();
    const txt =
      "Project: " + loc.project + "\nScene: " + loc.scene + " (" + cleanSceneDisplayTitle(orch.sceneIndex) + ")" +
      "\nCue: " + loc.cue + " (" + loc.cueTitle + ")\nBeat: " + loc.beat +
      "\nPhase: " + loc.phase + " (" + loc.state + ")\nTimestamp: " + loc.timestampSec + "s" +
      "\nViewport: " + loc.viewport + "\nBuild: " + loc.buildRevision + "\nDeep Link: " + loc.deepLink;
    copyTextToClipboard(txt, btnEl, t("copied"));
  }

  // Proportional Timeline Click & Continuous Pointer-Drag Scrubbing (20px hit zone!)
  function scrubTimelineAtClientX(clientX) {
    const rail = reviewBottom.querySelector('[data-rv="tl-rail"]');
    if (!rail) return;
    const cues = getCueDefinitionsForScene(orch.sceneIndex);
    const cur = cues[orch.cueIndex] || cues[0];
    const totalSec = ((cur && cur.requiredRevealMs) || 0) / 1000;
    if (totalSec <= 0) return;
    const r = rail.getBoundingClientRect();
    const frac = Math.max(0, Math.min(1, (clientX - r.left) / Math.max(1, r.width)));
    if (orch.capabilities.preciseSeek) {
      seekBeat(orch.cueIndex, frac * totalSec, frac >= 0.96 ? "settled" : ("t=" + (frac * totalSec).toFixed(2) + "s"));
    } else {
      activateCue(orch.cueIndex, { settled: frac >= 0.5, settledJump: true });
    }
  }

  let tlScrubbing = false;
  let lastScrubTs = 0;
  const tlHitEl = reviewBottom.querySelector('[data-rv="tl-hit"]');
  const tlHoverLine = reviewBottom.querySelector('[data-rv="tl-hover-line"]');
  const tlHoverTip = reviewBottom.querySelector('[data-rv="tl-hover-tip"]');
  function updateTimelineHover(clientX) {
    if (!tlHitEl || tlHitEl.getAttribute("data-static") === "true") return;
    const rail = reviewBottom.querySelector('[data-rv="tl-rail"]');
    if (!rail) return;
    const cues = getCueDefinitionsForScene(orch.sceneIndex);
    const cur = cues[orch.cueIndex] || cues[0];
    const totalSec = ((cur && cur.requiredRevealMs) || 0) / 1000;
    if (totalSec <= 0) return;
    const r = rail.getBoundingClientRect();
    const frac = Math.max(0, Math.min(1, (clientX - r.left) / Math.max(1, r.width)));
    const pct = (frac * 100).toFixed(2) + "%";
    if (tlHoverLine) { tlHoverLine.style.left = pct; tlHoverLine.classList.add("is-vis"); }
    if (tlHoverTip) {
      const clampedPct = Math.max(4, Math.min(96, frac * 100)).toFixed(2) + "%";
      tlHoverTip.style.left = clampedPct;
      tlHoverTip.textContent = (frac * totalSec).toFixed(2) + "s";
      tlHoverTip.classList.add("is-vis");
    }
  }
  if (tlHitEl) {
    tlHitEl.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || tlHitEl.getAttribute("data-static") === "true") return;
      tlScrubbing = true;
      tlHitEl.classList.add("is-scrubbing");
      try { tlHitEl.setPointerCapture(e.pointerId); } catch (_) {}
      updateTimelineHover(e.clientX);
      scrubTimelineAtClientX(e.clientX);
    });
    tlHitEl.addEventListener("pointermove", (e) => {
      updateTimelineHover(e.clientX);
      if (!tlScrubbing) return;
      const now = performance.now();
      if (now - lastScrubTs < 32) return;
      lastScrubTs = now;
      scrubTimelineAtClientX(e.clientX);
    });
    tlHitEl.addEventListener("pointerleave", () => {
      if (tlScrubbing) return;
      if (tlHoverLine) tlHoverLine.classList.remove("is-vis");
      if (tlHoverTip) tlHoverTip.classList.remove("is-vis");
    });
    const endScrub = (e) => {
      if (!tlScrubbing) return;
      tlScrubbing = false;
      tlHitEl.classList.remove("is-scrubbing");
      try { tlHitEl.releasePointerCapture(e.pointerId); } catch (_) {}
      scrubTimelineAtClientX(e.clientX);
    };
    tlHitEl.addEventListener("pointerup", endScrub);
    tlHitEl.addEventListener("pointercancel", endScrub);
  }

  // Review Bottom clicks + Proportional Timeline Click-to-Scrub!
  reviewBottom.addEventListener("click", (e) => {
    const beatBtn = e.target.closest("button[data-seek-t]");
    if (beatBtn) {
      const tSec = parseFloat(beatBtn.getAttribute("data-seek-t") || "0");
      const bid = beatBtn.getAttribute("data-seek-beat") || "beat";
      seekBeat(orch.cueIndex, tSec, bid);
      return;
    }
    if (e.target.closest('[data-rv="tl-hit"]') || e.target.closest('[data-rv="tl-rail"]')) {
      scrubTimelineAtClientX(e.clientX);
      return;
    }
    const btn = e.target.closest("button[data-rv]");
    if (!btn) return;
    const a = btn.getAttribute("data-rv");
    if (a === "prev-cue") smartPrev({ bypassDebounce: true });
    else if (a === "next-cue") smartNext({ bypassDebounce: true });
    else if (a === "replay-cue") replayCue();
    else if (a === "pause") pauseMotion();
    else if (a === "restart-scene") replayScene();
    else if (a === "copy-ref") copyReviewLocationPacket(btn);
    else if (a === "copy-link") copyTextToClipboard(getReviewLocation().deepLink, btn, t("linkCopied"));
    else if (a === "capture-frame") captureCurrentFrame(btn);
    else if (a === "more") openPopover("review", btn);
  });

  function setScriptPath(mode) {
    const next = (String(mode || "A").toUpperCase() === "B") ? "B" : "A";
    if (isConsoleRole) {
      scriptPath = next;
      sendConsoleCommand("setScriptPath", { mode: next });
      return scriptPath;
    }
    scriptPath = next;
    try { localStorage.setItem(scriptPathStorageKey, scriptPath); } catch (_) {}
    CIFState.set("scriptPath", scriptPath);
    updateGlobalProgressBar();
    emitStateSync("cif:scriptPathChanged");
    return scriptPath;
  }

  // Notes Drawer A-/A+ Font Scaling + Timer Toggle + Script Path Toggle
  notesDrawer.addEventListener("click", (e) => {
    const smBtn = e.target.closest("button[data-script-mode]");
    if (smBtn) { setScriptPath(smBtn.getAttribute("data-script-mode")); return; }
    const fb = e.target.closest("button[data-font-delta]");
    if (fb) { adjustScriptFont(parseInt(fb.getAttribute("data-font-delta"), 10)); return; }
    if (e.target.closest("[data-notes-toggle-timer]")) {
      rehearsalEnabled = !rehearsalEnabled;
      const el = notesDrawer.querySelector("[data-notes-rehearsal]");
      if (el) el.style.display = rehearsalEnabled ? "inline" : "none";
    }
  });

  // Console clicks & Functional Workspace Split Resizer (Dual-screen window)
  if (isConsoleRole) {
    const conResizer = consoleRoot.querySelector('[data-con="resizer"]');
    if (conResizer) {
      let draggingSplit = false;
      conResizer.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        draggingSplit = true;
        conResizer.classList.add("is-dragging");
        try { conResizer.setPointerCapture(e.pointerId); } catch (_) {}
      });
      conResizer.addEventListener("pointermove", (e) => {
        if (!draggingSplit) return;
        const pct = (e.clientX / Math.max(1, window.innerWidth)) * 100;
        setConsoleSplitPct(pct);
        scaleConsoleMirror();
      });
      const endSplit = (e) => {
        if (!draggingSplit) return;
        draggingSplit = false;
        conResizer.classList.remove("is-dragging");
        try { conResizer.releasePointerCapture(e.pointerId); } catch (_) {}
        scaleConsoleMirror();
      };
      conResizer.addEventListener("pointerup", endSplit);
      conResizer.addEventListener("pointercancel", endSplit);
      conResizer.addEventListener("dblclick", () => {
        setConsoleSplitPct(54);
        scaleConsoleMirror();
      });
      conResizer.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft") { e.preventDefault(); e.stopPropagation(); setConsoleSplitPct(consoleSplitPct - 2); scaleConsoleMirror(); }
        else if (e.key === "ArrowRight") { e.preventDefault(); e.stopPropagation(); setConsoleSplitPct(consoleSplitPct + 2); scaleConsoleMirror(); }
        else if (e.key === "Home" || e.key === "Enter") { e.preventDefault(); e.stopPropagation(); setConsoleSplitPct(54); scaleConsoleMirror(); }
      });
    }
    consoleRoot.addEventListener("click", (e) => {
      const smBtn = e.target.closest("button[data-con-script]");
      if (smBtn) { setScriptPath(smBtn.getAttribute("data-con-script")); return; }
      const fb = e.target.closest("button[data-font-delta]");
      if (fb) { adjustScriptFont(parseInt(fb.getAttribute("data-font-delta"), 10)); return; }
      const ciBtn = e.target.closest("button[data-con-interact]");
      if (ciBtn) {
        let pObj = {};
        try { pObj = JSON.parse(ciBtn.getAttribute("data-con-payload") || "{}"); } catch (_) {}
        const stSync = lastConsoleSyncMsg && lastConsoleSyncMsg.state ? lastConsoleSyncMsg.state : {};
        sendConsoleCommand("interact", { action: ciBtn.getAttribute("data-con-interact"), payload: pObj, sceneId: stSync.sceneId || "", cueId: stSync.cueId || "" });
        return;
      }
      if (interactiveEnabled) {
        const mirTarget = e.target.closest('.cif-con-mirror-stage [data-cif-action], .cif-con-mirror-stage [data-cif-target]');
        if (mirTarget) {
          const act = mirTarget.getAttribute("data-cif-action") || mirTarget.getAttribute("data-cif-target");
          const tid = mirTarget.getAttribute("data-cif-target") || "";
          let pObj = {};
          try {
            const rawP = mirTarget.getAttribute("data-cif-payload");
            if (rawP) pObj = JSON.parse(rawP);
          } catch (_) {}
          if (tid && pObj.targetId === undefined) pObj.targetId = tid;
          const stSync = lastConsoleSyncMsg && lastConsoleSyncMsg.state ? lastConsoleSyncMsg.state : {};
          if (act) sendConsoleCommand("interact", { action: act, payload: pObj, sceneId: stSync.sceneId || "", cueId: stSync.cueId || "" });
          return;
        }
      }
      const btn = e.target.closest("button[data-con]");
      if (!btn) return;
      const a = btn.getAttribute("data-con");
      if (a === "smart-next") sendConsoleCommand("smartNext");
      else if (a === "smart-prev") sendConsoleCommand("smartPrev");
      else if (a === "replay-cue") sendConsoleCommand("replayCue");
      else if (a === "pause") sendConsoleCommand("pause");
      else if (a === "reset-interaction") {
        const stSync = lastConsoleSyncMsg && lastConsoleSyncMsg.state ? lastConsoleSyncMsg.state : {};
        sendConsoleCommand("resetInteraction", { sceneId: stSync.sceneId || "" });
      }
      else if (a === "toggle-lang") toggleUiLang();
      else if (a === "more") openPopover("console", btn);
      else if (a === "toggle-rehearsal") {
        rehearsalEnabled = !rehearsalEnabled;
        const tel = consoleRoot.querySelector('[data-con="timer"]');
        if (tel) tel.style.opacity = rehearsalEnabled ? "1" : "0.35";
      }
    });
    window.addEventListener("pagehide", () => {
      sendConsoleCommand("consoleDisconnect");
    });
  }

  overview.querySelector("[data-close-overview]").addEventListener("click", () => toggleOverview(false));

  // Single Authoritative Keyboard Controller (Key-repeat protected!)
  window.addEventListener("keydown", (e) => {
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (e.target && e.target.isContentEditable)) {
      if (e.key === "Escape") e.target.blur();
      return;
    }
    if (e.metaKey || e.ctrlKey) return;

    if (isConsoleRole) {
      if (e.repeat) { e.preventDefault(); return; }
      if (e.altKey && e.shiftKey && (e.key === "r" || e.key === "R")) { e.preventDefault(); sendConsoleCommand("resetDeck"); }
      else if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") { e.preventDefault(); sendConsoleCommand("smartNext"); }
      else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); sendConsoleCommand("smartPrev"); }
      else if (e.key === "p" || e.key === "P") { e.preventDefault(); sendConsoleCommand("pause"); }
      else if (e.key === "r" || e.key === "R") { e.preventDefault(); sendConsoleCommand(e.shiftKey ? "restartScene" : "replayCue"); }
      else if (e.key === "Escape") {
        const stSync = lastConsoleSyncMsg && lastConsoleSyncMsg.state ? lastConsoleSyncMsg.state : null;
        if (stSync && stSync.interaction && stSync.interaction.dirty) {
          e.preventDefault();
          sendConsoleCommand("resetInteraction", { sceneId: stSync.sceneId || "" });
        }
      }
      return;
    }

    // Reject auto key-repeat on navigation, replay & toggle keys! (TEST 06)
    if (e.repeat && ["ArrowRight", "ArrowLeft", "PageDown", "PageUp", " ", "Enter", "r", "R", "p", "P", "v", "V", "h", "H", "c", "C", "n", "N", "g", "G", "m", "M", "[", "]"].includes(e.key)) {
      e.preventDefault();
      return;
    }

    if (e.altKey && e.shiftKey && (e.key === "r" || e.key === "R")) {
      e.preventDefault();
      resetDeck();
      return;
    }
    if (e.altKey) return;

    if (e.shiftKey && e.key === "ArrowRight") {
      e.preventDefault();
      goTo(orch.sceneIndex + 1, true, 0);
      return;
    }
    if (e.shiftKey && e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(orch.sceneIndex - 1, true, "settled", "cut", true);
      return;
    }
    if (e.shiftKey && (e.key === "r" || e.key === "R")) {
      e.preventDefault();
      replayScene();
      return;
    }

    // Manifest-driven 1-9 Chapter / Speaker Jumps (replaces scene-local keydown hacks!)
    if (!e.shiftKey && e.key >= "1" && e.key <= "9" && chapters.length > 0 && !overviewOpen) {
      const n = parseInt(e.key, 10);
      if (n <= chapters.length) {
        e.preventDefault();
        jumpToChapter(n);
        return;
      }
    }

    switch (e.key) {
      case "ArrowRight":
      case "PageDown":
        if (!overviewOpen && !readerMode) { e.preventDefault(); smartNext(); }
        break;
      case " ":
        if (!overviewOpen && !readerMode) {
          e.preventDefault();
          if (orch.mode === "review") pauseMotion();
          else smartNext();
        }
        break;
      case "ArrowLeft":
      case "PageUp":
        if (!overviewOpen && !readerMode) { e.preventDefault(); smartPrev(); }
        break;
      case "]":
        e.preventDefault();
        goTo(orch.sceneIndex + 1, true, 0);
        break;
      case "[":
        e.preventDefault();
        goTo(orch.sceneIndex - 1, true, "settled", "cut", true);
        break;
      case "Home":
        e.preventDefault();
        goTo(0, true, 0);
        break;
      case "End":
        e.preventDefault();
        goTo(scenes.length - 1, true, "settled", "cut", true);
        break;
      case "p":
      case "P":
        e.preventDefault();
        pauseMotion();
        break;
      case "r":
      case "R":
        e.preventDefault();
        replayCue();
        break;
      case "g":
      case "G":
        e.preventDefault();
        toggleOverview();
        break;
      case "n":
      case "N":
        e.preventDefault();
        toggleNotes();
        break;
      case "d":
      case "D":
        e.preventDefault();
        toggleReader();
        break;
      case "m":
      case "M":
        e.preventDefault();
        toggleMotion();
        break;
      case "f":
      case "F":
        e.preventDefault();
        toggleFullscreen();
        break;
      case "h":
      case "H":
      case "c":
      case "C":
        e.preventDefault();
        toggleChrome();
        break;
      case "v":
      case "V":
        e.preventDefault();
        setMode(orch.mode === "review" ? "presenter" : "review");
        break;
      case "i":
      case "I":
        if (orch.mode === "review") { e.preventDefault(); toggleInspector(); }
        break;
      case "Escape":
        if (popover.classList.contains("is-open")) closePopover();
        else if (document.body.classList.contains("cif-review-fullscreen-inspect")) {
          document.body.classList.remove("cif-review-fullscreen-inspect");
          updateScale();
        } else if (overviewOpen) toggleOverview(false);
        else if (notesOpen) toggleNotes(false);
        else if (orch.mode === "review") setMode("presenter");
        else if (interactiveEnabled && getInteractionState().dirty) resetInteraction({ reason: "escape" });
        break;
    }
  });

  // Tab hidden safety (Section 26: pause non-settled motion safely, never auto-advance on return!)
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && orch.phase === "PLAYING" && !orch.paused) {
      pauseMotion(true);
    }
  });

  function syncFullscreenChromeTransition(fromNativeEvent) {
    if (fromNativeEvent) {
      if (document.fullscreenElement && orch.mode === "presenter") {
        setChromeMode("hidden", false);
      } else if (!document.fullscreenElement && !isF11Fullscreen && isWebProtocol && !forceHiddenChrome && !revealAllSteps && orch.mode === "presenter") {
        clearFsAutoHide();
        setChromeMode("visible", false);
      }
      return;
    }
    const nowMatch = matchesScreenBounds();
    if (nowMatch !== wasScreenMatch) {
      wasScreenMatch = nowMatch;
      isF11Fullscreen = nowMatch && !document.fullscreenElement;
      if (nowMatch && orch.mode === "presenter") {
        setChromeMode("hidden", false);
      } else if (!nowMatch && !document.fullscreenElement && isWebProtocol && !forceHiddenChrome && !revealAllSteps && orch.mode === "presenter") {
        clearFsAutoHide();
        setChromeMode("visible", false);
      }
    }
  }
  window.addEventListener("resize", () => { syncFullscreenChromeTransition(false); updateScale(); });
  document.addEventListener("fullscreenchange", () => { syncFullscreenChromeTransition(true); updateScale(); });
  if (typeof ResizeObserver === "function" && viewportEl) {
    try {
      new ResizeObserver(() => updateScale()).observe(viewportEl);
    } catch (_) {}
  }

  // Studio / Harness postMessage bridge
  window.addEventListener("message", (ev) => {
    const msg = ev.data;
    if (!msg || typeof msg !== "object") return;
    if (msg.type === "cif:goToIndex" && typeof msg.index === "number") goTo(msg.index);
    else if (msg.type === "cif:goToScene" && typeof msg.scene_id === "string") {
      const idx = scenes.findIndex((s) => s.getAttribute("data-scene-id") === msg.scene_id);
      if (idx >= 0) goTo(idx, true, msg.cue !== undefined ? msg.cue : 0, "cut", Boolean(msg.settled));
    } else if (msg.type === "cif:goToCue") goToCue(msg.scene_id ?? orch.sceneIndex, msg.cue ?? 0, { settled: Boolean(msg.settled) });
    else if (msg.type === "cif:smartNext") smartNext({ bypassDebounce: true });
    else if (msg.type === "cif:smartPrev") smartPrev({ bypassDebounce: true });
    else if (msg.type === "cif:stepNext") stepNext();
    else if (msg.type === "cif:stepPrev") stepPrev();
    else if (msg.type === "cif:replayCue") replayCue();
    else if (msg.type === "cif:replayScene") replayScene();
    else if (msg.type === "cif:finishReveal") finishCurrentReveal();
    else if (msg.type === "cif:seekBeat") seekBeat(msg.cue ?? orch.cueIndex, msg.timeSec ?? 0, msg.beatId);
    else if (msg.type === "cif:pauseMotion") pauseMotion(typeof msg.value === "boolean" ? msg.value : undefined);
    else if (msg.type === "cif:togglePause") pauseMotion();
    else if (msg.type === "cif:resetDeck") resetDeck();
    else if (msg.type === "cif:setMode" && typeof msg.mode === "string") setMode(msg.mode);
    else if (msg.type === "cif:previewTransition" && typeof msg.index === "number") goTo(msg.index, true, 0, msg.transition || "crossfade");
    else if (msg.type === "cif:setReducedMotion") toggleMotion(Boolean(msg.value));
    else if (msg.type === "cif:setChromeMode") setChromeMode(msg.value === "visible" || msg.value === true ? "visible" : "hidden", true);
    else if (msg.type === "cif:openPresenterConsole") openPresenterConsoleWindow();
    else if (msg.type === "cif:setInteractiveEnabled") setInteractiveEnabled(Boolean(msg.value));
    else if (msg.type === "cif:consoleCmdBridge" && msg.payload) {
      handleRemoteMessage(msg.payload);
    }
    else if (msg.type === "cif:dispatchInteraction" && typeof msg.action === "string") {
      dispatchInteraction(msg.action, msg.payload || {}, { source: "host", allowInAuto: Boolean(msg.allowInAuto) });
    } else if (msg.type === "cif:resetInteraction") resetInteraction({ reason: "host" });
  });

  // Optional Rehearsal Timer (1s interval — guidance only, zero playback authority!)
  function fmtMmSs(sec) {
    const s = Math.max(0, Math.floor(sec));
    return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  }
  setInterval(() => {
    if (!rehearsalEnabled) return;
    if (!notesOpen && !isConsoleRole) return;
    const deckSec = (Date.now() - startTime) / 1000;
    const spkSec = (Date.now() - speakerStartTime) / 1000;
    if (notesOpen) {
      const el = notesDrawer.querySelector("[data-notes-rehearsal]");
      if (el) el.textContent = fmtMmSs(deckSec) + " · " + fmtMmSs(spkSec);
    }
    if (isConsoleRole) {
      const el = consoleRoot.querySelector('[data-con="timer"]');
      if (el) el.textContent = fmtMmSs(deckSec) + " · " + fmtMmSs(spkSec);
    }
  }, 1000);

  // =========================================================================
  // DEEP LINK HASH RESOLVER (#scene=id&cue=id&beat=id&state=settled&mode=review)
  // =========================================================================
  function resolveHashState() {
    const raw = (window.location.hash || "").replace(/^#/, "");
    const out = { index: 0, cue: null, beat: null, settled: false, mode: params.get("mode") || null, istate: null };
    const qBeat = params.get("beat");
    if (qBeat && /^\d+$/.test(qBeat)) {
      const bNum = parseInt(qBeat, 10);
      const seq = getDeckBeatSequence(scriptPath);
      if (bNum >= 1 && bNum <= seq.length) {
        out.index = seq[bNum - 1].sceneIndex;
        out.cue = seq[bNum - 1].cueIndex;
      }
    }
    if (!raw) return out;
    if (raw.includes("=")) {
      const hp = new URLSearchParams(raw);
      const targetId = hp.get("scene");
      if (targetId) {
        const found = scenes.findIndex((s) => s.getAttribute("data-scene-id") === targetId);
        if (found >= 0) out.index = found;
      }
      if (hp.get("cue")) out.cue = hp.get("cue");
      const rawBeat = hp.get("beat");
      if (rawBeat) {
        if (!targetId && /^\d+$/.test(rawBeat)) {
          const bNum = parseInt(rawBeat, 10);
          const seq = getDeckBeatSequence(scriptPath);
          if (bNum >= 1 && bNum <= seq.length) {
            out.index = seq[bNum - 1].sceneIndex;
            out.cue = seq[bNum - 1].cueIndex;
          }
        } else {
          out.beat = rawBeat;
        }
      }
      if (hp.get("state") === "settled") out.settled = true;
      if (hp.get("mode")) out.mode = hp.get("mode");
      const rawIstate = hp.get("istate");
      if (rawIstate && rawIstate.length <= 2048) out.istate = rawIstate;
      return out;
    }
    const asNum = parseInt(raw, 10);
    if (!Number.isNaN(asNum) && asNum >= 1 && asNum <= scenes.length) out.index = asNum - 1;
    return out;
  }

  function applyDeepLinkBeat(hs) {
    if (!hs) return;
    if (hs.beat && hs.beat !== "settled" && !hs.settled) {
      const cues = getCueDefinitionsForScene(orch.sceneIndex);
      const cur = cues[orch.cueIndex] || cues[0];
      if (cur && Array.isArray(cur.beats)) {
        const b = cur.beats.find((item) => item.beatId === hs.beat);
        if (b && typeof b.timeSec === "number") {
          seekBeat(orch.cueIndex, b.timeSec, b.beatId);
        }
      }
    }
    if (interactiveEnabled && hs.istate && hs.istate.length <= 2048) {
      const ic = getActiveInteractionContract();
      if (ic && typeof ic.restoreSnapshot === "function") {
        try {
          const parsedRaw = JSON.parse(hs.istate);
          const parsed = window.CIFInteract && typeof window.CIFInteract.sanitizeValue === "function"
            ? window.CIFInteract.sanitizeValue(parsedRaw, 0)
            : parsedRaw;
          if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
            ic.restoreSnapshot(parsed);
            syncUi();
          }
        } catch (_) {}
      }
    }
  }

  window.addEventListener("hashchange", () => {
    if (isConsoleRole) return;
    const hs = resolveHashState();
    if (hs.mode) setMode(hs.mode);
    goTo(hs.index, false, hs.cue, "cut", hs.settled);
    applyDeepLinkBeat(hs);
  });

  // =========================================================================
  // PUBLIC PRESENTATION, ORCHESTRATOR & QA HARNESS API (v0.8)
  // =========================================================================
  window.CIFDeck = {
    version: VERSION,
    count: () => scenes.length,
    currentIndex: () => orch.sceneIndex,
    currentStep: () => orch.cueIndex,
    maxStep: () => Math.max(0, orch.cueCount - 1),
    currentSceneId: () => orch.sceneId,
    currentCueId: () => orch.cueId,
    getMode: () => orch.mode,
    setMode,
    getOrchestratorState: getPublicState,
    getPlaybackState: getPublicState,
    getCueDefinitions: (idx) => getCueDefinitionsForScene(idx === undefined ? orch.sceneIndex : idx),
    getCapabilities: (idx) => getSceneCapabilities(idx === undefined ? orch.sceneIndex : idx),
    getChapters: () => chapters.slice(),
    jumpToChapter,
    getReviewLocation,
    captureCurrentFrame,
    goTo,
    goToCue,
    nextScene: () => goTo(orch.sceneIndex + 1, true, 0),
    prevScene: () => goTo(orch.sceneIndex - 1, true, "settled", "cut", true),
    smartNext,
    smartPrev,
    stepNext,
    stepPrev,
    finishReveal: finishCurrentReveal,
    replayCue,
    replayScene,
    replayIncomingTransition,
    replayOutgoingTransition,
    seekBeat,
    pauseMotion,
    isMotionPaused: () => orch.paused,
    resetDeck,
    simulateCompletionFailure: (msg) => handleRevealFailure(orch.generationId, msg || "Simulated dropped completion callback"),
    registerScene(sceneId, hooks) {
      if (sceneId && hooks && typeof hooks === "object") {
        sceneAdapters.set(sceneId, hooks);
        cachedCueDefs.delete(sceneId);
      }
    },
    toggleOverview,
    toggleNotes,
    toggleReader,
    toggleMotion,
    getChromeState: () => orch.chromeState,
    setChromeMode,
    toggleChrome,
    updateScale,
    connectRemoteBridge,
    disconnectRemoteBridge,
    getRemoteBridgeState: () => ({ connected: remoteBridge.connected, code: remoteBridge.code }),
    openPresenterConsole: openPresenterConsoleWindow,
    toggleInspector,
    toggleUiLang,
    getUiLang: () => uiLang,
    getCompletedCues: () => Array.from(completedCues),
    getManifest: () => manifest,
    setScriptPath,
    getScriptPath: () => scriptPath,
    getDeckBeatSequence,
    isInteractiveEnabled: () => interactiveEnabled,
    setInteractiveEnabled,
    setBlackout: setAudienceBlackout,
    setAudioMute: setAudienceAudioMute,
    getInteractionState,
    dispatchInteraction,
    notifyInteractionMutated,
    resetInteraction,
    resolveInteractionCanonicalExit,
    reportSceneHealth,
    getDiagnostics
  };

  if (Array.isArray(window.__CIF_PREBOOT__)) {
    window.__CIF_PREBOOT__.forEach((entry) => {
      if (Array.isArray(entry) && entry[0] && entry[1]) {
        sceneAdapters.set(entry[0], entry[1]);
      }
    });
  }

  // Boot Sequence
  if (isConsoleRole) {
    document.body.setAttribute("data-cif-mode", "presenter");
    // Hard audio isolation: Presenter Console window MUST NEVER duplicate audience presentation soundtrack!
    try {
      if (window.CIFAudio && typeof window.CIFAudio.setMode === "function") window.CIFAudio.setMode("silent");
      const msBar = document.getElementById("msAudioBar");
      if (msBar) msBar.style.display = "none";
    } catch (_) {}
    setStaticI18nLabels();
    try {
      const cached = localStorage.getItem(storageStateKey);
      if (cached) handleRemoteMessage(JSON.parse(cached));
    } catch (_) {}
    sendConsoleCommand("requestSync");
    return;
  }

  const initHash = resolveHashState();
  const initialMode = ["presenter", "review", "auto"].includes(initHash.mode) ? initHash.mode : "presenter";
  orch.mode = initialMode;
  document.body.setAttribute("data-cif-mode", initialMode);

  // Check Presentation Resume (non-intrusive banner ONLY in Presenter/Review mode, NEVER auto-hijacking!)
  if (initialMode !== "auto" && !window.location.hash && !forceHiddenChrome && !revealAllSteps) {
    try {
      const saved = JSON.parse(localStorage.getItem(resumeKey) || "null");
      if (saved && saved.sceneId && (saved.sceneIndex > 0 || saved.cueIndex > 0)) {
        const idxExists = scenes.findIndex((s) => s.getAttribute("data-scene-id") === saved.sceneId);
        if (idxExists >= 0) {
          resumePromptData = saved;
          const tEl = resumeBanner.querySelector('[data-resume="text"]');
          if (tEl) tEl.textContent = t("resumePrompt") + " (" + t("sceneWord") + " " + (idxExists + 1) + ": " + (saved.cueTitle || saved.cueId) + ")";
        }
      }
    } catch (_) {}
  }

  if (initialMode === "review") {
    if (window.innerWidth <= 980) document.body.classList.add("cif-review-rail-collapsed");
    commitChromeHidden();
    goTo(initHash.index, false, initHash.cue, "cut", initHash.settled);
    applyDeepLinkBeat(initHash);
    renderReviewList(true);
    updateScale();
    syncUi();
  } else {
    if (startPresenterChrome && !forceHiddenChrome) commitChromeVisible();
    else commitChromeHidden();
    goTo(initHash.index, false, initHash.cue, "cut", initHash.settled);
    applyDeepLinkBeat(initHash);
  }
  // Announce Audience Stage readiness immediately so any waiting Presenter Studio resyncs in < 100ms!
  if (!isConsoleRole && bc) {
    setTimeout(() => {
      try {
        const snap = getPublicState();
        bc.postMessage(Object.assign({ type: "cif:audienceReady", state: snap }, buildAuthoritativeEnvelopeFields(snap)));
      } catch (_) {}
    }, 60);
  }
})();
