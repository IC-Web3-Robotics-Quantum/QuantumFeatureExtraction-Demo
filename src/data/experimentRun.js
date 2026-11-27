/**
 * @file experimentRun.js
 * Metadata of the Kipu Quantum Hub execution that produced the saved quantum
 * features used across the demo. Values come from the Hub execution record
 * (Rimay workflow execution 87ac9c3a, 2026-08-20) and its output data pool.
 * The interstitial scene replays this run; it does not start a new one.
 */

export const EXPERIMENT_RUN = Object.freeze({
  platform: 'Kipu Quantum Hub',
  service: 'Rimay · Quantum Feature Mapping (DQFM)',
  algorithmShort: 'Rimay DQFM',
  backend: 'ibm_aer',
  backendLabel: 'IBM Aer quantum simulator',
  topology: 'ibm_kingston',
  shots: 2000,
  trainRecords: 2000,
  testRecords: 1000,
  sensors: 4,
  observables: 7,
  executedOn: '20 Aug 2026',
  executionId: '87ac9c3a',
});

// Pipeline stages of that execution, in order. `weight` sets each stage's share
// of the progress bar.
export const EXPERIMENT_STAGES = Object.freeze([
  {
    id: 'upload',
    title: 'Uploading telemetry to Kipu Quantum Hub',
    detail: '3,000 records × 4 sensor channels into a secure data pool',
    weight: 1,
  },
  {
    id: 'encode',
    title: 'Encoding each record into a spin Hamiltonian',
    detail: 'Sensor values as local fields, dataset dependencies as couplings',
    weight: 1.2,
  },
  {
    id: 'transpile',
    title: 'Mapping circuits to the IBM Kingston qubit layout',
    detail: 'Correlations chosen from the processor’s native connectivity',
    weight: 1,
  },
  {
    id: 'evolve',
    title: 'Running digitized counterdiabatic evolution',
    detail: 'IBM Aer quantum simulator · 2,000 shots per circuit',
    weight: 2,
  },
  {
    id: 'measure',
    title: 'Measuring quantum observables',
    detail: '4 single-qubit ⟨Zᵢ⟩ + 3 two-qubit ⟨ZᵢZⱼ⟩ per record',
    weight: 1.3,
  },
  {
    id: 'deliver',
    title: 'Delivering the new feature vectors',
    detail: '7 quantum features per record, ready for the classifier',
    weight: 0.8,
  },
]);
