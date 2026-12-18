# Pedagogy Rules: First-Principles Teaching

Permanent editorial and instructional conventions for **Linear Algebra: Interactive Guide**. Apply these rules whenever authoring or refactoring lessons, subtitles, worked examples, or conceptual explanations.

## 1. Audience
- Write for a **first-year engineering student seeing the topic for the very first time**.
- Assume zero prior familiarity with the lesson's notation, symbols, or shorthand.

## 2. Intuition Before Notation
- Explain the core idea in plain English, grounded in a concrete analogy or tiny numeric example, **before** introducing formulas, Greek letters, or formal theorems.
- Every new symbol introduced in prose must be translated immediately into plain English.

## 3. One New Idea at a Time
- Never bury a prerequisite concept (such as modular arithmetic, "if and only if", or modular reciprocals) inside a parenthetical aside.
- Define each prerequisite on its own with a 1-line tiny numeric example before building on it.

## 4. No Stage 1 Spoilers
- Stage 1 (Intro) prose and visuals must illustrate **only** the core motivation or a single tiny step (for example, encrypting one letter pair).
- Never spoil the full worked example, full multi-step solution, or Stage 2 inverse/theorem machinery during Stage 1.

## 5. Show Why Rules Break
- Whenever stating a formal condition (such as $\gcd(\det(A), 26) = 1$ or $\det(A) \neq 0$), include a 1-line concrete failure case so the student feels *why* the rule exists.

## 6. Kill Cheat-Sheet Subtitles
- Keep lesson subtitles (`bigIdea`) in crisp, plain English describing what the student will understand and do.
- Save formal notation, symbols, and theorem statements for Stage 2 (Concepts).

## 7. Stay Punchy & Crisp
- Avoid textbook walls of text: keep paragraphs short (**2–3 sentences max**) and scannable.
- Maintain a calm, direct tone: clear for a beginner without feeling slow, wordy, or patronizing (no exclamation marks, no hype, and no hardcoded textbook section citations inside visible prose).
- **Avoid em dashes (`—`):** use periods, commas, or colons for crisp technical prose.
- **Keep body line spacing uniform:** never place tall multi-row matrices or column vectors inline inside body paragraphs or bullet lines. Use tuple or transpose notation such as $(9, 1)$ or $(9, 1)^T$ inline, or place multi-row matrices in display math (`$$...$$`).
