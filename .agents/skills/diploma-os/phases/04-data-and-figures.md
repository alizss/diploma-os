# Phase 4 — Empirical Data, Case Study Profile & Figures (Optional Module)

**When to use:** Run this phase before writing empirical / analysis / proposal chapters (e.g., Chapters 5 & 6) for theses that involve a company case study, interviews, surveys, datasets, models, or charts. Skip if the thesis is purely theoretical.

---

## Step 1: Data Provenance & Anonymization Lock

> **Critical Lesson from Real Mentor Reviews:** Advisors immediately flag theses where real data and simulations/estimates are blurred together. Lock this down BEFORE writing a single empirical paragraph!

### 👤 User Micro-Task
Ask the student 4 quick questions (and invite them to drop Excel/CSV exports or interview notes into `05_Podatki_in_slike/`):
1. **Katere podatke imaš dejansko na voljo?** (npr. ERP izvoz, anketa N=..., intervju z direktorjem/vodjo, letno poročilo)
2. **Anonimnost:** Ali sme biti ime podjetja/organizacije javno, ali pišemo anonimno (npr. *"izbrano proizvodno podjetje X"*)?
   - If anonymous: record the **banned real name** in `_sistem/CASE_PROFILE.md` so our checker script guarantees it NEVER slips into any chapter!
3. **Ali so kakšni rezultati simulirani / ocenjeni?** (npr. pričakovani prihranki, ROI, napovedni model na zgodovinskih podatkih)
4. **Kaj še manjka?** (Če rabiš izvesti intervju ali anketo, naj ti AI najprej pripravi vprašalnik!)

---

## Step 2: Build `_sistem/CASE_PROFILE.md` (Single Source of Truth for All Numbers)

### 🤖 AI Task
Create `_sistem/CASE_PROFILE.md` containing:
1. **Data Provenance Table:** Explicitly classify every dataset/metric into:
   - 🟢 **Dejanski empirični podatki / Actual empirical data** (source, time period, sample size, how cleaned/anonymized)
   - 🟡 **Simulirani / ocenjeni učinki / Simulated or estimated outcomes** (exact assumptions, formulas, sensitivity scenarios: optimistic / realistic / pessimistic)
2. **Canonical Numbers Registry:** Every key figure (employee count, revenue, sample size, baseline KPIs, target KPIs) listed ONCE. Every chapter MUST match these exact numbers (verified later by `check_consistency.py`).
3. **Anonymization Rules:** Exact approved label (e.g. *"izbrano proizvodno podjetje X"*) and list of forbidden identifiers.
4. **Validation & Sensitivity Plan (if proposing a model/solution):**
   - Never present only a single "magic" projected improvement (e.g., "-35% costs").
   - Always include:
     - **Model validation** (e.g., train/test split or walk-forward validation on historical data — report honest results, including where the model underperformed!)
     - **Sensitivity analysis** (pessimistic / realistic / optimistic scenarios)
     - **Pilot test plan** (how the organization can test the proposal safely before full rollout)
     - **Literature benchmark comparison** (compare projected gains against real peer-reviewed benchmarks from `_sistem/SOURCES.md`).

---

## Step 3: Reproducible Analysis & Publication-Ready Figures (Optional Python Pipeline)

### 🤖 AI Task
If the thesis needs charts, statistical analysis, or architecture diagrams:
1. Write clean, reproducible scripts inside `05_Podatki_in_slike/` (e.g., `analyze_data.py`, `gen_charts.py`).
2. Format every generated PNG/SVG to match `_sistem/RULES_REFERENCE.md`:
   - High resolution (`300 DPI`), clean white background, readable font matching thesis style, clear axis labels and units in the thesis language.
   - If a chart displays **simulated/expected** outcomes, clearly label it in both the chart subtitle/legend AND the figure caption!
3. Number figures sequentially matching their chapter (`Slika 5.1`, `Slika 5.2`, etc.) and register them in `_sistem/PROGRESS.md`.
4. **Zero-setup reassurance:** Run the scripts yourself if Python is available, verify the output files exist, and show the student the exact key numbers generated.

---

## Phase 4 Exit Checklist

- [ ] `_sistem/CASE_PROFILE.md` created with explicit Actual vs. Simulated table + Canonical Numbers Registry.
- [ ] All forbidden identifiers (if anonymized) recorded.
- [ ] All charts/tables needed for empirical chapters generated or mapped, with honest labels.
- [ ] `_sistem/CONTEXT.md` updated → proceed to **Phase 5** (`phases/05-writing-loop.md`).
