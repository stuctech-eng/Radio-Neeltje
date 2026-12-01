"use strict";

(function () {
  const APP_VERSION = "1.1.0";
  const STATION_NAME = "L.O.V.E. Radio";
  const STREAM_URL = "https://webstream.rtvlove.nl/live";
  const ARTWORK_URL = "icons/icon-512.png";

  const CONNECT_TIMEOUT_MS = 20000;
  const RETRY_DELAY_MS = 3000;
  const MAX_RETRIES = 3;
  const LONG_PRESS_MS = 800;
  const MAX_LOG_ENTRIES = 15;

  const STATUS_TEXT = {
    idle: "Klaar om te luisteren",
    connecting: "Verbinden...",
    playing: "Radio speelt",
    paused: "Gestopt - druk op START",
    offline: "Geen internet - druk op START",
    error: "Geen verbinding - druk op START"
  };

  const elements = {
    title: document.getElementById("app-title"),
    status: document.getElementById("status"),
    statusText: document.getElementById("status-text"),
    button: document.getElementById("play-button"),
    buttonLabel: document.getElementById("play-label"),
    debugPanel: document.getElementById("debug-panel"),
    debugInfo: document.getElementById("debug-info"),
    debugLog: document.getElementById("debug-log"),
    debugClose: document.getElementById("debug-close"),
    outputButton: document.getElementById("output-button"),
    outputHelp: document.getElementById("output-help"),
    outputHelpClose: document.getElementById("output-help-close")
  };

  let audio = null;
  let pickerAudio = null;
  let state = "idle";
  let wantsToPlay = false;
  let retryCount = 0;
  let retryTimer = null;
  let connectTimer = null;
  const logEntries = [];

  function log(message) {
    const time = new Date().toLocaleTimeString("nl-NL");
    logEntries.unshift(time + " " + message);
    if (logEntries.length > MAX_LOG_ENTRIES) {
      logEntries.length = MAX_LOG_ENTRIES;
    }
    renderDebug();
  }

  function setState(next) {
    state = next;
    elements.status.dataset.state = next;
    elements.statusText.textContent = STATUS_TEXT[next];

    const showStop = next === "connecting" || next === "playing";
    elements.button.dataset.mode = showStop ? "stop" : "start";
    elements.buttonLabel.textContent = showStop ? "STOP" : "START";
    elements.button.querySelector(".play-icon").innerHTML = showStop ? "&#9632;" : "&#9654;";

    if ("mediaSession" in navigator) {
      navigator.mediaSession.playbackState = next === "playing" ? "playing" : "paused";
    }
    renderDebug();
  }

  function clearTimers() {
    if (retryTimer !== null) {
      clearTimeout(retryTimer);
      retryTimer = null;
    }
    if (connectTimer !== null) {
      clearTimeout(connectTimer);
      connectTimer = null;
    }
  }

  function startConnectTimer() {
    if (connectTimer !== null) {
      clearTimeout(connectTimer);
    }
    connectTimer = setTimeout(function () {
      connectTimer = null;
      if (wantsToPlay && state === "connecting") {
        log("Verbinden duurt te lang");
        handleFailure();
      }
    }, CONNECT_TIMEOUT_MS);
  }

  function createAudio() {
    const element = new Audio();
    element.preload = "none";
    element.setAttribute("x-webkit-airplay", "allow");
    element.addEventListener("playing", onPlaying);
    element.addEventListener("waiting", onWaiting);
    element.addEventListener("pause", onPause);
    element.addEventListener("ended", onEnded);
    element.addEventListener("error", onError);
    element.addEventListener("stalled", function () {
      log("Stream hapert (stalled)");
    });
    return element;
  }

  function releaseAudio() {
    if (audio === null) {
      return;
    }
    const old = audio;
    audio = null;
    old.pause();
    old.removeAttribute("src");
    old.load();
  }

  function loadAndPlay() {
    if (audio === null) {
      return;
    }
    setState("connecting");
    startConnectTimer();
    audio.src = STREAM_URL;
    const result = audio.play();
    if (result && typeof result.catch === "function") {
      result.catch(function (err) {
        const name = err && err.name ? err.name : "onbekend";
        if (name === "AbortError") {
          // Afgebroken door STOP of een nieuwe poging: geen fout.
          return;
        }
        log("play() geweigerd: " + name);
        if (wantsToPlay) {
          handleFailure();
        }
      });
    }
  }

  function start() {
    clearTimers();
    releaseAudio();
    wantsToPlay = true;
    retryCount = 0;

    if (!navigator.onLine) {
      wantsToPlay = false;
      log("START zonder internet");
      setState("offline");
      return;
    }

    audio = createAudio();
    updateMediaSession();
    log("START");
    loadAndPlay();
  }

  function stop(reason) {
    wantsToPlay = false;
    retryCount = 0;
    clearTimers();
    releaseAudio();
    log("STOP (" + reason + ")");
    setState("idle");
  }

  function handleFailure() {
    if (retryTimer !== null) {
      // Een nieuwe poging staat al gepland: dezelfde fout niet dubbel tellen.
      return;
    }
    clearTimers();
    if (!wantsToPlay) {
      return;
    }
    if (!navigator.onLine) {
      wantsToPlay = false;
      releaseAudio();
      setState("offline");
      return;
    }
    if (retryCount < MAX_RETRIES && audio !== null) {
      retryCount += 1;
      log("Opnieuw verbinden, poging " + retryCount + " van " + MAX_RETRIES);
      setState("connecting");
      retryTimer = setTimeout(function () {
        retryTimer = null;
        if (wantsToPlay && audio !== null) {
          audio.removeAttribute("src");
          audio.load();
          loadAndPlay();
        }
      }, RETRY_DELAY_MS);
      return;
    }
    wantsToPlay = false;
    releaseAudio();
    setState("error");
  }

  function onPlaying() {
    if (!wantsToPlay) {
      return;
    }
    if (connectTimer !== null) {
      clearTimeout(connectTimer);
      connectTimer = null;
    }
    retryCount = 0;
    log("Speelt");
    setState("playing");
  }

  function onWaiting() {
    if (wantsToPlay && state === "playing") {
      log("Bufferen");
      setState("connecting");
      startConnectTimer();
    }
  }

  function onPause() {
    if (!wantsToPlay || audio === null) {
      return;
    }
    if (audio.error || audio.ended || state === "connecting") {
      // Fouten, einde van de stream en nieuwe pogingen lopen via
      // onError, onEnded en handleFailure.
      return;
    }
    // Pauze door het systeem: bijvoorbeeld bediening op het vergrendelscherm
    // of het wegvallen van de Bluetooth-uitgang.
    wantsToPlay = false;
    clearTimers();
    releaseAudio();
    log("Gepauzeerd door het systeem");
    setState("paused");
  }

  function onEnded() {
    if (wantsToPlay) {
      log("Stream beeindigd");
      handleFailure();
    }
  }

  function onError() {
    if (!wantsToPlay || audio === null) {
      return;
    }
    const code = audio.error ? audio.error.code : "onbekend";
    log("Afspeelfout, code " + code);
    handleFailure();
  }

  function updateMediaSession() {
    if (!("mediaSession" in navigator)) {
      return;
    }
    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: STATION_NAME,
        artist: "Mijn Radio",
        artwork: [{ src: ARTWORK_URL, sizes: "512x512", type: "image/png" }]
      });
    } catch (err) {
      log("MediaMetadata niet beschikbaar");
    }
  }

  function registerMediaSessionHandlers() {
    if (!("mediaSession" in navigator)) {
      return;
    }
    const handlers = {
      play: function () {
        start();
      },
      pause: function () {
        stop("vergrendelscherm");
      },
      stop: function () {
        stop("vergrendelscherm");
      }
    };
    Object.keys(handlers).forEach(function (action) {
      try {
        navigator.mediaSession.setActionHandler(action, handlers[action]);
      } catch (err) {
        log("Media-actie niet ondersteund: " + action);
      }
    });
  }

  function getPickerTarget() {
    if (audio !== null) {
      return audio;
    }
    if (pickerAudio === null) {
      // Reserve-element zonder afspelen: alleen nodig om de
      // iOS-keuzelijst voor de geluidsuitgang te kunnen openen.
      pickerAudio = new Audio();
      pickerAudio.preload = "none";
      pickerAudio.setAttribute("x-webkit-airplay", "allow");
      pickerAudio.src = STREAM_URL;
    }
    return pickerAudio;
  }

  function showOutputHelp() {
    elements.outputHelp.hidden = false;
    elements.outputHelp.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function onOutputButtonClick() {
    const target = getPickerTarget();
    if (typeof target.webkitShowPlaybackTargetPicker === "function") {
      try {
        target.webkitShowPlaybackTargetPicker();
        log("Keuzelijst geluidsuitgang geopend");
        return;
      } catch (err) {
        log("Keuzelijst mislukt: " + (err && err.name ? err.name : "onbekend"));
      }
    } else {
      log("Keuzelijst niet beschikbaar");
    }
    showOutputHelp();
  }

  function onButtonClick() {
    if (state === "connecting" || state === "playing") {
      stop("knop");
    } else {
      start();
    }
  }

  function onOffline() {
    log("Internet weg");
    if (wantsToPlay) {
      wantsToPlay = false;
      clearTimers();
      releaseAudio();
      setState("offline");
    }
  }

  function onOnline() {
    log("Internet terug");
    if (state === "offline") {
      setState("idle");
    }
  }

  function isStandalone() {
    const media = window.matchMedia && window.matchMedia("(display-mode: standalone)").matches;
    return Boolean(media || navigator.standalone);
  }

  function renderDebug() {
    if (elements.debugPanel.hidden) {
      return;
    }
    const info = [
      ["Versie", APP_VERSION],
      ["Status", state],
      ["Wil spelen", String(wantsToPlay)],
      ["Pogingen", String(retryCount)],
      ["Online", String(navigator.onLine)],
      ["Webapp-modus", String(isStandalone())],
      ["Stream", STREAM_URL],
      ["Toestel", navigator.userAgent]
    ];
    elements.debugInfo.replaceChildren();
    info.forEach(function (pair) {
      const dt = document.createElement("dt");
      dt.textContent = pair[0];
      const dd = document.createElement("dd");
      dd.textContent = pair[1];
      elements.debugInfo.append(dt, dd);
    });
    elements.debugLog.replaceChildren();
    logEntries.forEach(function (entry) {
      const li = document.createElement("li");
      li.textContent = entry;
      elements.debugLog.append(li);
    });
  }

  function setupDebugLongPress() {
    let pressTimer = null;
    function cancel() {
      if (pressTimer !== null) {
        clearTimeout(pressTimer);
        pressTimer = null;
      }
    }
    elements.title.addEventListener("pointerdown", function () {
      cancel();
      pressTimer = setTimeout(function () {
        pressTimer = null;
        elements.debugPanel.hidden = false;
        renderDebug();
      }, LONG_PRESS_MS);
    });
    elements.title.addEventListener("pointerup", cancel);
    elements.title.addEventListener("pointerleave", cancel);
    elements.title.addEventListener("pointercancel", cancel);
    elements.debugClose.addEventListener("click", function () {
      elements.debugPanel.hidden = true;
    });
  }

  window.addEventListener("error", function (event) {
    log("JS-fout: " + event.message);
  });

  elements.button.addEventListener("click", onButtonClick);
  elements.outputButton.addEventListener("click", onOutputButtonClick);
  elements.outputHelpClose.addEventListener("click", function () {
    elements.outputHelp.hidden = true;
  });
  window.addEventListener("offline", onOffline);
  window.addEventListener("online", onOnline);
  document.addEventListener("visibilitychange", function () {
    log(document.hidden ? "App naar achtergrond" : "App weer zichtbaar");
  });

  registerMediaSessionHandlers();
  setupDebugLongPress();
  setState(navigator.onLine ? "idle" : "offline");
  log("Versie " + APP_VERSION + " geladen");
})();
