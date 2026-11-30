import { LIMIT_STORY } from '../../data/limitStory.js';
import './LimitScene.css';

// Plateau curve in a 900×420 viewBox: steep rise, then flat.
const CURVE = 'M 70 372 C 160 350, 220 260, 300 214 C 360 180, 400 150, 470 142 C 560 134, 640 132, 700 131';
const RAW_POINT = { x: 96, y: 362 };
const CUMULATIVE_POINT = { x: 300, y: 214 };
const PLATEAU_END = { x: 700, y: 131 };

export function LimitScene() {
  const { points, caseNote } = LIMIT_STORY;

  return (
    <section className="limit-scene">
      <div className="limit-heading">
        <span className="shell-eyebrow">{LIMIT_STORY.eyebrow}</span>
        <h1>{LIMIT_STORY.title}</h1>
      </div>

      <div className="limit-chart">
        <svg viewBox="0 0 900 430" role="img" aria-label="Predictive performance rises with pipeline effort and then plateaus; a DQFM layer on the data is the next step">
          {/* Axes */}
          <line className="limit-axis" x1="50" y1="390" x2="860" y2="390" />
          <line className="limit-axis" x1="50" y1="390" x2="50" y2="30" />
          <polygon className="limit-axis-head" points="860,385 870,390 860,395" />
          <polygon className="limit-axis-head" points="45,30 50,20 55,30" />
          <text className="limit-axis-label" x="455" y="420" textAnchor="middle">{LIMIT_STORY.axisX}</text>
          <text className="limit-axis-label" x="28" y="210" textAnchor="middle" transform="rotate(-90 28 210)">{LIMIT_STORY.axisY}</text>

          {/* Classical curve and plateau */}
          <path className="limit-curve" d={CURVE} pathLength="1" />

          {/* Next step: DQFM layer on the data */}
          <path className="limit-next" d={`M ${PLATEAU_END.x} ${PLATEAU_END.y} L 828 62`} />
          <polygon className="limit-next-head" points="836,56 820,58 830,70" />
          <text className="limit-next-label" x="860" y="44" textAnchor="end">{LIMIT_STORY.nextStep}</text>

          {/* Labeled points (real values) */}
          <circle className="limit-point" cx={RAW_POINT.x} cy={RAW_POINT.y} r="7" />
          <text className="limit-point-title" x={RAW_POINT.x + 46} y={RAW_POINT.y - 22}>{points[0].label}</text>
          <text className="limit-point-metric" x={RAW_POINT.x + 46} y={RAW_POINT.y}>{points[0].metric}</text>

          <circle className="limit-point is-late" cx={CUMULATIVE_POINT.x} cy={CUMULATIVE_POINT.y} r="7" />
          <text className="limit-point-title is-late" x={CUMULATIVE_POINT.x - 180} y={CUMULATIVE_POINT.y - 66}>{points[1].label}</text>
          <text className="limit-point-metric is-late" x={CUMULATIVE_POINT.x - 180} y={CUMULATIVE_POINT.y - 42}>{points[1].metric}</text>

          {/* Plateau annotation */}
          <text className="limit-plateau" x="500" y="186">
            <tspan x="500">Classical plateau: more complex</tspan>
            <tspan x="500" dy="22">models stop helping</tspan>
          </text>
        </svg>

        <aside className="limit-case">
          <strong>{caseNote.client}:</strong> {caseNote.text}
        </aside>
      </div>

      <p className="limit-footnote">{LIMIT_STORY.footnote}</p>
    </section>
  );
}
