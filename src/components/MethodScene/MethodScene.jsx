import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { RAW, UNITS } from '../../data/constants.js';
import { EncodingGraphic, EnergyGraphic } from './MethodGraphics.jsx';
import { useExperience } from '../../context/ExperienceContext.jsx';

const STEPS = [
  {
    id: 'input',
    label: '01 Sensor data',
    title: 'Start with one physical record.',
  },
  {
    id: 'encoding',
    label: '02 Encoding the problem',
    title: 'Represent inputs and dataset dependencies.',
  },
  {
    id: 'evolution',
    label: '03 Quantum processing',
    title: 'Transform the representation.',
  },
  {
    id: 'measurement',
    label: '04 Reading the new features',
    title: 'Read seven observables.',
  },
];

function InputStep({ record }) {
  const readings = [
    { key: 'hoistLoad', label: RAW[0], unit: UNITS[0] },
    { key: 'crowdVib', label: RAW[1], unit: UNITS[1] },
    { key: 'driveTemp', label: RAW[2], unit: UNITS[2] },
    { key: 'cableTension', label: RAW[3], unit: UNITS[3] },
  ];

  return (
    <div className="method-step-content">
      <div className="method-copy">
        <span className="method-kicker">Sample values</span>
        <h2>One record supplies the local inputs.</h2>
        <p>
          The four readings of record #{record.id} become the local inputs of
          the quantum encoding.
        </p>
      </div>
      <div className="method-input-grid">
        {readings.map(({ key, label, unit }) => (
          <div className="method-value-card" key={key}>
            <span>{label}</span>
            <strong>{Number(record.rawSensors[key]).toFixed(1)} {unit}</strong>
            <small>local input</small>
          </div>
        ))}
      </div>
    </div>
  );
}

function EncodingStep({ record }) {
  return (
    <div className="method-step-content">
      <div className="method-copy">
        <span className="method-kicker">Hamiltonian encoding</span>
        <h2>Sample fields and dataset dependencies play different roles.</h2>
        <p>
          Local fields carry the readings of this record. Dependency terms carry
          relationships learned from the whole dataset.
        </p>
      </div>
      <div className="method-encoding-diagram" aria-label="Hamiltonian encoding diagram">
        <EncodingGraphic sensors={record.sensors} />
      </div>
    </div>
  );
}

function EvolutionStep() {
  return (
    <div className="method-step-content">
      <div className="method-copy">
        <span className="method-kicker">Quantum dynamics</span>
        <h2>A digitized counterdiabatic path changes the representation.</h2>
        <p>
          A fast, approximate counterdiabatic evolution mixes the inputs
          non-linearly before measurement, producing new derived features.
        </p>
      </div>
      <div className="method-evolution" aria-label="Evolution diagram">
        <EnergyGraphic />
      </div>
    </div>
  );
}

function MeasurementStep({ observables }) {
  const [selectedKey, setSelectedKey] = useState(observables[0]?.key);
  const selected = observables.find((observable) => observable.key === selectedKey) || observables[0];

  return (
    <div className="method-step-content">
      <div className="method-copy">
        <span className="method-kicker">Saved readout</span>
        <h2>Seven observables are available for this record.</h2>
        <p>
          Values come from Kipu's execution for this record. Select an
          observable to see its qubit or qubit pair.
        </p>
      </div>
      <div className="method-measurement-layout">
        <div className="method-qubit-map" aria-label="Observable qubit map">
          {[0, 1, 2, 3].map((qubit) => {
            const active = selected?.qubits.includes(qubit);
            return (
              <span className={`method-qubit ${active ? 'is-active' : ''}`} key={qubit}>
                q{qubit}
              </span>
            );
          })}
        </div>
        <div className="method-observable-list">
          {observables.map((observable) => (
            <button
              type="button"
              className={`method-observable ${observable.key === selectedKey ? 'is-selected' : ''}`}
              key={observable.key}
              onClick={() => setSelectedKey(observable.key)}
            >
              <span>
                <strong>{observable.key}</strong>
                <small>{observable.type === 'two_body' ? 'two-body' : 'single-body'}</small>
              </span>
              <b>{observable.value.toFixed(6)}</b>
            </button>
          ))}
        </div>
        <div className="method-observable-detail">
          <span className="method-kicker">Selected observable</span>
          <strong>{selected?.pauli}</strong>
          <span>{selected?.key} · qubits {selected?.qubits.join(', ')}</span>
          <small>{selected?.description}</small>
        </div>
      </div>
    </div>
  );
}

export function MethodScene() {
  const { activeRecord, observables } = useExperience();
  const [stepIndex, setStepIndex] = useState(0);
  const step = STEPS[stepIndex];

  return (
    <section className="method-scene">
      <div className="method-heading">
        <div>
          <span className="shell-eyebrow">Inside the method</span>
          <h1>How do we obtain new features from the same signals?</h1>
        </div>
        <span className="method-record-badge">Saved record #{activeRecord.id}</span>
      </div>

      <nav className="method-step-tabs" aria-label="Method subscenes">
        {STEPS.map((item, index) => (
          <button
            type="button"
            className={index === stepIndex ? 'is-selected' : ''}
            key={item.id}
            onClick={() => setStepIndex(index)}
          >
            {item.label}
          </button>
        ))}
      </nav>

      <div className="method-step-header">
        <span className="method-step-title">{step.title}</span>
        <div className="method-pager" role="group" aria-label="Move between method subscenes">
          <button
            type="button"
            className="method-pager-button"
            disabled={stepIndex === 0}
            onClick={() => setStepIndex((index) => Math.max(0, index - 1))}
            aria-label="Previous subscene"
          >
            <ChevronLeft size={22} strokeWidth={2.75} aria-hidden="true" />
          </button>
          <span className="method-pager-dots" aria-label={`Subscene ${stepIndex + 1} of ${STEPS.length}`}>
            {STEPS.map((item, index) => (
              <i key={item.id} className={index === stepIndex ? 'is-active' : ''} />
            ))}
          </span>
          {/* Leaving the section is handled only by the shell's Next button. */}
          <button
            type="button"
            className="method-pager-button"
            disabled={stepIndex === STEPS.length - 1}
            onClick={() => setStepIndex((index) => Math.min(STEPS.length - 1, index + 1))}
            aria-label="Next subscene"
          >
            <ChevronRight size={22} strokeWidth={2.75} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="method-step-panel">
        {step.id === 'input' && <InputStep record={activeRecord} />}
        {step.id === 'encoding' && <EncodingStep record={activeRecord} />}
        {step.id === 'evolution' && <EvolutionStep />}
        {step.id === 'measurement' && <MeasurementStep observables={observables} />}
      </div>
    </section>
  );
}
