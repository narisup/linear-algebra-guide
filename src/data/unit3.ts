import { UnitData } from '../types/curriculum';

export const UNIT_3: UnitData = {
  id: 'unit-3',
  number: 3,
  title: 'Vectors & Geometry in ℝⁿ',
  shortTitle: 'Vectors & Geometry',
  overviewDescription: 'Euclidean norms, dot products, projections, lines, planes, and cross products.',
  sections: '§3.1–3.5',
  accent: 'emerald',
  lectures: [
    {
      id: 'lec-23',
      unitId: 'unit-3',
      numberLabel: '3.1',
      sectionRef: '§3.1–3.2',
      referencePdf: 'ch3-euclidean-vectors.pdf (§3.1–§3.2, pp. 131–155)',
      title: 'Vectors, Norms & Dot Product',
      bigIdea:
        'The dot product u · v connects coordinate algebra (u₁v₁ + … + uₙvₙ) to geometry (||u|| ||v|| cos θ)—providing lengths, angles, orthogonality tests, and norm expansions in any dimension.',
      flowType: 'rules-first',
      visualizerId: 'dot-product',
      quickFormulas: [
        {
          label: 'Norm, Scaling & Distance',
          math: String.raw`\|\mathbf{v}\| = \sqrt{\mathbf{v}\cdot\mathbf{v}}, \qquad \|k\mathbf{v}\| = |k|\|\mathbf{v}\|, \qquad d(\mathbf{u},\mathbf{v}) = \|\mathbf{u} - \mathbf{v}\|`,
          rule: String.raw`Don't drop $|k|$. Solving $\|k\mathbf{v}\| = c$ yields TWO scalars $k = \pm c / \|\mathbf{v}\|$.`,
        },
        {
          label: 'Algebraic & Geometric Dot Product',
          math: String.raw`\mathbf{u}\cdot\mathbf{v} = \sum_{i=1}^n u_i v_i = \|\mathbf{u}\|\|\mathbf{v}\|\cos\theta \implies \cos\theta = \frac{\mathbf{u}\cdot\mathbf{v}}{\|\mathbf{u}\|\|\mathbf{v}\|}`,
          rule: String.raw`$\mathbf{u}\cdot\mathbf{v} > 0$ acute, $= 0$ orthogonal ($90^\circ$), $< 0$ obtuse ($\theta \in [0,\pi]$).`,
        },
        {
          label: 'Coordinate-Free Norm Expansion',
          math: String.raw`\|a\mathbf{u} + b\mathbf{v}\|^2 = a^2\|\mathbf{u}\|^2 + 2ab(\mathbf{u}\cdot\mathbf{v}) + b^2\|\mathbf{v}\|^2`,
          rule: String.raw`Square first via FOIL, watch negative $\mathbf{u}\cdot\mathbf{v}$ signs, and take $\sqrt{\cdot}$ at the end.`,
        },
        {
          label: 'Cauchy–Schwarz & Triangle Inequality',
          math: String.raw`|\mathbf{u}\cdot\mathbf{v}| \le \|\mathbf{u}\|\|\mathbf{v}\|, \qquad \|\mathbf{u} + \mathbf{v}\| \le \|\mathbf{u}\| + \|\mathbf{v}\|`,
          rule: String.raw`No cancellation law: $\mathbf{u}\cdot\mathbf{v} = \mathbf{u}\cdot\mathbf{w}$ only means $\mathbf{u} \perp (\mathbf{v}-\mathbf{w})$.`,
        },
      ],
      aiStarterPrompts: [
        String.raw`Give me geometric intuition for how the Law of Cosines produces $\mathbf{u}\cdot\mathbf{v} = \|\mathbf{u}\|\|\mathbf{v}\|\cos\theta$.`,
        String.raw`Why is "if $\mathbf{u}\cdot\mathbf{v}=0$ and $\mathbf{u}\cdot\mathbf{w}=0$ then $\mathbf{v}=k\mathbf{w}$" false in $\mathbb{R}^3$?`,
        String.raw`Walk me through a coordinate-free norm problem like finding $\|3\mathbf{u} - 2\mathbf{v}\|$.`,
      ],
      stage1Hook: {
        question: String.raw`We can draw right triangles and protractors in 2D and 3D—but how can you measure lengths, distances, and the exact angle between two vectors in $\mathbb{R}^4$ or $\mathbb{R}^{1000}$ where you can’t draw a picture?`,
        narrative: String.raw`In high school geometry, you used the Law of Cosines on a triangle formed by arrows $\mathbf{u}$, $\mathbf{v}$, and $\mathbf{u} - \mathbf{v}$:
$$\|\mathbf{u} - \mathbf{v}\|^2 = \|\mathbf{u}\|^2 + \|\mathbf{v}\|^2 - 2\|\mathbf{u}\|\|\mathbf{v}\|\cos\theta.$$
When you expand the left-hand side using coordinates, the squared terms cancel—leaving an identity connecting geometry ($\|\mathbf{u}\|\|\mathbf{v}\|\cos\theta$) to the simplest coordinate sum imaginable: **$u_1 v_1 + u_2 v_2 + \cdots + u_n v_n$**.

The diagram on the right shows two arrows and the angle between them. That single number $\mathbf{u} \cdot \mathbf{v}$ acts as a **directional alignment score**: positive when two arrows agree (acute), exactly zero when they snap to $90^\circ$ (orthogonal), and negative when they pull apart (obtuse)—and works identically in $\mathbb{R}^2$, $\mathbb{R}^3$, and $\mathbb{R}^n$.`,
        visualCaption:
          'The sign of u · v tracks the angle: positive for acute angles, zero at 90° (orthogonal), and negative for obtuse angles.',
        takeaway:
          'Dot product bridges algebra and geometry: compute u · v in coordinates to measure angles, test orthogonality, and expand linear-combination norms like ||2u - v||.',
      },
      stage2Theory: {
        sourcePdf: 'ch3-euclidean-vectors.pdf (§3.1–§3.2, pp. 131–155)',
        items: [
          {
            badge: 'Definitions 1–2 & Theorem 3.2.1 (§3.2, pp. 142–145)',
            title: 'Norm, Unit Vectors & Euclidean Distance in Rⁿ',
            formalStatement: String.raw`For $\mathbf{v} = (v_1, \dots, v_n) \in \mathbb{R}^n$, the **norm (length)** is $\|\mathbf{v}\| = \sqrt{v_1^2 + \dots + v_n^2}$, and the **Euclidean distance** between $\mathbf{u}$ and $\mathbf{v}$ is $d(\mathbf{u}, \mathbf{v}) = \|\mathbf{u} - \mathbf{v}\|$.

**Theorem 3.2.1:** (a) $\|\mathbf{v}\| \ge 0$; (b) $\|\mathbf{v}\| = 0 \iff \mathbf{v} = \mathbf{0}$; (c) **$\|k\mathbf{v}\| = |k|\|\mathbf{v}\|$** (absolute value on $k$). Normalizing a nonzero vector $\mathbf{v}$ gives unit vector $\mathbf{u} = \frac{1}{\|\mathbf{v}\|}\mathbf{v}$.`,
            math: String.raw`\|\mathbf{v}\| = \sqrt{\mathbf{v}\cdot\mathbf{v}}, \qquad \|k\mathbf{v}\| = |k|\|\mathbf{v}\|, \qquad d(\mathbf{u}, \mathbf{v}) = \|\mathbf{u} - \mathbf{v}\|`,
            visualTranslation: String.raw`The norm is simply the multi-dimensional Pythagorean Theorem. And putting $|k|$ in $\|k\mathbf{v}\| = |k|\|\mathbf{v}\|$ ensures flipping a vector by $k = -3$ still gives a *positive* length $3\|\mathbf{v}\|$.`,
          },
          {
            badge: 'Definitions 3–4 & Theorems 3.2.2–3.2.3 (§3.2, pp. 145–148)',
            title: 'Geometric & Algebraic Dot Product and Linearity',
            formalStatement: String.raw`For $\mathbf{u}, \mathbf{v} \in \mathbb{R}^n$, the **dot product (Euclidean inner product)** is $\mathbf{u}\cdot\mathbf{v} = u_1 v_1 + \cdots + u_n v_n = \mathbf{u}^T \mathbf{v}$. For nonzero $\mathbf{u}, \mathbf{v}$, the angle $\theta \in [0, \pi]$ satisfies $\mathbf{u}\cdot\mathbf{v} = \|\mathbf{u}\|\|\mathbf{v}\|\cos\theta$.

It obeys symmetry ($\mathbf{u}\cdot\mathbf{v} = \mathbf{v}\cdot\mathbf{u}$), distributivity ($\mathbf{u}\cdot(\mathbf{v}+\mathbf{w}) = \mathbf{u}\cdot\mathbf{v} + \mathbf{u}\cdot\mathbf{w}$), homogeneity ($k(\mathbf{u}\cdot\mathbf{v}) = (k\mathbf{u})\cdot\mathbf{v}$), and positivity ($\mathbf{v}\cdot\mathbf{v} = \|\mathbf{v}\|^2 \ge 0$).`,
            math: String.raw`\cos\theta = \frac{\mathbf{u}\cdot\mathbf{v}}{\|\mathbf{u}\|\|\mathbf{v}\|}, \qquad \|a\mathbf{u} + b\mathbf{v}\|^2 = a^2\|\mathbf{u}\|^2 + 2ab(\mathbf{u}\cdot\mathbf{v}) + b^2\|\mathbf{v}\|^2`,
            bullets: [
              String.raw`**Matrix Adjoint Identity (Eq. 3.2.26, p. 151):** For any $n\times n$ matrix $A$, $A\mathbf{u}\cdot\mathbf{v} = \mathbf{u}\cdot A^T \mathbf{v}$.`,
            ],
            visualTranslation: String.raw`Because dot product distributes like FOIL, you NEVER need vector coordinates to find $\|2\mathbf{u} - \mathbf{v}\|$—just square it into $(2\mathbf{u} - \mathbf{v})\cdot(2\mathbf{u} - \mathbf{v})$, plug in $\|\mathbf{u}\|, \|\mathbf{v}\|, \mathbf{u}\cdot\mathbf{v}$, and take the square root.`,
          },
          {
            badge: 'Theorems 3.2.4–3.2.6 (§3.2, pp. 149–150)',
            title: 'Cauchy–Schwarz, Triangle & Parallelogram Inequalities',
            formalStatement: String.raw`**Theorem 3.2.4 (Cauchy–Schwarz):** For all $\mathbf{u}, \mathbf{v} \in \mathbb{R}^n$, $|\mathbf{u}\cdot\mathbf{v}| \le \|\mathbf{u}\|\|\mathbf{v}\|$ (equality iff parallel).
**Theorem 3.2.5 (Triangle Inequality):** $\|\mathbf{u} + \mathbf{v}\| \le \|\mathbf{u}\| + \|\mathbf{v}\|$.
**Theorem 3.2.6 (Parallelogram Equation):** $\|\mathbf{u}+\mathbf{v}\|^2 + \|\mathbf{u}-\mathbf{v}\|^2 = 2(\|\mathbf{u}\|^2 + \|\mathbf{v}\|^2)$.`,
            math: String.raw`|\mathbf{u}\cdot\mathbf{v}| \le \|\mathbf{u}\|\|\mathbf{v}\|, \qquad \|\mathbf{u}+\mathbf{v}\| \le \|\mathbf{u}\| + \|\mathbf{v}\|`,
            visualTranslation: String.raw`Cauchy–Schwarz says $|\cos\theta| \le 1$—two vectors can never align *more* than 100%. The Triangle Inequality says walking straight along $\mathbf{u}+\mathbf{v}$ is never longer than taking the two-leg detour along $\mathbf{u}$ then $\mathbf{v}$.`,
          },
        ],
        examRadar: [
          {
            trapTitle: 'Pitfall #1: No Cancellation Law & Undefined Expressions',
            detail: String.raw`**Anton §3.2 TF(f)–(h) & Ex. 15:** $\mathbf{u}\cdot\mathbf{v} = \mathbf{u}\cdot\mathbf{w}$ does NOT imply $\mathbf{v}=\mathbf{w}$ (only $\mathbf{u}\perp(\mathbf{v}-\mathbf{w})$). $\mathbf{u}\cdot\mathbf{v} = 0$ does NOT force $\mathbf{u}=\mathbf{0}$ or $\mathbf{v}=\mathbf{0}$. And expressions like $\mathbf{u}\cdot(\mathbf{v}\cdot\mathbf{w})$ or $(\mathbf{u}\cdot\mathbf{v}) + \mathbf{w}$ are **meaningless** (scalar dotted/added with vector).`,
          },
          {
            trapTitle: 'Pitfall #2: Backwards Triangle Inequality',
            detail: String.raw`Is $\|\mathbf{u}+\mathbf{v}\| + \|\mathbf{u}-\mathbf{v}\| \le \|2\mathbf{u}\|$ always true? **FALSE—it's backwards.** By the Triangle Inequality, $\|2\mathbf{u}\| = \|(\mathbf{u}+\mathbf{v}) + (\mathbf{u}-\mathbf{v})\| \le \|\mathbf{u}+\mathbf{v}\| + \|\mathbf{u}-\mathbf{v}\|$.`,
          },
          {
            trapTitle: 'Pitfall #3: Orthogonal to the Same Vector in R³',
            detail: String.raw`"If $\mathbf{u}\cdot\mathbf{v} = 0$ and $\mathbf{u}\cdot\mathbf{w} = 0$, then $\mathbf{v} = k\mathbf{w}$" is **FALSE in $\mathbb{R}^3$.** (Both $\mathbf{i}$ and $\mathbf{j}$ are perpendicular to $\mathbf{k}$, yet $\mathbf{i}$ and $\mathbf{j}$ aren't scalar multiples)`,
          },
          {
            trapTitle: 'Pitfall #4: Forgetting |k| or √ When Solving Norms',
            detail: String.raw`**Anton §3.2 Ex. 7:** Solving $\|k\mathbf{v}\| = 5$ gives TWO scalars $k = \pm \frac{5}{\|\mathbf{v}\|}$ (don't drop the negative). And after finding $\|2\mathbf{u}-\mathbf{v}\|^2 = 33$, take $\sqrt{33}$.`,
          },
        ],
      },
      stage3Walkthrough1: {
        title: 'Geometric vs. Algebraic Dot Product, Angle & Distance',
        sourceRef: 'Anton §3.2 Examples 5 & 6 (pp. 146–147, Fig. 3.2.5)',
        difficulty: 'Foundational',
        problemStatement: String.raw`For $\mathbf{u} = (0, 0, 1)$ and $\mathbf{v} = (0, 2, 2)$ in $\mathbb{R}^3$ (lying in the $yz$-plane), compute $\mathbf{u}\cdot\mathbf{v}$ both componentwise and geometrically, find the exact angle $\theta$, verify Cauchy–Schwarz, and find the distance $d(\mathbf{u}, \mathbf{v})$.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Compute Norms ||u|| and ||v||',
            narration: String.raw`Both vectors have $x = 0$, so they lie cleanly in the $yz$-plane. Compute each length using the Euclidean norm formula:`,
            algebra: String.raw`\|\mathbf{u}\| = \sqrt{0^2 + 0^2 + 1^2} = 1, \qquad \|\mathbf{v}\| = \sqrt{0^2 + 2^2 + 2^2} = \sqrt{8} = 2\sqrt{2}`,
            visualCue: 'Plotting u = (0, 0, 1) [cyan, length 1] and v = (0, 2, 2) [emerald, length 2√2] in the yz-plane.',
          },
          {
            stepNumber: 2,
            title: 'Compute the Componentwise Dot Product u · v',
            narration: String.raw`Multiply matching components and add them up. Since the result is strictly positive ($+2 > 0$), we already know the angle $\theta$ is **acute**.`,
            algebra: String.raw`\mathbf{u}\cdot\mathbf{v} = (0)(0) + (0)(2) + (1)(2) = 2 > 0 \quad (\text{acute.})`,
            visualCue: 'Highlighting both vectors as u · v = 2 > 0 confirms an acute angle.',
          },
          {
            stepNumber: 3,
            title: 'Find the Exact Angle θ & Cross-Check Geometric Formula',
            narration: String.raw`Solve $\cos\theta = \frac{\mathbf{u}\cdot\mathbf{v}}{\|\mathbf{u}\|\|\mathbf{v}\|}$ and confirm that the geometric formula $\|\mathbf{u}\|\|\mathbf{v}\|\cos\theta$ reproduces $2$ identically:`,
            algebra: String.raw`\cos\theta = \frac{2}{(1)(2\sqrt{2})} = \frac{1}{\sqrt{2}} \implies \theta = 45^\circ = \frac{\pi}{4} \qquad \left(\text{Check: } (1)(2\sqrt{2})\cos 45^\circ = 2 \checkmark\right)`,
            visualCue: 'Drawing the 45° angle arc between u and v.',
            qa: {
              id: 'qa-23-s3',
              studentName: 'Sophie',
              studentInitials: 'SP',
              avatarColor: 'cyan',
              question: String.raw`Can $\theta$ ever be greater than $180^\circ$ (like $270^\circ$)?`,
              answer: String.raw`No. By Definition 3, the angle $\theta$ between two tail-to-tail vectors is ALWAYS the *smaller* angle in $[0, \pi]$ ($0^\circ$ to $180^\circ$), which matches the exact range of $\cos^{-1}$.`,
            },
          },
          {
            stepNumber: 4,
            title: 'Verify the Cauchy–Schwarz Inequality',
            narration: String.raw`Check $|\mathbf{u}\cdot\mathbf{v}| \le \|\mathbf{u}\|\|\mathbf{v}\|$. Notice equality does NOT hold because $\mathbf{u}$ and $\mathbf{v}$ are not parallel ($45^\circ \neq 0^\circ, 180^\circ$):`,
            algebra: String.raw`|\mathbf{u}\cdot\mathbf{v}| = 2 \le (1)(2\sqrt{2}) = 2\sqrt{2} \approx 2.83 \checkmark`,
            visualCue: 'Confirming |u·v| = 2 sits strictly below the Cauchy–Schwarz ceiling 2√2 ≈ 2.83.',
          },
          {
            stepNumber: 5,
            title: 'Compute Euclidean Distance d(u, v) = ||u - v||',
            narration: String.raw`Subtract $\mathbf{u} - \mathbf{v} = (0, -2, -1)$ (the rose arrow from tip of $\mathbf{v}$ to tip of $\mathbf{u}$) and take its norm:`,
            algebra: String.raw`d(\mathbf{u}, \mathbf{v}) = \|\mathbf{u} - \mathbf{v}\| = \sqrt{0^2 + (-2)^2 + (-1)^2} = \sqrt{5}`,
            visualCue: 'Drawing the rose difference arrow u - v connecting the tips with exact length √5',
            qa: {
              id: 'qa-23-s5',
              studentName: 'Dylan',
              studentInitials: 'DL',
              avatarColor: 'amber',
              question: String.raw`Does $d(\mathbf{u}, \mathbf{v}) = d(\mathbf{v}, \mathbf{u})$?`,
              answer: String.raw`Yes. Because $\mathbf{v} - \mathbf{u} = -(\mathbf{u} - \mathbf{v})$, Theorem 3.2.1(c) gives $\|\mathbf{v} - \mathbf{u}\| = |-1|\|\mathbf{u} - \mathbf{v}\| = \|\mathbf{u} - \mathbf{v}\|$. Distance never depends on which point you start from.`,
            },
          },
        ],
        finalSummary: String.raw`Componentwise dot product $u_1 v_1 + \cdots + u_n v_n$ and geometric dot product $\|\mathbf{u}\|\|\mathbf{v}\|\cos\theta$ are two sides of the exact same coin.`,
      },
      stage4Walkthrough2: {
        title: 'Coordinate-Free Norm ||2u - v|| & Cube Body-Diagonal Angle',
        sourceRef: 'Anton §3.2 Example 7 (p. 147)',
        difficulty: 'Advanced',
        problemStatement: String.raw`**Part A:** Given $\|\mathbf{u}\| = 2$, $\|\mathbf{v}\| = 3$, and $\mathbf{u}\cdot\mathbf{v} = -2$, evaluate $\|2\mathbf{u} - \mathbf{v}\|$ (notice NO components are given).
**Part B (Anton §3.2 Ex. 7):** Find the angle $\theta$ between a body diagonal of a cube of arbitrary side length $k > 0$ and one of its edges.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Part A: Convert Norm to Squared Dot Product (NEVER Distribute ||·||)',
            narration: String.raw`Because norms are NOT linear ($\|2\mathbf{u}-\mathbf{v}\| \neq 2\|\mathbf{u}\| - \|\mathbf{v}\|$), ALWAYS square the norm first using $\|\mathbf{w}\|^2 = \mathbf{w}\cdot\mathbf{w}$:`,
            algebra: String.raw`\|2\mathbf{u} - \mathbf{v}\|^2 = (2\mathbf{u} - \mathbf{v})\cdot(2\mathbf{u} - \mathbf{v})`,
          },
          {
            stepNumber: 2,
            title: 'Part A: Expand Using Theorems 3.2.2 & 3.2.3 (Symmetry & Distributivity)',
            narration: String.raw`FOIL the dot product cleanly, combining $-2(\mathbf{u}\cdot\mathbf{v}) - 2(\mathbf{v}\cdot\mathbf{u}) = -4(\mathbf{u}\cdot\mathbf{v})$ by symmetry:`,
            algebra: String.raw`\|2\mathbf{u} - \mathbf{v}\|^2 = 4(\mathbf{u}\cdot\mathbf{u}) - 4(\mathbf{u}\cdot\mathbf{v}) + (\mathbf{v}\cdot\mathbf{v}) = 4\|\mathbf{u}\|^2 - 4(\mathbf{u}\cdot\mathbf{v}) + \|\mathbf{v}\|^2`,
            qa: {
              id: 'qa-23-m2',
              studentName: 'Rohan',
              studentInitials: 'RH',
              avatarColor: 'emerald',
              question: String.raw`Wait: why did $-4(\mathbf{u}\cdot\mathbf{v})$ become $+8$ in the next step?`,
              answer: String.raw`Watch the **double negative**. We were given $\mathbf{u}\cdot\mathbf{v} = -2$, so $-4(-2) = +8$. Dropping that minus sign gives $16 - 8 + 9 = 17 \implies \sqrt{17}$, a common wrong answer.`,
            },
          },
          {
            stepNumber: 3,
            title: 'Part A: Substitute & Take the Final Square Root',
            narration: String.raw`Plug in $\|\mathbf{u}\| = 2$, $\|\mathbf{v}\| = 3$, $\mathbf{u}\cdot\mathbf{v} = -2$, and remember to take the square root at the end.`,
            algebra: String.raw`\|2\mathbf{u} - \mathbf{v}\|^2 = 4(2^2) - 4(-2) + 3^2 = 16 + 8 + 9 = 33 \implies \|2\mathbf{u} - \mathbf{v}\| = \sqrt{33}`,
          },
          {
            stepNumber: 4,
            title: 'Part B (Anton Ex. 7): Angle of a Cube’s Body Diagonal',
            narration: String.raw`Place one corner of the cube at the origin with edge $\mathbf{u}_1 = (k, 0, 0)$ ($k > 0$) and body diagonal $\mathbf{d} = (k, k, k)$. Watch the arbitrary side length $k$ cancel completely.`,
            algebra: String.raw`\cos\theta = \frac{\mathbf{u}_1 \cdot \mathbf{d}}{\|\mathbf{u}_1\|\|\mathbf{d}\|} = \frac{k^2}{(k)(\sqrt{k^2 + k^2 + k^2})} = \frac{k^2}{k^2\sqrt{3}} = \frac{1}{\sqrt{3}} \implies \theta = \cos^{-1}\!\left(\frac{1}{\sqrt{3}}\right) \approx 54.74^\circ`,
            qa: {
              id: 'qa-23-m4',
              studentName: 'Maya',
              studentInitials: 'MY',
              avatarColor: 'amber',
              question: String.raw`Why isn't the angle $45^\circ$?`,
              answer: String.raw`A *face* diagonal $(k, k, 0)$ makes a $45^\circ$ angle ($\cos\theta = 1/\sqrt{2}$), because it only tilts in 2 directions. A 3D *body* diagonal $(k, k, k)$ tilts away in BOTH $y$ and $z$, making the angle wider: $\cos^{-1}(1/\sqrt{3}) \approx 54.74^\circ$.`,
            },
          },
        ],
        finalSummary: String.raw`Never guess linear-combination lengths—ALWAYS square into a dot product, watch double negatives, and take $\sqrt{\cdot}$ at the finish line.`,
      },
      stage5Lab: {
        intro: String.raw`Drag both $\mathbf{u}$ (cyan) and $\mathbf{v}$ (emerald) on the interactive plane below to explore orthogonality, Cauchy–Schwarz equality, and the norm expansion from Example 2.`,
        challenges: [
          {
            id: 'ch-23-1',
            title: 'Saturate the Cauchy–Schwarz Meter to 100%',
            instruction: String.raw`Drag $\mathbf{v}$ until the **Cauchy-Schwarz Inequality** bar hits $100\%$ equality ($|\mathbf{u}\cdot\mathbf{v}| = \|\mathbf{u}\|\|\mathbf{v}\|$).`,
            revealInsight: String.raw`Equality happens ONLY at $\theta = 0^\circ$ (same direction) or $\theta = 180^\circ$ (exact opposite direction)—i.e., when $\mathbf{u}$ and $\mathbf{v}$ are parallel.`,
          },
          {
            id: 'ch-23-2',
            title: 'Verify Example 2 Geometrically',
            instruction: String.raw`Click **Load Example 2 Geometry** and verify the yellow dashed arrow $2\mathbf{u} - \mathbf{v}$ has length $\sqrt{33} \approx 5.74$.`,
            revealInsight: String.raw`Because $\mathbf{u}\cdot\mathbf{v} = -2 < 0$, $\mathbf{u}$ and $\mathbf{v}$ point in an *obtuse* angle—so subtracting $\mathbf{v}$ from $2\mathbf{u}$ actually stretches $2\mathbf{u} - \mathbf{v}$ LONGER than $4 + 0$.`,
          },
          {
            id: 'ch-23-3',
            title: 'Test Zero Dot Product',
            instruction: String.raw`Click **Snap Orthogonal (θ = 90°)**, then lengthen or shorten $\mathbf{v}$ along the $y$-axis.`,
            revealInsight: String.raw`Scaling an orthogonal vector by ANY factor leaves $\mathbf{u}\cdot(k\mathbf{v}) = k(\mathbf{u}\cdot\mathbf{v}) = 0$ locked at $90^\circ$.`,
          },
        ],
      },
      quickRecall: [
        {
          id: 'qr-23-1',
          sourceRef: 'Anton §3.2',
          prompt: String.raw`Given $\|\mathbf{u}\| = 2$, $\|\mathbf{v}\| = 3$, and $\mathbf{u}\cdot\mathbf{v} = -2$, evaluate $\|2\mathbf{u} - \mathbf{v}\|$.`,
          options: [
            { label: 'A', text: String.raw`$\sqrt{33}$` },
            { label: 'B', text: String.raw`$\sqrt{17}$` },
            { label: 'C', text: String.raw`$1$` },
            { label: 'D', text: String.raw`$2\sqrt{7}$` },
            { label: 'E', text: String.raw`Cannot be determined` },
          ],
          correct: 'A',
          tag: 'Norm Expansion',
          hint: String.raw`Expand $\|2\mathbf{u} - \mathbf{v}\|^2 = 4\|\mathbf{u}\|^2 - 4(\mathbf{u}\cdot\mathbf{v}) + \|\mathbf{v}\|^2$ and take the square root.`,
          solution: String.raw`$\|2\mathbf{u} - \mathbf{v}\|^2 = 4(4) - 4(-2) + 9 = 16 + 8 + 9 = 33 \implies \|2\mathbf{u} - \mathbf{v}\| = \sqrt{33}$.`,
        },
        {
          id: 'qr-23-2',
          sourceRef: 'Anton §3.2',
          prompt: String.raw`Which of the following statements are ALWAYS true for vectors in $\mathbb{R}^n$?
**(I)** If $\mathbf{u}\cdot\mathbf{v} = 0$ and $\mathbf{u}\cdot\mathbf{w} = 0$, then $\mathbf{v} = k\mathbf{w}$ for some scalar $k$.
**(II)** $\|\mathbf{u}+\mathbf{v}\| + \|\mathbf{u}-\mathbf{v}\| \le \|2\mathbf{u}\|$.
**(III)** If $\|\mathbf{v}\| = 3$ and $\|\mathbf{u}\| = 2$, then $\mathbf{u}\cdot\mathbf{v} \le 6$.`,
          options: [
            { label: 'A', text: String.raw`(I) only` },
            { label: 'B', text: String.raw`(I) and (III)` },
            { label: 'C', text: String.raw`(III) only` },
            { label: 'D', text: String.raw`(II) and (III)` },
            { label: 'E', text: String.raw`(I) and (II)` },
          ],
          correct: 'C',
          tag: 'Dot Product & Inequalities',
          hint: String.raw`Check (I) with $\mathbf{i}, \mathbf{j} \perp \mathbf{k}$; check the direction of the Triangle Inequality in (II); apply Cauchy–Schwarz to (III).`,
          solution: String.raw`(I) is FALSE in $\mathbb{R}^3$ ($\mathbf{i}\cdot\mathbf{k}=0$ and $\mathbf{j}\cdot\mathbf{k}=0$, yet $\mathbf{i} \neq k\mathbf{j}$). (II) is FALSE (Triangle Inequality gives $\|2\mathbf{u}\| \le \|\mathbf{u}+\mathbf{v}\| + \|\mathbf{u}-\mathbf{v}\|$, opposite direction). (III) is **TRUE** by Cauchy–Schwarz: $\mathbf{u}\cdot\mathbf{v} \le |\mathbf{u}\cdot\mathbf{v}| \le \|\mathbf{u}\|\|\mathbf{v}\| = 6$.`,
        },
        {
          id: 'qr-23-3',
          sourceRef: 'Anton §3.2 Ex. 7',
          prompt: String.raw`Let $\mathbf{v} = (-2, 3, 0, 6)$ in $\mathbb{R}^4$. Find ALL real scalars $k$ such that $\|k\mathbf{v}\| = 5$.`,
          options: [
            { label: 'A', text: String.raw`$k = \frac{5}{7}$ only` },
            { label: 'B', text: String.raw`$k = \pm \frac{5}{7}$` },
            { label: 'C', text: String.raw`$k = \pm \frac{5}{49}$` },
            { label: 'D', text: String.raw`$k = \pm \frac{7}{5}$` },
            { label: 'E', text: String.raw`$k = \frac{5}{\sqrt{11}}$` },
          ],
          correct: 'B',
          hint: String.raw`Use Theorem 3.2.1(c): $\|k\mathbf{v}\| = |k|\|\mathbf{v}\|$.`,
          solution: String.raw`Compute $\|\mathbf{v}\| = \sqrt{(-2)^2 + 3^2 + 0^2 + 6^2} = \sqrt{4 + 9 + 36} = \sqrt{49} = 7$. Then $|k|\cdot 7 = 5 \implies k = \pm \frac{5}{7}$.`,
        },
        {
          id: 'qr-23-4',
          sourceRef: 'Anton §3.2 Ex. 15',
          prompt: String.raw`Which of the following vector expressions is **mathematically meaningful** (well-defined) for $\mathbf{u}, \mathbf{v}, \mathbf{w} \in \mathbb{R}^3$?`,
          options: [
            { label: 'A', text: String.raw`$\mathbf{u}\cdot(\mathbf{v}\cdot\mathbf{w})$` },
            { label: 'B', text: String.raw`$\|\mathbf{u}\cdot\mathbf{v}\|$` },
            { label: 'C', text: String.raw`$(\mathbf{u}\cdot\mathbf{v}) + \mathbf{w}$` },
            { label: 'D', text: String.raw`$(\mathbf{u}\cdot\mathbf{v}) - \|\mathbf{u}\|$` },
            { label: 'E', text: String.raw`$\dfrac{\mathbf{u}}{\mathbf{v}}$` },
          ],
          correct: 'D',
          hint: String.raw`Check the output type (scalar vs. vector) of every sub-expression.`,
          solution: String.raw`Both $\mathbf{u}\cdot\mathbf{v}$ and $\|\mathbf{u}\|$ are **scalars**, so subtracting them in D is completely valid. A dots a vector with a scalar, B takes a vector norm of a scalar, C adds a scalar to a vector, and E attempts vector division.`,
        },
      ],
    },
    {
      id: 'lec-24',
      unitId: 'unit-3',
      numberLabel: '3.2',
      sectionRef: '§3.3–3.4',
      referencePdf: 'ch3-euclidean-vectors.pdf (§3.3–§3.4, pp. 155–172)',
      title: 'Projections, Lines & Planes',
      bigIdea:
        'Orthogonal projection splits any vector u uniquely into a component along a (proj_a(u)) plus a perpendicular residual (u - proj_a(u)), and projecting onto a normal vector yields point-to-line and point-to-plane distance formulas.',
      flowType: 'rules-first',
      visualizerId: 'projection',
      quickFormulas: [
        {
          label: 'Orthogonal Projection Decomposition',
          math: String.raw`\mathbf{w}_1 = \operatorname{proj}_{\mathbf{a}}\mathbf{u} = \frac{\mathbf{u}\cdot\mathbf{a}}{\|\mathbf{a}\|^2}\mathbf{a}, \qquad \mathbf{w}_2 = \mathbf{u} - \operatorname{proj}_{\mathbf{a}}\mathbf{u}`,
          rule: String.raw`Denominator is ALWAYS $\|\mathbf{a}\|^2$ (no square root), and $\mathbf{w}_2 \cdot \mathbf{a} = 0$ always.`,
        },
        {
          label: 'Point-to-Plane & 2D-Line Distance',
          math: String.raw`D_{\text{plane}} = \frac{|ax_0 + by_0 + cz_0 + d|}{\sqrt{a^2 + b^2 + c^2}}, \qquad D_{\text{line in }\mathbb{R}^2} = \frac{|ax_0 + by_0 + c|}{\sqrt{a^2 + b^2}}`,
          rule: String.raw`Move ALL constants to the LHS ($= 0$) before reading $c$ or $d$.`,
        },
        {
          label: 'Point-to-3D-Line Distance',
          math: String.raw`D_{\text{line in }\mathbb{R}^3} = \left\|\overrightarrow{QP_0} - \operatorname{proj}_{\mathbf{d}}\!\left(\overrightarrow{QP_0}\right)\right\| = \frac{\left\|\overrightarrow{QP_0}\times\mathbf{d}\right\|}{\|\mathbf{d}\|}`,
          rule: String.raw`A line in $\mathbb{R}^3$ has NO single normal—use orthogonal residual from $\mathbf{d}$.`,
        },
        {
          label: 'Lines, Planes & Dimension Trap',
          math: String.raw`\mathbf{x} = \mathbf{x}_0 + t\mathbf{v} \;\; (\text{line}), \qquad ax + by + cz + d = 0 \;\; (\text{plane in }\mathbb{R}^3)`,
          rule: String.raw`In $\mathbb{R}^3$, $3x - y = 2$ has free $z$, so it is a 2D PLANE, not a line.`,
        },
      ],
      aiStarterPrompts: [
        String.raw`Why does $\|\mathbf{a}\|^2$ appear in the denominator of $\operatorname{proj}_{\mathbf{a}}\mathbf{u}$ instead of $\|\mathbf{a}\|$?`,
        String.raw`Compare how to find point-to-plane distance vs. point-to-3D-line distance.`,
        String.raw`Why is $3x - y = 2$ a line in $\mathbb{R}^2$ yet a full plane in $\mathbb{R}^3$?`,
      ],
      stage1Hook: {
        question: String.raw`You want to decompose a force $\mathbf{u}$ into the part pushing *along* a ramp $\mathbf{a}$ and the part pressing *straight into* the ramp—or find the shortest perpendicular distance from a drone $P_0$ to a slanted wall. What single geometric picture solves BOTH?`,
        narrative: String.raw`Picture a flashlight shining straight down (perpendicular) onto the dashed line along $\mathbf{a}$ in the diagram on the right.

The vector $\mathbf{u}$ always splits into two perpendicular legs:
1. **The Parallel Shadow ($\mathbf{w}_1$):** The emerald arrow sliding strictly along the line of $\mathbf{a}$—even flipping behind the origin when the angle goes past $90^\circ$.
2. **The $90^\circ$ Perpendicular Drop ($\mathbf{w}_2$):** The rose arrow dropping straight from the tip of $\mathbf{u}$ onto the line at a locked right angle—giving the **shortest possible distance** from a point to any line or plane.

A useful question to keep in mind: if $\mathbf{a}$ is stretched or shrunk without changing its direction, should the shadow $\mathbf{w}_1$ change? The formula in Stage 2 answers this.`,
        visualCaption:
          'The vector u splits into an emerald shadow w₁ along a and a 90° perpendicular drop w₂.',
        takeaway:
          'Projection is the component parallel to a, and the residual is the 90° drop perpendicular to a. Every distance formula in §3.3–3.4 measures the length of one of these two components.',
      },
      stage2Theory: {
        sourcePdf: 'ch3-euclidean-vectors.pdf (§3.3–§3.4, pp. 155–172)',
        items: [
          {
            badge: 'Theorems 3.3.2 & 3.3.3 (§3.3, pp. 158–160)',
            title: 'Projection Theorem & Pythagoras in Rⁿ',
            formalStatement: String.raw`**Theorem 3.3.2 (Projection Theorem):** If $\mathbf{u}$ and $\mathbf{a}$ are vectors in $\mathbb{R}^n$ with $\mathbf{a} \neq \mathbf{0}$, then $\mathbf{u}$ can be expressed **uniquely** as $\mathbf{u} = \mathbf{w}_1 + \mathbf{w}_2$, where $\mathbf{w}_1$ is a scalar multiple of $\mathbf{a}$ (vector component along $\mathbf{a}$) and $\mathbf{w}_2$ is orthogonal to $\mathbf{a}$:
$$\mathbf{w}_1 = \operatorname{proj}_{\mathbf{a}}\mathbf{u} = \frac{\mathbf{u}\cdot\mathbf{a}}{\|\mathbf{a}\|^2}\mathbf{a}, \qquad \mathbf{w}_2 = \mathbf{u} - \operatorname{proj}_{\mathbf{a}}\mathbf{u}$$
**Theorem 3.3.3 (Pythagoras in $\mathbb{R}^n$):** Since $\mathbf{w}_1 \perp \mathbf{w}_2$, $\|\mathbf{u}\|^2 = \|\mathbf{w}_1\|^2 + \|\mathbf{w}_2\|^2$.`,
            math: String.raw`\operatorname{proj}_{\mathbf{a}}\mathbf{u} = \frac{\mathbf{u}\cdot\mathbf{a}}{\|\mathbf{a}\|^2}\mathbf{a}, \qquad \left\|\operatorname{proj}_{\mathbf{a}}\mathbf{u}\right\| = \frac{|\mathbf{u}\cdot\mathbf{a}|}{\|\mathbf{a}\|} = \|\mathbf{u}\||\cos\theta|`,
            visualTranslation: String.raw`Notice why $\|\mathbf{a}\|^2$ (NOT $\|\mathbf{a}\|$) sits in the denominator: write $\operatorname{proj}_{\mathbf{a}}\mathbf{u} = (\mathbf{u}\cdot\hat{\mathbf{a}})\hat{\mathbf{a}}$ using unit vector $\hat{\mathbf{a}} = \mathbf{a}/\|\mathbf{a}\|$—dividing by $\|\mathbf{a}\|$ TWICE produces $\|\mathbf{a}\|^2$ so the length of $\mathbf{a}$ cancels completely.`,
          },
          {
            badge: 'Theorems 3.3.1 & 3.3.4 (§3.3, pp. 156–161)',
            title: 'Point-Normal Equations & Point-to-Line / Plane Distance',
            formalStatement: String.raw`**Theorem 3.3.1:** $ax + by + c = 0$ defines a line in $\mathbb{R}^2$ with normal $\mathbf{n} = (a, b)$; $ax + by + cz + d = 0$ defines a plane in $\mathbb{R}^3$ with normal $\mathbf{n} = (a, b, c)$. Both come from $\mathbf{n}\cdot\overrightarrow{P_0 P} = 0$.

**Theorem 3.3.4 (Distance Formulas):** Proved directly via $D = \|\operatorname{proj}_{\mathbf{n}}(\overrightarrow{QP_0})\|$:`,
            math: String.raw`D_{\text{line in }\mathbb{R}^2} = \frac{|ax_0 + by_0 + c|}{\sqrt{a^2 + b^2}}, \qquad D_{\text{plane in }\mathbb{R}^3} = \frac{|ax_0 + by_0 + cz_0 + d|}{\sqrt{a^2 + b^2 + c^2}}`,
            bullets: [
              String.raw`**Point-to-3D-Line Distance:** A line in $\mathbb{R}^3$ has NO single normal vector. Instead, pick any base point $Q$ on the line with direction $\mathbf{d}$, form $\mathbf{u} = \overrightarrow{QP_0}$, and measure the perpendicular residual $D = \left\|\mathbf{u} - \operatorname{proj}_{\mathbf{d}}\mathbf{u}\right\|$.`,
            ],
            visualTranslation: String.raw`The normal vector $\mathbf{n}$ pokes straight out of the line or plane at $90^\circ$. Taking any slanted vector $\overrightarrow{QP_0}$ from the plane to $P_0$ and dropping its shadow onto $\mathbf{n}$ automatically extracts the exact perpendicular height $D$.`,
          },
          {
            badge: 'Theorems 3.4.1–3.4.4 (§3.4, pp. 164–170)',
            title: 'Vector/Parametric Lines, Planes & Linear System Geometry',
            formalStatement: String.raw`**Theorems 3.4.1–3.4.2:** A line through $\mathbf{x}_0$ parallel to $\mathbf{v} \neq \mathbf{0}$ is $\mathbf{x} = \mathbf{x}_0 + t\mathbf{v}$. A plane through $\mathbf{x}_0$ parallel to noncollinear $\mathbf{v}_1, \mathbf{v}_2$ is $\mathbf{x} = \mathbf{x}_0 + t_1\mathbf{v}_1 + t_2\mathbf{v}_2$.

**Theorem 3.4.3–3.4.4:** Solutions to $A\mathbf{x} = \mathbf{0}$ are all vectors orthogonal to every row of $A$; the general solution of consistent $A\mathbf{x} = \mathbf{b}$ translates that homogeneous solution space by **any particular solution $\mathbf{x}_0$** (NOT by $\mathbf{b}$).`,
            math: String.raw`\mathbf{x} = \mathbf{x}_0 + t\mathbf{v} \;\; (\text{line}), \qquad \mathbf{x} = \mathbf{x}_0 + t_1\mathbf{v}_1 + t_2\mathbf{v}_2 \;\; (\text{plane})`,
            visualTranslation: String.raw`A single linear equation $3x - y = 2$ cuts down dimension by 1: in $\mathbb{R}^2$ that leaves a 1D line, whereas in $\mathbb{R}^3$ ($z$ is completely free) it leaves a **2D vertical plane**.`,
          },
        ],
        examRadar: [
          {
            trapTitle: 'Pitfall #1: 3x - y = 2 in R³ Is a PLANE, Not a Line',
            detail: String.raw`"$3x - y = 2$ is the equation of a line in $\mathbb{R}^3$" is **FALSE.** Because $z$ has coefficient $0$ ($3x - y + 0z = 2$), $z$ can be ANYTHING, sweeping the 2D line vertically into a **plane** in $\mathbb{R}^3$.`,
          },
          {
            trapTitle: 'Pitfall #2: Denominator ||a||² vs. ||a||',
            detail: String.raw`Projecting $\mathbf{u} = (0, 3, 2, -3)$ onto $\mathbf{v} = (1, -1, 3, 0)$ gives $\frac{3}{11}(1,-1,3,0)$. Distractor (b) puts $\sqrt{11}$ in the denominator specifically to catch students who divide by $\|\mathbf{v}\|$ instead of $\|\mathbf{v}\|^2$.`,
          },
          {
            trapTitle: 'Pitfall #3: Move Everything to LHS Before Reading c or d',
            detail: String.raw`**Anton §3.3 Ex. 7:** For $2x - 3y + 6z = -1$, you MUST rewrite as $2x - 3y + 6z + 1 = 0$ ($d = +1$, NOT $-1$) before plugging into Theorem 3.3.4.`,
          },
          {
            trapTitle: 'Pitfall #4: Adding x₀ vs. Adding b (§3.4 TF(e))',
            detail: String.raw`**Anton §3.4 TF(e):** "The general solution of $A\mathbf{x}=\mathbf{b}$ is obtained by adding $\mathbf{b}$ to the general solution of $A\mathbf{x}=\mathbf{0}$" is **FALSE.** You add a *particular solution* $\mathbf{x}_0$, NOT the RHS vector $\mathbf{b}$ ($\mathbf{b}$ might not even have the same dimension as $\mathbf{x}$).`,
          },
        ],
      },
      stage3Walkthrough1: {
        title: 'Orthogonal Decomposition of u Along a and Perpendicular to a',
        sourceRef: 'Anton §3.3 Example 5 (p. 159)',
        difficulty: 'Foundational',
        problemStatement: String.raw`Let $\mathbf{u} = (2, -1, 3)$ and $\mathbf{a} = (4, -1, 2)$ in $\mathbb{R}^3$. Find the vector component of $\mathbf{u}$ along $\mathbf{a}$ ($\mathbf{w}_1 = \operatorname{proj}_{\mathbf{a}}\mathbf{u}$) and the vector component of $\mathbf{u}$ orthogonal to $\mathbf{a}$ ($\mathbf{w}_2 = \mathbf{u} - \operatorname{proj}_{\mathbf{a}}\mathbf{u}$), and verify orthogonality.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Identify Both Vectors & Which Vector Goes in the Subscript',
            narration: String.raw`We are projecting $\mathbf{u} = (2, -1, 3)$ **onto $\mathbf{a} = (4, -1, 2)$**. That means $\mathbf{a}$ goes into the subscript, into the denominator $\|\mathbf{a}\|^2$, AND outside the fraction as the direction vector.`,
            algebra: String.raw`\mathbf{u} = (2, -1, 3), \qquad \mathbf{a} = (4, -1, 2), \qquad \operatorname{proj}_{\mathbf{a}}\mathbf{u} = \frac{\mathbf{u}\cdot\mathbf{a}}{\|\mathbf{a}\|^2}\mathbf{a}`,
            visualCue: 'Drawing u (cyan) and direction a (amber) inside the exact 2D plane they determine.',
          },
          {
            stepNumber: 2,
            title: 'Compute u · a and ||a||² (No Square Root)',
            narration: String.raw`Compute the numerator dot product and denominator squared norm cleanly:`,
            algebra: String.raw`\mathbf{u}\cdot\mathbf{a} = (2)(4) + (-1)(-1) + (3)(2) = 8 + 1 + 6 = 15, \qquad \|\mathbf{a}\|^2 = 4^2 + (-1)^2 + 2^2 = 16 + 1 + 4 = 21`,
            visualCue: 'Computing scalar projection ratio (u·a)/||a||² = 15/21 = 5/7 along line of a.',
            qa: {
              id: 'qa-24-s2',
              studentName: 'Caleb',
              studentInitials: 'CB',
              avatarColor: 'amber',
              question: String.raw`What if $\mathbf{u}\cdot\mathbf{a}$ came out **negative**? Does projection break?`,
              answer: String.raw`Not at all. A negative numerator simply means the angle between $\mathbf{u}$ and $\mathbf{a}$ is obtuse, so the shadow $\operatorname{proj}_{\mathbf{a}}\mathbf{u}$ points in the **opposite direction** along the line of $\mathbf{a}$ (Anton Fig. 3.3.2c).`,
            },
          },
          {
            stepNumber: 3,
            title: 'Scale a to Obtain the Parallel Shadow w₁ = proj_a(u)',
            narration: String.raw`Reduce $\frac{15}{21} = \frac{5}{7}$ and multiply every entry of $\mathbf{a} = (4, -1, 2)$ by $\frac{5}{7}$:`,
            algebra: String.raw`\mathbf{w}_1 = \operatorname{proj}_{\mathbf{a}}\mathbf{u} = \frac{15}{21}(4, -1, 2) = \frac{5}{7}(4, -1, 2) = \left(\frac{20}{7},\; -\frac{5}{7},\; \frac{10}{7}\right)`,
            visualCue: 'Showing the emerald parallel component w₁ = (20/7, -5/7, 10/7) along the line of a.',
          },
          {
            stepNumber: 4,
            title: 'Subtract to Find the Orthogonal Component w₂ = u - w₁',
            narration: String.raw`Write $\mathbf{u} = \left(\frac{14}{7}, -\frac{7}{7}, \frac{21}{7}\right)$ with common denominator $7$ and subtract $\mathbf{w}_1$:`,
            algebra: String.raw`\mathbf{w}_2 = \mathbf{u} - \mathbf{w}_1 = \left(\frac{14 - 20}{7},\; \frac{-7 - (-5)}{7},\; \frac{21 - 10}{7}\right) = \left(-\frac{6}{7},\; -\frac{2}{7},\; \frac{11}{7}\right)`,
            visualCue: 'Showing the rose 90° perpendicular residual w₂ = (-6/7, -2/7, 11/7) with right-angle marker.',
            qa: {
              id: 'qa-24-s4',
              studentName: 'Nadia',
              studentInitials: 'ND',
              avatarColor: 'cyan',
              question: String.raw`Why did $\mathbf{w}_2$ connect from the tip of $\mathbf{w}_1$ up to the tip of $\mathbf{u}$?`,
              answer: String.raw`Because $\mathbf{w}_1 + \mathbf{w}_2 = \mathbf{u}$. Walking along $\mathbf{w}_1$ (parallel to $\mathbf{a}$) and then turning $90^\circ$ to walk along $\mathbf{w}_2$ brings you directly to the tip of $\mathbf{u}$.`,
            },
          },
          {
            stepNumber: 5,
            title: 'Verify w₂ · a = 0 & the Pythagorean Check',
            narration: String.raw`Never leave a projection problem without this 5-second dot-product check. Confirm $\mathbf{w}_2 \cdot \mathbf{a} = 0$ and $\|\mathbf{w}_1\|^2 + \|\mathbf{w}_2\|^2 = \|\mathbf{u}\|^2$:`,
            algebra: String.raw`\mathbf{w}_2 \cdot \mathbf{a} = \frac{(-6)(4) + (-2)(-1) + (11)(2)}{7} = \frac{-24 + 2 + 22}{7} = 0 \checkmark, \qquad \|\mathbf{w}_1\|^2 + \|\mathbf{w}_2\|^2 = \frac{75}{7} + \frac{23}{7} = 14 = \|\mathbf{u}\|^2 \checkmark`,
            visualCue: 'Verifying w₁ · w₂ = 0 and the exact Pythagorean identity ||w₁||² + ||w₂||² = 14 = ||u||²',
          },
        ],
        finalSummary: String.raw`Quick orthogonality check: if $\mathbf{w}_2 \cdot \mathbf{a} \neq 0$, check whether you divided by $\|\mathbf{a}\|$ instead of $\|\mathbf{a}\|^2$ or reversed $\mathbf{u}$ and $\mathbf{a}$.`,
      },
      stage4Walkthrough2: {
        title: 'Point-to-Plane, Parallel Planes & Point-to-3D-Line Distance',
        sourceRef: 'Anton §3.3 Ex. 7–8',
        difficulty: 'Advanced',
        problemStatement: String.raw`**Part A (Anton §3.3 Ex. 7):** Find the distance from $P_0(1, -4, -3)$ to the plane $2x - 3y + 6z = -1$.
**Part B (Anton §3.3 Ex. 8):** Find the distance between the parallel planes $x + 2y - 2z = 3$ and $2x + 4y - 4z = 7$.
**Part C:** Find the distance from the 3D line $(x, y, z) = (1, 0, 0) + t(1, -1, 1)$ to the point $P(1, 0, 3)$.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Part A: Move Constant to LHS & Apply Theorem 3.3.4(b)',
            narration: String.raw`First step: rewrite $2x - 3y + 6z = -1$ with $0$ on the right: $2x - 3y + 6z + 1 = 0$ (so $d = +1$, normal $\mathbf{n} = (2, -3, 6)$, $\|\mathbf{n}\| = \sqrt{4 + 9 + 36} = 7$):`,
            algebra: String.raw`D = \frac{|2(1) - 3(-4) + 6(-3) + 1|}{\sqrt{2^2 + (-3)^2 + 6^2}} = \frac{|2 + 12 - 18 + 1|}{7} = \frac{|-3|}{7} = \frac{3}{7}`,
          },
          {
            stepNumber: 2,
            title: 'Part B: Pick an Easy Point on Plane 1 → Measure to Plane 2',
            narration: String.raw`First verify parallelism: normals $(1, 2, -2)$ and $(2, 4, -4) = 2(1, 2, -2)$ are parallel. Don't blindly subtract $7 - 3$. Instead set $y = z = 0$ in Plane 1 to grab $P_0(3, 0, 0)$, then plug $P_0$ into Plane 2 ($2x + 4y - 4z - 7 = 0$):`,
            algebra: String.raw`D = \frac{|2(3) + 4(0) - 4(0) - 7|}{\sqrt{2^2 + 4^2 + (-4)^2}} = \frac{|6 - 7|}{\sqrt{36}} = \frac{1}{6}`,
            qa: {
              id: 'qa-24-m2',
              studentName: 'Owen',
              studentInitials: 'OW',
              avatarColor: 'amber',
              question: String.raw`Why couldn't I just do $|7 - 3| / 6 = 4/6$?`,
              answer: String.raw`Because the two equations had **different normal scales** ($(1,2,-2)$ vs $(2,4,-4)$). If you doubled Plane 1 first to $2x + 4y - 4z = 6$, THEN $|7 - 6|/6 = 1/6$ works. Picking a concrete point $P_0$ on Plane 1 avoids that trap completely.`,
            },
          },
          {
            stepNumber: 3,
            title: 'Part C: Set Up Point-to-3D-Line Using Orthogonal Projection',
            narration: String.raw`Careful. Theorem 3.3.4(a) ONLY works for a line in $\mathbb{R}^2$—a line in $\mathbb{R}^3$ has NO single normal vector. Instead, grab the base point $Q(1, 0, 0)$ on the line, form $\mathbf{u} = \overrightarrow{QP} = (1,0,3) - (1,0,0) = (0, 0, 3)$, and project $\mathbf{u}$ onto the line's direction vector $\mathbf{d} = (1, -1, 1)$:`,
            algebra: String.raw`\mathbf{u} = \overrightarrow{QP} = (0, 0, 3), \quad \mathbf{d} = (1, -1, 1) \implies \operatorname{proj}_{\mathbf{d}}\mathbf{u} = \frac{\mathbf{u}\cdot\mathbf{d}}{\|\mathbf{d}\|^2}\mathbf{d} = \frac{3}{1 + 1 + 1}(1, -1, 1) = (1, -1, 1)`,
          },
          {
            stepNumber: 4,
            title: 'Part C: Take the Norm of the Perpendicular Drop w₂ = u - proj_d(u)',
            narration: String.raw`The shortest distance from $P$ to the line is literally the length of the perpendicular component $\mathbf{w}_2 = \mathbf{u} - \operatorname{proj}_{\mathbf{d}}\mathbf{u}$:`,
            algebra: String.raw`\mathbf{w}_2 = (0, 0, 3) - (1, -1, 1) = (-1, 1, 2) \implies D = \|\mathbf{w}_2\| = \sqrt{(-1)^2 + 1^2 + 2^2} = \sqrt{6}`,
            qa: {
              id: 'qa-24-m4',
              studentName: 'Priya',
              studentInitials: 'PR',
              avatarColor: 'emerald',
              question: String.raw`Can the cross product double-check this distance?`,
              answer: String.raw`Great preview of **Section 3.3**. Once we introduce the cross product in the next section, you can also compute $\overrightarrow{QP} \times \mathbf{d} = (0,0,3)\times(1,-1,1) = (3, 3, 0)$ (norm $3\sqrt{2}$) and divide by $\|\mathbf{d}\| = \sqrt{3}$ to confirm $\frac{3\sqrt{2}}{\sqrt{3}} = \sqrt{6}$ ✓.`,
            },
          },
        ],
        finalSummary: String.raw`Point-to-Plane = project onto normal $\mathbf{n}$; Point-to-3D-Line = take the norm of the perpendicular residual $\overrightarrow{QP} - \operatorname{proj}_{\mathbf{d}}(\overrightarrow{QP})$.`,
      },
      stage5Lab: {
        intro: String.raw`Switch freely between the **Projection Splitter** and **Point-to-Line/Plane Distance** modes below to build rock-solid intuition.`,
        challenges: [
          {
            id: 'ch-24-1',
            title: 'Prove Projection Is Independent of ||a||',
            instruction: String.raw`In **Projection Splitter**, drag the amber axis tip $\mathbf{a}$ straight inward or outward along its own dashed line without changing its angle.`,
            revealInsight: String.raw`The emerald shadow $\mathbf{w}_1 = \operatorname{proj}_{\mathbf{a}}(\mathbf{u})$ does NOT budge by a millimeter—proving why $\|\mathbf{a}\|^2$ cancels the length of $\mathbf{a}$.`,
          },
          {
            id: 'ch-24-2',
            title: 'Flip Projection Behind the Origin',
            instruction: String.raw`Drag cyan $\mathbf{u}$ until the angle between $\mathbf{u}$ and $\mathbf{a}$ exceeds $90^\circ$ (obtuse).`,
            revealInsight: String.raw`Watch $\mathbf{u}\cdot\mathbf{a}$ turn negative and the emerald shadow $\mathbf{w}_1$ flip onto the negative half of $\mathbf{a}$'s dashed line—while $\mathbf{w}_1 \cdot \mathbf{w}_2$ stays locked at $0$.`,
          },
          {
            id: 'ch-24-3',
            title: 'Drop a Point Straight Onto a Line',
            instruction: String.raw`Switch to **Point-to-Line/Plane Distance** and drag $P_0$ across the amber line $ax + by + c = 0$.`,
            revealInsight: String.raw`Watch $ax_0 + by_0 + c$ flip sign as $P_0$ crosses from one side to the other, hitting $D = 0$ right on the line.`,
          },
        ],
      },
      quickRecall: [
        {
          id: 'qr-24-1',
          sourceRef: 'Anton §3.3',
          prompt: String.raw`Which of the following is the orthogonal projection of $\mathbf{u} = (0, 3, 2, -3)$ onto $\mathbf{v} = (1, -1, 3, 0)$?`,
          options: [
            { label: 'A', text: String.raw`$\sqrt{11}$` },
            { label: 'B', text: String.raw`$\left(\dfrac{3}{\sqrt{11}},\; -\dfrac{3}{11},\; \dfrac{9}{\sqrt{11}},\; 0\right)$` },
            { label: 'C', text: String.raw`$\left(0,\; \dfrac{9}{22},\; \dfrac{3}{11},\; -\dfrac{9}{22}\right)$` },
            { label: 'D', text: String.raw`$\left(\dfrac{3}{11},\; -\dfrac{3}{11},\; \dfrac{9}{11},\; 0\right)$` },
            { label: 'E', text: String.raw`$(1, -1, 3, 0)$` },
          ],
          correct: 'D',
          tag: 'Orthogonal Projection',
          hint: String.raw`Compute $\frac{\mathbf{u}\cdot\mathbf{v}}{\|\mathbf{v}\|^2}\mathbf{v}$ (divide by $\|\mathbf{v}\|^2 = 11$, NOT $\sqrt{11}$).`,
          solution: String.raw`Compute $\mathbf{u}\cdot\mathbf{v} = 0(1) + 3(-1) + 2(3) + (-3)(0) = 3$, and $\|\mathbf{v}\|^2 = 1^2 + (-1)^2 + 3^2 + 0^2 = 11$. Thus $\operatorname{proj}_{\mathbf{v}}\mathbf{u} = \frac{3}{11}(1, -1, 3, 0) = \left(\frac{3}{11}, -\frac{3}{11}, \frac{9}{11}, 0\right)$.`,
        },
        {
          id: 'qr-24-2',
          sourceRef: 'Anton §3.3',
          prompt: String.raw`Find the distance from the line $(x, y, z) = (1, 0, 0) + t(1, -1, 1)$ to the point $(1, 0, 3)$.`,
          options: [
            { label: 'A', text: String.raw`$\dfrac{\sqrt{7}}{3}$` },
            { label: 'B', text: String.raw`$6$` },
            { label: 'C', text: String.raw`$\sqrt{6}$` },
            { label: 'D', text: String.raw`$\dfrac{4}{9}$` },
            { label: 'E', text: String.raw`$\dfrac{\sqrt{6}}{3}$` },
          ],
          correct: 'C',
          tag: 'Point-to-Line Distance',
          hint: String.raw`Form $\mathbf{u} = (1,0,3) - (1,0,0) = (0,0,3)$, subtract $\operatorname{proj}_{(1,-1,1)}(\mathbf{u})$, and take the norm.`,
          solution: String.raw`With $\mathbf{u} = (0,0,3)$ and $\mathbf{d} = (1,-1,1)$, $\operatorname{proj}_{\mathbf{d}}\mathbf{u} = \frac{3}{3}(1,-1,1) = (1,-1,1)$. The perpendicular vector is $(0,0,3) - (1,-1,1) = (-1,1,2)$, so $D = \sqrt{1 + 1 + 4} = \sqrt{6}$.`,
        },
        {
          id: 'qr-24-3',
          sourceRef: 'Anton §3.4',
          prompt: String.raw`Which of the following statements must ALWAYS be true?
**(I)** $3x - y = 2$ is the equation of a line in $\mathbb{R}^3$.
**(II)** $\mathbf{x}(s, t) = (7, 1, 2) + s(3, 0, 5) + t(0, -3, 0)$ describes a plane in any $\mathbb{R}^n$.`,
          options: [
            { label: 'A', text: String.raw`(I) only` },
            { label: 'B', text: String.raw`(II) only` },
            { label: 'C', text: String.raw`Both (I) and (II)` },
            { label: 'D', text: String.raw`Neither (I) nor (II)` },
            { label: 'E', text: String.raw`(I) is true only when $z = 0$` },
          ],
          correct: 'D',
          tag: 'Lines & Planes in ℝ³',
          hint: String.raw`Check what $z$ can be in (I), and check whether 3-component vectors live in "any $\mathbb{R}^n$" in (II).`,
          solution: String.raw`(I) is **FALSE**: in $\mathbb{R}^3$, $3x - y + 0z = 2$ is a **plane** (since $z$ is unrestricted). (II) is **FALSE**: the vectors $(7,1,2), (3,0,5), (0,-3,0)$ have 3 entries, so they ONLY live in $\mathbb{R}^3$—not in $\mathbb{R}^2$, $\mathbb{R}^4$, etc. Hence **Neither**.`,
        },
        {
          id: 'qr-24-4',
          sourceRef: 'Anton §3.3 Ex. 25',
          prompt: String.raw`Find the distance from the point $(3, 1, -2)$ to the plane $x + 2y - 2z = 4$.`,
          options: [
            { label: 'A', text: String.raw`$\dfrac{5}{3}$` },
            { label: 'B', text: String.raw`$\dfrac{13}{3}$` },
            { label: 'C', text: String.raw`$\dfrac{5}{9}$` },
            { label: 'D', text: String.raw`$5$` },
            { label: 'E', text: String.raw`$\dfrac{1}{3}$` },
          ],
          correct: 'A',
          hint: String.raw`Rewrite as $x + 2y - 2z - 4 = 0$ FIRST.`,
          solution: String.raw`With $x + 2y - 2z - 4 = 0$, $D = \frac{|3 + 2(1) - 2(-2) - 4|}{\sqrt{1^2 + 2^2 + (-2)^2}} = \frac{|3 + 2 + 4 - 4|}{3} = \frac{5}{3}$.`,
        },
      ],
    },
    {
      id: 'lec-25',
      unitId: 'unit-3',
      numberLabel: '3.3',
      sectionRef: '§3.5',
      referencePdf: 'ch3-euclidean-vectors.pdf (§3.5, pp. 172–182)',
      title: 'Cross Product & Volumes',
      bigIdea:
        'In ℝ³, u × v is a 3D vector whose direction is perpendicular to both u and v by the right-hand rule, whose length equals their parallelogram area, and whose dot product with a third vector measures parallelepiped volume.',
      flowType: 'rules-first',
      visualizerId: 'cross-product-3d',
      quickFormulas: [
        {
          label: 'Cross Product & Orthogonality',
          math: String.raw`\mathbf{u}\times\mathbf{v} = (u_2 v_3 - u_3 v_2,\; -(u_1 v_3 - u_3 v_1),\; u_1 v_2 - u_2 v_1)`,
          rule: String.raw`Watch the middle minus sign. Always check $(\mathbf{u}\times\mathbf{v})\cdot\mathbf{u} = 0$; note $\mathbf{v}\times\mathbf{u} = -(\mathbf{u}\times\mathbf{v})$.`,
        },
        {
          label: 'Parallelogram & Triangle Area',
          math: String.raw`\|\mathbf{u}\times\mathbf{v}\| = \|\mathbf{u}\|\|\mathbf{v}\|\sin\theta, \qquad \text{Area}(\triangle ABC) = \frac{1}{2}\left\|\overrightarrow{AB}\times\overrightarrow{AC}\right\|`,
          rule: String.raw`Subtract points FIRST to get edge vectors $\overrightarrow{AB}, \overrightarrow{AC}$, and remember $\frac{1}{2}$ for triangles.`,
        },
        {
          label: 'Lagrange Identity',
          math: String.raw`\|\mathbf{u}\times\mathbf{v}\|^2 = \|\mathbf{u}\|^2\|\mathbf{v}\|^2 - (\mathbf{u}\cdot\mathbf{v})^2`,
          rule: String.raw`Connects cross product norm directly to dot product without finding $\theta$.`,
        },
        {
          label: 'Scalar Triple Product & Coplanarity',
          math: String.raw`\text{Vol} = \left|\mathbf{u}\cdot(\mathbf{v}\times\mathbf{w})\right| = \left|\det[\mathbf{u};\,\mathbf{v};\,\mathbf{w}]\right|, \qquad \text{Coplanar} \iff \det = 0`,
          rule: String.raw`Output is a SCALAR (take $|\det|$ for volume); cross product is NOT associative.`,
        },
      ],
      aiStarterPrompts: [
        String.raw`Give me geometric intuition for why $|\mathbf{u}\cdot(\mathbf{v}\times\mathbf{w})|$ equals the 3D parallelepiped volume.`,
        String.raw`Walk me through finding the equation of a plane containing a point and a 3D parametric line.`,
        String.raw`What are the most common sign and $\frac{1}{2}$ traps on cross product problems?`,
      ],
      stage1Hook: {
        question:
          String.raw`How do we measure the exact **rotational twist (torque)** of a wrench turning a bolt AND automatically construct a 3D arrow guaranteed to stick straight out at $90^\circ$ to any flat surface?`,
        narrative: String.raw`The dot product measures how *parallel* two arrows are and returns a plain number. In 3D physics, engineering, and computer graphics, we need the exact opposite tool: an operation on two 3D arrows $\mathbf{u}$ and $\mathbf{v}$ that pops out a **brand-new 3D arrow**.

Three geometric facts, visible in the diagram on the right, guide everything in this lesson:
1. **Angle controls size:** as the angle $\theta$ between $\mathbf{u}$ and $\mathbf{v}$ grows from $0^\circ$ to $90^\circ$, the shaded parallelogram (and the length of the rose arrow) grows to its maximum; at $180^\circ$ it collapses back to zero.
2. **Order controls direction:** curl the fingers of your **right hand** from the first vector toward the second, and your thumb points along the new arrow. Reversing the order flips the arrow $180^\circ$.
3. **Always perpendicular:** viewed edge-on, the rose arrow sticks out at a right angle to *both* $\mathbf{u}$ and $\mathbf{v}$.`,
        visualCaption:
          'The rose normal arrow stands perpendicular to the parallelogram spanned by u and v; its length equals the parallelogram area.',
        takeaway:
          'u × v encodes two geometric facts in one vector: its direction is the right-hand-rule normal to u and v, and its length equals the area of their parallelogram.',
      },
      stage2Theory: {
        sourcePdf: 'ch3-euclidean-vectors.pdf (§3.5, pp. 172–181)',
        items: [
          {
            badge: 'Definition 1 & Theorem 3.5.2 (§3.5, pp. 172–175)',
            title: 'Cross Product Formula, Anticommutativity & Right-Hand Rule',
            formalStatement: String.raw`Defined **ONLY in $\mathbb{R}^3$**, the **cross product** of $\mathbf{u}=(u_1,u_2,u_3)$ and $\mathbf{v}=(v_1,v_2,v_3)$ is the vector:
$$\mathbf{u}\times\mathbf{v} = \begin{vmatrix} \mathbf{i} & \mathbf{j} & \mathbf{k} \\ u_1 & u_2 & u_3 \\ v_1 & v_2 & v_3 \end{vmatrix} = \left(\begin{vmatrix}u_2&u_3\\v_2&v_3\end{vmatrix},\; -\begin{vmatrix}u_1&u_3\\v_1&v_3\end{vmatrix},\; \begin{vmatrix}u_1&u_2\\v_1&v_2\end{vmatrix}\right)$$
**Theorem 3.5.2:** $\mathbf{v}\times\mathbf{u} = -(\mathbf{u}\times\mathbf{v})$ (**anticommutative**), $\mathbf{u}\times\mathbf{u} = \mathbf{0}$, and $\times$ distributes over addition.`,
            math: String.raw`\mathbf{u}\cdot(\mathbf{u}\times\mathbf{v}) = 0, \qquad \mathbf{v}\cdot(\mathbf{u}\times\mathbf{v}) = 0, \qquad \mathbf{v}\times\mathbf{u} = -(\mathbf{u}\times\mathbf{v})`,
            visualTranslation: String.raw`Flipping $\mathbf{u}\times\mathbf{v}$ to $\mathbf{v}\times\mathbf{u}$ reverses your right-hand curl, pointing your thumb $180^\circ$ into the opposite side of the plane. Always verify $(\mathbf{u}\times\mathbf{v})\cdot\mathbf{u} = 0$ and $(\mathbf{u}\times\mathbf{v})\cdot\mathbf{v} = 0$ to catch sign errors.`,
            bullets: [
              String.raw`**Recall Point-Normal Plane Equation (from Section 3.2):** Once you find a normal vector $\mathbf{n} = \mathbf{u}\times\mathbf{v} = (a,b,c)$ and any point $A(x_0,y_0,z_0)$ on the plane, the plane equation is $\mathbf{n}\cdot\overrightarrow{AP} = a(x-x_0)+b(y-y_0)+c(z-z_0) = 0$.`,
            ],
          },
          {
            badge: 'Theorems 3.5.1(c) & 3.5.3 (§3.5, pp. 173, 176)',
            title: 'Lagrange’s Identity, Parallelogram Area & Triangle Area',
            formalStatement: String.raw`**Lagrange's Identity (Thm 3.5.1c):** $\|\mathbf{u}\times\mathbf{v}\|^2 = \|\mathbf{u}\|^2\|\mathbf{v}\|^2 - (\mathbf{u}\cdot\mathbf{v})^2$.
Substituting $\mathbf{u}\cdot\mathbf{v} = \|\mathbf{u}\|\|\mathbf{v}\|\cos\theta$ yields $\|\mathbf{u}\times\mathbf{v}\| = \|\mathbf{u}\|\|\mathbf{v}\|\sin\theta$.

**Theorem 3.5.3:** $\|\mathbf{u}\times\mathbf{v}\|$ equals the exact **area of the parallelogram** determined by $\mathbf{u}$ and $\mathbf{v}$—so cutting it diagonally in half gives the **exact area of $\triangle ABC$**.`,
            math: String.raw`\|\mathbf{u}\times\mathbf{v}\| = \|\mathbf{u}\|\|\mathbf{v}\|\sin\theta = \text{Area}(\text{parallelogram}), \qquad \text{Area}(\triangle ABC) = \frac{1}{2}\|\overrightarrow{AB}\times\overrightarrow{AC}\|`,
            visualTranslation: String.raw`Base $= \|\mathbf{u}\|$, perpendicular height $= \|\mathbf{v}\|\sin\theta \implies \text{Area} = \text{base}\times\text{height}$. Area peaks at $\theta = 90^\circ$ ($\sin 90^\circ = 1$) and collapses flat to $0$ when parallel ($\theta = 0^\circ$ or $180^\circ$).`,
          },
          {
            badge: 'Definition 2 & Theorems 3.5.4–3.5.5 (§3.5, pp. 177–179)',
            title: 'Scalar Triple Product: Parallelepiped Volume & Coplanarity',
            formalStatement: String.raw`The **scalar triple product** $\mathbf{u}\cdot(\mathbf{v}\times\mathbf{w})$ is a **SCALAR** equal to the $3\times 3$ determinant $\det[\mathbf{u};\; \mathbf{v};\; \mathbf{w}]$.
- **Theorem 3.5.4(b):** $|\mathbf{u}\cdot(\mathbf{v}\times\mathbf{w})|$ equals the **volume $V$ of the 3D parallelepiped** determined by $\mathbf{u}, \mathbf{v}, \mathbf{w}$.
- **Theorem 3.5.5 (Coplanarity):** $\mathbf{u}, \mathbf{v}, \mathbf{w}$ lie in the **same plane** if and only if $\mathbf{u}\cdot(\mathbf{v}\times\mathbf{w}) = 0$.`,
            math: String.raw`\text{Vol} = \left|\mathbf{u}\cdot(\mathbf{v}\times\mathbf{w})\right| = \left|\det\begin{bmatrix} u_1 & u_2 & u_3 \\ v_1 & v_2 & v_3 \\ w_1 & w_2 & w_3 \end{bmatrix}\right|, \qquad \text{Coplanar} \iff \mathbf{u}\cdot(\mathbf{v}\times\mathbf{w}) = 0`,
            visualTranslation: String.raw`Base area $= \|\mathbf{v}\times\mathbf{w}\|$, vertical altitude $= \|\mathbf{u}\||\cos\phi|$ along normal $\mathbf{v}\times\mathbf{w} \implies \text{Volume} = \text{Base Area} \times \text{Height} = |\mathbf{u}\cdot(\mathbf{v}\times\mathbf{w})|$. If all 3 arrows collapse into one flat sheet, volume $= 0$.`,
          },
        ],
        examRadar: [
          {
            trapTitle: 'Pitfall #1: Cross Product Is Not Associative (p. 175)',
            detail: String.raw`**Anton §3.5 TF(e):** $(\mathbf{u}\times\mathbf{v})\times\mathbf{w} \neq \mathbf{u}\times(\mathbf{v}\times\mathbf{w})$ in general. Counterexample: $(\mathbf{i}\times\mathbf{j})\times\mathbf{j} = \mathbf{k}\times\mathbf{j} = -\mathbf{i}$, whereas $\mathbf{i}\times(\mathbf{j}\times\mathbf{j}) = \mathbf{i}\times\mathbf{0} = \mathbf{0}$.`,
          },
          {
            trapTitle: 'Pitfall #2: Forgetting ½ on Triangle Area',
            detail: String.raw`$\|\overrightarrow{AB}\times\overrightarrow{AC}\|$ is the *parallelogram* area ($3$); dividing by $2$ gives the triangle area ($\frac{3}{2}$). Also NEVER cross point coordinates $A \times B$ directly—subtract to make edge vectors $\overrightarrow{AB}$ and $\overrightarrow{AC}$ FIRST.`,
          },
          {
            trapTitle: 'Pitfall #3: Scalar Triple Product Is a SCALAR & Needs |·| for Volume',
            detail: String.raw`**Anton §3.5 TF(c) & Ex. 17:** $\mathbf{u}\cdot(\mathbf{v}\times\mathbf{w})$ is a **scalar** (not a vector), and can be negative if left-handed—always take $|\det|$ for positive volume.`,
          },
          {
            trapTitle: 'Pitfall #4: Lagrange-Type Identities',
            detail: String.raw`Both (I) $\|\mathbf{u}\times\mathbf{v}\|^2 = 1 - (\mathbf{u}\cdot\mathbf{v})^2$ for unit vectors (Lagrange's identity) AND (II) $(\mathbf{v}-\mathbf{w})\times(\mathbf{v}+\mathbf{w}) = \mathbf{v}\times\mathbf{v} + \mathbf{v}\times\mathbf{w} - \mathbf{w}\times\mathbf{v} - \mathbf{w}\times\mathbf{w} = 2\mathbf{v}\times\mathbf{w}$ are **TRUE.**`,
          },
        ],
      },
      stage3Walkthrough1: {
        title: 'Finding a 3D Plane Through Three Points A, B, C via Cross Product',
        sourceRef: 'Anton Ch. 3 §3.5',
        difficulty: 'Foundational',
        problemStatement: String.raw`Find an equation of the plane passing through the three noncollinear points $A(2, 1, 3)$, $B(3, -1, 5)$, and $C(1, 2, -3)$, and test whether $P_1(2, 0, -1)$ and $P_2(0, 0, 0)$ lie on the plane.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Plot the Three Points A, B, C in 3D Space',
            narration: String.raw`Three noncollinear points uniquely determine one flat sheet (plane) in $\mathbb{R}^3$. To write its point-normal equation $\mathbf{n}\cdot(x-x_0, y-y_0, z-z_0) = 0$, we need a **normal vector $\mathbf{n}$** pointing straight out at $90^\circ$ to the sheet.`,
            algebra: String.raw`A = (2, 1, 3), \qquad B = (3, -1, 5), \qquad C = (1, 2, -3)`,
            visualCue: 'Plotting the three 3D points A (cyan), B (emerald), and C (amber) in space.',
          },
          {
            stepNumber: 2,
            title: 'Construct Two Edge Vectors Lying IN the Plane (AB and AC)',
            narration: String.raw`NEVER cross raw point coordinates. Subtract initial point $A$ from terminal points $B$ and $C$ to build two vectors lying flat inside the plane:`,
            algebra: String.raw`\overrightarrow{AB} = B - A = (3 - 2,\; -1 - 1,\; 5 - 3) = (1, -2, 2) \qquad \overrightarrow{AC} = C - A = (1 - 2,\; 2 - 1,\; -3 - 3) = (-1, 1, -6)`,
            visualCue: 'Drawing edge vectors AB = (1, -2, 2) [cyan] and AC = (-1, 1, -6) [emerald] starting from A',
            qa: {
              id: 'qa-25-s2',
              studentName: 'Maya',
              studentInitials: 'MY',
              avatarColor: 'amber',
              question: String.raw`Does it matter if I pick point $B$ as the anchor instead of $A$ (computing $\overrightarrow{BA} \times \overrightarrow{BC}$)?`,
              answer: String.raw`Not at all. Any two edge vectors connecting $A, B, C$ lie in the exact same plane, so their cross product points along the exact same normal line (either $+\mathbf{n}$ or $-\mathbf{n}$), producing an equivalent equation for the exact same plane.`,
            },
          },
          {
            stepNumber: 3,
            title: 'Cross AB × AC to Pop Out Normal Vector n at 90°',
            narration: String.raw`Expand the $3\times 3$ symbolic determinant carefully—watch the **minus sign on the middle ($\mathbf{j}$) component**.`,
            algebra: String.raw`\mathbf{n} = \overrightarrow{AB} \times \overrightarrow{AC} = \begin{vmatrix} \mathbf{i} & \mathbf{j} & \mathbf{k} \\ 1 & -2 & 2 \\ -1 & 1 & -6 \end{vmatrix} = \Bigl((-2)(-6) - (2)(1),\;\; -\bigl((1)(-6) - (2)(-1)\bigr),\;\; (1)(1) - (-2)(-1)\Bigr) = (10,\; 4,\; -1)`,
            visualCue: 'Animating the parallelogram & popping rose normal n = (10, 4, -1) straight out at 90°',
            qa: {
              id: 'qa-25-s3',
              studentName: 'Liam',
              studentInitials: 'LM',
              avatarColor: 'cyan',
              question: String.raw`Wait—why did the $\mathbf{j}$-component get a minus sign in front of its $2\times 2$ determinant?`,
              answer: String.raw`Because in cofactor expansion across Row 1, the checkerboard sign pattern is **$+, -, +$**. Check your arithmetic in 3 seconds: $\mathbf{n}\cdot\overrightarrow{AB} = 10(1)+4(-2)+(-1)(2) = 0$ ✓ and $\mathbf{n}\cdot\overrightarrow{AC} = 10(-1)+4(1)+(-1)(-6) = 0$ ✓. If either dot product isn't $0$, you flipped a sign.`,
            },
          },
          {
            stepNumber: 4,
            title: 'Plug Normal n and Anchor Point A Into the Point-Normal Equation',
            narration: String.raw`Every point $P(x, y, z)$ on the plane must satisfy $\mathbf{n} \cdot \overrightarrow{AP} = 0$:`,
            algebra: String.raw`10(x - 2) + 4(y - 1) - 1(z - 3) = 0 \implies 10x - 20 + 4y - 4 - z + 3 = 0 \implies 10x + 4y - z - 21 = 0`,
            visualCue: 'Rendering the translucent 3D plane 10x + 4y - z - 21 = 0 passing through A, B, and C.',
          },
          {
            stepNumber: 5,
            title: 'Verify A, B, C & Interactively Test Points P₁ and P₂ in 3D',
            narration: String.raw`Check all three original points ($B$: $30 - 4 - 5 - 21 = 0$ ✓; $C$: $10 + 8 + 3 - 21 = 0$ ✓). Now use the **Test Point toggle** directly under the 3D scene above to test $P_1(2, 0, -1)$ (lands right ON the sheet) vs. $P_2(0, 0, 0)$ (floats OFF the sheet at $-21 \neq 0$).`,
            algebra: String.raw`P_1(2, 0, -1):\; 10(2) + 4(0) - (-1) - 21 = 0 \;\checkmark \qquad P_2(0, 0, 0):\; 0 + 0 - 0 - 21 = -21 \neq 0 \;\times`,
            visualCue: 'Toggle P₁(2,0,-1) [ON plane] vs P₂(0,0,0) [OFF plane] directly below the 3D viewport',
          },
        ],
        finalSummary: String.raw`Four-step plane recipe: (1) Form $\overrightarrow{AB}, \overrightarrow{AC}$; (2) Cross $\mathbf{n} = \overrightarrow{AB}\times\overrightarrow{AC}$; (3) Dot-check $\mathbf{n}\perp\overrightarrow{AB}, \overrightarrow{AC}$; (4) Plug $A$ into $\mathbf{n}\cdot\overrightarrow{AP} = 0$ and verify $B$ and $C$.`,
      },
      stage4Walkthrough2: {
        title: 'Triangle Area (Anton Ex. 4), Parallelepiped Volume (Ex. 5) & Plane from Point + Line',
        sourceRef: 'Anton §3.5 Ex. 4–5',
        difficulty: 'Advanced',
        problemStatement: String.raw`**Part A (Anton §3.5 Ex. 4):** Find the area of the triangle with vertices $P_1(2, 2, 0)$, $P_2(-1, 0, 2)$, and $P_3(0, 4, 3)$.
**Part B (Anton §3.5 Ex. 5):** Compute the volume of the parallelepiped formed by $\mathbf{u} = (3, -2, -5)$, $\mathbf{v} = (1, 4, -4)$, and $\mathbf{w} = (0, 3, 2)$. Are they coplanar?
**Part C:** A plane contains point $Q(3, 0, 2)$ and line $\mathbf{x}(t) = (-1, 2, 0) + t(0, 1, -2)$. Written as $x + by + cz = d$, find $d$.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Part A: Form Triangle Edge Vectors & Cross Product',
            narration: String.raw`Anchor at $P_1(2, 2, 0)$ to build $\overrightarrow{P_1 P_2} = (-3, -2, 2)$ and $\overrightarrow{P_1 P_3} = (-2, 2, 3)$, then cross them:`,
            algebra: String.raw`\overrightarrow{P_1 P_2} \times \overrightarrow{P_1 P_3} = \begin{vmatrix} \mathbf{i} & \mathbf{j} & \mathbf{k} \\ -3 & -2 & 2 \\ -2 & 2 & 3 \end{vmatrix} = (-6 - 4,\; -(-9 + 4),\; -6 - 4) = (-10,\; 5,\; -10)`,
          },
          {
            stepNumber: 2,
            title: 'Part A: Take Half the Norm for Triangle Area',
            narration: String.raw`Compute the norm of $(-10, 5, -10)$ and **multiply by $\frac{1}{2}$** (half of the parallelogram):`,
            algebra: String.raw`\left\|\overrightarrow{P_1 P_2}\times\overrightarrow{P_1 P_3}\right\| = \sqrt{(-10)^2 + 5^2 + (-10)^2} = \sqrt{225} = 15 \implies \text{Area}(\triangle) = \frac{15}{2}`,
            qa: {
              id: 'qa-25-m2',
              studentName: 'Ethan',
              studentInitials: 'ET',
              avatarColor: 'amber',
              question: String.raw`Wait: can I factor out $5$ from $(-10, 5, -10) = 5(-2, 1, -2)$ before taking the square root?`,
              answer: String.raw`YES—awesome mental-math trick. $\|5(-2, 1, -2)\| = 5\sqrt{4 + 1 + 4} = 5(3) = 15$ without ever squaring $10$.`,
            },
          },
          {
            stepNumber: 3,
            title: 'Part B: Evaluate the Scalar Triple Product Determinant',
            narration: String.raw`Place $\mathbf{u}, \mathbf{v}, \mathbf{w}$ as the rows of a $3\times 3$ determinant (watch $w_1 = 0$). Expand along Row 1 (or Column 1):`,
            algebra: String.raw`\mathbf{u}\cdot(\mathbf{v}\times\mathbf{w}) = \begin{vmatrix} 3 & -2 & -5 \\ 1 & 4 & -4 \\ 0 & 3 & 2 \end{vmatrix} = 3(8 + 12) - (-2)(2 - 0) + (-5)(3 - 0) = 60 + 4 - 15 = 49`,
            qa: {
              id: 'qa-25-m3',
              studentName: 'Priya',
              studentInitials: 'PR',
              avatarColor: 'emerald',
              question: String.raw`Since the determinant is $49 \neq 0$, what two things does that tell us?`,
              answer: String.raw`(1) The parallelepiped has volume $|49| = 49$ cubic units, and (2) by Theorem 3.5.5, the three vectors are **NOT coplanar** (they do not lie in a single flat plane).`,
            },
          },
          {
            stepNumber: 4,
            title: 'Part C: Build Two In-Plane Vectors from Point + Line & Normalize x-Coeff to 1',
            narration: String.raw`The line $\mathbf{x}(t) = (-1, 2, 0) + t(0, 1, -2)$ hands us BOTH a point $P(-1, 2, 0)$ in the plane AND an in-plane direction $\mathbf{d} = (0, 1, -2)$. Connect $P$ to $Q(3, 0, 2)$ for our second in-plane vector $\overrightarrow{PQ} = (4, -2, 2)$, cross them, then **divide by $2$ so the coefficient of $x$ is $+1$**.`,
            algebra: String.raw`\mathbf{n} = \overrightarrow{PQ}\times\mathbf{d} = (4,-2,2)\times(0,1,-2) = (2, 8, 4) = 2(1, 4, 2) \implies x + 4y + 2z = 1(3) + 4(0) + 2(2) = 7 \implies d = 7`,
          },
        ],
        finalSummary: String.raw`Notice how the problem asked for $x + by + cz = d$ with leading coefficient $1$: if you do not divide $(2, 8, 4)$ by $2$, you get $14$ instead of $d = 7$. Always normalize the leading coefficient when requested.`,
      },
      stage5Lab: {
        intro: String.raw`Explore all **4 interactive 3D modes** in our flagship Three.js Cross Product Lab below: Area & Right-Hand Rule, Torque Wrench, Parallelepiped Volume, and Plane/Triangle from 3 Points.`,
        challenges: [
          {
            id: 'ch-25-1',
            title: 'Collapse Area to 0 & Flip Right-Hand Rule',
            instruction: String.raw`In Mode 1 (**Area & Right-Hand Rule**), slide $\theta$ to $90^\circ$, then to $0^\circ$ and $180^\circ$. Next click **Order: u × v (Click to Flip)**.`,
            revealInsight: String.raw`Area peaks at $90^\circ$ ($\sin 90^\circ = 1$) and vanishes flat to $0$ when parallel ($\theta = 0^\circ, 180^\circ$). Flipping order shoots $\mathbf{v}\times\mathbf{u} = -(\mathbf{u}\times\mathbf{v})$ straight down $-z$.`,
          },
          {
            id: 'ch-25-2',
            title: 'Loosen vs. Tighten the Bolt (Torque Physics)',
            instruction: String.raw`Switch to Mode 2 (**Torque**) and slide the Force angle $\theta$ from $+90^\circ \to 0^\circ \to -90^\circ$.`,
            revealInsight: String.raw`At $0^\circ$, pulling straight out along the wrench produces ZERO torque (bolt freezes). At $+90^\circ$, $\boldsymbol{\tau}$ points UP (+z, loosening CCW); at $-90^\circ$, $\boldsymbol{\tau}$ points DOWN (-z, tightening CW).`,
          },
          {
            id: 'ch-25-3',
            title: 'Shear Without Changing Volume — Then Flatten to Coplanar',
            instruction: String.raw`In Mode 3 (**Scalar Triple Product**), drag **Horizontal Shear of u** first, then click **Flatten u into Base Plane**.`,
            revealInsight: String.raw`Horizontal shear tilts the box yet NEVER changes volume (Cavalieri's principle—altitude perpendicular to $\mathbf{v}\times\mathbf{w}$ is unchanged). Flattening $z \to 0$ collapses volume to $0$ (coplanar).`,
          },
        ],
      },
      quickRecall: [
        {
          id: 'qr-25-1',
          sourceRef: 'Anton §3.5',
          prompt: String.raw`What is the area of the triangle formed by the points $A(1, 1, 2)$, $B(2, 1, 3)$, and $C(1, 3, 3)$?`,
          options: [
            { label: 'A', text: String.raw`$2\sqrt{3}\text{ units}^2$` },
            { label: 'B', text: String.raw`$\dfrac{5}{2}\text{ units}^2$` },
            { label: 'C', text: String.raw`$5\text{ units}^2$` },
            { label: 'D', text: String.raw`$\dfrac{3}{2}\text{ units}^2$` },
            { label: 'E', text: String.raw`$1\text{ unit}^2$` },
          ],
          correct: 'D',
          tag: 'Triangle Area in ℝ³',
          hint: String.raw`Compute $\overrightarrow{AB} = (1, 0, 1)$, $\overrightarrow{AC} = (0, 2, 1)$, cross them, and take $\frac{1}{2}\|\overrightarrow{AB}\times\overrightarrow{AC}\|$.`,
          solution: String.raw`$\overrightarrow{AB}\times\overrightarrow{AC} = (1,0,1)\times(0,2,1) = (-2, -1, 2)$, with norm $\sqrt{4+1+4} = 3$. Dividing by $2$ gives $\text{Area}(\triangle ABC) = \frac{3}{2}$.`,
        },
        {
          id: 'qr-25-2',
          sourceRef: 'Anton §3.5',
          prompt: String.raw`Which of the following statements are ALWAYS true for vectors in $\mathbb{R}^3$?
**(I)** If $\mathbf{u}$ and $\mathbf{v}$ are unit vectors, then $\|\mathbf{u}\times\mathbf{v}\|^2 = 1 - (\mathbf{u}\cdot\mathbf{v})^2$.
**(II)** $(\mathbf{v} - \mathbf{w})\times(\mathbf{v} + \mathbf{w}) = 2\mathbf{v}\times\mathbf{w}$.`,
          options: [
            { label: 'A', text: String.raw`(I) only` },
            { label: 'B', text: String.raw`(II) only` },
            { label: 'C', text: String.raw`Both (I) and (II)` },
            { label: 'D', text: String.raw`Neither (I) nor (II)` },
            { label: 'E', text: String.raw`(I) holds only if $\mathbf{u}\perp\mathbf{v}$` },
          ],
          correct: 'C',
          tag: 'Cross Product Identities',
          hint: String.raw`Plug $\|\mathbf{u}\|=\|\mathbf{v}\|=1$ into Lagrange's identity (I), and distribute (II) using $\mathbf{v}\times\mathbf{v} = \mathbf{0}$ and $-\mathbf{w}\times\mathbf{v} = +\mathbf{v}\times\mathbf{w}$.`,
          solution: String.raw`(I) is **TRUE** by Lagrange's identity (Theorem 3.5.1c) with $\|\mathbf{u}\|=\|\mathbf{v}\|=1$. (II) is **TRUE**: $(\mathbf{v}-\mathbf{w})\times(\mathbf{v}+\mathbf{w}) = \mathbf{v}\times\mathbf{v} + \mathbf{v}\times\mathbf{w} - \mathbf{w}\times\mathbf{v} - \mathbf{w}\times\mathbf{w} = \mathbf{0} + \mathbf{v}\times\mathbf{w} + \mathbf{v}\times\mathbf{w} - \mathbf{0} = 2\mathbf{v}\times\mathbf{w}$.`,
        },
        {
          id: 'qr-25-3',
          sourceRef: 'Anton §3.5',
          prompt: String.raw`A plane contains the point $(3, 0, 2)$ and the line $\mathbf{x}(t) = (-1, 2, 0) + t(0, 1, -2)$. Expressed in the form $x + by + cz = d$, what is $d$?`,
          options: [
            { label: 'A', text: String.raw`$3$` },
            { label: 'B', text: String.raw`$5/3$` },
            { label: 'C', text: String.raw`$7/2$` },
            { label: 'D', text: String.raw`$-1/2$` },
            { label: 'E', text: String.raw`$7$` },
          ],
          correct: 'E',
          tag: 'Plane From Point & Line',
          hint: String.raw`Cross $(3,0,2) - (-1,2,0) = (4,-2,2)$ with $(0,1,-2)$, scale the normal so the $x$-coefficient is $1$, then plug in $(3,0,2)$.`,
          solution: String.raw`$(4,-2,2)\times(0,1,-2) = (2, 8, 4) = 2(1, 4, 2)$, giving plane $x + 4y + 2z = d$. Plugging $(3, 0, 2)$ yields $d = 3 + 0 + 4 = 7$.`,
        },
        {
          id: 'qr-25-4',
          sourceRef: 'Anton §3.5 Ex. 17',
          prompt: String.raw`Find the volume of the parallelepiped with adjacent edges $\mathbf{u} = (2, -6, 2)$, $\mathbf{v} = (0, 4, -2)$, and $\mathbf{w} = (2, 2, -4)$.`,
          options: [
            { label: 'A', text: String.raw`$-16$` },
            { label: 'B', text: String.raw`$16$` },
            { label: 'C', text: String.raw`$8$` },
            { label: 'D', text: String.raw`$32$` },
            { label: 'E', text: String.raw`$0$ (coplanar)` },
          ],
          correct: 'B',
          hint: String.raw`Compute $|\det[\mathbf{u};\; \mathbf{v};\; \mathbf{w}]|$—remember volume is always nonnegative.`,
          solution: String.raw`$\det\begin{bmatrix} 2 & -6 & 2 \\ 0 & 4 & -2 \\ 2 & 2 & -4 \end{bmatrix} = 2(-16 - (-4)) + 6(0 - (-4)) + 2(0 - 8) = -24 + 24 - 16 = -16$. Taking absolute value gives Volume $= |-16| = 16$.`,
        },
      ],
    },
  ],
  summary: {
    unitId: 'unit-3',
    title: 'Unit 3 Summary: Euclidean n-Space, Projections, Lines, Planes & Cross Product',
    subtitle: 'Connect Anton §3.1–§3.5: dot products, orthogonal projections, 3D distances, cross products, and volumes.',
    cheatSheet: [
      {
        heading: 'Norms, Angles & Dot Product (§3.1–3.2)',
        formula: String.raw`\mathbf{u}\cdot\mathbf{v} = \|\mathbf{u}\|\|\mathbf{v}\|\cos\theta, \qquad |\mathbf{u}\cdot\mathbf{v}| \le \|\mathbf{u}\|\|\mathbf{v}\|`,
        points: [
          String.raw`$\mathbf{u}\cdot\mathbf{v} > 0$ acute, $= 0$ orthogonal, $< 0$ obtuse; $\|k\mathbf{v}\| = |k|\|\mathbf{v}\|$.`,
          String.raw`Expand $\|a\mathbf{u}+b\mathbf{v}\|^2$ via dot-product FOIL before taking $\sqrt{\cdot}$.`,
          String.raw`No cancellation law for dot product; Triangle inequality: $\|\mathbf{u}+\mathbf{v}\| \le \|\mathbf{u}\| + \|\mathbf{v}\|$.`,
        ],
      },
      {
        heading: 'Projections, Lines & Planes (§3.3–3.4)',
        formula: String.raw`\operatorname{proj}_{\mathbf{a}}\mathbf{u} = \frac{\mathbf{u}\cdot\mathbf{a}}{\|\mathbf{a}\|^2}\mathbf{a}, \qquad D_{\text{plane}} = \frac{|ax_0+by_0+cz_0+d|}{\sqrt{a^2+b^2+c^2}}`,
        points: [
          String.raw`Denominator in $\operatorname{proj}_{\mathbf{a}}\mathbf{u}$ is ALWAYS $\|\mathbf{a}\|^2$, never $\|\mathbf{a}\|$.`,
          String.raw`$3x - y = 2$ in $\mathbb{R}^3$ is a PLANE (free $z$), not a line.`,
          String.raw`Point-to-3D-line distance: $\|\overrightarrow{QP} - \operatorname{proj}_{\mathbf{d}}(\overrightarrow{QP})\|$ (or $\|\overrightarrow{QP}\times\mathbf{d}\|/\|\mathbf{d}\|$).`,
        ],
      },
      {
        heading: 'Cross Product & Triple Product (§3.5)',
        formula: String.raw`\|\mathbf{u}\times\mathbf{v}\| = \|\mathbf{u}\|\|\mathbf{v}\|\sin\theta, \qquad \text{Vol} = |\mathbf{u}\cdot(\mathbf{v}\times\mathbf{w})|`,
        points: [
          String.raw`Right-Hand Rule normal; $\mathbf{v}\times\mathbf{u} = -(\mathbf{u}\times\mathbf{v})$; NOT associative.`,
          String.raw`Triangle area $= \frac{1}{2}\|\overrightarrow{AB}\times\overrightarrow{AC}\|$; plane normal $\mathbf{n} = \overrightarrow{AB}\times\overrightarrow{AC}$.`,
          String.raw`Coplanar $\iff \mathbf{u}\cdot(\mathbf{v}\times\mathbf{w}) = 0$; always take $|\det|$ for volume.`,
        ],
      },
    ],
    mcqs: [
      {
        id: 'u3-sum-1',
        sourceRef: 'Anton §3.2 Thm 3.2.6',
        prompt: String.raw`If $\|\mathbf{u}\| = 3$, $\|\mathbf{v}\| = 4$, and $\|\mathbf{u} + \mathbf{v}\| = 5$, what is $\|\mathbf{u} - \mathbf{v}\|$?`,
        options: [
          { label: 'A', text: String.raw`$1$` },
          { label: 'B', text: String.raw`$5$` },
          { label: 'C', text: String.raw`$\sqrt{7}$` },
          { label: 'D', text: String.raw`$\sqrt{41}$` },
          { label: 'E', text: String.raw`$7$` },
        ],
        correct: 'B',
        hint: String.raw`Use the Parallelogram Equation $\|\mathbf{u}+\mathbf{v}\|^2 + \|\mathbf{u}-\mathbf{v}\|^2 = 2(\|\mathbf{u}\|^2 + \|\mathbf{v}\|^2)$.`,
        solution: String.raw`By Theorem 3.2.6, $25 + \|\mathbf{u}-\mathbf{v}\|^2 = 2(9 + 16) = 50 \implies \|\mathbf{u}-\mathbf{v}\|^2 = 25 \implies \|\mathbf{u}-\mathbf{v}\| = 5$.`,
      },
      {
        id: 'u3-sum-2',
        sourceRef: 'Anton §3.3 Ex. 27',
        prompt: String.raw`Find the distance between the parallel planes $2x - y - z = 5$ and $-4x + 2y + 2z = 12$.`,
        options: [
          { label: 'A', text: String.raw`$\dfrac{7}{\sqrt{6}}$` },
          { label: 'B', text: String.raw`$\dfrac{11}{\sqrt{6}}$` },
          { label: 'C', text: String.raw`$\dfrac{1}{\sqrt{6}}$` },
          { label: 'D', text: String.raw`$\dfrac{17}{\sqrt{24}}$` },
          { label: 'E', text: String.raw`$\dfrac{11}{6}$` },
        ],
        correct: 'B',
        hint: String.raw`Pick $P_0(0, 0, -5)$ on the first plane and measure its distance to $-4x + 2y + 2z - 12 = 0$ (watch the opposite sign).`,
        solution: String.raw`Point $P_0(0, 0, -5)$ satisfies $2(0) - 0 - (-5) = 5$. Its distance to $-4x + 2y + 2z - 12 = 0$ is $D = \frac{|0 + 0 + 2(-5) - 12|}{\sqrt{16 + 4 + 4}} = \frac{22}{\sqrt{24}} = \frac{22}{2\sqrt{6}} = \frac{11}{\sqrt{6}}$.`,
      },
      {
        id: 'u3-sum-3',
        sourceRef: 'Anton §3.5 Ex. 25',
        prompt: String.raw`Suppose $\mathbf{u}\cdot(\mathbf{v}\times\mathbf{w}) = 3$. What are $\mathbf{u}\cdot(\mathbf{w}\times\mathbf{v})$ and $\mathbf{w}\cdot(\mathbf{u}\times\mathbf{v})$?`,
        options: [
          { label: 'A', text: String.raw`$-3$ and $3$` },
          { label: 'B', text: String.raw`$3$ and $-3$` },
          { label: 'C', text: String.raw`$-3$ and $-3$` },
          { label: 'D', text: String.raw`$3$ and $3$` },
          { label: 'E', text: String.raw`$0$ and $3$` },
        ],
        correct: 'A',
        hint: String.raw`Swapping two vectors flips sign; cyclic shift $(\mathbf{u}, \mathbf{v}, \mathbf{w}) \to (\mathbf{w}, \mathbf{u}, \mathbf{v})$ preserves sign.`,
        solution: String.raw`Since $\mathbf{w}\times\mathbf{v} = -(\mathbf{v}\times\mathbf{w})$, $\mathbf{u}\cdot(\mathbf{w}\times\mathbf{v}) = -3$. Cyclic permutation preserves the determinant: $\mathbf{w}\cdot(\mathbf{u}\times\mathbf{v}) = +3$.`,
      },
      {
        id: 'u3-sum-4',
        sourceRef: 'Anton §3.5 Ex. 20',
        prompt: String.raw`Are the vectors $\mathbf{u} = (5, -2, 1)$, $\mathbf{v} = (4, -1, 1)$, and $\mathbf{w} = (1, -1, 0)$ coplanar?`,
        options: [
          { label: 'A', text: String.raw`Yes, because $\mathbf{u}\cdot(\mathbf{v}\times\mathbf{w}) = 0$` },
          { label: 'B', text: String.raw`No, because $\mathbf{u}\cdot(\mathbf{v}\times\mathbf{w}) = 16$` },
          { label: 'C', text: String.raw`No, because $\mathbf{u}\cdot\mathbf{v} \neq 0$` },
          { label: 'D', text: String.raw`Yes, because $\|\mathbf{u}\| = \|\mathbf{v}\| + \|\mathbf{w}\|$` },
          { label: 'E', text: String.raw`Cannot be determined without a 4th point` },
        ],
        correct: 'A',
        hint: String.raw`Spot that $\mathbf{u} - \mathbf{v} = (1, -1, 0) = \mathbf{w}$ (or compute $\det[\mathbf{u}; \mathbf{v}; \mathbf{w}]$).`,
        solution: String.raw`Notice $\mathbf{u} - \mathbf{v} = (5-4, -2-(-1), 1-1) = (1, -1, 0) = \mathbf{w}$, so row 1 minus row 2 equals row 3 $\implies \det = 0$. By Theorem 3.5.5, the vectors are coplanar.`,
      },
      {
        id: 'u3-sum-5',
        sourceRef: 'Anton §3.5 Thm 3.5.1(c)',
        prompt: String.raw`If $\|\mathbf{u}\| = 5$, $\|\mathbf{v}\| = 2$, and $\mathbf{u}\cdot\mathbf{v} = 6$, what is $\|\mathbf{u} \times \mathbf{v}\|$?`,
        options: [
          { label: 'A', text: String.raw`$8$` },
          { label: 'B', text: String.raw`$6$` },
          { label: 'C', text: String.raw`$10$` },
          { label: 'D', text: String.raw`$4$` },
          { label: 'E', text: String.raw`Cannot be found without $\theta$` },
        ],
        correct: 'A',
        hint: String.raw`Apply Lagrange's identity $\|\mathbf{u}\times\mathbf{v}\|^2 = \|\mathbf{u}\|^2\|\mathbf{v}\|^2 - (\mathbf{u}\cdot\mathbf{v})^2$.`,
        solution: String.raw`$\|\mathbf{u}\times\mathbf{v}\|^2 = (5\cdot 2)^2 - 6^2 = 100 - 36 = 64 \implies \|\mathbf{u}\times\mathbf{v}\| = 8$.`,
      },
      {
        id: 'u3-sum-6',
        sourceRef: 'Anton §3.5 TF(e)–(f)',
        prompt: String.raw`Which of the following vector expressions is **NOT** guaranteed to equal $\mathbf{0}$ for arbitrary $\mathbf{u}, \mathbf{v}, \mathbf{w} \in \mathbb{R}^3$?`,
        options: [
          { label: 'A', text: String.raw`$\mathbf{u} \cdot (\mathbf{u} \times \mathbf{v})$` },
          { label: 'B', text: String.raw`$\mathbf{u} \times \mathbf{u}$` },
          { label: 'C', text: String.raw`$\mathbf{u} \times (\mathbf{v} \times \mathbf{w}) - (\mathbf{u} \times \mathbf{v}) \times \mathbf{w}$` },
          { label: 'D', text: String.raw`$\mathbf{u}\times\mathbf{v} + \mathbf{v}\times\mathbf{u}$` },
          { label: 'E', text: String.raw`$(\mathbf{u} - \mathbf{v}) \times (\mathbf{u} - \mathbf{v})$` },
        ],
        correct: 'C',
        hint: String.raw`Cross product is NOT associative.`,
        solution: String.raw`A is $0$ ($\mathbf{u}\times\mathbf{v}\perp\mathbf{u}$), B and E are $\mathbf{0}$, D is $\mathbf{0}$ by anticommutativity. C is generally nonzero because the cross product fails associativity.`,
      },
    ],
  },
};
