import { UnitData } from '../types/curriculum';

export const UNIT_2: UnitData = {
  id: 'unit-2',
  number: 2,
  title: 'Complex Numbers',
  shortTitle: 'Complex Numbers',
  sections: '§10.1–10.3',
  accent: 'violet',
  lectures: [
    {
      id: 'lec-19-20',
      unitId: 'unit-2',
      numberLabel: 'Lecture 19–20',
      sectionRef: '§10.1–10.2',
      referencePdf: '10.1.pdf & 10.2.pdf (§10.1–§10.2)',
      title: 'Complex Plane, Conjugates & Operations',
      bigIdea:
        'Complex numbers z = a + bi turn the 2D plane into a true number system where addition is vector addition, conjugation z̄ is reflection across the real axis, and multiplying by i rotates 90° counterclockwise!',
      visualizerId: 'argand',
      stage1Hook: {
        question: String.raw`Why did mathematicians invent $i = \sqrt{-1}$—and what does multiplying a 2D vector by $i$ or taking its conjugate $\bar{z}$ actually DO geometrically?`,
        narrative: String.raw`In Unit 1, a $90^\circ$ rotation matrix $\begin{bmatrix} 0 & -1 \\ 1 & 0 \end{bmatrix}$ had characteristic equation $\lambda^2 + 1 = 0$—no real roots! Real numbers live on a 1D line, so the only way to square to a negative number is to **step off the real line into a second dimension**.

Look at the Argand diagram below. Plotting $z = a + bi$ at $(a, b)$ gives every algebraic operation an unmistakable geometric meaning:
- Taking the **conjugate $\bar{z} = a - bi$** mirrors $z$ straight across the horizontal real axis!
- Multiplying by **$i$** maps $z = a + bi \mapsto iz = -b + ai$—rotating the arrow **exactly $90^\circ$ counterclockwise**! Do it twice ($i^2 z = -z$) and you rotate $180^\circ$, landing on $-z$!

Suddenly $i^2 = -1$ isn't mysterious at all: two $90^\circ$ turns equal a $180^\circ$ reversal!`,
        visualCaption:
          'On the Argand plane, conjugation z̄ mirrors z across the real axis while multiplying by i swings z exactly 90° counterclockwise along the dashed circle of radius |z|.',
        takeaway:
          'Conjugation = reflection across the real axis; multiplication by i = 90° counterclockwise rotation; division = multiply top and bottom by the denominator’s conjugate so the bottom collapses onto the positive real axis.',
      },
      stage2Theory: {
        sourcePdf: '10.1.pdf & 10.2.pdf (§10.1–§10.2)',
        items: [
          {
            badge: 'Definitions (§10.1, pp. 1–7)',
            title: 'Complex Numbers, Real/Imaginary Parts & Argand Operations',
            formalStatement: String.raw`A **complex number** is an ordered pair $(a, b)$ written $z = a + bi$ where $i^2 = -1$, with **real part** $\operatorname{Re}(z) = a$ and **imaginary part** $\operatorname{Im}(z) = b$ (both $a, b \in \mathbb{R}$!). Equality requires $a = c$ AND $b = d$.

Multiplication uses FOIL with $i^2 = -1$:
$$(a + bi)(c + di) = (ac - bd) + (ad + bc)i.$$`,
            math: String.raw`z = a + bi \implies \operatorname{Re}(z) = a,\quad \operatorname{Im}(z) = b \in \mathbb{R}, \qquad iz = -b + ai`,
            bullets: [
              String.raw`**Remark (§10.1 p. 8):** Unlike $\mathbb{R}$, complex numbers have **NO order relation**—never write $z_1 < z_2$! Inequalities only apply to real quantities like $|z|$, $\operatorname{Re}(z)$, or $\operatorname{Im}(z)$.`,
            ],
            visualTranslation: String.raw`Addition $(a+bi)+(c+di)$ obeys the exact 2D parallelogram rule from $\mathbb{R}^2$. Multiplication, however, has no $\mathbb{R}^2$ vector analog—it combines scaling and rotation!`,
          },
          {
            badge: 'Theorems 10.2.1 & 10.2.2 (§10.2, pp. 1–5)',
            title: 'Conjugate, Modulus & Complex Division Formula',
            formalStatement: String.raw`For $z = a + bi$, its **complex conjugate** is $\bar{z} = a - bi$ and its **modulus (absolute value)** is $|z| = \sqrt{a^2 + b^2}$.

- **Theorem 10.2.1:** $z\bar{z} = |z|^2 = a^2 + b^2$ (always a nonnegative real number!).
- **Theorem 10.2.2 (Division Formula):** For any $z_2 \neq 0$, $z_1 = z_2 z$ has the unique solution:`,
            math: String.raw`\frac{z_1}{z_2} = \frac{z_1 \bar{z}_2}{z_2 \bar{z}_2} = \frac{1}{|z_2|^2} z_1 \bar{z}_2`,
            visualTranslation: String.raw`Why multiply numerator and denominator by $\bar{z}_2$? Because reflecting $z_2$ across the real axis cancels its angle completely, collapsing $z_2 \bar{z}_2 = |z_2|^2$ straight onto the positive real axis so you're just dividing by a plain real number!`,
          },
          {
            badge: 'Theorem 10.2.3 (§10.2, p. 7)',
            title: 'Properties of Conjugation & Real/Imaginary Recovery',
            formalStatement: String.raw`Conjugation distributes across every arithmetic operation:
$$\overline{z_1 \pm z_2} = \bar{z}_1 \pm \bar{z}_2, \qquad \overline{z_1 z_2} = \bar{z}_1 \bar{z}_2, \qquad \overline{(z_1 / z_2)} = \bar{z}_1 / \bar{z}_2, \qquad \overline{\bar{z}} = z.$$
Moreover, $z = \bar{z} \iff z \in \mathbb{R}$, and adding/subtracting $z$ and $\bar{z}$ isolates its parts:`,
            math: String.raw`z + \bar{z} = 2\operatorname{Re}(z), \qquad z - \bar{z} = 2i\operatorname{Im}(z), \qquad \operatorname{Re}(iz) = -\operatorname{Im}(z)`,
            visualTranslation: String.raw`Adding $z$ and its vertical mirror $\bar{z}$ cancels the vertical components, landing horizontally at $2a$. Subtracting cancels the horizontal components, landing vertically at $2bi$!`,
          },
        ],
        examRadar: [
          {
            trapTitle: 'Scantron Trap #1: Im(z) Has NO "i" In It!',
            detail: String.raw`**Real Test #2 Q17:** Given $z = \frac{3+2i}{2+i} = \frac{8}{5} + \frac{1}{5}i$, what is $\operatorname{Im}(z)$? The answer is **$\frac{1}{5}$**—NOT $\frac{1}{5}i$! Choice (e) and (a) put an $i$ there specifically to catch hurried students.`,
          },
          {
            trapTitle: 'Scantron Trap #2: Re(iz) = -Im(z) (Minus Sign!)',
            detail: String.raw`**Authentic Exam Problem #5:** Is $\operatorname{Re}(iz) = \operatorname{Im}(z)$ always true? **FALSE!** Because $iz = i(a+bi) = -b + ai$, $\operatorname{Re}(iz) = -b = -\operatorname{Im}(z)$!`,
          },
          {
            trapTitle: 'Scantron Trap #3: z - z̄ = 2i Im(z), NOT 2i Re(z)!',
            detail: String.raw`**Authentic Exam Problem #5:** Always plug in a quick test number like $z = 1 + 2i$ ($\bar{z} = 1 - 2i$): $z - \bar{z} = 4i = 2i(2) = 2i\operatorname{Im}(z)$, NOT $2i(1)$!`,
          },
          {
            trapTitle: 'Geometric Locus Tip (§10.2 Ex. 17–18)',
            detail: String.raw`Remember $|z - z_0|$ is Euclidean distance from $z$ to $z_0$: so $|z - z_0| = r$ is a **circle** centered at $z_0$ of radius $r$, and $|z - i| = |z + i|$ is the perpendicular bisector (the real axis)!`,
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
              answer: String.raw`No! Multiply BOTH top and bottom by the conjugate of the **denominator** ($\bar{z}_2 / \bar{z}_2 = 1$). Multiplying by $1$ never changes the value of the fraction, and guarantees the bottom becomes real!`,
            },
          },
          {
            stepNumber: 3,
            title: 'Collapse the Denominator Using z₂ z̄₂ = |z₂|²',
            narration: String.raw`Apply Theorem 10.2.1 to the denominator: the imaginary cross-terms cancel identically, leaving the pure real squared modulus $1^2 + (-2)^2 = 5$!`,
            algebra: String.raw`z_2 \bar{z}_2 = (1 - 2i)(1 + 2i) = 1^2 - (2i)^2 = 1 + 4 = 5 = |z_2|^2`,
            visualCue: 'Denominator product z₂z̄₂ = 5 lands squarely on the positive real axis!',
          },
          {
            stepNumber: 4,
            title: 'Expand the Numerator z₁ z̄₂ Carefully (Watch i² = -1!)',
            narration: String.raw`Multiply $(3 + 4i)(1 + 2i)$ term by term and replace $8i^2$ with $-8$:`,
            algebra: String.raw`(3 + 4i)(1 + 2i) = 3(1) + 3(2i) + 4i(1) + 4i(2i) = 3 + 6i + 4i + 8(-1) = -5 + 10i`,
            visualCue: 'Plotting the numerator product z₁z̄₂ = -5 + 10i (amber) in Quadrant II.',
            qa: {
              id: 'qa-19-s4',
              studentName: 'Marcus',
              studentInitials: 'MC',
              avatarColor: 'cyan',
              question: String.raw`Wait—why did $(3+4i)(1+2i)$ end up with a negative real part $-5$ when both starting numbers had positive real parts?`,
              answer: String.raw`Because multiplying two Quadrant I numbers ADDS their angles! Here $\arg(3+4i) \approx 53^\circ$ and $\arg(1+2i) \approx 63^\circ$, so their sum is $\approx 116^\circ$, swinging past $90^\circ$ straight into Quadrant II!`,
            },
          },
          {
            stepNumber: 5,
            title: 'Divide Both Parts by |z₂|² = 5 & Verify Modulus',
            narration: String.raw`Split the fraction cleanly into real and imaginary parts, and check the modulus ratio $|z_1/z_2| = |z_1|/|z_2|$:`,
            algebra: String.raw`\frac{3 + 4i}{1 - 2i} = \frac{-5 + 10i}{5} = -1 + 2i \qquad \left(|-1 + 2i| = \sqrt{1 + 4} = \sqrt{5} = \frac{5}{\sqrt{5}} \checkmark\right)`,
            visualCue: 'Final quotient -1 + 2i glows in violet on its exact modulus circle of radius √5!',
          },
        ],
        finalSummary: String.raw`Quick cross-check: multiply your answer back by the denominator! $(1 - 2i)(-1 + 2i) = -1 + 2i + 2i - 4i^2 = 3 + 4i$ ✓.`,
      },
      stage4Walkthrough2: {
        title: 'Midterm-Caliber: Complex Fractions, Im(z) Trap (Test #2 Q17) & Conjugate Equations',
        sourceRef: 'Real Term Test #2 Q17 & Anton §10.2 Ex. 14 & Ex. 15(b)',
        difficulty: 'Midterm-Caliber',
        problemStatement: String.raw`**Part A (Test #2 Q17):** Find $\operatorname{Im}(z)$ given $z = \dfrac{3 + 2i}{2 + i}$.
**Part B (Anton §10.2 Ex. 14):** Simplify $\dfrac{1 - 2i}{3 + 4i} - \dfrac{2 + i}{5i}$ into $a + bi$ form.
**Part C (Anton §10.2 Ex. 15b):** Solve $(4 - 3i)\bar{z} = i$ for $z$.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Part A: Rationalize (3 + 2i)/(2 + i) & Avoid the "i" Trap!',
            narration: String.raw`Multiply top and bottom by $\overline{2 + i} = 2 - i$ (denominator $= 2^2 + 1^2 = 5$):`,
            algebra: String.raw`z = \frac{(3 + 2i)(2 - i)}{2^2 + 1^2} = \frac{6 - 3i + 4i - 2i^2}{5} = \frac{8 + i}{5} = \frac{8}{5} + \frac{1}{5}i \implies \operatorname{Im}(z) = \frac{1}{5}`,
            qa: {
              id: 'qa-19-m1',
              studentName: 'Tessa',
              studentInitials: 'TS',
              avatarColor: 'rose',
              question: String.raw`Hold on—why isn't $\operatorname{Im}(z) = \frac{1}{5}i$?`,
              answer: String.raw`By Definition (§10.1 p. 4), for $z = a + bi$, $\operatorname{Re}(z) = a$ and $\operatorname{Im}(z) = b$ are BOTH **real numbers**! Putting an $i$ on $\operatorname{Im}(z)$ is the single most common Term Test #2 trap on Question 17!`,
            },
          },
          {
            stepNumber: 2,
            title: 'Part B: Simplify Each Complex Fraction Separately',
            narration: String.raw`For the first term, multiply by $(3 - 4i)/(3 - 4i)$ (bottom $= 25$). For the second term $\frac{2+i}{5i}$, don't use $5-0i$—just multiply top and bottom by $-i$ (since $i(-i) = 1$)!`,
            algebra: String.raw`\frac{(1-2i)(3-4i)}{25} = \frac{3 - 4i - 6i + 8i^2}{25} = \frac{-5 - 10i}{25} = -\frac{1}{5} - \frac{2}{5}i, \qquad \frac{(2+i)(-i)}{5i(-i)} = \frac{-2i - i^2}{5} = \frac{1}{5} - \frac{2}{5}i`,
          },
          {
            stepNumber: 3,
            title: 'Part B: Subtract Cleanly (Imaginary Parts Cancel!)',
            narration: String.raw`Watch the subtraction sign across parentheses:`,
            algebra: String.raw`\left(-\frac{1}{5} - \frac{2}{5}i\right) - \left(\frac{1}{5} - \frac{2}{5}i\right) = -\frac{2}{5} + 0i = -\frac{2}{5}`,
          },
          {
            stepNumber: 4,
            title: 'Part C: Solve (4 - 3i)z̄ = i — Don’t Forget the Final Conjugate!',
            narration: String.raw`First isolate $\bar{z}$ by dividing by $4 - 3i$ ($|4-3i|^2 = 16 + 9 = 25$), then conjugate BOTH sides to recover $z$ itself:`,
            algebra: String.raw`\bar{z} = \frac{i(4 + 3i)}{25} = \frac{-3 + 4i}{25} = -\frac{3}{25} + \frac{4}{25}i \implies z = \overline{\bar{z}} = -\frac{3}{25} - \frac{4}{25}i`,
            qa: {
              id: 'qa-19-m4',
              studentName: 'Owen',
              studentInitials: 'OW',
              avatarColor: 'cyan',
              question: String.raw`Could I have conjugated both sides of $(4-3i)\bar{z} = i$ FIRST before dividing?`,
              answer: String.raw`Clever! Yes—by Theorem 10.2.3(c), $\overline{(4-3i)\bar{z}} = \bar{i} \implies (4+3i)z = -i \implies z = \frac{-i(4-3i)}{25} = -\frac{3}{25} - \frac{4}{25}i$. Exact same answer, zero chance of forgetting the final conjugate!`,
            },
          },
        ],
        finalSummary: String.raw`Always watch three details in §10.1–10.2: (1) $\operatorname{Im}(z)$ is real (no $i$), (2) $i(-i) = +1$ simplifies pure-imaginary denominators instantly, and (3) conjugate both sides when solving for $z$ from $\bar{z}$.`,
      },
      stage5Lab: {
        intro: String.raw`Unlock the interactive Argand Plane below and run all 3 experiments by dragging $z = a + bi$ directly.`,
        challenges: [
          {
            id: 'ch-19-1',
            title: 'Disprove Exam Trap Re(iz) = Im(z)',
            instruction: String.raw`Drag $z$ to $3 + 2i$ (Quadrant I) with **Rotate iz** checked. Compare $\operatorname{Re}(iz)$ against $\operatorname{Im}(z)$.`,
            revealInsight: String.raw`$iz = -2 + 3i$ swings $90^\circ$ into Quadrant II, so $\operatorname{Re}(iz) = -2 = -\operatorname{Im}(z)$ (opposite sign!).`,
          },
          {
            id: 'ch-19-2',
            title: 'Contrast z + z̄ vs. z - z̄ Geometrically',
            instruction: String.raw`Turn ON both $z + \bar{z}$ and $z - \bar{z}$ and drag $z$ purely onto the imaginary axis ($a = 0, b = 3$).`,
            revealInsight: String.raw`On the imaginary axis, $\bar{z} = -z$, so $z + \bar{z}$ collapses to $0$ while $z - \bar{z} = 6i = 2i\operatorname{Im}(z)$ shoots vertically up the imaginary axis!`,
          },
          {
            id: 'ch-19-3',
            title: 'Test Pure Real Numbers',
            instruction: String.raw`Drag $z$ onto the horizontal real axis ($b = 0$) and watch $\bar{z}$ and $z - \bar{z}$.`,
            revealInsight: String.raw`$z$ and $\bar{z}$ overlap identically ($z = \bar{z} \iff z \in \mathbb{R}$) and $z - \bar{z} = 0$!`,
          },
        ],
      },
      quickRecall: [
        {
          id: 'qr-19-1',
          sourceRef: 'Authentic Exam Problem #5',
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
          tag: 'Authentic Exam Style',
          hint: String.raw`Write $z = a + bi$ (or plug in $z = 1 + 2i$) and evaluate both statements.`,
          solution: String.raw`With $z = a + bi$: $iz = -b + ai \implies \operatorname{Re}(iz) = -b = -\operatorname{Im}(z) \neq \operatorname{Im}(z)$ when $b \neq 0$. Also $z - \bar{z} = 2bi = 2i\operatorname{Im}(z) \neq 2i\operatorname{Re}(z)$ when $a \neq b$. Hence **Neither**.`,
        },
        {
          id: 'qr-19-2',
          sourceRef: 'Term Test #2 Q17',
          prompt: String.raw`Find $\operatorname{Im}(z)$ given $z = \dfrac{3 + 2i}{2 + i}$.`,
          options: [
            { label: 'A', text: String.raw`$\dfrac{7}{5}i$` },
            { label: 'B', text: String.raw`$\dfrac{1}{5}$` },
            { label: 'C', text: String.raw`$-\dfrac{2}{5}$` },
            { label: 'D', text: String.raw`$3$` },
            { label: 'E', text: String.raw`$\dfrac{2}{\sqrt{5}}i$` },
          ],
          correct: 'B',
          tag: 'Authentic Test #2',
          hint: String.raw`Multiply top and bottom by $2 - i$, and remember $\operatorname{Im}(z)$ is a REAL number (no $i$)!`,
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
      numberLabel: 'Lecture 21–22',
      sectionRef: '§10.3',
      referencePdf: '10.3.pdf (§10.3, Polar Form, DeMoivre & n-th Roots)',
      title: "Polar Form, De Moivre's Theorem & Complex Roots",
      bigIdea:
        'Writing z = r e^(iθ) turns complex multiplication into "multiply radii, add angles"—turning z^107 into a 10-second rotation and revealing that all n-th roots of w sit as vertices of a regular n-gon on a single circle!',
      visualizerId: 'polar-roots',
      stage1Hook: {
        question: String.raw`How could anyone possibly compute $\left(-\frac{\sqrt{3}}{2} + \frac{i}{2}\right)^{107}$ by hand on a 75-minute exam—or find ALL 4 complex solutions to $z^4 = -8 + 8\sqrt{3}i$?`,
        narrative: String.raw`If you tried expanding $\left(-\frac{\sqrt{3}}{2} + \frac{i}{2}\right)^{107}$ in Cartesian form $a + bi$, you'd be writing 108 binomial terms until tomorrow morning.

Now switch to **polar coordinates** $(r, \theta)$—how far from the origin ($r = |z|$) and what angle from the positive real axis ($\theta$). Watch the guided diagram below: every time you multiply by $z$, its length multiplies by $r$ and its angle **adds $\theta$**!

Raising a unit-circle number ($r = 1$) to the 107th power doesn't change its length at all—it just spins around the unit circle $107$ steps of $\theta$! And reversing that spin to find $n$-th roots ($z^n = w$) cuts the full $360^\circ$ circle into $n$ perfectly symmetric slices—forming a glowing **regular $n$-gon**!`,
        visualCaption:
          'In polar form, each power z, z², z³ scales radius to rⁿ and adds angle θ repeatedly—turning algebra into pure geometry.',
        takeaway:
          'Cartesian form (a + bi) is built for adding; Polar form (r e^(iθ)) is built for multiplying, dividing, high powers, and n-th roots!',
      },
      stage2Theory: {
        sourcePdf: '10.3.pdf (§10.3, pp. 1–11)',
        items: [
          {
            badge: 'Polar & Exponential Form (§10.3, Eqs. 1–2, 11–14)',
            title: 'Polar Form, Principal Argument & Euler’s Formula',
            formalStatement: String.raw`Every nonzero complex number $z = x + iy$ can be written in **polar form** using $r = |z| = \sqrt{x^2 + y^2}$, $x = r\cos\theta$, and $y = r\sin\theta$, and in **exponential form** via Euler's formula $e^{i\theta} = \cos\theta + i\sin\theta$:

- **Argument $\arg z$** (lowercase ` + "`a`" + String.raw`): ANY angle $\theta$ from $+x$ axis (not unique: $\theta + 2k\pi$ also works).
- **Principal argument $\operatorname{Arg} z$** (capital ` + "`A`" + String.raw`): the **unique** angle strictly in **$(-\pi, \pi]$**!`,
            math: String.raw`z = r(\cos\theta + i\sin\theta) = r e^{i\theta}, \qquad -\pi < \operatorname{Arg} z \le \pi, \qquad \bar{z} = r e^{-i\theta}`,
            visualTranslation: String.raw`Think of $e^{i\theta}$ as the unit-length pointer at angle $\theta$ on the unit circle! Multiplying by $r$ scales the pointer to length $r$; conjugating ($\bar{z} = r e^{-i\theta}$) negates the angle (reflection across the real axis!).`,
          },
          {
            badge: 'Products, Quotients & DeMoivre’s Formula (§10.3, Eqs. 3–7)',
            title: 'Polar Arithmetic & Integer Powers',
            formalStatement: String.raw`For $z_1 = r_1 e^{i\theta_1}$ and $z_2 = r_2 e^{i\theta_2}$ ($z_2 \neq 0$) and any integer $n$ (positive, zero, or negative for $z \neq 0$):
$$z_1 z_2 = r_1 r_2 e^{i(\theta_1 + \theta_2)}, \qquad \frac{z_1}{z_2} = \frac{r_1}{r_2} e^{i(\theta_1 - \theta_2)}$$
Repeating $n$ times gives the power rule and **DeMoivre's Formula** ($r = 1$):`,
            math: String.raw`z^n = r^n(\cos n\theta + i\sin n\theta) = r^n e^{in\theta}, \qquad (\cos\theta + i\sin\theta)^n = \cos n\theta + i\sin n\theta`,
            visualTranslation: String.raw`Raising $z$ to power $n$ multiplies its radius $n$ times ($r^n$) and spins its angle $n$ times ($n\theta$). If $r = 1$, it stays locked on the unit circle forever—just reduce $n\theta$ modulo $2\pi$!`,
          },
          {
            badge: 'Formula (10) (§10.3, pp. 6–9)',
            title: 'All n Distinct n-th Roots of z (Regular Polygon Theorem)',
            formalStatement: String.raw`Every nonzero complex number $z = r(\cos\theta + i\sin\theta)$ has **exactly $n$ distinct $n$-th roots** ($w^n = z$), given by:`,
            math: String.raw`w_k = \sqrt[n]{r}\left[\cos\!\left(\frac{\theta + 2k\pi}{n}\right) + i\sin\!\left(\frac{\theta + 2k\pi}{n}\right)\right] = \sqrt[n]{r}\,e^{i(\theta + 2k\pi)/n}, \quad k = 0, 1, \dots, n - 1`,
            visualTranslation: String.raw`Find just ONE root ($k = 0$, at angle $\theta/n$ on circle radius $\sqrt[n]{r}$), then simply rotate it around that circle by $\frac{2\pi}{n}$ ($360^\circ / n$) repeatedly until you return home! All $n$ roots form a perfectly symmetric regular $n$-gon.`,
          },
        ],
        examRadar: [
          {
            trapTitle: 'Scantron Trap #1: Principal Argument Range & Quadrant III!',
            detail: String.raw`**Anton §10.3 Ex. 1(b):** Anton strictly uses $\operatorname{Arg} z \in (-\pi, \pi]$ (NOT $[0, 2\pi)$!). For $z = -1 - i$ (Q III), $\arctan((-1)/(-1)) = \pi/4$ is $180^\circ$ WRONG—always check BOTH $\cos\theta = x/r$ and $\sin\theta = y/r$ (sketching $(x,y)$ takes 2 seconds!) to get $\operatorname{Arg}(-1-i) = -3\pi/4$.`,
          },
          {
            trapTitle: 'Scantron Trap #2: Negative Radius Outside e^(iθ)!',
            detail: String.raw`**Anton §10.3 Ex. 15(d):** In polar form $r e^{i\theta}$, radius $r$ MUST be $> 0$! If you see $-3 e^{i\phi}$, rewrite $-1 = e^{i\pi}$ so $-3 e^{i\phi} = 3 e^{i(\phi + \pi)}$ before reading off modulus or argument.`,
          },
          {
            trapTitle: 'MATLAB Trap #1: abs(z) vs. angle(z)',
            isMatlab: true,
            detail: String.raw`In MATLAB, ` + "`abs(z)`" + String.raw` returns the exact complex modulus $|z| = \sqrt{a^2 + b^2}$ (e.g. ` + "`abs(3-4i)`" + String.raw` $\to 5$), and ` + "`angle(z)`" + String.raw` returns the principal argument $\operatorname{Arg}(z) \in (-\pi, \pi]$ in radians!`,
          },
          {
            trapTitle: 'MATLAB Trap #2: A\' (Conjugate Transpose) vs. A.\' (Plain Transpose)',
            isMatlab: true,
            detail: String.raw`For a complex matrix ` + "`A`" + String.raw`, ` + "`A'`" + String.raw` takes the **conjugate transpose** ($\bar{A}^T$—flips every $+i$ to $-i$!). To get the plain non-conjugate transpose $A^T$, you MUST include the dot: ` + "`A.'`" + String.raw`!`,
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
            narration: String.raw`Plot $w = -8 + 0i$ on the negative real axis. Its distance from the origin is $r = |-8| = 8$ (always positive!), and its principal angle from the positive real axis is $\theta = \pi$ ($180^\circ$).`,
            algebra: String.raw`w = -8 = 8(\cos\pi + i\sin\pi) = 8 e^{i\pi}`,
            visualCue: 'Plotting w = -8 along the negative real axis with radius r = 8 and angle arc θ = π.',
          },
          {
            stepNumber: 2,
            title: 'Determine the Root Circle Radius ∛r = 2',
            narration: String.raw`Every cube root $z_k$ satisfies $|z_k|^3 = |w| = 8$, so ALL three roots must lie on the circle centered at the origin with positive real radius $\rho = \sqrt[3]{8} = 2$.`,
            algebra: String.raw`\rho = \sqrt[3]{8} = 2, \qquad \text{Angle spacing between roots: } \Delta\theta = \frac{2\pi}{3} = 120^\circ`,
            visualCue: 'Drawing the glowing dashed circle of radius 2 where all 3 cube roots live!',
          },
          {
            stepNumber: 3,
            title: 'Compute the Principal Cube Root (k = 0)',
            narration: String.raw`Plug $k = 0$ into Formula (10): divide angle $\pi$ by $n = 3$ to get $\theta_0 = \frac{\pi}{3}$ ($60^\circ$), then convert to Cartesian form:`,
            algebra: String.raw`z_0 = 2\left(\cos\frac{\pi}{3} + i\sin\frac{\pi}{3}\right) = 2\left(\frac{1}{2} + i\frac{\sqrt{3}}{2}\right) = 1 + \sqrt{3}i`,
            visualCue: 'Principal root z₀ = 1 + √3i lands at 60° on the radius-2 circle!',
            qa: {
              id: 'qa-21-s3',
              studentName: 'Jordan',
              studentInitials: 'JD',
              avatarColor: 'emerald',
              question: String.raw`Wait—in high school we always said $\sqrt[3]{-8} = -2$! Why did $k = 0$ give $1 + \sqrt{3}i$ instead of $-2$?`,
              answer: String.raw`In $\mathbb{C}$, $-8$ has THREE cube roots—not one! Because we started with $\operatorname{Arg}(-8) = \pi$, dividing by $3$ gives $\pi/3$ first ($1+\sqrt{3}i$), and the familiar real root $-2$ shows up right next at $k = 1$ ($\pi/3 + 2\pi/3 = \pi$)!`,
            },
          },
          {
            stepNumber: 4,
            title: 'Rotate Twice by +2π/3 (+120°) for k = 1 and k = 2',
            narration: String.raw`Rather than restarting from scratch, simply add $\frac{2\pi}{3}$ twice around the radius-$2$ circle:`,
            algebra: String.raw`k = 1:\; z_1 = 2(\cos\pi + i\sin\pi) = -2 \qquad\qquad k = 2:\; z_2 = 2\left(\cos\frac{5\pi}{3} + i\sin\frac{5\pi}{3}\right) = 2\left(\frac{1}{2} - i\frac{\sqrt{3}}{2}\right) = 1 - \sqrt{3}i`,
            visualCue: 'Rotating +120° lands on z₁ = -2 (amber) and +120° again lands on z₂ = 1 - √3i (cyan)!',
            qa: {
              id: 'qa-21-s4',
              studentName: 'Aisha',
              studentInitials: 'AS',
              avatarColor: 'amber',
              question: String.raw`What happens if I plug in $k = 3$?`,
              answer: String.raw`At $k = 3$, the angle becomes $\frac{\pi}{3} + \frac{6\pi}{3} = \frac{\pi}{3} + 2\pi$, which lands right back on $z_0 = 1 + \sqrt{3}i$! That's why $k$ runs strictly from $0$ to $n - 1$—there are always **exactly $n$ distinct roots**.`,
            },
          },
          {
            stepNumber: 5,
            title: 'Connect Vertices Into the Regular Equilateral Triangle',
            narration: String.raw`Connecting $z_0, z_1, z_2$ forms a perfect equilateral triangle inscribed inside the circle $|z| = 2$! Notice also that because $w = -8$ is real, the non-real roots $1 \pm \sqrt{3}i$ automatically appear as a **complex conjugate pair**, and the sum of all three roots is $(1+\sqrt{3}i) + (-2) + (1-\sqrt{3}i) = 0$!`,
            algebra: String.raw`z^3 + 8 = (z + 2)\bigl(z - (1+\sqrt{3}i)\bigr)\bigl(z - (1-\sqrt{3}i)\bigr) = (z + 2)(z^2 - 2z + 4)`,
            visualCue: 'Equilateral triangle connects all three cube roots symmetrically around the origin!',
          },
        ],
        finalSummary: String.raw`Whenever solving $z^n = w$ on a test, sketch the root circle of radius $\sqrt[n]{|w|}$, place $z_0$ at $\theta/n$, and march around in steps of $360^\circ / n$.`,
      },
      stage4Walkthrough2: {
        title: 'Midterm-Caliber: Extreme Power (-√3/2 + i/2)¹⁰⁷ & Solving z³ = 27i (Test #2 Q10 & Q2)',
        sourceRef: 'Real Math 1ZC3 Term Test #2 Q10 & Q2',
        difficulty: 'Midterm-Caliber',
        problemStatement: String.raw`**Part A (Test #2 Q10):** Evaluate $\left(-\dfrac{\sqrt{3}}{2} + \dfrac{i}{2}\right)^{107}$ in standard $a + bi$ form.
**Part B (Test #2 Q2):** Given $z^3 = 27i$, find all three complex roots $z$ (and identify which one appears in Quadrant II).`,
        steps: [
          {
            stepNumber: 1,
            title: 'Part A: Convert Base to Polar Form (Watch the Quadrant!)',
            narration: String.raw`Let $w = -\frac{\sqrt{3}}{2} + \frac{1}{2}i$. First find modulus: $r = \sqrt{\frac{3}{4} + \frac{1}{4}} = 1$ (unit circle!). Next check quadrant: $x = -\frac{\sqrt{3}}{2} < 0$ and $y = +\frac{1}{2} > 0 \implies$ **Quadrant II**! Reference angle is $\frac{\pi}{6}$ ($30^\circ$), so $\theta = \pi - \frac{\pi}{6} = \frac{5\pi}{6}$.`,
            algebra: String.raw`-\frac{\sqrt{3}}{2} + \frac{1}{2}i = 1 \cdot e^{i\,5\pi/6}`,
          },
          {
            stepNumber: 2,
            title: 'Part A: Apply DeMoivre’s Theorem & Reduce Modulo 2π',
            narration: String.raw`Multiply the angle by $107$: $\frac{5 \times 107}{6}\pi = \frac{535\pi}{6}$. To strip off full $2\pi = \frac{12\pi}{6}$ revolutions cleanly, divide $535$ by $12$: $12 \times 44 = 528$, leaving remainder **$7$**!`,
            algebra: String.raw`\left(e^{i\,5\pi/6}\right)^{107} = e^{i\,535\pi/6} = e^{i(44 \cdot 2\pi + 7\pi/6)} = e^{i\,7\pi/6}`,
            qa: {
              id: 'qa-21-m2',
              studentName: 'Owen',
              studentInitials: 'OW',
              avatarColor: 'cyan',
              question: String.raw`Whoa, dividing $535$ by $12$ instead of $6$ is super important! Why $12$?`,
              answer: String.raw`Because a full circle is **$2\pi$**, NOT $\pi$! With denominator $6$, one full revolution is $2\pi = \frac{12\pi}{6}$. Dividing by $6$ would throw away odd multiples of $\pi$ and flip the sign of your final answer!`,
            },
          },
          {
            stepNumber: 3,
            title: 'Part A: Convert e^(i 7π/6) Back to Cartesian Form',
            narration: String.raw`Angle $\frac{7\pi}{6} = \pi + \frac{\pi}{6}$ sits in **Quadrant III** (both cosine and sine are negative!):`,
            algebra: String.raw`e^{i\,7\pi/6} = \cos\frac{7\pi}{6} + i\sin\frac{7\pi}{6} = -\frac{\sqrt{3}}{2} - \frac{i}{2}`,
          },
          {
            stepNumber: 4,
            title: 'Part B (Test #2 Q2): Solve z³ = 27i via Formula (10)',
            narration: String.raw`Write $27i = 27 e^{i\pi/2}$ ($r = 27 \implies \sqrt[3]{27} = 3$, $\theta = \pi/2$). Divide angle by $3$ to get $\theta_0 = \frac{\pi}{6}$, then add $\frac{2\pi}{3} = \frac{4\pi}{6}$ twice:`,
            algebra: String.raw`\begin{aligned} k=0:\; & 3 e^{i\pi/6} = 3\left(\frac{\sqrt{3}}{2} + \frac{1}{2}i\right) = \frac{3\sqrt{3}}{2} + \frac{3}{2}i \\ k=1:\; & 3 e^{i\,5\pi/6} = 3\left(-\frac{\sqrt{3}}{2} + \frac{1}{2}i\right) = -\frac{3\sqrt{3}}{2} + \frac{3}{2}i \quad (\text{Test \#2 Q2 Option a!}) \\ k=2:\; & 3 e^{i\,9\pi/6} = 3 e^{i\,3\pi/2} = -3i \end{aligned}`,
            qa: {
              id: 'qa-21-m4',
              studentName: 'Maya',
              studentInitials: 'MY',
              avatarColor: 'rose',
              question: String.raw`Wait: on Test #2 Q2, option (d) was $3i$. Why isn't $3i$ a cube root of $27i$?`,
              answer: String.raw`Plug it in! $(3i)^3 = 27 i^3 = 27(-i) = -27i \neq +27i$! It's **$-3i$** that cubes to $+27i$ because $(-3i)^3 = -27(-i) = +27i$! That's a classic 3-second sanity check on Scantron root questions.`,
            },
          },
        ],
        finalSummary: String.raw`When reducing $\frac{m\pi}{d}$ modulo $2\pi$, ALWAYS divide $m$ by $2d$ (not $d$!). And for root MCQs like $z^3 = 27i$, double-check pure imaginary distractors like $3i$ by cubing them directly.`,
      },
      stage5Lab: {
        intro: String.raw`Explore both tabs of the Polar & Roots playground below—De Moivre spirals AND regular $n$-gon root polygons!`,
        challenges: [
          {
            id: 'ch-21-1',
            title: 'Unit Circle vs. Spiral Out / Spiral In',
            instruction: String.raw`In the **Powers (De Moivre)** tab, keep $n = 10$ and test $r = 0.85$, $r = 1.00$, and $r = 1.20$.`,
            revealInsight: String.raw`When $r < 1$, powers spiral inward toward $0$; when $r > 1$, they explode outward; ONLY when $r = 1$ do they stay locked on the dashed unit circle forever!`,
          },
          {
            id: 'ch-21-2',
            title: 'Verify Exam Q4 on the Unit Circle',
            instruction: String.raw`Click **Load Exam Q4 Preset: (1/2 + (√3/2)i)^60**. Why does it land exactly on $+1$?`,
            revealInsight: String.raw`Each multiplication rotates $+60^\circ$ ($\pi/3$) on the unit circle. Every $6$ steps completes one full $360^\circ$ loop—and $60$ is an exact multiple of $6$ ($10$ full loops), landing cleanly at $+1$!`,
          },
          {
            id: 'ch-21-3',
            title: 'Rotate a Square of 4th Roots',
            instruction: String.raw`Switch to **n-th Roots Polygon**, set $n = 4$, and drag rose target $w$ smoothly around a full $360^\circ$ circle.`,
            revealInsight: String.raw`As $w$ rotates by $360^\circ$, the entire green square of $4$th roots only rotates by $90^\circ$ ($\frac{360^\circ}{4}$), swapping every root into the next vertex's spot!`,
          },
        ],
      },
      quickRecall: [
        {
          id: 'qr-21-1',
          sourceRef: 'Authentic Exam Problem #4',
          prompt: String.raw`Evaluate $\left(\dfrac{1}{2} + \dfrac{\sqrt{3}}{2}i\right)^{60}$.`,
          options: [
            { label: 'A', text: String.raw`$-1$` },
            { label: 'B', text: String.raw`$1$` },
            { label: 'C', text: String.raw`$i$` },
            { label: 'D', text: String.raw`$-i$` },
            { label: 'E', text: String.raw`$\dfrac{1}{2} - \dfrac{\sqrt{3}}{2}i$` },
          ],
          correct: 'B',
          tag: 'Authentic Exam Style',
          hint: String.raw`Convert $\frac{1}{2} + \frac{\sqrt{3}}{2}i = e^{i\pi/3}$ and multiply angle by $60$.`,
          solution: String.raw`Here $r = 1$ and $\theta = \pi/3$. By DeMoivre's Theorem: $(e^{i\pi/3})^{60} = e^{i20\pi} = \cos(20\pi) + i\sin(20\pi) = 1$.`,
        },
        {
          id: 'qr-21-2',
          sourceRef: 'Term Test #2 Q2',
          prompt: String.raw`Given $z^3 = 27i$, which of the following is a valid value of $z$?`,
          options: [
            { label: 'A', text: String.raw`$-\dfrac{3\sqrt{3}}{2} + \dfrac{3}{2}i$` },
            { label: 'B', text: String.raw`$\dfrac{3}{2} - \dfrac{3\sqrt{3}}{2}i$` },
            { label: 'C', text: String.raw`$\dfrac{3\sqrt{3}}{2} - \dfrac{3}{2}i$` },
            { label: 'D', text: String.raw`$3i$` },
            { label: 'E', text: String.raw`$-\dfrac{3}{2} + \dfrac{3\sqrt{3}}{2}i$` },
          ],
          correct: 'A',
          tag: 'Authentic Test #2',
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
          sourceRef: 'MATLAB Exam Check',
          prompt: String.raw`Let \`A = [1+2i, 3; 0, 4-i]\` in MATLAB. What does \`A'\` return vs. \`A.'\`?`,
          options: [
            { label: 'A', text: String.raw`\`A'\` is plain transpose; \`A.'\` is conjugate transpose` },
            { label: 'B', text: String.raw`\`A'\` returns $\begin{bmatrix} 1-2i & 0 \\ 3 & 4+i \end{bmatrix}$ (conjugate transpose); \`A.'\` returns $\begin{bmatrix} 1+2i & 0 \\ 3 & 4-i \end{bmatrix}$` },
            { label: 'C', text: String.raw`Both return $\begin{bmatrix} 1+2i & 0 \\ 3 & 4-i \end{bmatrix}$` },
            { label: 'D', text: String.raw`\`A'\` computes the inverse $A^{-1}$` },
            { label: 'E', text: String.raw`\`A.'\` throws a syntax error on complex matrices` },
          ],
          correct: 'B',
          isMatlab: true,
          hint: String.raw`Remember the dot-rule in MATLAB: adding a dot (\`A.'\`) turns off conjugation!`,
          solution: String.raw`In MATLAB, \`A'\` is the **conjugate transpose** ($\bar{A}^T$), flipping both row/column indices AND imaginary signs. \`A.'\` is the **non-conjugate transpose** ($A^T$).`,
        },
      ],
    },
  ],
  summary: {
    unitId: 'unit-2',
    title: 'Unit 2 Summary: Complex Numbers',
    subtitle: 'Master Anton §10.1–§10.3: Argand geometry, division, DeMoivre powers, n-th roots, and MATLAB syntax.',
    cheatSheet: [
      {
        heading: 'Argand Plane & Conjugates (§10.1–10.2)',
        formula: String.raw`z + \bar{z} = 2\operatorname{Re}(z), \quad z - \bar{z} = 2i\operatorname{Im}(z), \quad z\bar{z} = |z|^2`,
        points: [
          String.raw`$\operatorname{Im}(a + bi) = b \in \mathbb{R}$ (NO $i$!). Never compare complex numbers with $<$ or $>$.`,
          String.raw`Multiply by $i$ = $90^\circ$ CCW rotation: $\operatorname{Re}(iz) = -\operatorname{Im}(z)$.`,
          String.raw`Division: $\frac{z_1}{z_2} = \frac{z_1 \bar{z}_2}{|z_2|^2}$.`,
        ],
      },
      {
        heading: 'Polar Form, DeMoivre & Roots (§10.3)',
        formula: String.raw`z = r e^{i\theta} \implies z^n = r^n e^{in\theta}, \quad w_k = \sqrt[n]{r}\,e^{i(\theta + 2k\pi)/n}`,
        points: [
          String.raw`Principal argument strictly in $(-\pi, \pi]$! Always check quadrant via $(\cos\theta, \sin\theta)$.`,
          String.raw`Reduce $\frac{m\pi}{d}$ modulo $2\pi$ by dividing $m$ by $2d$.`,
          String.raw`All $n$ roots sit on circle radius $\sqrt[n]{r}$ as vertices of a regular $n$-gon spaced by $2\pi/n$.`,
        ],
      },
      {
        heading: 'MATLAB Complex Commands',
        formula: String.raw`\texttt{abs(z)} = |z|, \quad \texttt{angle(z)} = \operatorname{Arg}(z), \quad \texttt{A'} = \bar{A}^T, \quad \texttt{A.'} = A^T`,
        points: [
          String.raw`\`abs(z)\` computes complex modulus $|z|$ (not \`mod\`).`,
          String.raw`\`A'\` is conjugate transpose; \`A.'\` is plain non-conjugate transpose.`,
        ],
      },
    ],
    mcqs: [
      {
        id: 'u2-sum-1',
        sourceRef: 'Term Test #2 Q10',
        prompt: String.raw`Evaluate $\left(-\dfrac{\sqrt{3}}{2} + \dfrac{i}{2}\right)^{107}$.`,
        options: [
          { label: 'A', text: String.raw`$\dfrac{\sqrt{3}}{2} - \dfrac{i}{2}$` },
          { label: 'B', text: String.raw`$-\dfrac{\sqrt{3}}{2} + \dfrac{i}{2}$` },
          { label: 'C', text: String.raw`$\dfrac{1}{2} - \dfrac{\sqrt{3}}{2}i$` },
          { label: 'D', text: String.raw`$-\dfrac{1}{2} - \dfrac{\sqrt{3}}{2}i$` },
          { label: 'E', text: String.raw`$-\dfrac{\sqrt{3}}{2} - \dfrac{i}{2}$` },
        ],
        correct: 'E',
        tag: 'Authentic Test #2',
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
        prompt: String.raw`What is the **principal argument** $\operatorname{Arg}(-1 - i)$ using Anton's convention $(-\pi, \pi]$?`,
        options: [
          { label: 'A', text: String.raw`$\dfrac{\pi}{4}$` },
          { label: 'B', text: String.raw`$\dfrac{5\pi}{4}$` },
          { label: 'C', text: String.raw`$-\dfrac{3\pi}{4}$` },
          { label: 'D', text: String.raw`$-\dfrac{\pi}{4}$` },
          { label: 'E', text: String.raw`$\dfrac{3\pi}{4}$` },
        ],
        correct: 'C',
        hint: String.raw`$-1 - i$ sits in Quadrant III, and principal argument MUST lie inside $(-\pi, \pi]$.`,
        solution: String.raw`Both $x = -1 < 0$ and $y = -1 < 0$ place $z$ in Quadrant III. The angle inside $(-\pi, \pi]$ is $-\pi + \frac{\pi}{4} = -\frac{3\pi}{4}$ (note $\frac{5\pi}{4} > \pi$ is NOT the principal argument!).`,
      },
      {
        id: 'u2-sum-4',
        sourceRef: 'MATLAB Quick-Check',
        prompt: String.raw`Which MATLAB function computes the modulus $|z|$ of a complex number $z = 3 - 4i$?`,
        options: [
          { label: 'A', text: String.raw`\`mod(z)\`` },
          { label: 'B', text: String.raw`\`abs(z)\`` },
          { label: 'C', text: String.raw`\`real(z)\`` },
          { label: 'D', text: String.raw`\`mag(z)\`` },
          { label: 'E', text: String.raw`\`conj(z)\`` },
        ],
        correct: 'B',
        isMatlab: true,
        hint: String.raw`\`abs(z)\` returns $\sqrt{a^2 + b^2} = 5$.`,
        solution: String.raw`In MATLAB, \`abs(z)\` evaluates $|z| = \sqrt{\operatorname{Re}(z)^2 + \operatorname{Im}(z)^2}$.`,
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
        hint: String.raw`Solve for $\bar{z}$ first, then take the conjugate of your answer to get $z$!`,
        solution: String.raw`$\bar{z} = \frac{i(4+3i)}{16+9} = \frac{-3 + 4i}{25}$, so taking conjugates gives $z = -\frac{3}{25} - \frac{4}{25}i$.`,
      },
    ],
  },
};
