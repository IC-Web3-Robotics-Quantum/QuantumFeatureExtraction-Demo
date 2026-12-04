# Technical script · 10 minutes

**Audience:** AI engineers, ML specialists, data scientists.
**Goal:** the full technical story: problem framing, the physics of the feature
map at the level of the paper, the execution details, the evaluation protocol,
and an explicit statement of scope. Same story as every other script.

---

### 0:00 – 0:45 · Opening
**[SCREEN]** Welcome → *Discover the technology*.

> "What I'm going to show is quantum feature engineering. We don't train a
> quantum model and we don't replace yours. We use a quantum dynamical system
> to generate new features from the existing ones, and we evaluate them with
> standard, paired, corrected statistics. I'll be explicit about what the
> evidence supports and what it doesn't."

### 0:45 – 1:45 · Problem framing
**[SCREEN]** Challenge. Show the four sensors and one curated case.

> "Setting: predictive maintenance on an electric rope shovel. Four channels:
> hoist load in kN, crowd vibration in mm/s, drive temperature in °C, cable
> tension in MPa. Binary target: normal versus deviation.
>
> The hard part is that the signal sits in interactions between channels, not
> in any single marginal. A linear detector on raw channels cannot represent
> that unless someone hand-engineers the interaction terms."

### 1:45 – 2:45 · The plateau
**[SCREEN]** The limit.

> "On the client's real data, logistic regression on raw features gave ROC-AUC
> 0.49, chance level. Cumulative features took it to 0.73. Random Forest and
> XGBoost showed no clear gains, and production runs an ARIMA-style model with
> two cumulative features. Everything between those two labelled points is
> illustrative.
>
> When model capacity stops paying off, the remaining lever is the
> representation. That's the slot this method targets: a feature layer, not a
> model."

### 2:45 – 5:15 · The feature map
**[SCREEN]** Method, tab by tab.

> **Encoding.** "The method is Digitized Counterdiabatic Quantum Feature
> Mapping, by Kipu Quantum, arXiv 2510.13807, published as *Digitized
> Counterdiabatic Quantum Feature Extraction*. Each record is min-max scaled and
> embedded into a k-local spin-glass Hamiltonian:
>
> H(x) = Σᵢ xᵢ σᶻᵢ + Σₖ Σ_{S ∈ G⁽ᵏ⁾} c_S Πᵢ∈S σᶻᵢ
>
> The xᵢ are longitudinal local fields, so they change per sample. The c_S are
> dataset-level coefficients: in this configuration, pairwise mutual
> information estimated on the training set. That split matters: per-sample
> information enters as fields, distributional structure enters as couplings.
> The hypergraph G defines which subsets are coupled and is compiled onto the
> native coupling map of the target device."
>
> **Evolution.** "The encoding Hamiltonian is the endpoint of an adiabatic
> schedule, H_ad(t) = A(t)Hᵢ + B(t)H(x). On top of it, a first-order
> counterdiabatic term: the adiabatic gauge potential approximated with a
> nested commutator, A = iα[H_ad, ∂ₜH_ad]. The evolution is Trotterized. In the
> impulse regime the counterdiabatic term dominates and a very shallow circuit
> suffices.
>
> Two points engineers usually ask about. First, the goal is not the ground
> state: the counterdiabatic term keeps the evolution near low-energy
> subspaces, which helps fidelity, while the residual non-adiabatic
> transitions are what create non-linear mixing of the inputs. Second, the
> diagram on screen is a schematic energy spectrum, not a trace of this run."
>
> **Readout.** "We measure in the computational basis and estimate expectation
> values: four single-body ⟨Zᵢ⟩ and three two-body ⟨ZᵢZⱼ⟩, pairs 0-1, 1-2 and
> 1-3. The pairs come from the processor's native topology, chosen by the
> extractor, so the readout graph does not equal the coupling graph. Values lie
> in minus one to one; a ⟨ZZ⟩ correlation is not evidence of entanglement and
> not a probability."

### 5:15 – 6:00 · Execution
**[SCREEN]** Next → experiment bar.

