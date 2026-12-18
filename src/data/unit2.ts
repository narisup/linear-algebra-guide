import { UnitData } from '../types/curriculum';

export const UNIT_2: UnitData = {
  id: 'unit-2',
  number: 7,
  title: 'Complex Numbers',
  shortTitle: 'Complex Numbers',
  overviewDescription:
    'The complex plane, conjugates, modulus, polar form, De Moivre’s theorem, and n-th roots.',
  sections: '§10.1–10.3',
  accent: 'violet',
  lectures: [
    {
      id: 'lec-19-20',
      unitId: 'unit-2',
      numberLabel: 'A.1',
      sectionRef: '§10.1–10.2',
      referencePdf: '10.1.pdf & 10.2.pdf (§10.1–§10.2)',
      title: 'Complex Plane & Arithmetic',
      bigIdea:
        'Plot complex numbers on a 2D plane, see conjugation as mirroring and multiplication by i as a quarter-turn, and divide complex numbers cleanly using conjugates.',
      flowType: 'rules-first',
      visualizerId: 'argand',
      quickFormulas: [
        {
          label: 'Parts, Conjugate & Modulus',
          math: String.raw`z = a + bi,\quad \bar{z} = a - bi,\quad |z| = \sqrt{a^2 + b^2},\quad z\bar{z} = |z|^2`,
          rule: String.raw`$\operatorname{Re}(z) = a$ and $\operatorname{Im}(z) = b$ are BOTH real numbers (never include $i$ in $\operatorname{Im}(z)$).`,
        },
        {
          label: 'Complex Division via Conjugate',
          math: String.raw`\frac{z_1}{z_2} = \frac{z_1 \bar{z}_2}{z_2 \bar{z}_2} = \frac{z_1 \bar{z}_2}{|z_2|^2}`,
          rule: String.raw`Multiply top and bottom by the denominator's conjugate $\bar{z}_2$ to make the bottom real.`,
        },
        {
          label: 'Conjugate Recovery & Rotation',
          math: String.raw`z + \bar{z} = 2\operatorname{Re}(z), \qquad z - \bar{z} = 2i\operatorname{Im}(z), \qquad iz = -b + ai`,
          rule: String.raw`Watch the sign: $\operatorname{Re}(iz) = -\operatorname{Im}(z)$.`,
        },
        {
          label: 'Conjugate Laws & Circle Locus',
          math: String.raw`\overline{z_1 z_2} = \bar{z}_1\bar{z}_2, \qquad \overline{(z_1/z_2)} = \bar{z}_1/\bar{z}_2, \qquad |z - z_0| = r`,
          rule: String.raw`$|z - z_0| = r$ is the circle of radius $r$ centered at $z_0$ on the Argand plane.`,
        },
      ],
      aiStarterPrompts: [
        String.raw`Give me geometric intuition for why multiplying top and bottom by $\bar{z}_2$ turns complex division into real division.`,
        String.raw`What are the common sign and $i$ pitfalls with $\operatorname{Im}(z)$, $\operatorname{Re}(iz)$, and $z - \bar{z}$?`,
        String.raw`Walk me through solving an equation where both $z$ and $\bar{z}$ appear, like $(2 - i)\bar{z} = 5 + i$.`,
      ],
      stage1Hook: {
        question: String.raw`Why step off the real number line into a 2D plane for $i = \sqrt{-1}$, and what do $\bar{z}$ and $iz$ look like geometrically?`,
        narrative: String.raw`On the 1D real number line, multiplying by $-1$ is a $180^\circ$ flip, so squaring any real number always lands on the positive side. To find an operation whose square is a $180^\circ$ flip, we step into a 2D plane where a **$90^\circ$ quarter-turn** plays the role of $i$.

Plotting $z = 2 + i$ at coordinates $(2, 1)$ turns algebra into geometry:
- Its **conjugate** $\bar{z} = 2 - i$ at $(2, -1)$ mirrors $z$ across the horizontal real axis.
- Multiplying by $i$ gives $iz = i(2 + i) = 2i + i^2 = -1 + 2i$ at $(-1, 2)$, which rotates $z$ by **$90^\circ$ counterclockwise**.

Doing that quarter-turn twice produces $i^2 z = -z$, a $180^\circ$ reversal, so $i^2 = -1$ simply says two quarter-turns make a half-turn.`,
        visualCaption:
          'On the Argand plane, conjugation mirrors z = 2 + i across the real axis to 2 − i, while multiplying by i rotates z by 90° counterclockwise to −1 + 2i.',
        takeaway:
          String.raw`Conjugation $\bar{z}$ reflects across the real axis; multiplying by $i$ rotates $90^\circ$ counterclockwise; complex division multiplies top and bottom by the denominator's conjugate.`,
      },
      stage2Theory: {
        sourcePdf: '10.1.pdf & 10.2.pdf (§10.1–§10.2)',
        items: [
          {
            badge: 'A.1 Standard Form & Arithmetic',
            title: 'Complex Numbers, Real/Imaginary Parts & Operations',
            formalStatement: String.raw`A **complex number** has standard form $z = a + bi$ with $i^2 = -1$, **real part** $\operatorname{Re}(z) = a$, and **imaginary part** $\operatorname{Im}(z) = b$, where both $a$ and $b$ are real numbers. Multiplication expands distributively with $i^2 = -1$:

$$(a + bi)(c + di) = (ac - bd) + (ad + bc)i.$$`,
            math: String.raw`z = a + bi \implies \operatorname{Re}(z) = a \in \mathbb{R},\quad \operatorname{Im}(z) = b \in \mathbb{R}, \qquad iz = -b + ai`,
            visualTranslation: String.raw`Two common pitfalls: for $z = 3 + 2i$, $\operatorname{Im}(z)$ is the real number $2$ (never $2i$). Also, complex numbers have no order relation like $z_1 < z_2$, because inequalities break as soon as $i^2 = -1$.`,
          },
          {
            badge: 'A.1 Conjugate & Modulus',
            title: 'Conjugate, Modulus & Distance Circles',
            formalStatement: String.raw`For $z = a + bi$, the **complex conjugate** is $\bar{z} = a - bi$ and the **modulus** (length) is $|z| = \sqrt{a^2 + b^2}$. Multiplying a number by its own conjugate cancels the imaginary cross-terms and gives the squared length $z\bar{z} = |z|^2 = a^2 + b^2$.`,
            math: String.raw`\bar{z} = a - bi, \qquad |z| = \sqrt{a^2 + b^2}, \qquad z\bar{z} = |z|^2, \qquad |z - z_0| = r`,
            visualTranslation: String.raw`For $z = 3 + 4i$, $|z| = \sqrt{3^2 + 4^2} = 5$ and $(3 + 4i)(3 - 4i) = 9 + 16 = 25$. Because $|z - z_0|$ measures distance from $z$ to $z_0$, $|z - 2i| = 3$ describes a circle of radius $3$ centered at $(0, 2)$.`,
          },
          {
            badge: 'A.1 Complex Division',
            title: 'Complex Division via the Denominator Conjugate',
            formalStatement: String.raw`To write a quotient $z_1 / z_2$ ($z_2 \neq 0$) in standard form $a + bi$, multiply both numerator and denominator by $\bar{z}_2$. That turns the denominator into the positive real number $z_2\bar{z}_2 = |z_2|^2$.`,
            math: String.raw`\frac{z_1}{z_2} = \frac{z_1 \bar{z}_2}{z_2 \bar{z}_2} = \frac{z_1 \bar{z}_2}{|z_2|^2} \qquad (z_2 \neq 0)`,
            visualTranslation: String.raw`Failure case: multiplying by the numerator's conjugate $\bar{z}_1$ instead of $\bar{z}_2$ leaves $i$ in the denominator, and dividing by $z_2 = 0$ fails because $|0|^2 = 0$.`,
          },
          {
            badge: 'A.1 Conjugate Laws & Quarter-Turns',
            title: 'Conjugate Identities & Real/Imaginary Recovery',
            formalStatement: String.raw`Conjugation distributes cleanly over sums, products, and quotients, and $z = \bar{z}$ holds if and only if $z$ is real. Adding or subtracting $z$ and $\bar{z}$ isolates its real and imaginary parts:`,
            math: String.raw`z + \bar{z} = 2\operatorname{Re}(z), \qquad z - \bar{z} = 2i\operatorname{Im}(z), \qquad \operatorname{Re}(iz) = -\operatorname{Im}(z)`,
            visualTranslation: String.raw`Check on $z = 1 + 2i$: $z - \bar{z} = (1 + 2i) - (1 - 2i) = 4i = 2i(2) = 2i\operatorname{Im}(z)$, while $iz = -2 + i$ gives $\operatorname{Re}(iz) = -2 = -\operatorname{Im}(z)$ (not $+\operatorname{Im}(z)$).`,
          },
        ],
        examRadar: [
          {
            trapTitle: 'Pitfall #1: Im(z) Contains No "i"',
            detail: String.raw`Given $z = \frac{3+2i}{2+i} = \frac{8}{5} + \frac{1}{5}i$, $\operatorname{Im}(z)$ is the real number $\frac{1}{5}$, not $\frac{1}{5}i$.`,
          },
          {
            trapTitle: 'Pitfall #2: Re(iz) = -Im(z)',
            detail: String.raw`Because $iz = i(a+bi) = -b + ai$, we have $\operatorname{Re}(iz) = -b = -\operatorname{Im}(z)$, not $+\operatorname{Im}(z)$.`,
          },
          {
            trapTitle: 'Pitfall #3: z - z̄ = 2i Im(z)',
            detail: String.raw`Testing with $z = 1 + 2i$ ($\bar{z} = 1 - 2i$) shows $z - \bar{z} = 4i = 2i(2) = 2i\operatorname{Im}(z)$, not $2i\operatorname{Re}(z)$.`,
          },
          {
            trapTitle: 'Pitfall #4: Complex Loci as Distances',
            detail: String.raw`Since $|z - z_0|$ is Euclidean distance from $z$ to $z_0$, $|z - z_0| = r$ is a **circle** centered at $z_0$ of radius $r$, and $|z - i| = |z + i|$ is the perpendicular bisector (the real axis).`,
          },
        ],
      },
      stage3Walkthrough1: {
        title: 'Complex Division via Conjugates (Standard Form a + bi)',
        sourceRef: 'Anton §10.2 Example 3 (p. 6)',
        difficulty: 'Foundational',
        problemStatement: String.raw`Express the quotient $\dfrac{3 + 4i}{1 - 2i}$ in standard form $a + bi$, and verify geometrically how the modulus behaves.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Identify Numerator z₁ and Denominator z₂',
            narration: String.raw`Write $z_1 = 3 + 4i$ and $z_2 = 1 - 2i$. Notice that $|z_1| = \sqrt{3^2 + 4^2} = 5$ and $|z_2| = \sqrt{1^2 + (-2)^2} = \sqrt{5}$. Because we cannot directly divide by a vector pointing down into Quadrant IV, we will clear the $i$ out of the denominator.`,
            algebra: String.raw`z_1 = 3 + 4i \;\; (|z_1| = 5), \qquad z_2 = 1 - 2i \;\; (|z_2| = \sqrt{5})`,
            visualCue: 'Plotting z₁ = 3 + 4i (cyan) and z₂ = 1 - 2i (rose) on the Argand plane.',
          },
          {
            stepNumber: 2,
            title: 'Take the Conjugate of the Denominator (z̄₂)',
            narration: String.raw`Flip ONLY the sign of the imaginary part of the denominator $z_2 = 1 - 2i$ to get $\bar{z}_2 = 1 + 2i$. Geometrically, this reflects $z_2$ across the horizontal real axis into Quadrant I.`,
            algebra: String.raw`\bar{z}_2 = \overline{1 - 2i} = 1 + 2i`,
            visualCue: 'Reflecting z₂ = 1 - 2i across the real axis to reveal its mirror conjugate z̄₂ = 1 + 2i (emerald).',
            qa: {
              id: 'qa-19-s2',
              studentName: 'Hannah',
              studentInitials: 'HN',
              avatarColor: 'emerald',
              question: String.raw`Do I ever conjugate the numerator $z_1$ when dividing $z_1 / z_2$?`,
              answer: String.raw`No. Multiply both top and bottom by the conjugate of the **denominator** ($\bar{z}_2 / \bar{z}_2 = 1$). Multiplying by $1$ preserves the value of the fraction and makes the denominator real.`,
            },
          },
          {
            stepNumber: 3,
            title: 'Collapse the Denominator Using z₂ z̄₂ = |z₂|²',
            narration: String.raw`Expanding $(1 - 2i)(1 + 2i)$ cancels the imaginary cross-terms identically, leaving the pure real squared modulus $1^2 + (-2)^2 = 5$.`,
            algebra: String.raw`z_2 \bar{z}_2 = (1 - 2i)(1 + 2i) = 1^2 - (2i)^2 = 1 + 4 = 5 = |z_2|^2`,
            visualCue: 'Denominator product z₂z̄₂ = 5 lands on the positive real axis.',
          },
          {
            stepNumber: 4,
            title: 'Expand the Numerator z₁ z̄₂ (With i² = -1)',
            narration: String.raw`Multiply $(3 + 4i)(1 + 2i)$ term by term and replace $8i^2$ with $-8$:`,
            algebra: String.raw`(3 + 4i)(1 + 2i) = 3(1) + 3(2i) + 4i(1) + 4i(2i) = 3 + 6i + 4i + 8(-1) = -5 + 10i`,
            visualCue: 'Plotting the numerator product z₁z̄₂ = -5 + 10i in Quadrant II.',
            qa: {
              id: 'qa-19-s4',
              studentName: 'Marcus',
              studentInitials: 'MC',
              avatarColor: 'cyan',
              question: String.raw`Why did $(3+4i)(1+2i)$ end up with a negative real part $-5$ when both starting numbers had positive real parts?`,
              answer: String.raw`Because multiplying two Quadrant I numbers adds their angles from the positive real axis. Here $3+4i$ sits at $\approx 53^\circ$ and $1+2i$ sits at $\approx 63^\circ$, so their sum is $\approx 116^\circ$, landing in Quadrant II.`,
            },
          },
          {
            stepNumber: 5,
            title: 'Divide Both Parts by |z₂|² = 5 & Verify Modulus',
            narration: String.raw`Split the fraction into real and imaginary parts, and check the modulus ratio $|z_1/z_2| = |z_1|/|z_2|$:`,
            algebra: String.raw`\frac{3 + 4i}{1 - 2i} = \frac{-5 + 10i}{5} = -1 + 2i \qquad \left(|-1 + 2i| = \sqrt{1 + 4} = \sqrt{5} = \frac{5}{\sqrt{5}}\right)`,
            visualCue: 'Final quotient -1 + 2i lies on the modulus circle of radius √5.',
          },
        ],
        finalSummary: String.raw`As a check, multiply your answer back by the denominator: $(1 - 2i)(-1 + 2i) = -1 + 2i + 2i - 4i^2 = 3 + 4i$.`,
      },
      stage4Walkthrough2: {
        title: 'Complex Fractions, Im(z) Convention & Conjugate Equations',
        sourceRef: 'Anton §10.2 Ex. 14 & Ex. 15(b)',
        difficulty: 'Advanced',
        problemStatement: String.raw`**Part A:** Find $\operatorname{Im}(z)$ given $z = \dfrac{3 + 2i}{2 + i}$.
**Part B:** Simplify $\dfrac{1 - 2i}{3 + 4i} - \dfrac{2 + i}{5i}$ into $a + bi$ form.
**Part C:** Solve $(4 - 3i)\bar{z} = i$ for $z$.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Part A: Rationalize (3 + 2i)/(2 + i)',
            narration: String.raw`Multiply top and bottom by $\overline{2 + i} = 2 - i$ (denominator $= 2^2 + 1^2 = 5$):`,
            algebra: String.raw`z = \frac{(3 + 2i)(2 - i)}{2^2 + 1^2} = \frac{6 - 3i + 4i - 2i^2}{5} = \frac{8 + i}{5} = \frac{8}{5} + \frac{1}{5}i \implies \operatorname{Im}(z) = \frac{1}{5}`,
            qa: {
              id: 'qa-19-m1',
              studentName: 'Tessa',
              studentInitials: 'TS',
              avatarColor: 'rose',
              question: String.raw`Why isn't $\operatorname{Im}(z) = \frac{1}{5}i$?`,
              answer: String.raw`By Definition (§10.1), for $z = a + bi$, both $\operatorname{Re}(z) = a$ and $\operatorname{Im}(z) = b$ are **real numbers** without the factor $i$.`,
            },
          },
          {
            stepNumber: 2,
            title: 'Part B: Simplify Each Complex Fraction Separately',
            narration: String.raw`For the first term, multiply by $(3 - 4i)/(3 - 4i)$ (bottom $= 25$). For the second term $\frac{2+i}{5i}$, simply multiply top and bottom by $-i$ (since $i(-i) = 1$):`,
            algebra: String.raw`\frac{(1-2i)(3-4i)}{25} = \frac{3 - 4i - 6i + 8i^2}{25} = \frac{-5 - 10i}{25} = -\frac{1}{5} - \frac{2}{5}i, \qquad \frac{(2+i)(-i)}{5i(-i)} = \frac{-2i - i^2}{5} = \frac{1}{5} - \frac{2}{5}i`,
          },
          {
            stepNumber: 3,
            title: 'Part B: Subtract Cleanly (Imaginary Parts Cancel)',
            narration: String.raw`Watch the subtraction sign across parentheses:`,
            algebra: String.raw`\left(-\frac{1}{5} - \frac{2}{5}i\right) - \left(\frac{1}{5} - \frac{2}{5}i\right) = -\frac{2}{5} + 0i = -\frac{2}{5}`,
          },
          {
            stepNumber: 4,
            title: 'Part C: Solve (4 - 3i)z̄ = i and Take the Final Conjugate',
            narration: String.raw`First isolate $\bar{z}$ by dividing by $4 - 3i$ ($|4-3i|^2 = 16 + 9 = 25$), then conjugate both sides to recover $z$ itself:`,
            algebra: String.raw`\bar{z} = \frac{i(4 + 3i)}{25} = \frac{-3 + 4i}{25} = -\frac{3}{25} + \frac{4}{25}i \implies z = \overline{\bar{z}} = -\frac{3}{25} - \frac{4}{25}i`,
            qa: {
              id: 'qa-19-m4',
              studentName: 'Owen',
              studentInitials: 'OW',
              avatarColor: 'cyan',
              question: String.raw`Could I have conjugated both sides of $(4-3i)\bar{z} = i$ first before dividing?`,
              answer: String.raw`Yes. Conjugating both sides gives $\overline{(4-3i)\bar{z}} = \bar{i} \implies (4+3i)z = -i \implies z = \frac{-i(4-3i)}{25} = -\frac{3}{25} - \frac{4}{25}i$, which avoids forgetting the final conjugate.`,
            },
          },
        ],
        finalSummary: String.raw`Always verify three details in §10.1–10.2: $\operatorname{Im}(z)$ is real (no $i$), $i(-i) = +1$ simplifies pure-imaginary denominators directly, and solving for $\bar{z}$ requires a final conjugation to get $z$.`,
      },
      stage5Lab: {
        intro: String.raw`Explore the interactive Argand Plane below and test these three geometric identities by dragging $z = a + bi$.`,
        challenges: [
          {
            id: 'ch-19-1',
            title: 'Check the Identity Re(iz) = -Im(z)',
            instruction: String.raw`Drag $z$ to $3 + 2i$ (Quadrant I) with **Rotate iz** checked, and compare $\operatorname{Re}(iz)$ against $\operatorname{Im}(z)$.`,
            revealInsight: String.raw`$iz = -2 + 3i$ rotates $90^\circ$ into Quadrant II, so $\operatorname{Re}(iz) = -2 = -\operatorname{Im}(z)$.`,
          },
          {
            id: 'ch-19-2',
            title: 'Contrast z + z̄ vs. z - z̄ Geometrically',
            instruction: String.raw`Turn ON both $z + \bar{z}$ and $z - \bar{z}$ and drag $z$ onto the imaginary axis ($a = 0, b = 3$).`,
            revealInsight: String.raw`On the imaginary axis, $\bar{z} = -z$, so $z + \bar{z}$ collapses to $0$ while $z - \bar{z} = 6i = 2i\operatorname{Im}(z)$ lies along the imaginary axis.`,
          },
          {
            id: 'ch-19-3',
            title: 'Test Pure Real Numbers',
            instruction: String.raw`Drag $z$ onto the horizontal real axis ($b = 0$) and observe $\bar{z}$ and $z - \bar{z}$.`,
            revealInsight: String.raw`$z$ and $\bar{z}$ coincide ($z = \bar{z} \iff z \in \mathbb{R}$) and $z - \bar{z} = 0$.`,
          },
        ],
      },
      quickRecall: [
        {
          id: 'qr-19-1',
          sourceRef: 'Practice Problem',
          prompt: String.raw`Which of the following statements are ALWAYS true for every complex number $z \in \mathbb{C}$?
**(I)** $\operatorname{Re}(iz) = \operatorname{Im}(z)$
**(II)** $z - \bar{z} = 2i\operatorname{Re}(z)$`,
          options: [
            { label: 'A', text: String.raw`(I) only` },
            { label: 'B', text: String.raw`(II) only` },
            { label: 'C', text: String.raw`Both (I) and (II)` },
            { label: 'D', text: String.raw`Neither (I) nor (II)` },
            { label: 'E', text: String.raw`(I) holds when $|z| = 1$ only` },
          ],
          correct: 'D',
          tag: 'Complex Identities',
          hint: String.raw`Write $z = a + bi$ (or plug in $z = 1 + 2i$) and evaluate both statements.`,
          solution: String.raw`With $z = a + bi$: $iz = -b + ai \implies \operatorname{Re}(iz) = -b = -\operatorname{Im}(z) \neq \operatorname{Im}(z)$ when $b \neq 0$. Also $z - \bar{z} = 2bi = 2i\operatorname{Im}(z) \neq 2i\operatorname{Re}(z)$ when $a \neq b$. Hence **Neither**.`,
        },
        {
          id: 'qr-19-2',
          sourceRef: 'Practice Problem',
          prompt: String.raw`Find $\operatorname{Im}(z)$ given $z = \dfrac{3 + 2i}{2 + i}$.`,
          options: [
            { label: 'A', text: String.raw`$\dfrac{7}{5}i$` },
            { label: 'B', text: String.raw`$\dfrac{1}{5}$` },
            { label: 'C', text: String.raw`$-\dfrac{2}{5}$` },
            { label: 'D', text: String.raw`$3$` },
            { label: 'E', text: String.raw`$\dfrac{2}{\sqrt{5}}i$` },
          ],
          correct: 'B',
          tag: 'Complex Division',
          hint: String.raw`Multiply top and bottom by $2 - i$, and remember $\operatorname{Im}(z)$ is a real number (no $i$).`,
          solution: String.raw`Compute $z = \frac{(3+2i)(2-i)}{4+1} = \frac{6 - 3i + 4i + 2}{5} = \frac{8}{5} + \frac{1}{5}i$. The imaginary part is $\operatorname{Im}(z) = \frac{1}{5}$.`,
        },
        {
          id: 'qr-19-3',
          sourceRef: 'Anton §10.1 Ex. 8(b)',
          prompt: String.raw`Find real numbers $k_1$ and $k_2$ satisfying $k_1(2 + 3i) + k_2(1 - 4i) = 7 + 5i$.`,
          options: [
            { label: 'A', text: String.raw`$k_1 = 3,\; k_2 = 1$` },
            { label: 'B', text: String.raw`$k_1 = 1,\; k_2 = 3$` },
            { label: 'C', text: String.raw`$k_1 = 2,\; k_2 = 3$` },
            { label: 'D', text: String.raw`$k_1 = 4,\; k_2 = -1$` },
            { label: 'E', text: String.raw`No real solutions exist` },
          ],
          correct: 'A',
          hint: String.raw`Equate real parts ($2k_1 + k_2 = 7$) and imaginary parts ($3k_1 - 4k_2 = 5$).`,
          solution: String.raw`Equating real and imaginary components yields $2k_1 + k_2 = 7$ and $3k_1 - 4k_2 = 5$. Substituting $k_2 = 7 - 2k_1$ gives $3k_1 - 4(7 - 2k_1) = 11k_1 - 28 = 5 \implies k_1 = 3,\; k_2 = 1$.`,
        },
        {
          id: 'qr-19-4',
          sourceRef: 'Anton §10.2 Ex. 17',
          prompt: String.raw`Which set of complex numbers $z$ forms a circle centered at $(0, 2)$ with radius $3$ on the Argand plane?`,
          options: [
            { label: 'A', text: String.raw`$|z + 2i| = 3$` },
            { label: 'B', text: String.raw`$|z - 2i| = 3$` },
            { label: 'C', text: String.raw`$|z - 2| = 3$` },
            { label: 'D', text: String.raw`$|z - 2i| = 9$` },
            { label: 'E', text: String.raw`$\operatorname{Im}(z) = 2$` },
          ],
          correct: 'B',
          hint: String.raw`$|z - z_0|$ measures distance from $z$ to center $z_0 = 0 + 2i$.`,
          solution: String.raw`Distance from $z$ to $z_0 = 2i$ equals $3$ is written $|z - 2i| = 3$.`,
        },
      ],
    },
    {
      id: 'lec-21-22',
      unitId: 'unit-2',
      numberLabel: 'A.2',
      sectionRef: '§10.3',
      referencePdf: '10.3.pdf (§10.3, Polar Form, DeMoivre & n-th Roots)',
      title: 'Polar Form, De Moivre & Roots',
      bigIdea:
        'Describe complex numbers by distance and angle so high powers become repeated rotations and all n-th roots form evenly spaced vertices on a single circle.',
      flowType: 'rules-first',
      visualizerId: 'polar-roots',
      quickFormulas: [
        {
          label: 'Polar & Exponential Form',
          math: String.raw`z = r(\cos\theta + i\sin\theta) = r e^{i\theta}, \qquad -\pi < \operatorname{Arg}(z) \le \pi`,
          rule: String.raw`Modulus $r = |z| > 0$ must be positive; check quadrant of $(x,y)$ before picking $\operatorname{Arg}(z)$.`,
        },
        {
          label: 'Polar Product, Quotient & DeMoivre',
          math: String.raw`z_1 z_2 = r_1 r_2 e^{i(\theta_1+\theta_2)}, \qquad \frac{z_1}{z_2} = \frac{r_1}{r_2}e^{i(\theta_1-\theta_2)}, \qquad z^n = r^n e^{in\theta}`,
          rule: String.raw`Reduce $\frac{m\pi}{d}$ modulo $2\pi$ by dividing $m$ by $2d$ (since $2\pi = \frac{2d\pi}{d}$).`,
        },
        {
          label: 'All n Distinct n-th Roots',
          math: String.raw`w_k = \sqrt[n]{r}\,e^{i(\theta + 2k\pi)/n}, \qquad k = 0, 1, \dots, n - 1`,
          rule: String.raw`Roots form a regular $n$-gon on circle $|w| = \sqrt[n]{r}$ spaced equally by $\Delta\theta = \frac{2\pi}{n}$.`,
        },
        {
          label: 'Hermitian Transpose vs. Plain Transpose',
          math: String.raw`A^* = \bar{A}^T \neq A^T \quad (\text{for complex matrices})`,
          rule: String.raw`The Hermitian (conjugate) transpose conjugates every entry in addition to transposing.`,
        },
      ],
      aiStarterPrompts: [
        String.raw`How do I find the principal argument $\operatorname{Arg}(z) \in (-\pi, \pi]$ in Quadrants II and III without falling for $\arctan$ traps?`,
        String.raw`Show me the fast modulo-$2\pi$ trick for huge powers like $\left(\frac{1}{2} - \frac{\sqrt{3}}{2}i\right)^{95}$.`,
        String.raw`Walk me through finding all $4$-th roots of $-16$ and sketching their square on the Argand plane.`,
      ],
      stage1Hook: {
        question: String.raw`How can you compute $(1 + i)^{10}$ or find all three cube roots of $-8$ without expanding huge polynomials?`,
        narrative: String.raw`In Cartesian form $a + bi$, multiplying numbers mixes real and imaginary terms at every step. Using **polar coordinates** instead describes $z$ by its distance from the origin $r = |z| > 0$ and its angle $\theta$ from the positive real axis:

$$z = r(\cos\theta + i\sin\theta) = r e^{i\theta}.$$

Take $z = 1 + i$, which has radius $r = \sqrt{2}$ and angle $\theta = 45^\circ$. Squaring it gives $z^2 = 2i$ (radius $2$, angle $90^\circ$), and cubing gives $z^3 = -2 + 2i$ (radius $2\sqrt{2}$, angle $135^\circ$).

Each power multiplies the radius by $r$ and adds $\theta$ to the angle, while taking $n$-th roots reverses the process by splitting a full $360^\circ$ circle into $n$ equal slices.`,
        visualCaption:
          String.raw`For z = 1 + i (radius √2, 45°), powers z² and z³ multiply the radius by √2 and rotate another +45° at each step.`,
        takeaway:
          String.raw`Cartesian form ($a + bi$) is built for adding; polar form $z = r(\cos\theta + i\sin\theta) = r e^{i\theta}$ turns powers and $n$-th roots into radius scaling and angle rotation.`,
      },
      stage2Theory: {
        sourcePdf: '10.3.pdf (§10.3, pp. 1–11)',
        items: [
          {
            badge: 'A.2 Polar & Exponential Form',
            title: 'Polar Form, Principal Argument & Euler’s Formula',
            formalStatement: String.raw`Any nonzero complex number $z = x + iy$ has radius $r = |z| = \sqrt{x^2 + y^2} > 0$, $x = r\cos\theta$, and $y = r\sin\theta$. Using Euler's formula $e^{i\theta} = \cos\theta + i\sin\theta$, we write $z = r e^{i\theta}$. The **principal argument** $\operatorname{Arg} z$ is the unique angle in $(-\pi, \pi]$.`,
            math: String.raw`z = r(\cos\theta + i\sin\theta) = r e^{i\theta}, \qquad r > 0, \qquad -\pi < \operatorname{Arg} z \le \pi`,
            visualTranslation: String.raw`Two common pitfalls: for $z = -1 - i$ in Quadrant III, $\arctan((-1)/(-1)) = \pi/4$ is $180^\circ$ off (the true principal argument is $-3\pi/4$). Also, $-3 e^{i\phi}$ has an invalid negative radius until rewritten as $3 e^{i(\phi + \pi)}$.`,
          },
          {
            badge: 'A.2 Polar Powers (De Moivre)',
            title: 'Polar Multiplication & Integer Powers',
            formalStatement: String.raw`In polar form, multiplying two complex numbers multiplies their radii and adds their angles, while dividing divides radii and subtracts angles. Repeating $n$ times gives the integer power rule (De Moivre's formula when $r = 1$):`,
            math: String.raw`z_1 z_2 = r_1 r_2 e^{i(\theta_1 + \theta_2)}, \qquad \frac{z_1}{z_2} = \frac{r_1}{r_2} e^{i(\theta_1 - \theta_2)}, \qquad z^n = r^n e^{in\theta}`,
            visualTranslation: String.raw`Failure case: when reducing an angle like $\frac{535\pi}{6}$ modulo $2\pi$, divide $535$ by $12$ (since $2\pi = \frac{12\pi}{6}$), not by $6$. Dividing by $6$ strips odd multiples of $\pi$ and flips the sign.`,
          },
          {
            badge: 'A.2 Complex Roots',
            title: 'All n Distinct n-th Roots on a Circle',
            formalStatement: String.raw`Every nonzero complex number $z = r e^{i\theta}$ has **exactly $n$ distinct $n$-th roots** solving $w^n = z$. They all share radius $\sqrt[n]{r}$ and sit at evenly spaced angles separated by $\frac{2\pi}{n}$:`,
            math: String.raw`w_k = \sqrt[n]{r}\,e^{i(\theta + 2k\pi)/n}, \qquad k = 0, 1, \dots, n - 1`,
            visualTranslation: String.raw`At $k = n$, the angle increases by $2\pi$ and lands back on $w_0$, so there are never more than $n$ roots. Check pure-imaginary guesses directly: for $z^3 = 27i$, $(3i)^3 = -27i$ fails, whereas $(-3i)^3 = +27i$ works.`,
          },
          {
            badge: 'A.2 Polar Conjugates & Matrices',
            title: 'Polar Conjugates & Conjugate Matrix Transpose',
            formalStatement: String.raw`In polar form, conjugating $z = r e^{i\theta}$ negates its angle to $\bar{z} = r e^{-i\theta}$, and taking the reciprocal inverts the radius as well: $z^{-1} = \frac{1}{r} e^{-i\theta}$. For complex matrices, the **conjugate (Hermitian) transpose** $A^* = \bar{A}^T$ both transposes and conjugates every entry.`,
            math: String.raw`\bar{z} = r e^{-i\theta}, \qquad z^{-1} = \frac{1}{r} e^{-i\theta}, \qquad A^* = \bar{A}^T \neq A^T`,
            visualTranslation: String.raw`Notice that $z^{-1} = \bar{z}$ holds only on the unit circle $|z| = 1$. For complex matrices, forgetting to conjugate entries when forming $A^*$ gives the plain transpose $A^T$ instead.`,
          },
        ],
        examRadar: [
          {
            trapTitle: 'Pitfall #1: Principal Argument Range & Quadrant III',
            detail: String.raw`Since $\operatorname{Arg} z \in (-\pi, \pi]$ (not $[0, 2\pi)$), for $z = -1 - i$ (Quadrant III), $\arctan((-1)/(-1)) = \pi/4$ is $180^\circ$ off. Always check BOTH $\cos\theta = x/r$ and $\sin\theta = y/r$ to get $\operatorname{Arg}(-1-i) = -3\pi/4$.`,
          },
          {
            trapTitle: 'Pitfall #2: Positive Radius in Polar Form',
            detail: String.raw`In polar form $r e^{i\theta}$, radius $r$ must be strictly positive ($r > 0$). Rewrite $-3 e^{i\phi}$ using $-1 = e^{i\pi}$ as $3 e^{i(\phi + \pi)}$ before reading off modulus or argument.`,
          },
          {
            trapTitle: 'Pitfall #3: Conjugation Reverses Angles',
            detail: String.raw`For $z = r e^{i\theta}$, the conjugate is $\bar{z} = r e^{-i\theta}$ and the reciprocal is $z^{-1} = \frac{1}{r}e^{-i\theta}$. Notice $z^{-1} = \bar{z}$ if and only if $|z| = 1$.`,
          },
          {
            trapTitle: 'Pitfall #4: Conjugate Transpose vs. Plain Transpose',
            detail: String.raw`For a complex matrix $A$, the **conjugate (Hermitian) transpose** $A^* = \bar{A}^T$ both transposes indices and conjugates every entry ($+i \leftrightarrow -i$), whereas the plain transpose $A^T$ only swaps rows and columns without conjugating.`,
          },
        ],
      },
      stage3Walkthrough1: {
        title: 'Finding All Cube Roots of -8 & Plotting the Regular Triangle',
        sourceRef: 'Anton §10.3 Example 3 (p. 8, Fig. 10.3.5)',
        difficulty: 'Foundational',
        problemStatement: String.raw`Find all three cube roots of $w = -8$ (i.e., solve $z^3 = -8$), express each root in both polar and standard $a + bi$ form, and sketch them in the complex plane.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Write w = -8 in Polar Form (r and Principal Angle θ)',
            narration: String.raw`Plot $w = -8 + 0i$ on the negative real axis. Its distance from the origin is $r = |-8| = 8$ (always positive), and its principal angle from the positive real axis is $\theta = \pi$ ($180^\circ$).`,
            algebra: String.raw`w = -8 = 8(\cos\pi + i\sin\pi) = 8 e^{i\pi}`,
            visualCue: 'Plotting w = -8 along the negative real axis with radius r = 8 and angle arc θ = π.',
          },
          {
            stepNumber: 2,
            title: 'Match Magnitudes ρ³ = 8 & Angles 3φ = π + 2kπ',
            narration: String.raw`Write an unknown cube root as $z = \rho e^{i\phi}$ with $\rho > 0$. By De Moivre's rule, $z^3 = \rho^3 e^{i(3\phi)}$ must match $8 e^{i\pi}$: so the radii satisfy $\rho^3 = 8 \implies \rho = \sqrt[3]{8} = 2$, and the angles match up to full $2\pi$ revolutions: $3\phi = \pi + 2k\pi$.`,
            algebra: String.raw`\rho = \sqrt[3]{8} = 2, \qquad \phi_k = \frac{\pi + 2k\pi}{3} = \frac{\pi}{3} + k\frac{2\pi}{3} \quad (k = 0, 1, 2)`,
            visualCue: 'Circle of radius 2 where all 3 cube roots lie, spaced by 2π/3 = 120°.',
          },
          {
            stepNumber: 3,
            title: 'Compute the First Cube Root (k = 0)',
            narration: String.raw`Set $k = 0$ in $\phi_k = \frac{\pi}{3} + k\frac{2\pi}{3}$ to divide the starting angle $\pi$ by $n = 3$, giving $\phi_0 = \frac{\pi}{3}$ ($60^\circ$), then convert to Cartesian form:`,
            algebra: String.raw`z_0 = 2\left(\cos\frac{\pi}{3} + i\sin\frac{\pi}{3}\right) = 2\left(\frac{1}{2} + i\frac{\sqrt{3}}{2}\right) = 1 + \sqrt{3}i`,
            visualCue: 'First root z₀ = 1 + √3i lies at 60° on the radius-2 circle.',
            qa: {
              id: 'qa-21-s3',
              studentName: 'Jordan',
              studentInitials: 'JD',
              avatarColor: 'emerald',
              question: String.raw`Why did $k = 0$ give $1 + \sqrt{3}i$ instead of the real cube root $-2$?`,
              answer: String.raw`In $\mathbb{C}$, $-8$ has three cube roots. Starting from angle $\theta = \pi$ and dividing by $3$ gives $\pi/3$ first ($1+\sqrt{3}i$), and the real root $-2$ appears at $k = 1$ ($\pi/3 + 2\pi/3 = \pi$).`,
            },
          },
          {
            stepNumber: 4,
            title: 'Rotate Twice by +2π/3 (+120°) for k = 1 and k = 2',
            narration: String.raw`Add $\frac{2\pi}{3}$ twice around the radius-$2$ circle:`,
            algebra: String.raw`k = 1:\; z_1 = 2(\cos\pi + i\sin\pi) = -2 \qquad\qquad k = 2:\; z_2 = 2\left(\cos\frac{5\pi}{3} + i\sin\frac{5\pi}{3}\right) = 2\left(\frac{1}{2} - i\frac{\sqrt{3}}{2}\right) = 1 - \sqrt{3}i`,
            visualCue: 'Rotating +120° lands on z₁ = -2 and +120° again lands on z₂ = 1 - √3i.',
            qa: {
              id: 'qa-21-s4',
              studentName: 'Aisha',
              studentInitials: 'AS',
              avatarColor: 'amber',
              question: String.raw`What happens if I plug in $k = 3$?`,
              answer: String.raw`At $k = 3$, the angle becomes $\frac{\pi}{3} + \frac{6\pi}{3} = \frac{\pi}{3} + 2\pi$, which lands back on $z_0 = 1 + \sqrt{3}i$. That is why $k$ runs strictly from $0$ to $n - 1$: there are always **exactly $n$ distinct roots**.`,
            },
          },
          {
            stepNumber: 5,
            title: 'Connect Vertices Into the Regular Equilateral Triangle',
            narration: String.raw`Connecting $z_0, z_1, z_2$ forms a regular equilateral triangle inscribed inside the circle $|z| = 2$. Because $w = -8$ is real, the non-real roots $1 \pm \sqrt{3}i$ appear as a **complex conjugate pair**, and the sum of all three roots is $(1+\sqrt{3}i) + (-2) + (1-\sqrt{3}i) = 0$.`,
            algebra: String.raw`z^3 + 8 = (z + 2)\bigl(z - (1+\sqrt{3}i)\bigr)\bigl(z - (1-\sqrt{3}i)\bigr) = (z + 2)(z^2 - 2z + 4)`,
            visualCue: 'Equilateral triangle connects all three cube roots symmetrically around the origin.',
          },
        ],
        finalSummary: String.raw`Whenever solving $z^n = w$, sketch the root circle of radius $\sqrt[n]{|w|}$, place $z_0$ at $\theta/n$, and step around in increments of $2\pi / n$.`,
      },
      stage4Walkthrough2: {
        title: 'High Power (-√3/2 + i/2)¹⁰⁷ & Solving z³ = 27i',
        sourceRef: 'Practice Problems',
        difficulty: 'Advanced',
        problemStatement: String.raw`**Part A:** Evaluate $\left(-\dfrac{\sqrt{3}}{2} + \dfrac{i}{2}\right)^{107}$ in standard $a + bi$ form.
**Part B:** Given $z^3 = 27i$, find all three complex roots $z$ (and identify which one appears in Quadrant II).`,
        steps: [
          {
            stepNumber: 1,
            title: 'Part A: Convert Base to Polar Form (Check Quadrant)',
            narration: String.raw`Let $w = -\frac{\sqrt{3}}{2} + \frac{1}{2}i$. First find modulus: $r = \sqrt{\frac{3}{4} + \frac{1}{4}} = 1$. Next check quadrant: $x = -\frac{\sqrt{3}}{2} < 0$ and $y = +\frac{1}{2} > 0$ places $w$ in **Quadrant II**. Reference angle is $\frac{\pi}{6}$ ($30^\circ$), so $\theta = \pi - \frac{\pi}{6} = \frac{5\pi}{6}$.`,
            algebra: String.raw`-\frac{\sqrt{3}}{2} + \frac{1}{2}i = 1 \cdot e^{i\,5\pi/6}`,
          },
          {
            stepNumber: 2,
            title: 'Part A: Apply DeMoivre’s Theorem & Reduce Modulo 2π',
            narration: String.raw`Multiply the angle by $107$: $\frac{5 \times 107}{6}\pi = \frac{535\pi}{6}$. To strip off full $2\pi = \frac{12\pi}{6}$ revolutions cleanly, divide $535$ by $12$: $12 \times 44 = 528$, leaving remainder **$7$**.`,
            algebra: String.raw`\left(e^{i\,5\pi/6}\right)^{107} = e^{i\,535\pi/6} = e^{i(44 \cdot 2\pi + 7\pi/6)} = e^{i\,7\pi/6}`,
            qa: {
              id: 'qa-21-m2',
              studentName: 'Owen',
              studentInitials: 'OW',
              avatarColor: 'cyan',
              question: String.raw`Why divide $535$ by $12$ instead of $6$?`,
              answer: String.raw`Because a full circle is **$2\pi$**, not $\pi$. With denominator $6$, one full revolution is $2\pi = \frac{12\pi}{6}$. Dividing by $6$ would discard odd multiples of $\pi$ and flip the sign of the final answer.`,
            },
          },
          {
            stepNumber: 3,
            title: String.raw`Part A: Convert $e^{i\,7\pi/6}$ Back to Cartesian Form`,
            narration: String.raw`Angle $\frac{7\pi}{6} = \pi + \frac{\pi}{6}$ sits in **Quadrant III** (both cosine and sine are negative):`,
            algebra: String.raw`e^{i\,7\pi/6} = \cos\frac{7\pi}{6} + i\sin\frac{7\pi}{6} = -\frac{\sqrt{3}}{2} - \frac{i}{2}`,
          },
          {
            stepNumber: 4,
            title: 'Part B: Solve z³ = 27i via Formula (10)',
            narration: String.raw`Write $27i = 27 e^{i\pi/2}$ ($r = 27 \implies \sqrt[3]{27} = 3$, $\theta = \pi/2$). Divide angle by $3$ to get $\theta_0 = \frac{\pi}{6}$, then add $\frac{2\pi}{3} = \frac{4\pi}{6}$ twice:`,
            algebra: String.raw`\begin{aligned} k=0:\; & 3 e^{i\pi/6} = 3\left(\frac{\sqrt{3}}{2} + \frac{1}{2}i\right) = \frac{3\sqrt{3}}{2} + \frac{3}{2}i \\ k=1:\; & 3 e^{i\,5\pi/6} = 3\left(-\frac{\sqrt{3}}{2} + \frac{1}{2}i\right) = -\frac{3\sqrt{3}}{2} + \frac{3}{2}i \quad (\text{Quadrant II}) \\ k=2:\; & 3 e^{i\,9\pi/6} = 3 e^{i\,3\pi/2} = -3i \end{aligned}`,
            qa: {
              id: 'qa-21-m4',
              studentName: 'Maya',
              studentInitials: 'MY',
              avatarColor: 'rose',
              question: String.raw`Why isn't $3i$ a cube root of $27i$?`,
              answer: String.raw`Checking directly: $(3i)^3 = 27 i^3 = 27(-i) = -27i \neq +27i$. Instead, **$-3i$** cubes to $+27i$ because $(-3i)^3 = -27(-i) = +27i$.`,
            },
          },
        ],
        finalSummary: String.raw`When reducing $\frac{m\pi}{d}$ modulo $2\pi$, divide $m$ by $2d$ (not $d$). For root problems like $z^3 = 27i$, check pure-imaginary candidates directly by cubing them.`,
      },
      stage5Lab: {
        intro: String.raw`Explore both tabs of the Polar & Roots playground below—De Moivre spirals and regular $n$-gon root polygons.`,
        challenges: [
          {
            id: 'ch-21-1',
            title: 'Unit Circle vs. Spiral Out / Spiral In',
            instruction: String.raw`In the **Powers (De Moivre)** tab, keep $n = 10$ and test $r = 0.85$, $r = 1.00$, and $r = 1.20$.`,
            revealInsight: String.raw`When $r < 1$, powers spiral inward toward $0$; when $r > 1$, they grow outward; only when $r = 1$ do they stay on the unit circle.`,
          },
          {
            id: 'ch-21-2',
            title: String.raw`Verify $\left(\frac{1}{2} + \frac{\sqrt{3}}{2}i\right)^{60}$ on the Unit Circle`,
            instruction: String.raw`Select the **$(\frac{1}{2} + \frac{\sqrt{3}}{2}i)^{60}$** preset and observe why it lands on $+1$.`,
            revealInsight: String.raw`Each multiplication rotates $+60^\circ$ ($\pi/3$) on the unit circle. Every $6$ steps completes one full $360^\circ$ loop, and $60$ is $10$ full loops, landing at $+1$.`,
          },
          {
            id: 'ch-21-3',
            title: 'Rotate a Square of 4th Roots',
            instruction: String.raw`Switch to **n-th Roots Polygon**, set $n = 4$, and drag target $w$ smoothly around a full $360^\circ$ circle.`,
            revealInsight: String.raw`As $w$ rotates by $360^\circ$, the square of $4$th roots rotates by $90^\circ$ ($\frac{360^\circ}{4}$), permuting the vertices.`,
          },
        ],
      },
      quickRecall: [
        {
          id: 'qr-21-1',
          sourceRef: 'Practice Problem',
          prompt: String.raw`Evaluate $\left(\dfrac{1}{2} + \dfrac{\sqrt{3}}{2}i\right)^{60}$.`,
          options: [
            { label: 'A', text: String.raw`$-1$` },
            { label: 'B', text: String.raw`$1$` },
            { label: 'C', text: String.raw`$i$` },
            { label: 'D', text: String.raw`$-i$` },
            { label: 'E', text: String.raw`$\dfrac{1}{2} - \dfrac{\sqrt{3}}{2}i$` },
          ],
          correct: 'B',
          tag: 'De Moivre Powers',
          hint: String.raw`Convert $\frac{1}{2} + \frac{\sqrt{3}}{2}i = e^{i\pi/3}$ and multiply angle by $60$.`,
          solution: String.raw`Here $r = 1$ and $\theta = \pi/3$. By DeMoivre's Theorem: $(e^{i\pi/3})^{60} = e^{i20\pi} = \cos(20\pi) + i\sin(20\pi) = 1$.`,
        },
        {
          id: 'qr-21-2',
          sourceRef: 'Practice Problem',
          prompt: String.raw`Given $z^3 = 27i$, which of the following is a valid value of $z$?`,
          options: [
            { label: 'A', text: String.raw`$-\dfrac{3\sqrt{3}}{2} + \dfrac{3}{2}i$` },
            { label: 'B', text: String.raw`$\dfrac{3}{2} - \dfrac{3\sqrt{3}}{2}i$` },
            { label: 'C', text: String.raw`$\dfrac{3\sqrt{3}}{2} - \dfrac{3}{2}i$` },
            { label: 'D', text: String.raw`$3i$` },
            { label: 'E', text: String.raw`$-\dfrac{3}{2} + \dfrac{3\sqrt{3}}{2}i$` },
          ],
          correct: 'A',
          tag: 'Complex Roots',
          hint: String.raw`Write $27i = 27 e^{i\pi/2}$, take radius $3$, and compute $k = 0, 1, 2$ at $\pi/6, 5\pi/6, 3\pi/2$.`,
          solution: String.raw`Roots have radius $\sqrt[3]{27} = 3$ and angles $\frac{\pi/2 + 2k\pi}{3} = \frac{\pi}{6}, \frac{5\pi}{6}, \frac{3\pi}{2}$. At $k = 1$ ($\frac{5\pi}{6}$): $z_1 = 3\left(-\frac{\sqrt{3}}{2} + \frac{1}{2}i\right) = -\frac{3\sqrt{3}}{2} + \frac{3}{2}i$.`,
        },
        {
          id: 'qr-21-3',
          sourceRef: 'Anton §10.3 Ex. 6(d)',
          prompt: String.raw`Use polar form to evaluate $(1 - i\sqrt{3})^{-10}$.`,
          options: [
            { label: 'A', text: String.raw`$-\dfrac{1}{2048} - \dfrac{\sqrt{3}}{2048}i$` },
            { label: 'B', text: String.raw`$\dfrac{1}{2048} + \dfrac{\sqrt{3}}{2048}i$` },
            { label: 'C', text: String.raw`$-512 - 512\sqrt{3}i$` },
            { label: 'D', text: String.raw`$-\dfrac{1}{1024} + \dfrac{\sqrt{3}}{1024}i$` },
            { label: 'E', text: String.raw`$\dfrac{1}{2048} - \dfrac{\sqrt{3}}{2048}i$` },
          ],
          correct: 'A',
          hint: String.raw`Write $1 - i\sqrt{3} = 2 e^{-i\pi/3}$, raise to $-10$ to get $2^{-10} e^{i\,10\pi/3}$, and reduce $10\pi/3 \equiv 4\pi/3 \pmod{2\pi}$.`,
          solution: String.raw`Since $1 - i\sqrt{3} = 2 e^{-i\pi/3}$:
$$(1 - i\sqrt{3})^{-10} = 2^{-10} e^{i\,10\pi/3} = \frac{1}{1024} e^{i\,4\pi/3} = \frac{1}{1024}\left(-\frac{1}{2} - \frac{\sqrt{3}}{2}i\right) = -\frac{1}{2048} - \frac{\sqrt{3}}{2048}i.$$`,
        },
        {
          id: 'qr-21-4',
          sourceRef: 'Anton §10.2–10.3',
          prompt: String.raw`Let $A = \begin{bmatrix} 1+2i & 3 \\ 0 & 4-i \end{bmatrix}$. What is the conjugate transpose $A^* = \bar{A}^T$ compared to the plain transpose $A^T$?`,
          options: [
            { label: 'A', text: String.raw`$A^*$ conjugates without transposing; $A^T$ transposes` },
            { label: 'B', text: String.raw`$A^* = \begin{bmatrix} 1-2i & 0 \\ 3 & 4+i \end{bmatrix}$ (conjugate transpose); $A^T = \begin{bmatrix} 1+2i & 0 \\ 3 & 4-i \end{bmatrix}$ (plain transpose)` },
            { label: 'C', text: String.raw`Both return $\begin{bmatrix} 1+2i & 0 \\ 3 & 4-i \end{bmatrix}$` },
            { label: 'D', text: String.raw`$A^*$ computes the inverse $A^{-1}$` },
            { label: 'E', text: String.raw`$A^T$ negates all imaginary parts` },
          ],
          correct: 'B',
          hint: String.raw`The conjugate transpose flips row/column indices and conjugates every entry; plain transpose only swaps indices.`,
          solution: String.raw`The conjugate transpose $A^* = \bar{A}^T$ flips both row/column indices and imaginary signs, whereas the non-conjugate transpose $A^T$ swaps indices without conjugating.`,
        },
      ],
    },
  ],
  summary: {
    unitId: 'unit-2',
    title: 'Complex Numbers Summary',
    subtitle: 'Review §10.1–§10.3: Argand geometry, division, DeMoivre powers, and n-th roots.',
    cheatSheet: [
      {
        heading: 'Argand Plane & Conjugates (§10.1–10.2)',
        formula: String.raw`z + \bar{z} = 2\operatorname{Re}(z), \quad z - \bar{z} = 2i\operatorname{Im}(z), \quad z\bar{z} = |z|^2`,
        points: [
          String.raw`$\operatorname{Im}(a + bi) = b \in \mathbb{R}$ (no $i$). Never compare complex numbers with $<$ or $>$.`,
          String.raw`Multiply by $i$ = $90^\circ$ CCW rotation: $\operatorname{Re}(iz) = -\operatorname{Im}(z)$.`,
          String.raw`Division: $\frac{z_1}{z_2} = \frac{z_1 \bar{z}_2}{|z_2|^2}$.`,
        ],
      },
      {
        heading: 'Polar Form, DeMoivre & Roots (§10.3)',
        formula: String.raw`z = r e^{i\theta} \implies z^n = r^n e^{in\theta}, \quad w_k = \sqrt[n]{r}\,e^{i(\theta + 2k\pi)/n}`,
        points: [
          String.raw`Principal argument strictly in $(-\pi, \pi]$. Always check quadrant via $(\cos\theta, \sin\theta)$.`,
          String.raw`Reduce $\frac{m\pi}{d}$ modulo $2\pi$ by dividing $m$ by $2d$.`,
          String.raw`All $n$ roots sit on circle radius $\sqrt[n]{r}$ as vertices of a regular $n$-gon spaced by $2\pi/n$.`,
        ],
      },
      {
        heading: 'Hermitian Transpose & Loci',
        formula: String.raw`A^* = \bar{A}^T, \quad |z - z_0| = r`,
        points: [
          String.raw`$|z - z_0| = r$ describes a circle of radius $r$ centered at $z_0$ in the Argand plane.`,
          String.raw`Conjugate transpose $A^* = \bar{A}^T$ flips both indices and imaginary signs; plain $A^T$ only swaps indices.`,
        ],
      },
    ],
    mcqs: [
      {
        id: 'u2-sum-1',
        sourceRef: 'Practice Problem',
        prompt: String.raw`Evaluate $\left(-\dfrac{\sqrt{3}}{2} + \dfrac{i}{2}\right)^{107}$.`,
        options: [
          { label: 'A', text: String.raw`$\dfrac{\sqrt{3}}{2} - \dfrac{i}{2}$` },
          { label: 'B', text: String.raw`$-\dfrac{\sqrt{3}}{2} + \dfrac{i}{2}$` },
          { label: 'C', text: String.raw`$\dfrac{1}{2} - \dfrac{\sqrt{3}}{2}i$` },
          { label: 'D', text: String.raw`$-\dfrac{1}{2} - \dfrac{\sqrt{3}}{2}i$` },
          { label: 'E', text: String.raw`$-\dfrac{\sqrt{3}}{2} - \dfrac{i}{2}$` },
        ],
        correct: 'E',
        tag: 'De Moivre High Power',
        hint: String.raw`Write $-\frac{\sqrt{3}}{2} + \frac{i}{2} = e^{i\,5\pi/6}$ and reduce $535\pi/6$ modulo $2\pi = 12\pi/6$.`,
        solution: String.raw`In polar form, $-\frac{\sqrt{3}}{2} + \frac{i}{2} = e^{i\,5\pi/6}$. Raising to the 107th power gives $e^{i\,535\pi/6}$. Since $535 = 12(44) + 7$, $e^{i\,535\pi/6} = e^{i\,7\pi/6} = -\frac{\sqrt{3}}{2} - \frac{i}{2}$.`,
      },
      {
        id: 'u2-sum-2',
        sourceRef: 'Anton §10.3 Ex. 7(f)',
        prompt: String.raw`Which of the following is one of the 4th roots of $w = -8 + 8\sqrt{3}i$?`,
        options: [
          { label: 'A', text: String.raw`$\sqrt{3} + i$` },
          { label: 'B', text: String.raw`$2 + 2\sqrt{3}i$` },
          { label: 'C', text: String.raw`$1 + \sqrt{3}i$` },
          { label: 'D', text: String.raw`$-2$` },
          { label: 'E', text: String.raw`$2i$` },
        ],
        correct: 'A',
        hint: String.raw`Compute $|w| = \sqrt{64 + 192} = 16 \implies \sqrt[4]{16} = 2$, and $\operatorname{Arg}(w) = \frac{2\pi}{3} \implies \theta_0 = \frac{\pi}{6}$.`,
        solution: String.raw`Here $r = 16$ and $\theta = \frac{2\pi}{3}$ (Q II). Thus $w_0 = 16^{1/4} e^{i(2\pi/3)/4} = 2 e^{i\pi/6} = 2\left(\frac{\sqrt{3}}{2} + \frac{1}{2}i\right) = \sqrt{3} + i$.`,
      },
      {
        id: 'u2-sum-3',
        sourceRef: 'Anton §10.3 Ex. 1(b)',
        prompt: String.raw`What is the **principal argument** $\operatorname{Arg}(-1 - i)$ using the standard range $(-\pi, \pi]$?`,
        options: [
          { label: 'A', text: String.raw`$\dfrac{\pi}{4}$` },
          { label: 'B', text: String.raw`$\dfrac{5\pi}{4}$` },
          { label: 'C', text: String.raw`$-\dfrac{3\pi}{4}$` },
          { label: 'D', text: String.raw`$-\dfrac{\pi}{4}$` },
          { label: 'E', text: String.raw`$\dfrac{3\pi}{4}$` },
        ],
        correct: 'C',
        hint: String.raw`$-1 - i$ sits in Quadrant III, and principal argument MUST lie inside $(-\pi, \pi]$.`,
        solution: String.raw`Both $x = -1 < 0$ and $y = -1 < 0$ place $z$ in Quadrant III. The angle inside $(-\pi, \pi]$ is $-\pi + \frac{\pi}{4} = -\frac{3\pi}{4}$ (note $\frac{5\pi}{4} > \pi$ is not the principal argument).`,
      },
      {
        id: 'u2-sum-4',
        sourceRef: 'Anton §10.3 Ex. 22',
        prompt: String.raw`Which statement correctly contrasts the conjugate transpose $A^* = \bar{A}^T$ and plain transpose $A^T$ of a complex matrix $A$?`,
        options: [
          { label: 'A', text: String.raw`$A^*$ transposes indices and negates every imaginary part; $A^T$ only swaps rows and columns` },
          { label: 'B', text: String.raw`$A^*$ and $A^T$ are always identical` },
          { label: 'C', text: String.raw`$A^*$ conjugates entries without transposing` },
          { label: 'D', text: String.raw`$A^*$ negates real parts instead of imaginary parts` },
          { label: 'E', text: String.raw`$(AB)^* = A^* B^*$` },
        ],
        correct: 'A',
        hint: String.raw`Remember $(AB)^* = B^* A^*$, and $A^* = \bar{A}^T$ combines transpose with entrywise complex conjugation.`,
        solution: String.raw`By definition, $A^* = \bar{A}^T$ swaps row/column indices and conjugates every entry ($a+bi \mapsto a-bi$), whereas $A^T$ swaps indices without conjugating.`,
      },
      {
        id: 'u2-sum-5',
        sourceRef: 'Anton §10.3 Ex. 4',
        prompt: String.raw`Find the modulus of $z = \dfrac{(3 + 4i)(1 - i)}{1 + \sqrt{3}i}$.`,
        options: [
          { label: 'A', text: String.raw`$\dfrac{5\sqrt{2}}{2}$` },
          { label: 'B', text: String.raw`$\dfrac{5}{2}$` },
          { label: 'C', text: String.raw`$5\sqrt{2}$` },
          { label: 'D', text: String.raw`$\dfrac{7\sqrt{2}}{4}$` },
          { label: 'E', text: String.raw`$\sqrt{10}$` },
        ],
        correct: 'A',
        hint: String.raw`Use $|z_1 z_2 / z_3| = |z_1||z_2|/|z_3|$.`,
        solution: String.raw`Take moduli directly without expanding: $|z| = \frac{\sqrt{9+16}\cdot\sqrt{1+1}}{\sqrt{1+3}} = \frac{5\sqrt{2}}{2}$.`,
      },
      {
        id: 'u2-sum-6',
        sourceRef: 'Anton §10.2 Ex. 15(b)',
        prompt: String.raw`Solve $(4 - 3i)\bar{z} = i$ for $z$.`,
        options: [
          { label: 'A', text: String.raw`$-\dfrac{3}{25} + \dfrac{4}{25}i$` },
          { label: 'B', text: String.raw`$-\dfrac{3}{25} - \dfrac{4}{25}i$` },
          { label: 'C', text: String.raw`$\dfrac{3}{25} + \dfrac{4}{25}i$` },
          { label: 'D', text: String.raw`$\dfrac{4}{25} - \dfrac{3}{25}i$` },
          { label: 'E', text: String.raw`$-\dfrac{4}{25} + \dfrac{3}{25}i$` },
        ],
        correct: 'B',
        hint: String.raw`Solve for $\bar{z}$ first, then take the conjugate of your answer to get $z$.`,
        solution: String.raw`$\bar{z} = \frac{i(4+3i)}{16+9} = \frac{-3 + 4i}{25}$, so taking conjugates gives $z = -\frac{3}{25} - \frac{4}{25}i$.`,
      },
    ],
  },
};
