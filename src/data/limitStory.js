/**
 * @file limitStory.js
 * Content of the "The limit" scene, taken from the NTT DATA × Kipu Quantum deck
 * (September 2026, slide "02 · The limit").
 *
 * The two ROC-AUC points come from the client's real machine data (logistic
 * regression, mean over 7 machines), not from the synthetic demo dataset. The
 * rest of the curve is illustrative and not to scale, as the footnote states.
 */

export const LIMIT_STORY = Object.freeze({
  eyebrow: 'The limit',
  title: 'Better models stopped helping. What is left to improve?',
  points: Object.freeze([
    { id: 'raw', label: 'Raw features', metric: 'ROC-AUC 0.49' },
    { id: 'cumulative', label: 'Cumulative features', metric: 'ROC-AUC 0.73' },
  ]),
  plateau: 'Classical plateau: more complex models stop helping',
  caseNote: Object.freeze({
    // Never name the client in the demo: it is publicly accessible.
    client: 'Client case',
    text: 'ARIMA with 2 cumulative features in production; Random Forest and XGBoost showed no clear gains.',
  }),
  nextStep: '+ DQFM layer on the data',
  axisX: 'Effort on the ML pipeline (features, models, tuning)',
  axisY: 'Predictive performance',
  footnote: 'Illustrative, not to scale, except the two labeled points. ROC-AUC: Logistic Regression, mean over 7 machines.',
});
