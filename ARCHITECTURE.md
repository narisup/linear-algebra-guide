# ARCHITECTURE.md — `src/` Map

Concise directory reference for **Linear Algebra — Interactive Guide**.

## Entry & Core Shell
- `src/main.tsx` — React root mount.
- `src/App.tsx` — Top-level routing (`home`, `lecture`, `unit-summary`, `practice-quiz`, `missed-questions`), theme/settings providers, and drawers/modals.
- `src/index.css` — Tailwind entry, CSS theme variables, and KaTeX styling.
- `src/types/curriculum.ts` — Core TypeScript interfaces (`UnitData`, `LectureData`, `VisualizerId`, `MCQQuestion`, `WalkthroughStep`, etc.).

## Components (`src/components/`)
- **Navigation & Views**: `Sidebar.tsx`, `HomeView.tsx`, `HeroTransformPreview.tsx`, `LectureView.tsx`, `UnitSummaryView.tsx`, `PracticeQuizView.tsx`, `MissedQuestionsView.tsx`.
- **Lesson & Assessment**: `StageProgressBar.tsx`, `WhiteboardWalkthrough.tsx`, `FormalTheoryPanel.tsx`, `LabChallengesPanel.tsx`, `MCQWidget.tsx`, `MathTex.tsx`.
- **Inputs, HUD & Drawers**: `BracketedMatrixInput.tsx`, `CanvasHUD.tsx`, `PinnedFormulasCard.tsx`, `FormulaSheetDrawer.tsx`, `ImtCheckerPanel.tsx`, `AskProfDrawer.tsx`, `SettingsModal.tsx`.

## Visualizers (`src/visualizers/`)
- `VisualizerRegistry.tsx` — Maps `VisualizerId` to component and exposes `isThemedVisualizer()`.
- `canvasUtils.ts` — Shared 2D canvas & math helpers (`useCanvasSize`, `setupHiDPICanvas`, `makeViewport`, `makeTightViewport`, `drawThemedGrid`, `drawArrow`, `drawPillLabel`, `CanvasLabelPlacer`, `useInterpolatedValues`, `toFraction`, `toLatexFraction`).
- **2D Canvas Visualizers**:
  - `LinearSystemsVisualizer.tsx` (also hosts 3D mode via `LinearSystems3DScene.tsx`)
  - `RowReductionVisualizer.tsx`
  - `MatrixWorkbenchVisualizer.tsx` (`MatrixArithmeticVisualizer`, `MatrixInverseVisualizer`, `ElementaryMatricesVisualizer`, `SpecialMatricesVisualizer`, `CofactorExpansionVisualizer`)
  - `DeterminantScalingVisualizer.tsx` (also hosts 3D mode via `DeterminantVolume3DScene.tsx`)
  - `DotProductVisualizer.tsx`, `ProjectionVisualizer.tsx`
  - `AxiomTesterVisualizer.tsx`, `SubspaceSandboxVisualizer.tsx`, `BasisCoordinatesVisualizer.tsx`, `FundamentalSpacesVisualizer.tsx`
  - `GramSchmidtVisualizer.tsx` (also hosts 3D mode via `GramSchmidt3DScene.tsx`)
  - `EigenVisualizer.tsx`, `DiagonalizationVisualizer.tsx`, `MarkovVisualizer.tsx`
  - `ArgandVisualizer.tsx`, `PolarRootsVisualizer.tsx`, `HillCipherVisualizer.tsx`
- **3D Three.js Visualizers & Scenes**:
  - `CrossProduct3DVisualizer.tsx`, `SpanIndependence3DVisualizer.tsx`
  - `LinearSystems3DScene.tsx`, `DeterminantVolume3DScene.tsx`, `GramSchmidt3DScene.tsx`

## Curriculum & Question Data (`src/data/`)
- `curriculum.ts` — Assembles `UNITS` in Anton order (Units 1–6 + Special Topics), plus `ALL_LECTURES`, `LECTURE_MAP`, and `UNIT_MAP`.
- `unit1SystemsMatrices.ts` (Unit 1), `unit2Determinants.ts` (Unit 2), `unit1.ts` / `unit2.ts` / `unit3.ts` / `unit4.ts` (source pools mapped into Units 3–6), `unitPost1.ts` (Complex Numbers), `unitPost2.ts` (Cryptography).
- `midterm.ts`, `finalExamBank.ts`, `practiceQuestionPool.ts` — Assessment and practice question pools.

## Theme, Settings, Services & Utilities
- `src/theme/themeContext.tsx` — `ThemeProvider` and `useTheme()` (`'dark' | 'light'`).
- `src/theme/canvasPalette.ts` — `CANVAS_PALETTES` and `useCanvasPalette()` for 2D canvases and Three.js `three` hex tokens.
- `src/settings/settingsContext.tsx` — `SettingsProvider` and `useSettings()` (API key/model, telemetry/reset actions).
- `src/services/geminiService.ts` — Gemini API client for Ask Tutor / AI question generation.
- `src/utils/accentStyles.ts` — Per-unit accent class mappings.
- `src/utils/citationUtils.ts` — Formula/section citation helpers.
- `src/utils/missedQuestionsStore.ts` — Persistent missed-question tracking helpers.

## `localStorage` Keys
- `linalg_theme` (`src/theme/themeContext.tsx`) — Active theme (`'dark'` or `'light'`).
- `linalg_settings_v1` (`src/settings/settingsContext.tsx`) — User settings JSON.
- `la_guide_last_lesson_v1` (`src/App.tsx`, `src/components/HomeView.tsx`) — Last opened lecture ID.
- `la_guide_missed_v2` (`src/utils/missedQuestionsStore.ts`) — Missed questions store (clears legacy `math1zc3_missed_questions_v1`).
- `linalg_gemini_key` (`src/services/geminiService.ts`) — User-supplied Gemini API key (reads/cleans legacy `math1zc3_gemini_key`).
- `la_guide_gemini_model` (`src/services/geminiService.ts`) — Selected Gemini model override.
- `linalg_ai_qr_<lectureId>` (`src/components/LectureView.tsx`) — AI-generated lecture quick-check questions.
- `linalg_ai_unit_<unitId>` (`src/components/UnitSummaryView.tsx`) — AI-generated unit summary questions (reads legacy `math1zc3_ai_unit_<unitId>`).
