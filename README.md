# Linear Algebra — Interactive Guide

An interactive linear algebra study guide featuring synchronized 2D HTML5 Canvas and 3D Three.js visualizations, KaTeX math rendering, step-by-step worked examples, unit summaries, a configurable Practice Quiz Builder, and an optional Gemini-powered AI Tutor.

## Tech Stack

- **React 18 + TypeScript + Vite**
- **Tailwind CSS** (Charcoal & Maroon dark theme + Warm Paper light theme)
- **KaTeX** (display and inline mathematical typesetting)
- **HTML5 2D Canvas + Three.js** (interactive 2D transformations, row reduction, Argand/polar explorers, 3D cross product, span/independence, and subspace visualizers)
- **Lucide React** (UI icons)

## Curriculum Structure

Each lesson follows a **5-Stage Guided Flow**:
1. **Intro** — motivating problem and concept diagram
2. **Concepts** — formal definitions, theorems, and geometric intuition
3. **Example 1** — step-by-step worked example synced with the interactive diagram
4. **Example 2 & Traps** — second worked example and common pitfalls
5. **Lab & Practice** — interactive exploration challenges and A–E practice questions

### Core Units
- **Unit 1 (1.1–1.6):** Linear Systems & Matrices
- **Unit 2 (2.1–2.3):** Determinants
- **Unit 3 (3.1–3.3):** Vectors & Geometry in $\mathbb{R}^n$
- **Unit 4 (4.1–4.4):** Vector Spaces & Linear Structure
- **Unit 5 (5.1–5.4):** Basis, Dimension & Orthogonality
- **Unit 6 (6.1–6.3):** Eigenvalues & Diagonalization

### Special Topics
- **A.1–A.2:** Complex Numbers
- **B.1:** Cryptography (Hill Ciphers)

### Study Tools
- **Practice Quiz Builder:** Filter by any unit combination, set question count, and practice timed or untimed with worked solutions.
- **Formula Reference:** Unit-by-unit reference drawer with identities, subspace tables, and common pitfalls.
- **Missed Questions:** Automatic retry deck for missed questions across lessons and quizzes.
- **Optional AI Tutor:** Disabled by default; supports bringing your own Google Gemini API key (defaulting to `gemini-3.5-flash-lite`) in Settings.

## Getting Started

```bash
npm install
npm run verify   # AST KaTeX validation, unit scope checks, and structure audit
npm run build    # TypeScript check + production Vite bundle
npm run dev      # Start local dev server
```
