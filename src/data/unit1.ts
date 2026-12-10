import { UnitData } from '../types/curriculum';

export const UNIT_1: UnitData = {
  id: 'unit-1',
  number: 6,
  title: 'Eigenvalues & Diagonalization',
  shortTitle: 'Eigenvalues & Diag.',
  overviewDescription:
    'Eigenvalues, eigenspaces, diagonalization, matrix powers, and Markov chains.',
  sections: '§5.1, §5.2, §5.5',
  accent: 'cyan',
  lectures: [
    {
      id: 'lec-14-15',
      unitId: 'unit-1',
      numberLabel: '6.1',
      sectionRef: '§5.1',
      referencePdf: 'ch5-eigenvalues-markov.pdf (§5.1, pp. 291–302)',
      title: 'Eigenvalues & Eigenvectors',
      bigIdea:
        'When a square matrix A transforms space, almost every vector changes direction, except for special invariant axes (eigenvectors) that stay on their own line through the origin, purely scaled by λ.',
      flowType: 'rules-first',
      visualizerId: 'eigen',
      quickFormulas: [
        {
          label: 'Eigenvalue Equation',
          math: String.raw`A\mathbf{x} = \lambda\mathbf{x} \iff (\lambda I - A)\mathbf{x} = \mathbf{0} \quad (\mathbf{x} \neq \mathbf{0})`,
          rule: String.raw`Eigenvector $\mathbf{x}$ cannot be $\mathbf{0}$, yet $\mathbf{0} \in E_\lambda$ and $\lambda = 0$ is valid.`,
        },
        {
          label: 'Characteristic Polynomial',
          math: String.raw`p(\lambda) = \det(\lambda I - A) = 0`,
          rule: String.raw`Monic degree $n$; never row-reduce $A$ before finding $\lambda$.`,
        },
        {
          label: 'Eigenspace & Invertibility',
          math: String.raw`E_\lambda = \ker(\lambda I - A), \qquad A \text{ invertible} \iff \lambda = 0 \text{ is NOT an eigenvalue}`,
          rule: String.raw`Plug fixed $\lambda$ into $(\lambda I - A)\mathbf{x}=\mathbf{0}$, THEN row-reduce for free variables.`,
        },
        {
          label: 'Fast Trace & Determinant Check',
          math: String.raw`\sum_{i=1}^n \lambda_i = \operatorname{tr}(A), \qquad \prod_{i=1}^n \lambda_i = \det(A)`,
          rule: String.raw`For $2\times 2$: $p(\lambda) = \lambda^2 - \operatorname{tr}(A)\lambda + \det(A) = 0$.`,
        },
      ],
      aiStarterPrompts: [
        String.raw`Give me geometric intuition for why $\mathbf{x} = \mathbf{0}$ cannot be an eigenvector, yet $\lambda = 0$ can be an eigenvalue.`,
        String.raw`Why do elementary row operations destroy eigenvalues? Show me a quick $2\times 2$ counterexample.`,
        String.raw`Walk me through a trickier $3\times 3$ eigenspace problem with a repeated eigenvalue.`,
      ],
      stage1Hook: {
        question:
          'When a linear transformation $A$ stretches, shears, and rotates every vector in space, which special arrows refuse to change direction?',
        narrative: String.raw`Consider a $2\times 2$ linear transformation $A$ acting on the plane. Almost every vector $\mathbf{x}$ rotates off its original line through the origin when mapped to $A\mathbf{x}$.

Along certain special directions, however, the output $A\mathbf{x}$ remains collinear with $\mathbf{x}$. For $A = \begin{bmatrix} 2 & 1 \\ 1 & 2 \end{bmatrix}$, every vector on the line $y = x$ is simply tripled ($A\mathbf{x} = 3\mathbf{x}$), while every vector on $y = -x$ is left unchanged ($A\mathbf{x} = 1\mathbf{x}$).

When a **nonzero** vector $\mathbf{x} \neq \mathbf{0}$ satisfies $A\mathbf{x} = \lambda\mathbf{x}$ for some scalar $\lambda$, we call $\mathbf{x}$ an **eigenvector** of $A$ and $\lambda$ its **eigenvalue** (the scaling factor along that invariant line). Identifying those invariant axes simplifies high powers $A^k$, long-term population models, and systems of differential equations.`,
        visualCaption:
          'Vector x and its image Ax align along the dashed eigenspaces of A whenever x lies on an invariant direction.',
        takeaway:
          'An eigenvector is a nonzero direction (x ≠ 0) that A keeps on its own line; its eigenvalue λ in Ax = λx is the scaling factor along that line.',
      },
      stage2Theory: {
        sourcePdf: 'ch5-eigenvalues-markov.pdf (§5.1, pp. 291–302)',
        items: [
          {
            badge: 'Definition 1 (§5.1, p. 291)',
            title: 'Eigenvalue and Eigenvector',
            formalStatement: String.raw`If $A$ is an $n \times n$ matrix, then a **nonzero** vector $\mathbf{x}$ in $\mathbb{R}^n$ is called an **eigenvector** of $A$ if $A\mathbf{x}$ is a scalar multiple of $\mathbf{x}$; that is, $A\mathbf{x} = \lambda\mathbf{x}$ for some scalar $\lambda$. The scalar $\lambda$ is called an **eigenvalue** of $A$, and $\mathbf{x}$ is an eigenvector corresponding to $\lambda$.`,
            math: String.raw`A\mathbf{x} = \lambda\mathbf{x} \iff (\lambda I - A)\mathbf{x} = \mathbf{0}, \qquad \mathbf{x} \neq \mathbf{0}`,
            visualTranslation: String.raw`Geometrically: multiplying $\mathbf{x}$ by $A$ keeps it on its line through the origin. Specifically, $\lambda > 1$ stretches, $0 < \lambda < 1$ compresses, $-1 < \lambda < 0$ compresses and flips $180^\circ$, $\lambda < -1$ stretches and flips $180^\circ$, and $\lambda = 0$ maps the entire line onto $\mathbf{0}$.`,
          },
          {
            badge: 'Theorems 5.1.1 & 5.1.3 (§5.1, pp. 292–295)',
            title: 'Characteristic Polynomial & Eigenspaces',
            formalStatement: String.raw`$\lambda$ is an eigenvalue of $A$ if and only if $\lambda$ satisfies the **characteristic equation** $\det(\lambda I - A) = 0$. Expanding $\det(\lambda I - A)$ produces a monic degree-$n$ **characteristic polynomial** $p(\lambda) = \lambda^n + c_1\lambda^{n-1} + \cdots + c_n$, so an $n \times n$ matrix has at most $n$ distinct eigenvalues.

For each eigenvalue $\lambda$, the solution space of $(\lambda I - A)\mathbf{x} = \mathbf{0}$ is called the **eigenspace** $E_\lambda$ corresponding to $\lambda$ (equivalently, the nullspace of $\lambda I - A$).`,
            math: String.raw`p(\lambda) = \det(\lambda I - A) = 0, \qquad E_\lambda = \{\mathbf{x} \in \mathbb{R}^n : (\lambda I - A)\mathbf{x} = \mathbf{0}\}`,
            bullets: [
              String.raw`**Triangular Shortcut (Theorem 5.1.2):** If $A$ is upper triangular, lower triangular, or diagonal, its eigenvalues lie directly on its main diagonal.`,
              String.raw`**Fast Arithmetic Checks:** For every $n\times n$ matrix, $\sum \lambda_i = \operatorname{tr}(A)$ and $\prod \lambda_i = \det(A) = (-1)^n p(0)$.`,
            ],
            visualTranslation: String.raw`Requiring $\mathbf{x} \neq \mathbf{0}$ forces $(\lambda I - A)$ to squash at least one line to zero—meaning its volume-scaling factor $\det(\lambda I - A)$ must vanish. Once $\lambda$ is found, $E_\lambda$ is the entire line, plane, or hyperplane through the origin consisting of every vector scaled by $\lambda$ (plus $\mathbf{0}$ so $E_\lambda$ is a valid subspace).`,
          },
          {
            badge: 'Theorems 5.1.4 & 5.1.5 (§5.1, pp. 298–299)',
            title: 'Zero Eigenvalue & Invertibility Connection',
            formalStatement: String.raw`A square matrix $A$ is **invertible if and only if $\lambda = 0$ is NOT an eigenvalue of $A$**. This joins the Equivalence Theorem: $\det(A) \neq 0 \iff A\mathbf{x} = \mathbf{0}$ has only the trivial solution $\iff \lambda = 0$ is not an eigenvalue of $A$.`,
            math: String.raw`p(0) = \det(-A) = (-1)^n \det(A) \implies \bigl(0 \text{ is an eigenvalue} \iff \det(A) = 0\bigr)`,
            visualTranslation: String.raw`An invertible matrix never collapses any nonzero direction down to $\mathbf{0}$. Having $\lambda = 0$ means some entire nonzero line gets annihilated ($A\mathbf{x} = 0\mathbf{x} = \mathbf{0}$), making $A$ non-invertible.`,
          },
        ],
        examRadar: [
          {
            trapTitle: 'Pitfall #1: Row Operations Destroy Eigenvalues',
            detail: String.raw`"If $A$ is row-equivalent to $B$, then $A$ and $B$ have the same eigenvalues" is **FALSE**. (Counterexample: $A = 2I_2$ has $\lambda = 2$, while $\operatorname{RREF}(A) = I_2$ has $\lambda = 1$.) Never row-reduce $A$ first—only row-reduce $(\lambda I - A)$ *after* substituting a fixed numeric $\lambda$.`,
          },
          {
            trapTitle: 'Pitfall #2: Eigenspace vs. Set of Eigenvectors',
            detail: String.raw`$\mathbf{x} = \mathbf{0}$ is NEVER an eigenvector (Definition 1 excludes it so $A\mathbf{0}=\lambda\mathbf{0}$ is not trivial), yet **$\mathbf{0}$ IS inside every eigenspace $E_\lambda$**. Meanwhile, $\lambda = 0$ IS a valid eigenvalue whenever $A$ is singular.`,
          },
          {
            trapTitle: 'Pitfall #3: Common Eigenvector of A and B',
            detail: String.raw`"If $\mathbf{x}$ is an eigenvector of BOTH $A$ and $B$, then $\mathbf{x}$ is an eigenvector of $A + B$" is **TRUE**. Because $(A+B)\mathbf{x} = A\mathbf{x} + B\mathbf{x} = \lambda\mathbf{x} + \mu\mathbf{x} = (\lambda + \mu)\mathbf{x}$ with $\mathbf{x} \neq \mathbf{0}$, $\mathbf{x}$ is an eigenvector with eigenvalue $\lambda + \mu$.`,
          },
          {
            trapTitle: 'Pitfall #4: Characteristic Polynomial Sign Convention',
            detail: String.raw`Defining $p(\lambda) = \det(\lambda I - A)$ ensures the leading term $+\lambda^n$ is positive (monic). For solving $p(\lambda) = 0$, $\det(A - \lambda I) = 0$ gives the exact same roots, though the overall sign flips when $n$ is odd.`,
          },
        ],
      },
      stage3Walkthrough1: {
        title: 'Discovering Eigenvalues & Eigenspaces of a 2×2 Matrix from Scratch',
        sourceRef: 'Anton §5.1 Example 6 (pp. 295–297, Fig. 5.1.3)',
        difficulty: 'Foundational',
        problemStatement: String.raw`Discover all eigenvalues $\lambda$ and invariant eigenvector lines (where $A\mathbf{x} = \lambda\mathbf{x}$ with $\mathbf{x} \neq \mathbf{0}$) for
$$A = \begin{bmatrix} -1 & 3 \\ 2 & 0 \end{bmatrix}$$
and describe geometrically how $A$ acts on $\mathbb{R}^2$.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Rewrite Ax = λx as a Homogeneous System (λI - A)x = 0',
            narration: String.raw`First test a generic vector like $\mathbf{v} = \begin{bmatrix} 2 \\ 0 \end{bmatrix}$: $A\mathbf{v} = \begin{bmatrix} -2 \\ 4 \end{bmatrix}$ moves completely off the $x$-axis. To find the rare nonzero vectors $\mathbf{x} \neq \mathbf{0}$ satisfying $A\mathbf{x} = \lambda\mathbf{x}$, move both terms to one side and insert the identity matrix $I$ so $\lambda$ and $A$ have the same size before factoring out $\mathbf{x}$:`,
            algebra: String.raw`A\mathbf{x} = \lambda\mathbf{x} \iff \lambda I\mathbf{x} - A\mathbf{x} = \mathbf{0} \iff (\lambda I - A)\mathbf{x} = \mathbf{0}, \qquad \lambda I - A = \begin{bmatrix} \lambda + 1 & -3 \\ -2 & \lambda \end{bmatrix}`,
            visualCue: 'Plotting generic vector v = (2, 0) and its image Av = (-2, 4) swinging completely off its line.',
          },
          {
            stepNumber: 2,
            title: 'Force Nonzero Solutions via det(λI - A) = 0',
            narration: String.raw`From basic matrix algebra, a square homogeneous system $M\mathbf{x} = \mathbf{0}$ has a **nonzero** solution $\mathbf{x} \neq \mathbf{0}$ if and only if $M$ is not invertible—that is, $\det(M) = 0$. Setting $\det(\lambda I - A) = 0$ reveals the scaling factors $\lambda$:`,
            algebra: String.raw`\det(\lambda I - A) = \begin{vmatrix} \lambda + 1 & -3 \\ -2 & \lambda \end{vmatrix} = \lambda(\lambda + 1) - (-3)(-2) = \lambda^2 + \lambda - 6 = (\lambda - 2)(\lambda + 3) = 0 \implies \lambda_1 = 2,\;\; \lambda_2 = -3`,
            visualCue: 'Roots λ₁ = 2 and λ₂ = -3 reveal that A has exactly two invariant eigenlines through the origin.',
            qa: {
              id: 'qa-14-s2',
              studentName: 'Maya',
              studentInitials: 'MY',
              avatarColor: 'cyan',
              question: String.raw`Can I do a quick sanity check on $\lambda_1 = 2$ and $\lambda_2 = -3$ before spending 2 minutes solving for eigenvectors?`,
              answer: String.raw`Yes. Expanding $(\lambda - \lambda_1)(\lambda - \lambda_2) = \lambda^2 - (\lambda_1 + \lambda_2)\lambda + \lambda_1\lambda_2$ shows that the sum of roots must equal the trace ($-1 + 0 = -1 = 2 + (-3)$) and the product must equal $\det(A)$ ($(-1)(0) - 6 = -6 = 2(-3)$).`,
            },
          },
          {
            stepNumber: 3,
            title: 'Plug In λ = 2 to Find Its Line of Eigenvectors (Eigenspace E₂)',
            narration: String.raw`Substitute $\lambda = 2$ into $(\lambda I - A)\mathbf{x} = \mathbf{0}$ and row-reduce. Row 2 cancels Row 1, leaving one free variable $x_2 = t$, which traces out the entire invariant line (the **eigenspace** $E_2$):`,
            algebra: String.raw`(2I - A)\mathbf{x} = \begin{bmatrix} 3 & -3 \\ -2 & 2 \end{bmatrix}\begin{bmatrix} x_1 \\ x_2 \end{bmatrix} = \begin{bmatrix} 0 \\ 0 \end{bmatrix} \xrightarrow{\text{RREF}} \begin{bmatrix} 1 & -1 \\ 0 & 0 \end{bmatrix} \implies x_1 = t,\; x_2 = t \implies \mathbf{x} = t\begin{bmatrix} 1 \\ 1 \end{bmatrix}`,
            visualCue: 'Eigenspace L₁ (line y = x) highlights; x₁ = (1, 1) stretches along L₁ to Ax₁ = (2, 2) = 2x₁.',
          },
          {
            stepNumber: 4,
            title: 'Plug In λ = -3 to Find Eigenspace E₋₃',
            narration: String.raw`Now substitute $\lambda = -3$ into $(\lambda I - A)\mathbf{x} = \mathbf{0}$. Again the two rows are identical, giving one free variable $x_2 = t$ and our second invariant line $E_{-3}$:`,
            algebra: String.raw`(-3I - A)\mathbf{x} = \begin{bmatrix} -2 & -3 \\ -2 & -3 \end{bmatrix}\begin{bmatrix} x_1 \\ x_2 \end{bmatrix} = \begin{bmatrix} 0 \\ 0 \end{bmatrix} \implies 2x_1 + 3x_2 = 0 \implies x_1 = -\frac{3}{2}t,\; x_2 = t \implies \text{Basis: } \left\{\begin{bmatrix} -3/2 \\ 1 \end{bmatrix}\right\}`,
            visualCue: 'Eigenspace L₂ highlights; x₂ = (-3/2, 1) flips 180° and triples in length to Ax₂ = (9/2, -3) = -3x₂.',
            qa: {
              id: 'qa-14-s4',
              studentName: 'Liam',
              studentInitials: 'LM',
              avatarColor: 'emerald',
              question: String.raw`Here we wrote the basis vector as $\begin{bmatrix} -3/2 \\ 1 \end{bmatrix}$, but can I clear the fraction and write $\begin{bmatrix} -3 \\ 2 \end{bmatrix}$ instead?`,
              answer: String.raw`Yes. Any nonzero scalar multiple of an eigenvector lies on the exact same eigenline and is an equally valid eigenvector and basis vector. On multiple-choice questions, always check whether an option is a nonzero multiple of the vector you found.`,
            },
          },
          {
            stepNumber: 5,
            title: 'Geometric Synthesis & Final Verification',
            narration: String.raw`Put both invariant lines together on the same plane: $A$ stretches every vector on $L_1$ by $+2$ and flips-and-triples every vector on $L_2$ by $-3$, while swinging every off-axis vector like $\mathbf{v} = (1, 0)$ off its line. Quick verification:
$$A\begin{bmatrix} 1 \\ 1 \end{bmatrix} = \begin{bmatrix} 2 \\ 2 \end{bmatrix} = 2\begin{bmatrix} 1 \\ 1 \end{bmatrix}, \qquad A\begin{bmatrix} -3/2 \\ 1 \end{bmatrix} = \begin{bmatrix} 9/2 \\ -3 \end{bmatrix} = -3\begin{bmatrix} -3/2 \\ 1 \end{bmatrix}$$`,
            visualCue: 'Both eigenlines L₁ (λ=2) and L₂ (λ=-3) shown together against a non-eigenvector v.',
          },
        ],
        finalSummary: String.raw`Whenever you solve $(\lambda I - A)\mathbf{x} = \mathbf{0}$, verify your eigenvectors by multiplying $A\mathbf{x}$ directly—it takes only a few seconds and catches sign mistakes.`,
      },
      stage4Walkthrough2: {
        title: '2D Eigenspace Basis for a Repeated Eigenvalue & Hidden-Row Problem',
        sourceRef: 'Practice Problem',
        difficulty: 'Advanced',
        problemStatement: String.raw`**Part A:** Find a basis for the eigenspace corresponding to $\lambda = 3$ for the $3\times 3$ matrix
$$A = \begin{bmatrix} -3 & 12 & -6 \\ -2 & 7 & -2 \\ 0 & 0 & 3 \end{bmatrix}.$$
**Part B:** Given a partially hidden $3\times 3$ matrix $B = \begin{bmatrix} * & * & * \\ -2 & 1 & 4 \\ * & * & * \end{bmatrix}$ and eigenvector $\mathbf{v} = \begin{bmatrix} -1 \\ -2 \\ 1 \end{bmatrix}$, find its corresponding eigenvalue $\lambda$ without knowing rows 1 and 3.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Form (3I - A) Directly Without Expanding det(λI - A)',
            narration: String.raw`Notice that Part A already gives $\lambda = 3$, so there is no need to expand a $3\times 3$ characteristic polynomial. Form $3I - A$ directly by subtracting $A$ from $3I$:`,
            algebra: String.raw`3I - A = \begin{bmatrix} 3 & 0 & 0 \\ 0 & 3 & 0 \\ 0 & 0 & 3 \end{bmatrix} - \begin{bmatrix} -3 & 12 & -6 \\ -2 & 7 & -2 \\ 0 & 0 & 3 \end{bmatrix} = \begin{bmatrix} 6 & -12 & 6 \\ 2 & -4 & 2 \\ 0 & 0 & 0 \end{bmatrix}`,
          },
          {
            stepNumber: 2,
            title: 'Row-Reduce (3I - A) to Find the Free Variables',
            narration: String.raw`Now row operations are valid because $\lambda = 3$ is fixed and we are finding $\ker(3I - A)$. Divide Row 1 by $6$, then subtract $2R_1$ from Row 2:`,
            algebra: String.raw`\begin{bmatrix} 6 & -12 & 6 \\ 2 & -4 & 2 \\ 0 & 0 & 0 \end{bmatrix} \xrightarrow{\frac{1}{6}R_1} \begin{bmatrix} 1 & -2 & 1 \\ 2 & -4 & 2 \\ 0 & 0 & 0 \end{bmatrix} \xrightarrow{R_2 - 2R_1} \begin{bmatrix} 1 & -2 & 1 \\ 0 & 0 & 0 \\ 0 & 0 & 0 \end{bmatrix}`,
            qa: {
              id: 'qa-14-m2',
              studentName: 'Priya',
              studentInitials: 'PR',
              avatarColor: 'amber',
              question: String.raw`Two whole rows zeroed out. Does that mean an error occurred, or is the eigenspace a 2D plane in $\mathbb{R}^3$?`,
              answer: String.raw`There is no error—that is the signature of a **repeated eigenvalue with geometric multiplicity 2**. One pivot ($x_1$) plus two free variables ($x_2 = s$, $x_3 = t$) means $E_3$ is the 2D plane $x_1 - 2x_2 + x_3 = 0$ passing through the origin.`,
            },
          },
          {
            stepNumber: 3,
            title: 'Parametrize & Extract the Two Basis Vectors',
            narration: String.raw`Read off the single surviving equation $x_1 - 2x_2 + x_3 = 0$, solve for pivot $x_1 = 2x_2 - x_3$, set $x_2 = s$ and $x_3 = t$, and split into separate $s$ and $t$ vectors:`,
            algebra: String.raw`\mathbf{x} = \begin{bmatrix} 2s - t \\ s \\ t \end{bmatrix} = s\begin{bmatrix} 2 \\ 1 \\ 0 \end{bmatrix} + t\begin{bmatrix} -1 \\ 0 \\ 1 \end{bmatrix} \implies \text{Basis for } E_3:\; \left\{\begin{bmatrix} 2 \\ 1 \\ 0 \end{bmatrix},\; \begin{bmatrix} -1 \\ 0 \\ 1 \end{bmatrix}\right\}`,
            qa: {
              id: 'qa-14-m3',
              studentName: 'Noah',
              studentInitials: 'NH',
              avatarColor: 'violet',
              question: String.raw`Why is listing $\begin{bmatrix} 2 \\ 1 \\ 0 \end{bmatrix}$ alone as a basis for $E_3$ incomplete?`,
              answer: String.raw`Because a single vector only describes a 1D line, whereas $E_3$ has **2 free variables** (dimension 2). A basis for a 2D eigenspace must contain **2** linearly independent eigenvectors.`,
            },
          },
          {
            stepNumber: 4,
            title: 'Part B: Solve the Hidden-Row Problem Using a Single Row',
            narration: String.raw`Now look at $B\mathbf{v} = \lambda\mathbf{v}$ when only the 2nd row $[-2, 1, 4]$ of $B$ is known and $\mathbf{v} = [-1, -2, 1]^T$. Rows 1 and 3 are unnecessary—just compare the **2nd component** of $B\mathbf{v}$ against the 2nd component of $\lambda\mathbf{v}$:`,
            algebra: String.raw`(B\mathbf{v})_2 = (-2)(-1) + (1)(-2) + (4)(1) = 2 - 2 + 4 = 4, \qquad (\lambda\mathbf{v})_2 = \lambda(-2) \implies -2\lambda = 4 \implies \lambda = -2`,
          },
        ],
        finalSummary: String.raw`Substitute a given $\lambda$ directly to find the free variables of $E_\lambda$, and remember that $A\mathbf{x} = \lambda\mathbf{x}$ holds **row by row**.`,
      },
      stage5Lab: {
        intro: String.raw`Now that you understand the characteristic equation, eigenspaces, and why row reduction changes eigenvalues, unlock the 2D transformation playground below and complete these 3 lab experiments.`,
        challenges: [
          {
            id: 'ch-14-1',
            title: 'Hunt Both Eigenlines of [-1 3; 2 0]',
            instruction: String.raw`Select preset **[-1 3; 2 0]**, uncheck *Show Eigenspaces*, and drag vector $\mathbf{x}$ around the plane until the badge locks at $\lambda = 2$ and $\lambda = -3$.`,
            revealInsight: String.raw`Notice $\lambda = -3$ flips $A\mathbf{x}$ to point $180^\circ$ opposite $\mathbf{x}$ with $3\times$ length—the angle reads $180^\circ$, yet both vectors still lie on the exact same line.`,
          },
          {
            id: 'ch-14-2',
            title: 'Contrast a Defective Matrix With a Rotation',
            instruction: String.raw`Select **Defective Shear [1 1; 0 1]** and then **90° Rotation [0 -1; 1 0]**. Count how many dashed eigenlines appear in each.`,
            revealInsight: String.raw`The shear has repeated $\lambda = 1$ yet only **1** eigenline (the $x$-axis); the $90^\circ$ rotation has **0** real eigenlines because every nonzero vector rotates $90^\circ$.`,
          },
          {
            id: 'ch-14-3',
            title: 'Expose the RREF Eigenvalue Trap',
            instruction: String.raw`Pick **Symmetric [2 1; 1 2]**, align to $\lambda = 3$, and toggle **Overlay RREF(A)x** ON.`,
            revealInsight: String.raw`$\operatorname{RREF}(A) = I_2$ maps $\mathbf{x} \mapsto \mathbf{x}$ ($\lambda = 1$), completely altering $A$'s true scaling factor $\lambda = 3$.`,
          },
        ],
      },
      quickRecall: [
        {
          id: 'qr-14-1',
          sourceRef: 'Practice Problem',
          prompt: String.raw`Find the eigenvalues of the matrix $A = \begin{bmatrix} 2 & 2 \\ -1 & 5 \end{bmatrix}$.`,
          options: [
            { label: 'A', text: String.raw`$2$ and $3$` },
            { label: 'B', text: String.raw`$-4$ only` },
            { label: 'C', text: String.raw`$2$` },
            { label: 'D', text: String.raw`$3$ only` },
            { label: 'E', text: String.raw`$3$ and $4$` },
          ],
          correct: 'E',
          tag: 'Characteristic Equation',
          hint: String.raw`Use $p(\lambda) = \lambda^2 - \operatorname{tr}(A)\lambda + \det(A) = 0$.`,
          solution: String.raw`Compute $\operatorname{tr}(A) = 2 + 5 = 7$ and $\det(A) = (2)(5) - (2)(-1) = 12$. Thus:
$$p(\lambda) = \lambda^2 - 7\lambda + 12 = (\lambda - 3)(\lambda - 4) = 0 \implies \lambda = 3,\; 4.$$`,
        },
        {
          id: 'qr-14-2',
          sourceRef: 'Anton §5.1 Ex. 25',
          prompt: String.raw`Suppose a matrix $A$ has characteristic polynomial $p(\lambda) = (\lambda - 1)(\lambda - 3)^2(\lambda - 4)^3$. What is the size of $A$, is $A$ invertible, and how many distinct eigenspaces does $A$ have?`,
          options: [
            { label: 'A', text: String.raw`$6 \times 6$, invertible, $3$ eigenspaces` },
            { label: 'B', text: String.raw`$6 \times 6$, NOT invertible, $6$ eigenspaces` },
            { label: 'C', text: String.raw`$3 \times 3$, invertible, $3$ eigenspaces` },
            { label: 'D', text: String.raw`$6 \times 6$, invertible, $6$ eigenspaces` },
            { label: 'E', text: String.raw`$4 \times 4$, NOT invertible, $3$ eigenspaces` },
          ],
          correct: 'A',
          hint: String.raw`Degree of $p(\lambda)$ gives $n$; check whether $\lambda = 0$ is a root (Theorem 5.1.4); count distinct eigenvalues.`,
          solution: String.raw`The degree of $p(\lambda)$ is $1 + 2 + 3 = 6$, so $A$ is $6 \times 6$. Since $p(0) = (-1)(-3)^2(-4)^3 \neq 0$, $\lambda = 0$ is NOT an eigenvalue, so $A$ IS invertible by Theorem 5.1.4. There is one eigenspace for each *distinct* eigenvalue ($1, 3, 4$), giving $3$ eigenspaces.`,
        },
        {
          id: 'qr-14-3',
          sourceRef: 'Practice Problem',
          prompt: String.raw`Given that $A$ and $B$ are both $5\times 5$ matrices, which statements must ALWAYS be true?
**(I)** If $A$ is row-equivalent to $B$, then $A$ and $B$ have the same eigenvalues.
**(II)** If $\mathbf{x}$ is an eigenvector of both $A$ and $B$, then $\mathbf{x}$ is an eigenvector of $A + B$.`,
          options: [
            { label: 'A', text: String.raw`(I) only` },
            { label: 'B', text: String.raw`(II) only` },
            { label: 'C', text: String.raw`Both (I) and (II)` },
            { label: 'D', text: String.raw`Neither (I) nor (II)` },
            { label: 'E', text: String.raw`Only if $A$ and $B$ are invertible` },
          ],
          correct: 'B',
          tag: 'Eigenvalue Properties',
          hint: String.raw`Check $A = 2I_5$ vs $\operatorname{RREF}(A) = I_5$ for (I), and distribute $(A+B)\mathbf{x}$ for (II).`,
          solution: String.raw`(I) is **FALSE**: row operations change eigenvalues (e.g., $2I_5$ is row-equivalent to $I_5$ yet has $\lambda=2$ instead of $1$). (II) is **TRUE**: if $A\mathbf{x}=\lambda\mathbf{x}$ and $B\mathbf{x}=\mu\mathbf{x}$ with $\mathbf{x}\neq\mathbf{0}$, then $(A+B)\mathbf{x} = (\lambda+\mu)\mathbf{x}$, so $\mathbf{x}$ is an eigenvector of $A+B$ with eigenvalue $\lambda+\mu$.`,
        },
        {
          id: 'qr-14-4',
          sourceRef: 'Anton §5.1 Ex. 10',
          prompt: String.raw`For the symmetric matrix $A = \begin{bmatrix} 0 & 1 & 1 \\ 1 & 0 & 1 \\ 1 & 1 & 0 \end{bmatrix}$, the characteristic equation is $(\lambda - 2)(\lambda + 1)^2 = 0$. What is a basis for the eigenspace $E_{-1}$?`,
          options: [
            { label: 'A', text: String.raw`$\left\{\begin{bmatrix} 1 \\ 1 \\ 1 \end{bmatrix}\right\}$` },
            { label: 'B', text: String.raw`$\left\{\begin{bmatrix} -1 \\ 1 \\ 0 \end{bmatrix}\right\}$` },
            { label: 'C', text: String.raw`$\left\{\begin{bmatrix} -1 \\ 1 \\ 0 \end{bmatrix},\; \begin{bmatrix} -1 \\ 0 \\ 1 \end{bmatrix}\right\}$` },
            { label: 'D', text: String.raw`$\left\{\begin{bmatrix} 1 \\ 0 \\ 0 \end{bmatrix},\; \begin{bmatrix} 0 \\ 1 \\ 0 \end{bmatrix}\right\}$` },
            { label: 'E', text: String.raw`$\left\{\begin{bmatrix} 1 \\ 1 \\ 0 \end{bmatrix},\; \begin{bmatrix} 0 \\ 1 \\ 1 \end{bmatrix}\right\}$` },
          ],
          correct: 'C',
          hint: String.raw`Form $(-I - A)\mathbf{x} = \mathbf{0}$: every row says $-x_1 - x_2 - x_3 = 0$, i.e. $x_1 = -x_2 - x_3$.`,
          solution: String.raw`Form $(-I - A) = \begin{bmatrix} -1 & -1 & -1 \\ -1 & -1 & -1 \\ -1 & -1 & -1 \end{bmatrix}$, which row-reduces to a single equation $x_1 + x_2 + x_3 = 0 \implies x_1 = -s - t,\; x_2 = s,\; x_3 = t$. Splitting $s$ and $t$ yields the 2-vector basis $\left\{[-1, 1, 0]^T,\; [-1, 0, 1]^T\right\}$.`,
        },
      ],
    },
    {
      id: 'lec-16',
      unitId: 'unit-1',
      numberLabel: '6.2',
      sectionRef: '§5.2',
      referencePdf: 'ch5-eigenvalues-markov.pdf (§5.2, pp. 302–312)',
      title: 'Diagonalization',
      bigIdea:
        String.raw`Factoring $A = P D P^{-1}$ switches coordinates into $A$’s eigenvector axes, where $A$ acts as a simple diagonal scaling $D$, turning high powers $A^k$ into a direct calculation.`,
      flowType: 'rules-first',
      visualizerId: 'diagonalization',
      quickFormulas: [
        {
          label: 'Diagonalization & Fast Powers',
          math: String.raw`P^{-1} A P = D \iff A = P D P^{-1} \implies A^k = P D^k P^{-1}`,
          rule: String.raw`Column $j$ of $P$ must be an eigenvector matching entry $d_{jj} = \lambda_j$ of $D$.`,
        },
        {
          label: 'Multiplicity Criterion (Thm 5.2.4)',
          math: String.raw`1 \le \dim(E_{\lambda_0}) = n - \operatorname{rank}(\lambda_0 I - A) \le \text{alg. mult.}(\lambda_0)`,
          rule: String.raw`Diagonalizable iff geometric multiplicity equals algebraic multiplicity for every $\lambda$.`,
        },
        {
          label: 'Distinct Eigenvalues Shortcut',
          math: String.raw`n \text{ distinct eigenvalues} \implies A \text{ is diagonalizable}`,
          rule: String.raw`Converse is false: $I_3$ has repeated $\lambda = 1$ yet is already diagonal.`,
        },
        {
          label: 'Diagonalizable vs. Invertible',
          math: String.raw`\text{Diagonalizable} \not\Longleftrightarrow \text{Invertible}`,
          rule: String.raw`$\lambda = 0$ prevents invertibility, not diagonalizability; conversely, a shear is invertible but not diagonalizable.`,
        },
      ],
      aiStarterPrompts: [
        String.raw`Give me geometric intuition for what $P^{-1}$, $D^k$, and $P$ each do to a vector in $A^k = P D^k P^{-1}$.`,
        String.raw`What is the fastest way to test if a $3\times 3$ matrix with repeated $\lambda$ is diagonalizable?`,
        String.raw`Explain why diagonalizable does NOT imply invertible and invertible does NOT imply diagonalizable.`,
      ],
      stage1Hook: {
        question: String.raw`How can you compute $A^{1000}$ for a general $3\times 3$ matrix without multiplying matrices a thousand times?`,
        narrative: String.raw`Multiplying a general matrix $A$ by itself $10$ or $1000$ times combines every row and column at each step. Raising a **diagonal** matrix $D = \operatorname{diag}(\lambda_1, \dots, \lambda_n)$ to the $k$-th power, by contrast, only requires raising each diagonal entry to the $k$-th power.

Under $A = \begin{bmatrix} 0 & 3 \\ 2 & -1 \end{bmatrix}$, the standard $(x, y)$ unit square shears into a slanted parallelogram. Along the **eigenvector axes** $\mathbf{p}_1 = (3, 2)$ and $\mathbf{p}_2 = (1, -1)$, however, $A$ acts as pure diagonal scaling by factors $2$ and $-3$.

**Diagonalization** ($A = P D P^{-1}$) is a 3-step round trip: change into the eigenvector coordinate system ($P^{-1}$), scale along each axis $k$ times ($D^k$), and change back to standard coordinates ($P$).`,
        visualCaption:
          'In standard coordinates, A maps the unit square into a skewed parallelogram, whereas along the p₁ and p₂ eigenvector axes it acts as pure diagonal scaling.',
        takeaway:
          String.raw`$A = P D P^{-1}$ means $A$ and $D$ represent the same geometric scaling in two coordinate systems, so middle $P^{-1}P$ pairs cancel in $A^k = P D^k P^{-1}$.`,
      },
      stage2Theory: {
        sourcePdf: 'ch5-eigenvalues-markov.pdf (§5.2, pp. 302–312)',
        items: [
          {
            badge: 'Definitions 1 & 2 (§5.2, p. 303)',
            title: 'Similar Matrices & Diagonalizability',
            formalStatement: String.raw`Square matrices $A$ and $B$ are **similar** if there exists an invertible matrix $P$ such that $B = P^{-1} A P$. A square matrix $A$ is **diagonalizable** if $A$ is similar to some diagonal matrix $D$—that is, $P^{-1} A P = D$ (equivalently $A = P D P^{-1}$).`,
            math: String.raw`P^{-1} A P = D \iff A = P D P^{-1} \implies A^k = P D^k P^{-1}`,
            bullets: [
              String.raw`**Similarity Invariants:** Similar matrices ALWAYS share the exact same **determinant, invertibility, rank, nullity, trace, characteristic polynomial, eigenvalues, and eigenspace dimensions** (though not the same eigenvectors).`,
            ],
            visualTranslation: String.raw`Similar matrices perform the **identical geometric action** viewed in a changed coordinate basis ($P$). Volume scaling ($\det$), stretch factors (eigenvalues), and collapsed dimensions (nullity) cannot change when you change coordinate axes.`,
          },
          {
            badge: 'Theorems 5.2.1 & 5.2.2 (§5.2, p. 304)',
            title: 'When Is an n×n Matrix Diagonalizable?',
            formalStatement: String.raw`**Theorem 5.2.1:** An $n \times n$ matrix $A$ is diagonalizable **if and only if** $A$ has $n$ linearly independent eigenvectors (which become the columns of $P$).

**Theorem 5.2.2:** Eigenvectors corresponding to **distinct** eigenvalues are automatically linearly independent. Therefore, **if an $n \times n$ matrix has $n$ distinct eigenvalues, it is guaranteed to be diagonalizable.**`,
            math: String.raw`AP = PD \iff A\mathbf{p}_j = \lambda_j \mathbf{p}_j \quad (j = 1, 2, \dots, n)`,
            visualTranslation: String.raw`To span all of $\mathbb{R}^n$ using eigenvector axes, you need $n$ independent axes (the columns of $P$, so $P^{-1}$ exists). Distinct eigenvalues automatically supply independent axes; repeated eigenvalues require checking whether their eigenspaces have full dimension.`,
          },
          {
            badge: 'Theorems 5.2.3 & 5.2.4 (§5.2, pp. 307–310)',
            title: 'Matrix Powers & Algebraic vs. Geometric Multiplicity',
            formalStatement: String.raw`**Theorem 5.2.3:** For ANY square matrix $A$ (diagonalizable or not) and positive integer $k$, if $A\mathbf{x} = \lambda\mathbf{x}$, then $A^k \mathbf{x} = \lambda^k \mathbf{x}$.

**Theorem 5.2.4:** For every eigenvalue $\lambda_0$:
1. $\text{geometric multiplicity } (\dim E_{\lambda_0} = \operatorname{nullity}(\lambda_0 I - A)) \;\le\; \text{algebraic multiplicity}$ (power of $(\lambda - \lambda_0)$ in $p(\lambda)$).
2. $A$ is diagonalizable **if and only if** $\text{geom. mult.} = \text{alg. mult.}$ for every eigenvalue.`,
            math: String.raw`1 \le \dim(E_{\lambda_0}) \le \text{alg. mult.}(\lambda_0), \qquad \text{Diagonalizable} \iff \sum \dim(E_{\lambda_i}) = n`,
            visualTranslation: String.raw`If a repeated eigenvalue $(\lambda - 2)^2$ only yields a 1D line instead of a 2D plane ($\dim E_2 = 1 < 2$), the matrix lacks an independent eigenvector axis and cannot be diagonalized.`,
          },
        ],
        examRadar: [
          {
            trapTitle: 'Pitfall #1: Diagonalizable ≠ Invertible',
            detail: String.raw`Having $n$ distinct eigenvalues guarantees diagonalizability (Thm 5.2.2b), whereas being diagonalizable does **NOT** imply invertibility: $\lambda = 0$ is allowed in $D$ (e.g., $A = \begin{bmatrix}1&1\\1&1\end{bmatrix}$ has $\lambda = 2, 0$). Conversely, invertible does not imply diagonalizable (e.g., shear $\begin{bmatrix}1&1\\0&1\end{bmatrix}$).`,
          },
          {
            trapTitle: 'Pitfall #2: Matching Column Order in P and D',
            detail: String.raw`Column $j$ of $P$ must be an eigenvector for the $j$-th diagonal entry of $D$. If $D = \operatorname{diag}(5, 3, 5)$, then Columns 1 and 3 of $P$ must be $\lambda=5$ eigenvectors and Column 2 must be the $\lambda=3$ eigenvector.`,
          },
          {
            trapTitle: 'Pitfall #3: Repeated Root With Diagonalizability',
            detail: String.raw`If $A$ is diagonalizable and $p(\lambda) = (\lambda - 1)^3$, then $D = I_3$, so $A = P I_3 P^{-1} = I_3$, hence $A^{25} = I_3$. Without the condition *diagonalizable*, this fails (for instance, a triangular matrix with $1$s on the diagonal and $1$s above it).`,
          },
          {
            trapTitle: 'Pitfall #4: Similarity Preserves Eigenvalues, Not Eigenvectors',
            detail: String.raw`If $B = P^{-1} A P$, then $A$ and $B$ share the exact same eigenvalues and characteristic polynomial, but if $\mathbf{x}$ is an eigenvector of $B$, the corresponding eigenvector of $A$ is $P\mathbf{x}$, not $\mathbf{x}$.`,
          },
        ],
      },
      stage3Walkthrough1: {
        title: 'Diagonalizing a 2×2 Matrix & Computing A¹⁰ via P D¹⁰ P⁻¹',
        sourceRef: 'Anton §5.2 Exercise 17 (p. 311)',
        difficulty: 'Foundational',
        problemStatement: String.raw`Find an invertible matrix $P$ and diagonal matrix $D$ such that $P^{-1}AP = D$ for
$$A = \begin{bmatrix} 0 & 3 \\ 2 & -1 \end{bmatrix},$$
and use $A^k = P D^k P^{-1}$ to compute $A^{10}$.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Find the Eigenvalues via det(λI - A) = 0',
            narration: String.raw`Start with the characteristic equation of $A$. Finding two *distinct* eigenvalues immediately guarantees $A$ is diagonalizable by Theorem 5.2.2(b).`,
            algebra: String.raw`\det(\lambda I - A) = \begin{vmatrix} \lambda & -3 \\ -2 & \lambda + 1 \end{vmatrix} = \lambda(\lambda + 1) - 6 = \lambda^2 + \lambda - 6 = (\lambda - 2)(\lambda + 3) = 0 \implies \lambda_1 = 2,\;\; \lambda_2 = -3`,
            visualCue: 'Showing A acting directly on unit square & x = (2, 1) → Ax = (3, 3) before switching coordinates.',
          },
          {
            stepNumber: 2,
            title: 'Find Eigenvector Basis & Assemble P and D in Matching Order',
            narration: String.raw`Solve $(\lambda I - A)\mathbf{x} = \mathbf{0}$ for each eigenvalue:
- For $\lambda_1 = 2$: $\begin{bmatrix} 2 & -3 \\ -2 & 3 \end{bmatrix}\mathbf{x} = \mathbf{0} \implies 2x_1 = 3x_2 \implies \mathbf{p}_1 = \begin{bmatrix} 3 \\ 2 \end{bmatrix}$.
- For $\lambda_2 = -3$: $\begin{bmatrix} -3 & -3 \\ -2 & -2 \end{bmatrix}\mathbf{x} = \mathbf{0} \implies x_1 = -x_2 \implies \mathbf{p}_2 = \begin{bmatrix} 1 \\ -1 \end{bmatrix}$.

Place $\mathbf{p}_1, \mathbf{p}_2$ as columns of $P$ and match $\lambda_1, \lambda_2$ along $D$:`,
            algebra: String.raw`P = \begin{bmatrix} 3 & 1 \\ 2 & -1 \end{bmatrix}, \qquad D = \begin{bmatrix} 2 & 0 \\ 0 & -3 \end{bmatrix}`,
            visualCue: 'Drawing eigenvector columns p₁ = (3, 2) [amber] and p₂ = (1, -1) [violet] as our new slanted axes.',
            qa: {
              id: 'qa-16-s2',
              studentName: 'Chloe',
              studentInitials: 'CH',
              avatarColor: 'cyan',
              question: String.raw`What if I put $\mathbf{p}_2 = \begin{bmatrix} 1 \\ -1 \end{bmatrix}$ in Column 1 and $\mathbf{p}_1 = \begin{bmatrix} 3 \\ 2 \end{bmatrix}$ in Column 2?`,
              answer: String.raw`That is valid as long as you also swap the diagonal of $D$ to $\begin{bmatrix} -3 & 0 \\ 0 & 2 \end{bmatrix}$. The only requirement is that column $j$ of $P$ corresponds to entry $(j, j)$ of $D$.`,
            },
          },
          {
            stepNumber: 3,
            title: 'Compute P⁻¹ (Change-of-Basis Into Eigen-Coordinates)',
            narration: String.raw`Use the $2\times 2$ inverse formula $\begin{bmatrix} a & b \\ c & d \end{bmatrix}^{-1} = \frac{1}{ad-bc}\begin{bmatrix} d & -b \\ -c & a \end{bmatrix}$. Here $\det(P) = (3)(-1) - (1)(2) = -5 \neq 0$:`,
            algebra: String.raw`P^{-1} = \frac{1}{-5}\begin{bmatrix} -1 & -1 \\ -2 & 3 \end{bmatrix} = \frac{1}{5}\begin{bmatrix} 1 & 1 \\ 2 & -3 \end{bmatrix}`,
            visualCue: 'Applying P⁻¹ transforms x = (2, 1) cleanly into eigenvector coordinates P⁻¹x = (3/5, 1/5).',
          },
          {
            stepNumber: 4,
            title: 'Raise D to Power k (Pure Axis Scaling)',
            narration: String.raw`Inside the eigenbasis coordinate system, taking the 10th power requires no matrix multiplication—just raise each diagonal eigenvalue to the 10th power ($2^{10} = 1024$ and $(-3)^{10} = 59049$):`,
            algebra: String.raw`D^{10} = \begin{bmatrix} 2^{10} & 0 \\ 0 & (-3)^{10} \end{bmatrix} = \begin{bmatrix} 1024 & 0 \\ 0 & 59049 \end{bmatrix}`,
            visualCue: 'Applying diagonal scaling D² = diag(4, 9) stretches purely along the eigenbasis axes.',
            qa: {
              id: 'qa-16-s4',
              studentName: 'Ethan',
              studentInitials: 'ET',
              avatarColor: 'violet',
              question: String.raw`Why don't we get $P^{10} D^{10} (P^{-1})^{10}$ when raising $A = P D P^{-1}$ to the 10th power?`,
              answer: String.raw`Write out $A^3 = (P D P^{-1})(P D P^{-1})(P D P^{-1})$: every interior $P^{-1} P$ cancels to $I$. Only the outermost $P$ on the left and $P^{-1}$ on the right remain, leaving $P D^3 P^{-1}$.`,
            },
          },
          {
            stepNumber: 5,
            title: 'Transform Back via P to Obtain A¹⁰',
            narration: String.raw`Finally multiply $P D^{10} P^{-1}$ (compute $P D^{10}$ first by scaling columns of $P$ by the diagonal entries of $D^{10}$, then multiply by $P^{-1}$):`,
            algebra: String.raw`A^{10} = \frac{1}{5}\begin{bmatrix} 3(1024) & 1(59049) \\ 2(1024) & -1(59049) \end{bmatrix}\begin{bmatrix} 1 & 1 \\ 2 & -3 \end{bmatrix} = \frac{1}{5}\begin{bmatrix} 121170 & -174075 \\ -116050 & 179195 \end{bmatrix} = \begin{bmatrix} 24234 & -34815 \\ -23210 & 35839 \end{bmatrix}`,
            visualCue: 'Mapping back via P confirms P D² P⁻¹x = A²x = (9, 3) and P D P⁻¹ = A.',
          },
        ],
        finalSummary: String.raw`Quick check on $A^{10}$: $\operatorname{tr}(A^{10}) = 24234 + 35839 = 60073 = 1024 + 59049 = 2^{10} + (-3)^{10}$. Diagonalization reduces matrix powers $A^k$ to a 3-matrix product.`,
      },
      stage4Walkthrough2: {
        title: 'Same Characteristic Polynomial, Opposite Diagonalizability',
        sourceRef: 'Anton §5.2 Examples 1, 2 & 6 (pp. 305–309)',
        difficulty: 'Advanced',
        problemStatement: String.raw`Compare the two $3\times 3$ matrices below—both share the **exact same** characteristic polynomial $p(\lambda) = (\lambda - 1)(\lambda - 2)^2$:
$$A_1 = \begin{bmatrix} 0 & 0 & -2 \\ 1 & 2 & 1 \\ 1 & 0 & 3 \end{bmatrix}, \qquad A_2 = \begin{bmatrix} 1 & 0 & 0 \\ 1 & 2 & 0 \\ -3 & 5 & 2 \end{bmatrix}.$$
Determine which matrix is diagonalizable using the **Rank–Nullity Shortcut** (Theorem 5.2.4), and explain why $A_1^{13}$ can be computed via $P D^{13} P^{-1}$ while $A_2$ cannot be diagonalized.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Identify Algebraic Multiplicities from p(λ) = (λ - 1)(λ - 2)²',
            narration: String.raw`Both matrices have eigenvalues $\lambda = 1$ (algebraic multiplicity $1$) and $\lambda = 2$ (algebraic multiplicity $2$). Because $\lambda = 1$ has algebraic multiplicity $1$, its geometric multiplicity is automatically $1$ (since $1 \le \text{geom} \le \text{alg} = 1$). So diagonalizability depends entirely on whether $\dim(E_2) = 2$.`,
            algebra: String.raw`\text{Diagonalizable} \iff \dim(E_2) = \operatorname{nullity}(2I - A) = 3 - \operatorname{rank}(2I - A) = 2 \iff \operatorname{rank}(2I - A) = 1`,
          },
          {
            stepNumber: 2,
            title: 'Test A₁: Check rank(2I - A₁)',
            narration: String.raw`Compute $2I - A_1$ and inspect its rows immediately:`,
            algebra: String.raw`2I - A_1 = \begin{bmatrix} 2 & 0 & 2 \\ -1 & 0 & -1 \\ -1 & 0 & -1 \end{bmatrix} \xrightarrow{\text{RREF}} \begin{bmatrix} 1 & 0 & 1 \\ 0 & 0 & 0 \\ 0 & 0 & 0 \end{bmatrix} \implies \operatorname{rank} = 1,\; \operatorname{nullity} = 3 - 1 = 2`,
            qa: {
              id: 'qa-16-m2',
              studentName: 'Samir',
              studentInitials: 'SM',
              avatarColor: 'emerald',
              question: String.raw`I didn't even have to solve for $\lambda = 1$'s eigenvector to prove $A_1$ is diagonalizable?`,
              answer: String.raw`Exactly. Whenever a problem only asks whether $A$ is diagonalizable, you only need to check $\operatorname{nullity}(\lambda I - A) = \text{alg. mult.}$ for **repeated** eigenvalues. Non-repeated eigenvalues always have $\dim E_\lambda = 1$.`,
            },
          },
          {
            stepNumber: 3,
            title: 'Test A₂: Check rank(2I - A₂)',
            narration: String.raw`Now form $2I - A_2$ for the lower-triangular matrix $A_2$:`,
            algebra: String.raw`2I - A_2 = \begin{bmatrix} 1 & 0 & 0 \\ -1 & 0 & 0 \\ 3 & -5 & 0 \end{bmatrix} \xrightarrow{\text{RREF}} \begin{bmatrix} 1 & 0 & 0 \\ 0 & 1 & 0 \\ 0 & 0 & 0 \end{bmatrix} \implies \operatorname{rank} = 2,\; \operatorname{nullity} = 3 - 2 = 1 < 2`,
            qa: {
              id: 'qa-16-m3',
              studentName: 'Tessa',
              studentInitials: 'TS',
              avatarColor: 'rose',
              question: String.raw`$A_2$ has $\det(A_2) = 1\cdot 2\cdot 2 = 4 \neq 0$, so $A_2$ is invertible—yet it's not diagonalizable?`,
              answer: String.raw`Correct. $E_2(A_2)$ is only 1-dimensional (basis $\{(0,0,1)^T\}$), giving only $1 + 1 = 2$ total independent eigenvectors in $\mathbb{R}^3$. Invertibility only checks whether $\lambda = 0$ is absent; diagonalizability checks whether every repeated eigenvalue has a full-dimensional eigenspace.`,
            },
          },
          {
            stepNumber: 4,
            title: 'Assemble A₁ = P D P⁻¹ & Power Shortcut A₁¹³ (Anton Ex. 6)',
            narration: String.raw`For $A_1$, $E_2$ has basis $\mathbf{p}_1 = [-1, 0, 1]^T$, $\mathbf{p}_2 = [0, 1, 0]^T$, and $E_1$ gives $\mathbf{p}_3 = [-2, 1, 1]^T$. Thus $P = \begin{bmatrix} -1 & 0 & -2 \\ 0 & 1 & 1 \\ 1 & 0 & 1 \end{bmatrix}$ and $D = \operatorname{diag}(2, 2, 1)$, so $A_1^{13} = P\operatorname{diag}(2^{13}, 2^{13}, 1)P^{-1}$ directly—and even for non-diagonalizable $A_2$, Theorem 5.2.3 still tells us the eigenvalues of $A_2^{13}$ are $1^{13} = 1$ and $2^{13} = 8192$.`,
            algebra: String.raw`A_1^{13} = \begin{bmatrix} -1 & 0 & -2 \\ 0 & 1 & 1 \\ 1 & 0 & 1 \end{bmatrix}\begin{bmatrix} 8192 & 0 & 0 \\ 0 & 8192 & 0 \\ 0 & 0 & 1 \end{bmatrix}\begin{bmatrix} 1 & 0 & 2 \\ 1 & 1 & 1 \\ -1 & 0 & -1 \end{bmatrix} = \begin{bmatrix} -8190 & 0 & -16382 \\ 8191 & 8192 & 8191 \\ 8191 & 0 & 16383 \end{bmatrix}`,
          },
        ],
        finalSummary: String.raw`Two matrices with the exact same characteristic polynomial are NOT necessarily similar or both diagonalizable. Always compare **geometric multiplicity** ($\operatorname{nullity}(\lambda I - A)$) against **algebraic multiplicity** for every repeated eigenvalue.`,
      },
      stage5Lab: {
        intro: String.raw`Experiment directly with the 3-step pipeline $P^{-1} \to D^k \to P$ below to see column-order matching and the difference between diagonalizability and invertibility.`,
        challenges: [
          {
            id: 'ch-16-1',
            title: 'Break P D P⁻¹ With Misordered Columns',
            instruction: String.raw`Select **Reflection-Stretch [0 3; 2 −1]** and check the **Swap columns of P while keeping D fixed** box.`,
            revealInsight: String.raw`Swapping columns of $P$ without swapping diagonal entries of $D$ produces a completely different matrix $P_{\text{swap}} D P_{\text{swap}}^{-1} \neq A$.`,
          },
          {
            id: 'ch-16-2',
            title: 'Prove Diagonalizable ≠ Invertible',
            instruction: String.raw`Select **Singular yet Diag [1 1; 1 1]** ($\lambda_1 = 2, \lambda_2 = 0$) and click **Animate 3 Steps**.`,
            revealInsight: String.raw`The unit square collapses flat onto a 1D line during Step 2 ($D^k$) because $\lambda_2 = 0$, proving a singular matrix ($\det = 0$) can still be diagonalizable.`,
          },
          {
            id: 'ch-16-3',
            title: 'Spot Periodic Matrix Powers',
            instruction: String.raw`Select **Reflection [0 1; 1 0]** and slide exponent $k$ from $1$ up to $6$.`,
            revealInsight: String.raw`Since $D = \operatorname{diag}(1, -1)$, every even power has $D^{2m} = I_2 \implies A^{2m} = I_2$, and every odd power equals $A$.`,
          },
        ],
      },
      quickRecall: [
        {
          id: 'qr-16-1',
          sourceRef: 'Practice Problem',
          prompt: String.raw`Suppose $A$ is a **diagonalizable** $3\times 3$ matrix with characteristic polynomial $p(\lambda) = (\lambda - 1)^3$. What is $A^{25}$?`,
          options: [
            { label: 'A', text: String.raw`$25I_3$` },
            { label: 'B', text: String.raw`$I_3$` },
            { label: 'C', text: String.raw`$0_3$` },
            { label: 'D', text: String.raw`Cannot be determined without finding $P$` },
            { label: 'E', text: String.raw`$3^{25} I_3$` },
          ],
          correct: 'B',
          tag: 'Diagonalization Powers',
          hint: String.raw`Write $A = P D P^{-1}$. What MUST $D$ be when every eigenvalue equals $1$?`,
          solution: String.raw`All three eigenvalues are $\lambda = 1$, so $D = I_3$. Because $A$ is diagonalizable, $A = P I_3 P^{-1} = P P^{-1} = I_3$. Hence $A^{25} = I_3^{25} = I_3$.`,
        },
        {
          id: 'qr-16-2',
          sourceRef: 'Practice Problem',
          prompt: String.raw`A $3\times 3$ matrix $A$ has eigenvalues $\lambda = 3$ (eigenvector $[1, 1, 2]^T$) and $\lambda = 5$ (eigenvectors $[3, 1, 0]^T$ and $[4, 1, 1]^T$). Which pair $(P, D)$ satisfies $P^{-1} A P = D$?`,
          options: [
            { label: 'A', text: String.raw`$P = \begin{bmatrix} 1 & 1 & 2 \\ 4 & 1 & 1 \\ 3 & 1 & 0 \end{bmatrix},\; D = \begin{bmatrix} 3 & 0 & 0 \\ 0 & 5 & 0 \\ 0 & 0 & 5 \end{bmatrix}$` },
            { label: 'B', text: String.raw`$P = \begin{bmatrix} 3 & 4 & 1 \\ 1 & 1 & 1 \\ 0 & 1 & 2 \end{bmatrix},\; D = \begin{bmatrix} 3 & 0 & 0 \\ 0 & 5 & 0 \\ 0 & 0 & 5 \end{bmatrix}$` },
            { label: 'C', text: String.raw`$P = \begin{bmatrix} 3 & 1 & 0 \\ 1 & 1 & 2 \\ 4 & 1 & 1 \end{bmatrix},\; D = \begin{bmatrix} 5 & 0 & 0 \\ 0 & 3 & 0 \\ 0 & 0 & 5 \end{bmatrix}$` },
            { label: 'D', text: String.raw`$P = \begin{bmatrix} 4 & 3 & 1 \\ 1 & 1 & 1 \\ 1 & 0 & 2 \end{bmatrix},\; D = \begin{bmatrix} 3 & 0 & 0 \\ 0 & 5 & 0 \\ 0 & 0 & 5 \end{bmatrix}$` },
            { label: 'E', text: String.raw`$P = \begin{bmatrix} 3 & 1 & 4 \\ 1 & 1 & 1 \\ 0 & 2 & 1 \end{bmatrix},\; D = \begin{bmatrix} 5 & 0 & 0 \\ 0 & 3 & 0 \\ 0 & 0 & 5 \end{bmatrix}$` },
          ],
          correct: 'E',
          tag: 'Column Order in P and D',
          hint: String.raw`Eigenvectors go into COLUMNS (not rows) of $P$, in the exact same column order as their eigenvalues in $D$.`,
          solution: String.raw`Watch out for two traps: A and C place eigenvectors into *rows* instead of columns, and B/D put the $\lambda=3$ vector in column 3 while $3$ is in column 1 of $D$. Only **E** places $[3,1,0]^T$ (for $\lambda=5$), $[1,1,2]^T$ (for $\lambda=3$), and $[4,1,1]^T$ (for $\lambda=5$) as columns matching $D = \operatorname{diag}(5, 3, 5)$.`,
        },
        {
          id: 'qr-16-3',
          sourceRef: 'Practice Problem',
          prompt: String.raw`Which of the following statements are ALWAYS true for a $3\times 3$ matrix $A$?
**(I)** If $A$ has three distinct eigenvalues, then $A$ must be diagonalizable.
**(II)** If $A$ is diagonalizable, then $A$ must be invertible.`,
          options: [
            { label: 'A', text: String.raw`(I) only` },
            { label: 'B', text: String.raw`(II) only` },
            { label: 'C', text: String.raw`Both (I) and (II)` },
            { label: 'D', text: String.raw`Neither (I) nor (II)` },
            { label: 'E', text: String.raw`Only if $\det(A) > 0$` },
          ],
          correct: 'A',
          tag: 'Diagonalizability Criteria',
          hint: String.raw`Apply Theorem 5.2.2(b) to (I), and test $A = \operatorname{diag}(1, 2, 0)$ on (II).`,
          solution: String.raw`(I) is **TRUE** by Theorem 5.2.2(b): $3$ distinct eigenvalues guarantee $3$ linearly independent eigenvectors. (II) is **FALSE**: $A = \operatorname{diag}(1, 2, 0)$ is already diagonal (hence diagonalizable) yet $\det(A) = 0$ (not invertible).`,
        },
        {
          id: 'qr-16-4',
          sourceRef: 'Anton §5.2 Ex. 20',
          prompt: String.raw`Suppose $P^{-1} A P = D = \operatorname{diag}(-1, -1, 1)$. What are $A^{1000}$ and $A^{2301}$?`,
          options: [
            { label: 'A', text: String.raw`$A^{1000} = I_3$ and $A^{2301} = A$` },
            { label: 'B', text: String.raw`$A^{1000} = -I_3$ and $A^{2301} = -A$` },
            { label: 'C', text: String.raw`$A^{1000} = A$ and $A^{2301} = I_3$` },
            { label: 'D', text: String.raw`$A^{1000} = D$ and $A^{2301} = D$` },
            { label: 'E', text: String.raw`$A^{1000} = I_3$ and $A^{2301} = I_3$` },
          ],
          correct: 'A',
          hint: String.raw`Compute $D^{1000}$ and $D^{2301}$ using $(-1)^{\text{even}} = 1$ and $(-1)^{\text{odd}} = -1$.`,
          solution: String.raw`Since $(-1)^{1000} = 1$, $D^{1000} = I_3 \implies A^{1000} = P I_3 P^{-1} = I_3$. Since $(-1)^{2301} = -1$, $D^{2301} = D \implies A^{2301} = P D P^{-1} = A$.`,
        },
      ],
    },
    {
      id: 'lec-17-18',
      unitId: 'unit-1',
      numberLabel: '6.3',
      sectionRef: '§5.5',
      referencePdf: 'ch5-eigenvalues-markov.pdf (§5.5, pp. 332–342)',
      title: 'Dynamical Systems & Markov Chains',
      bigIdea:
        String.raw`Stepping a system forward via $\mathbf{x}_{k+1} = P\mathbf{x}_k$ multiplies every eigen-mode by $\lambda^k$, so modes with $|\lambda| < 1$ decay, $\lambda = 0$ vanishes immediately, and a regular Markov chain settles into its unique $\lambda = 1$ steady-state probability vector $\mathbf{q}$.`,
      flowType: 'rules-first',
      visualizerId: 'markov',
      quickFormulas: [
        {
          label: 'Markov Chain Evolution',
          math: String.raw`\mathbf{x}_{k+1} = P\mathbf{x}_k \implies \mathbf{x}_k = P^k \mathbf{x}_0, \qquad \sum_{i=1}^n p_{ij} = 1`,
          rule: String.raw`Column-stochastic rule: $p_{ij}$ moves FROM column $j$ TO row $i$ (columns sum to $1$).`,
        },
        {
          label: 'Steady-State Vector System',
          math: String.raw`(I - P)\mathbf{q} = \mathbf{0} \quad \text{subject to } q_1 + \cdots + q_n = 1,\; q_i \ge 0`,
          rule: String.raw`Unique $\mathbf{q} > \mathbf{0}$ and $\mathbf{x}_k \to \mathbf{q}$ for ALL $\mathbf{x}_0$ when $P$ is regular ($P^m > 0$).`,
        },
        {
          label: '2×2 Outflow = Inflow Shortcut',
          math: String.raw`P = \begin{bmatrix} 1-\alpha & \beta \\ \alpha & 1-\beta \end{bmatrix} \implies \alpha q_1 = \beta q_2,\;\; \mathbf{q} = \frac{1}{\alpha+\beta}\begin{bmatrix} \beta \\ \alpha \end{bmatrix}`,
          rule: String.raw`Quick check for any $2\times 2$ regular Markov chain.`,
        },
        {
          label: 'Eigen-Mode Evolution',
          math: String.raw`\mathbf{v}_t = A^t \mathbf{v}_0 = c_1 \lambda_1^t \mathbf{x}_1 + c_2 \lambda_2^t \mathbf{x}_2 + \cdots + c_n \lambda_n^t \mathbf{x}_n`,
          rule: String.raw`Modes with $|\lambda_i| < 1$ decay to $\mathbf{0}$; $\lambda_i = 0$ vanishes immediately at $t \ge 1$.`,
        },
      ],
      aiStarterPrompts: [
        String.raw`Give me geometric intuition for why initial market share $\mathbf{x}_0$ washes away in a regular Markov chain.`,
        String.raw`How can a stochastic matrix with zeros in $P$ still be regular, and when is it NOT regular?`,
        String.raw`Walk me through setting up $P$ from a word problem without accidentally transposing rows and columns.`,
      ],
      stage1Hook: {
        question:
          'If customers switch between two competing streaming services every year at fixed percentages, why does the market settle into the **exact same long-term split** no matter who started with 95% of the market?',
        narrative: String.raw`Suppose Channel 1 starts with a **95%** share, while in an alternate scenario Channel 1 starts at **10%**. If we represent year-$k$ market shares as a probability vector $\mathbf{x}_k$ (nonnegative entries summing to $1$) and encode yearly switching percentages into a transition matrix $P$, then next year's market is given by $\mathbf{x}_{k+1} = P\mathbf{x}_k$.

Over 15 years, both trajectories converge toward the exact same equilibrium split ($33.3\%$ vs. $66.7\%$), regardless of the starting distribution.

Memory of the initial state disappears because expanding $\mathbf{x}_0$ in eigenvectors of $P$ separates the $\lambda_1 = 1$ equilibrium mode $\mathbf{q}$ ($P\mathbf{q} = \mathbf{q}$) from secondary modes with $|\lambda_2| = 0.7 < 1$, whose contributions $(0.7)^k$ decay exponentially to zero.`,
        visualCaption:
          'Starting from either 95% or 10%, both trajectories converge onto the same equilibrium q₁ = 1/3 under the transition matrix P.',
        takeaway:
          'Repeatedly multiplying x_{k+1} = Px_k drives positive-transition markets toward a unique steady-state vector q satisfying Pq = q.',
      },
      stage2Theory: {
        sourcePdf: 'ch5-eigenvalues-markov.pdf (§5.5, pp. 332–342)',
        items: [
          {
            badge: 'Definition 1 (§5.5, p. 335)',
            title: 'Probability Vectors, Stochastic Matrices & Markov Chains',
            formalStatement: String.raw`A **probability vector** has nonnegative entries summing to $1$. A square matrix whose **columns** are probability vectors is a **stochastic matrix**.

A **Markov chain** is a dynamical system whose state vectors are probability vectors evolving by $\mathbf{x}(k + 1) = P\mathbf{x}(k)$ (so $\mathbf{x}_k = P^k \mathbf{x}_0$), where $p_{ij}$ is the probability of moving **FROM state $j$** (column) **TO state $i$** (row).`,
            math: String.raw`\mathbf{x}_{k+1} = P\mathbf{x}_k \implies \mathbf{x}_k = P^k \mathbf{x}_0, \qquad p_{ij} = \Pr(\text{state } i \text{ at } k+1 \mid \text{state } j \text{ at } k)`,
            visualTranslation: String.raw`Each column $j$ of $P$ accounts for where 100% of state $j$'s population moves at the next step (FROM column $j \to$ TO row $i$). Because every column sums to $1$, total probability is conserved at every step.`,
          },
          {
            badge: 'Definition 2 & Theorem 5.5.1 (§5.5, pp. 338–339)',
            title: 'Regular Markov Chains & Steady-State Vector q',
            formalStatement: String.raw`A stochastic matrix $P$ is **regular** if $P$ or *some positive power* $P^m$ ($m \ge 1$) has **all strictly positive entries** (no zeros anywhere in $P^m$).

**Theorem 5.5.1:** If $P$ is regular, then:
(a) There is a **unique** probability vector $\mathbf{q}$ with positive entries satisfying $P\mathbf{q} = \mathbf{q}$ (called the **steady-state vector**).
(b) For ANY initial probability vector $\mathbf{x}_0$, $P^k \mathbf{x}_0 \to \mathbf{q}$ as $k \to \infty$.
(c) $P^k \to Q = [\mathbf{q}\;\; \mathbf{q}\;\; \cdots\;\; \mathbf{q}]$.`,
            math: String.raw`P\mathbf{q} = \mathbf{q} \iff (I - P)\mathbf{q} = \mathbf{0} \quad \text{with } q_1 + q_2 + \dots + q_n = 1,\; q_i \ge 0`,
            visualTranslation: String.raw`Regularity means that after some finite number of steps $m$, every state can reach every other state with nonzero probability—there are no absorbing traps and no strictly alternating cycles like $\begin{bmatrix}0&1\\1&0\end{bmatrix}$.`,
          },
          {
            badge: 'Eigen-Decomposition Evolution (§5.5)',
            title: 'General Dynamical Systems via Eigenvalues',
            formalStatement: String.raw`If $\mathbf{v}_{t+1} = A\mathbf{v}_t$ and initial state $\mathbf{v}_0 = c_1\mathbf{x}_1 + c_2\mathbf{x}_2 + \dots + c_n\mathbf{x}_n$ is written in terms of eigenvectors of $A$ with eigenvalues $\lambda_1, \dots, \lambda_n$, then at any time $t \ge 0$:`,
            math: String.raw`\mathbf{v}_t = A^t \mathbf{v}_0 = c_1 \lambda_1^t \mathbf{x}_1 + c_2 \lambda_2^t \mathbf{x}_2 + \dots + c_n \lambda_n^t \mathbf{x}_n`,
            visualTranslation: String.raw`View $\mathbf{v}_0$ as a combination of eigen-modes $\mathbf{x}_i$. As $t$ increases, modes with $|\lambda_i| < 1$ decay to $\mathbf{0}$, $\lambda_i = 0$ vanishes immediately at $t=1$, and $\lambda_i = 1$ persists as the steady equilibrium.`,
          },
        ],
        examRadar: [
          {
            trapTitle: 'Pitfall #1: FROM Column → TO Row',
            detail: String.raw`A common error in §5.5 is accidentally **transposing $P$**. Always verify that every **column** of your transition matrix sums to $1$ ($p_{ij}$ = probability of moving FROM column $j$ TO row $i$).`,
          },
          {
            trapTitle: 'Pitfall #2: A Zero in P Does Not Rule Out Regularity',
            detail: String.raw`The matrix $C = \begin{bmatrix} 1/2 & 1 \\ 1/2 & 0 \end{bmatrix}$ has a zero, yet $C^2 = \begin{bmatrix} 3/4 & 1/2 \\ 1/4 & 1/2 \end{bmatrix} > 0$, so $C$ **is regular**. Only absorbing columns (like $[0,1]^T$) or cyclic swaps (like $\begin{bmatrix}0&1\\1&0\end{bmatrix}$) retain zeros in all powers.`,
          },
          {
            trapTitle: 'Pitfall #3: Steady-State Vector Must Be a Probability Vector',
            detail: String.raw`"Any solution of $(I-P)\mathbf{q}=\mathbf{0}$ is a steady-state vector" is **FALSE** ($\mathbf{0}$ and negative multiples are not probability vectors). Entries must sum to $1$ **and** be nonnegative.`,
          },
          {
            trapTitle: 'Pitfall #4: Complex or Negative Eigenvalues in Stochastic Matrices',
            detail: String.raw`Every stochastic matrix has $\lambda_1 = 1$, and all other eigenvalues satisfy $|\lambda_i| \le 1$. When $\lambda_2 = -1$ (such as $\begin{bmatrix}0&1\\1&0\end{bmatrix}$), $P^k$ oscillates forever instead of converging.`,
          },
        ],
      },
      stage3Walkthrough1: {
        title: 'Market Share Evolution & Exact Steady-State Vector q',
        sourceRef: 'Anton §5.5 Examples 1, 2, 5 & 8 (pp. 332–339)',
        difficulty: 'Foundational',
        problemStatement: String.raw`Two competing TV channels start with an even $50\% / 50\%$ split, $\mathbf{x}_0 = \begin{bmatrix} 0.5 \\ 0.5 \end{bmatrix}$. Each year, Channel 1 retains $80\%$ of its viewers (losing $20\%$ to Channel 2), while Channel 2 retains $90\%$ of its viewers (losing $10\%$ to Channel 1). Build $P$, compute $\mathbf{x}_1$ and $\mathbf{x}_3$, verify regularity, and find the exact long-term steady-state vector $\mathbf{q}$.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Assemble Transition Matrix P (FROM Column → TO Row)',
            narration: String.raw`Place "from Channel 1" in Column 1 ($0.8$ stays in Row 1, $0.2$ moves to Row 2) and "from Channel 2" in Column 2 ($0.1$ moves to Row 1, $0.9$ stays in Row 2). Both columns sum to $1$.`,
            algebra: String.raw`P = \begin{bmatrix} 0.8 & 0.1 \\ 0.2 & 0.9 \end{bmatrix}, \qquad \mathbf{x}_0 = \begin{bmatrix} 0.5 \\ 0.5 \end{bmatrix}`,
            visualCue: 'Plotting initial year k = 0 at 50% Channel 1 and 50% Channel 2.',
          },
          {
            stepNumber: 2,
            title: 'Compute Year 1 State x₁ = P x₀',
            narration: String.raw`Multiply $P\mathbf{x}_0$ to forecast market shares after 1 year:`,
            algebra: String.raw`\mathbf{x}_1 = \begin{bmatrix} 0.8 & 0.1 \\ 0.2 & 0.9 \end{bmatrix}\begin{bmatrix} 0.5 \\ 0.5 \end{bmatrix} = \begin{bmatrix} 0.40 + 0.05 \\ 0.10 + 0.45 \end{bmatrix} = \begin{bmatrix} 0.45 \\ 0.55 \end{bmatrix}`,
            visualCue: 'Trajectory steps forward to k = 1: Channel 1 = 45%, Channel 2 = 55%.',
          },
          {
            stepNumber: 3,
            title: 'Jump to Year 3 via x₃ = P³ x₀',
            narration: String.raw`Iterating $\mathbf{x}_2 = P\mathbf{x}_1 = [0.415, 0.585]^T$ and $\mathbf{x}_3 = P\mathbf{x}_2$ gives the exact same result as computing $P^3\mathbf{x}_0$ directly:`,
            algebra: String.raw`\mathbf{x}_3 = P^3 \mathbf{x}_0 = \begin{bmatrix} 0.562 & 0.219 \\ 0.438 & 0.781 \end{bmatrix}\begin{bmatrix} 0.5 \\ 0.5 \end{bmatrix} = \begin{bmatrix} 0.3905 \\ 0.6095 \end{bmatrix}`,
            visualCue: 'Trajectory advances to k = 3: Channel 1 = 39.05%, Channel 2 = 60.95%.',
            qa: {
              id: 'qa-17-s3',
              studentName: 'Elena',
              studentInitials: 'EL',
              avatarColor: 'cyan',
              question: String.raw`In $P^3$, both columns still sum to $1$ ($0.562+0.438=1$ and $0.219+0.781=1$). Do columns of $P^k$ always keep summing to $1$?`,
              answer: String.raw`Yes. Because total probability is $100\%$ conserved at every step, multiplying stochastic matrices always produces another stochastic matrix whose columns sum to $1$. Checking column sums of $P^k$ is a reliable built-in check.`,
            },
          },
          {
            stepNumber: 4,
            title: 'Solve Equilibrium Pq = q as (I - P)q = 0',
            narration: String.raw`When the market reaches its equilibrium $\mathbf{q}$, next year equals this year: $P\mathbf{q} = \mathbf{q}$, which rearranges to $(I - P)\mathbf{q} = \mathbf{0}$ with $q_1 + q_2 = 1$:`,
            algebra: String.raw`(I - P)\mathbf{q} = \begin{bmatrix} 0.2 & -0.1 \\ -0.2 & 0.1 \end{bmatrix}\begin{bmatrix} q_1 \\ q_2 \end{bmatrix} = \begin{bmatrix} 0 \\ 0 \end{bmatrix} \implies 0.2q_1 = 0.1q_2 \implies q_1 = \frac{1}{2}q_2`,
            visualCue: 'Steady-state asymptotes at q₁ = 1/3 (33.3%) and q₂ = 2/3 (66.7%).',
            qa: {
              id: 'qa-17-s4',
              studentName: 'Devon',
              studentInitials: 'DV',
              avatarColor: 'amber',
              question: String.raw`Why did Row 2 of $I - P$ turn out to be the exact negative of Row 1?`,
              answer: String.raw`Because every column of $P$ sums to $1$, every column of $I - P$ always sums to $0$. That guarantees $\det(I - P) = 0$ (so $\lambda = 1$ is always an eigenvalue of any transition matrix) and leaves a free parameter $s$ pinned down by $q_1 + q_2 = 1$.`,
            },
          },
          {
            stepNumber: 5,
            title: 'Normalize q & Verify Starting-State Independence',
            narration: String.raw`Enforce $q_1 + q_2 = 1$: substituting $q_1 = \frac{1}{2}q_2$ gives $\frac{3}{2}q_2 = 1 \implies q_2 = \frac{2}{3}$ and $q_1 = \frac{1}{3}$. Both the $50\%$ start and a $90\%$ start converge onto $\mathbf{q} = [1/3,\; 2/3]^T$ because all entries of $P$ are strictly positive.`,
            algebra: String.raw`\frac{1}{2}q_2 + q_2 = 1 \implies q_2 = \frac{2}{3},\;\; q_1 = \frac{1}{3} \implies \mathbf{q} = \begin{bmatrix} 1/3 \\ 2/3 \end{bmatrix} \approx \begin{bmatrix} 0.3333 \\ 0.6667 \end{bmatrix}`,
            visualCue: 'Convergence of both 50% and 90% starting trajectories onto [1/3, 2/3]ᵀ.',
          },
        ],
        finalSummary: String.raw`For any $2\times 2$ positive-entry transition matrix $P = \begin{bmatrix} 1-\alpha & \beta \\ \alpha & 1-\beta \end{bmatrix}$, equilibrium $P\mathbf{q} = \mathbf{q}$ says $\alpha q_1 = \beta q_2$ (outflow equals inflow), giving $\mathbf{q} = \frac{1}{\alpha + \beta}\begin{bmatrix} \beta \\ \alpha \end{bmatrix}$.`,
      },
      stage4Walkthrough2: {
        title: 'Regularity With Zeros, Two-Box Chain & Eigen-Mode Evolution',
        sourceRef: 'Practice Problems & Anton §5.5 Ex. 7',
        difficulty: 'Advanced',
        problemStatement: String.raw`**Part A:** A ball bounces between Box A and Box B. From Box A it has a $70\%$ chance of landing back in Box A; from Box B it has a $25\%$ chance of landing in Box A. In the long run, what exact fraction of bounces land in Box A?
**Part B:** A dynamical system $\mathbf{v}_{t+1} = A\mathbf{v}_t$ has eigenvalues $\lambda_1 = 1, \lambda_2 = 1/2, \lambda_3 = 0$, eigenvectors $\mathbf{x}_1 = (60,20,30)^T$, $\mathbf{x}_2 = (-60,-30,90)^T$, and $\mathbf{x}_3$, with $\mathbf{v}_0 = 500\mathbf{x}_1 + 200\mathbf{x}_2 + 100\mathbf{x}_3$. Find the **2nd component** of $\mathbf{v}_2$.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Part A: Build the Column-Stochastic Matrix Carefully',
            narration: String.raw`Read the transitions carefully: "From Box A, $70\%$ stays in A" implies $30\%$ moves to B (Column 1 = $[0.70, 0.30]^T$). "From Box B, $25\%$ lands in A" implies $75\%$ stays in B (Column 2 = $[0.25, 0.75]^T$).`,
            algebra: String.raw`P = \begin{bmatrix} 0.70 & 0.25 \\ 0.30 & 0.75 \end{bmatrix} \quad (\text{all entries } > 0 \implies \text{regular})`,
          },
          {
            stepNumber: 2,
            title: 'Part A: Solve (I - P)q = 0 Using Exact Fractions',
            narration: String.raw`To avoid rounding error, keep exact fractions when solving $(I - P)\mathbf{q} = \mathbf{0}$:`,
            algebra: String.raw`I - P = \begin{bmatrix} 0.30 & -0.25 \\ -0.30 & 0.25 \end{bmatrix} \implies 0.30 q_A = 0.25 q_B \implies 6 q_A = 5 q_B \implies q_B = \frac{6}{5}q_A`,
            qa: {
              id: 'qa-17-m2',
              studentName: 'Jordan',
              studentInitials: 'JD',
              avatarColor: 'emerald',
              question: String.raw`With $6 q_A = 5 q_B$, do I even need to invert a matrix?`,
              answer: String.raw`No. Impose $q_A + q_B = 1$: $q_A + \frac{6}{5}q_A = \frac{11}{5}q_A = 1 \implies q_A = \frac{5}{11}$ and $q_B = \frac{6}{11}$.`,
            },
          },
          {
            stepNumber: 3,
            title: 'Part B: Apply Eigen-Decomposition at t = 2',
            narration: String.raw`For the dynamical system $\mathbf{v}_t = 500\lambda_1^t\mathbf{x}_1 + 200\lambda_2^t\mathbf{x}_2 + 100\lambda_3^t\mathbf{x}_3$, plug in $t = 2$ and evaluate each scalar power $\lambda_i^2$ first:`,
            algebra: String.raw`\mathbf{v}_2 = 500(1)^2\mathbf{x}_1 + 200\left(\frac{1}{2}\right)^2\mathbf{x}_2 + 100(0)^2\mathbf{x}_3 = 500\mathbf{x}_1 + 50\mathbf{x}_2 + \mathbf{0}`,
            qa: {
              id: 'qa-17-m3',
              studentName: 'Aisha',
              studentInitials: 'AS',
              avatarColor: 'amber',
              question: String.raw`Why didn't the problem give the coordinates of $\mathbf{x}_3$?`,
              answer: String.raw`Because $\lambda_3 = 0$, the term $100(0)^t\mathbf{x}_3$ equals $\mathbf{0}$ for every $t \ge 1$. You never need $\mathbf{x}_3$.`,
            },
          },
          {
            stepNumber: 4,
            title: 'Part B: Extract Only the 2nd Component',
            narration: String.raw`Read off the 2nd entries of $\mathbf{x}_1 = (60, \mathbf{20}, 30)^T$ and $\mathbf{x}_2 = (-60, \mathbf{-30}, 90)^T$ without computing components 1 and 3:`,
            algebra: String.raw`(\mathbf{v}_2)_2 = 500(20) + 50(-30) + 0 = 10000 - 1500 = 8500`,
          },
        ],
        finalSummary: String.raw`Whether solving a regular Markov chain via $(I-P)\mathbf{q}=\mathbf{0}$ or evaluating a multi-mode dynamical system $\sum c_i \lambda_i^t \mathbf{x}_i$, eigenvalues govern the long-term behavior.`,
      },
      stage5Lab: {
        intro: String.raw`Unlock the Markov Chain & Dynamical System simulator below and run all 3 lab experiments.`,
        challenges: [
          {
            id: 'ch-17-1',
            title: 'Verify Regularity of Matrix C',
            instruction: String.raw`Select **Matrix C [0.5 1; 0.5 0]**, step from $k = 1$ to $k = 2$, and inspect $P^k$ entries.`,
            revealInsight: String.raw`At $k=1$, $C$ has a zero in entry $(2,2)$, yet at $k=2$, $C^2 = \begin{bmatrix}0.75 & 0.5\\ 0.25 & 0.5\end{bmatrix}$ has all entries strictly positive, proving regularity.`,
          },
          {
            id: 'ch-17-2',
            title: 'Contrast Regular vs. Absorbing Independence',
            instruction: String.raw`Slide **Initial State 1 probability** from $0.05$ to $0.95$ on **Ball-Box** (regular), then compare with **Matrix A** (absorbing).`,
            revealInsight: String.raw`For Ball-Box, every initial split converges to $[5/11, 6/11]^T \approx [0.455, 0.545]^T$. For Absorbing A, State 2 traps everything into $[0, 1]^T$ and the zero in row 1 never disappears in $A^k$.`,
          },
          {
            id: 'ch-17-3',
            title: 'Watch the λ = 0 Mode Vanish Immediately',
            instruction: String.raw`Switch to the **Eigen-Decomposition** tab and slide $t$ from $0 \to 1 \to 2 \to 8$.`,
            revealInsight: String.raw`At $t = 1$, $\lambda_3^1 = 0$ immediately eliminates the $\mathbf{x}_3$ term; at $t = 2$, Component 2 reaches $8500$; as $t \to 8$, Component 2 approaches its $\lambda_1 = 1$ equilibrium of $10000$.`,
          },
        ],
      },
      quickRecall: [
        {
          id: 'qr-17-1',
          sourceRef: 'Practice Problem',
          prompt: String.raw`A ball bounces between Box A and Box B. If it is in Box A, it has a $70\%$ chance of landing back in Box A. If it is in Box B, it has a $25\%$ chance of landing in Box A. After many bounces, approximately what fraction of the time does the ball land in Box A?`,
          options: [
            { label: 'A', text: String.raw`$2/3$` },
            { label: 'B', text: String.raw`$6/11$` },
            { label: 'C', text: String.raw`$12/19$` },
            { label: 'D', text: String.raw`$5/11$` },
            { label: 'E', text: String.raw`$14/15$` },
          ],
          correct: 'D',
          tag: 'Markov Equilibrium',
          hint: String.raw`Form $P = \begin{bmatrix} 0.70 & 0.25 \\ 0.30 & 0.75 \end{bmatrix}$ and balance outflow from A ($0.30 q_A$) with inflow from B ($0.25 q_B$).`,
          solution: String.raw`Solving $(I - P)\mathbf{q} = \mathbf{0}$ gives $0.30 q_A - 0.25 q_B = 0 \implies q_B = \frac{6}{5}q_A$. Since $q_A + q_B = 1$, we get $\frac{11}{5}q_A = 1 \implies q_A = \frac{5}{11}$.`,
        },
        {
          id: 'qr-17-2',
          sourceRef: 'Anton §5.5 Ex. 9',
          prompt: String.raw`Consider the $3\times 3$ stochastic matrix $P = \begin{bmatrix} 1/2 & 1/2 & 0 \\ 1/4 & 1/2 & 1/3 \\ 1/4 & 0 & 2/3 \end{bmatrix}$. Is $P$ regular, and what is its steady-state vector $\mathbf{q}$?`,
          options: [
            { label: 'A', text: String.raw`Regular; $\mathbf{q} = [4/11,\; 4/11,\; 3/11]^T$` },
            { label: 'B', text: String.raw`Regular; $\mathbf{q} = [3/11,\; 4/11,\; 4/11]^T$` },
            { label: 'C', text: String.raw`Regular; $\mathbf{q} = [1/3,\; 1/3,\; 1/3]^T$` },
            { label: 'D', text: String.raw`Not regular, because $P$ contains two zeros` },
            { label: 'E', text: String.raw`Not stochastic` },
          ],
          correct: 'A',
          hint: String.raw`Check $P^2 > 0$, then use the top row of $(I-P)\mathbf{q}=\mathbf{0}$ ($\frac{1}{2}q_1 - \frac{1}{2}q_2 = 0 \implies q_1 = q_2$) and bottom row ($\frac{1}{3}q_3 = \frac{1}{4}q_1$).`,
          solution: String.raw`Every entry of $P^2$ is strictly positive (e.g., entry $(1,3)$ is $\frac{1}{2}(0)+\frac{1}{2}(\frac{1}{3})+0 = \frac{1}{6} > 0$, entry $(3,2)$ is $\frac{1}{4}(\frac{1}{2})+0+0 = \frac{1}{8} > 0$), so $P$ is regular. From $(I-P)\mathbf{q}=\mathbf{0}$: row 1 gives $q_1 = q_2$; row 3 gives $-\frac{1}{4}q_1 + \frac{1}{3}q_3 = 0 \implies q_3 = \frac{3}{4}q_1$. Normalizing $q_1 + q_1 + \frac{3}{4}q_1 = \frac{11}{4}q_1 = 1$ yields $\mathbf{q} = [4/11,\; 4/11,\; 3/11]^T$.`,
        },
        {
          id: 'qr-17-3',
          sourceRef: 'Anton §5.5 Ex. 15',
          prompt: String.raw`In a region of $125{,}000$ residents, each year $5\%$ of city dwellers move to the suburbs and $3\%$ of suburban residents move to the city. What is the long-term steady-state city population?`,
          options: [
            { label: 'A', text: String.raw`$78{,}125$` },
            { label: 'B', text: String.raw`$46{,}875$` },
            { label: 'C', text: String.raw`$62{,}500$` },
            { label: 'D', text: String.raw`$50{,}000$` },
            { label: 'E', text: String.raw`$37{,}500$` },
          ],
          correct: 'B',
          hint: String.raw`Balance outflow = inflow: $0.05 q_{\text{city}} = 0.03 q_{\text{sub}}$.`,
          solution: String.raw`The transition matrix is $P = \begin{bmatrix} 0.95 & 0.03 \\ 0.05 & 0.97 \end{bmatrix}$. Setting $0.05 q_1 = 0.03 q_2$ gives $q_1 = \frac{3}{8}$, $q_2 = \frac{5}{8}$. Multiplying by $125{,}000$ gives $\frac{3}{8}(125{,}000) = 46{,}875$ city residents.`,
        },
        {
          id: 'qr-17-4',
          sourceRef: 'Anton §5.5 TF(a)–(g)',
          prompt: String.raw`Which of the following statements about Markov chains is **FALSE**?`,
          options: [
            { label: 'A', text: String.raw`$[1/3,\; 0,\; 2/3]^T$ is a valid probability vector.` },
            { label: 'B', text: String.raw`Every regular stochastic matrix has $\lambda = 1$ as an eigenvalue.` },
            { label: 'C', text: String.raw`The square of every regular stochastic matrix is stochastic.` },
            { label: 'D', text: String.raw`Any solution $\mathbf{q}$ of $(I - P)\mathbf{q} = \mathbf{0}$ is a steady-state vector of the Markov chain.` },
            { label: 'E', text: String.raw`The matrix $\begin{bmatrix} 0.2 & 1 \\ 0.8 & 0 \end{bmatrix}$ is regular.` },
          ],
          correct: 'D',
          hint: String.raw`What about $\mathbf{q} = \mathbf{0}$ or $\mathbf{q} = [-2/3, -1/3]^T$?`,
          solution: String.raw`Option **D** is **FALSE** (Anton §5.5 TF(d)): a steady-state vector must solve $(I-P)\mathbf{q}=\mathbf{0}$ **AND** be a probability vector (nonnegative entries summing to $1$). All other options are true.`,
        },
      ],
    },
  ],
  summary: {
    unitId: 'unit-1',
    title: 'Unit 6 Summary: Eigenvalues & Diagonalization',
    subtitle: 'Review §5.1, §5.2, and §5.5 with multi-concept synthesis questions.',
    cheatSheet: [
      {
        heading: 'Eigenvalues & Eigenvectors (§5.1)',
        formula: String.raw`p(\lambda) = \det(\lambda I - A) = 0, \quad E_\lambda = \ker(\lambda I - A)`,
        points: [
          String.raw`Row operations DO NOT preserve eigenvalues; only row-reduce $(\lambda I - A)$ AFTER plugging in $\lambda$.`,
          String.raw`$\mathbf{x} \neq \mathbf{0}$ for eigenvectors (yet $\mathbf{0} \in E_\lambda$); $\lambda = 0$ IS allowed iff $A$ is singular (Thm 5.1.4).`,
          String.raw`Quick check: $\sum \lambda_i = \operatorname{tr}(A)$ and $\prod \lambda_i = \det(A)$.`,
        ],
      },
      {
        heading: 'Diagonalization (§5.2)',
        formula: String.raw`P^{-1} A P = D \iff A = P D P^{-1} \implies A^k = P D^k P^{-1}`,
        points: [
          String.raw`Columns of $P$ = $n$ linearly independent eigenvectors in the exact same order as $D$.`,
          String.raw`Thm 5.2.4: Diagonalizable $\iff$ geom. mult. ($\operatorname{nullity}(\lambda I - A)$) $=$ alg. mult. for every $\lambda$.`,
          String.raw`Diagonalizable $\not\Rightarrow$ invertible ($\lambda = 0$ allowed). Invertible $\not\Rightarrow$ diagonalizable (shears).`,
        ],
      },
      {
        heading: 'Dynamical Systems & Markov (§5.5)',
        formula: String.raw`\mathbf{v}_t = \sum c_i \lambda_i^t \mathbf{x}_i, \qquad (I - P)\mathbf{q} = \mathbf{0}, \;\; \sum q_i = 1`,
        points: [
          String.raw`Transition matrix $P$: FROM column $j$ $\to$ TO row $i$ (columns sum to $1$).`,
          String.raw`Regular $\iff$ SOME $P^m$ has all entries $> 0$ $\implies$ unique steady state $\mathbf{q}$ independent of $\mathbf{x}_0$.`,
          String.raw`Modes with $|\lambda| < 1$ decay to $0$; $\lambda = 0$ vanishes immediately at $t \ge 1$.`,
        ],
      },
    ],
    mcqs: [
      {
        id: 'u1-sum-1',
        sourceRef: 'Anton §5.2 Thm 5.2.3',
        prompt: String.raw`Let $A$ be a $3\times 3$ matrix with eigenvalues $\lambda_1 = 2$, $\lambda_2 = -1$, and $\lambda_3 = 5$. What is $\det(A^2 + I_3)$?`,
        options: [
          { label: 'A', text: String.raw`$260$` },
          { label: 'B', text: String.raw`$10$` },
          { label: 'C', text: String.raw`$130$` },
          { label: 'D', text: String.raw`$-10$` },
          { label: 'E', text: String.raw`$520$` },
        ],
        correct: 'A',
        hint: String.raw`If $\lambda$ is an eigenvalue of $A$, then $\lambda^2 + 1$ is an eigenvalue of $A^2 + I_3$.`,
        solution: String.raw`Every eigenvalue $\lambda_i$ of $A$ maps under $A^2 + I_3$ to $\lambda_i^2 + 1$: $5, 2, 26$. The determinant equals the product of eigenvalues: $5 \cdot 2 \cdot 26 = 260$.`,
      },
      {
        id: 'u1-sum-2',
        sourceRef: 'Anton §5.2 Ex. 2',
        prompt: String.raw`Suppose $A = \begin{bmatrix} 1 & 0 & 0 \\ 1 & 2 & 0 \\ -3 & 5 & 2 \end{bmatrix}$. Which statement is TRUE?`,
        options: [
          { label: 'A', text: String.raw`$A$ is both invertible and diagonalizable` },
          { label: 'B', text: String.raw`$A$ is invertible, yet NOT diagonalizable` },
          { label: 'C', text: String.raw`$A$ is diagonalizable, yet NOT invertible` },
          { label: 'D', text: String.raw`$A$ is neither invertible nor diagonalizable` },
          { label: 'E', text: String.raw`$A$ has eigenvalues $1, 2, 5$` },
        ],
        correct: 'B',
        hint: String.raw`Check $\det(A) = 4 \neq 0$, then check $\operatorname{rank}(2I - A)$.`,
        solution: String.raw`Lower triangular $\implies$ eigenvalues $1, 2, 2$ and $\det(A) = 4 \neq 0$ (invertible). Yet $2I - A = \begin{bmatrix} 1 & 0 & 0 \\ -1 & 0 & 0 \\ 3 & -5 & 0 \end{bmatrix}$ has rank $2 \implies \dim E_2 = 1 < 2$, so $A$ is NOT diagonalizable.`,
      },
      {
        id: 'u1-sum-3',
        sourceRef: 'Practice Problem',
        prompt: String.raw`Given a $3\times 3$ matrix $A = \begin{bmatrix} * & * & * \\ -2 & 1 & 4 \\ * & * & * \end{bmatrix}$ (rows 1 and 3 unknown) and eigenvector $\mathbf{v} = \begin{bmatrix} -1 \\ -2 \\ 1 \end{bmatrix}$, what is the corresponding eigenvalue $\lambda$?`,
        options: [
          { label: 'A', text: String.raw`$4$` },
          { label: 'B', text: String.raw`$0$` },
          { label: 'C', text: String.raw`$-1$` },
          { label: 'D', text: String.raw`$-2$` },
          { label: 'E', text: String.raw`Cannot be determined` },
        ],
        correct: 'D',
        tag: 'Eigenvalue Row Property',
        hint: String.raw`Match the 2nd component of $A\mathbf{v}$ to the 2nd component of $\lambda\mathbf{v}$.`,
        solution: String.raw`Row 2 of $A\mathbf{v}$ equals $(-2)(-1) + (1)(-2) + (4)(1) = 4$. Since $A\mathbf{v} = \lambda\mathbf{v}$, Row 2 also equals $\lambda(-2) = -2\lambda$, so $\lambda = -2$.`,
      },
      {
        id: 'u1-sum-4',
        sourceRef: 'Anton §5.2 Ex. 2',
        prompt: String.raw`Which similarity invariant proves immediately that $A = \begin{bmatrix} 4 & -1 \\ 2 & 4 \end{bmatrix}$ and $B = \begin{bmatrix} 4 & 1 \\ 2 & 4 \end{bmatrix}$ are NOT similar?`,
        options: [
          { label: 'A', text: String.raw`Trace ($\operatorname{tr}(A) \neq \operatorname{tr}(B)$)` },
          { label: 'B', text: String.raw`Determinant ($\det(A) = 18 \neq 14 = \det(B)$)` },
          { label: 'C', text: String.raw`Rank ($\operatorname{rank}(A) \neq \operatorname{rank}(B)$)` },
          { label: 'D', text: String.raw`Nullity` },
          { label: 'E', text: String.raw`They ARE similar because they have the same diagonal` },
        ],
        correct: 'B',
        hint: String.raw`Compare $\operatorname{tr}$ and $\det$ of $A$ and $B$ (Anton §5.2 Table 1).`,
        solution: String.raw`Both have trace $8$ and rank $2$, yet $\det(A) = 16 - (-2) = 18$ while $\det(B) = 16 - 2 = 14$. Since similar matrices MUST have identical determinants, $A$ and $B$ cannot be similar.`,
      },
      {
        id: 'u1-sum-5',
        sourceRef: 'Practice Problem',
        prompt: String.raw`Suppose a $3\times 3$ matrix $A$ has eigenvalues $1$, $2$, and $-3$. What is $\operatorname{tr}(A^2)$?`,
        options: [
          { label: 'A', text: String.raw`$0$` },
          { label: 'B', text: String.raw`$14$` },
          { label: 'C', text: String.raw`$-6$` },
          { label: 'D', text: String.raw`$36$` },
          { label: 'E', text: String.raw`$6$` },
        ],
        correct: 'B',
        tag: 'Trace & Matrix Powers',
        hint: String.raw`The eigenvalues of $A^2$ are $\lambda_1^2, \lambda_2^2, \lambda_3^2$, and the trace equals the sum of eigenvalues.`,
        solution: String.raw`By Theorem 5.2.3 (and the spectral mapping property of eigenvalues), the eigenvalues of $A^2$ are $1^2 = 1$, $2^2 = 4$, and $(-3)^2 = 9$. Hence $\operatorname{tr}(A^2) = 1 + 4 + 9 = 14$.`,
      },
      {
        id: 'u1-sum-6',
        sourceRef: 'Anton §5.5 Ex. 13',
        prompt: String.raw`Air quality is Good or Bad. If Good today, $95\%$ chance Good tomorrow; if Bad today, $45\%$ chance Bad tomorrow. If today has a $20\%$ chance of being Good ($80\%$ Bad), what is the probability tomorrow is Good?`,
        options: [
          { label: 'A', text: String.raw`$0.63$` },
          { label: 'B', text: String.raw`$0.55$` },
          { label: 'C', text: String.raw`$0.37$` },
          { label: 'D', text: String.raw`$0.95$` },
          { label: 'E', text: String.raw`$0.70$` },
        ],
        correct: 'A',
        hint: String.raw`Build $P = \begin{bmatrix} 0.95 & 0.55 \\ 0.05 & 0.45 \end{bmatrix}$ and compute Row 1 of $P[0.2,\; 0.8]^T$.`,
        solution: String.raw`From Bad today, $1 - 0.45 = 0.55$ chance of Good tomorrow, so $P = \begin{bmatrix} 0.95 & 0.55 \\ 0.05 & 0.45 \end{bmatrix}$. Multiplying by $[0.2, 0.8]^T$ gives $\Pr(\text{Good}) = 0.95(0.2) + 0.55(0.8) = 0.19 + 0.44 = 0.63$.`,
      },
    ],
  },
};
