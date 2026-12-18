/* ============================================================================
   CIF SLIDES REUSABLE MODULE — Authoritative Dual-Screen Sync & Display Controller
   Architecture:
     - Audience Stage is the SINGLE SOURCE OF TRUTH for activeBeatId, beatIndex,
       playbackState, transitionState, blackout, and audio status.
     - Presenter NEVER optimistically advances beatIndex while Audience is LIVE;
       every command carries a unique commandId and waits for cif:cmdAck + sync.
     - Rapid-click anti-skip guard blocks accidental double/triple jumps.
     - Heartbeat watchdog + instant beforeunload detection -> honest RECONNECTING
       and DISCONNECTED states (never faking LIVE!).
     - Non-resetting snapshot recovery restores exact beat across Audience close,
       Audience refresh, or Presenter refresh.
     - Progressive Window Management API (getScreenDetails) with honest fallback.
   ============================================================================ */
(function (global) {
  'use strict';

  var P = global.CIFPresenterProtocol || {
    CONNECTION_STATE: { CONNECTING: 'CONNECTING', LIVE: 'LIVE', RECONNECTING: 'RECONNECTING', DISCONNECTED: 'DISCONNECTED' },
    PLAYBACK_STATE: { REVEALING: 'REVEALING', PLAYING: 'PLAYING', HOLDING: 'HOLDING', PAUSED: 'PAUSED', TRANSITIONING: 'TRANSITIONING' },
    createCommandId: function (p) { return (p || 'cmd') + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6); },
    normalizeSyncEnvelope: function (m) { return m || {}; },
    createTelemetryTracker: function () {
      return {
        recordAckLatency: function () {}, recordSyncLatency: function () {}, recordFrameAge: function () {},
        recordReconnectTime: function () {}, recordDroppedCommand: function () {}, recordDuplicateCommand: function () {},
        recordOutOfOrder: function () {}, snapshot: function () { return {}; }
      };
    }
  };

  function resolveDeckPathname() {
    var path = (global.location && global.location.pathname) || '/index.html';
    if (/\/(presenter|rehearsal)\.html$/i.test(path)) {
      return path.replace(/\/(presenter|rehearsal)\.html$/i, '/index.html');
    }
    if (path.endsWith('/')) return path + 'index.html';
    return path;
  }

  function CIFPresenterSync(options) {
    var opts = options || {};
    this.deckPath = opts.deckPath || resolveDeckPathname();
    this.projectId = opts.projectId || (global.CIF_PRESENTER_DATA && global.CIF_PRESENTER_DATA.projectId) || 'default';
    this.channelName = 'cif-deck-sync:' + this.projectId;
    this.storageStateKey = 'cif-sync-state:' + this.projectId;
    this.storageCmdKey = 'cif-sync-cmd:' + this.projectId;
    this.snapshotKey = 'cif-presenter-snapshot:' + this.projectId;

    this.bc = null;
    this.audienceWin = null;
    this.sessionId = '';
    this.lastSequenceNumber = 0;

    // Authoritative connection & state tracking
    this.connectionState = P.CONNECTION_STATE.CONNECTING; // CONNECTING | LIVE | RECONNECTING | DISCONNECTED
    this.connected = false;
    this.lastAudienceSeenTs = 0;
    this.disconnectStartedTs = 0;
    this.reconnectTargetBeat = null; // Preserved beat when Audience disconnects so reconnect NEVER resets to Beat 1!

    this.lastEnvelope = null;
    this.lastAudienceState = null;
    this.lastStagePreview = '';
    this.lastLiveFrame = null;
    this.lastUpNext = null;
    this.lastKnownCue = null; // { sceneId, cueId, beatIndex, version }
    this.blackout = false;
    this.audioMuted = false;

    // Authoritative in-flight command & rapid-click lock
    this.inFlightCmd = null; // { cmdId, cmd, sentAt, retries, timer }
    this.lastNavSentAt = 0;
    this.minNavIntervalMs = 280;
    this.telemetry = P.createTelemetryTracker();

    // Progressive Window Management state (honest capability check!)
    this.displayInfo = {
      apiSupported: typeof global.getScreenDetails === 'function',
      permissionState: 'prompt', // prompt | granted | denied | unsupported
      screensCount: null,
      isExtended: null,
      secondaryScreen: null,
      lastNote: typeof global.getScreenDetails === 'function'
        ? 'Trình duyệt có hỗ trợ Window Management API (chưa cấp quyền kiểm tra màn hình phụ).'
        : 'Trình duyệt không hỗ trợ tự đặt cửa sổ lên màn hình 2 — vui lòng kéo sang màn hình chiếu (Win + Shift + →).'
    };
    if (!this.displayInfo.apiSupported) this.displayInfo.permissionState = 'unsupported';

    // Setup wizard checklist state
    this.setupChecklist = {
      extendedDisplayConfirmed: false,
      audienceOpened: false,
      movedToSecondScreen: false,
      fullscreenAndAudioChecked: false,
      liveSyncVerified: false
    };

    // Callbacks
    this.onState = typeof opts.onState === 'function' ? opts.onState : function () {};
    this.onLiveFrame = typeof opts.onLiveFrame === 'function' ? opts.onLiveFrame : function () {};
    this.onConnectionChange = typeof opts.onConnectionChange === 'function' ? opts.onConnectionChange : function () {};
    this.onCommandStatus = typeof opts.onCommandStatus === 'function' ? opts.onCommandStatus : function () {};

    this._pingTimer = null;
    this._watchdogTimer = null;
    this._boundStorage = null;
    this._boundPostMsg = null;
    this._boundUnload = null;
    this._boundVisibility = null;

    this._restorePersistedSnapshot();
    this._initTransport();
  }

  CIFPresenterSync.prototype._restorePersistedSnapshot = function () {
    try {
      var raw = global.sessionStorage.getItem(this.snapshotKey) || global.localStorage.getItem(this.snapshotKey);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.sceneId) {
          this.lastKnownCue = {
            sceneId: parsed.sceneId,
            cueId: parsed.cueId || '',
            beatIndex: Number(parsed.beatIndex || 1),
            version: parsed.version || 'A'
          };
        }
      }
    } catch (_) {}
  };

  CIFPresenterSync.prototype._persistSnapshot = function (cueObj) {
    if (!cueObj || !cueObj.sceneId) return;
    this.lastKnownCue = {
      sceneId: cueObj.sceneId,
      cueId: cueObj.cueId || '',
      beatIndex: Number(cueObj.beatIndex || (this.lastKnownCue && this.lastKnownCue.beatIndex) || 1),
      version: cueObj.version || (this.lastKnownCue && this.lastKnownCue.version) || 'A',
      ts: Date.now()
    };
    var str = JSON.stringify(this.lastKnownCue);
    try { global.sessionStorage.setItem(this.snapshotKey, str); } catch (_) {}
    try { global.localStorage.setItem(this.snapshotKey, str); } catch (_) {}
  };

  CIFPresenterSync.prototype._setConnectionState = function (nextState, reason) {
    var prev = this.connectionState;
    this.connectionState = nextState;
    this.connected = (nextState === P.CONNECTION_STATE.LIVE);
    if (nextState === P.CONNECTION_STATE.LIVE) {
      this.setupChecklist.liveSyncVerified = true;
      if (this.disconnectStartedTs > 0) {
        this.telemetry.recordReconnectTime(Date.now() - this.disconnectStartedTs);
        this.disconnectStartedTs = 0;
      }
    } else if (nextState === P.CONNECTION_STATE.DISCONNECTED && prev !== P.CONNECTION_STATE.DISCONNECTED) {
      this.disconnectStartedTs = Date.now();
      // Snapshot current active beat so Reconnect NEVER resets to Beat 1!
      if (this.lastKnownCue && this.lastKnownCue.sceneId) {
        this.reconnectTargetBeat = Object.assign({}, this.lastKnownCue);
      }
    }
    if (prev !== nextState || reason) {
      this.onConnectionChange(this.getConnectionInfo());
    }
  };

  CIFPresenterSync.prototype._initTransport = function () {
    var self = this;
    try {
      this.bc = new BroadcastChannel(this.channelName);
      this.bc.onmessage = function (ev) { self._handleIncoming(ev.data); };
    } catch (_) {
      this.bc = null;
    }

    this._boundStorage = function (ev) {
      if (!ev || ev.key !== self.storageStateKey || !ev.newValue) return;
      try { self._handleIncoming(JSON.parse(ev.newValue)); } catch (_) {}
    };
    global.addEventListener('storage', this._boundStorage);

    this._boundPostMsg = function (ev) {
      if (ev && ev.data && typeof ev.data === 'object') {
        if (ev.data.type === 'cif:cmdAck' || ev.data.type === 'cif:syncState' || ev.data.type === 'cif:audienceClosing' || ev.data.type === 'cif:audienceReady') {
          self._handleIncoming(ev.data);
        }
      }
    };
    global.addEventListener('message', this._boundPostMsg);

    // Seed last known cue from cached storage state (NOT marking LIVE until fresh Audience message arrives!)
    try {
      var cached = global.localStorage.getItem(this.storageStateKey);
      if (cached) {
        var parsed = JSON.parse(cached);
        if (parsed && parsed.type === 'cif:syncState' && parsed.state && parsed.state.sceneId) {
          this.lastAudienceState = parsed.state;
          this.lastEnvelope = P.normalizeSyncEnvelope(parsed);
          this._persistSnapshot({
            sceneId: parsed.state.sceneId,
            cueId: parsed.state.cueId,
            beatIndex: parsed.state.globalBeatIndex || 1,
            version: parsed.state.scriptPath || 'A'
          });
        }
      }
    } catch (_) {}

    // Initial sync probe
    this.sendCommand('requestSync', {}, { bypassNavLock: true, silent: true });

    // Heartbeat ping (every 900ms)
    this._pingTimer = setInterval(function () {
      if (self.connectionState === P.CONNECTION_STATE.LIVE || self.connectionState === P.CONNECTION_STATE.RECONNECTING || self.connectionState === P.CONNECTION_STATE.CONNECTING) {
        self.sendCommand('ping', {}, { bypassNavLock: true, silent: true });
      }
    }, 900);

    // Authoritative connection & stale-window watchdog (every 250ms)
    this._watchdogTimer = setInterval(function () {
      var now = Date.now();
      // Instant (<250ms) check if opened Audience window reference was explicitly closed!
      if (self.audienceWin && self.audienceWin.closed) {
        self.audienceWin = null;
        if (self.connectionState !== P.CONNECTION_STATE.DISCONNECTED) {
          self._clearInFlight('audience_window_closed');
          self._setConnectionState(P.CONNECTION_STATE.DISCONNECTED, 'audience_window_closed');
        }
        return;
      }
      if (self.lastAudienceSeenTs === 0) {
        // Still waiting for initial handshake -> switch to DISCONNECTED after 2000ms if no Audience open
        if (self.connectionState === P.CONNECTION_STATE.CONNECTING && now - self._bootTs > 2000) {
          self._setConnectionState(P.CONNECTION_STATE.DISCONNECTED, 'no_audience_window');
        }
        return;
      }
      var age = now - self.lastAudienceSeenTs;
      if (age > 3100) {
        if (self.connectionState !== P.CONNECTION_STATE.DISCONNECTED) {
          self._clearInFlight('heartbeat_timeout');
          self._setConnectionState(P.CONNECTION_STATE.DISCONNECTED, 'heartbeat_timeout');
        }
      } else if (age > 1900) {
        if (self.connectionState === P.CONNECTION_STATE.LIVE) {
          self._setConnectionState(P.CONNECTION_STATE.RECONNECTING, 'heartbeat_lag');
          self.sendCommand('requestSync', {}, { bypassNavLock: true, silent: true });
        }
      }
    }, 250);

    this._bootTs = Date.now();

    this._boundVisibility = function () {
      if (!global.document || !global.document.hidden) {
        self.sendCommand('requestSync', {}, { bypassNavLock: true, silent: true });
        if (self.connectionState === P.CONNECTION_STATE.LIVE) {
          self.sendCommand('requestLiveFrame', {}, { bypassNavLock: true, silent: true });
        }
      }
    };
    if (global.document) global.document.addEventListener('visibilitychange', this._boundVisibility);

    this._boundUnload = function () {
      try {
        if (self.bc) self.bc.postMessage({ type: 'cif:consoleCmd', cmdId: P.createCommandId('bye'), ts: Date.now(), cmd: 'consoleDisconnect', detail: {} });
      } catch (_) {}
    };
    global.addEventListener('beforeunload', this._boundUnload);
  };

  CIFPresenterSync.prototype._clearInFlight = function (reason) {
    if (!this.inFlightCmd) return;
    if (this.inFlightCmd.timer) clearTimeout(this.inFlightCmd.timer);
    var finished = this.inFlightCmd;
    this.inFlightCmd = null;
    this.onCommandStatus({ status: reason || 'cleared', cmd: finished.cmd, cmdId: finished.cmdId });
  };

  CIFPresenterSync.prototype._handleIncoming = function (msg) {
    if (!msg || typeof msg !== 'object') return;
    var now = Date.now();

    if (msg.type === 'cif:audienceClosing') {
      this._clearInFlight('audience_closing');
      this.audienceWin = null;
      this.lastAudienceSeenTs = 0;
      this._setConnectionState(P.CONNECTION_STATE.DISCONNECTED, 'audience_closed');
      return;
    }

    if (msg.type === 'cif:audienceReady') {
      // Audience just booted or reloaded! Immediately establish sync and preserve beat if Audience booted to Beat 1 unexpectedly.
      this.lastAudienceSeenTs = now;
      var newSession = msg.sessionId || '';
      if (newSession && newSession !== this.sessionId) {
        this.sessionId = newSession;
        this.lastSequenceNumber = 0;
      }
      var envReady = P.normalizeSyncEnvelope(msg);
      this._setConnectionState(P.CONNECTION_STATE.LIVE, 'audience_ready');
      var targetRestore = this.reconnectTargetBeat;
      if (targetRestore && targetRestore.sceneId && (envReady.activeSceneId !== targetRestore.sceneId || envReady.activeBeatId !== targetRestore.cueId)) {
        this.reconnectTargetBeat = null;
        this.sendCommand('goToBeat', { sceneId: targetRestore.sceneId, cueId: targetRestore.cueId, settled: false }, { bypassNavLock: true });
      } else {
        this.reconnectTargetBeat = null;
        this.sendCommand('requestSync', {}, { bypassNavLock: true, silent: true });
        this.sendCommand('requestLiveFrame', {}, { bypassNavLock: true, silent: true });
      }
      return;
    }

    if (msg.type === 'cif:cmdAck') {
      this.lastAudienceSeenTs = now;
      var ack = msg.ack || msg.acknowledgement || {};
      var cid = msg.commandId || ack.commandId;
      if (this.inFlightCmd && cid && this.inFlightCmd.cmdId === cid) {
        var rtt = Math.max(0, now - this.inFlightCmd.sentAt);
        this.telemetry.recordAckLatency(rtt);
        if (this.inFlightCmd.timer) clearTimeout(this.inFlightCmd.timer);
        var ackCmd = this.inFlightCmd.cmd;
        this.inFlightCmd = null;
        if (ack.acknowledged === false && ack.rejectedReason === 'nav_debounce_guard') {
          this.telemetry.recordDuplicateCommand();
        }
        this.onCommandStatus({
          status: ack.acknowledged === false ? 'rejected' : 'acked',
          cmd: ackCmd,
          cmdId: cid,
          rttMs: rtt,
          rejectedReason: ack.rejectedReason || null
        });
      }
      if (this.connectionState !== P.CONNECTION_STATE.LIVE) {
        this._setConnectionState(P.CONNECTION_STATE.LIVE, 'cmd_ack');
      }
      return;
    }

    if (msg.type === 'cif:heartbeat') {
      this.lastAudienceSeenTs = now;
      var hbEnv = P.normalizeSyncEnvelope(msg);
      if (hbEnv.sessionId && hbEnv.sessionId !== this.sessionId) {
        this.sessionId = hbEnv.sessionId;
        this.lastSequenceNumber = 0;
      }
      if (hbEnv.sequenceNumber >= this.lastSequenceNumber) {
        this.lastSequenceNumber = hbEnv.sequenceNumber;
        this.lastEnvelope = hbEnv;
        this.blackout = Boolean(hbEnv.blackout);
        this.audioMuted = Boolean(hbEnv.audioMuted);
        if (msg.state) this.lastAudienceState = msg.state;
      }
      if (this.connectionState !== P.CONNECTION_STATE.LIVE) {
        this._setConnectionState(P.CONNECTION_STATE.LIVE, 'heartbeat');
      }
      this.onState({
        state: this.lastAudienceState || msg.state || {},
        envelope: this.lastEnvelope,
        stagePreview: this.lastStagePreview,
        upNext: this.lastUpNext,
        heartbeatOnly: true
      });
      return;
    }

    if (msg.type === 'cif:liveFrame') {
      this.lastAudienceSeenTs = now;
      if (this.connectionState !== P.CONNECTION_STATE.LIVE) {
        this._setConnectionState(P.CONNECTION_STATE.LIVE, 'live_frame');
      }
      if (msg.dataUrl) {
        var fAge = Math.max(0, now - Number(msg.ts || now));
        this.telemetry.recordFrameAge(fAge);
        this.lastLiveFrame = msg;
        this.lastStagePreview = msg.dataUrl;
        this.onLiveFrame(msg);
      }
      return;
    }

    if (msg.type === 'cif:syncState' && msg.state) {
      this.lastAudienceSeenTs = now;
      var env = P.normalizeSyncEnvelope(msg);

      // Session reset vs monotonic sequenceNumber validation (rejects stale/out-of-order, ignores same-seq multi-transport echoes!)
      if (env.sessionId && env.sessionId !== this.sessionId) {
        this.sessionId = env.sessionId;
        this.lastSequenceNumber = 0;
      } else if (env.sequenceNumber > 0 && env.sequenceNumber === this.lastSequenceNumber) {
        return; // Already processed via BroadcastChannel — ignore duplicate storage echo!
      } else if (env.sequenceNumber > 0 && env.sequenceNumber < this.lastSequenceNumber) {
        this.telemetry.recordOutOfOrder();
        return;
      }
      if (env.sequenceNumber > 0) this.lastSequenceNumber = env.sequenceNumber;

      if (env.timestamp > 0) {
        var syncLag = Math.max(0, Math.min(5000, now - env.timestamp));
        this.telemetry.recordSyncLatency(syncLag);
      }

      // Resolve in-flight command if attached to syncState
      if (this.inFlightCmd && env.commandId && this.inFlightCmd.cmdId === env.commandId) {
        var lag = Math.max(0, now - this.inFlightCmd.sentAt);
        this.telemetry.recordAckLatency(lag);
        if (this.inFlightCmd.timer) clearTimeout(this.inFlightCmd.timer);
        var doneCmd = this.inFlightCmd.cmd;
        this.inFlightCmd = null;
        this.onCommandStatus({ status: 'acked', cmd: doneCmd, cmdId: env.commandId, rttMs: lag });
      }

      this.lastEnvelope = env;
      this.lastAudienceState = msg.state;
      this.blackout = Boolean(env.blackout);
      this.audioMuted = Boolean(env.audioMuted);
      if (msg.stagePreview) this.lastStagePreview = msg.stagePreview;
      if (msg.upNext) this.lastUpNext = msg.upNext;

      if (msg.state.sceneId) {
        this._persistSnapshot({
          sceneId: msg.state.sceneId,
          cueId: msg.state.cueId,
          beatIndex: env.beatIndex || msg.state.globalBeatIndex || 1,
          version: env.deckVersion || msg.state.scriptPath || 'A'
        });
      }

      if (this.connectionState !== P.CONNECTION_STATE.LIVE) {
        this._setConnectionState(P.CONNECTION_STATE.LIVE, 'sync_state');
      }

      this.onState({
        state: msg.state,
        envelope: env,
        stagePreview: this.lastStagePreview,
        upNext: msg.upNext || null,
        notes: msg.notes || null
      });
    }
  };

  CIFPresenterSync.prototype.isNavLocked = function () {
    if (!this.connected) return false;
    if (this.inFlightCmd && (this.inFlightCmd.cmd === 'smartNext' || this.inFlightCmd.cmd === 'smartPrev' || this.inFlightCmd.cmd === 'goToBeat')) {
      return true;
    }
    return (Date.now() - this.lastNavSentAt) < this.minNavIntervalMs;
  };

  CIFPresenterSync.prototype.sendCommand = function (cmd, detail, opts) {
    var options = opts || {};
    var now = Date.now();
    var isNavCmd = (cmd === 'smartNext' || cmd === 'smartPrev');

    // Authoritative rapid-click anti-skip guard (prevents accidental double/triple skip!)
    if (isNavCmd && !options.bypassNavLock) {
      if (this.inFlightCmd && (this.inFlightCmd.cmd === 'smartNext' || this.inFlightCmd.cmd === 'smartPrev')) {
        this.telemetry.recordDuplicateCommand();
        return { sent: false, blocked: true, reason: 'command_in_flight' };
      }
      if ((now - this.lastNavSentAt) < this.minNavIntervalMs) {
        this.telemetry.recordDuplicateCommand();
        return { sent: false, blocked: true, reason: 'rapid_click_guard' };
      }
      this.lastNavSentAt = now;
    }

    var cmdId = P.createCommandId(cmd);
    var payload = {
      type: 'cif:consoleCmd',
      cmdId: cmdId,
      commandId: cmdId,
      ts: now,
      timestamp: now,
      cmd: cmd,
      detail: detail || {}
    };

    var self = this;
    var trackAck = !options.silent && this.connected && cmd !== 'ping' && cmd !== 'requestSync' && cmd !== 'requestLiveFrame';
    if (trackAck) {
      if (this.inFlightCmd && this.inFlightCmd.timer) clearTimeout(this.inFlightCmd.timer);
      this.inFlightCmd = {
        cmdId: cmdId,
        cmd: cmd,
        detail: detail || {},
        sentAt: now,
        retries: 0,
        timer: setTimeout(function () {
          if (!self.inFlightCmd || self.inFlightCmd.cmdId !== cmdId) return;
          if (self.inFlightCmd.retries < 1) {
            self.inFlightCmd.retries += 1;
            self._dispatchRaw(payload);
            self.inFlightCmd.timer = setTimeout(function () {
              if (!self.inFlightCmd || self.inFlightCmd.cmdId !== cmdId) return;
              self.telemetry.recordDroppedCommand();
              self._clearInFlight('ack_timeout');
              self._setConnectionState(P.CONNECTION_STATE.RECONNECTING, 'ack_timeout');
            }, 1200);
          }
        }, 850)
      };
      this.onCommandStatus({ status: 'in_flight', cmd: cmd, cmdId: cmdId });
    }

    this._dispatchRaw(payload);
    return { sent: true, cmdId: cmdId };
  };

  CIFPresenterSync.prototype._dispatchRaw = function (payload) {
    try { if (this.bc) this.bc.postMessage(payload); } catch (_) {}
    try {
      if (this.audienceWin && !this.audienceWin.closed) {
        this.audienceWin.postMessage({ type: 'cif:consoleCmdBridge', payload: payload }, '*');
      }
    } catch (_) {}
    if (payload.cmd !== 'ping' && payload.cmd !== 'requestLiveFrame') {
      try { global.localStorage.setItem(this.storageCmdKey, JSON.stringify(payload)); } catch (_) {}
    }
  };

  CIFPresenterSync.prototype.setPreviewQuality = function (quality) {
    var q = (quality === 'low' || quality === 'off') ? quality : 'normal';
    return this.sendCommand('setPreviewQuality', { quality: q }, { bypassNavLock: true, silent: true });
  };

  CIFPresenterSync.prototype.setBlackout = function (enabled) {
    return this.sendCommand('setBlackout', { enabled: Boolean(enabled) }, { bypassNavLock: true });
  };

  CIFPresenterSync.prototype.setAudioMute = function (muted) {
    return this.sendCommand('setAudioMute', { muted: Boolean(muted) }, { bypassNavLock: true });
  };

  CIFPresenterSync.prototype.requestLiveFrame = function () {
    return this.sendCommand('requestLiveFrame', {}, { bypassNavLock: true, silent: true });
  };

  CIFPresenterSync.prototype.detectExtendedDisplays = function () {
    var self = this;
    if (typeof global.getScreenDetails !== 'function') {
      this.displayInfo.apiSupported = false;
      this.displayInfo.permissionState = 'unsupported';
      this.displayInfo.lastNote = 'Trình duyệt không hỗ trợ Window Management API — hãy mở Audience Window rồi kéo sang màn hình 2 (Win + Shift + →).';
      this.onConnectionChange(this.getConnectionInfo());
      return Promise.resolve(this.displayInfo);
    }
    return global.getScreenDetails().then(function (details) {
      var screens = Array.isArray(details && details.screens) ? details.screens : [];
      var cur = details && details.currentScreen;
      var sec = null;
      for (var i = 0; i < screens.length; i++) {
        if (screens[i] !== cur && !screens[i].isPrimary) { sec = screens[i]; break; }
      }
      if (!sec && screens.length > 1) {
        sec = screens[0] === cur ? screens[1] : screens[0];
      }
      self.displayInfo = {
        apiSupported: true,
        permissionState: 'granted',
        screensCount: screens.length,
        isExtended: screens.length > 1,
        secondaryScreen: sec ? { left: sec.availLeft, top: sec.availTop, width: sec.availWidth, height: sec.availHeight, label: sec.label || 'Secondary Display' } : null,
        lastNote: sec
          ? ('Phát hiện ' + screens.length + ' màn hình — có thể mở cửa sổ Khán giả trực tiếp trên màn hình phụ (' + (sec.label || 'Display 2') + ').')
          : ('Chỉ phát hiện ' + screens.length + ' màn hình — hãy bật chế độ Extend Display (Win + P → Extend) trước khi trình chiếu.')
      };
      if (screens.length > 1) self.setupChecklist.extendedDisplayConfirmed = true;
      self.onConnectionChange(self.getConnectionInfo());
      return self.displayInfo;
    }).catch(function () {
      self.displayInfo.permissionState = 'denied';
      self.displayInfo.lastNote = 'Quyền Window Management chưa được cấp — không sao, bạn chỉ cần mở Audience Window và dùng Win + Shift + → để chuyển sang màn hình chiếu.';
      self.onConnectionChange(self.getConnectionInfo());
      return self.displayInfo;
    });
  };

  CIFPresenterSync.prototype.openAudienceWindow = function (preserveCue) {
    var cue = preserveCue || this.reconnectTargetBeat || this.lastKnownCue;
    if (cue && cue.sceneId) {
      this.reconnectTargetBeat = { sceneId: cue.sceneId, cueId: cue.cueId || '', beatIndex: cue.beatIndex || 1, version: cue.version || 'A' };
    }
    var base = global.location.origin + this.deckPath;
    var hash = '';
    if (cue && cue.sceneId) {
      hash = '#scene=' + encodeURIComponent(cue.sceneId) + (cue.cueId ? ('&cue=' + encodeURIComponent(cue.cueId)) : '');
    }
    var url = base + '?chrome=hidden' + hash;
    var features = 'popup=yes,width=1280,height=720';
    var autoPlaced = false;
    if (this.displayInfo && this.displayInfo.secondaryScreen) {
      var s = this.displayInfo.secondaryScreen;
      features = 'popup=yes,left=' + Math.round(s.left) + ',top=' + Math.round(s.top) + ',width=' + Math.round(s.width) + ',height=' + Math.round(s.height);
      autoPlaced = true;
    }

    var w = null;
    try { w = global.open(url, 'cif_audience_stage', features); } catch (_) { w = null; }
    if (!w) {
      return { ok: false, blocked: true, autoPlaced: false, url: url };
    }
    this.audienceWin = w;
    this.setupChecklist.audienceOpened = true;
    if (autoPlaced) this.setupChecklist.movedToSecondScreen = true;
    this._setConnectionState(P.CONNECTION_STATE.CONNECTING, 'opening_audience');

    var self = this;
    setTimeout(function () {
      self.sendCommand('requestSync', {}, { bypassNavLock: true, silent: true });
      self.sendCommand('requestLiveFrame', {}, { bypassNavLock: true, silent: true });
    }, 450);
    setTimeout(function () {
      self.sendCommand('requestSync', {}, { bypassNavLock: true, silent: true });
    }, 1100);
    return { ok: true, blocked: false, autoPlaced: autoPlaced, url: url };
  };

  CIFPresenterSync.prototype.restoreCurrentBeat = function (cue) {
    var target = cue || this.lastKnownCue || this.reconnectTargetBeat;
    if (!target || !target.sceneId) return { ok: false, reason: 'no_saved_beat' };
    if (!this.connected) {
      return this.openAudienceWindow(target);
    }
    return this.sendCommand('goToBeat', { sceneId: target.sceneId, cueId: target.cueId || '', settled: false }, { bypassNavLock: true });
  };

  CIFPresenterSync.prototype.updateChecklistStep = function (key, val) {
    if (key in this.setupChecklist) {
      this.setupChecklist[key] = Boolean(val);
      this.onConnectionChange(this.getConnectionInfo());
    }
  };

  CIFPresenterSync.prototype.getConnectionInfo = function () {
    var env = this.lastEnvelope || {};
    return {
      connectionState: this.connectionState,
      connected: this.connected,
      sessionId: this.sessionId,
      sequenceNumber: this.lastSequenceNumber,
      playbackState: env.playbackState || P.PLAYBACK_STATE.HOLDING,
      transitionState: env.transitionState || 'STABLE',
      inFlight: Boolean(this.inFlightCmd),
      inFlightCmd: this.inFlightCmd ? this.inFlightCmd.cmd : null,
      blackout: Boolean(this.blackout),
      audioMuted: Boolean(this.audioMuted),
      lastAudienceSeenTs: this.lastAudienceSeenTs,
      displayInfo: this.displayInfo,
      setupChecklist: Object.assign({}, this.setupChecklist),
      telemetry: this.telemetry.snapshot()
    };
  };

  CIFPresenterSync.prototype.getTelemetry = function () {
    return this.telemetry.snapshot();
  };

  CIFPresenterSync.prototype.destroy = function () {
    if (this._pingTimer) clearInterval(this._pingTimer);
    if (this._watchdogTimer) clearInterval(this._watchdogTimer);
    if (this.inFlightCmd && this.inFlightCmd.timer) clearTimeout(this.inFlightCmd.timer);
    if (this._boundStorage) global.removeEventListener('storage', this._boundStorage);
    if (this._boundPostMsg) global.removeEventListener('message', this._boundPostMsg);
    if (this._boundUnload) global.removeEventListener('beforeunload', this._boundUnload);
    if (this._boundVisibility && global.document) global.document.removeEventListener('visibilitychange', this._boundVisibility);
    try { if (this.bc) this.bc.close(); } catch (_) {}
  };

  global.CIFPresenterSync = CIFPresenterSync;
})(typeof window !== 'undefined' ? window : globalThis);
