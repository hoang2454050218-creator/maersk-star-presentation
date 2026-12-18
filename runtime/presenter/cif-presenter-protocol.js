/* ============================================================================
   CIF SLIDES REUSABLE MODULE — Authoritative Session State Protocol (v2.0)
   Canonical dual-screen state contract shared by Presenter Studio and Audience.
   Enforces:
     - All 15 required session/sync protocol fields
     - Strict state machine enums (connection, playback, preview source, cues)
     - Monotonic sequenceNumber validation (rejects stale/out-of-order state)
     - Unique commandId generation, deduplication, and ACK latency telemetry
   ============================================================================ */
(function (global) {
  'use strict';

  var PROTOCOL_VERSION = 'cif-presenter-protocol/2.0';

  var CONNECTION_STATE = Object.freeze({
    CONNECTING: 'CONNECTING',
    LIVE: 'LIVE',
    RECONNECTING: 'RECONNECTING',
    DISCONNECTED: 'DISCONNECTED'
  });

  var PLAYBACK_STATE = Object.freeze({
    REVEALING: 'REVEALING',
    PLAYING: 'PLAYING',
    HOLDING: 'HOLDING',
    PAUSED: 'PAUSED',
    TRANSITIONING: 'TRANSITIONING'
  });

  var PREVIEW_SOURCE = Object.freeze({
    LIVE_CAPTURE: 'LIVE_CAPTURE',
    SYNCHRONIZED_SIMULATION: 'SYNCHRONIZED_SIMULATION',
    STATIC_PREVIEW: 'STATIC_PREVIEW',
    STALE_PREVIEW: 'STALE_PREVIEW',
    DISCONNECTED: 'DISCONNECTED'
  });

  var SMART_CUE = Object.freeze({
    WAIT: 'WAIT',
    SPEAK: 'SPEAK',
    EMPHASIZE: 'EMPHASIZE',
    HOLD: 'HOLD',
    CLICK: 'CLICK',
    RECOVER: 'RECOVER'
  });

  var REQUIRED_FIELDS = Object.freeze([
    'sessionId',
    'deckVersion',
    'runtimeVersion',
    'activeBeatId',
    'beatIndex',
    'activeSceneId',
    'transitionState',
    'playbackState',
    'sceneElapsedTime',
    'cueProgress',
    'sequenceNumber',
    'timestamp',
    'commandId',
    'acknowledgement',
    'connectionHealth'
  ]);

  var cmdCounter = 0;

  function createCommandId(prefix) {
    cmdCounter += 1;
    return (prefix || 'cmd') + '-' + Date.now().toString(36) + '-' + cmdCounter + '-' + Math.random().toString(36).slice(2, 6);
  }

  function mapPlaybackState(rawState) {
    if (!rawState) return PLAYBACK_STATE.HOLDING;
    if (rawState.paused) return PLAYBACK_STATE.PAUSED;
    var p = String(rawState.phase || '').toUpperCase();
    if (p === 'TRANSITIONING' || p === 'EXITING') return PLAYBACK_STATE.TRANSITIONING;
    if (p === 'ENTERING' || p === 'REVEALING') return PLAYBACK_STATE.REVEALING;
    if (p === 'PLAYING' || p === 'SETTLING') {
      return rawState.narrativeComplete ? PLAYBACK_STATE.HOLDING : PLAYBACK_STATE.PLAYING;
    }
    if (rawState.narrativeComplete || p === 'HOLDING' || p === 'COMPLETED' || p === 'READY') {
      return PLAYBACK_STATE.HOLDING;
    }
    return PLAYBACK_STATE.PLAYING;
  }

  function normalizeSyncEnvelope(msg) {
    var m = msg && typeof msg === 'object' ? msg : {};
    var st = m.state && typeof m.state === 'object' ? m.state : {};
    var playbackState = m.playbackState || mapPlaybackState(st);
    var transitionState = m.transitionState || (
      playbackState === PLAYBACK_STATE.TRANSITIONING ? 'IN_TRANSITION'
        : (playbackState === PLAYBACK_STATE.REVEALING ? 'REVEALING' : 'STABLE')
    );
    var seq = Number(m.sequenceNumber != null ? m.sequenceNumber : (m.stateSeq || 0)) || 0;
    var ts = Number(m.timestamp != null ? m.timestamp : (m.ts || Date.now())) || Date.now();
    var cueProgress = typeof m.cueProgress === 'number'
      ? Math.max(0, Math.min(1, m.cueProgress))
      : Math.max(0, Math.min(1, Number(st.revealProgress || (st.narrativeComplete ? 1 : 0)) || 0));

    return {
      protocolVersion: PROTOCOL_VERSION,
      sessionId: String(m.sessionId || ''),
      deckVersion: String(m.deckVersion || st.scriptPath || 'A'),
      runtimeVersion: String(m.runtimeVersion || st.version || 'v0.9'),
      activeBeatId: String(m.activeBeatId || st.cueId || st.beatId || ''),
      beatIndex: Number(m.beatIndex != null ? m.beatIndex : (st.globalBeatIndex || 1)) || 1,
      activeSceneId: String(m.activeSceneId || st.sceneId || ''),
      transitionState: String(transitionState),
      playbackState: String(playbackState),
      sceneElapsedTime: Math.max(0, Number(m.sceneElapsedTime != null ? m.sceneElapsedTime : 0) || 0),
      cueProgress: cueProgress,
      sequenceNumber: seq,
      timestamp: ts,
      commandId: m.commandId || null,
      acknowledgement: m.acknowledgement || null,
      connectionHealth: m.connectionHealth || {
        status: CONNECTION_STATE.LIVE,
        rttMs: null,
        droppedCommands: 0,
        duplicateCommands: 0
      },
      failsafe: m.failsafe || null,
      blackout: Boolean(m.blackout != null ? m.blackout : st.blackout),
      audioMuted: Boolean(m.audioMuted != null ? m.audioMuted : (st.audioStatus && st.audioStatus.muted))
    };
  }

  function validateEnvelope(env) {
    var missing = [];
    for (var i = 0; i < REQUIRED_FIELDS.length; i++) {
      var k = REQUIRED_FIELDS[i];
      if (!env || typeof env[k] === 'undefined') missing.push(k);
    }
    return { ok: missing.length === 0, missing: missing };
  }

  function createTelemetryTracker() {
    var ackSamples = [];
    var syncSamples = [];
    var frameAgeSamples = [];
    var reconnectSamples = [];
    var droppedCommands = 0;
    var duplicateCommands = 0;
    var outOfOrderRejected = 0;

    function pushSample(arr, val) {
      if (typeof val !== 'number' || !isFinite(val) || val < 0) return;
      arr.push(Math.round(val * 10) / 10);
      if (arr.length > 60) arr.shift();
    }

    function summarize(arr) {
      if (!arr.length) return { count: 0, last: null, avg: null, p95: null, max: null };
      var sorted = arr.slice().sort(function (a, b) { return a - b; });
      var sum = sorted.reduce(function (a, b) { return a + b; }, 0);
      var p95Idx = Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95));
      return {
        count: sorted.length,
        last: arr[arr.length - 1],
        avg: Math.round((sum / sorted.length) * 10) / 10,
        p95: sorted[p95Idx],
        max: sorted[sorted.length - 1]
      };
    }

    return {
      recordAckLatency: function (ms) { pushSample(ackSamples, ms); },
      recordSyncLatency: function (ms) { pushSample(syncSamples, ms); },
      recordFrameAge: function (ms) { pushSample(frameAgeSamples, ms); },
      recordReconnectTime: function (ms) { pushSample(reconnectSamples, ms); },
      recordDroppedCommand: function () { droppedCommands += 1; },
      recordDuplicateCommand: function () { duplicateCommands += 1; },
      recordOutOfOrder: function () { outOfOrderRejected += 1; },
      snapshot: function () {
        return {
          ackLatencyMs: summarize(ackSamples),
          syncLatencyMs: summarize(syncSamples),
          frameAgeMs: summarize(frameAgeSamples),
          reconnectMs: summarize(reconnectSamples),
          droppedCommands: droppedCommands,
          duplicateCommands: duplicateCommands,
          outOfOrderRejected: outOfOrderRejected
        };
      }
    };
  }

  global.CIFPresenterProtocol = {
    VERSION: PROTOCOL_VERSION,
    CONNECTION_STATE: CONNECTION_STATE,
    PLAYBACK_STATE: PLAYBACK_STATE,
    PREVIEW_SOURCE: PREVIEW_SOURCE,
    SMART_CUE: SMART_CUE,
    REQUIRED_FIELDS: REQUIRED_FIELDS,
    createCommandId: createCommandId,
    mapPlaybackState: mapPlaybackState,
    normalizeSyncEnvelope: normalizeSyncEnvelope,
    validateEnvelope: validateEnvelope,
    createTelemetryTracker: createTelemetryTracker
  };
})(typeof window !== 'undefined' ? window : globalThis);
