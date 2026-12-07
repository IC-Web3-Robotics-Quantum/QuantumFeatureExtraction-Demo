import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Check } from 'lucide-react';
import { EXPERIMENT_RUN, EXPERIMENT_STAGES } from '../../data/experimentRun.js';
import './ExperimentRunScene.css';

const TOTAL_MS = 9000;
const TOTAL_RECORDS = EXPERIMENT_RUN.trainRecords + EXPERIMENT_RUN.testRecords;
const TOTAL_WEIGHT = EXPERIMENT_STAGES.reduce((sum, stage) => sum + stage.weight, 0);

// Progress (0..1) at which each stage ends.
const STAGE_ENDS = EXPERIMENT_STAGES.reduce((ends, stage) => {
  const previous = ends.length ? ends[ends.length - 1] : 0;
  ends.push(previous + stage.weight / TOTAL_WEIGHT);
  return ends;
}, []);

function prefersReducedMotion() {
  return typeof window !== 'undefined'
    && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

// Ease-in-out so the bar starts and lands smoothly.
function ease(t) {
  return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
}

export function ExperimentRunScene() {
  const [progress, setProgress] = useState(() => (prefersReducedMotion() ? 1 : 0));
  const [runKey, setRunKey] = useState(0);
  // A new location key (e.g. the board's Run button pressed again) restarts the replay.
  const location = useLocation();

  // Arriving from the bottom of Method: start the scene at the top.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setProgress(1);
      return undefined;
    }
    setProgress(0);
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / TOTAL_MS);
      setProgress(ease(t));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [runKey, location.key]);

  const done = progress >= 1;
  const activeIndex = useMemo(() => {
    const index = STAGE_ENDS.findIndex((end) => progress < end);
    return index === -1 ? EXPERIMENT_STAGES.length : index;
  }, [progress]);

  // Records advance with the upload-to-measure stages, not the whole bar.
  const measuredFraction = Math.min(1, progress / STAGE_ENDS[STAGE_ENDS.length - 2]);
  const recordsDone = Math.round(TOTAL_RECORDS * measuredFraction);
  const percent = Math.round(progress * 100);

  return (
    <section className={`run-scene ${done ? 'is-done' : ''}`}>
      <div className="run-heading">
        <span className="shell-eyebrow">Kipu Quantum Hub · quantum experiment</span>
        <h1>{done ? 'New quantum features ready.' : 'Running the quantum feature mapping…'}</h1>
      </div>

      <div className="run-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label="Experiment progress">
        <div className="run-progress-track">
          <div className="run-progress-fill" style={{ width: `${percent}%` }} />
        </div>
        <div className="run-progress-meta">
          <strong>{percent}%</strong>
          <span>{recordsDone.toLocaleString('en-US')} / {TOTAL_RECORDS.toLocaleString('en-US')} records mapped</span>
        </div>
      </div>

      <div className="run-body">
        <ol className="run-stages">
          {EXPERIMENT_STAGES.map((stage, index) => {
            const state = index < activeIndex ? 'is-complete' : index === activeIndex ? 'is-active' : 'is-pending';
            return (
              <li key={stage.id} className={`run-stage ${state}`}>
                <span className="run-stage-icon" aria-hidden="true">
                  {state === 'is-complete' ? <Check size={16} strokeWidth={3} /> : index + 1}
                </span>
                <div>
                  <strong>{stage.title}</strong>
                  <small>{stage.detail}</small>
                </div>
              </li>
            );
          })}
        </ol>

        <dl className="run-specs">
          <div><dt>Platform</dt><dd>{EXPERIMENT_RUN.platform}</dd></div>
          <div><dt>Algorithm</dt><dd>{EXPERIMENT_RUN.algorithmShort}</dd></div>
          <div><dt>Backend</dt><dd>{EXPERIMENT_RUN.backendLabel}</dd></div>
          <div><dt>Qubit layout</dt><dd>IBM Kingston</dd></div>
          <div><dt>Shots per circuit</dt><dd>{EXPERIMENT_RUN.shots.toLocaleString('en-US')}</dd></div>
          <div><dt>Output</dt><dd>{EXPERIMENT_RUN.sensors} → {EXPERIMENT_RUN.observables} features</dd></div>
        </dl>
      </div>

      <div className="run-footer">
        <div className="run-actions">
          {done ? (
            <>
              <button type="button" className="shell-nav-button" onClick={() => setRunKey((key) => key + 1)}>
                Replay
              </button>
              <Link className="shell-nav-button shell-nav-button-primary" to="/features">
                See what changed
              </Link>
            </>
          ) : (
            <Link className="shell-nav-button" to="/features">Skip</Link>
          )}
        </div>
      </div>
    </section>
  );
}
