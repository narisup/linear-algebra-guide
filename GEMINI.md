# GEMINI.md — Project Rules

Permanent conventions for future sessions on **Linear Algebra — Interactive Guide**.

## 1. Curriculum & Scope
- **School-agnostic Anton order**: Units 1–6 plus Special Topics (Complex Numbers & Cryptography).
- **Explicitly omit** Cramer's Rule and QR decomposition across lessons, visualizers, formulas, and question banks.

## 2. Design & Theme
- **Dual theme only**: Matte Charcoal & Maroon Dark (default) + Warm Paper Light.
- **No hardcoded colors in plots/3D**: Every 2D `<canvas>` and Three.js 3D scene MUST read colors from `useCanvasPalette()` (`src/theme/canvasPalette.ts`). Never hardcode navy, neon, or theme-specific hex colors.

## 3. Visualizers & Walkthroughs
- **Stage 1 & diagram design**: Follow `.agents/rules/visuals.md` for all Stage 1 (`mode="hook"`) visuals and conceptual diagrams (single container border, zero DevTools dashboards, borderless KaTeX/SVG for read-only math, at most 2 muted semantic colors).
- **Docked telemetry**: In interactive labs and walkthroughs, render readouts, equations, and HUD metrics outside plot areas (e.g., via `CanvasHUD` or docked panels)—never occlude the coordinate canvas.
- **Exact fractions**: Format rational numbers with `toFraction` / `toLatexFraction` from `src/visualizers/canvasUtils.ts`.
- **Worked examples**: Start on **Step 1** (`walkthroughStep = 0`, displayed as Step 1) with strict **1-to-1 step sync** between `WhiteboardWalkthrough` and the visualizer's `mode="example"` / `walkthroughStep`.
- **Three.js cleanup**: Dispose geometries, materials, textures, controls, and `WebGLRenderer` cleanly on unmount.

## 4. Copy, Pedagogy & Tone
- **First-principles teaching**: Follow `.agents/rules/pedagogy.md` for all lesson subtitles, intros, conceptual explanations, and worked-example prose.
- **Calm, direct textbook tone**: Clear, concise mathematical prose.
- **No** exclamation marks, **no** AI hype or filler, and **no** school- or course-specific jargon.

## 5. Verification
- Before finishing any change, run both:
  - `node scripts/verify-content.mjs` (or `npm run verify`)
  - `npm run build`