> "Executed on Kipu Quantum Hub through the Rimay service, fit_transform mode:
> backend ibm_aer, circuits transpiled to the ibm_kingston layout, 2,000 shots,
> one run. With 2,000 shots the standard error on each expectation value is
> around 0.02. Data: a synthetic digital twin, 2,000 training and 1,000 test
> records, training prevalence 25.7 percent. The screen replays that
> execution; nothing quantum runs live in the demo."

### 6:00 – 7:00 · Representation analysis
**[SCREEN]** Features: Matrices, Scatter, Separability, Dimensions.

> "The raw channels are almost uncorrelated, mean absolute correlation around
> 0.02. The seven observables are strongly structured, around 0.33. That
> structure is induced by the dynamics and the couplings, not present in the
> inputs as linear correlation.
>
> Separability shows the Fisher discriminant ratio per observable. corr_1_2
> dominates by an order of magnitude. Read it as marginal separability, not
> SHAP, not causal attribution. And 4 to 7 to 11 columns is a shape, not a
> performance argument."

### 7:00 – 8:30 · Evaluation
**[SCREEN]** Results; open the PR-curves image.

> "Protocol: RepeatedStratifiedKFold 5 by 3, seed 7, built once and shared by
> every arm, so every contrast is paired. 1,600 train and 400 test rows per
> fold. Detector frozen: StandardScaler plus logistic regression, C equal to 1,
> max_iter 2,000. Metrics per fold: Average Precision, and precision at recall
> 0.90, defined as max precision over PR points with recall at least 0.90.
>
> Results: raw AP 34.5 percent, quantum-only 68.1, hybrid 72.8. Chance AP is
> the prevalence, 25.7, so raw is barely informative under this detector.
> Hybrid minus raw: plus 38.3 percentage points of AP, and plus 12.9 points of
> precision at 90 percent recall, 26.0 to 39.0.
>
> Inference: Nadeau-Bengio corrected paired t-test, because CV folds share
> training rows and a naive paired t would be anti-conservative, with Holm
> correction over the two endpoints of this family. Both confirmed, p-Holm
> below 10⁻⁸ for AP."

### 8:30 – 9:15 · Per-record view
**[SCREEN]** Lab → move sliders, then *Case #36*.

> "The Lab is a lookup, not inference. Slider or ESP32 input is normalized with
> the same scaler and snapped to the nearest saved record by Euclidean distance;
> scores and observables are read from that record. Case 36 is a labelled
> deviation the classical detector scores just under its operating threshold
> and the quantum detector flags. Thresholds are an illustrative operating
> point at about 90 percent recall on the saved cases."

### 9:15 – 10:00 · Scope and next experiment
> "What this shows: under a fixed linear detector, adding the quantum
> observables lifts detection substantially, with paired, corrected
> statistics.
>
> What it does not show: quantum advantage. The features are a deterministic
> function of the inputs, so by the data-processing inequality they add no new
> information; they make existing structure accessible to a weak learner. The
> dataset is synthetic and authored so that a linear model needs an
> interaction term, and there is one extraction at a finite shot budget.
>
> Next: the client's real data, the hybrid representation fed to non-linear
> detectors, and a head-to-head against the production model. That's where we
> find out whether the plateau moves."

---

*≈ 930 spoken words (about 7 minutes of speech); the rest is screen time on the Method tabs, the PR curves and the Lab.*

## Likely questions

- **"Gradient boosting on raw already does this, right?"** On this synthetic
  set, yes: a non-linear model on raw channels captures the planted interaction,
  and the quantum columns derive from the same channels. That is exactly why the
  claim is scoped to a fixed detector, and why the real-data run includes
  non-linear detectors on the hybrid representation.
- **"Is the gain just extra dimensionality?"** A searched-subset comparison
  against a matched-width classical kernel expansion (Nyström) showed no
  significant difference. We report the fixed-representation contrast, which
  is the one the protocol was designed to test.
- **"Shot noise and extraction variance?"** Fold variance is handled by the
  protocol; extraction-seed and shot variance are not bounded by a single run.
- **"Why not real hardware?"** The paper ran on IBM's 156-qubit ibm_kingston.
  For this PoC, ibm_aer gives a noise-free, reproducible baseline; hardware runs
  are a later step.
