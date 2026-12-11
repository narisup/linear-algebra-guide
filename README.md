# Linear Algebra — Interactive Guide

An interactive visual study guide for undergraduate linear algebra featuring synchronized 2D HTML5 Canvas and 3D Three.js labs, KaTeX math rendering, step-by-step worked examples, an Invertible Matrix Theorem checker, a custom practice quiz builder, and an optional BYOK Gemini AI Tutor.

## What's Included

- **Core Curriculum (Units 1–6):** Linear Systems & Matrices, Determinants, Vectors & Geometry in $\mathbb{R}^n$, Vector Spaces & Linear Structure, Basis, Dimension & Orthogonality, and Eigenvalues & Diagonalization.
- **Special Topics:** Complex Numbers (Argand & polar geometry, De Moivre's theorem) and Cryptography (Hill ciphers).
- **Interactive 2D/3D Labs:** Synchronized visualizations for row reduction, matrix transformations, determinant area/volume scaling, 3D cross products, span & linear independence, Gram–Schmidt orthogonalization, and eigenspaces.
- **Invertible Matrix Theorem Checker:** Interactive equivalence explorer connecting determinant, rank, RREF pivots, null space, and linear independence.
- **Custom Practice Quiz Builder:** Filter by unit, set question count, and run timed or untimed sessions with worked solutions and an automatic Missed Questions deck.
- **Optional BYOK AI Tutor:** Disabled by default; bring your own Google Gemini API key in Settings.

## Tech Stack

- **React 18** + **TypeScript** + **Vite**
- **Three.js** + **HTML5 2D Canvas**
- **KaTeX**
- **Tailwind CSS** (Matte Charcoal & Maroon dark theme + Warm Paper light theme)

## Local Development

```bash
npm install
npm run dev      # Start local dev server
npm run build    # TypeScript check + production Vite bundle
npm run verify   # Content, KaTeX, and scope verification
```
