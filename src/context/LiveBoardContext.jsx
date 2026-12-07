/**
 * @file LiveBoardContext.jsx
 * Keeps the ESP32 control board connected across every route, not only the Lab,
 * so its "Run experiment" button and alert light work on any screen.
 *
 * - Board readings feed the shared experience state (setRequestedReading).
 * - `{ action: 'run' }` opens the experiment scene, which replays the saved
 *   Kipu Quantum Hub run; it never starts a new quantum execution.
 * - `{ action: 'next' }` / `{ action: 'back' }` (rear buttons, for the presenter)
 *   follow the same order as the on-screen stepper.
 * - The alert state is pushed to the board whenever it changes, so the light
 *   follows the active record and mode however they were changed.
 */

import { createContext, useCallback, useContext, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { nextPath, previousPath } from '../data/guidedFlow.js';
import { useLiveBoard } from '../hooks/useLiveBoard.js';
import { useExperience } from './ExperienceContext.jsx';

const LiveBoardContext = createContext(null);

export function LiveBoardProvider({ children }) {
  const exp = useExperience();
  const navigate = useNavigate();
  const location = useLocation();
  // Read the current screen at press time without rebuilding the handler.
  const pathnameRef = useRef(location.pathname);
  pathnameRef.current = location.pathname;

  const handleAction = useCallback(
    (action) => {
      if (action === 'run') {
        // A fresh location key restarts the replay even if it is already open.
        navigate('/experiment', { state: { trigger: 'board' } });
      } else if (action === 'next') {
        navigate(nextPath(pathnameRef.current));
      } else if (action === 'back') {
        navigate(previousPath(pathnameRef.current));
      }
    },
    [navigate]
  );

  const liveBoard = useLiveBoard(exp.setRequestedReading, { onAction: handleAction });
  const { send, status, activeMode } = liveBoard;
  const { classicalAlert, quantumAlert } = exp;
  const alert = activeMode === 'classical' ? classicalAlert : quantumAlert;

  useEffect(() => {
    if (status !== 'connected') return;
    send({ classicalAlert, quantumAlert, activeMode, alert });
  }, [send, status, classicalAlert, quantumAlert, activeMode, alert]);

  return <LiveBoardContext.Provider value={liveBoard}>{children}</LiveBoardContext.Provider>;
}

export function useLiveBoardContext() {
  const context = useContext(LiveBoardContext);
  if (!context) {
    throw new Error('[useLiveBoardContext] must be used within a <LiveBoardProvider>');
  }
  return context;
}
