# Technical script · 5 minutes

**Audience:** AI engineers, ML specialists, data scientists.
**Goal:** a precise, defensible account of what the feature map is, how the
benchmark was run, and what the result does and does not show. Same story as
the executive version, denser.

---

### 0:00 – 0:30 · Opening
**[SCREEN]** Welcome → *Discover the technology*.

> "This is a quantum feature-engineering experiment, not a quantum classifier.
> The question is narrow: can a quantum-generated representation lift a fixed
> downstream model on an industrial anomaly-detection task?"

### 0:30 – 1:10 · Problem and plateau
**[SCREEN]** Challenge, then The limit.

> "Four sensor channels from an electric rope shovel, binary label: normal or
> deviation. On the client's real data, logistic regression on raw channels gave
> ROC-AUC 0.49; cumulative features lifted it to 0.73; Random Forest and
> XGBoost added no clear gain. Classic plateau: the bottleneck is the
> representation, not model capacity."

### 1:10 – 2:30 · The feature map
**[SCREEN]** Method: tabs 02, 03, 04.

> "The method is Kipu's Digitized Counterdiabatic Quantum Feature Mapping,
> arXiv 2510.13807. Each min-max-scaled record x becomes a spin-glass
> Hamiltonian: the x_i are longitudinal local fields on σᶻ, and the k-body
> coupling coefficients c_S are dataset-level statistics, mutual information
> estimated on the training set. So fields are per sample, couplings are per
> dataset.
>
> The evolution uses an adiabatic Hamiltonian plus a first-order counterdiabatic
> term, the adiabatic gauge potential built from a nested commutator, in the
> impulse regime, digitized into Trotter steps. It suppresses non-adiabatic
> transitions only partially, and that residual mixing is what produces the
> non-linear features.
>
> The readout is expectation values: four ⟨Zᵢ⟩ and three ⟨ZᵢZⱼ⟩. Seven features
> per record. The pairs, 0-1, 1-2 and 1-3, follow the processor's native
> connectivity rather than a fixed chain."

### 2:30 – 3:00 · The run
**[SCREEN]** Next → experiment bar.

> "Run on Kipu Quantum Hub with the Rimay service: ibm_aer simulator,
> transpiled to the ibm_kingston layout, 2,000 shots per circuit, so roughly
> ±0.02 sampling error per observable. 2,000 training and 1,000 test records,
> synthetic digital twin. The demo replays that run."

### 3:00 – 4:15 · Benchmark
**[SCREEN]** Features → Separability; then Results.

> "Protocol: RepeatedStratifiedKFold, 5 by 3, seed 7, one split reused by every
> arm, so all contrasts are paired. Fixed detector: StandardScaler plus
> logistic regression, C equal to 1.
>
> Average Precision: raw 34.5 percent, quantum-only 68.1, hybrid, 4 plus 7
> columns, 72.8. Note the baseline: prevalence is 25.7 percent, so raw is
> barely above chance. Hybrid minus raw is plus 38.3 percentage points, and
> precision at 90 percent recall goes from 26.0 to 39.0. Both endpoints are
> tested with a Nadeau-Bengio corrected paired t-test and Holm correction:
> confirmed."

### 4:15 – 4:40 · Per-case view
**[SCREEN]** Lab → *Case #36*.

> "Per-record scores are precomputed. The Lab snaps any slider input to the
> nearest saved record; no inference runs in the browser. Case 36 is a labelled
> deviation that the classical detector scores just below its threshold and the
> quantum detector flags."

### 4:40 – 5:00 · Scope and next step
> "Scope: synthetic data, a fixed linear detector, one extraction, and no
> quantum-advantage claim, since the features are a deterministic function of
> the inputs. The next experiment is the client's real data against their
> production model, with non-linear detectors on the hybrid representation."

---

*≈ 415 spoken words (about 3 minutes of speech); the rest is screen time and showing the charts.*

## Likely questions

- **"Does it beat gradient boosting?"** Not tested as an endpoint. On this
  synthetic set, a non-linear model on raw channels already captures the
  planted interaction, and the quantum columns are a function of those same
  channels. The measured claim is about a fixed, interpretable detector; the
  non-linear comparison on real data is the next experiment.
- **"Is the selected-feature result fair?"** Feature selection was nested inside
  the folds; a matched-width classical kernel control showed no significant
  difference. That is why we report the fixed-representation contrast only.
- **"Fisher scores?"** Marginal separability per observable (Fisher discriminant
  ratio), not SHAP and not causal importance.
