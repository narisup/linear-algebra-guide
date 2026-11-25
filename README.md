# Math 1ZC3 — Midterm 2 Interactive Whiteboard

An interactive, dark-mode linear algebra study web app modeled on **McMaster Math 1ZC3 (Term Test #2)**, featuring synchronized 2D HTML5 Canvas and 3D Three.js visualizations, KaTeX math rendering, step-by-step whiteboard walkthroughs, Unit Summary reviews, and a configurable Timed Mini-Midterm simulator.

## Tech Stack

- **React 18 + TypeScript + Vite**
- **Tailwind CSS** (custom dark slate whiteboard styling)
- **KaTeX** (display and inline mathematical typesetting)
- **HTML5 2D Canvas + Three.js** (interactive 2D transformations, Argand/polar explorers, 3D cross product, and 3D subspace closure visualizers)
- **Lucide React** (UI icons)

## Curriculum Coverage

Each lecture follows a **5-Stage Guided Lecture Flow**:
1. **The Hook & Geometric Intuition** — motivating problem + read-only guided visual
2. **Formal Definitions, Theorems & Exam Radar** — exact course definitions translated visually + Scantron traps
3. **Foundational Walkthrough #1** — step-by-step chalkboard algebra synced live with the 2D/3D canvas + collapsible Classmate Q&A
4. **Midterm-Caliber Problem #2** — Term Test #2 difficulty worked example + visual sync
5. **Unlocked Interactive Lab & Quick-Recall Check** — guided lab challenges, full sliders/orbit controls, and A–E MCQs

### Units Covered
- **Unit 1 (§5.1, §5.2, §5.5):** Eigenvalues & Eigenvectors, Diagonalization ($A = PDP^{-1}$), Dynamical Systems & Markov Chains
- **Unit 2 (§10.1–§10.3):** Complex Plane, Conjugates & Operations, Polar Form, De Moivre's Theorem & $n$-th Roots
- **Unit 3 (§3.1–§3.5):** Euclidean $n$-Space, Norms & Dot Product, Lines, Planes & Orthogonal Projections, Cross Product & Scalar Triple Product
- **Unit 4 (§4.1–§4.2):** Real Vector Spaces & the 10 Axioms, Subspaces & the 3-Step Closure Shortcut
- **Timed Mini-Midterm:** 15-question A–E practice exam with configurable timer, question navigator, flagging, unit mastery breakdown, and full worked solutions.

*(Course PDFs used as reference material are intentionally excluded via `.gitignore` in `references/`.)*

## Getting Started

```bash
npm install
npm run verify   # AST KaTeX validation, unit scope checks, and structure audit
npm run build    # TypeScript check + production Vite bundle
npm run dev      # Start local dev server
```
