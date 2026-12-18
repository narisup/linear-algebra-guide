import { UnitData } from '../types/curriculum';

export const UNIT_POST_2: UnitData = {
  id: 'unit-post-2',
  blockId: 'block-3',
  number: 6,
  title: 'Dimension, Fundamental Spaces & Cryptography',
  shortTitle: 'Dimension, Spaces & Hill Ciphers',
  sections: '§4.6, §4.8, §10.13 (11th §4.5, §4.7, §10.14)',
  accent: 'rose',
  summaryTitleOverride: 'Summary & MCQs',
  lectures: [
    // =========================================================================
    // LESSON: DIMENSION & FUNDAMENTAL BASIS THEOREMS (§4.5)
    // =========================================================================
    {
      id: 'lec-post-5',
      unitId: 'unit-post-2',
      numberLabel: '5.2',
      sectionRef: '§4.5',
      referencePdf: 'Anton 11th ed. §4.5 Dimension (Ch. 4 Ref)',
      title: 'Dimension & Basis Theorems',
      bigIdea:
        'Discover why every basis of a space has the exact same vector count, and use that count to cut basis proofs in half.',
      flowType: 'rules-first',
      visualizerId: 'basis-coordinates',
      quickFormulas: [
        {
          label: 'Standard Space Dimensions',
          math: String.raw`\dim(\mathbb{R}^n) = n,\qquad \dim(P_n) = n + 1,\qquad \dim(M_{mn}) = mn,\qquad \dim(\{\mathbf{0}\}) = 0`,
          rule: 'ALL bases for a finite-dimensional vector space V contain the exact same number of vectors, denoted dim(V).',
        },
        {
          label: 'Half-is-Enough Theorem',
          math: String.raw`\dim(V) = n \;\text{ and }\; |S| = n \implies \bigl(S \text{ LI} \iff S \text{ spans } V \iff S \text{ basis}\bigr)`,
          rule: 'ONLY works when |S| equals dim(V) exactly. Saves half the algebraic check.',
        },
        {
          label: 'Plus/Minus & Shrink/Extend Theorems',
          math: String.raw`(\text{LI set}) \subseteq \text{Basis} \subseteq (\text{Spanning set}), \qquad \dim(W) \le \dim(V)`,
          rule: 'If W ⊆ V is a subspace with dim(W) = dim(V), then W = V',
        },
        {
          label: 'Dimension of Homogeneous Solution Space',
          math: String.raw`\dim\{\mathbf{x}\in\mathbb{R}^n : A\mathbf{x}=\mathbf{0}\} = n - r = (\text{number of free variables})`,
          rule: 'Each free parameter set to 1 (others 0) produces one basis vector of the solution space.',
        },
      ],
      aiStarterPrompts: [
        String.raw`Explain why the Half-is-Enough Theorem only applies when $|S| = \dim(V)$.`,
        String.raw`How do I shrink $5$ vectors in $\mathbb{R}^3$ down to a basis for their span?`,
        String.raw`Why is the dimension of the solution space to $A\mathbf{x} = \mathbf{0}$ equal to the number of free variables?`,
      ],
      stage1Hook: {
        question: String.raw`Why does every valid basis of $\mathbb{R}^3$ contain strictly $3$ vectors, never $2$ and never $4$, even though there are infinitely many tilted axes to choose from?`,
        narrative: String.raw`Look at the skewed coordinate grid in $\mathbb{R}^2$ on the right built from $\mathbf{v}_1$ and $\mathbf{v}_2$. One arrow can never escape a line, and three arrows in $\mathbb{R}^2$ always include a redundant one, so every valid grid uses strictly $2$ independent vectors.

That invariant count is the **dimension $\dim(V)$**: the exact number of independent degrees of freedom inside a space. For instance, $\mathbb{R}^3$ has dimension $3$, $2\times 3$ matrices have dimension $6$, and degree-$\le 2$ polynomials $P_2$ have dimension $3$ (counting the constant term).

Once you know $\dim(V) = n$, checking a candidate set of size $n$ takes half the work: proving independence alone, or spanning alone, automatically gives a full basis.`,
        visualCaption:
          'Every valid grid basis of ℝ² needs strictly 2 independent vectors, showing the invariant count dim(ℝ²) = 2.',
        takeaway:
          'Every basis of V has size dim(V). When a set has exactly dim(V) vectors, proving linear independence or spanning alone proves it is a basis.',
      },
      stage2Theory: {
        sourcePdf: 'Anton 11th ed. §4.5 · Ch. 4 Reference',
        items: [
          {
            badge: '4.5 Theorem 4.5.1 & Standard Dimensions',
            title: 'Dimension Invariance & Standard Space Counts',
            formalStatement: String.raw`Every basis of a finite-dimensional vector space $V$ contains the **exact same number of vectors**, defined as the **dimension** $\dim(V)$. Every linearly independent set in $V$ has size at most $\dim(V)$, and every spanning set has size at least $\dim(V)$.`,
            math: String.raw`\dim(\mathbb{R}^n) = n,\qquad \dim(P_n) = n + 1,\qquad \dim(M_{mn}) = mn,\qquad \dim(\{\mathbf{0}\}) = 0`,
            visualTranslation: String.raw`Failure case: three polynomials $\{1, x, x^2\}$ can never span $P_3$ because $\dim(P_3) = 3 + 1 = 4$, leaving $x^3$ completely unreachable.`,
          },
          {
            badge: '4.5 Theorems 4.5.2–4.5.4 (Plus/Minus, Shrink/Extend, Half-is-Enough)',
            title: 'Plus/Minus, Extend/Shrink & Half-is-Enough',
            formalStatement: String.raw`Three rules govern how bases grow, shrink, and get verified:`,
            math: String.raw`(|S| = \dim V \;\text{ and }\; S \text{ linearly independent}) \implies S \text{ is a basis of } V`,
            bullets: [
              String.raw`**Plus/Minus rule:** Adding a vector $\mathbf{v} \notin \operatorname{span}(S)$ keeps $S$ linearly independent; removing a redundant vector $\mathbf{v} \in \operatorname{span}(S \setminus \{\mathbf{v}\})$ leaves $\operatorname{span}(S)$ unchanged.`,
              String.raw`**Extend or shrink:** Any linearly independent set in $V$ can be extended to a basis; any spanning set can be shrunk to a basis.`,
              String.raw`**Half-is-Enough:** When $\dim(V) = n$ and $|S| = n$, $S$ is a basis if **either** $S$ is linearly independent **or** $S$ spans $V$.`,
            ],
            visualTranslation: String.raw`Failure case: two independent vectors $(1, 0, 0)$ and $(0, 1, 0)$ in $\mathbb{R}^3$ do not trigger Half-is-Enough because $2 \neq \dim(\mathbb{R}^3) = 3$. Size must match $\dim(V)$ exactly.`,
          },
          {
            badge: '4.5 Subspace Dimension & Solution Spaces (Thm 4.5.5)',
            title: 'Subspace Equality & Homogeneous Solution-Space Dimension',
            formalStatement: String.raw`If $W$ is a subspace of a finite-dimensional space $V$, then $\dim(W) \le \dim(V)$, with $\dim(W) = \dim(V)$ **if and only if** $W = V$.

For the homogeneous solution space of $A\mathbf{x} = \mathbf{0}$ ($n$ unknowns and $r$ leading $1$s in REF/RREF), each free variable contributes one basis vector, so the dimension equals $n - r$.`,
            math: String.raw`\dim\{\mathbf{x} \in \mathbb{R}^n : A\mathbf{x} = \mathbf{0}\} = n - r = (\text{number of free variables})`,
            visualTranslation: String.raw`Concrete check: if a $2\times 4$ matrix reduces to $r = 2$ leading $1$s, then $4 - 2 = 2$ free parameters produce a $2$-vector basis for the solution space.`,
          },
        ],
        examRadar: [
          {
            trapTitle: 'Pitfall #1: Applying Half-is-Enough When |S| ≠ dim(V)',
            detail: String.raw`Three linearly independent vectors in $\mathbb{R}^4$ do NOT form a basis of $\mathbb{R}^4$. Half-is-Enough ONLY triggers when $|S|$ equals $\dim(V)$ **on the nose**.`,
          },
          {
            trapTitle: 'Pitfall #2: P_n Has Dimension n + 1 (Watch Constant Term 1)',
            detail: String.raw`A $3$-polynomial linearly independent set in $P_3$ does NOT span $P_3$ because $\dim(P_3) = 4$, not $3$. Likewise $\dim(M_{2\times 3}) = 6$, and symmetric $n\times n$ matrices have $\dim = \frac{n(n+1)}{2}$.`,
          },
          {
            trapTitle: 'Pitfall #3: Writing Solution-Space Basis Instead of Parameter Equations',
            detail: String.raw`If $A\mathbf{x} = \mathbf{0}$ solves to $x_1 = 2s - t,\; x_2 = s,\; x_3 = t$, the **dimension** is $2$ (two free parameters $s, t$), and a **basis** consists of the two numeric vectors $(2,1,0)^T$ and $(-1,0,1)^T$—NOT the scalar formula itself.`,
          },
        ],
      },
      stage3Walkthrough1: {
        title: 'Basis & Dimension of a Solution Space',
        sourceRef: 'Anton §4.5 Ex. 3 & §4.7 Ex. 4 Structure (p. 240)',
        difficulty: 'Foundational',
        problemStatement: String.raw`Find a basis for and the dimension of the solution space $W$ of the homogeneous system:
$$\begin{cases} 2x_1 + 2x_2 - x_3 + x_5 = 0 \\ -x_1 - x_2 + 2x_3 - 3x_4 + x_5 = 0 \\ x_1 + x_2 - 2x_3 - x_5 = 0 \\ x_3 + x_4 + x_5 = 0 \end{cases}$$`,
        steps: [
          {
            stepNumber: 1,
            title: 'Write Coefficient Matrix A and Reduce to RREF',
            narration: String.raw`Notice $n = 5$ unknowns. Put the coefficients into $A$ (swap $R_1$ with $R_3$ first) and reduce to RREF:`,
            algebra: String.raw`A = \begin{bmatrix} 2&2&-1&0&1 \\ -1&-1&2&-3&1 \\ 1&1&-2&0&-1 \\ 0&0&1&1&1 \end{bmatrix} \sim \operatorname{rref}(A) = \begin{bmatrix} 1&1&0&0&1 \\ 0&0&1&0&1 \\ 0&0&0&1&0 \\ 0&0&0&0&0 \end{bmatrix}`,
            visualCue: 'Three pivots sit in Columns 1, 3, and 4 -> r = 3 leading variables',
          },
          {
            stepNumber: 2,
            title: 'Identify Leading vs. Free Variables (n - r = 2)',
            narration: String.raw`Columns $1, 3, 4$ hold leading $1$s ($x_1, x_3, x_4$), leaving Columns **$2$ and $5$ ($x_2, x_5$)** as free parameters $s$ and $t$:`,
            algebra: String.raw`x_1 = -s - t,\quad x_2 = s,\quad x_3 = -t,\quad x_4 = 0,\quad x_5 = t`,
            visualCue: 'Number of free variables = 5 - 3 = 2 -> dim(W) will equal 2',
          },
          {
            stepNumber: 3,
            title: 'Decompose General Solution Into Parameter Vectors',
            narration: String.raw`Factor out the free parameters $s$ and $t$ cleanly (setting $(s,t)=(1,0)$ then $(0,1)$):`,
            algebra: String.raw`\mathbf{x} = s\begin{bmatrix}-1\\1\\0\\0\\0\end{bmatrix} + t\begin{bmatrix}-1\\0\\-1\\0\\1\end{bmatrix}`,
            visualCue: 'Every solution is a unique linear combination of these two vectors',
            qa: {
              id: 'qa-post5-s3',
              studentName: 'Noah',
              studentInitials: 'NH',
              avatarColor: 'cyan',
              question: String.raw`Why are these two parameter vectors guaranteed to be linearly independent without doing another $\det$ check?`,
              answer: String.raw`Look at rows $2$ and $5$ (the free slots). Vector 1 has $(1, 0)$ in those slots while Vector 2 has $(0, 1)$, essentially the standard basis of $\mathbb{R}^2$ sitting inside those two rows. If $s\mathbf{v}_1 + t\mathbf{v}_2 = \mathbf{0}$, rows 2 and 5 force $s = 0$ and $t = 0$ immediately.`,
            },
          },
          {
            stepNumber: 4,
            title: 'State Basis & Exact Dimension',
            narration: String.raw`Record both the vector basis and the dimension $\dim(W)$ clearly:`,
            algebra: String.raw`\text{Basis for } W:\; \left\{(-1,1,0,0,0)^T,\; (-1,0,-1,0,1)^T\right\}, \qquad \dim(W) = 2`,
            visualCue: 'Double-check: 3 pivots + 2 dim(W) = 5 unknowns',
          },
        ],
        finalSummary: String.raw`Reducing $A\mathbf{x}=\mathbf{0}$ to RREF reveals $r = 3$ pivots and $n - r = 2$ free parameters, giving $\dim(W) = 2$ with one basis vector per free variable.`,
      },
      stage4Walkthrough2: {
        title: 'Subspace Dimensions, Symmetries & Half-is-Enough',
        sourceRef: 'Anton §4.5 Subspace Counting & Half-is-Enough Practice',
        difficulty: 'Advanced',
        problemStatement: String.raw`**Part A:** Find $\dim(W)$ for the subspace $W = \{A \in M_{3\times 3} : A^T = A\}$ of all $3\times 3$ symmetric matrices.
**Part B:** Let $W = \operatorname{span}\{1 + x^2,\; 2 - x,\; 3 + x + x^2\}$ in $P_2$. Without solving a $3\times 3$ system for an arbitrary target, decide if $W = P_2$ using dimension + Half-is-Enough.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Part A: Count Independent Free Entries in Symmetric 3×3 A',
            narration: String.raw`In a $3\times 3$ symmetric matrix $A^T = A$, the $3$ subdiagonal entries mirror the $3$ superdiagonal entries, leaving $3$ diagonal + $3$ upper-triangle = $6$ independent entries:`,
            algebra: String.raw`A = \begin{bmatrix} a & d & e \\ d & b & f \\ e & f & c \end{bmatrix} \implies \dim(W) = 6 \quad \left(\text{In general, } \frac{n(n+1)}{2}\right)`,
            visualCue: 'Think: 6 basis matrices (3 diagonal E_ii plus 3 symmetric pairs E_ij + E_ji)',
          },
          {
            stepNumber: 2,
            title: 'Part B: Check Dimension of P₂ & Linear Independence Shortcut',
            narration: String.raw`Here $\dim(P_2) = 2 + 1 = 3$ and $S$ has $|S| = 3$ polynomials. Check if the 3 polynomials are linearly independent via determinant or inspection:`,
            algebra: String.raw`(1 + x^2) + (2 - x) = 3 - x + x^2 \neq 3 + x + x^2,\qquad \det\begin{bmatrix}1&2&3\\0&-1&1\\1&0&1\end{bmatrix} = 1(-1) + 1(2 + 3) = 4 \neq 0`,
            visualCue: 'Wait carefully. Let us verify det([1 2 3; 0 -1 1; 1 0 1]): 1(-1) - 0 + 1(2 - (-3)) = -1 + 5 = 4 ≠ 0',
            qa: {
              id: 'qa-post5-m2',
              studentName: 'Elena',
              studentInitials: 'EL',
              avatarColor: 'amber',
              question: String.raw`Once $\det = 4 \neq 0$ proves the 3 polynomials are linearly independent, why don't we also need to verify they span $P_2$?`,
              answer: String.raw`By **Half-is-Enough**. Because $\dim(P_2) = 3$ and $S$ already has $3$ linearly independent elements, $\dim(\operatorname{span}(S)) = 3 = \dim(P_2)$, forcing $W = P_2$ automatically.`,
            },
          },
        ],
        finalSummary: String.raw`Symmetric $n\times n$ matrices have $\dim = n(n+1)/2$ ($6$ for $3\times 3$), and Half-is-Enough turns a full $W = P_2$ basis check into one quick $3\times 3$ determinant test ($\det = 4 \neq 0$).`,
      },
      stage5Lab: {
        intro: 'Experiment with Basis Coordinates to reinforce Dimension & Half-is-Enough concepts.',
        challenges: [
          {
            id: 'post5-ch1',
            title: 'Why 2 Non-Parallel Vectors in ℝ² Always Span ℝ²',
            instruction: 'Pick "Skewed Basis" and verify det([v₁ v₂]) ≠ 0, then drag v₁ close to v₂ until det approaches 0.',
            revealInsight: 'Whenever dim(ℝ²) = 2 and you have 2 non-parallel vectors, Half-is-Enough guarantees they span all of ℝ² immediately',
          },
          {
            id: 'post5-ch2',
            title: 'Extending a 1D Line to a 2D Basis',
            instruction: 'Fix v₁ = (2, 1) and move v₂ slightly off the line y = ½x.',
            revealInsight: 'Plus/Minus Theorem in action: adding ANY single vector outside span{v₁} raises the dimension from 1 to 2—completing a basis for ℝ²',
          },
        ],
      },
      quickRecall: [
        {
          id: 'qr-post5-1',
          tag: '§4.5 · Space Dimensions',
          sourceRef: 'Anton §4.5',
          prompt: String.raw`What is $\dim(W)$ if $W = \{p(x) \in P_4 : p(0) = 0 \text{ and } p'(0) = 0\}$?`,
          options: [
            { label: 'A', text: String.raw`$2$` },
            { label: 'B', text: String.raw`$3$` },
            { label: 'C', text: String.raw`$4$` },
            { label: 'D', text: String.raw`$5$` },
            { label: 'E', text: String.raw`$1$` },
          ],
          correct: 'B',
          hint: String.raw`Write $p(x) = a_0 + a_1 x + a_2 x^2 + a_3 x^3 + a_4 x^4$: $p(0)=0 \implies a_0=0$, $p'(0)=0 \implies a_1=0$.`,
          solution: String.raw`$p(0) = a_0 = 0$ and $p'(0) = a_1 = 0$ eliminate the first two coefficients, leaving $p(x) = a_2 x^2 + a_3 x^3 + a_4 x^4 = \operatorname{span}\{x^2, x^3, x^4\}$. Since $\{x^2, x^3, x^4\}$ is linearly independent, $\dim(W) = 3$ (starting from $\dim(P_4)=5$, two independent constraints subtract $2$).`,
        },
        {
          id: 'qr-post5-2',
          tag: '§4.5 · Half-is-Enough',
          sourceRef: 'Anton Thm 4.5.4',
          prompt: String.raw`Suppose $S$ is a subset of $P_3$ containing **$4$** polynomials that are linearly independent. Which conclusion MUST follow?`,
          options: [
            { label: 'A', text: String.raw`$S$ is a basis for $P_3$, and every polynomial in $P_3$ has a unique expression in terms of $S$` },
            { label: 'B', text: String.raw`$S$ might still fail to span $P_3$ until we test arbitrary $a+bx+cx^2+dx^3$` },
            { label: 'C', text: String.raw`$\dim(P_3) = 3$, so $S$ is actually impossible` },
            { label: 'D', text: String.raw`$S$ spans $P_3$ only if $S = \{1, x, x^2, x^3\}$` },
            { label: 'E', text: String.raw`One polynomial in $S$ can be deleted without changing $\operatorname{span}(S)$` },
          ],
          correct: 'A',
          hint: String.raw`Remember $\dim(P_3) = 4$, and $|S| = 4$ matches $\dim(P_3)$.`,
          solution: String.raw`Because $\dim(P_3) = 4$ and $|S| = 4$, the Half-is-Enough Theorem guarantees that linear independence alone proves $S$ also spans $P_3$, making $S$ a basis for $P_3$.`,
        },
        {
          id: 'qr-post5-3',
          tag: '§4.5 · Solution Space Dimension',
          sourceRef: 'Anton §4.5',
          prompt: String.raw`A $4 \times 7$ matrix $A$ reduces to an RREF with **$3$ nonzero rows**. What is the dimension of the solution space of $A\mathbf{x} = \mathbf{0}$?`,
          options: [
            { label: 'A', text: String.raw`$1$` },
            { label: 'B', text: String.raw`$3$` },
            { label: 'C', text: String.raw`$4$` },
            { label: 'D', text: String.raw`$7$` },
            { label: 'E', text: String.raw`Cannot be determined without knowing the entries of $A$` },
          ],
          correct: 'C',
          hint: String.raw`Free variables = (number of unknowns $n$) minus (number of leading $1$s $r$).`,
          solution: String.raw`Since $A$ has $n = 7$ columns (unknowns) and $r = 3$ leading $1$s in RREF, there are $n - r = 7 - 3 = 4$ free parameters, so the solution space has dimension $4$.`,
        },
        {
          id: 'qr-post5-4',
          tag: '§4.5 · Subspace Traps',
          sourceRef: 'Anton §4.5',
          prompt: String.raw`Let $W$ be a subspace of $V$ with $\dim(V) = 5$. Which statement is **FALSE**?`,
          options: [
            { label: 'A', text: String.raw`$\dim(W) \le 5$` },
            { label: 'B', text: String.raw`If $\dim(W) = 5$, then $W = V$` },
            { label: 'C', text: String.raw`Any set of $4$ linearly independent vectors in $V$ can be extended to a basis of $V$` },
            { label: 'D', text: String.raw`Any set of $4$ vectors in $V$ can span $V$` },
            { label: 'E', text: String.raw`If $W = \{\mathbf{0}\}$, then $\dim(W) = 0$` },
          ],
          correct: 'D',
          hint: String.raw`Can fewer than $\dim(V) = 5$ vectors EVER span a $5$-dimensional space?`,
          solution: String.raw`Statement D is **FALSE**: a spanning set for a $5$-dimensional space MUST contain at least $5$ vectors—$4$ vectors can span at most a $4$-dimensional subspace.`,
        },
      ],
    },

    // =========================================================================
    // LESSON: ROW, COLUMN & NULL SPACE (§4.7)
    // =========================================================================
    {
      id: 'lec-post-6',
      unitId: 'unit-post-2',
      numberLabel: '5.3',
      sectionRef: '§4.7',
      referencePdf: 'ch4-post-midterm.pdf (Anton §4.7, pp. 237–247)',
      title: 'Row, Column & Null Space',
      bigIdea:
        'Separate a matrix into its three fundamental subspaces, see which ones survive row reduction, and connect rank and nullity to column count.',
      flowType: 'rules-first',
      visualizerId: 'fundamental-spaces',
      quickFormulas: [
        {
          label: 'The Three Fundamental Subspaces (m × n Matrix A)',
          math: String.raw`\operatorname{row}(A) \subseteq \mathbb{R}^n,\qquad \operatorname{col}(A) \subseteq \mathbb{R}^m,\qquad \operatorname{null}(A) = \{\mathbf{x}\in\mathbb{R}^n : A\mathbf{x}=\mathbf{0}\} \subseteq \mathbb{R}^n`,
          rule: 'Watch ambient dimensions. Rows & null vectors have length n (# cols); column vectors have height m (# rows).',
        },
        {
          label: 'Row-Operation Preservation vs. Mutation',
          math: String.raw`\text{Row Ops preserve: } \operatorname{row}(A),\; \operatorname{null}(A),\; \text{column dependency relations} \quad\Big|\quad \text{CHANGES: } \operatorname{col}(A).`,
          rule: 'NEVER take RREF columns for col(A): use RREF ONLY to locate which ORIGINAL columns of A have leading 1s',
        },
        {
          label: 'Consistency via Column Space',
          math: String.raw`A\mathbf{x} = \mathbf{b} \text{ is consistent} \iff \mathbf{b} \in \operatorname{col}(A)`,
          rule: 'If consistent, every solution has the form x = x₀ + x_h where x_h ∈ null(A).',
        },
        {
          label: 'Rank & Nullity Balance (m × n Matrix A)',
          math: String.raw`\dim(\operatorname{row}(A)) = \dim(\operatorname{col}(A)) = \operatorname{rank}(A) = r,\qquad \operatorname{nullity}(A) = n - r \implies \operatorname{rank}(A)+\operatorname{nullity}(A)=n`,
          rule: 'Transpose shortcut: to get a basis for row(A) made ONLY from original rows of A, find pivot cols of Aᵀ',
        },
      ],
      aiStarterPrompts: [
        String.raw`Why do elementary row operations preserve $\operatorname{row}(A)$ and $\operatorname{null}(A)$ while CHANGING $\operatorname{col}(A)$?`,
        String.raw`Why can I use REF instead of full RREF to find bases for $\operatorname{row}(A)$ and $\operatorname{col}(A)$, and when do I need RREF?`,
        String.raw`How do I write non-pivot vectors as linear combinations of the pivot basis vectors directly from RREF?`,
      ],
      stage1Hook: {
        question: String.raw`When you row-reduce a matrix $A$ to echelon form $R$, why can you read the row space straight from $R$, yet taking columns from $R$ gives the wrong column space?`,
        narrative: String.raw`Take the $2\times 2$ matrix $A$ with rows $(1, 2)$ and $(2, 4)$. Both columns of $A$ are multiples of $(1, 2)^T$, so geometrically $\operatorname{col}(A)$ is the **slanted line $y = 2x$**.

Now apply one row operation $R_2 - 2R_1$ to get $R$ with rows $(1, 2)$ and $(0, 0)$. Look at the first column of $R$: it turned into $(1, 0)^T$, which points along the **horizontal $x$-axis** instead of $y = 2x$.

Even though row reduction rotates the column space, two things never change: the span of the rows stays $\operatorname{span}\{(1, 2)\}$, and the recipe linking the columns ($\text{Col } 2 = 2\cdot\text{Col } 1$) survives intact.`,
        visualCaption:
          'Row reduction turns Col(A) from y = 2x into Col(R) along y = 0, while Row(A) and the column dependency Col 2 = 2·Col 1 stay unchanged.',
        takeaway:
          'Row operations preserve row(A), null(A), and column dependencies, yet change col(A). Read row(A) from RREF rows and col(A) from original columns of A.',
      },
      stage2Theory: {
        sourcePdf: 'Anton 11th ed. §4.7 (pp. 237–247)',
        items: [
          {
            badge: '4.7 Defs. 1–2 & Theorem 4.7.1 (pp. 237–239)',
            title: 'The Three Fundamental Subspaces & Ambient Spaces',
            formalStatement: String.raw`Every $m\times n$ matrix $A$ defines three fundamental subspaces:
- **Row space $\operatorname{row}(A) \subseteq \mathbb{R}^n$:** span of the $m$ row vectors of $A$ (each has length $n$).
- **Column space $\operatorname{col}(A) \subseteq \mathbb{R}^m$:** span of the $n$ column vectors of $A$ (each has height $m$). The system $A\mathbf{x} = \mathbf{b}$ is consistent **if and only if** $\mathbf{b} \in \operatorname{col}(A)$.
- **Null space $\operatorname{null}(A) \subseteq \mathbb{R}^n$:** all solutions $\{\mathbf{x}\in\mathbb{R}^n : A\mathbf{x} = \mathbf{0}\}$.`,
            math: String.raw`\operatorname{row}(A),\;\operatorname{null}(A) \subseteq \mathbb{R}^n, \qquad \operatorname{col}(A) \subseteq \mathbb{R}^m`,
            visualTranslation: String.raw`Failure case: for a $3\times 5$ matrix $A$, $\operatorname{col}(A)$ contains $3$-entry vectors in $\mathbb{R}^3$ while $\operatorname{row}(A)$ and $\operatorname{null}(A)$ contain $5$-entry vectors in $\mathbb{R}^5$. Mixing $\mathbb{R}^3$ and $\mathbb{R}^5$ fails immediately.`,
          },
          {
            badge: '4.7 Theorems 4.7.3–4.7.6 (pp. 239–243)',
            title: 'What Row Operations Preserve vs. Change',
            formalStatement: String.raw`Elementary row operations take linear combinations of rows, leaving $\operatorname{row}(A)$, $\operatorname{null}(A)$, and all linear dependency relations among columns completely intact. However, row operations **change $\operatorname{col}(A)$**.`,
            math: String.raw`\text{Row ops preserve } \operatorname{row}(A) \text{ and } \operatorname{null}(A), \qquad \text{yet change } \operatorname{col}(A)`,
            visualTranslation: String.raw`Failure case: reducing $A$ with columns $(1, 2)^T$ and $(2, 4)^T$ to $R$ with columns $(1, 0)^T$ and $(2, 0)^T$ rotates the column space from $y = 2x$ onto $y = 0$. Taking columns from $R$ gives the wrong subspace.`,
          },
          {
            badge: '4.7 Rank-Nullity & Basis Recipe (pp. 241–246)',
            title: 'Basis Recipe & Rank-Nullity Balance',
            formalStatement: String.raw`Reduce $A$ to an echelon form $R$ (any REF suffices for bases; full RREF also reads column dependencies directly):
- **Basis for $\operatorname{row}(A)$:** The $r$ nonzero rows of $R$.
- **Basis for $\operatorname{col}(A)$:** The columns of **original $A$** in the positions of the leading $1$s of $R$.
- **Basis for $\operatorname{null}(A)$:** Solve $R\mathbf{x} = \mathbf{0}$ by setting each of the $n - r$ free variables to $1$ and the others to $0$.`,
            math: String.raw`\dim(\operatorname{row}(A)) = \dim(\operatorname{col}(A)) = \operatorname{rank}(A) = r, \qquad \operatorname{rank}(A) + \operatorname{nullity}(A) = n`,
            visualTranslation: String.raw`Concrete check: a $4\times 6$ matrix with $r = 3$ pivots has $\operatorname{rank}(A) = 3$ and $\operatorname{nullity}(A) = 6 - 3 = 3$, because every column is either a pivot column or a free column.`,
          },
        ],
        examRadar: [
          {
            trapTitle: 'Pitfall #1: Copying RREF Columns Instead of Original Columns for col(A)',
            detail: String.raw`If RREF has leading $1$s in Columns $1, 3, 5$, selecting $(1,0,0,0)^T, (0,1,0,0)^T, (0,0,1,0)^T$ from RREF is the **most common error**. Always go back to **ORIGINAL $A$** and extract Columns $1, 3, 5$.`,
          },
          {
            trapTitle: 'Pitfall #2: Ambient Space Confusion (ℝᵐ vs ℝⁿ) on Rectangular A',
            detail: String.raw`For a $3\times 5$ matrix $A$: $\operatorname{col}(A)$ lives in **$\mathbb{R}^3$**, while $\operatorname{row}(A)$ and $\operatorname{null}(A)$ live in **$\mathbb{R}^5$**. Checking vector length immediately eliminates wrong MC options.`,
          },
          {
            trapTitle: 'Pitfall #3: "RREF Rows Are Original Rows of A" (Transpose Method)',
            detail: String.raw`By default, the nonzero rows of REF/RREF span $\operatorname{row}(A)$, NOT necessarily consisting of original rows of $A$. Only if a question specifically asks *"find a subset of the original row vectors of $A$ forming a basis for $\operatorname{row}(A)$"* do you reduce $A^T$ instead.`,
          },
          {
            trapTitle: 'Pitfall #4: Counting Free Variables in RREF(A)',
            detail: String.raw`Every non-pivot column among the $n$ columns of $A$ corresponds to one free variable, and each free variable contributes exactly one basis vector to $\operatorname{null}(A)$. So if $\operatorname{rref}(A)$ has $r$ leading $1$s, then $\dim \operatorname{null}(A) = n - r$. Count columns of $A$, not rows.`,
          },
        ],
      },
      stage3Walkthrough1: {
        title: 'Bases for row(A) and col(A) From a 4 × 6 Matrix',
        sourceRef: 'Anton 11th ed. §4.7 Examples 6 & 7 (pp. 242–243)',
        difficulty: 'Foundational',
        problemStatement: String.raw`Find bases for the row space and column space of:
$$A = \begin{bmatrix} 1 & -3 & 4 & -2 & 5 & 4 \\ 2 & -6 & 9 & -1 & 8 & 2 \\ 2 & -6 & 9 & -1 & 9 & 7 \\ -1 & 3 & -4 & 2 & -5 & -4 \end{bmatrix}$$`,
        steps: [
          {
            stepNumber: 1,
            title: 'Reduce A to Row Echelon Form R',
            narration: String.raw`Apply Gaussian elimination to reach REF $R$ (note REF suffices when we only need bases for $\operatorname{row}(A)$ and $\operatorname{col}(A)$):`,
            algebra: String.raw`R = \begin{bmatrix} 1 & -3 & 4 & -2 & 5 & 4 \\ 0 & 0 & 1 & 3 & -2 & -6 \\ 0 & 0 & 0 & 0 & 1 & 5 \\ 0 & 0 & 0 & 0 & 0 & 0 \end{bmatrix}`,
            visualCue: 'Three nonzero rows, with leading 1s sitting in Columns 1, 3, and 5',
          },
          {
            stepNumber: 2,
            title: 'Read Basis for row(A) Directly From Nonzero Rows of R',
            narration: String.raw`Since row ops preserve $\operatorname{row}(A)$, the three nonzero rows of $R$ form a valid basis for $\operatorname{row}(A) \subseteq \mathbb{R}^6$:`,
            algebra: String.raw`\text{row}(A) \text{ basis: } \left\{\; [1,-3,4,-2,5,4],\; [0,0,1,3,-2,-6],\; [0,0,0,0,1,5] \;\right\}`,
            visualCue: 'Three length-6 row vectors -> rank(A) = 3',
          },
          {
            stepNumber: 3,
            title: 'Return to ORIGINAL A for Pivot Columns 1, 3, 5 → col(A)',
            narration: String.raw`The leading $1$s of $R$ live in Columns $1, 3, 5$. Go back to the **ORIGINAL matrix $A$** and extract Columns $1, 3, 5$:`,
            algebra: String.raw`\text{col}(A) \text{ basis: } \left\{\; \begin{bmatrix}1\\2\\2\\-1\end{bmatrix},\; \begin{bmatrix}4\\9\\9\\-4\end{bmatrix},\; \begin{bmatrix}5\\8\\9\\-5\end{bmatrix} \;\right\} \subset \mathbb{R}^4`,
            visualCue: 'Notice Row 4 in original col vectors is nonzero (-1, -4, -5), whereas in R Row 4 was all zeros',
            qa: {
              id: 'qa-post6-s3',
              studentName: 'Maya',
              studentInitials: 'MY',
              avatarColor: 'cyan',
              question: String.raw`Wait: look at the 4th entry of those original column vectors ($-1, -4, -5$). In $R$, the entire 4th row became zeros. Why would choosing columns from $R$ fail?`,
              answer: String.raw`Because every column of $R$ ends in $0$, $\operatorname{col}(R)$ is trapped in $x_4 = 0$, whereas $\operatorname{col}(A)$ tilts out into $x_4 \neq 0$ (since Row $4 = -R_1$ of $A$). That proves visually why you **MUST return to original $A$** for $\operatorname{col}(A)$.`,
            },
          },
          {
            stepNumber: 4,
            title: 'Quick Nullity Prediction Check',
            narration: String.raw`Since $A$ has $n = 6$ columns and $\operatorname{rank}(A) = 3$, columns $2, 4, 6$ are free, predicting $\operatorname{nullity}(A) = 6 - 3 = 3$ without extra work.`,
            algebra: String.raw`\operatorname{rank}(A) = 3,\qquad \operatorname{nullity}(A) = 6 - 3 = 3`,
            visualCue: 'rank + nullity = 3 + 3 = 6 columns',
          },
        ],
        finalSummary: String.raw`Always take nonzero rows of REF/RREF for $\operatorname{row}(A)$, and ALWAYS return to the **original columns of $A$** matching the leading-$1$ positions for $\operatorname{col}(A)$.`,
      },
      stage4Walkthrough2: {
        title: 'Subset Basis + Exact Dependency Equations via RREF',
        sourceRef: 'Anton 11th ed. §4.7 Example 10 & Algorithm Box (pp. 245–246)',
        difficulty: 'Advanced',
        problemStatement: String.raw`Given $\mathbf{v}_1 = (1, -2, 0, 3)^T$, $\mathbf{v}_2 = (2, -5, -3, 6)^T$, $\mathbf{v}_3 = (0, 1, 3, 0)^T$, $\mathbf{v}_4 = (2, -1, 4, -7)^T$, and $\mathbf{v}_5 = (5, -8, 1, 2)^T$ in $\mathbb{R}^4$:
**(a)** Find a subset of $\{\mathbf{v}_1, \dots, \mathbf{v}_5\}$ forming a basis for $W = \operatorname{span}\{\mathbf{v}_1,\dots,\mathbf{v}_5\}$.
**(b)** Express each vector NOT in your basis as a linear combination of the basis vectors.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Place Vectors as Columns of A and Compute Full RREF R',
            narration: String.raw`Remember: finding dependency equations in Part (b) requires full **RREF** (zeros above AND below each leading 1):`,
            algebra: String.raw`A = [\,\mathbf{v}_1 \;\mathbf{v}_2 \;\mathbf{v}_3 \;\mathbf{v}_4 \;\mathbf{v}_5\,] \sim R = \begin{bmatrix} 1&0&2&0&1 \\ 0&1&-1&0&1 \\ 0&0&0&1&1 \\ 0&0&0&0&0 \end{bmatrix}`,
            visualCue: 'Leading 1s sit in Columns 1, 2, and 4 -> basis vectors are {v₁, v₂, v₄}',
          },
          {
            stepNumber: 2,
            title: 'Read Basis Columns Straight Back From S (NOT R)',
            narration: String.raw`Pivot columns $1, 2, 4$ tell us Part (a)'s basis is $\{\mathbf{v}_1, \mathbf{v}_2, \mathbf{v}_4\}$ from the original set, with $\dim(W) = 3$.`,
            algebra: String.raw`\text{Basis for } W:\; \{\mathbf{v}_1,\; \mathbf{v}_2,\; \mathbf{v}_4\}`,
            visualCue: 'Wait: we do NOT need any extra solving to get Part (b). Look at Columns 3 and 5 of R',
          },
          {
            stepNumber: 3,
            title: 'Extract Linear Combinations Directly From Non-Pivot Columns of RREF',
            narration: String.raw`Because row ops preserve column linear relations, simply read Columns 3 and 5 of $R$ in terms of Columns 1, 2, 4 of $R$. Column 3 of $R$ is $(2, -1, 0, 0)^T = 2\mathbf{w}_1 - \mathbf{w}_2$, and Column 5 of $R$ is $(1, 1, 1, 0)^T = \mathbf{w}_1 + \mathbf{w}_2 + \mathbf{w}_4$:`,
            algebra: String.raw`\mathbf{v}_3 = 2\mathbf{v}_1 - \mathbf{v}_2, \qquad\qquad \mathbf{v}_5 = \mathbf{v}_1 + \mathbf{v}_2 + \mathbf{v}_4`,
            visualCue: 'Check v₃ = 2(1,-2,0,3) - (2,-5,-3,6) = (0,1,3,0) = v₃. Instant magic',
            qa: {
              id: 'qa-post6-m3',
              studentName: 'Jordan',
              studentInitials: 'JD',
              avatarColor: 'amber',
              question: String.raw`Reading the weights $(2, -1, 0)^T$ and $(1, 1, 1)^T$ straight from the non-pivot columns of $\operatorname{rref}(A)$ ALWAYS gives the exact weights for original $\mathbf{v}_3$ and $\mathbf{v}_5$?`,
              answer: String.raw`Yes, **when reduced all the way to RREF**. Because in RREF, the pivot columns form standard unit basis columns $\mathbf{e}_1, \mathbf{e}_2, \mathbf{e}_3$, any non-pivot column's top $r$ entries are its exact coordinates in terms of the pivot columns.`,
            },
          },
        ],
        finalSummary: String.raw`Put vectors as columns of $A$, take RREF $R$: original columns matching leading $1$s form the basis, and the entries of each non-pivot column of $R$ give its exact linear combination weights immediately.`,
      },
      stage5Lab: {
        intro: 'Compare Original A vs. RREF(A) across presets in the Fundamental Spaces inspector.',
        challenges: [
          {
            id: 'post6-ch1',
            title: 'Catch the Column Space Mutation Live',
            instruction: 'Select "Why RREF Breaks Column Space". Compare the Rose column basis from A with the first column of RREF(A).',
            revealInsight: 'Original A spans [1, 2]ᵀ while RREF has [1, 0]ᵀ—row reduction completely rotated the column space from y=2x to y=0',
          },
          {
            id: 'post6-ch2',
            title: 'Verify Rank + Nullity Conservation',
            instruction: 'Switch between the 2×3 and 3×4 presets and watch rank(A) + nullity(A) in the HUD.',
            revealInsight: 'Every column of A is EITHER a pivot column (contributing +1 to rank(A)) OR a free column (contributing +1 to nullity(A)), so rank + nullity ALWAYS equals n.',
          },
        ],
      },
      quickRecall: [
        {
          id: 'qr-post6-1',
          tag: '§4.7 · Col Space Trap',
          sourceRef: 'Anton §4.7 Ex. 7',
          prompt: String.raw`Suppose $A$ is a $3\times 5$ matrix whose RREF is:
$$R = \begin{bmatrix} 1 & 2 & 0 & -1 & 4 \\ 0 & 0 & 1 & 3 & -2 \\ 0 & 0 & 0 & 0 & 0 \end{bmatrix}$$
Which statement is **TRUE**?`,
          options: [
            { label: 'A', text: String.raw`The columns of $R$, specifically $(1,0,0)^T$ and $(0,1,0)^T$, form a basis for $\operatorname{col}(A)$` },
            { label: 'B', text: String.raw`Columns $1$ and $3$ of the **original** matrix $A$ form a basis for $\operatorname{col}(A)$` },
            { label: 'C', text: String.raw`Columns $2, 4, 5$ of original $A$ form a basis for $\operatorname{null}(A)$` },
            { label: 'D', text: String.raw`$\operatorname{row}(A) \subseteq \mathbb{R}^3$ and $\operatorname{col}(A) \subseteq \mathbb{R}^5$` },
            { label: 'E', text: String.raw`$\operatorname{rank}(A) = 2$ and $\operatorname{nullity}(A) = 1$` },
          ],
          correct: 'B',
          hint: String.raw`Leading $1$s sit in Columns $1$ and $3$—where must you take those columns from, and what are $\dim(\operatorname{null} A)$ and ambient spaces?`,
          solution: String.raw`Since leading $1$s of $R$ sit in Columns $1$ and $3$, Columns $1$ and $3$ of the **original** $A$ form a basis for $\operatorname{col}(A)$ (Option B). Option A traps you with $\operatorname{col}(R) \neq \operatorname{col}(A)$, Option D swaps $\mathbb{R}^3$ and $\mathbb{R}^5$, and Option E misses $\operatorname{nullity} = 5 - 2 = 3$.`,
        },
        {
          id: 'qr-post6-2',
          tag: '§4.7 · Dependency Equation Shortcut',
          sourceRef: 'Anton §4.7 Ex. 10',
          prompt: String.raw`Vectors $\mathbf{v}_1, \mathbf{v}_2, \mathbf{v}_3, \mathbf{v}_4 \in \mathbb{R}^3$ are placed as columns of $A$, which row-reduces to $\operatorname{rref}(A) = \begin{bmatrix} 1 & 0 & 3 & -2 \\ 0 & 1 & -4 & 5 \\ 0 & 0 & 0 & 0 \end{bmatrix}$. Express $\mathbf{v}_4$ in terms of the pivot basis $\{\mathbf{v}_1, \mathbf{v}_2\}$.`,
          options: [
            { label: 'A', text: String.raw`$\mathbf{v}_4 = -2\mathbf{v}_1 + 5\mathbf{v}_2$` },
            { label: 'B', text: String.raw`$\mathbf{v}_4 = 2\mathbf{v}_1 - 5\mathbf{v}_2$` },
            { label: 'C', text: String.raw`$\mathbf{v}_4 = 3\mathbf{v}_1 - 4\mathbf{v}_2$` },
            { label: 'D', text: String.raw`$\mathbf{v}_4 = 4\mathbf{v}_1 - 2\mathbf{v}_2$` },
            { label: 'E', text: String.raw`Cannot be found without knowing $\mathbf{v}_1, \mathbf{v}_2, \mathbf{v}_4$` },
          ],
          correct: 'A',
          hint: String.raw`Look straight at Column 4 of $\operatorname{rref}(A)$: its entries $(-2, 5, 0)^T$ give the exact linear combination weights.`,
          solution: String.raw`Row operations preserve column dependency relations (Theorem 4.7.6). In $\operatorname{rref}(A)$, Column $4 = (-2, 5, 0)^T = -2(\text{Col } 1) + 5(\text{Col } 2)$, so $\mathbf{v}_4 = -2\mathbf{v}_1 + 5\mathbf{v}_2$ identically in original $A$.`,
        },
        {
          id: 'qr-post6-3',
          tag: '§4.7 · Rank-Nullity & Consistency',
          sourceRef: 'Anton §4.7 Thms 4.7.1–4.7.2',
          prompt: String.raw`Let $A$ be a $5 \times 8$ matrix with $\dim(\operatorname{null}(A)) = 3$. Which statement MUST be **TRUE**?`,
          options: [
            { label: 'A', text: String.raw`$\operatorname{col}(A) = \mathbb{R}^5$, so $A\mathbf{x} = \mathbf{b}$ is consistent for EVERY $\mathbf{b} \in \mathbb{R}^5$` },
            { label: 'B', text: String.raw`$\operatorname{rank}(A) = 2$` },
            { label: 'C', text: String.raw`$A\mathbf{x} = \mathbf{0}$ has only the trivial solution` },
            { label: 'D', text: String.raw`$\operatorname{row}(A) = \mathbb{R}^8$` },
            { label: 'E', text: String.raw`$\dim(\operatorname{col}(A)) = 3$` },
          ],
          correct: 'A',
          hint: String.raw`Compute $\operatorname{rank}(A) = n - \operatorname{nullity}(A) = 8 - 3 = 5$, and compare with the ambient dimension of $\operatorname{col}(A) \subseteq \mathbb{R}^5$.`,
          solution: String.raw`Since $n = 8$ and $\operatorname{nullity}(A) = 3$, $\operatorname{rank}(A) = 8 - 3 = 5 = \dim(\operatorname{col}(A))$. Because $\operatorname{col}(A)$ is a $5$-dimensional subspace of $\mathbb{R}^5$, $\operatorname{col}(A) = \mathbb{R}^5$, so by Theorem 4.7.1, $A\mathbf{x}=\mathbf{b}$ is consistent for ALL $\mathbf{b} \in \mathbb{R}^5$.`,
        },
        {
          id: 'qr-post6-4',
          tag: '§4.7 · Invariance Check',
          sourceRef: 'Anton §4.7',
          prompt: String.raw`If $B$ is obtained from $A$ by performing three elementary row operations, which of the following can be DIFFERENT between $A$ and $B$?
**(I)** $\operatorname{row}(A)$ vs $\operatorname{row}(B)$ $\quad$ **(II)** $\operatorname{null}(A)$ vs $\operatorname{null}(B)$ $\quad$ **(III)** $\operatorname{col}(A)$ vs $\operatorname{col}(B)$`,
          options: [
            { label: 'A', text: String.raw`(I) only` },
            { label: 'B', text: String.raw`(III) only` },
            { label: 'C', text: String.raw`(I) and (III) only` },
            { label: 'D', text: String.raw`(II) and (III) only` },
            { label: 'E', text: String.raw`None of them—all three are invariant` },
          ],
          correct: 'B',
          hint: String.raw`Recall Theorems 4.7.3 & 4.7.4 and the $2\times 2$ counterexample $A = \begin{bmatrix}1&3\\2&6\end{bmatrix} \sim \begin{bmatrix}1&3\\0&0\end{bmatrix}$.`,
          solution: String.raw`Elementary row operations leave $\operatorname{row}(A)$ and $\operatorname{null}(A)$ completely invariant (Theorems 4.7.3 & 4.7.4), whereas $\operatorname{col}(A)$ **changes** (even though $\dim(\operatorname{col}(A))$ stays the same).`,
        },
      ],
    },

    // =========================================================================
    // LESSON: CRYPTOGRAPHY & HILL CIPHERS (§10.13 / 11th §10.14)
    // =========================================================================
    {
      id: 'lec-post-7',
      unitId: 'unit-post-2',
      numberLabel: 'B.1',
      sectionRef: '§10.14',
      referencePdf: 'ch10.14-cryptography.pdf (Anton §10.14, pp. 652–662)',
      title: 'Hill Cipher Cryptography',
      bigIdea:
        'Turn pairs of letters into numbers, scramble them with a key matrix on a 26-letter wrap-around clock, and learn which keys can be reversed cleanly.',
      flowType: 'rules-first',
      visualizerId: 'hill-cipher',
      quickFormulas: [
        {
          label: 'Alphabet Code & Residue Reduction',
          math: String.raw`A=1,\; B=2,\;\dots,\; Y=25,\; Z=0 \qquad (Z_{26} = \{0, 1, \dots, 25\})`,
          rule: 'Any integer x ≡ r (mod 26) takes remainder r ∈ {0,…,25}; for negative x, e.g. -6 ≡ 26 - 6 = 20 (mod 26).',
        },
        {
          label: 'Hill 2-Cipher Encryption & Decryption',
          math: String.raw`\mathbf{c} \equiv A\mathbf{p} \pmod{26}, \qquad\qquad \mathbf{p} \equiv A^{-1}\mathbf{c} \pmod{26}`,
          rule: 'Group plaintext in pairs (add a dummy letter if odd length) into columns p.',
        },
        {
          label: 'Invertibility Condition mod 26',
          math: String.raw`A \text{ is invertible mod } 26 \iff \gcd(\det(A), 26) = 1 \iff 2 \nmid \det(A) \text{ and } 13 \nmid \det(A)`,
          rule: 'det(A) mod 26 MUST be one of the 12 valid odd numbers {1,3,5,7,9,11,15,17,19,21,23,25}: never even and never 13 or 0.',
        },
        {
          label: '2×2 Modular Inverse & Reciprocal Pairs (mod 26)',
          math: String.raw`A^{-1} \equiv (\det A)^{-1}\begin{bmatrix} d & -b \\ -c & a \end{bmatrix} \pmod{26}, \qquad 3^{-1}=9,\; 5^{-1}=21,\; 7^{-1}=15,\; 11^{-1}=19,\; 17^{-1}=23,\; 25^{-1}=25`,
          rule: 'Known-plaintext attack: stack known plaintext & cipher as ROWS in [C | P] and row-reduce mod 26 to [I | (A⁻¹)ᵀ]',
        },
      ],
      aiStarterPrompts: [
        String.raw`Why does Anton assign $Z = 0$ instead of $Z = 26$ in Table 1?`,
        String.raw`Why do we check $\det(A) \not\equiv 0 \pmod{2}$ and $\det(A) \not\equiv 0 \pmod{13}$ instead of just $\det(A) \neq 0$?`,
        String.raw`Walk me through Theorem 10.14.5: why are $\mathbf{p}_i^T$ and $\mathbf{c}_i^T$ placed as ROWS instead of columns when breaking a cipher?`,
      ],
      stage1Hook: {
        question: String.raw`Why can a codebreaker crack a single-letter shift cipher in seconds, and how does multiplying pairs of letters by a $2\times 2$ matrix hide those clues?`,
        narrative: String.raw`In a single-letter shift cipher, the letter **E** turns into the exact same coded letter every time it appears. Because **E** is the most common letter in English, counting letter frequencies breaks the message in seconds.

Lester Hill solved this in 1929 by encoding two letters at a time. Assign each letter a number ($A=1, B=2, \dots, Y=25, Z=0$), stack a pair like **IA** into the $2$-entry vector $\mathbf{p} = (9, 1)^T$, and multiply by a $2\times 2$ key matrix $A$ so both letters mix together.

Because matrix products can exceed $25$, we wrap every entry around a $26$-step clock, an operation written **mod 26** (subtract $26$ until the result lands in $\{0, 1, \dots, 25\}$). For example, $29$ wraps to $29 - 26 = 3$ (**C**), and $26$ wraps to $0$ (**Z**).

$$\mathbf{c} \equiv A\mathbf{p} \pmod{26}$$

Here the symbol $\equiv$ means "matches after wrapping around $26$," and the diagram on the right traces encrypting the single pair **IA** into **KC**.`,
        visualCaption:
          'Encrypting one letter pair: map IA to (9, 1), mix with key A to get (11, 3), and read off KC. Larger numbers wrap around the 0–25 clock.',
        takeaway:
          'A Hill 2-cipher turns letter pairs into 2-entry vectors (A = 1..Y = 25, Z = 0), mixes them via Ap, and wraps results mod 26 so the same letter encrypts differently depending on its partner.',
      },
      stage3Walkthrough1: {
        title: 'Encrypting "I AM HIDING" With a Hill 2-Cipher',
        sourceRef: 'Anton 11th ed. §10.14 Example 1 (pp. 653–654)',
        difficulty: 'Foundational',
        problemStatement: [
          'Use the alphabet code ($A=1,\\dots,Y=25, Z=0$) and the key matrix below to encipher the message `I AM HIDING` (repeat dummy letter `G` if needed to fill the last pair):',
          '$$A = \\begin{bmatrix} 1 & 2 \\\\ 0 & 3 \\end{bmatrix}$$',
        ].join('\n'),
        steps: [
          {
            stepNumber: 1,
            title: 'Strip Spaces, Group Into Pairs & Map to Numbers',
            narration: 'Removing spaces leaves $9$ letters (`IAMHIDING`). Add dummy `G` at the end to make $5$ pairs, then encode via $A=1,\\dots,Y=25,\\; Z=0$:',
            algebra: String.raw`\text{IA } (9,1),\quad \text{MH } (13,8),\quad \text{ID } (9,4),\quad \text{IN } (9,14),\quad \text{GG } (7,7)`,
            visualCue: 'Five 2-component plaintext column vectors p₁ through p₅ are ready',
          },
          {
            stepNumber: 2,
            title: 'Multiply Pair 1 (IA) and Pair 2 (MH) by A (Watch > 25)',
            narration: 'For `IA`, $A\\mathbf{p}_1 = (11, 3)^T$ lands inside $\\{0,\\dots,25\\} \\to$ `KC`. For `MH`, top entry $13 + 2(8) = 29$ overflows $25$, so divide by $26$ and keep remainder $29 - 26 = 3$:',
            algebra: String.raw`\begin{bmatrix}1&2\\0&3\end{bmatrix}\begin{bmatrix}9\\1\end{bmatrix}=\begin{bmatrix}11\\3\end{bmatrix}\to \text{KC},\qquad \begin{bmatrix}1&2\\0&3\end{bmatrix}\begin{bmatrix}13\\8\end{bmatrix}=\begin{bmatrix}29\\24\end{bmatrix}\equiv\begin{bmatrix}3\\24\end{bmatrix}\pmod{26}\to \text{CX}`,
            visualCue: 'Whenever a number exceeds 25 (or is negative), replace it with its mod 26 remainder in {0,…,25}',
          },
          {
            stepNumber: 3,
            title: 'Encipher Remaining Pairs ID, IN, GG',
            narration: 'Notice both entries of `IN` overflow $25$: $37 = 26(1) + 11$ and $42 = 26(1) + 16$:',
            algebra: String.raw`\text{ID}: \begin{bmatrix}17\\12\end{bmatrix}\to \text{QL},\qquad \text{IN}: \begin{bmatrix}37\\42\end{bmatrix}\equiv\begin{bmatrix}11\\16\end{bmatrix}\to \text{KP},\qquad \text{GG}: \begin{bmatrix}21\\21\end{bmatrix}\to \text{UU}`,
            visualCue: 'Notice how both Gs in GG became UU, whereas I in IA became K and I in IN became K depending on its partner',
            qa: {
              id: 'qa-post7-s3',
              studentName: 'Liam',
              studentInitials: 'LM',
              avatarColor: 'cyan',
              question: String.raw`What if an entry turns out to equal $26$ or $0$ after multiplying? Which letter is $0$ vs $26$?`,
              answer: 'In this alphabet code, remainder $0 \\pmod{26}$ always maps to **`Z`**. That is why $Z$ is assigned $0$ instead of $26$, so the remainder set $\\{0, 1, \\dots, 25\\}$ lines up $1$-to-$1$ with $Z, A, B, \\dots, Y$.',
            },
          },
          {
            stepNumber: 4,
            title: 'Assemble Full Ciphertext & Preview Modular Inversion',
            narration: 'Concatenate all 5 encrypted pairs into one continuous block: `KCCXQLKPUU`. Here $\\det(A) = 3$ satisfies the invertibility condition $\\gcd(\\det A, 26) = 1$, and $3 \\times 9 = 27 \\equiv 1 \\pmod{26}$ shows that $3^{-1} = 9$, so the recipient can decrypt using integers alone.',
            algebra: String.raw`\text{Plain: } \texttt{IAMHIDINGG} \;\xrightarrow{A\mathbf{p}\bmod 26}\; \text{Cipher: } \texttt{KCCXQLKPUU}`,
            visualCue: 'Plaintext IAMHIDINGG maps to ciphertext KCCXQLKPUU under the key A; applying A⁻¹ mod 26 reverses the process.',
          },
        ],
        finalSummary: String.raw`Hill encryption computes $\mathbf{c} = A\mathbf{p}$ and reduces every entry modulo $26$ into $\{0, 1, \dots, 25\}$ using $A=1,\dots,Y=25, Z=0$.`,
      },
      stage2Theory: {
        sourcePdf: 'Anton 11th ed. §10.14 (pp. 654–662)',
        items: [
          {
            badge: '10.14 Def. 1 & Thm 10.14.1',
            title: 'Clock Math: Positive & Negative Remainders (mod 26)',
            formalStatement: String.raw`Working **modulo 26** wraps every integer onto the 26-number clock $Z_{26} = \{0, 1, \dots, 25\}$ by adding or subtracting multiples of $26$. Two integers are **congruent mod 26**, written $a \equiv b \pmod{26}$, when they land on the same spot (their difference $a - b$ is a multiple of $26$).`,
            math: String.raw`29 \equiv 3 \pmod{26}, \qquad 26 \equiv 0 \pmod{26}, \qquad -6 \equiv 20 \pmod{26}`,
            bullets: [
              String.raw`**Positive wrap-around:** Divide by $26$ and keep the remainder. For example, $37 = 26(1) + 11$, so $37 \equiv 11 \pmod{26}$.`,
              String.raw`**Negative wrap-around:** Add multiples of $26$ until the value lands in $\{0,\dots,25\}$. For example, $-6 + 26 = 20$ and $-38 + 2(26) = 14$.`,
              String.raw`**Why $Z = 0$:** Assigning $A=1, B=2, \dots, Y=25, Z=0$ matches the 26 letters one-to-one with the 26 remainders $\{0, 1, \dots, 25\}$.`,
            ],
            visualTranslation: String.raw`Picture a 26-hour clock labeled $0$ through $25$: positive numbers walk clockwise and negative numbers walk counterclockwise, so stepping $6$ back from $0$ lands on $20$.`,
          },
          {
            badge: '10.14 Def. 2 & Table 2',
            title: 'Modular Reciprocals: Why 3 Works and 4 Breaks',
            formalStatement: String.raw`In ordinary arithmetic, you undo multiplying by $3$ by multiplying by the fraction $\frac{1}{3}$. Inside mod-26 clock math, fractions do not exist: instead, you look for a whole number $a^{-1}$ in $\{0,\dots,25\}$ such that $a \cdot a^{-1} \equiv 1 \pmod{26}$.

For $a = 3$, checking $3 \times 9 = 27 = 26 + 1 \equiv 1 \pmod{26}$ gives the **modular reciprocal** $3^{-1} = 9$. By contrast, $a = 4$ has **no** reciprocal mod $26$: every multiple of $4$ is even, and subtracting $26$ stays even, so $4k$ can never wrap to the odd number $1$.`,
            math: String.raw`3 \cdot 9 = 27 \equiv 1 \pmod{26} \implies 3^{-1} = 9 \qquad\big|\qquad 4k \not\equiv 1 \pmod{26} \text{ for any integer } k`,
            bullets: [
              String.raw`**The exact rule:** $a$ has a reciprocal mod $26$ **if and only if** $\gcd(a, 26) = 1$, meaning $a$ and $26$ share no common factor greater than $1$.`,
              String.raw`**Why $13$ also breaks:** Since $26 = 2 \times 13$, any multiple of $13$ wraps only to $0$ or $13$, never to $1$.`,
              String.raw`**All 12 valid reciprocals mod 26:** $1 \leftrightarrow 1,\; 3 \leftrightarrow 9,\; 5 \leftrightarrow 21,\; 7 \leftrightarrow 15,\; 11 \leftrightarrow 19,\; 17 \leftrightarrow 23,\; 25 \leftrightarrow 25$.`,
            ],
            visualTranslation: String.raw`Ask: "What multiple of $26$, plus $1$, is divisible by $a$?" For $a = 3$, $26 + 1 = 27 = 3 \cdot 9$ gives $3^{-1} = 9$; if $a$ shares a factor of $2$ or $13$ with $26$, no such multiple exists.`,
          },
          {
            badge: '10.14 Thm 10.14.2 & Cor. 10.14.4',
            title: 'Matrix Invertibility mod 26 & the 2×2 Decryption Formula',
            formalStatement: String.raw`To decrypt $\mathbf{c} \equiv A\mathbf{p} \pmod{26}$, we need a whole-number inverse matrix $A^{-1}$ with $A^{-1}A \equiv I \pmod{26}$. Because the $2\times 2$ inverse formula scales by $(\det A)^{-1}$, a key matrix $A$ is invertible mod $26$ **if and only if** $\gcd(\det(A), 26) = 1$, meaning $\det(A)$ is neither even nor divisible by $13$.

**Why $\det(A) = 4$ breaks while $\det(A) = 3$ works:** Consider two keys:

$$A_{\text{bad}} = \begin{bmatrix} 2 & 4 \\ 1 & 4 \end{bmatrix}\;(\det = 4), \qquad A_{\text{good}} = \begin{bmatrix} 1 & 2 \\ 0 & 3 \end{bmatrix}\;(\det = 3)$$

With $A_{\text{bad}}$, two different pairs, **AA** $(1,1)$ and **AN** $(1,14)$, both encrypt to **FE** $(6,5)$, so the receiver cannot tell them apart. With $A_{\text{good}}$, $3^{-1} = 9$ exists, producing a unique inverse $A^{-1} \pmod{26}$.`,
            math: String.raw`A^{-1} \equiv (\det A)^{-1}\begin{bmatrix} d & -b \\ -c & a \end{bmatrix} \pmod{26} \qquad \bigl(2 \nmid \det(A)\text{ and }13 \nmid \det(A)\bigr)`,
            bullets: [
              String.raw`**Check the determinant first:** Compute $\det(A) = ad - bc$ and wrap it into $\{0,\dots,25\}$. Reject the key if the result is even or equals $13$.`,
              String.raw`**Replace the fraction with a reciprocal:** Swap $\frac{1}{\det(A)}$ for the whole-number reciprocal $(\det A)^{-1} \pmod{26}$.`,
              String.raw`**Scale and wrap every entry:** Multiply the swapped adjugate matrix by $(\det A)^{-1}$, then wrap all four entries into $\{0,\dots,25\}$.`,
            ],
            visualTranslation: String.raw`In ordinary linear algebra, only $\det(A) = 0$ collapses distinct inputs onto the same output. Modulo $26 = 2 \times 13$, any determinant sharing a factor of $2$ or $13$ causes the same irreversible collision. Test the "Trap: Even det = 4" preset below to see decryption fail.`,
          },
          {
            badge: '10.14 Thm 10.14.5',
            title: 'Recovering an Unknown Key (Known-Plaintext Attack)',
            formalStatement: String.raw`If an interceptor knows two independent plaintext pairs $\mathbf{p}_1, \mathbf{p}_2$ and their matching ciphertext pairs $\mathbf{c}_1, \mathbf{c}_2$, they can recover $A^{-1}$ without guessing. Writing $A^{-1}\mathbf{c}_i \equiv \mathbf{p}_i$ and taking transposes puts $(A^{-1})^T$ on the right: $\mathbf{c}_i^T (A^{-1})^T \equiv \mathbf{p}_i^T \pmod{26}$.

Stacking the ciphertext pairs as **rows** of $C$ and plaintext pairs as **rows** of $P$ lets ordinary row reduction mod $26$ isolate $(A^{-1})^T$ in one pass.`,
            math: String.raw`[C \mid P] \;\xrightarrow{\text{RREF mod } 26}\; \bigl[I \;\big|\; (A^{-1})^T\bigr]`,
            bullets: [
              String.raw`**Scale only by valid units:** During row reduction mod $26$, never divide by a number. Multiply a row by a modular reciprocal (odd, not $13$) instead.`,
              String.raw`**Transpose at the end:** The right block returns $(A^{-1})^T$, so transpose it once to read off the deciphering key $A^{-1}$.`,
            ],
            visualTranslation: String.raw`Row operations multiply a matrix from the left, so transposing the pairs into rows puts $(A^{-1})^T$ in the exact slot that Gauss–Jordan isolates.`,
          },
        ],
        examRadar: [
          {
            trapTitle: 'Pitfall #1: Checking ONLY "det(A) ≠ 0" or "det(A) is Odd"',
            detail: String.raw`If $\det(A) = 13$, $\det(A)$ is nonzero AND odd—yet $\gcd(13, 26) = 13 \neq 1$, so $A$ is **NOT invertible $\bmod 26$**. Always check BOTH: $\det(A)$ odd **AND** $\det(A) \not\equiv 0, 13 \pmod{26}$.`,
          },
          {
            trapTitle: 'Pitfall #2: Negative Modular Wrap-Around Error (-38 mod 26)',
            detail: String.raw`Watch Theorem 10.14.1: $-38 \bmod 26$ is **NOT** $-12$ or $+12$. Since $38 = 26 + 12$, $-38 \equiv 26 - 12 = \mathbf{14} \pmod{26}$. Remember to add $26$ until the number lands inside $[0, 25]$.`,
          },
          {
            trapTitle: 'Pitfall #3: Forgetting Transposes in Known-Plaintext Attack (Thm 10.14.5)',
            detail: String.raw`Row operations multiply on the **left** ($E_k\cdots E_1 C = I$), whereas $A\mathbf{p}_i = \mathbf{c}_i$ multiplies on the left. Taking transposes gives $\mathbf{p}_i^T A^T = \mathbf{c}_i^T$, so row-reducing $[C \mid P] \to [I \mid (A^{-1})^T]$ requires stacking **rows**, then **transposing at the end**.`,
          },
          {
            trapTitle: 'Pitfall #4: Multiplying in the Wrong Order (pA Instead of Ap)',
            detail: String.raw`Each plaintext pair is a **column** vector $\mathbf{p}$, so encryption is $\mathbf{c} \equiv A\mathbf{p} \pmod{26}$. Computing the row product $\mathbf{p}^T A$ instead gives $(A^T\mathbf{p})^T$, which uses the transposed key and produces a different ciphertext whenever $A$ is not symmetric.`,
          },
        ],
      },
      stage4Walkthrough2: {
        title: 'Computing A⁻¹ mod 26, Decrypting & Breaking an Intercepted Cipher',
        sourceRef: 'Anton 11th ed. §10.14 Examples 6, 7 & 8 (pp. 658–661)',
        difficulty: 'Advanced',
        problemStatement: [
          '**Part A:** Find $A^{-1} \\pmod{26}$ for the key matrix below and decode the first two cipher pairs of `GTNKGKDUSK`:',
          '$$A = \\begin{bmatrix} 5 & 6 \\\\ 2 & 3 \\end{bmatrix}$$',
          '**Part B:** A Hill $2$-cipher `IOSBTG...` is known to start with the word `DEAR`. Set up $[C \\mid P]$ and execute Step 1 of breaking the cipher.',
        ].join('\n'),
        steps: [
          {
            stepNumber: 1,
            title: 'Part A: Check gcd(det A, 26) and Look Up Reciprocal',
            narration: String.raw`Compute $\det(A) = 5(3) - 6(2) = 3$. Since $2 \nmid 3$ and $13 \nmid 3$, $A$ is invertible $\bmod 26$, and from the mod-26 reciprocal table: $3^{-1} \equiv 9 \pmod{26}$ (check $3\cdot 9 = 27 = 26 + 1$).`,
            algebra: String.raw`\det(A) = 3, \qquad (\det A)^{-1} \equiv 9 \pmod{26}`,
            visualCue: 'Always double-check 3 × 9 mod 26 = 1 before scaling the adjugate matrix',
          },
          {
            stepNumber: 2,
            title: 'Compute A⁻¹ mod 26 and Reduce Negative Entries',
            narration: String.raw`Multiply $9$ into the adjugate matrix $\operatorname{adj}(A)$ shown below, then reduce every entry into $\{0,\dots,25\}$ ($-54 = -3\cdot 26 + 24$ and $-18 = -26 + 8$):`,
            algebra: String.raw`A^{-1} \equiv 9\begin{bmatrix}3&-6\\-2&5\end{bmatrix} = \begin{bmatrix}27&-54\\-18&45\end{bmatrix} \equiv \begin{bmatrix}1&24\\8&19\end{bmatrix} \pmod{26}`,
            visualCue: 'Verify A·A⁻¹ = [53 234; 26 105] ≡ [1 0; 0 1] (mod 26)',
          },
          {
            stepNumber: 3,
            title: 'Decode First Two Pairs GT (7,20) and NK (14,11)',
            narration: 'Multiply $A^{-1}\\mathbf{c} \\pmod{26}$ for `GT` $(7, 20)$ and `NK` $(14, 11)$:',
            algebra: String.raw`\begin{bmatrix}1&24\\8&19\end{bmatrix}\begin{bmatrix}7\\20\end{bmatrix}=\begin{bmatrix}487\\436\end{bmatrix}\equiv\begin{bmatrix}19\\20\end{bmatrix}\to\text{ST},\qquad \begin{bmatrix}1&24\\8&19\end{bmatrix}\begin{bmatrix}14\\11\end{bmatrix}=\begin{bmatrix}278\\321\end{bmatrix}\equiv\begin{bmatrix}18\\9\end{bmatrix}\to\text{RI}`,
            visualCue: 'Continuing through GKDUSK recovers KE NO WW -> STRIKE NOW',
          },
          {
            stepNumber: 4,
            title: 'Part B: Set Up [C | P] mod 26 Using Rows & Solve',
            narration: '`DE` $(4,5) \\leftrightarrow$ `IO` $(9,15)$ and `AR` $(1,18) \\leftrightarrow$ `SB` $(19,2)$. Put them as **ROWS** in $[C \\mid P]$, scale Row 1 by $9^{-1} \\equiv 3 \\pmod{26}$, then eliminate Row 2:',
            algebra: String.raw`[C \mid P] = \begin{bmatrix} 9 & 15 & \big| & 4 & 5 \\ 19 & 2 & \big| & 1 & 18 \end{bmatrix} \xrightarrow{3R_1 \bmod 26} \begin{bmatrix} 1 & 19 & \big| & 12 & 15 \\ 19 & 2 & \big| & 1 & 18 \end{bmatrix} \xrightarrow{\text{RREF mod }26} \begin{bmatrix} 1 & 0 & \big| & 1 & 0 \\ 0 & 1 & \big| & 17 & 9 \end{bmatrix}`,
            visualCue: 'Transpose the right block [1 0; 17 9] -> A⁻¹ = [1 17; 0 9] (mod 26)',
            qa: {
              id: 'qa-post7-m4',
              studentName: 'Aisha',
              studentInitials: 'AS',
              avatarColor: 'amber',
              question: String.raw`Why did $R_1$ multiply by $3$ ($9^{-1} = 3$) and turn $(15)(3) = 45$ into $19$? Can I reduce modulo $26$ at EVERY step inside Gauss–Jordan?`,
              answer: String.raw`YES. In fact, **reducing modulo $26$ after every single row operation** is what keeps numbers small. Just remember: you can ONLY scale a row by a number $k$ that has a reciprocal mod $26$ ($\gcd(k,26)=1$), never divide by $2$ or $13$.`,
            },
          },
        ],
        finalSummary: String.raw`Check $\gcd(\det A, 26) = 1$, scale the adjugate by $(\det A)^{-1} \pmod{26}$ to find $A^{-1}$, and remember $[C \mid P] \to [I \mid (A^{-1})^T]$ uses rows and transposes at the end.`,
      },
      stage5Lab: {
        intro: 'Use the Interactive Hill 2-Cipher Workbench to encrypt custom words and test singular mod-26 traps.',
        challenges: [
          {
            id: 'post7-ch1',
            title: 'Trigger Both Prime Divisors of 26',
            instruction: 'Compare Preset "Trap: Even det = 4" and Preset "Trap: Factor 13 det = 13". Notice the telemetry HUD.',
            revealInsight: 'Even though det = 4 ≠ 0 and det = 13 ≠ 0 in ordinary arithmetic, BOTH share a prime factor with 26 = 2·13, so neither has an inverse mod 26',
          },
          {
            id: 'post7-ch2',
            title: 'Verify Round-Trip Anton Encryption/Decryption',
            instruction: 'Load "Decrypt Key [5 6; 2 3] (\"STRIKE NOW\")" and confirm A⁻¹·c ≡ p (mod 26) restores every letter pair.',
            revealInsight: 'Notice STRIKENOW has 9 letters, so Anton repeats W as dummy letter -> STRIKENOWW -> GTNKGKDUSK.',
          },
        ],
      },
      quickRecall: [
        {
          id: 'qr-post7-1',
          tag: '§10.14 · Invertibility Mod 26',
          sourceRef: 'Anton §10.14 Ex. 2',
          prompt: String.raw`Which integer matrix below is **invertible modulo $26$**?
$$M_1 = \begin{bmatrix} 2 & 1 \\ 1 & 7 \end{bmatrix}, \qquad M_2 = \begin{bmatrix} 3 & 1 \\ 5 & 3 \end{bmatrix}, \qquad M_3 = \begin{bmatrix} 4 & 1 \\ 1 & 2 \end{bmatrix}$$`,
          options: [
            { label: 'A', text: String.raw`$M_1$ only` },
            { label: 'B', text: String.raw`$M_2$ only` },
            { label: 'C', text: String.raw`$M_3$ only` },
            { label: 'D', text: String.raw`$M_1$ and $M_3$ only` },
            { label: 'E', text: String.raw`None of $M_1, M_2, M_3$` },
          ],
          correct: 'C',
          hint: String.raw`Compute $\det$ for each matrix and require $\gcd(\det(M), 26) = 1$ (no factor of $2$ and no factor of $13$).`,
          solution: String.raw`- $\det(M_1) = 14 - 1 = 13$, which is divisible by $13 \implies$ NOT invertible mod $26$.
- $\det(M_2) = 9 - 5 = 4$, which is even (divisible by $2$) $\implies$ NOT invertible mod $26$.
- $\det(M_3) = 8 - 1 = 7$. Since $\gcd(7, 26) = 1$, **ONLY $M_3$** is invertible mod $26$ (with $7^{-1} \equiv 15 \pmod{26}$).`,
        },
        {
          id: 'qr-post7-2',
          tag: '§10.14 · Inverse Mod 26',
          sourceRef: 'Anton §10.14 Ex. 2(a)',
          prompt: String.raw`Find the inverse modulo $26$ of $A = \begin{bmatrix} 9 & 1 \\ 7 & 2 \end{bmatrix}$. (Recall $11^{-1} \equiv 19 \pmod{26}$.)`,
          options: [
            { label: 'A', text: String.raw`$\begin{bmatrix} 12 & 7 \\ 23 & 15 \end{bmatrix}$` },
            { label: 'B', text: String.raw`$\begin{bmatrix} 12 & 19 \\ 3 & 15 \end{bmatrix}$` },
            { label: 'C', text: String.raw`$\begin{bmatrix} 2 & 25 \\ 19 & 9 \end{bmatrix}$` },
            { label: 'D', text: String.raw`$\begin{bmatrix} 15 & 7 \\ 23 & 12 \end{bmatrix}$` },
            { label: 'E', text: String.raw`$A$ is not invertible modulo $26$` },
          ],
          correct: 'A',
          hint: String.raw`First check $\det(A) = 18 - 7 = 11$, multiply $11^{-1} = 19$ by $\begin{bmatrix}2 & -1 \\ -7 & 9\end{bmatrix}$, then reduce every entry into $\{0,\dots,25\}$.`,
          solution: String.raw`Since $\det(A) = 9(2) - 1(7) = 11$ and $11^{-1} \equiv 19 \pmod{26}$:
$$A^{-1} \equiv 19\begin{bmatrix} 2 & -1 \\ -7 & 9 \end{bmatrix} = \begin{bmatrix} 38 & -19 \\ -133 & 171 \end{bmatrix} \equiv \begin{bmatrix} 12 & 7 \\ 23 & 15 \end{bmatrix} \pmod{26}.$$
(Because $38-26=12$, $-19+26=7$, $-133+6(26)=23$, $171-6(26)=15$.)`,
        },
        {
          id: 'qr-post7-3',
          tag: '§10.14 · Deciphering',
          sourceRef: 'Anton §10.14 Ex. 3',
          prompt: 'Using the alphabet code ($A=1,\\dots,Y=25, Z=0$), a Hill $2$-cipher enciphered with $A = \\begin{bmatrix} 4 & 1 \\\\ 3 & 2 \\end{bmatrix}$ begins with `SAKN...`. What are the first four plaintext letters? (Recall $5^{-1} \\equiv 21 \\pmod{26}$.)',
          options: [
            { label: 'A', text: '`WELO`' },
            { label: 'B', text: '`HELP`' },
            { label: 'C', text: '`MATH`' },
            { label: 'D', text: '`WEHI`' },
            { label: 'E', text: '`SAVE`' },
          ],
          correct: 'A',
          hint: 'Find $A^{-1} \\equiv 21\\begin{bmatrix}2&-1\\\\-3&4\\end{bmatrix} \\pmod{26}$, then multiply by `SA` $= (19, 1)^T$ and `KN` $= (11, 14)^T$.',
          solution: [
            'First $\\det(A) = 8 - 3 = 5 \\implies 5^{-1} = 21 \\pmod{26}$, so $A^{-1} \\equiv \\begin{bmatrix}42&-21\\\\-63&84\\end{bmatrix} \\equiv \\begin{bmatrix}16&5\\\\15&6\\end{bmatrix} \\pmod{26}$. Then:',
            '- `SA` $(19,1)$: $\\begin{bmatrix}16&5\\\\15&6\\end{bmatrix}\\begin{bmatrix}19\\\\1\\end{bmatrix} = \\begin{bmatrix}309\\\\291\\end{bmatrix} \\equiv \\begin{bmatrix}23\\\\5\\end{bmatrix} \\to$ `WE`.',
            '- `KN` $(11,14)$: $\\begin{bmatrix}16&5\\\\15&6\\end{bmatrix}\\begin{bmatrix}11\\\\14\\end{bmatrix} = \\begin{bmatrix}246\\\\249\\end{bmatrix} \\equiv \\begin{bmatrix}12\\\\15\\end{bmatrix} \\to$ `LO`.',
            'Together the first four plaintext letters are `WELO`.',
          ].join('\n'),
        },
        {
          id: 'qr-post7-4',
          tag: '§10.14 · Known-Plaintext Attack',
          sourceRef: 'Anton §10.14 Thm 10.14.5',
          prompt: String.raw`To break an unknown $2\times 2$ Hill cipher using Theorem 10.14.5 from known plaintext pairs $\mathbf{p}_1, \mathbf{p}_2$ and ciphertext pairs $\mathbf{c}_1, \mathbf{c}_2$, which augmented matrix do you row-reduce modulo $26$?`,
          options: [
            { label: 'A', text: String.raw`Stack $\mathbf{c}_1^T, \mathbf{c}_2^T$ as ROWS in $C$ and $\mathbf{p}_1^T, \mathbf{p}_2^T$ as ROWS in $P$, reducing $[C \mid P] \to [I \mid (A^{-1})^T]$` },
            { label: 'B', text: String.raw`Stack $\mathbf{p}_1, \mathbf{p}_2$ as COLUMNS in $P$ and $\mathbf{c}_1, \mathbf{c}_2$ as COLUMNS in $C$, reducing $[P \mid C] \to [I \mid A^{-1}]$` },
            { label: 'C', text: String.raw`Stack $\mathbf{c}_1, \mathbf{c}_2$ as COLUMNS in $C$ and reduce $[C \mid P] \to [I \mid A^{-1}]$ directly without transposing` },
            { label: 'D', text: String.raw`Invert $C + P$ modulo $26$` },
            { label: 'E', text: String.raw`Divide all entries by $\det(C)$ over $\mathbb{R}$ first, then round to integers` },
          ],
          correct: 'A',
          hint: String.raw`Taking the transpose of $A^{-1}\mathbf{c}_i = \mathbf{p}_i$ gives $\mathbf{c}_i^T (A^{-1})^T = \mathbf{p}_i^T$, putting $(A^{-1})^T$ on the RIGHT where row reduction preserves it.`,
          solution: String.raw`By Theorem 10.14.5, form $C$ with row vectors $\mathbf{c}_1^T, \mathbf{c}_2^T$ and $P$ with row vectors $\mathbf{p}_1^T, \mathbf{p}_2^T$. Reducing $[C \mid P] \pmod{26}$ to $[I \mid (A^{-1})^T]$ yields $(A^{-1})^T$, whose transpose is the deciphering matrix $A^{-1}$.`,
        },
      ],
    },
  ],
  summary: {
    unitId: 'unit-post-2',
    title: 'Summary: Dimension, Fundamental Spaces & Cryptography',
    subtitle: 'Span, independence, basis, dimension, Gram–Schmidt, fundamental spaces, and Hill ciphers',
    cheatSheet: [
      {
        heading: 'Span & Linear Independence (§4.3–4.4 / 11th §4.2–4.3)',
        formula: String.raw`\mathbf{w}\in\operatorname{span}(S)\iff [A\mid\mathbf{w}]\text{ consistent},\qquad S\text{ LI}\iff A\mathbf{k}=\mathbf{0}\text{ only }\mathbf{k}=\mathbf{0}`,
        points: [
          String.raw`$\operatorname{span}(S)$ is always a subspace containing $\mathbf{0}$; equal spans do NOT imply equal sets.`,
          String.raw`If $r > n$ vectors lie in $\mathbb{R}^n$, the set is ALWAYS linearly dependent (Thm 4.3.3).`,
          String.raw`For $n$ vectors in $\mathbb{R}^n$ (or $n+1$ in $P_n$): independent $\iff$ spans $\iff \det(A)\neq 0$.`,
        ],
      },
      {
        heading: 'Coordinates, Basis & Dimension (§4.5–4.6 / 11th §4.4–4.5)',
        formula: String.raw`\dim(\mathbb{R}^n)=n,\quad \dim(P_n)=n+1,\quad \dim(M_{mn})=mn,\quad \dim(A\mathbf{x}=\mathbf{0})=n-r`,
        points: [
          String.raw`Basis requires BOTH spanning AND independence; order of $S$ locks coordinates $(\mathbf{v})_S$.`,
          String.raw`Half-is-Enough: when $|S| = \dim(V)$, checking LI OR spanning alone proves a basis.`,
          String.raw`Forward $\mathbf{v} = A[\mathbf{v}]_S$ (multiply); backward $[\mathbf{v}]_S = A^{-1}\mathbf{v}$ (solve). Zero space has basis $\emptyset$.`,
        ],
      },
      {
        heading: 'Gram–Schmidt & Subspace Projections (§6.3)',
        formula: String.raw`\mathbf{v}_k = \mathbf{u}_k - \sum_{i=1}^{k-1}\frac{\langle\mathbf{u}_k,\mathbf{v}_i\rangle}{\|\mathbf{v}_i\|^2}\mathbf{v}_i,\qquad \mathbf{q}_i = \frac{\mathbf{v}_i}{\|\mathbf{v}_i\|}`,
        points: [
          String.raw`ALWAYS project onto orthogonalized $\mathbf{v}_1,\dots,\mathbf{v}_{k-1}$, NEVER onto original $\mathbf{u}_i$.`,
          String.raw`Relative to orthogonal basis $S$, $(\mathbf{u})_S = (\langle\mathbf{u},\mathbf{v}_i\rangle / \|\mathbf{v}_i\|^2)$ — NO row reduction.`,
          String.raw`Remember: Theorem 6.3.4 $\operatorname{proj}_W\mathbf{u}$ requires an orthogonal/orthonormal basis of $W$.`,
        ],
      },
      {
        heading: 'Row, Column & Null Space (§4.8 / 11th §4.7)',
        formula: String.raw`\operatorname{rank}(A) + \operatorname{nullity}(A) = n,\qquad \operatorname{row}(A),\operatorname{null}(A)\subseteq\mathbb{R}^n,\qquad \operatorname{col}(A)\subseteq\mathbb{R}^m`,
        points: [
          String.raw`Row ops preserve $\operatorname{row}(A)$, $\operatorname{null}(A)$, and column dependencies—but **CHANGE** $\operatorname{col}(A)$.`,
          String.raw`Basis of $\operatorname{row}(A)$ = nonzero rows of REF/RREF. Basis of $\operatorname{col}(A)$ = pivot columns of **ORIGINAL $A$**.`,
          String.raw`In RREF, each non-pivot column directly lists its combination weights in terms of the pivot basis.`,
        ],
      },
      {
        heading: 'Hill Ciphers & Mod 26 Reciprocal Table (§10.13 / 11th §10.14)',
        formula: String.raw`\mathbf{c}\equiv A\mathbf{p}\pmod{26},\qquad A\text{ inv mod }26\iff \gcd(\det A,26)=1\iff 2\nmid\det A,\;13\nmid\det A`,
        points: [
          String.raw`Anton Table 1: $A=1,\dots,Y=25, Z=0$. Negative residue $-R \equiv 26 - (|a|\bmod 26)$.`,
          String.raw`Reciprocals mod 26: $1\leftrightarrow 1,\; 3\leftrightarrow 9,\; 5\leftrightarrow 21,\; 7\leftrightarrow 15,\; 11\leftrightarrow 19,\; 17\leftrightarrow 23,\; 25\leftrightarrow 25$.`,
          String.raw`Breaking cipher (Thm 10.14.5): stack known pairs as ROWS $[C \mid P] \to [I \mid (A^{-1})^T] \pmod{26}$, then transpose.`,
        ],
      },
    ],
    mcqs: [
      {
        id: 'sum-post-1',
        unitId: 'unit-post-2',
        tag: 'Synthesis · Span vs Independence',
        sourceRef: 'Anton §4.2–4.5',
        prompt: String.raw`Suppose $S = \{\mathbf{v}_1, \mathbf{v}_2, \mathbf{v}_3\} \subset P_3$ is linearly independent. Which statement is **ALWAYS TRUE**?`,
        options: [
          { label: 'A', text: String.raw`$S$ is a basis for $P_3$` },
          { label: 'B', text: String.raw`Adding $1$ more polynomial from $P_3 \setminus \operatorname{span}(S)$ creates a basis for $P_3$` },
          { label: 'C', text: String.raw`$S$ must contain $1$` },
          { label: 'D', text: String.raw`$\operatorname{span}(S) = P_2$` },
          { label: 'E', text: String.raw`Adding ANY nonzero polynomial to $S$ makes $S$ a basis for $P_3$` },
        ],
        correct: 'B',
        hint: String.raw`Remember $\dim(P_3) = 4$ and apply the Plus/Minus + Half-is-Enough theorems.`,
        solution: String.raw`Since $\dim(P_3) = 4$ and $|S| = 3$, adding any vector $\mathbf{p} \notin \operatorname{span}(S)$ yields a linearly independent set of $4$ vectors in $4$-dimensional $P_3$ (Theorem 4.5.2), which by Half-is-Enough (Theorem 4.5.4) is automatically a basis for $P_3$.`,
      },
      {
        id: 'sum-post-2',
        unitId: 'unit-post-2',
        tag: 'Synthesis · Row/Col/Null Space',
        sourceRef: 'Anton §4.7 Ex. 6–7',
        prompt: String.raw`Let $A$ be a $4\times 6$ matrix with $\operatorname{rank}(A) = 2$. What are the dimensions of $\operatorname{row}(A)$, $\operatorname{col}(A)$, and $\operatorname{null}(A)$, and in what spaces do they live?`,
        options: [
          { label: 'A', text: String.raw`$\operatorname{row}(A)\subseteq\mathbb{R}^6$ (dim $2$); $\operatorname{col}(A)\subseteq\mathbb{R}^4$ (dim $2$); $\operatorname{null}(A)\subseteq\mathbb{R}^6$ (dim $4$)` },
          { label: 'B', text: String.raw`$\operatorname{row}(A)\subseteq\mathbb{R}^4$ (dim $2$); $\operatorname{col}(A)\subseteq\mathbb{R}^6$ (dim $2$); $\operatorname{null}(A)\subseteq\mathbb{R}^4$ (dim $2$)` },
          { label: 'C', text: String.raw`$\operatorname{row}(A)\subseteq\mathbb{R}^6$ (dim $2$); $\operatorname{col}(A)\subseteq\mathbb{R}^4$ (dim $4$); $\operatorname{null}(A)\subseteq\mathbb{R}^6$ (dim $2$)` },
          { label: 'D', text: String.raw`$\operatorname{row}(A)\subseteq\mathbb{R}^6$ (dim $4$); $\operatorname{col}(A)\subseteq\mathbb{R}^4$ (dim $2$); $\operatorname{null}(A)\subseteq\mathbb{R}^6$ (dim $2$)` },
          { label: 'E', text: String.raw`$\operatorname{row}(A)\subseteq\mathbb{R}^6$ (dim $2$); $\operatorname{col}(A)\subseteq\mathbb{R}^4$ (dim $2$); $\operatorname{null}(A)\subseteq\mathbb{R}^4$ (dim $2$)` },
        ],
        correct: 'A',
        hint: String.raw`Rows have length $n=6$, columns have height $m=4$, $\mathbf{x}$ in $A\mathbf{x}=\mathbf{0}$ has $6$ entries, and $\operatorname{rank} + \operatorname{nullity} = 6$.`,
        solution: String.raw`For a $4\times 6$ matrix, rows and null vectors belong to $\mathbb{R}^6$, while columns belong to $\mathbb{R}^4$. Both $\dim(\operatorname{row} A)$ and $\dim(\operatorname{col} A)$ equal $\operatorname{rank}(A) = 2$, leaving $\dim(\operatorname{null} A) = 6 - 2 = 4$.`,
      },
      {
        id: 'sum-post-3',
        unitId: 'unit-post-2',
        tag: 'Synthesis · Gram–Schmidt + Coordinates',
        sourceRef: 'Anton §6.3 Ex. 6 & Ex. 8',
        prompt: String.raw`Start Gram–Schmidt on $\mathbf{u}_1 = (1, 0, 1)$, $\mathbf{u}_2 = (2, 1, 0)$. After finding orthogonal $\{\mathbf{v}_1, \mathbf{v}_2\}$, what is $\mathbf{v}_2$ and what is the $\mathbf{v}_2$-coordinate $c_2$ of $\mathbf{x} = (0, 5, 0)$ in $\operatorname{span}\{\mathbf{u}_1, \mathbf{u}_2\}$?`,
        options: [
          { label: 'A', text: String.raw`$\mathbf{v}_2 = (1, 1, -1)$ and $c_2 = \frac{5}{3}$` },
          { label: 'B', text: String.raw`$\mathbf{v}_2 = (1, 1, -1)$ and $c_2 = 5$` },
          { label: 'C', text: String.raw`$\mathbf{v}_2 = (1, 1, 1)$ and $c_2 = \frac{5}{3}$` },
          { label: 'D', text: String.raw`$\mathbf{v}_2 = (0, 1, -1)$ and $c_2 = \frac{5}{2}$` },
          { label: 'E', text: String.raw`$\mathbf{v}_2 = (1, 1, -1)$ and $c_2 = \frac{5}{\sqrt{3}}$` },
        ],
        correct: 'A',
        hint: String.raw`Compute $\mathbf{v}_2 = \mathbf{u}_2 - \frac{\mathbf{u}_2\cdot\mathbf{v}_1}{\|\mathbf{v}_1\|^2}\mathbf{v}_1$, then evaluate $c_2 = \frac{\mathbf{x}\cdot\mathbf{v}_2}{\|\mathbf{v}_2\|^2}$ via Theorem 6.3.2(a).`,
        solution: String.raw`$\mathbf{v}_1 = (1,0,1)$ has $\|\mathbf{v}_1\|^2 = 2$ and $\mathbf{u}_2\cdot\mathbf{v}_1 = 2$, so $\mathbf{v}_2 = (2,1,0) - \frac{2}{2}(1,0,1) = (1, 1, -1)$ (check $\mathbf{v}_1\cdot\mathbf{v}_2 = 1-1=0$). Then $\|\mathbf{v}_2\|^2 = 1+1+1 = 3$ and $\mathbf{x}\cdot\mathbf{v}_2 = 5$, giving $c_2 = \frac{5}{3}$.`,
      },
      {
        id: 'sum-post-4',
        unitId: 'unit-post-2',
        tag: 'Synthesis · Hill Cipher & Det',
        sourceRef: 'Anton §10.14',
        prompt: String.raw`Which statement about a $2\times 2$ integer matrix $A$ used as a Hill $2$-cipher is **TRUE**?`,
        options: [
          { label: 'A', text: String.raw`If $\det(A) = 26$, then $A^{-1} \equiv 0 \pmod{26}$` },
          { label: 'B', text: String.raw`If $\det(A) = 13$, then $A$ is invertible $\pmod{26}$ because $13$ is odd` },
          { label: 'C', text: String.raw`If $\det(A) = 25$, then $(\det A)^{-1} \equiv 25 \pmod{26}$, so $A^{-1} \equiv 25\begin{bmatrix}d&-b\\-c&a\end{bmatrix} \pmod{26}$` },
          { label: 'D', text: String.raw`$-15 \equiv 15 \pmod{26}$` },
          { label: 'E', text: String.raw`In Anton Table 1, $Z$ is coded as $26$ so that no $0$ occurs` },
        ],
        correct: 'C',
        hint: String.raw`Notice $25 \equiv -1 \pmod{26}$ and $(-1)^2 = 1$.`,
        solution: String.raw`$25 \times 25 = 625 = 24(26) + 1 \equiv 1 \pmod{26}$ (since $25 \equiv -1$), so $25$ is its own reciprocal mod $26$. Thus any $A$ with $\det(A) \equiv 25 \pmod{26}$ is invertible mod $26$ with $A^{-1} \equiv 25\,\operatorname{adj}(A) \pmod{26}$.`,
      },
      {
        id: 'sum-post-5',
        unitId: 'unit-post-2',
        tag: 'Synthesis · Consistent System = col(A)',
        sourceRef: 'Anton §4.7 Thm 4.7.1 & Ex. 10',
        prompt: String.raw`A $3\times 4$ matrix $A$ satisfies $\operatorname{col}(A) = \operatorname{span}\{(1,0,2)^T,\; (0,1,-1)^T\}$. For which vector $\mathbf{b}$ is $A\mathbf{x} = \mathbf{b}$ **CONSISTENT**?`,
        options: [
          { label: 'A', text: String.raw`$(2, -3, 7)^T$` },
          { label: 'B', text: String.raw`$(1, 1, 0)^T$` },
          { label: 'C', text: String.raw`$(0, 0, 1)^T$` },
          { label: 'D', text: String.raw`$(3, 1, 1)^T$` },
          { label: 'E', text: String.raw`$(1, -2, 3)^T$` },
        ],
        correct: 'A',
        hint: String.raw`By Theorem 4.7.1, $A\mathbf{x}=\mathbf{b}$ is consistent iff $\mathbf{b} = c_1(1,0,2)^T + c_2(0,1,-1)^T$.`,
        solution: String.raw`Notice the first two coordinates determine $c_1 = b_1$ and $c_2 = b_2$, which forces $b_3 = 2b_1 - b_2$. Testing Option A: $2(2) - (-3) = 4 + 3 = 7$ matches $(2, -3, 7)^T = 2(1,0,2)^T - 3(0,1,-1)^T$. Every other option violates $b_3 = 2b_1 - b_2$.`,
      },
      {
        id: 'sum-post-6',
        unitId: 'unit-post-2',
        tag: 'Synthesis · Bases for col(A) and row(A)',
        sourceRef: 'Anton §4.7 Thm 4.7.5–4.7.6',
        prompt: String.raw`A $4\times 6$ matrix $A$ row reduces to $R = \operatorname{rref}(A)$, which has leading $1$s in columns $1$, $2$, and $5$. Which choice gives a basis for $\operatorname{col}(A)$ and a basis for $\operatorname{row}(A)$?`,
        options: [
          { label: 'A', text: String.raw`$\operatorname{col}(A)$: columns $1, 2, 5$ of $A$; $\;\operatorname{row}(A)$: the $3$ nonzero rows of $R$` },
          { label: 'B', text: String.raw`$\operatorname{col}(A)$: columns $1, 2, 5$ of $R$; $\;\operatorname{row}(A)$: the $3$ nonzero rows of $R$` },
          { label: 'C', text: String.raw`$\operatorname{col}(A)$: columns $1, 2, 5$ of $A$; $\;\operatorname{row}(A)$: rows $1, 2, 5$ of $A$` },
          { label: 'D', text: String.raw`$\operatorname{col}(A)$: columns $3, 4, 6$ of $A$; $\;\operatorname{row}(A)$: the $3$ nonzero rows of $R$` },
          { label: 'E', text: String.raw`$\operatorname{col}(A)$: the $3$ nonzero rows of $R$; $\;\operatorname{row}(A)$: columns $1, 2, 5$ of $A$` },
        ],
        correct: 'A',
        hint: String.raw`Row operations preserve $\operatorname{row}(A)$ but change $\operatorname{col}(A)$. Which matrix should the column vectors come from?`,
        solution: String.raw`Row operations do not change the row space, so the $3$ nonzero rows of $R$ form a basis for $\operatorname{row}(A)$. Row operations do change the column space, but they preserve dependency relations among columns, so the columns of the **original** $A$ in the pivot positions $1, 2, 5$ form a basis for $\operatorname{col}(A)$. Option B is the common trap: $\operatorname{col}(R) \neq \operatorname{col}(A)$ in general. Option C fails because $A$ has only $4$ rows.`,
      },
    ],
  },
};

