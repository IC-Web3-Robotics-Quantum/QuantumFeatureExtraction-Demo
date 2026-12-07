import { useCallback, useEffect, useRef, useState } from 'react';
import { liveScore } from '../utils/liveScore.js';
import { matchStagedScenario } from '../data/stagedScenarios.js';
import { midpointReading, PHYSICAL_RANGES } from '../data/calibration.js';

/*
  WebSocket client for the physical ESP32 control board. The board is a pure
  I/O peripheral: it sends what the visitor touches and shows what the demo
  tells it. It holds no data and runs no model, so changing the dataset or the
  model never requires reflashing it.

  Wire format (see README, "ESP32 opcional"):
    ESP32 -> browser, any combination of:
      { knobs: [k0, k1, k2, k3] }   normalized 0..1, hoist/crowd/temp/cable order
      { hoistLoad, crowdVib, driveTemp, cableTension }   physical units (legacy)
      { mode: 'classical' | 'quantum' }
      { action: 'run' }             the "Run experiment" button
    browser -> ESP32 (pushed whenever it changes, and on connect):
      { classicalAlert, quantumAlert, activeMode, alert }

  The simulated sliders call updateSimulation(), which goes through the same
  applyReading() path a board reading does.
*/

const RECONNECT_DELAY_MS = 3000;
const SENSOR_KEYS = ['hoistLoad', 'crowdVib', 'driveTemp', 'cableTension'];
// A knob must move more than 1% of its range to count, which filters ADC noise
// and lets a board that streams constantly coexist with the on-screen sliders.
const KNOB_TOLERANCE = 0.01;

const toUnit = (reading) =>
  SENSOR_KEYS.map((key) => {
    const { min, max } = PHYSICAL_RANGES[key];
    return (reading[key] - min) / (max - min);
  });

// Returns { reading } for a valid sensor payload, { error } for an invalid one,
// or null when the message carries no sensor values (e.g. a button event).
function parseReading(msg) {
  if (Array.isArray(msg?.knobs)) {
    const knobs = msg.knobs.map(Number);
    if (knobs.length !== SENSOR_KEYS.length || knobs.some((v) => !Number.isFinite(v) || v < 0 || v > 1)) {
      return { error: 'ESP32 knobs must be four values between 0 and 1.' };
    }
    // Physical ranges live in calibration.js, so new data only changes the demo.
    const reading = SENSOR_KEYS.reduce((acc, key, i) => {
      const { min, max } = PHYSICAL_RANGES[key];
      acc[key] = min + knobs[i] * (max - min);
      return acc;
    }, {});
    return { reading };
  }

  if (!SENSOR_KEYS.some((key) => key in (msg || {}))) return null;

  const invalidKey = SENSOR_KEYS.find((key) => {
    const value = Number(msg?.[key]);
    const range = PHYSICAL_RANGES[key];
    return !Number.isFinite(value) || value < range.min || value > range.max;
  });
  if (invalidKey) return { error: `ESP32 payload has an invalid ${invalidKey} reading.` };

  return {
    reading: SENSOR_KEYS.reduce((acc, key) => {
      acc[key] = Number(msg[key]);
      return acc;
    }, {}),
  };
}

