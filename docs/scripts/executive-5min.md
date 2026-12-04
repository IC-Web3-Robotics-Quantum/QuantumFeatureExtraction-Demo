# Executive script · 5 minutes

**Audience:** C-levels, client managers, business leaders.
**Goal:** they leave understanding the problem, why classical ML stalled, what
we did differently, and what the next step is. A few precise terms show we
master the subject, without losing anyone.

---

### 0:00 – 0:30 · Opening
**[SCREEN]** Welcome → *Touch to explore* → *Discover the technology*.

> "Every unplanned stop of a mining shovel costs money and puts people at risk.
> Today I'll show you how NTT DATA and Kipu Quantum are using quantum computing
> to see warning signs earlier, without replacing the models your teams
> already trust."

### 0:30 – 1:15 · The challenge
**[SCREEN]** Challenge. Tap sensor 1 and 2.

> "This is an electric rope shovel with four sensors: hoist load, crowd
> vibration, drive temperature and cable tension. Each reading on its own looks
> normal most of the time. The early signal of a problem hides in how these
> signals *combine*, and that is exactly what simple models struggle to see."

### 1:15 – 2:00 · The limit
**[SCREEN]** The limit. Let the curve draw.

> "With raw sensor data, the client's model was no better than a coin flip:
> ROC-AUC 0.49. Better feature engineering lifted it to 0.73. Then it stalled.
> They tried more complex models, Random Forest, XGBoost, and saw no clear
> gain. *(pause)* So the question changed: if better models don't help, what is
> left to improve? Our answer: the data the model sees."

### 2:00 – 3:00 · The method
**[SCREEN]** Method: tabs 02 and 03, then Next → experiment bar.

> "Kipu's method, Digitized Counterdiabatic Quantum Feature Mapping, does three
> things. First, it *encodes the problem*: each machine reading becomes a
> small quantum system, a Hamiltonian, where sensors are qubits and the
> relationships between sensors become couplings. Second, it lets that system
> evolve with a fast, controlled quantum process, the counterdiabatic part,
> which mixes the signals in ways a classical formula wouldn't. Third, it
> *measures* the qubits and returns seven new features per reading."
>
> **[SCREEN]** Experiment bar running.
>
> "We ran this on Kipu Quantum Hub, on IBM's quantum simulator, mapped to the
> layout of IBM's Kingston processor: three thousand readings, two thousand
> measurements each."

### 3:00 – 4:00 · The result
**[SCREEN]** Results.

> "Here is what matters. We kept the *same* simple model and only changed what
> it sees. With the four sensors, Average Precision is 34.5 percent. With the
> quantum features added, 72.8 percent. That is 38 percentage points more,
> statistically confirmed across fifteen independent tests. And when we ask the
> model to catch 90 percent of the problems, its alerts are right far more
> often: from 26 to 39 percent."

### 4:00 – 4:40 · The moment
**[SCREEN]** Lab → *Case #36* → switch Classical / Quantum.

> "This is a recorded case of a real deviation in our dataset. The classical
> model looks at these readings and says: all clear. Same readings, same kind
> of model, with the quantum features: it raises the alert."

### 4:40 – 5:00 · Close
> "We don't touch your pipeline. We enrich what feeds it. The dataset today is
> a synthetic digital twin; the next step is to run this on your real machine
> data, against your production model, and measure the gain together."

---

*≈ 400 spoken words (about 3 minutes of speech); the rest of the 5 minutes is screen time: clicks, the chart drawing itself and the experiment bar.*
