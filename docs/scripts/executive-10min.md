# Executive script · 10 minutes

**Audience:** C-levels, client managers, business leaders.
**Goal:** same story as the 5-minute version, with room to explain *why* it
works, to show the experiment in more depth, and to close on a concrete next
step. Technical terms appear once, each with a one-line plain meaning.

---

### 0:00 – 0:45 · Opening
**[SCREEN]** Welcome → *Touch to explore* → *Discover the technology*.

> "In mining, equipment downtime is one of the biggest invisible costs. A
> shovel that stops unexpectedly halts the whole chain behind it. Most
> companies already have data and models to predict failures. The problem is
> that, at some point, those models stop getting better.
>
> Today I'll walk you through how NTT DATA, together with Kipu Quantum, is
> testing a different path: instead of building a bigger model, we use quantum
> computing to give the model better information."

### 0:45 – 2:00 · The challenge
**[SCREEN]** Challenge. Tap the four sensors; pick a curated case.

> "This is our scenario: an electric rope shovel with four sensors. Hoist load,
> how much the bucket is lifting. Crowd vibration, how much the arm shakes when
> it digs. Drive temperature. And cable tension.
>
> *(tap a case)* Each record is one moment in the life of the machine: four
> numbers and a label, normal or deviation. What makes this hard is that the
> warning sign is rarely in one number. It lives in the *interaction*: high
> vibration is fine at low load, and worrying at high load with rising
> temperature. People call this non-linear behaviour, and it is where simple
> models go blind."

### 2:00 – 3:15 · The limit
**[SCREEN]** The limit. Let the curve draw, then point at each label.

> "This chart comes from the client's real machine data. With raw sensor data,
> their model reached a ROC-AUC of 0.49. That is the same as flipping a coin.
> Their data scientists did the right thing: they engineered better features,
> cumulative ones, and reached 0.73.
>
> Then the curve flattens. They tried Random Forest and XGBoost, two of the
> most powerful classical techniques, and found no clear gain. Today, in
> production, they run a time-series model with two cumulative features.
>
> *(pause)* This plateau is common across industries. And it raises a strategic
> question: if more complex models don't help, what is left to improve? Our
> hypothesis is the dotted line: add a quantum layer *on the data*, not on the
> model."

### 3:15 – 5:15 · The method
**[SCREEN]** Method, tab by tab.

> **01 · Sensor data.** "We start from one record: four real readings."
>
> **02 · Encoding the problem.** "Kipu's method, Digitized Counterdiabatic
> Quantum Feature Mapping, first translates the record into the language of a
> quantum computer. Each sensor becomes a qubit, the basic unit of quantum
> information. The reading sets how strongly that qubit is pushed, the bar and
> halo you see. And the relationships between sensors, learned from the whole
> dataset, become connections between qubits. Physicists call this structure a
> Hamiltonian: the energy rules of the system."
>
> **03 · Quantum processing.** "Then the system evolves. Think of it as moving
> the qubits along an energy landscape. If you move too fast, the system
> jumps and loses the information; that's the orange arrow. Kipu's
> *counterdiabatic* technique is a shortcut that lets us move fast while
> staying on track. Along the way, the qubits mix the four signals in a way
> that would be very hard to reproduce with a classical formula."
>
> **04 · Reading the new features.** "Finally we measure. Each qubit, and some
> pairs of qubits, return a number between minus one and one. Four individual
> values and three pair correlations: seven new features per record, coming
> from the same four sensors."

### 5:15 – 6:00 · The experiment
**[SCREEN]** Next → experiment bar.

> "This is not a drawing. We ran the full pipeline on Kipu Quantum Hub. Three
> thousand records were uploaded, encoded, mapped to the qubit layout of IBM's
> Kingston processor and executed on IBM's quantum simulator, with two thousand
> measurements per circuit. What you see is the replay of that run."

### 6:00 – 7:15 · What changed
**[SCREEN]** Features: Matrices, then Separability.

> "On the left, the four original sensors barely relate to each other. On the
> right, the seven quantum features show rich structure: the quantum process
> has surfaced relationships that were hidden. *(Separability tab)* And one of
> them, a two-qubit correlation, separates normal from deviation cases far
> better than any of the others."

### 7:15 – 8:30 · The result
**[SCREEN]** Results.

> "Now the business question: does it detect better? We kept the same simple
> model, a logistic regression, and changed only its inputs.
>
> With the four sensors, Average Precision, our main quality score, is 34.5
> percent. With the seven quantum features alone, 68.1. Combining both, 72.8.
> That is plus 38 percentage points, and it is statistically confirmed across
> fifteen paired tests.
>
> In operational terms: if we ask the model to catch 90 percent of real
> problems, the share of alerts that are correct rises from 26 to 39 percent.
> Fewer false alarms for the same protection."

### 8:30 – 9:15 · The moment
**[SCREEN]** Lab → *Case #36* → Classical / Quantum switch.

> "Let me show you one case. This is a recorded deviation. The classical model
> sees these four numbers and stays quiet. Same numbers, same kind of model,
> now with the quantum features... and it flags it. That is the value in one
> picture: the machine didn't change, the model didn't change, what the model
> could *see* changed."

### 9:15 – 10:00 · Close
> "Three takeaways. One: when better models stop helping, the next lever is
> the data. Two: quantum feature mapping is available today through Kipu Quantum
> Hub, and Kipu's own research has already run it on IBM's 156-qubit processor. Three: we are honest about
> where we are. This demo uses a synthetic digital twin, and we make no claim
> of quantum advantage.
>
> The next step is a proof of concept on your real data, measured against the
> model you run in production today. NTT DATA brings the industrial and data
> integration, Kipu brings the quantum algorithms. Let's measure it together."

---

*≈ 850 spoken words (about 6½ minutes of speech); the rest of the 10 minutes is screen time and pauses on the animations.*
