# Visual Rules: Diagrams & Stages 1–4 Visuals

Permanent visual design conventions for **Linear Algebra: Interactive Guide**. Apply these rules to all read-only visual modes: **Stage 1 (`mode="hook"`)**, **Stage 2 (`mode="discovery"`)**, **Stage 3 (`mode="walkthrough"`)**, and **Stage 4 (`mode="walkthrough2"`)**. Full interactive controls, telemetry readouts, and animations belong strictly to **Stage 5 (`mode="sandbox"`)**.

## 1. Ban "DevTools Dashboard" Diagrams in Stages 1–4
- Stages 1–4 visuals must communicate spatial relationships, geometric intuition, or a clean visual step flow.
- Keep Stage 2 preset selector buttons and Stages 3–4 step synchronization clean and functional.
- Never render `DockedTelemetryBar`, uppercase telemetry headers, stat-card grids, status pills (`VALID KEY`, `INITIAL STATE`, `1 UNIQUE SOLUTION`, `ACUTE (+)`, `INVERTIBLE`, `REGULAR`, `LOCKED λ`), green/emerald or red alert banners, or padlock/checkmark/warning icons in `hook`, `discovery`, `walkthrough`, or `walkthrough2`.

## 2. Max One Container Border & Stage 5-Only Controls
- Eliminate nested card fatigue: rely on the outer visualizer frame (`visualizer-frame-themed`) as the sole container border in Stages 1–4, using whitespace or a single subtle hairline divider (`border-t` / `divide-y` with `palette.border`) internally. Never render nested `rounded-lg border` card grids.
- Reserve **editable `BracketedMatrixInput` controls**, **full telemetry readouts (`DockedTelemetryBar`)**, and **Play / Pause / Auto-Sweep / Auto-Orbit animation controls** strictly for **Stage 5 (`mode="sandbox"`)**.
- Render read-only matrices and equations in Stages 1–4 cleanly with borderless KaTeX (`MathTex`) or SVG and typography. Read-only hover-to-trace matrix workbenches are permitted when directly illustrating row-column products or minor cross-outs, without telemetry bars or nested card borders.

## 3. One Legible Focal Example & Clean Step Sync
- In Stage 1, present one large, easy-to-trace focal example where the eye naturally follows how numbers or vectors move and combine (never cram multiple small cards or a full reference lookup table).
- In Stage 2, present one crisp, legible focal comparison per preset (not 5 tiny cards or status banners).
- In Stages 3–4, maintain strict 1-to-1 sync with `walkthroughStep`, showing only the geometry or algebra for the active step without duplicating walkthrough prose inside boxed stat cards.

## 4. Strict Semantic Color Restraint (Stages 1–4)
- Every 2D `<canvas>`, SVG, and Three.js scene must read colors exclusively from `useCanvasPalette()` (`src/theme/canvasPalette.ts`).
- Reserve crimson/maroon (`palette.primary`) for navigation, active preset buttons, and primary CTAs.
- Inside Stages 1–4 visuals, use **at most 2 muted semantic colors** from `useCanvasPalette()` (`palette.tertiary` and `palette.secondary`, plus neutral `palette.text` / `palette.textMuted` / `palette.axes`) strictly for mathematical meaning, never decorative green/emerald or red alert banners, traffic-light fills, or status badges.

## 5. No Duplicate Calculations; Fit Above the Fold
- Never repeat the same calculation twice inside a Stage 1–4 visual (for example, an SVG flow plus a second KaTeX block repeating the exact same matrix product).
- Keep Stage 1 visuals compact (~300–340px tall) to fit cleanly above the fold on a 13" laptop screen, and keep Stages 2–4 focused and scannable.
