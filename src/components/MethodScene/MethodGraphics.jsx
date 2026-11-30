/**
 * @file MethodGraphics.jsx
 * Explanatory SVG graphics for the Method scene.
 *
 * - EncodingGraphic: the active record's four normalized readings become the
 *   local fields of four qubits (real values); the coupling edges stand for
 *   dataset-level dependency terms and carry no numbers, because the PoC's
 *   exact coupling topology and coefficients are not available.
 * - EnergyGraphic: an illustrative energy-level diagram of the digitized
 *   counterdiabatic evolution (paper, Sec. III). Curves are schematic, not data.
 */

import { RAW } from '../../data/constants.js';
import './MethodGraphics.css';

const SENSOR_Y = [45, 105, 165, 225];
// Qubits stacked level with their sensor, so each reading flows straight across.
const QUBIT_POS = SENSOR_Y.map((y) => ({ x: 330, y: y + 4 }));
const PAIRS = [[0, 1], [1, 2], [2, 3], [0, 2], [1, 3], [0, 3]];

// Coupling drawn as an arc to the right of the qubit column; wider arcs for
// qubits further apart so all six pairs stay readable.
function couplingArc(a, b) {
  const pa = QUBIT_POS[a];
  const pb = QUBIT_POS[b];
  const reach = 22 + 34 * (b - a);
  return `M ${pa.x + 22} ${pa.y} C ${pa.x + 22 + reach} ${pa.y}, ${pb.x + 22 + reach} ${pb.y}, ${pb.x + 22} ${pb.y}`;
}
function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

const SENSOR_COLORS = ['#00DFED', '#FF7A00', '#FF7A00', '#19A3FC'];

export function EncodingGraphic({ sensors }) {
  return (
    <svg className="mg-svg" viewBox="0 0 520 290" role="img" aria-label="Four sensor readings become the local fields of four qubits; couplings come from the dataset">
      {/* Coupling edges: dataset dependency terms */}
      {PAIRS.map(([a, b], index) => (
        <path
          key={`${a}-${b}`}
          className="mg-coupling"
          style={{ animationDelay: `${index * 0.35}s` }}
          d={couplingArc(a, b)}
        />
      ))}

      {sensors.map((value, index) => {
        const y = SENSOR_Y[index];
        const q = QUBIT_POS[index];
        const width = Math.max(4, value * 110);
        return (
          <g key={RAW[index]}>
            {/* Sensor reading bar (normalized 0..1) */}
            <text className="mg-label" x="14" y={y - 8}>{RAW[index]}</text>
            <rect className="mg-bar-track" x="14" y={y} width="110" height="8" rx="4" />
            <rect x="14" y={y} width={width} height="8" rx="4" fill={SENSOR_COLORS[index]} />
            <text className="mg-value" x="132" y={y + 8}>{value.toFixed(2)}</text>

            {/* Flow from reading to its qubit */}
            <path
              className="mg-flow"
              style={{ animationDelay: `${index * 0.25}s` }}
              d={`M 172 ${q.y} L ${q.x - 26 - value * 6} ${q.y}`}
            />

            {/* Qubit with local-field halo sized by the reading */}
            <circle className="mg-field" cx={q.x} cy={q.y} r={24 + value * 6} style={{ animationDelay: `${index * 0.3}s` }} />
            <circle className="mg-qubit" cx={q.x} cy={q.y} r="22" />
            <text className="mg-qubit-label" x={q.x} y={q.y + 5}>q{index}</text>
          </g>
        );
      })}

      <g className="mg-legend">
        <circle cx="20" cy="276" r="6" className="mg-field-legend" />
        <text x="32" y="280">local field = this record’s reading</text>
        <line x1="260" y1="276" x2="280" y2="276" className="mg-coupling-legend" />
        <text x="286" y="280">coupling = dataset dependency</text>
      </g>
    </svg>
  );
}

// Schematic two-level spectrum with an avoided crossing at t = 0.55.
const PLOT = { x0: 60, x1: 480, y0: 40, y1: 230 };
const STEPS = 6;

function levels(t) {
  const a = 2.2 * (t - 0.55);
  const gap = 0.32;
  const e = Math.sqrt(a * a + gap * gap);
  return { ground: -e, excited: e };
}

