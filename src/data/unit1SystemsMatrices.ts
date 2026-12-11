import { UnitData } from '../types/curriculum';

export const UNIT_1_MATRICES: UnitData = {
  id: 'unit-1-matrices',
  unitCategory: 'core',
  unitCode: 'Unit 1',
  number: 1,
  title: 'Linear Systems & Matrices',
  shortTitle: 'Linear Systems & Matrices',
  overviewDescription:
    'Linear equations, augmented matrices, row reduction, matrix arithmetic, inverses, and special matrix structures.',
  sections: '1.1–1.6',
  accent: 'amber',
  lectures: [
    // =========================================================================
    // 1.1 LINEAR EQUATIONS, SYSTEMS & MATRICES (§1.1)
    // =========================================================================
    {
      id: 'lec-1-1',
      unitId: 'unit-1-matrices',
      numberLabel: '1.1',
      sectionRef: '1.1',
      antonSectionRef: 'Anton 11th ed. §1.1',
      referencePdf: 'ch1-systems-matrices.pdf (Anton §1.1, pp. 2–10)',
      title: 'Linear Equations, Systems & Matrices',
      bigIdea:
        'A linear equation contains only first-power unknowns; encoding a system inside an augmented matrix lets you study its 0, 1, or ∞ solution geometry systematically.',
      flowType: 'rules-first',
      visualizerId: 'linear-systems',
      quickFormulas: [
        {
          label: 'General Linear Equation in n Unknowns',
          math: String.raw`a_1 x_1 + a_2 x_2 + \cdots + a_n x_n = b \qquad (\text{not all } a_i = 0)`,
          rule: 'No products of unknowns (x₁x₂), powers other than 1 (x²), or transcendental functions (sin x, eˣ) may appear.',
        },
        {
          label: 'Matrix Size & Entry Notation',
          math: String.raw`A = [a_{ij}]_{m\times n} \quad (m \text{ rows},\; n \text{ columns}),\qquad \text{Main diagonal (square } m=n\text{): } a_{11}, a_{22}, \dots, a_{nn}`,
          rule: 'Row index i always comes first, column index j second: entry a₂₃ sits in Row 2, Column 3.',
        },
        {
          label: 'Coefficient vs. Augmented Matrix',
          math: String.raw`A\mathbf{x} = \mathbf{b} \quad\longleftrightarrow\quad [A \mid \mathbf{b}] = \begin{bmatrix} a_{11} & \cdots & a_{1n} & \big| & b_1 \\ \vdots & \ddots & \vdots & \big| & \vdots \\ a_{m1} & \cdots & a_{mn} & \big| & b_m \end{bmatrix}`,
          rule: 'Include a 0 placeholder whenever an unknown does not appear explicitly in an equation.',
        },
        {
          label: 'Solution Trichotomy Principle',
          math: String.raw`\text{Every linear system has } \mathbf{0},\; \mathbf{1},\text{ or }\mathbf{\infty} \text{ solutions.}`,
          rule: 'A consistent system has at least one solution; an inconsistent system has zero solutions.',
        },
      ],
      aiStarterPrompts: [
        String.raw`Why does a linear system never have exactly 2 or 5 solutions?`,
        String.raw`How do I recognize nonlinear terms like $x_1 x_2 = 4$ or $\sqrt{x_1} + x_2 = 1$ at a glance?`,
        String.raw`What is the difference between a coefficient matrix $A$ and an augmented matrix $[A \mid \mathbf{b}]$?`,
      ],
      stage1Hook: {
        question:
          'What makes an equation linear rather than curved, and how do we translate a system of equations into a rectangular table of numbers?',
        narrative: String.raw`A single linear equation in two variables traces a straight line in $\mathbb{R}^2$, and a single linear equation in three variables defines a flat plane in $\mathbb{R}^3$. Because lines and planes do not bend, any collection of them can intersect in only three possible ways: they miss one another completely (zero solutions), cross at one single point (one unique solution), or share an entire line or plane in common (infinitely many solutions).

Keeping track of variable names $x_1, x_2, \dots, x_n$ and plus signs across four or five equations creates unnecessary clutter. A **matrix** removes that repetition by placing each coefficient $a_{ij}$ in row $i$ and column $j$ of a rectangular array.

The accompanying diagram pairs two lines in $\mathbb{R}^2$ with their linear equations and augmented matrix $[A \mid \mathbf{b}]$, illustrating how algebraic coefficients, matrix layout, and geometric intersections correspond.`,
        visualCaption:
          'Switch between 2D Lines and 3D Planes to see linear systems produce a unique intersection point, infinitely many solutions along a line, or no common solution.',
        takeaway:
          'Linear equations represent flat lines or hyperplanes, so every linear system has 0, 1, or infinitely many solutions and packs cleanly into an augmented matrix.',
      },
      stage2Theory: {
        sourcePdf: 'Anton Ch. 1 (§1.1, pp. 2–10)',
        items: [
          {
            badge: 'Definition: Linear Equation & Solution Set (§1.1)',
            title: 'Linear Equations, Solutions & Consistency',
            formalStatement: String.raw`A **linear equation** in unknowns $x_1, x_2, \dots, x_n$ is an equation expressible in the form
$$a_1 x_1 + a_2 x_2 + \cdots + a_n x_n = b,$$
where $a_1, \dots, a_n$ and $b$ are real constants and not all $a_i$ equal zero. When $b = 0$, the equation is called **homogeneous**. A **solution** of a system of $m$ linear equations is an ordered $n$-tuple $(s_1, \dots, s_n)$ satisfying every equation simultaneously.`,
            math: String.raw`\text{Consistent } (\ge 1 \text{ solution}) \quad\text{vs.}\quad \text{Inconsistent } (0 \text{ solutions})`,
            visualTranslation: String.raw`Geometrically, a solution $(s_1, \dots, s_n)$ is a point lying on every line or hyperplane in the system at once. Infinitely many solutions are described by assigning free **parameters** ($r, s, t$) in parametric equations.`,
          },
          {
            badge: 'Matrix Notation & Size (§1.1, §1.3)',
            title: 'Matrices, Dimensions m × n, Entries & Augmented Form',
            formalStatement: String.raw`A **matrix** is a rectangular array of numbers called **entries**. A matrix with $m$ horizontal **rows** and $n$ vertical **columns** has **size $m \times n$**. The entry in row $i$ and column $j$ is written $a_{ij}$ (or $(A)_{ij}$). When $m = n$, $A$ is a **square matrix of order $n$**, and $a_{11}, a_{22}, \dots, a_{nn}$ form its **main diagonal**.

Given a linear system, the **$m \times n$ coefficient matrix** $A$ holds the variable coefficients, while the **$m \times (n+1)$ augmented matrix** $[A \mid \mathbf{b}]$ appends the right-hand constants as a final column.`,
            math: String.raw`\begin{cases} x_1 + 3x_3 = 5 \\ -2x_1 + x_2 - x_3 = 0 \end{cases} \quad\longleftrightarrow\quad [A \mid \mathbf{b}] = \begin{bmatrix} 1 & 0 & 3 & \big| & 5 \\ -2 & 1 & -1 & \big| & 0 \end{bmatrix}`,
            visualTranslation: String.raw`Think of rows as equations and columns as unknowns. Missing variables must receive a $0$ so every column stays aligned to its variable.`,
          },
        ],
        examRadar: [
          {
            trapTitle: 'Pitfall #1: Hidden Nonlinear Terms',
            detail: String.raw`Equations such as $x + 3y^2 = 4$, $3x + 2y - xy = 5$, $\sin x + y = 0$, and $\sqrt{x_1} + 2x_2 = 1$ are all **nonlinear** because of squares, variable products $xy$, trigonometric functions, or roots.`,
          },
          {
            trapTitle: 'Pitfall #2: Omitting Zero Placeholders in Augmented Matrices',
            detail: String.raw`In $x - 2z = 4$, the coefficient of $y$ is $0$. Writing $[1 \;\; -2 \mid 4]$ shifts $z$ into the $y$ column; you must write $[1 \;\; 0 \;\; -2 \mid 4]$.`,
          },
          {
            trapTitle: 'Pitfall #3: Scaling All Equations Preserves Solutions',
            detail: String.raw`Multiplying every equation in a consistent system by a nonzero constant $c$ leaves the exact same solution set (lines and planes do not move); it does not multiply the solution coordinates by $c$.`,
          },
        ],
      },
      stage3Walkthrough1: {
        title: 'Classifying Equations & Building an Augmented Matrix',
        sourceRef: 'Anton §1.1 Examples 1 & 6 Style (pp. 2–8)',
        difficulty: 'Foundational',
        problemStatement: String.raw`**Part A:** Determine which equations are linear in $x, y, z$:
(i) $\frac{1}{2}x - y + \sqrt{2}\,z = -1$, (ii) $xy + 2z = 3$, (iii) $e^2 x - y = 0$.
**Part B:** Write the coefficient matrix $A$ and augmented matrix $[A \mid \mathbf{b}]$ for the $3 \times 3$ system:
$$\begin{cases} x + 2z = 9 \\ 2x + 4y - 3z = 1 \\ -y + 5z = 0 \end{cases}$$`,
        steps: [
          {
            stepNumber: 1,
            title: 'Check Constants vs. Variables in Part A',
            narration: String.raw`Inspect how each unknown $x, y, z$ enters every term. Constants like $\frac{1}{2}$, $\sqrt{2}$, and $e^2$ are ordinary real numbers.`,
            algebra: String.raw`\text{(i) Linear},\qquad \text{(ii) Nonlinear }(xy\text{ product}),\qquad \text{(iii) Linear }(e^2\text{ is constant})`,
            visualCue: 'Only powers or products involving the unknowns themselves break linearity.',
          },
          {
            stepNumber: 2,
            title: 'Identify Size m × n and Insert Zero Placeholders',
            narration: String.raw`The system in Part B has $m = 3$ equations and $n = 3$ unknowns $(x, y, z)$. Rewrite each row with explicit zeros where $y$ or $x$ is absent:`,
            algebra: String.raw`\begin{cases} 1x + 0y + 2z = 9 \\ 2x + 4y - 3z = 1 \\ 0x - 1y + 5z = 0 \end{cases}`,
            visualCue: 'All three columns are now aligned to x, y, and z.',
          },
          {
            stepNumber: 3,
            title: 'Write Coefficient Matrix A and Augmented Matrix [A | b]',
            narration: String.raw`Extract the $3 \times 3$ variable grid for $A$, then append the right-hand column $\mathbf{b} = [9, 1, 0]^T$ to form the $3 \times 4$ augmented matrix:`,
            algebra: String.raw`A = \begin{bmatrix} 1 & 0 & 2 \\ 2 & 4 & -3 \\ 0 & -1 & 5 \end{bmatrix},\qquad [A \mid \mathbf{b}] = \begin{bmatrix} 1 & 0 & 2 & \big| & 9 \\ 2 & 4 & -3 & \big| & 1 \\ 0 & -1 & 5 & \big| & 0 \end{bmatrix}`,
            visualCue: 'Entry a₂₃ = -3 sits in Row 2, Column 3; A has main diagonal (1, 4, 5).',
            qa: {
              id: 'qa-1-1-s3',
              studentName: 'Elena',
              studentInitials: 'EL',
              avatarColor: 'amber',
              question: String.raw`Does reordering the equations change the matrix $A$ or the solution set?`,
              answer: String.raw`Swapping two equations swaps two rows of $[A \mid \mathbf{b}]$, which produces a different matrix row order but keeps the exact same intersection point (solution set).`,
            },
          },
        ],
        finalSummary: String.raw`Linearity depends strictly on how unknowns appear, and translating a system into $[A \mid \mathbf{b}]$ preserves every equation cleanly by filling missing variables with $0$.`,
      },
      stage4Walkthrough2: {
        title: 'Geometric Trichotomy & Parametric General Solutions',
        sourceRef: 'Anton §1.1 Examples 2–5 (pp. 5–6)',
        difficulty: 'Advanced',
        problemStatement: String.raw`Describe the geometry and parametric solution set of:
**(a)** $x - y = 1,\; 2x + y = 6$
**(b)** $x + y = 4,\; 3x + 3y = 6$
**(c)** $4x - 2y = 1,\; -2x + y = -\frac{1}{2}$`,
        steps: [
          {
            stepNumber: 1,
            title: 'Solve System (a) for a Unique Intersection',
            narration: String.raw`Add the two equations in (a) to eliminate $y$: $3x = 7$, so $x = \frac{7}{3}$ and $y = \frac{7}{3} - 1 = \frac{4}{3}$.`,
            algebra: String.raw`(x, y) = \left(\frac{7}{3},\; \frac{4}{3}\right) \quad (\text{two non-parallel lines meeting at 1 point})`,
            visualCue: 'Slopes differ, guaranteeing one unique intersection.',
          },
          {
            stepNumber: 2,
            title: 'Detect Parallel Lines in System (b)',
            narration: String.raw`Multiply the first equation by $3$ to get $3x + 3y = 12$ and compare against $3x + 3y = 6$: subtracting gives $0 = -6$.`,
            algebra: String.raw`0 = -6 \implies \text{Inconsistent (parallel lines, 0 solutions)}`,
            visualCue: 'Equal left-hand side coefficients with mismatched constants produce parallel lines.',
          },
          {
            stepNumber: 3,
            title: 'Parameterize Coincident Lines in System (c)',
            narration: String.raw`Multiplying $-2x + y = -\frac{1}{2}$ by $-2$ gives $4x - 2y = 1$, the exact same line. Assign a free parameter $y = t \in \mathbb{R}$ and solve for $x$:`,
            algebra: String.raw`4x - 2t = 1 \implies x = \frac{1}{4} + \frac{1}{2}t,\;\; y = t \quad (t \in \mathbb{R},\; \infty \text{ solutions})`,
            visualCue: 'Both equations describe the same line, leaving one degree of freedom t.',
            qa: {
              id: 'qa-1-1-m3',
              studentName: 'Noah',
              studentInitials: 'NH',
              avatarColor: 'amber',
              question: String.raw`Could I assign $x = s$ as the parameter instead of $y = t$?`,
              answer: String.raw`Yes. Choosing $x = s$ gives $y = 2s - \frac{1}{2}$. Both parametric descriptions trace the exact same line of points in $\mathbb{R}^2$.`,
            },
          },
        ],
        finalSummary: String.raw`Every $2 \times 2$ linear system resolves to two crossing lines (unique solution), parallel lines ($0 = c \neq 0$, no solution), or coincident lines (parametric family).`,
      },
      stage5Lab: {
        intro: 'Use the 2×2 system visualizer and bracketed [A | b] inputs to inspect how slopes and constants create unique intersections, parallel contradictions, or coincident lines.',
        challenges: [
          {
            id: 'c-1-1-a',
            title: 'Compare Consistent vs. Parallel Constants',
            instruction: 'Select the "Parallel (0 Solutions)" preset and inspect the two parallel lines alongside [A | b].',
            revealInsight: 'Proportional variable coefficients give identical slopes, so differing right-hand constants force parallel lines that never intersect.',
          },
          {
            id: 'c-1-1-b',
            title: 'Create a Coincident Infinite Line',
            instruction: 'Switch to the "Coincident (∞ Solutions)" preset and inspect how Row 2 is a scalar multiple of Row 1.',
            revealInsight: 'When Row 2 is a scalar multiple of Row 1 across all three entries, both equations describe one line parameterized by t.',
          },
        ],
      },
      quickRecall: [
        {
          id: 'qr-1-1-1',
          tag: 'Linearity Definition',
          sourceRef: 'Anton §1.1 Ex. 1',
          prompt: String.raw`Which of the following equations is **linear** in the unknowns $x, y, z$?`,
          options: [
            { label: 'A', text: String.raw`$x + 2yz = 4$` },
            { label: 'B', text: String.raw`$\sqrt{3}\,x - \pi y + e z = 7$` },
            { label: 'C', text: String.raw`$x^2 + y^2 + z^2 = 1$` },
            { label: 'D', text: String.raw`$\sin(x) + 2y - z = 0$` },
            { label: 'E', text: String.raw`$\frac{1}{x} + y + z = 3$` },
          ],
          correct: 'B',
          hint: String.raw`Check whether $\sqrt{3}, \pi, e$ multiply the variables as plain constants or trap variables inside nonlinear functions.`,
          solution: String.raw`In (B), $\sqrt{3}$, $-\pi$, and $e$ are constant real coefficients multiplying first-power unknowns $x, y, z$. The other choices contain a product $yz$, squares, $\sin(x)$, or $x^{-1}$.`,
        },
        {
          id: 'qr-1-1-2',
          tag: 'Matrix Size & Entries',
          sourceRef: 'Anton §1.1 & §1.3',
          prompt: String.raw`A system of $4$ linear equations in $6$ unknowns has an augmented matrix $[A \mid \mathbf{b}]$. What are the sizes of $A$ and $[A \mid \mathbf{b}]$?`,
          options: [
            { label: 'A', text: String.raw`$A$ is $4 \times 6$, and $[A \mid \mathbf{b}]$ is $4 \times 7$` },
            { label: 'B', text: String.raw`$A$ is $6 \times 4$, and $[A \mid \mathbf{b}]$ is $7 \times 4$` },
            { label: 'C', text: String.raw`$A$ is $4 \times 6$, and $[A \mid \mathbf{b}]$ is $5 \times 6$` },
            { label: 'D', text: String.raw`$A$ is $6 \times 4$, and $[A \mid \mathbf{b}]$ is $6 \times 5$` },
            { label: 'E', text: String.raw`Both matrices are $4 \times 6$` },
          ],
          correct: 'A',
          hint: String.raw`Rows count equations ($m = 4$), and columns count unknowns ($n = 6$), plus $1$ column for $\mathbf{b}$.`,
          solution: String.raw`Each of the $4$ equations becomes a row, and each of the $6$ unknowns gets a column, so $A$ is $4 \times 6$. Appending the right-hand side column $\mathbf{b}$ makes $[A \mid \mathbf{b}]$ size $4 \times 7$.`,
        },
        {
          id: 'qr-1-1-3',
          tag: 'Solution Trichotomy',
          sourceRef: 'Anton §1.1 TF(c),(d)',
          prompt: String.raw`Which statement about linear systems is **TRUE**?`,
          options: [
            { label: 'A', text: String.raw`A linear system can have exactly two distinct solutions` },
            { label: 'B', text: String.raw`A single linear equation in two unknowns with nonzero coefficients has a unique solution` },
            { label: 'C', text: String.raw`Every homogeneous linear system is consistent` },
            { label: 'D', text: String.raw`Multiplying every equation in a consistent system by $2$ doubles the solution coordinates` },
            { label: 'E', text: String.raw`Any system with more equations than unknowns is inconsistent` },
          ],
          correct: 'C',
          hint: String.raw`Substitute $x_1 = x_2 = \dots = x_n = 0$ into any homogeneous system $A\mathbf{x} = \mathbf{0}$.`,
          solution: String.raw`Setting every unknown to $0$ always satisfies $a_{i1}(0) + \dots + a_{in}(0) = 0$, so every homogeneous system has at least the trivial solution $\mathbf{0}$ and is consistent.`,
        },
        {
          id: 'qr-1-1-4',
          tag: 'Inconsistency Detection',
          sourceRef: 'Anton §1.1 Ex. 3',
          prompt: String.raw`For what value of $k$ does the system $\begin{cases} x - 2y = 5 \\ -3x + 6y = k \end{cases}$ have **infinitely many** solutions?`,
          options: [
            { label: 'A', text: String.raw`$k = 15$` },
            { label: 'B', text: String.raw`$k = -15$` },
            { label: 'C', text: String.raw`$k = -5$` },
            { label: 'D', text: String.raw`$k \neq -15$` },
            { label: 'E', text: String.raw`No value of $k$` },
          ],
          correct: 'B',
          hint: String.raw`Multiply the first equation by $-3$ to match the left-hand side of the second equation.`,
          solution: String.raw`Multiplying $x - 2y = 5$ by $-3$ yields $-3x + 6y = -15$. Setting $k = -15$ makes both equations represent the exact same line, giving infinitely many solutions (whereas $k \neq -15$ gives parallel inconsistent lines).`,
        },
      ],
    },

    // =========================================================================
    // 1.2 GAUSSIAN ELIMINATION & RREF (§1.2)
    // =========================================================================
    {
      id: 'lec-1-2',
      unitId: 'unit-1-matrices',
      numberLabel: '1.2',
      sectionRef: '1.2',
      antonSectionRef: 'Anton 11th ed. §1.2',
      referencePdf: 'ch1-systems-matrices.pdf (Anton §1.1–1.2, pp. 7–25)',
      title: 'Gaussian Elimination & RREF',
      bigIdea:
        'Three reversible elementary row operations reduce any augmented matrix to its unique RREF, exposing leading variables, free parameters, or inconsistencies immediately.',
      flowType: 'rules-first',
      visualizerId: 'row-reduction',
      quickFormulas: [
        {
          label: 'Three Elementary Row Operations',
          math: String.raw`(1)\; kR_i \to R_i \;(k\neq 0),\qquad (2)\; R_i \leftrightarrow R_j,\qquad (3)\; R_j + cR_i \to R_j`,
          rule: 'Multiplying a row by 0 is never a valid elementary row operation.',
        },
        {
          label: 'Reading Solutions From Augmented RREF',
          math: String.raw`[0\;\dots\;0 \mid c\neq 0] \implies \text{No Soln},\qquad \text{Consistent with } r \text{ pivots} \implies n - r \text{ free vars}`,
          rule: 'RREF is unique for every matrix; REF (row echelon form) is not unique.',
        },
        {
          label: 'Free Variable Theorem for Homogeneous Systems',
          math: String.raw`A\mathbf{x} = \mathbf{0} \;\;(n\text{ unknowns},\; r\text{ nonzero RREF rows}) \implies n - r \text{ free variables}`,
          rule: 'A homogeneous system with more unknowns than equations (n > m) always has infinitely many nontrivial solutions.',
        },
      ],
      aiStarterPrompts: [
        String.raw`Why is RREF unique for every matrix while REF is not?`,
        String.raw`Give a counterexample showing why $n > m$ does not guarantee a solution when $\mathbf{b} \neq \mathbf{0}$.`,
        String.raw`What is the exact difference between Gaussian elimination and Gauss–Jordan elimination?`,
      ],
      stage1Hook: {
        question:
          'When a linear system has four or five equations, how do we simplify it step by step without ever accidentally gaining or losing solutions?',
        narrative: String.raw`Guessing substitutions by hand breaks down as soon as a system grows beyond two or three variables. Instead, we operate directly on the rows of the augmented matrix $[A \mid \mathbf{b}]$ using three reversible operations: scaling a row by a nonzero constant $k$, swapping two rows, or adding a multiple of one row to another. Because each move is reversible, the solution set remains identical at every step.

Pushing the reduction forward creates a clean staircase of leading $1$s called **row echelon form (REF)**. Clearing upward above every leading $1$ produces **reduced row echelon form (RREF)**, which is completely unique for any matrix and reads off every variable or parameter directly.

The diagram on the right pairs two lines in $\mathbb{R}^2$ with their step-by-step row reduction sequence, showing how pivots, free parameters, and contradictions appear in both representations.`,
        visualCaption:
          'Row operations simplify the augmented matrix step by step while preserving the exact intersection geometry of the system.',
        takeaway:
          'Reversible row operations drive any augmented matrix to its unique RREF, where leading 1s count pinned variables, missing pivots yield free parameters, and [0…0 | c ≠ 0] indicates inconsistency.',
      },
      stage2Theory: {
        sourcePdf: 'Anton Ch. 1 (§1.2, pp. 11–25)',
        items: [
          {
            badge: 'REF vs. RREF Rules (Anton §1.2)',
            title: 'Row Echelon Form (REF) vs. Reduced Row Echelon Form (RREF)',
            formalStatement: String.raw`A matrix is in **row echelon form (REF)** if:
1. The first nonzero entry in any nonzero row is $1$ (called a **leading $1$** or **pivot**);
2. Any all-zero rows are grouped at the bottom;
3. In any two successive nonzero rows, the lower row's leading $1$ sits strictly farther right than the upper row's leading $1$.
Adding condition **(4)**—every column containing a leading $1$ has **zeros everywhere else**—makes it **RREF**. Every matrix has a **unique RREF**, whereas REF is **not** unique.`,
            math: String.raw`\text{Pivot Columns} = \text{Leading Variables},\qquad \text{Non-Pivot Coefficient Columns} = \text{Free Variables}`,
            visualTranslation: String.raw`Gaussian elimination stops at REF and solves upward via back-substitution; Gauss–Jordan elimination continues clearing upward until RREF isolates every leading variable completely.`,
          },
          {
            badge: 'Homogeneous Systems (Anton Theorems 1.2.1–1.2.2)',
            title: 'Homogeneous Systems Ax = 0 & Free Variable Counting',
            formalStatement: String.raw`Every homogeneous system $A\mathbf{x} = \mathbf{0}$ is consistent because $\mathbf{x} = \mathbf{0}$ (**the trivial solution**) always satisfies it.
- **Free Variable Theorem (Thm 1.2.1):** If the RREF of a consistent system in $n$ unknowns has $r$ nonzero rows, there are $r$ leading variables and **$n - r$ free variables**.
- **More Unknowns Than Equations (Thm 1.2.2):** Any homogeneous system $A\mathbf{x} = \mathbf{0}$ with **$n > m$** has infinitely many nontrivial solutions.`,
            math: String.raw`\text{Homogeneous } (n > m) \implies r \le m < n \implies n - r \ge 1 \text{ free variable} \implies \infty\text{ solutions}`,
            visualTranslation: String.raw`Think of $r$ pivots as $r$ equations pinning down $r$ coordinates; the remaining $n - r$ coordinates stay free to vary as parameters.`,
          },
        ],
        examRadar: [
          {
            trapTitle: 'Pitfall #1: Applying n > m to Nonhomogeneous Systems',
            detail: String.raw`A nonhomogeneous system $A\mathbf{x} = \mathbf{b}$ with $2$ equations and $5$ unknowns such as $x_1 + \dots + x_5 = 1$ and $x_1 + \dots + x_5 = 2$ has **zero solutions** ($0 = 1$). Theorem 1.2.2 applies only when $\mathbf{b} = \mathbf{0}$.`,
          },
          {
            trapTitle: 'Pitfall #2: Assuming a Zero Row Implies Infinitely Many Solutions',
            detail: String.raw`A $3 \times 3$ augmented matrix $\begin{bmatrix}1&0&\mid&3\\0&1&\mid&2\\0&0&\mid&0\end{bmatrix}$ has a zero row yet has a **unique** solution $(3,2)$ because both variables have pivots ($r = n = 2$). Infinitely many solutions require consistency **and** $r < n$.`,
          },
          {
            trapTitle: 'Pitfall #3: Scaling a Row by Zero & Non-Uniqueness of REF',
            detail: String.raw`Multiplying a row by $0$ destroys information and is illegal. Also, performing a row operation on an REF matrix can break REF, and two valid reductions can give different REFs—only RREF is unique.`,
          },
        ],
      },
      stage3Walkthrough1: {
        title: 'Gauss–Jordan Reduction to RREF',
        sourceRef: 'Anton §1.1 Ex. 6 & §1.2 Ex. 3 (pp. 7–13)',
        difficulty: 'Foundational',
        problemStatement: String.raw`Use augmented matrix row reduction to solve the system:
$$\begin{cases} x + y + 2z = 9 \\ 2x + 4y - 3z = 1 \\ 3x + 6y - 5z = 0 \end{cases}$$`,
        steps: [
          {
            stepNumber: 1,
            title: 'Write the Augmented Matrix [A | b]',
            narration: String.raw`Place the coefficients and right-hand constants into a $3 \times 4$ augmented matrix:`,
            algebra: String.raw`\begin{bmatrix} 1 & 1 & 2 & \big| & 9 \\ 2 & 4 & -3 & \big| & 1 \\ 3 & 6 & -5 & \big| & 0 \end{bmatrix}`,
            visualCue: 'Row 1 already begins with a leading 1 in Column 1.',
          },
          {
            stepNumber: 2,
            title: 'Forward Phase: Clear Below Pivot 1 & Scale Pivot 2',
            narration: String.raw`Compute $R_2 - 2R_1 \to R_2$ and $R_3 - 3R_1 \to R_3$, then scale $R_2$ by $\frac{1}{2}$:`,
            algebra: String.raw`\sim \begin{bmatrix} 1 & 1 & 2 & \big| & 9 \\ 0 & 2 & -7 & \big| & -17 \\ 0 & 3 & -11 & \big| & -27 \end{bmatrix} \xrightarrow{\frac{1}{2}R_2} \begin{bmatrix} 1 & 1 & 2 & \big| & 9 \\ 0 & 1 & -7/2 & \big| & -17/2 \\ 0 & 3 & -11 & \big| & -27 \end{bmatrix}`,
            visualCue: 'Columns 1 and 2 now hold leading 1s in staircase order.',
          },
          {
            stepNumber: 3,
            title: 'Finish REF: Clear Below Pivot 2 & Scale Pivot 3',
            narration: String.raw`Apply $R_3 - 3R_2 \to R_3$ to obtain $-\frac{1}{2}z = -\frac{3}{2}$, then scale $R_3$ by $-2$:`,
            algebra: String.raw`\sim \begin{bmatrix} 1 & 1 & 2 & \big| & 9 \\ 0 & 1 & -7/2 & \big| & -17/2 \\ 0 & 0 & 1 & \big| & 3 \end{bmatrix}`,
            visualCue: 'REF is complete; back-substitution from here is Gaussian elimination.',
            qa: {
              id: 'qa-1-2-s3',
              studentName: 'Elena',
              studentInitials: 'EL',
              avatarColor: 'amber',
              question: String.raw`When would you stop at Step 3 instead of continuing to RREF?`,
              answer: String.raw`Stopping at REF and substituting $z = 3$ upward (**Gaussian elimination**) requires roughly a third fewer arithmetic steps on large matrices. Continuing upward to clear pivot columns produces the unique RREF (**Gauss–Jordan elimination**).`,
            },
          },
          {
            stepNumber: 4,
            title: 'Backward Phase: Clear Above Leading 1s for Unique RREF',
            narration: String.raw`Compute $R_2 + \frac{7}{2}R_3 \to R_2$, $R_1 - 2R_3 \to R_1$, and finally $R_1 - R_2 \to R_1$:`,
            algebra: String.raw`\sim \begin{bmatrix} 1 & 0 & 0 & \big| & 1 \\ 0 & 1 & 0 & \big| & 2 \\ 0 & 0 & 1 & \big| & 3 \end{bmatrix} \implies (x, y, z) = (1, 2, 3)`,
            visualCue: 'Three pivots in three variables yield the unique point (1, 2, 3).',
          },
        ],
        finalSummary: String.raw`Forward row reduction builds REF; clearing above each pivot reaches the unique RREF and gives $(x, y, z) = (1, 2, 3)$ directly.`,
      },
      stage4Walkthrough2: {
        title: 'Parameter-k Classification of Consistency',
        sourceRef: 'Anton §1.2 Examples 6 & 8 Style (pp. 18–21)',
        difficulty: 'Advanced',
        problemStatement: String.raw`Determine all real values of $k$ for which the system below has **(a) no solution**, **(b) a unique solution**, or **(c) infinitely many solutions**:
$$\begin{cases} x + y - z = 2 \\ x + 2y + z = 3 \\ x + y + (k^2 - 5)z = k \end{cases}$$`,
        steps: [
          {
            stepNumber: 1,
            title: 'Eliminate Below Pivot 1 Without Dividing by k',
            narration: String.raw`Subtract $R_1$ from $R_2$ and $R_1$ from $R_3$:`,
            algebra: String.raw`\begin{bmatrix} 1 & 1 & -1 & \big| & 2 \\ 1 & 2 & 1 & \big| & 3 \\ 1 & 1 & k^2 - 5 & \big| & k \end{bmatrix} \sim \begin{bmatrix} 1 & 1 & -1 & \big| & 2 \\ 0 & 1 & 2 & \big| & 1 \\ 0 & 0 & k^2 - 4 & \big| & k - 2 \end{bmatrix}`,
            visualCue: 'Row 3 reduces directly to (k² - 4)z = k - 2.',
          },
          {
            stepNumber: 2,
            title: 'Factor the Pivot Candidate Before Dividing',
            narration: String.raw`Never divide Row 3 by $(k^2 - 4)$ while $k$ is unknown, because division by zero hides edge cases. Factor $k^2 - 4 = (k - 2)(k + 2)$:`,
            algebra: String.raw`(k - 2)(k + 2)z = k - 2`,
            visualCue: 'Two critical values separate the cases: k = -2 and k = 2.',
            qa: {
              id: 'qa-1-2-m2',
              studentName: 'Devon',
              studentInitials: 'DV',
              avatarColor: 'amber',
              question: String.raw`What happens if you cancel $(k - 2)$ from both sides right away?`,
              answer: String.raw`Canceling $(k - 2)$ silently assumes $k \neq 2$ and erases the $k = 2$ case where $[0\;\;0\;\;0 \mid 0]$ gives infinitely many solutions. Always check the zeros of any factor first.`,
            },
          },
          {
            stepNumber: 3,
            title: 'Test k = -2, k = 2, and k ≠ ±2 Separately',
            narration: String.raw`Substitute each critical root directly into Row 3:`,
            algebra: String.raw`\begin{aligned}
k = -2:&\quad [0\;\;0\;\;0 \mid -4] \implies 0 = -4 \text{ (No solution)}\\
k = 2:&\quad [0\;\;0\;\;0 \mid 0] \implies z \text{ is free (}\infty\text{ solutions)}\\
k \neq \pm 2:&\quad k^2 - 4 \neq 0 \implies 3 \text{ pivots (Unique solution)}
\end{aligned}`,
            visualCue: 'Every value of k falls cleanly into one of the three regimes.',
          },
        ],
        finalSummary: String.raw`Always factor variable pivot entries before dividing: roots of the coefficient separate inconsistency ($k = -2$), infinitely many solutions ($k = 2$), and uniqueness ($k \neq \pm 2$).`,
      },
      stage5Lab: {
        intro: 'Step through automated row reduction on different 2×2 systems (or edit [A | b] directly) to observe pivot creation, free variables, and contradictions.',
        challenges: [
          {
            id: 'c-1-2-a',
            title: 'Spot an Inconsistent Row',
            instruction: 'Select the "Parallel (Inconsistent)" preset and advance through the row-reduction steps.',
            revealInsight: 'Row 2 reduces to [0 0 | −6], giving 0x + 0y = −6 and halting consistency.',
          },
          {
            id: 'c-1-2-b',
            title: 'Count Pivots in a Homogeneous System',
            instruction: 'Pick "Homogeneous Free Var" and observe the final RREF matrix.',
            revealInsight: 'With n = 2 unknowns and r = 1 pivot, there is n − r = 1 free variable, generating a line of nontrivial solutions through (0, 0).',
          },
        ],
      },
      quickRecall: [
        {
          id: 'qr-pre1-1',
          tag: 'Free Variables & Homogeneous Systems',
          sourceRef: 'Anton §1.2 Thm 1.2.1–1.2.2',
          prompt: String.raw`Which statement about linear systems is **ALWAYS TRUE**?`,
          options: [
            { label: 'A', text: String.raw`Any linear system with $4$ equations and $6$ unknowns has infinitely many solutions` },
            { label: 'B', text: String.raw`If the RREF of an augmented matrix contains a row of all zeros, the system has infinitely many solutions` },
            { label: 'C', text: String.raw`Every homogeneous system with $4$ equations and $6$ unknowns has infinitely many nontrivial solutions` },
            { label: 'D', text: String.raw`Row echelon form (REF) of a matrix is unique` },
            { label: 'E', text: String.raw`Multiplying a row by $0$ is a valid elementary row operation` },
          ],
          correct: 'C',
          hint: String.raw`Check Theorem 1.2.2: $n > m$ guarantees infinitely many solutions specifically when the system is homogeneous.`,
          solution: String.raw`In a homogeneous system $A\mathbf{x}=\mathbf{0}$ with $m=4$ equations and $n=6$ unknowns ($n > m$), Theorem 1.2.2 guarantees at least $n-m = 2$ free variables, hence infinitely many nontrivial solutions. The other statements fail for nonhomogeneous inconsistency, unique solutions with extra zero rows, REF non-uniqueness, and scaling by $0$.`,
        },
        {
          id: 'qr-pre1-2',
          tag: 'Parameter Classification',
          sourceRef: 'Anton §1.2 Ex. 8',
          prompt: String.raw`For what value of $a$ does the system $\begin{cases} x + 2y = 3 \\ 2x + ay = 5 \end{cases}$ have **NO solution**?`,
          options: [
            { label: 'A', text: String.raw`$a = 4$` },
            { label: 'B', text: String.raw`$a \neq 4$` },
            { label: 'C', text: String.raw`$a = \frac{10}{3}$` },
            { label: 'D', text: String.raw`$a = -4$` },
            { label: 'E', text: String.raw`No value of $a$` },
          ],
          correct: 'A',
          hint: String.raw`Compute $R_2 - 2R_1$: $[0,\; a - 4 \mid -1]$. When does this become $0 = -1$?`,
          solution: String.raw`Subtracting $2R_1$ from $R_2$ gives $[0,\; a - 4 \mid -1]$. Setting $a - 4 = 0$, or $a = 4$, creates the contradiction $0 = -1$ (parallel lines), yielding no solution.`,
        },
        {
          id: 'qr-pre1-3',
          tag: 'Homogeneous RREF Counting',
          sourceRef: 'Anton §1.2 Ex. 5–6',
          prompt: String.raw`A $3 \times 5$ matrix $A$ has $\operatorname{rref}(A) = \begin{bmatrix} 1 & -2 & 0 & 3 & 0 \\ 0 & 0 & 1 & -4 & 0 \\ 0 & 0 & 0 & 0 & 1 \end{bmatrix}$. How many free variables does $A\mathbf{x} = \mathbf{0}$ have?`,
          options: [
            { label: 'A', text: String.raw`$0$` },
            { label: 'B', text: String.raw`$1$` },
            { label: 'C', text: String.raw`$2$` },
            { label: 'D', text: String.raw`$3$` },
            { label: 'E', text: String.raw`$5$` },
          ],
          correct: 'C',
          hint: String.raw`Count $n = 5$ columns and $r = 3$ leading $1$s (in Columns $1, 3, 5$); free variables equal $n - r$.`,
          solution: String.raw`The $5$ unknowns have $r = 3$ leading variables ($x_1, x_3, x_5$), leaving $n - r = 5 - 3 = 2$ free variables ($x_2, x_4$).`,
        },
        {
          id: 'qr-pre1-4',
          tag: 'Inconsistency Recognition',
          sourceRef: 'Anton §1.1 TF(h)',
          prompt: String.raw`After Gauss–Jordan elimination on an augmented matrix $[A \mid \mathbf{b}]$ for $3$ unknowns, you obtain $\begin{bmatrix} 1 & 0 & 2 & \big| & 0 \\ 0 & 1 & -1 & \big| & 0 \\ 0 & 0 & 0 & \big| & 1 \end{bmatrix}$. What is the solution set?`,
          options: [
            { label: 'A', text: String.raw`Infinitely many solutions with parameter $z = 1$` },
            { label: 'B', text: String.raw`Unique solution $(0, 0, 1)$` },
            { label: 'C', text: String.raw`No solution (inconsistent)` },
            { label: 'D', text: String.raw`Only the trivial solution $(0, 0, 0)$` },
            { label: 'E', text: String.raw`Unique solution $(2, -1, 1)$` },
          ],
          correct: 'C',
          hint: String.raw`Read Row 3 as an equation involving the right-hand side column.`,
          solution: String.raw`In an augmented matrix, the final column represents the right-hand side constants, so Row 3 states $0x + 0y + 0z = 1$, which has no solution.`,
        },
      ],
    },

    // =========================================================================
    // 1.3 MATRIX ARITHMETIC & BLOCK VIEWS (§1.3)
    // =========================================================================
    {
      id: 'lec-1-3',
      unitId: 'unit-1-matrices',
      numberLabel: '1.3',
      sectionRef: '1.3',
      antonSectionRef: 'Anton 11th ed. §1.3',
      referencePdf: 'ch1-systems-matrices.pdf (Anton §1.3, pp. 25–39)',
      title: 'Matrix Arithmetic & Block Views',
      bigIdea:
        'Matrix multiplication can be viewed entrywise as dot products, column-by-column as linear combinations A·bⱼ, or via partitioned blocks—giving structure alongside transpose and trace.',
      flowType: 'rules-first',
      visualizerId: 'matrix-arithmetic',
      quickFormulas: [
        {
          label: 'Entrywise Product & Size Compatibility',
          math: String.raw`A_{m\times r} B_{r\times n} = C_{m\times n},\qquad (AB)_{ij} = \sum_{k=1}^r a_{ik} b_{kj}`,
          rule: 'Inner dimensions r must match; the outer dimensions m × n give the size of AB.',
        },
        {
          label: 'Column, Row & Outer-Product Views',
          math: String.raw`\text{Col } j(AB) = A\mathbf{b}_j,\qquad \text{Row } i(AB) = \mathbf{r}_i(A) B,\qquad AB = \sum_{k=1}^r \mathbf{c}_k \mathbf{r}_k`,
          rule: 'A·x is a linear combination of the columns of A weighted by the entries of x.',
        },
        {
          label: 'Transpose & Trace Laws',
          math: String.raw`(A^T)_{ij} = A_{ji},\qquad (AB)^T = B^T A^T,\qquad \operatorname{tr}(A) = \sum_{i=1}^n a_{ii} \;(\text{square only})`,
          rule: 'Trace is linear and satisfies tr(AB) = tr(BA), though tr(AB) ≠ tr(A)·tr(B) in general.',
        },
        {
          label: 'Partitioned (Block) Multiplication',
          math: String.raw`\begin{bmatrix} A_{11} & A_{12} \\ A_{21} & A_{22} \end{bmatrix} \begin{bmatrix} B_{11} & B_{12} \\ B_{21} & B_{22} \end{bmatrix} = \begin{bmatrix} A_{11}B_{11}+A_{12}B_{21} & A_{11}B_{12}+A_{12}B_{22} \\ A_{21}B_{11}+A_{22}B_{21} & A_{21}B_{12}+A_{22}B_{22} \end{bmatrix}`,
          rule: 'Column partitions of A must match row partitions of B so every submatrix product is defined.',
        },
      ],
      aiStarterPrompts: [
        String.raw`Why is $A\mathbf{x}$ equal to a linear combination of the columns of $A$?`,
        String.raw`How do the column view and row view let me find just one entry or column of $AB$ without multiplying everything?`,
        String.raw`When does partitioned block matrix multiplication work, and why do column splits of $A$ have to match row splits of $B$?`,
      ],
      stage1Hook: {
        question:
          'Why is matrix multiplication defined by pairing rows with columns rather than multiplying entry by entry, and how does viewing columns as arrows explain it?',
        narrative: String.raw`Adding two matrices or scaling a matrix by a number works entry by entry because both simply combine matching coordinates. Matrix multiplication is different: multiplying $A$ by $\mathbf{x}$ represents applying a linear transformation to space, and multiplying $A$ by $B$ represents composing two transformations one after the other.

When $A$ multiplies a vector $\mathbf{x} = (x_1, \dots, x_n)^T$, the output $A\mathbf{x}$ mixes all columns of $A$ using the weights $x_1, \dots, x_n$. Extending this column by column means that column $j$ of $AB$ is simply $A$ acting on column $j$ of $B$. Similarly, partitioning matrices into matching sub-blocks allows large structured calculations to run block by block.

The diagram on the right illustrates how the columns of a $2 \times 2$ matrix determine where the standard unit vectors land, shaping the transformed plane.`,
        visualCaption:
          'Hover or tap any entry in AB to trace its Row i × Col j dot product—or switch to the column-combination view A·bⱼ and transpose reversal (AB)ᵀ = BᵀAᵀ.',
        takeaway:
          'Viewing AB column-by-column (A·bⱼ) and block-by-block links raw row-column dot products directly to linear combinations and geometric transformations.',
      },
      stage2Theory: {
        sourcePdf: 'Anton Ch. 1 (§1.3, pp. 25–39)',
        items: [
          {
            badge: 'Matrix Addition, Scalar Multiple & Product (§1.3)',
            title: 'Matrix Operations & Multiple Views of AB',
            formalStatement: String.raw`Matrices of identical size add and scale entrywise. If $A$ is $m \times r$ and $B$ is $r \times n$, the product $AB$ is $m \times n$ with entry $(AB)_{ij} = \sum_{k=1}^r a_{ik} b_{kj}$. Equivalently:
- **Column Method (Thm 1.3.1):** $A\mathbf{x} = x_1\mathbf{a}_1 + \dots + x_r\mathbf{a}_r$ is a linear combination of columns of $A$, and the $j$-th column of $AB$ is $A\mathbf{b}_j$.
- **Row Method:** The $i$-th row of $AB$ is $(\text{row } i \text{ of } A) B$.
- **Column-Row Expansion:** $AB = \mathbf{c}_1 \mathbf{r}_1 + \mathbf{c}_2 \mathbf{r}_2 + \dots + \mathbf{c}_r \mathbf{r}_r$.`,
            math: String.raw`AB = \begin{bmatrix} A\mathbf{b}_1 & A\mathbf{b}_2 & \cdots & A\mathbf{b}_n \end{bmatrix},\qquad A\mathbf{x} = x_1\mathbf{a}_1 + \cdots + x_r\mathbf{a}_r`,
            visualTranslation: String.raw`Every column of $AB$ is built out of the columns of $A$, and every row of $AB$ is built out of the rows of $B$.`,
          },
          {
            badge: 'Block Multiplication, Transpose & Trace (§1.3)',
            title: 'Partitioned Matrices, Transposes & Trace',
            formalStatement: String.raw`Subdividing $A$ and $B$ with matching inner partitions allows **block multiplication** using the usual row-column rule on submatrices.
- **Transpose:** $(A^T)_{ij} = A_{ji}$, turning an $m \times n$ matrix into $n \times m$, with $(AB)^T = B^T A^T$.
- **Trace:** Defined only for square $n \times n$ matrices as $\operatorname{tr}(A) = a_{11} + \dots + a_{nn}$, satisfying $\operatorname{tr}(A^T) = \operatorname{tr}(A)$, $\operatorname{tr}(cA + B) = c\operatorname{tr}(A) + \operatorname{tr}(B)$, and $\operatorname{tr}(AB) = \operatorname{tr}(BA)$.`,
            math: String.raw`(A^T)^T = A,\qquad (AB)^T = B^T A^T,\qquad \operatorname{tr}(AB) = \operatorname{tr}(BA)`,
            visualTranslation: String.raw`Transposing flips rows into columns across the main diagonal, reversing multiplication order on products just like undoing nested steps.`,
          },
        ],
        examRadar: [
          {
            trapTitle: 'Pitfall #1: Confusing Row Order vs. Column Order in AB',
            detail: String.raw`Column $j$ of $AB$ is $A(\text{col } j \text{ of } B)$, whereas row $i$ of $AB$ is $(\text{row } i \text{ of } A)B$ (never $A(\text{row } i \text{ of } B)$).`,
          },
          {
            trapTitle: 'Pitfall #2: Non-Square Trace or Multiplicative Trace Assumption',
            detail: String.raw`A $2 \times 3$ matrix has no main diagonal and no trace. Even for square matrices, $\operatorname{tr}(AB) \neq \operatorname{tr}(A)\operatorname{tr}(B)$ in general (test $A = B = I_2$: $\operatorname{tr}(I_2) = 2$, while $2 \cdot 2 = 4$).`,
          },
          {
            trapTitle: 'Pitfall #3: Zero Column Asymmetry Between AB and BA',
            detail: String.raw`If $B$ has a column of zeros, then $AB$ always has a zero column ($A\mathbf{0} = \mathbf{0}$), yet $BA$ need not have a zero column (for example, $B = \begin{bmatrix}1&0\\0&0\end{bmatrix}, A = \begin{bmatrix}1&1\\0&0\end{bmatrix}$ gives $BA = \begin{bmatrix}1&1\\0&0\end{bmatrix}$).`,
          },
        ],
      },
      stage3Walkthrough1: {
        title: 'Computing Columns & Rows of AB Directly',
        sourceRef: 'Anton §1.3 Examples 7–9 (pp. 31–33)',
        difficulty: 'Foundational',
        problemStatement: String.raw`Given $A = \begin{bmatrix} 1 & 2 & 4 \\ 2 & 6 & 0 \end{bmatrix}$ and $B = \begin{bmatrix} 4 & 1 & 4 & 3 \\ 0 & -1 & 3 & 1 \\ 2 & 7 & 5 & 2 \end{bmatrix}$:
**(a)** Find the 2nd column of $AB$ as a linear combination of the columns of $A$.
**(b)** Find the 1st row of $AB$ directly using the row method.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Verify Compatibility of Dimensions',
            narration: String.raw`Check sizes first: $A$ is $2 \times 3$ and $B$ is $3 \times 4$. Inner dimensions match ($3 = 3$), so $AB$ exists and has size $2 \times 4$.`,
            algebra: String.raw`(2 \times 3)(3 \times 4) \longrightarrow 2 \times 4`,
            visualCue: 'Note that BA (3×4 by 2×3) is undefined because 4 ≠ 2.',
          },
          {
            stepNumber: 2,
            title: 'Compute Column 2 of AB via Column View',
            narration: String.raw`Multiply $A$ by Column 2 of $B$, $[1, -1, 7]^T$, viewing the result as a linear combination of columns of $A$:`,
            algebra: String.raw`A\mathbf{b}_2 = 1\begin{bmatrix}1\\2\end{bmatrix} - 1\begin{bmatrix}2\\6\end{bmatrix} + 7\begin{bmatrix}4\\0\end{bmatrix} = \begin{bmatrix} 1 - 2 + 28 \\ 2 - 6 + 0 \end{bmatrix} = \begin{bmatrix} 27 \\ -4 \end{bmatrix}`,
            visualCue: 'We obtained Column 2 without computing Columns 1, 3, or 4.',
            qa: {
              id: 'qa-1-3-s2',
              studentName: 'Sofia',
              studentInitials: 'SF',
              avatarColor: 'amber',
              question: String.raw`Is this column view equivalent to computing row-by-column dot products?`,
              answer: String.raw`Yes. The top entry $(1)(1) + (2)(-1) + (4)(7) = 27$ is the dot product of Row 1 of $A$ with Column 2 of $B$, and the bottom entry $2(1) + 6(-1) + 0(7) = -4$ uses Row 2 of $A$.`,
            },
          },
          {
            stepNumber: 3,
            title: 'Compute Row 1 of AB via Row View',
            narration: String.raw`Multiply Row 1 of $A$, $[1, 2, 4]$, on the left of $B$ as a linear combination of the rows of $B$:`,
            algebra: String.raw`\mathbf{r}_1(A)B = 1[4\;\;1\;\;4\;\;3] + 2[0\;\;-1\;\;3\;\;1] + 4[2\;\;7\;\;5\;\;2] = [12\;\;27\;\;30\;\;13]`,
            visualCue: 'Check that the 2nd entry of Row 1 is 27, matching the top of Column 2.',
          },
        ],
        finalSummary: String.raw`Column $j$ of $AB$ is $A\mathbf{b}_j$ and Row $i$ of $AB$ is $\mathbf{r}_i(A)B$, letting you extract specific slices of $AB$ cleanly.`,
      },
      stage4Walkthrough2: {
        title: 'Block Multiplication & Column-Row Expansion',
        sourceRef: 'Anton §1.3 Example 10 & Block Partitioning (pp. 33–34)',
        difficulty: 'Advanced',
        problemStatement: String.raw`**Part A:** Compute the column-row outer-product expansion of $AB$ for $A = \begin{bmatrix} 1 & 3 \\ 2 & -1 \end{bmatrix}$ and $B = \begin{bmatrix} 2 & 0 & 4 \\ -3 & 5 & 1 \end{bmatrix}$.
**Part B:** Given partitioned block matrices $M = \begin{bmatrix} I_2 & X \\ 0 & I_2 \end{bmatrix}$ and $N = \begin{bmatrix} I_2 & Y \\ 0 & I_2 \end{bmatrix}$ (where $X, Y$ are $2 \times 2$), simplify $MN$.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Part A: Form Outer Products c₁r₁ and c₂r₂',
            narration: String.raw`Pair Column 1 of $A$ with Row 1 of $B$, and Column 2 of $A$ with Row 2 of $B$:`,
            algebra: String.raw`\mathbf{c}_1\mathbf{r}_1 = \begin{bmatrix}1\\2\end{bmatrix}\begin{bmatrix}2&0&4\end{bmatrix} = \begin{bmatrix}2&0&4\\4&0&8\end{bmatrix},\qquad \mathbf{c}_2\mathbf{r}_2 = \begin{bmatrix}3\\-1\end{bmatrix}\begin{bmatrix}-3&5&1\end{bmatrix} = \begin{bmatrix}-9&15&3\\3&-5&-1\end{bmatrix}`,
            visualCue: 'Each outer product produces a full 2×3 matrix of rank at most 1.',
          },
          {
            stepNumber: 2,
            title: 'Add Outer Products to Complete AB',
            narration: String.raw`Sum $\mathbf{c}_1\mathbf{r}_1 + \mathbf{c}_2\mathbf{r}_2$ entry by entry:`,
            algebra: String.raw`AB = \begin{bmatrix} 2-9 & 0+15 & 4+3 \\ 4+3 & 0-5 & 8-1 \end{bmatrix} = \begin{bmatrix} -7 & 15 & 7 \\ 7 & -5 & 7 \end{bmatrix}`,
            visualCue: 'This matches standard row-column dot products identically.',
          },
          {
            stepNumber: 3,
            title: 'Part B: Multiply Partitioned 2 × 2 Blocks',
            narration: String.raw`All blocks are $2 \times 2$, so every sub-product is valid. Apply the $2 \times 2$ block formula keeping matrix order intact:`,
            algebra: String.raw`MN = \begin{bmatrix} I_2\cdot I_2 + X\cdot 0 & I_2 Y + X I_2 \\ 0\cdot I_2 + I_2\cdot 0 & 0\cdot Y + I_2\cdot I_2 \end{bmatrix} = \begin{bmatrix} I_2 & X + Y \\ 0 & I_2 \end{bmatrix}`,
            visualCue: 'Block upper-triangular matrices keep zeros in the lower-left block.',
            qa: {
              id: 'qa-1-3-m3',
              studentName: 'Jordan',
              studentInitials: 'JD',
              avatarColor: 'amber',
              question: String.raw`Why did we write $I_2 Y + X I_2$ carefully instead of swapping factors?`,
              answer: String.raw`Because matrix blocks do not generally commute. Even when $I_2$ simplifies away here, keeping left-to-right block order prevents sign and product errors whenever non-identity blocks appear.`,
            },
          },
        ],
        finalSummary: String.raw`Matrix products decompose cleanly both as sums of column-row outer products and as block products, provided partitions match and left-right order is preserved.`,
      },
      stage5Lab: {
        intro: 'Use the Matrix Multiplication Workbench to trace Row i × Column j dot products and test how editing entries of A and B affects AB.',
        challenges: [
          {
            id: 'c-1-3-a',
            title: 'Trace Row i × Column j Dot Products',
            instruction: 'Click several entries in the product matrix AB and inspect the highlighted row of A and column of B.',
            revealInsight: 'Entry (AB)ᵢⱼ depends solely on Row i of A and Column j of B—every other row of A and column of B is ignored.',
          },
          {
            id: 'c-1-3-b',
            title: 'Isolate Single-Entry Perturbations',
            instruction: 'Edit a single entry in Row 1 of A and observe which entries of AB change.',
            revealInsight: 'Changing an entry in Row 1 of A only alters Row 1 of AB; Row 2 stays completely unchanged.',
          },
        ],
      },
      quickRecall: [
        {
          id: 'qr-pre2-3',
          tag: 'Row/Column View & Sizes',
          sourceRef: 'Anton §1.3 TF(d),(i)',
          prompt: String.raw`Let $A$ be $3\times 4$ and $B$ be $4\times 2$. Which statement is **TRUE**?`,
          options: [
            { label: 'A', text: String.raw`Row $2$ of $AB$ equals $A \cdot (\text{Row } 2 \text{ of } B)$` },
            { label: 'B', text: String.raw`Column $2$ of $AB$ equals $A \cdot (\text{Column } 2 \text{ of } B)$` },
            { label: 'C', text: String.raw`$(AB)^T$ has size $3 \times 2$` },
            { label: 'D', text: String.raw`$\operatorname{tr}(AB)$ is the sum of the two diagonal entries of $AB$` },
            { label: 'E', text: String.raw`$BA$ is defined and has size $4\times 4$` },
          ],
          correct: 'B',
          hint: String.raw`Recall the column view of matrix multiplication: $AB = [A\mathbf{b}_1 \;\; A\mathbf{b}_2]$.`,
          solution: String.raw`By the column method, Column $j$ of $AB$ equals $A$ multiplied by Column $j$ of $B$. Also $AB$ is $3\times 2$, so $(AB)^T$ is $2\times 3$ and has no trace (not square), while $BA$ ($4\times 2$ by $3\times 4$) is undefined.`,
        },
        {
          id: 'qr-1-3-2',
          tag: 'Transpose Size & Order',
          sourceRef: 'Anton §1.3 TF(i)',
          prompt: String.raw`Suppose $A$ is a $6 \times 4$ matrix and the product $B^T A^T$ has size $2 \times 6$. What is the size of $B$?`,
          options: [
            { label: 'A', text: String.raw`$2 \times 4$` },
            { label: 'B', text: String.raw`$4 \times 2$` },
            { label: 'C', text: String.raw`$6 \times 2$` },
            { label: 'D', text: String.raw`$4 \times 6$` },
            { label: 'E', text: String.raw`$2 \times 6$` },
          ],
          correct: 'B',
          hint: String.raw`Since $A^T$ is $4 \times 6$ and $B^T A^T$ is $2 \times 6$, what must the size of $B^T$ be?`,
          solution: String.raw`$A^T$ has size $4 \times 6$. For $B^T A^T$ to be $2 \times 6$, $B^T$ must be $2 \times 4$, so $B = (B^T)^T$ is $4 \times 2$.`,
        },
        {
          id: 'qr-1-3-3',
          tag: 'Trace Properties',
          sourceRef: 'Anton §1.3 TF(f),(h)',
          prompt: String.raw`Let $A$ and $B$ be $3 \times 3$ matrices with $\operatorname{tr}(A) = 4$ and $\operatorname{tr}(B) = -2$. Which identity is **ALWAYS TRUE**?`,
          options: [
            { label: 'A', text: String.raw`$\operatorname{tr}(AB) = -8$` },
            { label: 'B', text: String.raw`$\operatorname{tr}(A^T - 3B) = 10$` },
            { label: 'C', text: String.raw`$\operatorname{tr}(A + I_3) = 5$` },
            { label: 'D', text: String.raw`$\operatorname{tr}(A^2) = 16$` },
            { label: 'E', text: String.raw`$\operatorname{tr}(AB) = -\operatorname{tr}(BA)$` },
          ],
          correct: 'B',
          hint: String.raw`Use $\operatorname{tr}(A^T) = \operatorname{tr}(A)$ and linearity $\operatorname{tr}(X - 3Y) = \operatorname{tr}(X) - 3\operatorname{tr}(Y)$.`,
          solution: String.raw`By linearity and transpose invariance of trace, $\operatorname{tr}(A^T - 3B) = \operatorname{tr}(A) - 3\operatorname{tr}(B) = 4 - 3(-2) = 10$. Note $\operatorname{tr}(I_3) = 3$, so $\operatorname{tr}(A+I_3)=7$, and trace does not distribute over multiplication.`,
        },
        {
          id: 'qr-1-3-4',
          tag: 'Linear Combination View',
          sourceRef: 'Anton §1.3 Thm 1.3.1',
          prompt: String.raw`If $A = [\mathbf{a}_1 \;\; \mathbf{a}_2 \;\; \mathbf{a}_3]$ has $3$ columns and $3\mathbf{a}_1 - \mathbf{a}_2 + 2\mathbf{a}_3 = \mathbf{b}$, which equation expresses $\mathbf{b}$ as a matrix product?`,
          options: [
            { label: 'A', text: String.raw`$A\begin{bmatrix} 3 & -1 & 2 \end{bmatrix} = \mathbf{b}$` },
            { label: 'B', text: String.raw`$\begin{bmatrix} 3 \\ -1 \\ 2 \end{bmatrix} A = \mathbf{b}$` },
            { label: 'C', text: String.raw`$A\begin{bmatrix} 3 \\ -1 \\ 2 \end{bmatrix} = \mathbf{b}$` },
            { label: 'D', text: String.raw`$A^T\begin{bmatrix} 3 \\ -1 \\ 2 \end{bmatrix} = \mathbf{b}$` },
            { label: 'E', text: String.raw`$\begin{bmatrix} 3 & -1 & 2 \end{bmatrix} A = \mathbf{b}$` },
          ],
          correct: 'C',
          hint: String.raw`Write the weights $(3, -1, 2)$ as a $3 \times 1$ column vector on the right of $A$.`,
          solution: String.raw`By Theorem 1.3.1, $A\mathbf{x} = x_1\mathbf{a}_1 + x_2\mathbf{a}_2 + x_3\mathbf{a}_3$, so $\mathbf{x} = [3, -1, 2]^T$ on the right gives $A\mathbf{x} = \mathbf{b}$.`,
        },
      ],
    },

    // =========================================================================
    // 1.4 MATRIX PROPERTIES & INVERSES (§1.4)
    // =========================================================================
    {
      id: 'lec-1-4',
      unitId: 'unit-1-matrices',
      numberLabel: '1.4',
      sectionRef: '1.4',
      antonSectionRef: 'Anton 11th ed. §1.4',
      referencePdf: 'ch1-systems-matrices.pdf (Anton §1.4, pp. 39–52)',
      title: 'Matrix Properties & Inverses',
      bigIdea:
        'Matrix arithmetic obeys associativity and distributivity while breaking commutativity and cancellation; invertible square matrices have a unique inverse A⁻¹ obeying the reversal law (AB)⁻¹ = B⁻¹A⁻¹.',
      flowType: 'rules-first',
      visualizerId: 'matrix-inverses',
      quickFormulas: [
        {
          label: 'Three Broken Algebra Rules',
          math: String.raw`AB \neq BA\text{ generally},\qquad AB = 0 \not\implies A=0\text{ or }B=0,\qquad (A+B)^2 = A^2 + AB + BA + B^2`,
          rule: 'Also AB = AC does NOT let you cancel A unless A is invertible.',
        },
        {
          label: '2 × 2 Matrix Inverse Formula',
          math: String.raw`A = \begin{bmatrix}a&b\\c&d\end{bmatrix} \text{ invertible} \iff ad - bc \neq 0,\qquad A^{-1} = \frac{1}{ad-bc}\begin{bmatrix}d&-b\\-c&a\end{bmatrix}`,
          rule: 'Swap main diagonal entries, negate off-diagonal entries, and divide by ad - bc.',
        },
        {
          label: 'Product & Transpose Inverse Laws',
          math: String.raw`(AB)^{-1} = B^{-1}A^{-1},\qquad (A^T)^{-1} = (A^{-1})^T,\qquad (kA)^{-1} = \frac{1}{k}A^{-1} \;(k\neq 0)`,
          rule: 'Inverting a product reverses the order of factors (socks-and-shoes rule).',
        },
        {
          label: 'Matrix Polynomials & Powers',
          math: String.raw`A^0 = I_n,\qquad A^{-k} = (A^{-1})^k,\qquad p(A) = a_0 I_n + a_1 A + \cdots + a_m A^m`,
          rule: 'Constant term a₀ in a polynomial always carries the identity matrix Iₙ, never scalar a₀.',
        },
      ],
      aiStarterPrompts: [
        String.raw`Give a concrete $2\times 2$ example where $AB = 0$ even though $A \neq 0$ and $B \neq 0$.`,
        String.raw`Why do $(AB)^{-1}$ and $(AB)^T$ reverse order to $B^{-1}A^{-1}$ and $B^T A^T$?`,
        String.raw`If $A^2 - 2A - 3I = 0$, how do we solve for $A^{-1}$ without knowing the entries of $A$?`,
      ],
      stage1Hook: {
        question:
          'Why do familiar scalar shortcuts like (a + b)² = a² + 2ab + b² fail for matrices, and why does undoing a matrix product AB reverse the order to B⁻¹A⁻¹?',
        narrative: String.raw`Think of matrix multiplication as applying sequential actions: putting on your socks ($B$) and then putting on your shoes ($A$) gives the combined action $AB$ (first $B$, then $A$). To undo that sequence, you cannot remove your socks first; you must remove your shoes ($A^{-1}$) and *then* remove your socks ($B^{-1}$), yielding $(AB)^{-1} = B^{-1}A^{-1}$.

Order matters everywhere in matrix algebra. Two matrices $A$ and $B$ typically satisfy $AB \neq BA$, nonzero matrices can multiply to the zero matrix $0$, and canceling $A$ from $AB = AC$ is illegal unless $A$ has an inverse $A^{-1}$.

In the $2 \times 2$ transformation diagram, $A$ maps the dashed unit square to a parallelogram of signed area $ad - bc$. When $ad - bc \neq 0$, the mapping can be reversed uniquely back to the unit square via $A^{-1}$; when $ad - bc = 0$, space collapses flat and no inverse exists.`,
        visualCaption:
          'Compare the 2×2 inverse formula alongside live AB vs. BA products: A⁻¹ exists precisely when ad − bc ≠ 0, while matrix multiplication generally fails to commute.',
        takeaway:
          'Matrix algebra breaks commutativity, zero-product rules, and blind cancellation; whenever AB = BA = I, the inverse A⁻¹ is unique and reverses products via (AB)⁻¹ = B⁻¹A⁻¹.',
      },
      stage2Theory: {
        sourcePdf: 'Anton Ch. 1 (§1.4, pp. 39–52)',
        items: [
          {
            badge: 'Algebraic Laws & Failure Cases (Anton Theorems 1.4.1–1.4.2)',
            title: 'Associativity, Distributivity & Non-Commutative Traps',
            formalStatement: String.raw`Matrix addition and multiplication satisfy $A + B = B + A$, $(AB)C = A(BC)$, and $A(B+C) = AB + AC$, with $AI_n = A = I_m A$. However, three real-number laws fail:
1. $AB \neq BA$ in general (so $(A+B)^2 = A^2 + AB + BA + B^2$ and $(A-B)(A+B) = A^2 + AB - BA - B^2$).
2. $AB = 0$ does not imply $A = 0$ or $B = 0$.
3. $AB = AC$ (with $A \neq 0$) does not imply $B = C$ unless $A$ is invertible.`,
            math: String.raw`p(A) = a_0 I_n + a_1 A + \cdots + a_m A^m,\qquad p_1(A)p_2(A) = p_2(A)p_1(A)`,
            visualTranslation: String.raw`Always preserve left-to-right multiplication order unless you are explicitly told $A$ and $B$ commute ($AB = BA$), and attach $I_n$ to any constant term in $p(A)$.`,
          },
          {
            badge: 'Invertibility & Uniqueness (Anton Theorems 1.4.4–1.4.9)',
            title: 'Matrix Inverses, 2 × 2 Formula & Product Reversal',
            formalStatement: String.raw`A square $n \times n$ matrix $A$ is **invertible (nonsingular)** if there exists an $n \times n$ matrix $B$ such that $AB = BA = I_n$; otherwise $A$ is **singular**. By Theorem 1.4.4, an inverse is unique and denoted $A^{-1}$.
- **Theorem 1.4.5:** $A = \begin{bmatrix}a&b\\c&d\end{bmatrix}$ is invertible iff $ad - bc \neq 0$, with $A^{-1} = \frac{1}{ad-bc}\begin{bmatrix}d&-b\\-c&a\end{bmatrix}$.
- **Theorem 1.4.6:** If $A$ and $B$ are invertible of the same size, $AB$ is invertible and $(AB)^{-1} = B^{-1}A^{-1}$.
- **Theorems 1.4.7 & 1.4.9:** $(A^{-1})^{-1} = A$, $(A^k)^{-1} = (A^{-1})^k$, $(cA)^{-1} = \frac{1}{c}A^{-1}$ ($c \neq 0$), and $(A^T)^{-1} = (A^{-1})^T$.`,
            math: String.raw`\begin{bmatrix}a&b\\c&d\end{bmatrix}^{-1} = \frac{1}{ad-bc}\begin{bmatrix}d&-b\\-c&a\end{bmatrix},\qquad (AB)^{-1} = B^{-1}A^{-1}`,
            visualTranslation: String.raw`Test $B = A^{-1}$ directly by verifying $AB = I_n$. Any square matrix with a row or column of zeros is automatically singular.`,
          },
        ],
        examRadar: [
          {
            trapTitle: 'Pitfall #1: Expanding (A + B)² Without AB + BA',
            detail: String.raw`Writing $(A+B)^2 = A^2 + 2AB + B^2$ or $(A-B)(A+B) = A^2 - B^2$ fails whenever $AB \neq BA$. Only when $A$ and $B$ commute do the mixed terms combine or cancel.`,
          },
          {
            trapTitle: 'Pitfall #2: Omitting I in Constant Terms of Matrix Polynomials',
            detail: String.raw`If $p(x) = 3 - 2x + x^2$, then $p(I_2) = 3I_2 - 2I_2 + I_2^2 = 2I_2$ (a $2 \times 2$ matrix), not the scalar $2$.`,
          },
          {
            trapTitle: 'Pitfall #3: Assuming Sum of Invertible Matrices Is Invertible',
            detail: String.raw`Both $I_2$ and $-I_2$ are invertible, yet $I_2 + (-I_2) = 0_{2\times 2}$ is singular. Also $(A+B)^{-1} \neq A^{-1} + B^{-1}$ in general.`,
          },
        ],
      },
      stage3Walkthrough1: {
        title: '2 × 2 Inverse, Reversal Law & Zero-Divisor Counterexample',
        sourceRef: 'Anton §1.4 Examples 4, 7 & 9 (pp. 42–46)',
        difficulty: 'Foundational',
        problemStatement: String.raw`**Part A:** Find $A^{-1}$ and $B^{-1}$ for $A = \begin{bmatrix} 1 & 2 \\ 1 & 3 \end{bmatrix}$ and $B = \begin{bmatrix} 3 & 2 \\ 2 & 2 \end{bmatrix}$, then compute $(AB)^{-1}$ using Theorem 1.4.6.
**Part B:** Verify that $C = \begin{bmatrix} 0 & 1 \\ 0 & 2 \end{bmatrix}$ and $D = \begin{bmatrix} 3 & 7 \\ 0 & 0 \end{bmatrix}$ satisfy $CD = 0$ even though $C \neq 0$ and $D \neq 0$.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Apply Theorem 1.4.5 to Invert A and B',
            narration: String.raw`Compute $ad - bc$ for each $2 \times 2$ matrix: $1(3) - 2(1) = 1$ for $A$ and $3(2) - 2(2) = 2$ for $B$.`,
            algebra: String.raw`A^{-1} = \begin{bmatrix} 3 & -2 \\ -1 & 1 \end{bmatrix},\qquad B^{-1} = \frac{1}{2}\begin{bmatrix} 2 & -2 \\ -2 & 3 \end{bmatrix} = \begin{bmatrix} 1 & -1 \\ -1 & 3/2 \end{bmatrix}`,
            visualCue: 'Both denominators are nonzero, so both inverses exist.',
          },
          {
            stepNumber: 2,
            title: 'Compute (AB)⁻¹ = B⁻¹A⁻¹ in Reversed Order',
            narration: String.raw`Multiply $B^{-1}$ on the left by $A^{-1}$ on the right:`,
            algebra: String.raw`(AB)^{-1} = B^{-1}A^{-1} = \begin{bmatrix} 1 & -1 \\ -1 & 3/2 \end{bmatrix}\begin{bmatrix} 3 & -2 \\ -1 & 1 \end{bmatrix} = \begin{bmatrix} 4 & -3 \\ -9/2 & 7/2 \end{bmatrix}`,
            visualCue: 'Checking AB = [7 6; 9 8] confirms (7)(7/2) - (6)(9/2) = 24.5 - 27? No: (7)(4) - 6(9/2) = 1.',
            qa: {
              id: 'qa-1-4-s2',
              studentName: 'Marcus',
              studentInitials: 'MC',
              avatarColor: 'amber',
              question: String.raw`Does $A^{-1} B^{-1}$ give the same answer?`,
              answer: String.raw`No: $A^{-1}B^{-1} = \begin{bmatrix}5&-6\\-2&5/2\end{bmatrix}$, which does not satisfy $(AB)(A^{-1}B^{-1}) = I_2$. Only $B^{-1}A^{-1}$ cancels $B B^{-1}$ in the middle of $(AB)(B^{-1}A^{-1})$.`,
            },
          },
          {
            stepNumber: 3,
            title: 'Part B: Multiply Nonzero Zero Divisors C and D',
            narration: String.raw`Multiply $C$ and $D$ directly:`,
            algebra: String.raw`CD = \begin{bmatrix} 0 & 1 \\ 0 & 2 \end{bmatrix}\begin{bmatrix} 3 & 7 \\ 0 & 0 \end{bmatrix} = \begin{bmatrix} 0 & 0 \\ 0 & 0 \end{bmatrix}`,
            visualCue: 'Notice C has a zero column and D has a zero row, so neither matrix can be invertible.',
          },
        ],
        finalSummary: String.raw`Invertible $2\times 2$ matrices obey $(AB)^{-1} = B^{-1}A^{-1}$, while singular matrices can multiply to $0$ without either factor being zero.`,
      },
      stage4Walkthrough2: {
        title: 'Solving Matrix Equations & Finding A⁻¹ From Polynomials',
        sourceRef: 'Anton §1.4 Example 12 & Matrix Equations (pp. 47–49)',
        difficulty: 'Advanced',
        problemStatement: String.raw`**Part A:** Suppose a square matrix $A$ satisfies $A^2 - 2A - 3I = 0$. Prove that $A$ is invertible and express $A^{-1}$ in terms of $A$ and $I$.
**Part B:** Given invertible matrices $A, B, C$, solve $A(X^T + B)C = I$ for $X$.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Part A: Isolate 3I and Factor Out A',
            narration: String.raw`Move $3I$ to the right-hand side and factor $A$ out on the left:`,
            algebra: String.raw`A^2 - 2A = 3I \implies A\cdot\frac{1}{3}(A - 2I) = I \quad\text{and}\quad \frac{1}{3}(A - 2I)\cdot A = I`,
            visualCue: 'Because A commutes with powers of A and with I, one factor works on both sides.',
          },
          {
            stepNumber: 2,
            title: 'Read Off A⁻¹ Directly',
            narration: String.raw`By the uniqueness of the matrix inverse:`,
            algebra: String.raw`A^{-1} = \frac{1}{3}(A - 2I)`,
            visualCue: 'Notice we found A⁻¹ without knowing a single numerical entry of A.',
          },
          {
            stepNumber: 3,
            title: 'Part B: Peel Outer Factors From the Side They Touch',
            narration: String.raw`Multiply $A(X^T + B)C = I$ on the **left** by $A^{-1}$ and on the **right** by $C^{-1}$, then subtract $B$ and transpose:`,
            algebra: String.raw`X^T + B = A^{-1} C^{-1} \implies X^T = A^{-1}C^{-1} - B \implies X = (A^{-1}C^{-1} - B)^T = (C^{-1})^T (A^{-1})^T - B^T`,
            visualCue: 'Transpose reverses the product order on A⁻¹C⁻¹ to (C⁻¹)ᵀ(A⁻¹)ᵀ.',
            qa: {
              id: 'qa-1-4-m3',
              studentName: 'Noah',
              studentInitials: 'NH',
              avatarColor: 'amber',
              question: String.raw`Why can we not write $(C^{-1})^T (A^{-1})^T$ as $(A^{-1})^T (C^{-1})^T$?`,
              answer: String.raw`Because $A^{-1}$ and $C^{-1}$ do not generally commute, and $(XY)^T = Y^T X^T$ always reverses product order.`,
            },
          },
        ],
        finalSummary: String.raw`Factoring $A(\text{expr}) = I$ reveals $A^{-1}$ symbolically from matrix polynomials, and solving matrix equations requires undoing left and right factors from their exact sides.`,
      },
      stage5Lab: {
        intro: 'Experiment with the 2×2 Inverses & Matrix Algebra Workbench to test ad − bc, non-commutativity (AB ≠ BA), and singular zero-product traps.',
        challenges: [
          {
            id: 'c-1-4-a',
            title: 'Singular Collapse & Zero-Product Trap',
            instruction: 'Select "Singular (ad − bc = 0)" and inspect A⁻¹ alongside the product AB.',
            revealInsight: 'When ad − bc = 0, A⁻¹ does not exist—and two nonzero matrices A and B can multiply to the zero matrix AB = 0.',
          },
          {
            id: 'c-1-4-b',
            title: 'Verify Non-Commutativity (AB ≠ BA)',
            instruction: 'Select "Non-Commuting (AB ≠ BA)" and compare AB against BA side by side.',
            revealInsight: 'Matrix multiplication depends on order: even when both A and B are invertible 2×2 matrices, AB and BA are usually different.',
          },
        ],
      },
      quickRecall: [
        {
          id: 'qr-pre2-1',
          tag: 'Inverse & Transpose Identities',
          sourceRef: 'Anton §1.4 TF(b)–(e)',
          prompt: String.raw`Assume $A$ and $B$ are invertible $n\times n$ matrices. Which algebraic identity is **ALWAYS TRUE**?`,
          options: [
            { label: 'A', text: String.raw`$(AB)^{-1} = A^{-1}B^{-1}$` },
            { label: 'B', text: String.raw`$(A + B)^{-1} = A^{-1} + B^{-1}$` },
            { label: 'C', text: String.raw`$(A B^T)^{-1} = (B^{-1})^T A^{-1}$` },
            { label: 'D', text: String.raw`$(A + B)(A - B) = A^2 - B^2$` },
            { label: 'E', text: String.raw`$A + B$ is always invertible` },
          ],
          correct: 'C',
          hint: String.raw`Combine $(XY)^{-1} = Y^{-1}X^{-1}$ with $(B^T)^{-1} = (B^{-1})^T$.`,
          solution: String.raw`$(A B^T)^{-1} = (B^T)^{-1} A^{-1} = (B^{-1})^T A^{-1}$ by Theorems 1.4.6 and 1.4.9. Choices A, B, and D fail reversal or non-commutativity, and E fails when $B = -A$.`,
        },
        {
          id: 'qr-pre2-4',
          tag: 'Matrix Polynomial Inverse',
          sourceRef: 'Anton §1.4 Ex. 12 Style',
          prompt: String.raw`Suppose a square matrix $A$ satisfies $A^2 - 3A + 2I = 0$. Which expression MUST equal $A^{-1}$?`,
          options: [
            { label: 'A', text: String.raw`$\frac{1}{2}(3I - A)$` },
            { label: 'B', text: String.raw`$\frac{1}{2}(A - 3I)$` },
            { label: 'C', text: String.raw`$3I - A$` },
            { label: 'D', text: String.raw`$2I - A$` },
            { label: 'E', text: String.raw`$A$ might not be invertible` },
          ],
          correct: 'A',
          hint: String.raw`Rearrange $3A - A^2 = 2I$, factor out $A$, and divide by $2$.`,
          solution: String.raw`From $A^2 - 3A + 2I = 0$, rewrite $3A - A^2 = 2I$, which factors as $A\cdot \frac{1}{2}(3I - A) = I$. Hence $A$ is invertible with $A^{-1} = \frac{1}{2}(3I - A)$.`,
        },
        {
          id: 'qr-1-4-3',
          tag: '2×2 Inverse Formula',
          sourceRef: 'Anton §1.4 Thm 1.4.5',
          prompt: String.raw`What is the inverse of $A = \begin{bmatrix} 6 & 7 \\ 2 & 3 \end{bmatrix}$?`,
          options: [
            { label: 'A', text: String.raw`$\frac{1}{4}\begin{bmatrix} 3 & -7 \\ -2 & 6 \end{bmatrix}$` },
            { label: 'B', text: String.raw`$\frac{1}{4}\begin{bmatrix} 3 & 7 \\ 2 & 6 \end{bmatrix}$` },
            { label: 'C', text: String.raw`$\frac{1}{4}\begin{bmatrix} 6 & -2 \\ -7 & 3 \end{bmatrix}$` },
            { label: 'D', text: String.raw`$\begin{bmatrix} 3 & -7 \\ -2 & 6 \end{bmatrix}$` },
            { label: 'E', text: String.raw`$A$ is singular` },
          ],
          correct: 'A',
          hint: String.raw`Compute $ad - bc = 6(3) - 7(2) = 4$, swap the diagonal entries, and negate the off-diagonal entries.`,
          solution: String.raw`Since $ad - bc = 18 - 14 = 4$, Theorem 1.4.5 gives $A^{-1} = \frac{1}{4}\begin{bmatrix} 3 & -7 \\ -2 & 6 \end{bmatrix}$.`,
        },
        {
          id: 'qr-1-4-4',
          tag: 'Matrix Polynomial Constant Term',
          sourceRef: 'Anton §1.4 TF(i)',
          prompt: String.raw`Let $p(x) = 4 - 3x + 2x^2$. What is $p(I_2)$?`,
          options: [
            { label: 'A', text: String.raw`$3$` },
            { label: 'B', text: String.raw`$3I_2$` },
            { label: 'C', text: String.raw`$\begin{bmatrix} 3 & 3 \\ 3 & 3 \end{bmatrix}$` },
            { label: 'D', text: String.raw`$I_2$` },
            { label: 'E', text: String.raw`$9I_2$` },
          ],
          correct: 'B',
          hint: String.raw`In $p(A) = 4I_2 - 3A + 2A^2$, substitute $A = I_2$.`,
          solution: String.raw`$p(I_2) = 4I_2 - 3I_2 + 2I_2^2 = (4 - 3 + 2)I_2 = 3I_2$ (a $2 \times 2$ matrix, not a scalar).`,
        },
      ],
    },

    // =========================================================================
    // 1.5 ELEMENTARY MATRICES & FINDING A⁻¹ (§1.5)
    // =========================================================================
    {
      id: 'lec-1-5',
      unitId: 'unit-1-matrices',
      numberLabel: '1.5',
      sectionRef: '1.5',
      antonSectionRef: 'Anton 11th ed. §1.5',
      referencePdf: 'ch1-systems-matrices.pdf (Anton §1.5, pp. 52–60)',
      title: 'Elementary Matrices & Finding A⁻¹',
      bigIdea:
        'Every row operation equals left-multiplication by an invertible elementary matrix E, so row-reducing [A | I] to [I | A⁻¹] constructs A⁻¹ and factors A into elementary matrices.',
      flowType: 'rules-first',
      visualizerId: 'elementary-matrices',
      quickFormulas: [
        {
          label: 'Elementary Matrix Multiplication',
          math: String.raw`E = (\text{row op on } I_m) \implies EA = (\text{same row op on } A)`,
          rule: 'Elementary operations always act on the LEFT of A.',
        },
        {
          label: 'Inverse Row Operations',
          math: String.raw`(kR_i)^{-1} = \tfrac{1}{k}R_i,\qquad (R_i\leftrightarrow R_j)^{-1} = R_i\leftrightarrow R_j,\qquad (R_j + cR_i)^{-1} = R_j - cR_i`,
          rule: 'Every elementary matrix E is invertible, and E⁻¹ is an elementary matrix of the same type.',
        },
        {
          label: 'Inversion Algorithm',
          math: String.raw`[A \mid I_n] \xrightarrow{\text{RREF}} [I_n \mid A^{-1}]`,
          rule: 'If a row of zeros appears on the left side at any stage, A is singular and has no inverse.',
        },
        {
          label: 'Elementary Factorization',
          math: String.raw`E_k \cdots E_1 A = I_n \implies A^{-1} = E_k \cdots E_1 \quad\text{and}\quad A = E_1^{-1} E_2^{-1} \cdots E_k^{-1}`,
          rule: 'Notice the reversed order: E₁⁻¹ sits leftmost in A, while Eₖ sits leftmost in A⁻¹.',
        },
      ],
      aiStarterPrompts: [
        String.raw`Why does left-multiplying by $E$ perform a row operation, and what happens if I multiply on the right instead?`,
        String.raw`How do I keep the factor order straight when writing $A = E_1^{-1} E_2^{-1} \cdots E_k^{-1}$?`,
        String.raw`Why does a row of zeros on the left of $[A \mid I]$ prove $A$ cannot be invertible?`,
      ],
      stage1Hook: {
        question:
          'How do we compute A⁻¹ for matrices larger than 2 × 2, and why does row-reducing [A | I] automatically produce the exact inverse?',
        narrative: String.raw`The $2 \times 2$ inverse formula works quickly in two dimensions, yet it does not scale directly to $3 \times 3$, $4 \times 4$, or larger matrices. Instead, every elementary row operation—scaling a row, swapping two rows, or adding a multiple of one row to another—can be recorded by multiplying $A$ on the **left** by a simple matrix $E$ called an **elementary matrix**.

Because every elementary row operation can be undone, every elementary matrix $E$ is invertible. If a sequence of row moves $E_1, \dots, E_k$ simplifies $A$ all the way to the identity matrix $I_n$, then applying those exact same row moves to $I_n$ computes $E_k \cdots E_1 I_n = A^{-1}$.

Adjoining $I_n$ beside $A$ in $[A \mid I_n]$ lets both matrices undergo every row step simultaneously until $[I_n \mid A^{-1}]$ appears.`,
        visualCaption:
          'Row operations act via left-multiplication by elementary matrices; tracking the same steps on I produces A⁻¹.',
        takeaway:
          'Elementary row moves correspond to invertible elementary matrices E acting on the left, turning [A | I] → [I | A⁻¹] into both an inversion algorithm and a factorization tool.',
      },
      stage2Theory: {
        sourcePdf: 'Anton Ch. 1 (§1.5, pp. 52–60)',
        items: [
          {
            badge: 'Definitions 1–2 & Theorems 1.5.1–1.5.2 (§1.5)',
            title: 'Elementary Matrices & Row Equivalence',
            formalStatement: String.raw`Two matrices $A$ and $B$ are **row equivalent** if one is obtained from the other by a finite sequence of elementary row operations. An $m \times m$ matrix $E$ is an **elementary matrix** if it is obtained from $I_m$ by performing a **single** elementary row operation.
- **Theorem 1.5.1:** Multiplying $A$ on the left by $E$ ($EA$) performs that exact row operation on $A$.
- **Theorem 1.5.2:** Every elementary matrix $E$ is invertible, and its inverse $E^{-1}$ is the elementary matrix corresponding to the inverse row operation.`,
            math: String.raw`E_1(R_2 + cR_1) = \begin{bmatrix} 1 & 0 \\ c & 1 \end{bmatrix},\qquad E_1^{-1} = \begin{bmatrix} 1 & 0 \\ -c & 1 \end{bmatrix}`,
            visualTranslation: String.raw`An elementary matrix $E$ acts as a stored row operation. To reverse $E$, simply undo that single row move on $I_m$.`,
          },
          {
            badge: 'Inversion & Factorization (Anton Thm 1.5.3, Eqs. 3–4)',
            title: 'Inversion Algorithm [A | I] → [I | A⁻¹] & Factoring A',
            formalStatement: String.raw`If $n \times n$ matrix $A$ can be row-reduced to $I_n$ via elementary operations $E_1, E_2, \dots, E_k$ (applied in that order), then
$$E_k \cdots E_2 E_1 A = I_n.$$
Multiplying on the right by $A^{-1}$ gives $A^{-1} = E_k \cdots E_2 E_1$, and inverting both sides gives the factorization into elementary matrices:
$$A = E_1^{-1} E_2^{-1} \cdots E_k^{-1}.$$
Practically, row-reduce $[A \mid I_n]$ toward RREF: if the left block reaches $I_n$, the right block equals $A^{-1}$; if a zero row appears on the left, $A$ is singular.`,
            math: String.raw`[A \mid I_n] \sim [I_n \mid E_k \cdots E_1 I_n] = [I_n \mid A^{-1}]`,
            visualTranslation: String.raw`Since $E_1$ hits $A$ first, $E_1^{-1}$ must act last when rebuilding $A$ from $I_n$—meaning $E_1^{-1}$ sits on the far left of the product.`,
          },
        ],
        examRadar: [
          {
            trapTitle: 'Pitfall #1: Reversed Product Order in A = E₁⁻¹···Eₖ⁻¹',
            detail: String.raw`While $A^{-1} = E_k \cdots E_1$ places the **last** step $E_k$ leftmost, factoring $A = E_1^{-1} \cdots E_k^{-1}$ places the **first** step's inverse $E_1^{-1}$ leftmost.`,
          },
          {
            trapTitle: 'Pitfall #2: Product of Two Elementary Matrices Need Not Be Elementary',
            detail: String.raw`By definition, an elementary matrix performs **one** row operation on $I$. For example, $\operatorname{diag}(2, 3)$ requires two row scalings on $I_2$ and is a product of two elementary matrices, not an elementary matrix itself.`,
          },
          {
            trapTitle: 'Pitfall #3: Non-Uniqueness of Elementary Factorizations',
            detail: String.raw`An invertible matrix has infinitely many factorizations into elementary matrices because different row-reduction paths work (and $I = E E^{-1}$ can always be inserted).`,
          },
        ],
      },
      stage3Walkthrough1: {
        title: 'Inverting a 3 × 3 Matrix via [A | I₃] → [I₃ | A⁻¹]',
        sourceRef: 'Anton §1.5 Example 4 (pp. 56–57)',
        difficulty: 'Foundational',
        problemStatement: String.raw`Find the inverse of $A = \begin{bmatrix} 1 & 2 & 3 \\ 2 & 5 & 3 \\ 1 & 0 & 8 \end{bmatrix}$ using row reduction.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Form the 3 × 6 Augmented Block [A | I₃]',
            narration: String.raw`Write $I_3$ immediately to the right of $A$:`,
            algebra: String.raw`\left[\begin{array}{ccc|ccc} 1&2&3 & 1&0&0 \\ 2&5&3 & 0&1&0 \\ 1&0&8 & 0&0&1 \end{array}\right]`,
            visualCue: 'Every row operation will apply across all 6 columns simultaneously.',
          },
          {
            stepNumber: 2,
            title: 'Clear Below Pivot 1 and Pivot 2',
            narration: String.raw`Perform $R_2 - 2R_1 \to R_2$ and $R_3 - R_1 \to R_3$, then eliminate below Row 2 with $R_3 + 2R_2 \to R_3$:`,
            algebra: String.raw`\sim \left[\begin{array}{ccc|ccc} 1&2&3 & 1&0&0 \\ 0&1&-3 & -2&1&0 \\ 0&-2&5 & -1&0&1 \end{array}\right] \sim \left[\begin{array}{ccc|ccc} 1&2&3 & 1&0&0 \\ 0&1&-3 & -2&1&0 \\ 0&0&-1 & -5&2&1 \end{array}\right]`,
            visualCue: 'All three diagonal positions on the left are nonzero, confirming A is invertible.',
          },
          {
            stepNumber: 3,
            title: 'Normalize Pivot 3 and Clear Upward to RREF',
            narration: String.raw`Scale $R_3$ by $-1$ to obtain $[0\;\;0\;\;1 \mid 5\;\;{-2}\;\;{-1}]$, then clear upward with $R_2 + 3R_3$, $R_1 - 3R_3$, and $R_1 - 2R_2$:`,
            algebra: String.raw`\sim \left[\begin{array}{ccc|ccc} 1&2&0 & -14&6&3 \\ 0&1&0 & 13&-5&-3 \\ 0&0&1 & 5&-2&-1 \end{array}\right] \sim \left[\begin{array}{ccc|ccc} 1&0&0 & -40&16&9 \\ 0&1&0 & 13&-5&-3 \\ 0&0&1 & 5&-2&-1 \end{array}\right]`,
            visualCue: 'Once the left half reaches I₃, the right half equals A⁻¹.',
            qa: {
              id: 'qa-1-5-s3',
              studentName: 'Aisha',
              studentInitials: 'AS',
              avatarColor: 'amber',
              question: String.raw`How can I quickly verify this $3 \times 3$ inverse without multiplying all $9$ entries?`,
              answer: String.raw`Check Row 1 of $A$ against Column 1 and Column 2 of $A^{-1}$: $(1, 2, 3)\cdot(-40, 13, 5) = -40 + 26 + 15 = 1$ and $(1, 2, 3)\cdot(16, -5, -2) = 16 - 10 - 6 = 0$. Checking one or two dot products catches almost every sign slip.`,
            },
          },
        ],
        finalSummary: String.raw`Row-reducing $[A \mid I_3] \to [I_3 \mid A^{-1}]$ yields $A^{-1} = \begin{bmatrix}-40&16&9\\13&-5&-3\\5&-2&-1\end{bmatrix}$.`,
      },
      stage4Walkthrough2: {
        title: 'Factoring A Into Elementary Matrices & Detecting Singularity',
        sourceRef: 'Anton §1.5 Example 5 & Factorization (pp. 55–58)',
        difficulty: 'Advanced',
        problemStatement: String.raw`**Part A:** Express $A = \begin{bmatrix} 1 & 2 \\ 3 & 4 \end{bmatrix}$ as a product of elementary matrices $A = E_1^{-1} E_2^{-1} E_3^{-1}$.
**Part B:** Determine whether $B = \begin{bmatrix} 1 & 6 & 4 \\ 2 & 4 & -1 \\ -1 & 2 & 5 \end{bmatrix}$ is invertible by reducing $[B \mid I_3]$.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Part A: Reduce A → I₂ While Recording E₁, E₂, E₃',
            narration: String.raw`Apply three row operations converting $A$ into $I_2$:
(1) $E_1$: $R_2 - 3R_1 \to R_2$; (2) $E_2$: $-\frac{1}{2}R_2 \to R_2$; (3) $E_3$: $R_1 - 2R_2 \to R_1$.`,
            algebra: String.raw`E_1 = \begin{bmatrix}1&0\\-3&1\end{bmatrix},\quad E_2 = \begin{bmatrix}1&0\\0&-1/2\end{bmatrix},\quad E_3 = \begin{bmatrix}1&-2\\0&1\end{bmatrix},\qquad E_3 E_2 E_1 A = I_2`,
            visualCue: 'Three elementary steps reduce A completely to I₂.',
          },
          {
            stepNumber: 2,
            title: 'Invert Each Eᵢ and Reverse Product Order',
            narration: String.raw`Use inverse row operations ($+3R_1$, $-2R_2$, $+2R_2$) and place $E_1^{-1}$ leftmost:`,
            algebra: String.raw`A = E_1^{-1} E_2^{-1} E_3^{-1} = \begin{bmatrix}1&0\\3&1\end{bmatrix}\begin{bmatrix}1&0\\0&-2\end{bmatrix}\begin{bmatrix}1&2\\0&1\end{bmatrix}`,
            visualCue: 'Check: multiplying E₂⁻¹E₃⁻¹ gives [1 2; 0 -2], and E₁⁻¹[1 2; 0 -2] equals [1 2; 3 4] = A.',
          },
          {
            stepNumber: 3,
            title: 'Part B: Watch a Zero Row Halt Inversion of B',
            narration: String.raw`Apply $R_2 - 2R_1$ and $R_3 + R_1$ to $B$, then add $R_2$ to $R_3$:`,
            algebra: String.raw`\begin{bmatrix} 1&6&4 \\ 2&4&-1 \\ -1&2&5 \end{bmatrix} \sim \begin{bmatrix} 1&6&4 \\ 0&-8&-9 \\ 0&8&9 \end{bmatrix} \sim \begin{bmatrix} 1&6&4 \\ 0&-8&-9 \\ 0&0&0 \end{bmatrix}`,
            visualCue: 'A zero row appears on the left, so B cannot reach I₃ and is singular.',
            qa: {
              id: 'qa-1-5-m3',
              studentName: 'Liam',
              studentInitials: 'LM',
              avatarColor: 'amber',
              question: String.raw`Once a zero row appears on the left of $[B \mid I_3]$, do we still need to clear upward?`,
              answer: String.raw`No. Any zero row on the left guarantees $\operatorname{rref}(B) \neq I_3$, so you can stop immediately and conclude $B$ is singular.`,
            },
          },
        ],
        finalSummary: String.raw`Forward steps $E_k \cdots E_1 A = I$ factor $A$ in reverse order $E_1^{-1}\cdots E_k^{-1}$, while a zero row in row reduction immediately detects singular matrices.`,
      },
      stage5Lab: {
        intro: 'Step through the Elementary Matrices & [A | I] Inversion workbench to trace how left-multiplying by E₁, E₂ transforms [A | I] into [I | A⁻¹].',
        challenges: [
          {
            id: 'c-1-5-a',
            title: 'Track Each Elementary Matrix Step',
            instruction: 'Click Step 1, Step 2, and Step 3 in order and watch the Left Multiplier E alongside [A | I].',
            revealInsight: 'Every row operation left-multiplies the entire augmented matrix by an elementary matrix E, turning [A | I] into [I | A⁻¹].',
          },
          {
            id: 'c-1-5-b',
            title: 'Read A⁻¹ Directly from the Right Block',
            instruction: 'Compare Step 3’s right-hand block against the product E₂ E₁.',
            revealInsight: 'Because E₂ E₁ A = I₂, the accumulated product E₂ E₁ recorded in the right block IS A⁻¹.',
          },
        ],
      },
      quickRecall: [
        {
          id: 'qr-pre2-2',
          tag: 'Elementary Matrix Factorization Order',
          sourceRef: 'Anton §1.5 Eq. (3)–(4)',
          prompt: String.raw`To reduce a $2\times 2$ invertible matrix $A$ to $I_2$, you first swap Rows $1$ and $2$ ($E_1$), then add $4R_1$ to $R_2$ ($E_2$). Which expression equals $A$ itself?`,
          options: [
            { label: 'A', text: String.raw`$\begin{bmatrix}0&1\\1&0\end{bmatrix}\begin{bmatrix}1&0\\-4&1\end{bmatrix}$` },
            { label: 'B', text: String.raw`$\begin{bmatrix}1&0\\-4&1\end{bmatrix}\begin{bmatrix}0&1\\1&0\end{bmatrix}$` },
            { label: 'C', text: String.raw`$\begin{bmatrix}0&1\\1&0\end{bmatrix}\begin{bmatrix}1&0\\4&1\end{bmatrix}$` },
            { label: 'D', text: String.raw`$\begin{bmatrix}1&0\\4&1\end{bmatrix}\begin{bmatrix}0&1\\1&0\end{bmatrix}$` },
            { label: 'E', text: String.raw`$\begin{bmatrix}0&1\\-4&1\end{bmatrix}$` },
          ],
          correct: 'A',
          hint: String.raw`Since $E_2 E_1 A = I$, we have $A = E_1^{-1} E_2^{-1}$, where a row swap is its own inverse and $(R_2+4R_1)^{-1} = R_2 - 4R_1$.`,
          solution: String.raw`From $E_2 E_1 A = I$, inverting gives $A = E_1^{-1} E_2^{-1}$. Here $E_1^{-1} = \begin{bmatrix}0&1\\1&0\end{bmatrix}$ and $E_2^{-1} = \begin{bmatrix}1&0\\-4&1\end{bmatrix}$, placing $E_1^{-1}$ leftmost (Choice A).`,
        },
        {
          id: 'qr-1-5-2',
          tag: 'Inverse of an Elementary Matrix',
          sourceRef: 'Anton §1.5 Table 1',
          prompt: String.raw`Let $E = \begin{bmatrix} 1 & 0 & 0 \\ 0 & 1 & 0 \\ 0 & -5 & 1 \end{bmatrix}$. What row operation does $EA$ perform, and what is $E^{-1}$?`,
          options: [
            { label: 'A', text: String.raw`Adds $-5R_2$ to $R_3$; $E^{-1} = \begin{bmatrix} 1 & 0 & 0 \\ 0 & 1 & 0 \\ 0 & 5 & 1 \end{bmatrix}$` },
            { label: 'B', text: String.raw`Adds $-5R_3$ to $R_2$; $E^{-1} = \begin{bmatrix} 1 & 0 & 0 \\ 0 & 1 & 5 \\ 0 & 0 & 1 \end{bmatrix}$` },
            { label: 'C', text: String.raw`Scales $R_3$ by $-5$; $E^{-1} = \begin{bmatrix} 1 & 0 & 0 \\ 0 & 1 & 0 \\ 0 & -1/5 & 1 \end{bmatrix}$` },
            { label: 'D', text: String.raw`Adds $-5R_2$ to $R_3$; $E^{-1} = E$` },
            { label: 'E', text: String.raw`Adds $5R_2$ to $R_3$; $E^{-1} = \begin{bmatrix} 1 & 0 & 0 \\ 0 & 1 & 0 \\ 0 & 5 & 1 \end{bmatrix}$` },
          ],
          correct: 'A',
          hint: String.raw`Compare $E$ to $I_3$: $-5$ sits in Row $3$, Column $2$.`,
          solution: String.raw`$E$ is obtained from $I_3$ by adding $-5R_2$ to $R_3$. The inverse operation adds $+5R_2$ to $R_3$, placing $+5$ in the $(3,2)$ entry.`,
        },
        {
          id: 'qr-1-5-3',
          tag: 'Elementary Matrix True/False',
          sourceRef: 'Anton §1.5 TF(a)–(g)',
          prompt: String.raw`Which statement about elementary matrices is **FALSE**?`,
          options: [
            { label: 'A', text: String.raw`Every elementary matrix is invertible` },
            { label: 'B', text: String.raw`The inverse of an elementary matrix is an elementary matrix` },
            { label: 'C', text: String.raw`The product of two elementary matrices is always an elementary matrix` },
            { label: 'D', text: String.raw`If $A$ and $B$ are row equivalent and $A$ is invertible, then $B$ is invertible` },
            { label: 'E', text: String.raw`If $A$ is invertible, it can be factored into elementary matrices` },
          ],
          correct: 'C',
          hint: String.raw`Consider multiplying two row-scaling matrices such as $\operatorname{diag}(2, 1)\operatorname{diag}(1, 3)$.`,
          solution: String.raw`The product of two elementary matrices represents two row operations and generally differs from $I_n$ by more than a single operation (for example $\operatorname{diag}(2, 3)$), so it need not be an elementary matrix itself.`,
        },
        {
          id: 'qr-1-5-4',
          tag: 'Inversion Algorithm Singularity Check',
          sourceRef: 'Anton §1.5 Ex. 5',
          prompt: String.raw`While reducing $[A \mid I_3]$, you obtain $\left[\begin{array}{ccc|ccc} 1 & -2 & 1 & 1 & 0 & 0 \\ 0 & 1 & 3 & -2 & 1 & 0 \\ 0 & 0 & 0 & 4 & -1 & 1 \end{array}\right]$. What can you conclude immediately?`,
          options: [
            { label: 'A', text: String.raw`Row 3 of $A^{-1}$ is $[4, -1, 1]$` },
            { label: 'B', text: String.raw`$A$ is singular (not invertible)` },
            { label: 'C', text: String.raw`$A\mathbf{x} = \mathbf{0}$ has only the trivial solution` },
            { label: 'D', text: String.raw`Swap Row 2 and Row 3 to continue finding $A^{-1}$` },
            { label: 'E', text: String.raw`$A\mathbf{x} = \mathbf{b}$ is consistent for every $\mathbf{b} \in \mathbb{R}^3$` },
          ],
          correct: 'B',
          hint: String.raw`Look at the left $3 \times 3$ block: can any row operations create a third pivot in Row 3?`,
          solution: String.raw`A row of zeros on the left side makes $\operatorname{rref}(A) \neq I_3$, proving immediately that $A$ is singular and cannot be inverted.`,
        },
      ],
    },

    // =========================================================================
    // 1.6 INVERTIBILITY & SPECIAL MATRICES (§1.6–1.7)
    // =========================================================================
    {
      id: 'lec-1-6',
      unitId: 'unit-1-matrices',
      numberLabel: '1.6',
      sectionRef: '1.6',
      antonSectionRef: 'Anton 11th ed. §1.6–1.7',
      referencePdf: 'ch1-systems-matrices.pdf (Anton §1.6–1.7, pp. 61–74)',
      title: 'Invertibility & Special Matrices',
      bigIdea:
        'For a square n × n matrix A, invertibility, trivial Ax = 0, RREF = Iₙ, and universal consistency are logically equivalent—while diagonal, triangular, and symmetric matrices preserve structure under inversion.',
      flowType: 'rules-first',
      visualizerId: 'special-matrices',
      quickFormulas: [
        {
          label: 'Equivalence Theorem for Square Matrices (Thm 1.6.4)',
          math: String.raw`A \text{ invertible} \iff A\mathbf{x}=\mathbf{0} \text{ trivial only} \iff \operatorname{rref}(A)=I_n \iff A = E_1\cdots E_k \iff A\mathbf{x}=\mathbf{b} \text{ consistent }\forall\mathbf{b}`,
          rule: 'For square matrices of the same size: AB = Iₙ automatically implies BA = Iₙ, and AB invertible implies both A and B are invertible.',
        },
        {
          label: 'Diagonal Matrix Rules',
          math: String.raw`D = \operatorname{diag}(d_1,\dots,d_n),\quad D^k = \operatorname{diag}(d_1^k,\dots,d_n^k),\quad D^{-1} = \operatorname{diag}(1/d_1,\dots,1/d_n) \;(\text{iff all } d_i \neq 0)`,
          rule: 'Left-multiplying DA scales rows of A by dᵢ; right-multiplying AD scales columns of A by dᵢ.',
        },
        {
          label: 'Triangular Matrix Laws (Thm 1.7.1)',
          math: String.raw`U^T \text{ is } L,\qquad U_1 U_2 \text{ is } U,\qquad U \text{ invertible} \iff \text{all } u_{ii} \neq 0,\qquad U^{-1} \text{ is } U`,
          rule: 'Inverting a triangular matrix preserves its triangle of zeros on the exact same side.',
        },
        {
          label: 'Symmetric Matrix Laws (Thms 1.7.2–1.7.5)',
          math: String.raw`A = A^T,\qquad AB \text{ symmetric} \iff AB = BA,\qquad (A^{-1})^T = A^{-1},\qquad (A^TA)^T = A^TA`,
          rule: 'Products of two symmetric matrices are symmetric if and only if they commute (AB = BA).',
        },
      ],
      aiStarterPrompts: [
        String.raw`Why does $AB = I_n$ automatically guarantee $BA = I_n$ for square matrices, yet fail for rectangular matrices?`,
        String.raw`Why is the product $AB$ of two symmetric matrices symmetric only when $AB = BA$?`,
        String.raw`Give a counterexample showing that $A^2$ symmetric does not force $A$ to be symmetric.`,
      ],
      stage1Hook: {
        question:
          'How can one single property connect six different questions about a square matrix, and why do diagonal, triangular, and symmetric matrices simplify computation?',
        narrative: String.raw`For a square $n \times n$ matrix $A$, six seemingly distinct questions—invertibility, trivial solutions to $A\mathbf{x} = \mathbf{0}$, whether $\operatorname{rref}(A) = I_n$, factoring into elementary matrices, existence of solutions for every $\mathbf{b}$, and uniqueness—are logically locked together. Establishing any one immediately settles all six.

Alongside that equivalence theorem, three structured matrix families govern much of linear algebra: **diagonal** matrices (which act by scaling rows from the left or columns from the right), **upper and lower triangular** matrices (whose zero triangle stays intact under products and inverses), and **symmetric** matrices ($A^T = A$).

Notice one subtle rule for symmetric matrices: sums and scalar multiples stay symmetric, yet the product $AB$ of two symmetric matrices is symmetric **if and only if** $AB = BA$.`,
        visualCaption:
          'Inspect diagonal, upper triangular, and symmetric (Aᵀ = A) matrices to see how zero zones and mirrored off-diagonal entries simplify powers, inverses, and determinants.',
        takeaway:
          'Square invertibility unites existence, uniqueness, trivial null space, and RREF = Iₙ, while triangular and symmetric structures preserve key properties under operations.',
      },
      stage2Theory: {
        sourcePdf: 'Anton Ch. 1 (§1.6–1.7, pp. 61–74)',
        items: [
          {
            badge: 'Equivalence Theorem (Anton Theorems 1.6.1–1.6.5)',
            title: 'One-Sided Inverses & Equivalent Invertibility Conditions',
            formalStatement: String.raw`For any **$n\times n$ square matrix $A$**, the following statements are equivalent (**Theorem 1.6.4**):
(a) $A$ is invertible; (b) $A\mathbf{x}=\mathbf{0}$ has only the trivial solution; (c) $\operatorname{rref}(A) = I_n$; (d) $A$ is a product of elementary matrices; (e) $A\mathbf{x}=\mathbf{b}$ is consistent for every $\mathbf{b}\in\mathbb{R}^n$; (f) $A\mathbf{x}=\mathbf{b}$ has a unique solution for every $\mathbf{b}\in\mathbb{R}^n$.
- **Theorem 1.6.3:** For square $A, B$ of the same size, $AB = I_n \iff BA = I_n \iff B = A^{-1}$.
- **Theorem 1.6.5:** For square $A, B$ of the same size, $AB$ is invertible iff both $A$ and $B$ are invertible.`,
            math: String.raw`\text{Square } A, B:\;\; AB = I_n \implies BA = I_n,\qquad AB \text{ invertible} \iff A, B \text{ both invertible}`,
            visualTranslation: String.raw`On a square grid, losing no dimension ($r = n$) forces both one-to-one uniqueness and onto coverage of the entire space $\mathbb{R}^n$.`,
          },
          {
            badge: 'Special Matrices (Anton Theorems 1.7.1–1.7.5)',
            title: 'Diagonal, Triangular & Symmetric Matrices',
            formalStatement: String.raw`- **Triangular (Thm 1.7.1):** Transpose swaps upper $\leftrightarrow$ lower; products stay upper (resp. lower); a triangular matrix is invertible **iff** every main diagonal entry is nonzero; the inverse of an upper (resp. lower) triangular matrix remains upper (resp. lower) triangular.
- **Symmetric ($A^T = A$):** Sums $A \pm B$, scalar multiples $kA$, and inverses $A^{-1}$ remain symmetric. By **Theorem 1.7.3**, the product $AB$ of symmetric matrices is symmetric **iff $AB = BA$**.
- **Normal Products:** For any $m \times n$ matrix $A$, $A^T A$ ($n \times n$) and $AA^T$ ($m \times m$) are always symmetric.`,
            math: String.raw`(AB)^T = B^T A^T = BA \qquad (\text{when } A=A^T,\; B=B^T)`,
            visualTranslation: String.raw`Transposing $AB$ flips the order of symmetric factors to $BA$, matching $AB$ precisely when the matrices commute.`,
          },
        ],
        examRadar: [
          {
            trapTitle: 'Pitfall #1: Applying Square Theorems to Rectangular Matrices',
            detail: String.raw`If $A$ is $2 \times 3$ and $B$ is $3 \times 2$, $AB = I_2$ can hold even though neither $A$ nor $B$ is invertible (and $BA \neq I_3$). Theorems 1.6.3 and 1.6.5 strictly require square matrices.`,
          },
          {
            trapTitle: 'Pitfall #2: Symmetric + Upper Triangular Forces Diagonal',
            detail: String.raw`If $A$ is both symmetric and upper triangular, all entries below and above the diagonal must equal $0$, forcing $A$ to be diagonal. Conversely, $A^2$ symmetric does not imply $A$ symmetric (consider $A = \begin{bmatrix}0&1\\0&0\end{bmatrix}$).`,
          },
          {
            trapTitle: 'Pitfall #3: Negative Diagonal Entries Are Invertible',
            detail: String.raw`A diagonal or triangular matrix is invertible iff all diagonal entries are **nonzero**, not necessarily positive. For instance, $\operatorname{diag}(2, -3, 5)$ is invertible.`,
          },
        ],
      },
      stage3Walkthrough1: {
        title: 'Consistency Conditions on b for a Singular System',
        sourceRef: 'Anton §1.6 Examples 3 & 4 (pp. 65–66)',
        difficulty: 'Foundational',
        problemStatement: String.raw`Find the exact condition that $b_1, b_2, b_3$ must satisfy for the system below to be consistent:
$$\begin{cases} x_1 + x_2 + 2x_3 = b_1 \\ x_1 \phantom{+ x_2} + x_3 = b_2 \\ 2x_1 + x_2 + 3x_3 = b_3 \end{cases}$$`,
        steps: [
          {
            stepNumber: 1,
            title: 'Form Symbolic Augmented Matrix [A | b]',
            narration: String.raw`Notice Row 3 equals Row 1 + Row 2 on the left, so $\operatorname{rref}(A)$ cannot reach $I_3$. Keep $b_1, b_2, b_3$ symbolic during reduction:`,
            algebra: String.raw`\left[\begin{array}{ccc|c} 1&1&2 & b_1 \\ 1&0&1 & b_2 \\ 2&1&3 & b_3 \end{array}\right]`,
            visualCue: 'Consistent vectors b must satisfy the exact same dependency as the rows of A.',
          },
          {
            stepNumber: 2,
            title: 'Reduce Coefficient Columns to Row Echelon Form',
            narration: String.raw`Apply $R_2 - R_1$ and $R_3 - 2R_1$, scale $R_2$ by $-1$, and add $R_2$ to $R_3$:`,
            algebra: String.raw`\sim \left[\begin{array}{ccc|c} 1&1&2 & b_1 \\ 0&1&1 & b_1 - b_2 \\ 0&-1&-1 & b_3 - 2b_1 \end{array}\right] \sim \left[\begin{array}{ccc|c} 1&1&2 & b_1 \\ 0&1&1 & b_1 - b_2 \\ 0&0&0 & b_3 - b_1 - b_2 \end{array}\right]`,
            visualCue: 'Row 3 becomes [0 0 0 | b₃ - b₁ - b₂].',
          },
          {
            stepNumber: 3,
            title: 'Read Off the Consistency Plane',
            narration: String.raw`To prevent a contradiction $0 = c \neq 0$, the right-hand side of Row 3 must vanish:`,
            algebra: String.raw`b_3 - b_1 - b_2 = 0 \iff b_3 = b_1 + b_2`,
            visualCue: 'Only vectors b lying on the plane b₃ = b₁ + b₂ admit solutions.',
            qa: {
              id: 'qa-1-6-s3',
              studentName: 'Liam',
              studentInitials: 'LM',
              avatarColor: 'amber',
              question: String.raw`How does Theorem 1.6.4 link this result to invertibility?`,
              answer: String.raw`Because $A\mathbf{x} = \mathbf{b}$ fails consistency for vectors like $\mathbf{b} = (1, 1, 5)^T$, condition (e) of Theorem 1.6.4 fails, proving $A$ is singular and $A\mathbf{x} = \mathbf{0}$ has nontrivial solutions.`,
            },
          },
        ],
        finalSummary: String.raw`A zero row in row echelon form leaves an algebraic consistency equation on $\mathbf{b}$, confirming $A$ is singular whenever some $\mathbf{b}$ fails it.`,
      },
      stage4Walkthrough2: {
        title: 'Simultaneous Systems [A | b₁ | b₂] & Symmetric Transpose Proofs',
        sourceRef: 'Anton §1.6 Ex. 2 & §1.7 TF/Proofs (pp. 62, 71–74)',
        difficulty: 'Advanced',
        problemStatement: String.raw`**Part A:** Solve $A\mathbf{x} = \mathbf{b}_1$ and $A\mathbf{x} = \mathbf{b}_2$ simultaneously for $A = \begin{bmatrix} 1 & 2 \\ 3 & 7 \end{bmatrix}$, $\mathbf{b}_1 = \begin{bmatrix} 1 \\ 2 \end{bmatrix}$, and $\mathbf{b}_2 = \begin{bmatrix} 3 \\ -1 \end{bmatrix}$.
**Part B:** Let $A, B$ be symmetric $n \times n$ matrices ($A^T = A$, $B^T = B$). Determine whether $M = A^3 B - B A^3$ is always symmetric, skew-symmetric ($M^T = -M$), or neither.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Part A: Reduce [A | b₁ | b₂] Simultaneously',
            narration: String.raw`Apply $R_2 - 3R_1 \to R_2$ and then $R_1 - 2R_2 \to R_1$ across all columns:`,
            algebra: String.raw`\left[\begin{array}{cc|c|c} 1&2 & 1 & 3 \\ 3&7 & 2 & -1 \end{array}\right] \sim \left[\begin{array}{cc|c|c} 1&2 & 1 & 3 \\ 0&1 & -1 & -10 \end{array}\right] \sim \left[\begin{array}{cc|c|c} 1&0 & 3 & 23 \\ 0&1 & -1 & -10 \end{array}\right]`,
            visualCue: 'Both systems solve in one pass: x₁ = (3, -1)ᵀ and x₂ = (23, -10)ᵀ.',
          },
          {
            stepNumber: 2,
            title: 'Part B: Compute Mᵀ Using Transpose Reversal',
            narration: String.raw`First note $(A^3)^T = (A^T)^3 = A^3$. Now transpose $M = A^3 B - B A^3$ term by term:`,
            algebra: String.raw`M^T = (A^3 B)^T - (B A^3)^T = B^T (A^3)^T - (A^3)^T B^T = B A^3 - A^3 B = -(A^3 B - B A^3) = -M`,
            visualCue: 'Because Mᵀ = -M identically, M is always skew-symmetric.',
            qa: {
              id: 'qa-1-6-m2',
              studentName: 'Maya',
              studentInitials: 'MY',
              avatarColor: 'amber',
              question: String.raw`Why does $(A^3)^T = A^3$ hold without assuming anything commutes?`,
              answer: String.raw`Because all factors in $A \cdot A \cdot A$ are identical, $(AAA)^T = A^T A^T A^T = AAA = A^3$. Any power $A^k$ of a symmetric matrix stays symmetric.`,
            },
          },
        ],
        finalSummary: String.raw`Stacking multiple right-hand sides $[A \mid \mathbf{b}_1 \mid \mathbf{b}_2]$ solves systems simultaneously, and transpose proofs on symmetric matrices rely on $(XY)^T = Y^T X^T$.`,
      },
      stage5Lab: {
        intro: 'Use the Structured Matrix Inspector to compare Diagonal, Upper Triangular, and Symmetric matrices and their algebraic shortcuts.',
        challenges: [
          {
            id: 'c-1-6-a',
            title: 'Compare Diagonal, Triangular, and Symmetric Patterns',
            instruction: 'Switch between "Diagonal", "Upper Triangular", and "Symmetric (Aᵀ = A)" and inspect the highlighted diagonal and off-diagonal entries.',
            revealInsight: 'Diagonal and triangular determinants are just the product of main-diagonal entries, while symmetric matrices mirror across the diagonal (aᵢⱼ = aⱼᵢ).',
          },
        ],
      },
      quickRecall: [
        {
          id: 'qr-pre3-1',
          tag: 'Square Equivalence Theorem',
          sourceRef: 'Anton §1.6 Thms 1.6.3–1.6.5',
          prompt: String.raw`Suppose $A$ and $B$ are $n\times n$ square matrices and $AB$ is invertible. Which statement could be **FALSE**?`,
          options: [
            { label: 'A', text: String.raw`Both $A$ and $B$ are invertible` },
            { label: 'B', text: String.raw`$BA$ is invertible` },
            { label: 'C', text: String.raw`$\operatorname{rref}(A) = I_n$` },
            { label: 'D', text: String.raw`$A + B$ is invertible` },
            { label: 'E', text: String.raw`$B\mathbf{x} = \mathbf{0}$ has only the trivial solution` },
          ],
          correct: 'D',
          hint: String.raw`Test $A = I_n$ and $B = -I_n$: $AB = -I_n$ is invertible, yet what is $A + B$?`,
          solution: String.raw`If $A = I_n$ and $B = -I_n$, then $AB = -I_n$ is invertible, while $A + B = 0_{n\times n}$ is singular. Choices A, B, C, and E all follow from Theorems 1.6.4 and 1.6.5.`,
        },
        {
          id: 'qr-pre3-2',
          tag: 'Symmetric & Triangular Rules',
          sourceRef: 'Anton §1.7 TF',
          prompt: String.raw`How many of the following four statements are **ALWAYS TRUE**?
1. If $A$ and $B$ are symmetric $n\times n$ matrices, then $AB$ is symmetric.
2. If $A$ is both symmetric and upper triangular, then $A$ is diagonal.
3. For any $m\times n$ matrix $A$, $A^T A$ is symmetric.
4. If $A$ is lower triangular and invertible, then $A^{-1}$ is lower triangular.`,
          options: [
            { label: 'A', text: String.raw`$1$` },
            { label: 'B', text: String.raw`$2$` },
            { label: 'C', text: String.raw`$3$` },
            { label: 'D', text: String.raw`$4$` },
            { label: 'E', text: String.raw`$0$` },
          ],
          correct: 'C',
          hint: String.raw`Statement (1) holds only when $AB = BA$. Check (2), (3), and (4).`,
          solution: String.raw`Exactly $3$ statements are always true: (2) symmetric and upper triangular forces off-diagonal zeros on both sides; (3) $(A^T A)^T = A^T A$; (4) Theorem 1.7.1(d) preserves lower triangularity under inversion.`,
        },
        {
          id: 'qr-pre3-3',
          tag: 'Diagonal Matrix Scaling',
          sourceRef: 'Anton §1.7',
          prompt: String.raw`Let $D = \operatorname{diag}(2, -3)$ and $A = \begin{bmatrix} a & b \\ c & d \end{bmatrix}$. What are $DA$ and $AD$?`,
          options: [
            { label: 'A', text: String.raw`$DA = \begin{bmatrix}2a&2b\\-3c&-3d\end{bmatrix}$ and $AD = \begin{bmatrix}2a&-3b\\2c&-3d\end{bmatrix}$` },
            { label: 'B', text: String.raw`$DA = \begin{bmatrix}2a&-3b\\2c&-3d\end{bmatrix}$ and $AD = \begin{bmatrix}2a&2b\\-3c&-3d\end{bmatrix}$` },
            { label: 'C', text: String.raw`Both equal $\begin{bmatrix}2a&2b\\-3c&-3d\end{bmatrix}$` },
            { label: 'D', text: String.raw`$DA = \begin{bmatrix}2a&0\\0&-3d\end{bmatrix}$` },
            { label: 'E', text: String.raw`$AD = \begin{bmatrix}2a&-3b\\-3c&2d\end{bmatrix}$` },
          ],
          correct: 'A',
          hint: String.raw`Diagonal on the left scales rows; diagonal on the right scales columns.`,
          solution: String.raw`Left-multiplying $DA$ multiplies Row 1 by $2$ and Row 2 by $-3$, while right-multiplying $AD$ multiplies Column 1 by $2$ and Column 2 by $-3$.`,
        },
        {
          id: 'qr-pre3-4',
          tag: 'Invertibility Equivalence',
          sourceRef: 'Anton §1.6 TF(f)',
          prompt: String.raw`Let $A$ be $n\times n$. Which condition is equivalent to the equation $A\mathbf{x} = 4\mathbf{x}$ having a **nontrivial** solution $\mathbf{x} \neq \mathbf{0}$?`,
          options: [
            { label: 'A', text: String.raw`$\operatorname{rref}(A - 4I) = I_n$` },
            { label: 'B', text: String.raw`$A - 4I$ is not invertible` },
            { label: 'C', text: String.raw`$A$ must equal $4I_n$` },
            { label: 'D', text: String.raw`$(A - 4I)\mathbf{x} = \mathbf{b}$ is consistent for all $\mathbf{b} \in \mathbb{R}^n$` },
            { label: 'E', text: String.raw`$A$ is singular` },
          ],
          correct: 'B',
          hint: String.raw`Rewrite $A\mathbf{x} = 4\mathbf{x}$ as $(A - 4I)\mathbf{x} = \mathbf{0}$ and apply Theorem 1.6.4.`,
          solution: String.raw`Since $A\mathbf{x} = 4\mathbf{x} \iff (A - 4I)\mathbf{x} = \mathbf{0}$, a nontrivial solution exists iff $(A - 4I)\mathbf{x} = \mathbf{0}$ does not have only the trivial solution, which holds iff $A - 4I$ is not invertible.`,
        },
      ],
    },
  ],
  summary: {
    unitId: 'unit-1-matrices',
    title: 'Unit 1 Summary: Linear Systems & Matrices',
    subtitle: 'Row reduction, matrix arithmetic, inverses, elementary matrices, equivalence criteria, and special structures.',
    cheatSheet: [
      {
        heading: 'Systems & Gaussian Elimination',
        formula: String.raw`A\mathbf{x}=\mathbf{0}\;\; (n\text{ vars}, r\text{ pivots}) \implies n - r \text{ free vars}`,
        points: [
          String.raw`Every linear system has $0, 1,$ or $\infty$ solutions; $[0\dots 0 \mid c\neq 0]$ marks inconsistency.`,
          String.raw`RREF is unique for every matrix; REF is not unique. Scaling a row by $0$ is invalid.`,
          String.raw`$n > m$ guarantees infinitely many nontrivial solutions only for homogeneous $A\mathbf{x}=\mathbf{0}$.`,
        ],
      },
      {
        heading: 'Matrix Arithmetic, Block Views & Trace',
        formula: String.raw`\text{Col } j(AB) = A\mathbf{b}_j,\qquad (AB)^T = B^T A^T,\qquad \operatorname{tr}(AB) = \operatorname{tr}(BA)`,
        points: [
          String.raw`Non-commutative: $AB \neq BA$ in general, and $AB = 0$ can occur with $A, B \neq 0$.`,
          String.raw`$(A+B)^2 = A^2 + AB + BA + B^2$; constant terms in matrix polynomials $p(A)$ carry $I_n$.`,
          String.raw`Trace is defined only for square matrices and satisfies $\operatorname{tr}(A^T) = \operatorname{tr}(A)$.`,
        ],
      },
      {
        heading: 'Inverses & Elementary Matrices',
        formula: String.raw`(AB)^{-1} = B^{-1}A^{-1},\qquad E_k\cdots E_1 A = I_n \implies A = E_1^{-1}\cdots E_k^{-1}`,
        points: [
          String.raw`Row-reduce $[A \mid I_n] \to [I_n \mid A^{-1}]$; a zero row on the left means $A$ is singular.`,
          String.raw`Every elementary matrix $E$ is invertible, and left-multiplication $EA$ executes the row operation on $A$.`,
        ],
      },
      {
        heading: 'Equivalences & Special Matrices',
        formula: String.raw`\text{Square } A:\;\; A\text{ invertible} \iff A\mathbf{x}=\mathbf{0}\text{ trivial only} \iff \operatorname{rref}(A)=I_n`,
        points: [
          String.raw`For square matrices, $AB = I_n \implies BA = I_n$ and $AB$ invertible $\implies A, B$ both invertible.`,
          String.raw`Triangular matrix is invertible iff all diagonal entries are nonzero; inverse keeps the same zero triangle.`,
          String.raw`Symmetric ($A^T = A$): $A^T A$ is always symmetric; $AB$ is symmetric iff $AB = BA$.`,
        ],
      },
    ],
    mcqs: [
      {
        id: 'sum-pre-1',
        unitId: 'unit-1-matrices',
        tag: 'Systems & Invertibility',
        sourceRef: 'Anton §1.2 & §1.6',
        prompt: String.raw`Let $A$ be a $5 \times 5$ matrix such that $A\mathbf{x} = \mathbf{b}_0$ has **infinitely many solutions** for one specific vector $\mathbf{b}_0 \in \mathbb{R}^5$. Which statement MUST be **TRUE**?`,
        options: [
          { label: 'A', text: String.raw`$\det(A) = 0$ and $A\mathbf{x} = \mathbf{0}$ has infinitely many nontrivial solutions` },
          { label: 'B', text: String.raw`$A\mathbf{x} = \mathbf{b}$ is consistent for every $\mathbf{b} \in \mathbb{R}^5$` },
          { label: 'C', text: String.raw`$\operatorname{rref}(A) = I_5$` },
          { label: 'D', text: String.raw`$A$ can be expressed as a product of elementary matrices` },
          { label: 'E', text: String.raw`$A^T$ is invertible` },
        ],
        correct: 'A',
        hint: String.raw`If $A$ were invertible, Theorem 1.6.4(f) would force $A\mathbf{x} = \mathbf{b}_0$ to have a unique solution.`,
        solution: String.raw`By Theorem 1.6.4, since $A\mathbf{x} = \mathbf{b}_0$ does not have a unique solution, $A$ cannot be invertible. Hence $\det(A) = 0$, $\operatorname{rref}(A) \neq I_5$, and $A\mathbf{x}=\mathbf{0}$ has nontrivial solutions.`,
      },
      {
        id: 'sum-pre-3',
        unitId: 'unit-1-matrices',
        tag: 'Triangular Inverses',
        sourceRef: 'Anton §1.7 & §2.1',
        prompt: String.raw`Let $U$ be an invertible $3\times 3$ **upper triangular** matrix with diagonal entries $(2, -1, 5)$. Which statement about $U^{-1}$ is **TRUE**?`,
        options: [
          { label: 'A', text: String.raw`$U^{-1}$ is lower triangular with $\det(U^{-1}) = -10$` },
          { label: 'B', text: String.raw`$U^{-1}$ is upper triangular with diagonal entries $(1/2, -1, 1/5)$` },
          { label: 'C', text: String.raw`$U^{-1}$ is symmetric with diagonal entries $(1/2, -1, 1/5)$` },
          { label: 'D', text: String.raw`$U^{-1}$ is upper triangular with diagonal entries $(-2, 1, -5)$` },
          { label: 'E', text: String.raw`$U$ is not invertible because $-1 < 0$` },
        ],
        correct: 'B',
        hint: String.raw`Theorem 1.7.1(d) states that $U^{-1}$ stays upper triangular, and diagonal entries invert directly.`,
        solution: String.raw`By Theorem 1.7.1(d), $U^{-1}$ remains upper triangular, and its diagonal entries are the reciprocals $(1/2, -1, 1/5)$ of the diagonal entries of $U$.`,
      },
      {
        id: 'sum-pre-4',
        unitId: 'unit-1-matrices',
        tag: 'Symmetric Commutation',
        sourceRef: 'Anton §1.4 & §1.7',
        prompt: String.raw`Suppose $A$ and $B$ are invertible $n\times n$ **symmetric** matrices. When is $(AB)^{-1}$ guaranteed to be symmetric?`,
        options: [
          { label: 'A', text: String.raw`Always, for all symmetric invertible $A, B$` },
          { label: 'B', text: String.raw`If and only if $AB = BA$` },
          { label: 'C', text: String.raw`If and only if $\det(A) = \det(B)$` },
          { label: 'D', text: String.raw`Never, unless $A = B = I_n$` },
          { label: 'E', text: String.raw`If and only if $A$ and $B$ are upper triangular` },
        ],
        correct: 'B',
        hint: String.raw`Theorem 1.7.4 says $M^{-1}$ is symmetric iff $M$ is symmetric, and Theorem 1.7.3 governs symmetric products.`,
        solution: String.raw`Because $AB$ is invertible, $(AB)^{-1}$ is symmetric iff $AB$ itself is symmetric (since $((AB)^{-1})^T = ((AB)^T)^{-1}$). By Theorem 1.7.3, symmetric $A$ and $B$ yield a symmetric product $AB$ if and only if $AB = BA$.`,
      },
      {
        id: 'sum-pre-5',
        unitId: 'unit-1-matrices',
        tag: 'Matrix Algebra & Inverse Equations',
        sourceRef: 'Anton §1.4–1.5',
        prompt: String.raw`Let $A, B, C$ be invertible $n \times n$ matrices satisfying $A X B^T = C$. What is $X$?`,
        options: [
          { label: 'A', text: String.raw`$A^{-1} C (B^{-1})^T$` },
          { label: 'B', text: String.raw`$C A^{-1} (B^T)^{-1}$` },
          { label: 'C', text: String.raw`$(B^{-1})^T C A^{-1}$` },
          { label: 'D', text: String.raw`$A^{-1} C B^T$` },
          { label: 'E', text: String.raw`$A C B^{-1}$` },
        ],
        correct: 'A',
        hint: String.raw`Multiply on the left by $A^{-1}$ and on the right by $(B^T)^{-1} = (B^{-1})^T$.`,
        solution: String.raw`Multiplying $A X B^T = C$ on the left by $A^{-1}$ gives $X B^T = A^{-1} C$. Then multiplying on the right by $(B^T)^{-1} = (B^{-1})^T$ isolates $X = A^{-1} C (B^{-1})^T$.`,
      },
    ],
  },
};