export function useLiveBoard(onExternalReading, { onAction } = {}) {
  const defaultReading = midpointReading();
  const [status, setStatus] = useState('disconnected'); // disconnected | connecting | connected | error
  const [url, setUrl] = useState('ws://192.168.4.1/ws');
  const [enabled, setEnabled] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [reading, setReading] = useState(defaultReading); // last { hoistLoad, crowdVib, driveTemp, cableTension, mode? }
  const [result, setResult] = useState(() => liveScore(defaultReading));
  const [stagedMatch, setStagedMatch] = useState(() => matchStagedScenario(defaultReading));
  const [lastError, setLastError] = useState(null);
  // One mode for screen and board: whichever was moved last wins.
  const [mode, setModeState] = useState('quantum');
  const [modeSource, setModeSource] = useState('screen'); // 'screen' | 'board'

  const wsRef = useRef(null);
  const reconnectTimerRef = useRef(null);
  const enabledRef = useRef(enabled);
  enabledRef.current = enabled;
  // Kept in a ref so a new callback never forces a reconnect.
  const onActionRef = useRef(onAction);
  onActionRef.current = onAction;
  const lastBoardModeRef = useRef(null);
  const lastBoardKnobsRef = useRef(null);

  const applyReading = useCallback(
    (nextReading, origin = 'sliders') => {
      setReading(nextReading);
      const score = liveScore(nextReading);
      setResult(score);
      setStagedMatch(matchStagedScenario(nextReading));
      if (typeof onExternalReading === 'function') {
        onExternalReading(nextReading, origin);
      }
      return score;
    },
    [onExternalReading]
  );

  // Sends a JSON message to the board if the socket is open.
  const send = useCallback((payload) => {
    const socket = wsRef.current;
    if (!socket || socket.readyState !== WebSocket.OPEN) return false;
    try {
      socket.send(JSON.stringify(payload));
      return true;
    } catch (error) {
      setLastError(`ESP32 message failed: ${error.message}`);
      return false;
    }
  }, []);

  const disconnect = useCallback(() => {
    setEnabled(false);
    if (reconnectTimerRef.current) {
      clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setStatus('disconnected');
  }, []);

  const connect = useCallback((targetUrl) => {
    // The board's first message syncs the knobs and the switch.
    lastBoardModeRef.current = null;
    lastBoardKnobsRef.current = null;
    setIsSimulating(false);
    setUrl(targetUrl);
    setEnabled(true);
  }, []);

  const startSimulation = useCallback(
    (initialReading, origin = 'sliders') => {
      disconnect();
      setIsSimulating(true);
      applyReading(initialReading || defaultReading, origin);
    },
    [disconnect, applyReading, defaultReading]
  );

  const stopSimulation = useCallback(() => {
    setIsSimulating(false);
  }, []);

  const updateSimulation = useCallback(
    (nextReading) => {
      applyReading(nextReading, 'sliders');
    },
    [applyReading]
  );

  useEffect(() => {
    if (!enabled) return undefined;

    let cancelled = false;

    const open = () => {
      if (cancelled) return;

      setStatus('connecting');
      setLastError(null);

      let socket;
      try {
        socket = new WebSocket(url);
      } catch (err) {
        setStatus('error');
        setLastError(err.message);
        return;
      }
      wsRef.current = socket;

      socket.onopen = () => {
        if (cancelled) return;
        setStatus('connected');
        setLastError(null);
      };

      socket.onmessage = (event) => {
        if (cancelled) return;
        let msg;
        try {
          msg = JSON.parse(event.data);
        } catch {
          setLastError('ESP32 message is not valid JSON.');
          return;
        }

        const boardMode = msg?.mode === 'classical' || msg?.mode === 'quantum' ? msg.mode : null;
        const parsed = parseReading(msg);

        if (parsed?.error) {
          setLastError(parsed.error);
        } else if (parsed?.reading) {
          // Only a real knob movement overrides the screen.
          const knobs = toUnit(parsed.reading);
          const previous = lastBoardKnobsRef.current;
          const moved = !previous || knobs.some((value, i) => Math.abs(value - previous[i]) > KNOB_TOLERANCE);
          if (moved) {
            lastBoardKnobsRef.current = knobs;
            applyReading(parsed.reading, 'esp32');
          }
        }

        // Only a change of the physical switch overrides the screen, so the
        // board repeating its position never undoes a click on the screen.
        if (boardMode && boardMode !== lastBoardModeRef.current) {
          lastBoardModeRef.current = boardMode;
          setModeState(boardMode);
          setModeSource('board');
        }

        if (typeof msg?.action === 'string' && typeof onActionRef.current === 'function') {
          onActionRef.current(msg.action);
        }
      };

      socket.onerror = () => {
        if (cancelled) return;
        setStatus('error');
      };

      socket.onclose = () => {
        if (cancelled) return;
        wsRef.current = null;
        if (enabledRef.current) {
          setStatus('connecting');
          reconnectTimerRef.current = setTimeout(open, RECONNECT_DELAY_MS);
        } else {
          setStatus('disconnected');
        }
      };
    };

    open();

    return () => {
      cancelled = true;
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [enabled, url, applyReading]);

  const activeMode = mode;

  // Called by the on-screen switch.
  const setMode = useCallback((nextMode) => {
    setModeState(nextMode);
    setModeSource('screen');
  }, []);

  return {
    status,
    url,
    enabled,
    isSimulating,
    reading,
    result,
    stagedMatch,
    lastError,
    activeMode,
    modeSource,
    connect,
    disconnect,
    send,
    startSimulation,
    stopSimulation,
    updateSimulation,
    setMode,
    setManualMode: setMode,
  };
}