function toXY(t, energy) {
  const x = PLOT.x0 + t * (PLOT.x1 - PLOT.x0);
  // energy range roughly [-1.35, 1.35]
  const y = PLOT.y0 + ((1.35 - energy) / 2.7) * (PLOT.y1 - PLOT.y0);
  return [x, y];
}

function curvePath(key) {
  const points = [];
  for (let i = 0; i <= 60; i++) {
    const t = i / 60;
    const [x, y] = toXY(t, levels(t)[key]);
    points.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return points.join(' ');
}

const GROUND_PATH = curvePath('ground');
const EXCITED_PATH = curvePath('excited');
const [JUMP_X, JUMP_Y0] = toXY(0.55, levels(0.55).ground);
const [, JUMP_Y1] = toXY(0.55, levels(0.55).excited);
const [END_X, END_Y] = toXY(1, levels(1).ground);

export function EnergyGraphic() {
  const still = prefersReducedMotion();
  return (
    <svg className="mg-svg" viewBox="0 0 520 290" role="img" aria-label="Energy levels during the evolution: counterdiabatic driving keeps the system on the low-energy path">
      {/* Axes */}
      <line className="mg-axis" x1={PLOT.x0} y1={PLOT.y1 + 10} x2={PLOT.x1 + 10} y2={PLOT.y1 + 10} />
      <line className="mg-axis" x1={PLOT.x0 - 10} y1={PLOT.y0 - 10} x2={PLOT.x0 - 10} y2={PLOT.y1 + 10} />
      <text className="mg-axis-label" x={PLOT.x1 + 10} y={PLOT.y1 + 28} textAnchor="end">evolution time →</text>
      <text className="mg-axis-label" x="16" y={PLOT.y0 - 18}>energy</text>

      {/* Digitized steps */}
      {Array.from({ length: STEPS - 1 }, (_, i) => {
        const x = PLOT.x0 + ((i + 1) / STEPS) * (PLOT.x1 - PLOT.x0);
        return <line key={i} className="mg-step" x1={x} y1={PLOT.y0 - 6} x2={x} y2={PLOT.y1 + 10} />;
      })}
      <text className="mg-step-label" x={PLOT.x0 + 4} y={PLOT.y1 + 28}>digitized steps</text>

      {/* Energy levels */}
      <path className="mg-excited" d={EXCITED_PATH} />
      <path className="mg-ground" d={GROUND_PATH} />
      <text className="mg-curve-label" x={PLOT.x1 - 4} y={toXY(1, levels(1).excited)[1] - 10} textAnchor="end">higher-energy state</text>
      <text className="mg-curve-label is-ground" x={toXY(0.18, 0)[0]} y={toXY(0.18, levels(0.18).ground)[1] + 24}>low-energy path</text>

      {/* Without help: a fast change makes the system jump */}
      <line className="mg-jump" x1={JUMP_X} y1={JUMP_Y0 - 6} x2={JUMP_X} y2={JUMP_Y1 + 10} />
      <polygon className="mg-jump-head" points={`${JUMP_X - 5},${JUMP_Y1 + 12} ${JUMP_X + 5},${JUMP_Y1 + 12} ${JUMP_X},${JUMP_Y1 + 3}`} />

      {/* With counterdiabatic driving: the state follows the low-energy path */}
      {still ? (
        <circle className="mg-state" cx={END_X} cy={END_Y} r="7" />
      ) : (
        <>
          <circle className="mg-state-glow" r="13">
            <animateMotion dur="5s" repeatCount="indefinite" path={GROUND_PATH} />
          </circle>
          <circle className="mg-state" r="7">
            <animateMotion dur="5s" repeatCount="indefinite" path={GROUND_PATH} />
          </circle>
        </>
      )}

      {/* Measurement at the end */}
      <circle className="mg-measure" cx={END_X} cy={END_Y} r="10" />
      <text className="mg-measure-label" x={END_X + 10} y={END_Y + 26} textAnchor="end">measure ⟨Z⟩, ⟨ZZ⟩</text>

      <g className="mg-legend">
        <circle cx="76" cy="276" r="6" className="mg-state" />
        <text x="88" y="280">with counterdiabatic driving: stays on track</text>
        <line x1="330" y1="276" x2="350" y2="276" className="mg-jump" />
        <text x="356" y="280">without it: fast changes jump</text>
      </g>
    </svg>
  );
}
