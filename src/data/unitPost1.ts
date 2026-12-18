import { UnitData } from '../types/curriculum';

export const UNIT_POST_1: UnitData = {
  id: 'unit-post-1',
  blockId: 'block-3',
  number: 5,
  title: 'Span, Independence, Basis & Gram–Schmidt',
  shortTitle: 'Span, Independence & Basis',
  sections: '§4.3–4.5, §6.3 (11th §4.2–4.4)',
  accent: 'rose',
  hideUnitSummaryInSidebar: true,
  lectures: [
    // =========================================================================
    // LESSON: SPANNING SETS (§4.2)
    // =========================================================================
    {
      id: 'lec-post-1',
      unitId: 'unit-post-1',
      numberLabel: '4.3',
      sectionRef: '§4.2',
      referencePdf: 'ch4-post-midterm.pdf (Anton §4.2, pp. 195–202)',
      title: 'Spanning Sets',
      bigIdea:
        'Find every point you can reach by scaling and adding a chosen set of vectors, and test whether those vectors cover an entire space.',
      flowType: 'rules-first',
      visualizerId: 'span-independence-3d',
      quickFormulas: [
        {
          label: 'Linear Combination & Span Definition',
          math: String.raw`\operatorname{span}(S) = \left\{\, k_1\mathbf{v}_1 + \dots + k_r\mathbf{v}_r \;:\; k_1, \dots, k_r \in \mathbb{R} \,\right\}`,
          rule: 'span(S) is ALWAYS a subspace of V, and it is the smallest subspace containing every vector of S.',
        },
        {
          label: 'Membership Test w ∈ span(S)',
          math: String.raw`\mathbf{w} = k_1\mathbf{v}_1 + \dots + k_r\mathbf{v}_r \iff [\, \mathbf{v}_1 \;\cdots\; \mathbf{v}_r \mid \mathbf{w} \,] \text{ is CONSISTENT}`,
          rule: 'Put the candidate generators as COLUMNS of A and augment with w. No solution -> w is NOT in span(S).',
        },
        {
          label: 'Equal-Span Theorem',
          math: String.raw`\operatorname{span}(S) = \operatorname{span}(S') \iff S \subseteq \operatorname{span}(S') \text{ and } S' \subseteq \operatorname{span}(S)`,
          rule: 'Distinct sets can generate the exact same subspace. Never confuse equal spans with equal sets.',
        },
        {
          label: 'Square Determinant Shortcut for Spanning ℝⁿ',
          math: String.raw`\{\mathbf{v}_1, \dots, \mathbf{v}_n\} \text{ spans } \mathbb{R}^n \iff \det([\mathbf{v}_1 \;\cdots\; \mathbf{v}_n]) \neq 0`,
          rule: 'For n vectors in ℝⁿ, Ax = b is consistent for ALL b iff det(A) ≠ 0.',
        },
      ],
      aiStarterPrompts: [
        String.raw`How do I set up the matrix to check if $\mathbf{w}$ lies in $\operatorname{span}\{\mathbf{v}_1, \mathbf{v}_2\}$?`,
        String.raw`Why can $\operatorname{span}(S)$ never miss the origin $\mathbf{0}$?`,
        String.raw`Give me a quick trap check for whether polynomials span $P_2$.`,
      ],
      stage1Hook: {
        question:
          'How much of a space can you reach when you are only allowed to scale and add a small set of given arrows?',
        narrative: String.raw`In $\mathbb{R}^2$, scaling and adding $(1, 0)$ and $(0, 1)$ reaches any target, such as $3(1, 0) - 2(0, 1) = (3, -2)$. By contrast, $(1, 2)$ and $(2, 4)$ point along the same line, so every combination stays trapped on $y = 2x$.

A sum of scaled vectors $k_1\mathbf{v}_1 + k_2\mathbf{v}_2 + \dots + k_r\mathbf{v}_r$ is called a **linear combination**, and the set of all reachable results is **$\operatorname{span}(S)$**.

In the 3D scene on the right, when $\mathbf{v}_3$ points out of the plane formed by $\mathbf{v}_1$ and $\mathbf{v}_2$, their span fills all of $\mathbb{R}^3$. When $\mathbf{v}_3$ collapses into that plane, the span flattens to a 2D sheet through $\mathbf{0}$.`,
        visualCaption:
          'Three vectors in ℝ³: when v₃ lifts out of the plane of v₁ and v₂, their span fills ℝ³; when v₃ lies in the plane, the span collapses to 2D.',
        takeaway:
          'span(S) is the set of all linear combinations k₁v₁ + ··· + kᵣvᵣ: geometrically a line, plane, or full space passing through 0.',
      },
      stage2Theory: {
        sourcePdf: 'Anton 11th ed. §4.2 (pp. 195–202)',
        items: [
          {
            badge: '4.2 Def. 2, Def. 3 & Theorem 4.2.3 (pp. 195–196)',
            title: 'Linear Combinations & span(S) as the Smallest Subspace',
            formalStatement: String.raw`A vector $\mathbf{w} \in V$ is a **linear combination** of $\{\mathbf{v}_1,\dots,\mathbf{v}_r\}$ if $\mathbf{w} = k_1\mathbf{v}_1 + \dots + k_r\mathbf{v}_r$ for real scalars $k_1,\dots,k_r$. The set of all such combinations is written $\operatorname{span}(S)$.

For any nonempty set $S \subseteq V$, $\operatorname{span}(S)$ is always a **subspace** of $V$, and it is the smallest subspace containing every vector of $S$. By convention, $\operatorname{span}(\emptyset) = \{\mathbf{0}\}$.`,
            math: String.raw`\operatorname{span}(S) = \left\{\sum_{i=1}^r k_i\mathbf{v}_i : k_i \in \mathbb{R}\right\} \subseteq V`,
            visualTranslation: String.raw`Setting every weight $k_i = 0$ puts $\mathbf{0}$ inside $\operatorname{span}(S)$ automatically. A shifted plane like $z = 5$ misses $(0, 0, 0)$, so no set of vectors can ever span it.`,
          },
          {
            badge: '4.2 Theorems 2.3.8(e),(g) (pp. 198–200)',
            title: 'Testing Membership vs. Spanning a Full Space',
            formalStatement: String.raw`To test whether one vector $\mathbf{w}$ lies in $\operatorname{span}(S)$, place the generators as columns of $A$ and solve $[A \mid \mathbf{w}]$ for weights $k_i$. To test whether $S$ **spans all of $V$**, every arbitrary target $\mathbf{b} \in V$ must be reachable:
- **Square test in $\mathbb{R}^n$:** For $n$ vectors in $\mathbb{R}^n$, $S$ spans $\mathbb{R}^n$ **if and only if** $\det([\mathbf{v}_1 \;\cdots\; \mathbf{v}_n]) \neq 0$.
- **Polynomials in $P_n$:** Match coefficients of $1, x, \dots, x^n$ to turn polynomial combinations into a system in $\mathbb{R}^{n+1}$.`,
            math: String.raw`\mathbf{w} \in \operatorname{span}(S) \iff [A \mid \mathbf{w}] \text{ consistent} \qquad\big|\qquad |S|=n \text{ spans } \mathbb{R}^n \iff \det(A) \neq 0`,
            visualTranslation: String.raw`Failure case: $\{(1,1,2), (1,0,1), (2,1,3)\}$ gives $\det(A) = 0$ because $(2,1,3) = (1,1,2) + (1,0,1)$. All three vectors stay trapped in one 2D plane and cannot reach targets outside it.`,
          },
          {
            badge: '4.2 Theorem 4.2.6 (pp. 199–201)',
            title: 'Equivalent Spanning Sets & Polynomial Failures',
            formalStatement: String.raw`Completely different sets of vectors can generate the exact same subspace: $\operatorname{span}(S) = \operatorname{span}(S')$ **if and only if** every vector in $S$ lies in $\operatorname{span}(S')$ and every vector in $S'$ lies in $\operatorname{span}(S)$.`,
            math: String.raw`\operatorname{span}\{(1,0),(0,1)\} = \operatorname{span}\{(1,1),(1,-1)\} = \mathbb{R}^2`,
            visualTranslation: String.raw`Never judge spanning by counting distinct elements alone. For example, $\{x - 1,\; (x - 1)^2,\; (x - 1)^3,\; x^3 - x\}$ has 4 distinct polynomials, yet every combination evaluates to $0$ at $x = 1$, so it can never produce the constant polynomial $1$ in $P_3$.`,
          },
        ],
        examRadar: [
          {
            trapTitle: 'Pitfall #1: Confusing Membership (One w) With Spanning (All b)',
            detail: String.raw`Testing $\mathbf{w} \in \operatorname{span}(S)$ only checks consistency for ONE fixed RHS vector $\mathbf{w}$ ($[A \mid \mathbf{w}]$). Testing whether $S$ **spans $\mathbb{R}^n$** requires consistency for EVERY arbitrary $\mathbf{b} = (b_1,\dots,b_n)^T$ (leading 1 in every row of $\operatorname{rref}(A)$, or $\det A \neq 0$ if square).`,
          },
          {
            trapTitle: 'Pitfall #2: Degree-n Root & Missing Constant Polynomials in P₃ (TF k)',
            detail: String.raw`Does $\{x-1,\; (x-1)^2,\; (x-1)^3\}$ span $P_3$? **NO.** First, 3 polynomials cannot cover $4$-dimensional $P_3$; even simpler, every linear combination vanishes at $x = 1$, so $p(x) = 1$ can NEVER be formed.`,
          },
          {
            trapTitle: 'Pitfall #3: Equal Spans Do NOT Mean Equal Sets (TF i)',
            detail: String.raw`Spanning sets are **non-unique**: $\operatorname{span}\{(1,0),(0,1)\} = \operatorname{span}\{(1,1),(1,-1)\} = \mathbb{R}^2$ even though the sets contain completely different vectors.`,
          },
          {
            trapTitle: 'Pitfall #4: A Pivot in the Augmented Column of [v₁ v₂ | w]',
            detail: String.raw`When testing $\mathbf{w} \in \operatorname{span}\{\mathbf{v}_1,\mathbf{v}_2\}$, row reduce $[\mathbf{v}_1 \;\, \mathbf{v}_2 \mid \mathbf{w}]$. A row of the form $[0 \;\, 0 \mid c]$ with $c \neq 0$ means the system is inconsistent, so $\mathbf{w} \notin \operatorname{span}\{\mathbf{v}_1,\mathbf{v}_2\}$. A zero row $[0 \;\, 0 \mid 0]$ causes no problem.`,
          },
        ],
      },
      stage3Walkthrough1: {
        title: 'Testing w ∈ span{u, v} vs. w′ ∉ span{u, v}',
        sourceRef: 'Anton 11th ed. §4.2 Example 14 (pp. 197–198)',
        difficulty: 'Foundational',
        problemStatement: String.raw`Let $\mathbf{u} = (1, 2, -1)$ and $\mathbf{v} = (6, 4, 2)$ in $\mathbb{R}^3$. Determine whether $\mathbf{w} = (9, 2, 7)$ and $\mathbf{w}' = (4, -1, 8)$ belong to $\operatorname{span}\{\mathbf{u}, \mathbf{v}\}$.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Translate Membership Into k₁u + k₂v = Target',
            narration: String.raw`A vector belongs to $\operatorname{span}\{\mathbf{u}, \mathbf{v}\}$ iff we can find real scalars $k_1, k_2$ satisfying $k_1\mathbf{u} + k_2\mathbf{v} = \text{target}$. Set $\mathbf{u}, \mathbf{v}$ as columns of a $3\times 2$ matrix.`,
            algebra: String.raw`k_1\begin{bmatrix}1\\2\\-1\end{bmatrix} + k_2\begin{bmatrix}6\\4\\2\end{bmatrix} = \begin{bmatrix}w_1\\w_2\\w_3\end{bmatrix} \iff \begin{bmatrix}1&6\\2&4\\-1&2\end{bmatrix}\begin{bmatrix}k_1\\k_2\end{bmatrix} = \begin{bmatrix}w_1\\w_2\\w_3\end{bmatrix}`,
            visualCue: 'Our two vectors u and v span a flat 2D plane through the origin in ℝ³.',
          },
          {
            stepNumber: 2,
            title: 'Solve Augmented System for w = (9, 2, 7)',
            narration: String.raw`Reduce the augmented matrix $[A \mid \mathbf{w}]$ via $R_2 - 2R_1$ and $R_3 + R_1$:`,
            algebra: String.raw`\begin{bmatrix}1&6&9\\2&4&2\\-1&2&7\end{bmatrix} \sim \begin{bmatrix}1&6&9\\0&-8&-16\\0&8&16\end{bmatrix} \implies k_2 = 2,\;\; k_1 = 9 - 6(2) = -3`,
            visualCue: 'Consistent. w = -3u + 2v sits directly on the span{u, v} plane.',
          },
          {
            stepNumber: 3,
            title: 'Solve Augmented System for w′ = (4, -1, 8)',
            narration: String.raw`Now run the exact same row operations on $[A \mid \mathbf{w}']$:`,
            algebra: String.raw`\begin{bmatrix}1&6&4\\2&4&-1\\-1&2&8\end{bmatrix} \sim \begin{bmatrix}1&6&4\\0&-8&-9\\0&8&12\end{bmatrix} \sim \begin{bmatrix}1&6&4\\0&-8&-9\\0&0&3\end{bmatrix}`,
            visualCue: 'The third row gives 0 = 3: w′ hovers OFF the span{u, v} plane',
            qa: {
              id: 'qa-post1-s3',
              studentName: 'Liam',
              studentInitials: 'LM',
              avatarColor: 'cyan',
              question: String.raw`Look at Step 3: why did both Systems have the same left-hand matrix, yet one passed and one failed?`,
              answer: String.raw`Because $\operatorname{span}\{\mathbf{u},\mathbf{v}\}$ is only a **2D plane** inside 3D space. Points lying on that plane (like $\mathbf{w}$) produce consistent equations ($0=0$ on the redundant third row), while points floating off the plane (like $\mathbf{w}'$) trigger $0 = 3$ inconsistency.`,
            },
          },
        ],
        finalSummary: String.raw`$\mathbf{w} = -3\mathbf{u} + 2\mathbf{v} \in \operatorname{span}\{\mathbf{u},\mathbf{v}\}$, whereas $\mathbf{w}' \notin \operatorname{span}\{\mathbf{u},\mathbf{v}\}$ because $[A \mid \mathbf{w}']$ is inconsistent.`,
      },
      stage4Walkthrough2: {
        title: 'When 3 Vectors Fail to Span ℝ³ & Spanning P₂',
        sourceRef: 'Anton 11th ed. §4.2 Example 15 & Exercise 4.2 (pp. 198–201)',
        difficulty: 'Advanced',
        problemStatement: String.raw`**Part A:** Do $\mathbf{v}_1 = (1, 1, 2)$, $\mathbf{v}_2 = (1, 0, 1)$, and $\mathbf{v}_3 = (2, 1, 3)$ span $\mathbb{R}^3$? **Part B:** For what value(s) of $c$ do $S = \{1 + x,\; x + x^2,\; 2 + cx + x^2\}$ FAIL to span $P_2$?`,
        steps: [
          {
            stepNumber: 1,
            title: 'Part A: Form Square Matrix A for Arbitrary Target b',
            narration: String.raw`We need $k_1\mathbf{v}_1 + k_2\mathbf{v}_2 + k_3\mathbf{v}_3 = \mathbf{b}$ to be consistent for EVERY $\mathbf{b} \in \mathbb{R}^3$. Stack $\mathbf{v}_1, \mathbf{v}_2, \mathbf{v}_3$ as columns of $A$:`,
            algebra: String.raw`A = \begin{bmatrix} 1 & 1 & 2 \\ 1 & 0 & 1 \\ 2 & 1 & 3 \end{bmatrix}`,
            visualCue: '3 vectors in ℝ³ span all of ℝ³ iff det(A) ≠ 0.',
          },
          {
            stepNumber: 2,
            title: 'Compute det(A) (Notice Col 1 + Col 2 = Col 3)',
            narration: String.raw`Notice $(1,1,2) + (1,0,1) = (2,1,3)$, so $\mathbf{v}_3 = \mathbf{v}_1 + \mathbf{v}_2$. Computing $\det(A)$ confirms it immediately:`,
            algebra: String.raw`\det(A) = 1(0 - 1) - 1(3 - 2) + 2(1 - 0) = -1 - 1 + 2 = 0`,
            visualCue: 'Collapsed: all three vectors lie in one 2D plane and FAIL to span ℝ³.',
          },
          {
            stepNumber: 3,
            title: 'Part B: Convert Polynomials in P₂ Into Columns in ℝ³',
            narration: String.raw`Using basis order $(1, x, x^2)$, rewrite each polynomial as a column vector of coefficients and set $\det(M) = 0$ to find failure:`,
            algebra: String.raw`M = \begin{bmatrix} 1 & 0 & 2 \\ 1 & 1 & c \\ 0 & 1 & 1 \end{bmatrix}, \qquad \det(M) = 1(1 - c) + 2(1 - 0) = 3 - c`,
            visualCue: 'Testing c so that the 3 polynomial coefficient columns flatten into a plane.',
            qa: {
              id: 'qa-post1-p2',
              studentName: 'Maya',
              studentInitials: 'MY',
              avatarColor: 'amber',
              question: String.raw`When $\det(M) = 0$, why is $c = 3$ the exact failure value? Check directly.`,
              answer: String.raw`Plug $c = 3$ back in: $2(1 + x) + 1(x + x^2) = 2 + 3x + x^2$. So the third polynomial is literally a linear combination of the first two, leaving only a 2D plane inside 3D $P_2$.`,
            },
          },
          {
            stepNumber: 4,
            title: 'State Both Final Conclusions',
            narration: String.raw`Any target outside $\operatorname{span}\{\mathbf{v}_1,\mathbf{v}_2\}$ is unreachable in Part A; in Part B, the polynomials span $P_2$ for all $c \neq 3$ and FAIL when $c = 3$.`,
            algebra: String.raw`\text{Part A: Does NOT span }\mathbb{R}^3 \qquad|\qquad \text{Part B: Fails iff } c = 3`,
            visualCue: 'Every matrix test connects back to whether det ≠ 0 or whether a pivot hits every row.',
          },
        ],
        finalSummary: String.raw`For $n$ vectors in an $n$-dimensional space like $\mathbb{R}^n$ (or $n+1$ polynomials in $P_n$), spanning ALL targets reduces to a single determinant test: $\det(A) \neq 0$.`,
      },
      stage5Lab: {
        intro: 'Use the 3D Span Explorer above to verify geometric collapse and linear combination reachability.',
        challenges: [
          {
            id: 'post1-ch1',
            title: 'Trap Detection: Three Vectors Still Trapped in 2D',
            instruction: 'Click "Collapse v₃ Into Plane" and orbit around the 3D scene edge-on to look directly down the shaded plane.',
            revealInsight: 'Even with 3 vectors, if v₃ = 0.6v₁ + 0.7v₂, then every combination k₁v₁ + k₂v₂ + k₃v₃ stays strictly inside the shaded 2D plane (det(A) = 0).',
          },
          {
            id: 'post1-ch2',
            title: 'Rescue the Third Dimension',
            instruction: 'Un-collapse v₃ and drag its z-height slider across 0 from positive to negative.',
            revealInsight: 'As soon as v₃ lifts off the shaded plane, det(A) ≠ 0 and the translucent 3D box inflates—every vector in ℝ³ becomes reachable',
          },
          {
            id: 'post1-ch3',
            title: 'Zero Vector Guarantee',
            instruction: 'Ask yourself: can two vectors ever span a plane that misses (0, 0, 0), such as z = 5?',
            revealInsight: 'Never. Taking k₁ = k₂ = 0 always forces 0 ∈ span(S), so every span passes through the origin.',
          },
        ],
      },
      quickRecall: [
        {
          id: 'qr-post1-1',
          tag: '§4.2 · Conceptual',
          sourceRef: 'Anton §4.2 Ex. 15',
          prompt: String.raw`Which statement about $S = \{\mathbf{v}_1, \mathbf{v}_2, \mathbf{v}_3\} \subset \mathbb{R}^3$ is **ALWAYS TRUE**?`,
          options: [
            { label: 'A', text: String.raw`If $\operatorname{span}(S) = \operatorname{span}(S')$, then $S = S'$` },
            { label: 'B', text: String.raw`If $\mathbf{0} \notin S$, then $\mathbf{0} \notin \operatorname{span}(S)$` },
            { label: 'C', text: String.raw`If $\det([\mathbf{v}_1\;\mathbf{v}_2\;\mathbf{v}_3]) \neq 0$, then $S$ spans $\mathbb{R}^3$` },
            { label: 'D', text: String.raw`The solution set of $A\mathbf{x} = \mathbf{b}$ ($\mathbf{b} \neq \mathbf{0}$) equals $\operatorname{span}(\text{cols of } A)$` },
            { label: 'E', text: String.raw`Any two non-parallel vectors in $\mathbb{R}^3$ span all of $\mathbb{R}^3$` },
          ],
          correct: 'C',
          hint: String.raw`Recall Theorem 2.3.8: when square matrix $A = [\mathbf{v}_1\;\mathbf{v}_2\;\mathbf{v}_3]$ has $\det(A) \neq 0$, $A\mathbf{x} = \mathbf{b}$ is consistent for ALL $\mathbf{b}$.`,
          solution: String.raw`When $\det([\mathbf{v}_1\;\mathbf{v}_2\;\mathbf{v}_3]) \neq 0$, the system $x_1\mathbf{v}_1 + x_2\mathbf{v}_2 + x_3\mathbf{v}_3 = \mathbf{b}$ has a unique solution for every $\mathbf{b} \in \mathbb{R}^3$, so $S$ spans $\mathbb{R}^3$. Option A confuses equal spans with equal sets; B is false since $0\mathbf{v}_1 = \mathbf{0}$; D confuses a shifted affine flat with a subspace; E only spans a plane.`,
        },
        {
          id: 'qr-post1-2',
          tag: '§4.2 · Computation',
          sourceRef: 'Anton §4.2 Membership',
          prompt: String.raw`For what value of $k$ is $\mathbf{w} = (1, 5, k)$ in $\operatorname{span}\{(1, 2, -1),\; (0, 1, 3)\}$?`,
          options: [
            { label: 'A', text: String.raw`$k = 8$` },
            { label: 'B', text: String.raw`$k = -8$` },
            { label: 'C', text: String.raw`$k = 10$` },
            { label: 'D', text: String.raw`$k = 2$` },
            { label: 'E', text: String.raw`No value of $k$ works` },
          ],
          correct: 'A',
          hint: String.raw`Set $c_1(1, 2, -1) + c_2(0, 1, 3) = (1, 5, k)$ and solve for $c_1, c_2$ from the first two entries.`,
          solution: String.raw`From the first component, $c_1 = 1$. From the second, $2c_1 + c_2 = 5 \implies c_2 = 3$. Then the third component forces $k = -c_1 + 3c_2 = -1 + 9 = 8$.`,
        },
        {
          id: 'qr-post1-3',
          tag: '§4.2 · Polynomial Trap',
          sourceRef: 'Anton §4.2 TF(k)',
          prompt: String.raw`Does $S = \{x - 1,\; (x - 1)^2,\; (x - 1)^3,\; x^3 - x\}$ span $P_3$?`,
          options: [
            { label: 'A', text: String.raw`Yes, because $S$ contains four distinct nonzero polynomials` },
            { label: 'B', text: String.raw`Yes, because $x^3 - x$ is not a multiple of $x - 1$` },
            { label: 'C', text: String.raw`No, because every polynomial in $\operatorname{span}(S)$ equals $0$ at $x = 1$` },
            { label: 'D', text: String.raw`No, because $P_3$ requires infinitely many generators` },
            { label: 'E', text: String.raw`Yes, because $1 = (x^3 - x) - (x-1)^3$` },
          ],
          correct: 'C',
          hint: String.raw`Plug $x = 1$ into EVERY polynomial in $S$: $1-1=0$, $(1-1)^2=0$, $(1-1)^3=0$, $1^3-1=0$.`,
          solution: String.raw`Every single generator evaluates to $0$ at $x = 1$, so every linear combination $p(x) \in \operatorname{span}(S)$ satisfies $p(1) = 0$. Therefore constant polynomial $1 \in P_3$ can NEVER be generated, so $S$ fails to span $P_3$.`,
        },
        {
          id: 'qr-post1-4',
          tag: '§4.2 · Counting Check',
          sourceRef: 'Anton §4.2 Spanning',
          prompt: String.raw`Can two vectors $\mathbf{u}, \mathbf{v}$ in $\mathbb{R}^3$ EVER span all of $\mathbb{R}^3$?`,
          options: [
            { label: 'A', text: String.raw`Yes, if $\mathbf{u} \cdot \mathbf{v} = 0$` },
            { label: 'B', text: String.raw`Yes, if $\mathbf{u}$ and $\mathbf{v}$ are unit vectors` },
            { label: 'C', text: String.raw`Yes, if $\mathbf{u} \times \mathbf{v} \neq \mathbf{0}$` },
            { label: 'D', text: String.raw`No — the coefficient matrix has 3 rows and only 2 columns, so it cannot have a leading 1 in every row` },
            { label: 'E', text: String.raw`No, unless one of $\mathbf{u}, \mathbf{v}$ is $\mathbf{0}$` },
          ],
          correct: 'D',
          hint: String.raw`At most 2 pivots can fit in a $3\times 2$ matrix, leaving at least one row without a leading 1.`,
          solution: String.raw`In $c_1\mathbf{u} + c_2\mathbf{v} = \mathbf{b}$, the $3\times 2$ coefficient matrix can have at most $2$ pivots, leaving row 3 without a leading 1 in REF/RREF. Geometrically, two vectors in $\mathbb{R}^3$ at most sweep out a 2D plane through the origin.`,
        },
      ],
    },

    // =========================================================================
    // LESSON: LINEAR INDEPENDENCE (§4.3)
    // =========================================================================
    {
      id: 'lec-post-2',
      unitId: 'unit-post-1',
      numberLabel: '4.4',
      sectionRef: '§4.3',
      referencePdf: 'ch4-post-midterm.pdf (Anton §4.3, pp. 202–212)',
      title: 'Linear Independence',
      bigIdea:
        'Detect when a group of vectors contains a redundant copycat that adds no new direction, and learn fast ways to test independence.',
      flowType: 'rules-first',
      visualizerId: 'span-independence-3d',
      quickFormulas: [
        {
          label: 'Homogeneous Equation Test',
          math: String.raw`k_1\mathbf{v}_1 + k_2\mathbf{v}_2 + \dots + k_r\mathbf{v}_r = \mathbf{0} \implies \text{ONLY trivial } k_1 = \dots = k_r = 0`,
          rule: 'Any nontrivial solution (free parameter) gives a linear dependence relation proving linear dependence.',
        },
        {
          label: 'Instant Shortcuts',
          math: String.raw`\mathbf{0} \in S \implies \text{LD}, \qquad \{\mathbf{v}\} \text{ LI} \iff \mathbf{v} \neq \mathbf{0}, \qquad \{\mathbf{u},\mathbf{v}\} \text{ LI} \iff \mathbf{u} \neq c\mathbf{v}`,
          rule: 'Two vectors are linearly dependent iff one is a scalar multiple of the other (collinear).',
        },
        {
          label: 'Too-Many-Vectors Rule',
          math: String.raw`S = \{\mathbf{v}_1, \dots, \mathbf{v}_r\} \subset \mathbb{R}^n \text{ with } r > n \implies S \text{ is ALWAYS linearly dependent.}`,
          rule: 'Proof: homogeneous system has n equations in r > n unknowns, forcing free variables.',
        },
        {
          label: 'Square Determinant Test for n Vectors in ℝⁿ',
          math: String.raw`n \text{ vectors in }\mathbb{R}^n \text{ (or } n+1 \text{ polys in } P_n\text{) are LI} \iff \det(A) \neq 0`,
          rule: 'Equivalently, rref(A) = Iₙ (no zero rows / no free variables).',
        },
      ],
      aiStarterPrompts: [
        String.raw`Why does $r > n$ vectors in $\mathbb{R}^n$ ALWAYS force linear dependence?`,
        String.raw`How do I check linear independence of polynomials $\{p_1, p_2, p_3\}$ in $P_2$?`,
        String.raw`Why doesn't the $2$-vector "not multiples" shortcut work for $3$ vectors?`,
      ],
      stage1Hook: {
        question:
          'When you group vectors together, how can you tell if every arrow adds a genuinely new direction or if one is secretly built from the others?',
        narrative: String.raw`Consider three vectors in $\mathbb{R}^3$: $\mathbf{v}_1 = (1, 0, 0)$, $\mathbf{v}_2 = (0, 1, 0)$, and $\mathbf{v}_3 = (2, 3, 0)$. No single pair is parallel, yet $\mathbf{v}_3$ adds no new direction because $\mathbf{v}_3 = 2\mathbf{v}_1 + 3\mathbf{v}_2$.

Moving $\mathbf{v}_3$ to the left turns that copycat rule into a zero-sum loop: $2\mathbf{v}_1 + 3\mathbf{v}_2 - 1\mathbf{v}_3 = \mathbf{0}$. When nonzero weights can cancel back to $\mathbf{0}$, the set is **linearly dependent**; when only all-zero weights work, it is **linearly independent**.

In the 3D scene on the right, collapsing $\mathbf{v}_3$ into the plane of $\mathbf{v}_1$ and $\mathbf{v}_2$ flattens the 3D box and creates one of those redundant loops.`,
        visualCaption:
          'Three vectors in ℝ³: when v₃ lifts out of the plane of v₁ and v₂, no redundant loop exists; flattening v₃ into the plane makes the set dependent.',
        takeaway:
          'A set is linearly independent when no nonzero combination sums to 0, meaning no vector can be built from the others.',
      },
      stage2Theory: {
        sourcePdf: 'Anton 11th ed. §4.3 (pp. 202–212)',
        items: [
          {
            badge: '4.3 Definition 1 & Theorem 4.3.1 (p. 203)',
            title: 'The Zero-Sum Equation Test for Linear Independence',
            formalStatement: String.raw`A nonempty set $S = \{\mathbf{v}_1, \dots, \mathbf{v}_r\}$ in a vector space $V$ is **linearly independent** if the homogeneous equation
$$k_1\mathbf{v}_1 + k_2\mathbf{v}_2 + \dots + k_r\mathbf{v}_r = \mathbf{0}$$
has **only the trivial solution** $k_1 = k_2 = \dots = k_r = 0$. If any solution has at least one $k_i \neq 0$, the set is **linearly dependent**.`,
            math: String.raw`A\mathbf{k} = \mathbf{0} \text{ has only } \mathbf{k} = \mathbf{0} \iff S \text{ is linearly independent}`,
            visualTranslation: String.raw`Checking only pairs is never enough for $3$ or more vectors. In $\{(1,0,0), (0,1,0), (1,1,0)\}$, no two vectors are multiples of each other, yet $1(1,0,0) + 1(0,1,0) - 1(1,1,0) = \mathbf{0}$ proves dependence.`,
          },
          {
            badge: '4.3 Theorems 4.3.2 & 4.3.3 (pp. 206–207)',
            title: 'Fast Visual & Counting Shortcuts (Zero Vector, Pairs, r > n)',
            formalStatement: String.raw`Three quick rules resolve many sets without solving a system:`,
            math: String.raw`r > n \text{ vectors in } \mathbb{R}^n \implies \text{at least } (r - n) \text{ free variables} \implies \text{linearly dependent}`,
            bullets: [
              String.raw`**Zero vector rule:** Any set containing $\mathbf{0}$ is dependent because $1\cdot\mathbf{0} + 0\mathbf{v}_2 + \dots = \mathbf{0}$ has $k_1 = 1 \neq 0$.`,
              String.raw`**Two-vector rule:** A pair $\{\mathbf{u}, \mathbf{v}\}$ is linearly independent **if and only if** neither is a scalar multiple of the other.`,
              String.raw`**Too-many-vectors rule:** Any set of $r > n$ vectors in $\mathbb{R}^n$ is guaranteed linearly dependent, because $A\mathbf{k} = \mathbf{0}$ has more unknowns than equations.`,
            ],
            visualTranslation: String.raw`You cannot fit $4$ independent directions inside $3$-dimensional $\mathbb{R}^3$, or $5$ independent polynomials inside $4$-dimensional $P_3$: the extra vector is forced to depend on the rest.`,
          },
          {
            badge: '4.3 Determinant & Polynomial Rules (pp. 204–206)',
            title: 'Square Determinant Test & Polynomial Independence',
            formalStatement: String.raw`For **exactly $n$ vectors in $\mathbb{R}^n$** (or $n+1$ polynomials in $P_n$), stack them as columns of a square matrix $A$: the set is linearly independent **if and only if** $\det(A) \neq 0$. For polynomials, collect like powers of $1, x, \dots, x^n$ and set every coefficient to $0$.`,
            math: String.raw`n \text{ vectors in } \mathbb{R}^n \text{ are linearly independent} \iff \det(A) \neq 0`,
            visualTranslation: String.raw`Failure case: for $\{1 - x,\; 5 + 3x - 2x^2,\; 1 + 3x - x^2\}$ in $P_2$, the coefficient matrix has $\det(A) = 0$ because $3(1 - x) + 2(1 + 3x - x^2) = 5 + 3x - 2x^2$, exposing the hidden dependence.`,
          },
        ],
        examRadar: [
          {
            trapTitle: 'Pitfall #1: Checking "No Pair Is Multiple" for 3+ Vectors',
            detail: String.raw`In $\{(1,0,0), (0,1,0), (1,1,0)\}$, NO vector is a scalar multiple of any single other vector—yet the set is still **linearly dependent** because $(1,1,0) = (1,0,0) + (0,1,0)$. That shortcut ONLY works for **$r = 2$** vectors.`,
          },
          {
            trapTitle: 'Pitfall #2: Linear Dependence Does NOT Mean 0 Must Be in S (TF c)',
            detail: String.raw`$\mathbf{0} \in S \implies$ LD is TRUE, **but** the converse is FALSE. E.g. $\{(1,0), (2,0)\}$ is dependent even though neither vector is $\mathbf{0}$.`,
          },
          {
            trapTitle: 'Pitfall #3: Functions / Polynomials Depend Identically for ALL x (TF h)',
            detail: String.raw`Evaluating $k_1 f_1(x) + k_2 f_2(x) = 0$ at a *single* point $x_0$ proves NOTHING—identity must hold for **all** $x \in \mathbb{R}$. For polynomials in $P_n$, simply equate every power coefficient ($1, x, \dots, x^n$) to $0$.`,
          },
          {
            trapTitle: 'Pitfall #4: Standard Basis of P_n & Wronskian Non-Converse',
            detail: String.raw`$\{1, x, x^2, \dots, x^n\}$ is ALWAYS linearly independent in $P_n$ (Anton Ex. 4). Also remember: $W(x) \not\equiv 0 \implies$ LI, **but** $W(x) \equiv 0$ does NOT prove dependence.`,
          },
        ],
      },
      stage3Walkthrough1: {
        title: 'Testing 3 Vectors in ℝ³ & Extracting the Exact Dependence Relation',
        sourceRef: 'Anton 11th ed. §4.3 Example 2 (p. 204)',
        difficulty: 'Foundational',
        problemStatement: String.raw`Determine whether $\mathbf{v}_1 = (1, -2, 3)$, $\mathbf{v}_2 = (5, 6, -1)$, and $\mathbf{v}_3 = (3, 2, 1)$ are linearly independent or dependent in $\mathbb{R}^3$. If dependent, express one vector as a linear combination of the others.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Write k₁v₁ + k₂v₂ + k₃v₃ = 0 as Matrix System Ak = 0',
            narration: String.raw`Place $\mathbf{v}_1, \mathbf{v}_2, \mathbf{v}_3$ as the columns of coefficient matrix $A$ and solve $A\mathbf{k} = \mathbf{0}$:`,
            algebra: String.raw`A\mathbf{k} = \begin{bmatrix} 1 & 5 & 3 \\ -2 & 6 & 2 \\ 3 & -1 & 1 \end{bmatrix}\begin{bmatrix} k_1 \\ k_2 \\ k_3 \end{bmatrix} = \begin{bmatrix} 0 \\ 0 \\ 0 \end{bmatrix}`,
            visualCue: 'Three vectors in ℝ³ form a square 3×3 matrix: det(A) will tell us immediately if they flatten',
          },
          {
            stepNumber: 2,
            title: 'Row-Reduce A (or Check det(A))',
            narration: String.raw`Compute RREF (needed to find the exact weights $k_1, k_2, k_3$) via $R_2+2R_1$ and $R_3-3R_1$:`,
            algebra: String.raw`\begin{bmatrix}1&5&3\\0&16&8\\0&-16&-8\end{bmatrix} \sim \begin{bmatrix}1&5&3\\0&1&1/2\\0&0&0\end{bmatrix} \sim \begin{bmatrix}1&0&1/2\\0&1&1/2\\0&0&0\end{bmatrix}`,
            visualCue: 'Row 3 becomes all zeros -> det(A) = 0 and k₃ is a free variable',
          },
          {
            stepNumber: 3,
            title: 'Extract Nontrivial Weights & Dependence Equation',
            narration: String.raw`Set free parameter $k_3 = t$ (pick $t = 2$ to clear fractions). Then $k_1 = -\frac{1}{2}t = -1$ and $k_2 = -\frac{1}{2}t = -1$:`,
            algebra: String.raw`(-1)\mathbf{v}_1 + (-1)\mathbf{v}_2 + 2\mathbf{v}_3 = \mathbf{0} \implies \mathbf{v}_3 = \frac{1}{2}\mathbf{v}_1 + \frac{1}{2}\mathbf{v}_2`,
            visualCue: 'Check: ½(1,-2,3) + ½(5,6,-1) = (3, 2, 1) = v₃. Dependent',
            qa: {
              id: 'qa-post2-s3',
              studentName: 'Noah',
              studentInitials: 'NH',
              avatarColor: 'cyan',
              question: String.raw`If a question only asks Yes/No ("Are these 3 vectors in $\mathbb{R}^3$ linearly independent?"), do I even need RREF?`,
              answer: String.raw`NO. Because $A$ is **square $3\times 3$**, you can just take $\det(A)$ by cofactor expansion: if $\det(A) = 0 \implies$ **Dependent**; if $\det(A) \neq 0 \implies$ **Independent**. You only need RREF if $A$ is rectangular OR if the question asks for the explicit combination.`,
            },
          },
        ],
        finalSummary: String.raw`Nontrivial solutions exist ($\det A = 0$), so $\{\mathbf{v}_1, \mathbf{v}_2, \mathbf{v}_3\}$ is **linearly dependent** with $\mathbf{v}_3 = \frac{1}{2}\mathbf{v}_1 + \frac{1}{2}\mathbf{v}_2$.`,
      },
      stage4Walkthrough2: {
        title: 'Linear Independence in P₂ & Counting Tricks',
        sourceRef: 'Anton 11th ed. §4.3 Example 5 & TF Review (pp. 206, 212)',
        difficulty: 'Advanced',
        problemStatement: String.raw`**Part A:** Test whether $\mathbf{p}_1(x) = 1 - x$, $\mathbf{p}_2(x) = 5 + 3x - 2x^2$, and $\mathbf{p}_3(x) = 1 + 3x - x^2$ are linearly independent in $P_2$. **Part B:** Can a subset of $6$ symmetric $2\times 2$ matrices with two $1$s and two $0$s EVER be linearly independent?`,
        steps: [
          {
            stepNumber: 1,
            title: 'Part A: Form k₁p₁ + k₂p₂ + k₃p₃ = 0 Identically',
            narration: String.raw`Collect like powers of $1$, $x$, and $x^2$ inside $k_1(1-x) + k_2(5+3x-2x^2) + k_3(1+3x-x^2) = 0$:`,
            algebra: String.raw`(k_1 + 5k_2 + k_3) + (-k_1 + 3k_2 + 3k_3)x + (-2k_2 - k_3)x^2 = 0`,
            visualCue: 'Equating coefficients of {1, x, x²} converts polynomials into ℝ³ vectors',
          },
          {
            stepNumber: 2,
            title: 'Equate Coefficients & Test Determinant',
            narration: String.raw`Since $\{1, x, x^2\}$ is linearly independent in $P_2$, all three polynomial coefficients must equal $0$. Compute $\det(A)$ of the $3\times 3$ coefficient matrix:`,
            algebra: String.raw`A = \begin{bmatrix} 1 & 5 & 1 \\ -1 & 3 & 3 \\ 0 & -2 & -1 \end{bmatrix}, \quad \det(A) = 1(-3+6) - (-1)(-5+2) = 3 - 3 = 0`,
            visualCue: 'det(A) = 0 -> nontrivial solution exists, so {p₁, p₂, p₃} are linearly dependent',
          },
          {
            stepNumber: 3,
            title: 'Part B: Use Space Size M₂₂ = 4D to Trap the 6 Matrices',
            narration: String.raw`Each $2\times 2$ matrix corresponds to a $4$-tuple $(a,b,c,d) \in \mathbb{R}^4$. Having **6** matrices inside a $4$-dimensional space ($r = 6 > 4$) forces linear dependence **instantly, with no row reduction needed.**`,
            algebra: String.raw`r = 6 > n = 4 \text{ entries per } 2\times 2 \text{ matrix} \implies \text{AUTOMATICALLY Linearly Dependent.}`,
            visualCue: 'Even explicitly, E₁₁+E₂₂+E₁₂+E₂₁ relations force dependence.',
            qa: {
              id: 'qa-post2-p4',
              studentName: 'Sofia',
              studentInitials: 'SF',
              avatarColor: 'amber',
              question: String.raw`Does the $r > n$ shortcut also work for $5$ polynomials in $P_3$?`,
              answer: String.raw`YES. A polynomial in $P_3$ has $3+1 = 4$ coefficients ($1, x, x^2, x^3$), so it maps identically to $\mathbb{R}^4$. Therefore **$5 > 4$ polynomials in $P_3$ are ALWAYS linearly dependent.**`,
            },
          },
        ],
        finalSummary: String.raw`In $P_2$, equating powers converts polynomials to $3\times 3$ columns where $\det = 0$ shows dependence ($\mathbf{p}_2 = 3\mathbf{p}_1 + 2\mathbf{p}_3$). Always check $r > \dim(V)$ first to skip algebra cleanly.`,
      },
      stage5Lab: {
        intro: 'Use the 3D Explorer to inspect linear independence, dependence, and zero determinant collapse.',
        challenges: [
          {
            id: 'post2-ch1',
            title: 'Toggle Dependent Loop',
            instruction: 'Compare det(A) before and after clicking "Collapse v₃ Into Plane".',
            revealInsight: 'When v₃ = 0.6v₁ + 0.7v₂, we have 0.6v₁ + 0.7v₂ - v₃ = 0 (nontrivial weights), causing det(A) to drop cleanly to 0.',
          },
          {
            id: 'post2-ch2',
            title: 'Pairwise Distinct vs. Group Dependent',
            instruction: 'Orbit the collapsed vectors: verify that v₃ is NOT parallel to v₁ and NOT parallel to v₂, yet all 3 are still dependent.',
            revealInsight: 'Testing pairs is never enough for r ≥ 3 vectors—all three vectors lie together in one shared 2D plane.',
          },
        ],
      },
      quickRecall: [
        {
          id: 'qr-post2-1',
          tag: '§4.3 · Computation',
          sourceRef: 'Anton §4.3',
          prompt: String.raw`For what value(s) of $k$ is the set $\{(1, 2, 1),\; (2, 5, 3),\; (3, 7, k)\}$ **linearly dependent**?`,
          options: [
            { label: 'A', text: String.raw`$k = 4$` },
            { label: 'B', text: String.raw`$k \neq 4$` },
            { label: 'C', text: String.raw`$k = 2$` },
            { label: 'D', text: String.raw`$k = 0$` },
            { label: 'E', text: String.raw`Dependent for ALL $k$` },
          ],
          correct: 'A',
          hint: String.raw`Notice $(1, 2, 1) + (2, 5, 3) = (3, 7, 4)$, or set $\det = 0$.`,
          solution: String.raw`When $k = 4$, the third vector is literally the sum of the first two: $(1,2,1)+(2,5,3)=(3,7,4)$. Checking $\det\begin{bmatrix}1&2&3\\2&5&7\\1&3&k\end{bmatrix} = (5k-21)-2(2k-7)+3(6-5) = k - 4 = 0 \implies k = 4$.`,
        },
        {
          id: 'qr-post2-2',
          tag: '§4.3 · Counting Shortcut',
          sourceRef: 'Anton Thm 4.3.3',
          prompt: String.raw`Which of the following sets is **GUARANTEED** to be linearly dependent WITHOUT doing any row reduction?`,
          options: [
            { label: 'A', text: String.raw`$3$ distinct nonzero vectors in $\mathbb{R}^4$` },
            { label: 'B', text: String.raw`$4$ vectors in $P_4$` },
            { label: 'C', text: String.raw`$5$ polynomials in $P_3$` },
            { label: 'D', text: String.raw`$3$ orthogonal nonzero vectors in $\mathbb{R}^3$` },
            { label: 'E', text: String.raw`$2$ non-parallel vectors in $\mathbb{R}^3$` },
          ],
          correct: 'C',
          hint: String.raw`How many coordinates ($1, x, x^2, x^3$) does a polynomial in $P_3$ have?`,
          solution: String.raw`Every polynomial in $P_3$ has $4$ coefficients ($1, x, x^2, x^3$), making $P_3$ $4$-dimensional (like $\mathbb{R}^4$). Having $r = 5 > 4$ vectors guarantees linear dependence by Theorem 4.3.3. Option B has $4 \le 5$ in $P_4$, and A has $3 \le 4$ in $\mathbb{R}^4$.`,
        },
        {
          id: 'qr-post2-3',
          tag: '§4.3 · Subspace & Zero Trap',
          sourceRef: 'Anton §4.3 TF',
          prompt: String.raw`If $\{\mathbf{u}, \mathbf{v}, \mathbf{w}\}$ is **linearly independent**, which statement is **ALWAYS TRUE**?`,
          options: [
            { label: 'A', text: String.raw`$\{\mathbf{u}+\mathbf{v},\; \mathbf{v}+\mathbf{w},\; \mathbf{u}-\mathbf{w}\}$ is also linearly independent` },
            { label: 'B', text: String.raw`$\{\mathbf{u}+\mathbf{v},\; \mathbf{v}+\mathbf{w},\; \mathbf{u}+\mathbf{w}\}$ is also linearly independent` },
            { label: 'C', text: String.raw`$\{\mathbf{u}, \mathbf{v}, \mathbf{0}\}$ is linearly independent` },
            { label: 'D', text: String.raw`$\{\mathbf{u}, 2\mathbf{u}+\mathbf{v}, \mathbf{v}\}$ is linearly independent` },
            { label: 'E', text: String.raw`If $k_1 f_1(0) + k_2 f_2(0) = 0$ with $k_1\neq 0$, then $\{f_1, f_2\}$ are linearly dependent functions` },
          ],
          correct: 'B',
          hint: String.raw`Test $c_1(\mathbf{u}+\mathbf{v}) + c_2(\mathbf{v}+\mathbf{w}) + c_3(\mathbf{u}+\mathbf{w}) = \mathbf{0}$ by collecting $\mathbf{u}, \mathbf{v}, \mathbf{w}$ coefficients. Watch why Option A fails: $(\mathbf{u}+\mathbf{v})-(\mathbf{v}+\mathbf{w})-(\mathbf{u}-\mathbf{w}) = \mathbf{0}$.`,
          solution: String.raw`Regroup $c_1(\mathbf{u}+\mathbf{v}) + c_2(\mathbf{v}+\mathbf{w}) + c_3(\mathbf{u}+\mathbf{w}) = (c_1+c_3)\mathbf{u} + (c_1+c_2)\mathbf{v} + (c_2+c_3)\mathbf{w} = \mathbf{0}$. Because $\{\mathbf{u},\mathbf{v},\mathbf{w}\}$ is linearly independent, all three brackets vanish: adding $c_1+c_3=0$, $c_1+c_2=0$, $c_2+c_3=0$ gives $2(c_1+c_2+c_3)=0 \implies c_1=c_2=c_3=0$. Notice Option A fails because $(\mathbf{u}+\mathbf{v})-(\mathbf{v}+\mathbf{w})-(\mathbf{u}-\mathbf{w}) = \mathbf{0}$.`,
        },
        {
          id: 'qr-post2-4',
          tag: '§4.3 · Pairwise Trap',
          sourceRef: 'Anton §4.3',
          prompt: String.raw`No vector in $S = \{(1, 0, 0),\; (0, 1, 0),\; (1, 1, 0)\}$ is a scalar multiple of another. Therefore $S$ is:`,
          options: [
            { label: 'A', text: String.raw`Linearly independent, because no pairwise scalar multiples exist` },
            { label: 'B', text: String.raw`Linearly dependent, because $(1, 0, 0) + (0, 1, 0) - (1, 1, 0) = \mathbf{0}$` },
            { label: 'C', text: String.raw`Linearly independent, because it contains no zero vector` },
            { label: 'D', text: String.raw`A basis for $\mathbb{R}^3$` },
            { label: 'E', text: String.raw`Spanning $\mathbb{R}^3$` },
          ],
          correct: 'B',
          hint: String.raw`Pairwise independence NEVER implies 3-vector independence—check if the third vector is the sum of the first two.`,
          solution: String.raw`Although no two vectors are multiples of one another, $1(1,0,0) + 1(0,1,0) - 1(1,1,0) = (0,0,0)$ is a nontrivial solution, so $S$ is **linearly dependent** (and only spans the $xy$-plane).`,
        },
      ],
    },

    // =========================================================================
    // LESSON: COORDINATES & BASIS (§4.4)
    // =========================================================================
    {
      id: 'lec-post-3',
      unitId: 'unit-post-1',
      numberLabel: '5.1',
      sectionRef: '§4.4',
      referencePdf: 'ch4-post-midterm.pdf (Anton §4.4, pp. 212–220)',
      title: 'Coordinates & Basis',
      bigIdea:
        'Build a minimal, non-redundant coordinate grid for any vector space so every vector, polynomial, or matrix gets one unique address.',
      flowType: 'rules-first',
      visualizerId: 'basis-coordinates',
      quickFormulas: [
        {
          label: 'Basis Definition',
          math: String.raw`S = \{\mathbf{v}_1, \dots, \mathbf{v}_n\} \text{ is a basis for } V \iff (1)\; S \text{ spans } V \quad\text{and}\quad (2)\; S \text{ is linearly independent}`,
          rule: 'Both conditions must hold. Basis of V = {0} is the empty set ∅.',
        },
        {
          label: 'Standard Bases of Common Vector Spaces',
          math: String.raw`\mathbb{R}^n:\; \{\mathbf{e}_1,\dots,\mathbf{e}_n\},\qquad P_n:\; \{1, x, \dots, x^n\} \;(n+1\text{ elts}),\qquad M_{mn}:\; \{E_{ij}\} \;(mn\text{ elts})`,
          rule: 'Watch Pₙ: its standard basis has n + 1 polynomials, not n.',
        },
        {
          label: 'Unique Representation & Coordinate Vector',
          math: String.raw`\mathbf{v} = c_1\mathbf{v}_1 + \dots + c_n\mathbf{v}_n \iff (\mathbf{v})_S = (c_1, \dots, c_n) \in \mathbb{R}^n`,
          rule: 'Ordering of S matters: swapping v₁ and v₂ swaps c₁ and c₂ inside (v)_S.',
        },
        {
          label: 'Matrix Form Reconstruction & Solving',
          math: String.raw`[\,\mathbf{v}_1 \;\cdots\; \mathbf{v}_n\,]\,[\mathbf{v}]_S = \mathbf{v} \qquad \text{(Basis for } \mathbb{R}^n \iff \det([\mathbf{v}_1 \;\cdots\; \mathbf{v}_n]) \neq 0\text{)}`,
          rule: 'Recovering v from (v)_S only requires multiplication A·[v]_S; finding (v)_S solves A·c = v.',
        },
      ],
      aiStarterPrompts: [
        String.raw`Why must a basis both span $V$ AND be linearly independent?`,
        String.raw`How do I convert $p(x) = 3 - 2x + 5x^2$ into its coordinate vector relative to a nonstandard basis of $P_2$?`,
        String.raw`Wait—does reordering vectors in a basis change the subspace, or change $(\mathbf{v})_S$?`,
      ],
      stage1Hook: {
        question:
          'How do skewed coordinate grids, polynomial coefficients, and matrix entries all share the exact same idea of coordinates?',
        narrative: String.raw`When we write $(3, 3)$ in $\mathbb{R}^2$, we silently assume $3$ steps along $(1, 0)$ and $3$ steps along $(0, 1)$. What if instead we build a tilted grid from $\mathbf{v}_1 = (2, 1)$ and $\mathbf{v}_2 = (-1, 1)$?

In the diagram on the right, $(3, 3) = 2(2, 1) + 1(-1, 1)$, so $(3, 3)$ has the unique tilted address $(2, 1)$ on the new grid. Because $\mathbf{v}_1$ and $\mathbf{v}_2$ cover the plane without any duplicate paths, they form a **basis** $S$.

Every vector $\mathbf{v}$ gets one unique coordinate vector $(\mathbf{v})_S$, and the same idea turns a polynomial $a_0 + a_1 x + a_2 x^2$ or the four entries of a $2\times 2$ matrix into a simple tuple in $\mathbb{R}^n$.`,
        visualCaption:
          'Tilted grid lines follow integer steps along basis vectors v₁ and v₂, giving x = (3, 3) the unique basis address (2, 1).',
        takeaway:
          'A basis S is a non-redundant spanning grid; once its order is fixed, every vector has one unique coordinate address (v)_S.',
      },
      stage2Theory: {
        sourcePdf: 'Anton 11th ed. §4.4 (pp. 212–220)',
        items: [
          {
            badge: '4.4 Def. 1 (pp. 214–215)',
            title: 'What Makes a Set a Basis',
            formalStatement: String.raw`A finite set $S = \{\mathbf{v}_1, \dots, \mathbf{v}_n\}$ in a vector space $V$ is a **basis** for $V$ if it satisfies both requirements:
1. $S$ **spans $V$** (enough vectors to reach every point in $V$).
2. $S$ is **linearly independent** (no redundant vectors causing duplicate paths).

For $n$ vectors in $\mathbb{R}^n$, stacking them as columns of $A = [\mathbf{v}_1 \;\cdots\; \mathbf{v}_n]$ gives a basis **if and only if** $\det(A) \neq 0$.`,
            math: String.raw`S \text{ is a basis for } V \iff S \text{ spans } V \;\text{ and }\; S \text{ is linearly independent}`,
            visualTranslation: String.raw`Failure cases: $\{(1, 0)\}$ is independent yet fails to span $\mathbb{R}^2$; $\{(1, 0), (0, 1), (1, 1)\}$ spans $\mathbb{R}^2$ yet fails independence with duplicate paths; and $\{\mathbf{0}\}$ is dependent, so the zero space $\{\mathbf{0}\}$ has basis $\emptyset$.`,
          },
          {
            badge: '4.4 Standard Bases (pp. 214–216)',
            title: 'Standard Bases for ℝⁿ, Pₙ, and Mₘₙ',
            formalStatement: String.raw`Each standard vector space has a natural default basis:`,
            bullets: [
              String.raw`**$\mathbb{R}^n$:** $\{\mathbf{e}_1, \dots, \mathbf{e}_n\}$ ($n$ unit coordinate vectors).`,
              String.raw`**$P_n$:** $\{1, x, x^2, \dots, x^n\}$ ($n + 1$ polynomials, counting the constant term $1 = x^0$).`,
              String.raw`**$M_{mn}$:** $\{E_{ij}\}$ with $1$ in entry $(i, j)$ and $0$ elsewhere ($mn$ matrices).`,
            ],
            visualTranslation: String.raw`Watch the constant term in $P_n$: $\{x, x^2\}$ has $2$ polynomials, yet it cannot generate $1$, so it is not a basis for $P_2$. Always include all $n + 1$ powers from $1$ up to $x^n$.`,
          },
          {
            badge: '4.4 Theorem 4.4.1 & Def. 2 (pp. 216–217)',
            title: 'Unique Ordered Coordinates (v)_S',
            formalStatement: String.raw`Once $S = \{\mathbf{v}_1, \dots, \mathbf{v}_n\}$ is fixed as an **ordered basis** of $V$, every vector $\mathbf{v} \in V$ can be written in **one and only one way** as $\mathbf{v} = c_1\mathbf{v}_1 + \dots + c_n\mathbf{v}_n$. Those unique weights form the **coordinate vector** $(\mathbf{v})_S = (c_1, c_2, \dots, c_n)$.`,
            math: String.raw`\mathbf{v} = c_1\mathbf{v}_1 + \dots + c_n\mathbf{v}_n \iff (\mathbf{v})_S = (c_1, \dots, c_n)`,
            visualTranslation: String.raw`Order matters: relative to $S = \{(2, 1), (-1, 1)\}$, $(3, 3)$ has coordinates $(2, 1)$, whereas swapping to $S' = \{(-1, 1), (2, 1)\}$ flips its coordinates to $(1, 2)$. Multiply $A[\mathbf{v}]_S$ to go forward from coordinates to $\mathbf{v}$, and solve $A\mathbf{c} = \mathbf{v}$ to go backward.`,
          },
        ],
        examRadar: [
          {
            trapTitle: 'Pitfall #1: Standard Basis of P_n Has n + 1 Vectors, NOT n',
            detail: String.raw`Because constants $1 = x^0$ count as term #1, $P_2 = \{a_0 + a_1x + a_2x^2\}$ requires $3$ basis polynomials $\{1, x, x^2\} \leftrightarrow \mathbb{R}^3$, and $P_n$ maps to $\mathbb{R}^{n+1}$.`,
          },
          {
            trapTitle: 'Pitfall #2: Basis Order Changes Coordinates (v)_S',
            detail: String.raw`Even though $\{\mathbf{v}_1, \mathbf{v}_2\}$ and $\{\mathbf{v}_2, \mathbf{v}_1\}$ are equal sets, swapping the order swaps the coordinates: if $(\mathbf{v})_{S_1} = (1, -1, 2)$, then relative to $S_2 = \{\mathbf{v}_2, \mathbf{v}_1, \mathbf{v}_3\}$, $(\mathbf{v})_{S_2} = (-1, 1, 2)$.`,
          },
          {
            trapTitle: 'Pitfall #3: Solving Backward Instead of Multiplying Forward',
            detail: String.raw`**Find $(\mathbf{v})_S$ given $\mathbf{v}$:** solve the system $c_1\mathbf{v}_1 + \dots + c_n\mathbf{v}_n = \mathbf{v}$ ($[A \mid \mathbf{v}] \to [I \mid [\mathbf{v}]_S]$). **Find $\mathbf{v}$ given $(\mathbf{v})_S$:** DO NOT row-reduce. Simply multiply $c_1\mathbf{v}_1 + \dots + c_n\mathbf{v}_n$ directly.`,
          },
          {
            trapTitle: 'Pitfall #4: Zero Space Has Basis ∅, NOT {0}',
            detail: String.raw`A True/False classic: "$\{\mathbf{0}\}$ is a basis for the zero vector space." **FALSE.** Any set containing $\mathbf{0}$ is linearly dependent; the basis of $\{\mathbf{0}\}$ is the empty set $\emptyset$.`,
          },
        ],
      },
      stage3Walkthrough1: {
        title: 'Verifying a Basis of ℝ³, Finding (v)_S & Reconstructing v',
        sourceRef: 'Anton 11th ed. §4.4 Examples 3 & 9 (pp. 215, 218–219)',
        difficulty: 'Foundational',
        problemStatement: String.raw`Let $S = \{\mathbf{v}_1 = (1, 2, 1),\; \mathbf{v}_2 = (2, 9, 0),\; \mathbf{v}_3 = (3, 3, 4)\}$.
**(a)** Show that $S$ is a basis for $\mathbb{R}^3$.
**(b)** Find the coordinate vector $(\mathbf{v})_S$ for $\mathbf{v} = (5, -1, 9)$.
**(c)** Recover $\mathbf{w}$ if its coordinate vector relative to $S$ is $(\mathbf{w})_S = (-1, 3, 2)$.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Part (a): Determinant Test on Column Matrix A',
            narration: String.raw`Put $\mathbf{v}_1, \mathbf{v}_2, \mathbf{v}_3$ as columns of $A$. Expand along Row 3 (which has a handy zero):`,
            algebra: String.raw`A = \begin{bmatrix}1&2&3\\2&9&3\\1&0&4\end{bmatrix}, \quad \det(A) = 1(6 - 27) - 0 + 4(9 - 4) = -21 + 20 = -1 \neq 0`,
            visualCue: 'det(A) = -1 ≠ 0 proves S simultaneously spans ℝ³ AND is linearly independent -> Basis',
          },
          {
            stepNumber: 2,
            title: 'Part (b): Solve c₁v₁ + c₂v₂ + c₃v₃ = (5, -1, 9)',
            narration: String.raw`Reduce $[A \mid \mathbf{v}]$ with $R_2 - 2R_1$ and $R_3 - R_1$ (or match $c_1 + 4c_3 = 9$ cleanly):`,
            algebra: String.raw`\begin{bmatrix}1&2&3&5\\2&9&3&-1\\1&0&4&9\end{bmatrix} \sim \begin{bmatrix}1&2&3&5\\0&5&-3&-11\\0&-2&1&4\end{bmatrix} \implies c_1 = 1,\;\; c_2 = -1,\;\; c_3 = 2`,
            visualCue: 'Check: 1(1,2,1) - 1(2,9,0) + 2(3,3,4) = (5, -1, 9)',
          },
          {
            stepNumber: 3,
            title: 'Write Ordered Coordinate Vector (v)_S',
            narration: String.raw`Record the weights in the exact order $\{\mathbf{v}_1, \mathbf{v}_2, \mathbf{v}_3\}$:`,
            algebra: String.raw`(\mathbf{v})_S = (1,\; -1,\; 2), \qquad [\mathbf{v}]_S = \begin{bmatrix} 1 \\ -1 \\ 2 \end{bmatrix}`,
            visualCue: 'Wait: why didn’t we swap v₁ and v₂? Swapping them would reorder the answer to (-1, 1, 2)',
            qa: {
              id: 'qa-post3-s3',
              studentName: 'Elena',
              studentInitials: 'EL',
              avatarColor: 'cyan',
              question: String.raw`For Part (c), students sometimes augment $[A \mid \mathbf{w}_S]$ and row-reduce again. Why is that backwards?`,
              answer: String.raw`Because $(\mathbf{w})_S = (-1, 3, 2)$ ALREADY gives you the weights $c_1 = -1, c_2 = 3, c_3 = 2$. You just plug them straight into $\mathbf{w} = c_1\mathbf{v}_1 + c_2\mathbf{v}_2 + c_3\mathbf{v}_3$ using matrix multiplication $A[\mathbf{w}]_S$, with zero row reduction needed.`,
            },
          },
          {
            stepNumber: 4,
            title: 'Part (c): Reconstruct w = -1v₁ + 3v₂ + 2v₃',
            narration: String.raw`Multiply $A[\mathbf{w}]_S$ directly to reconstruct the standard vector $\mathbf{w}$:`,
            algebra: String.raw`\mathbf{w} = -1(1, 2, 1) + 3(2, 9, 0) + 2(3, 3, 4) = (-1 + 6 + 6,\; -2 + 27 + 6,\; -1 + 0 + 8) = (11, 31, 7)`,
            visualCue: 'Always distinguish "find (v)_S" (solve system) from "find v" (direct combination)',
          },
        ],
        finalSummary: String.raw`$\det(A) = -1 \neq 0$ confirms $S$ is a basis; solving gives $(\mathbf{v})_S = (1, -1, 2)$, and reconstructing $(-1, 3, 2)$ yields $\mathbf{w} = (11, 31, 7)$.`,
      },
      stage4Walkthrough2: {
        title: 'Nonstandard Polynomial Basis in P₂ & Order Swaps',
        sourceRef: 'Anton 11th ed. §4.4 Examples 8 & Exercise Style (pp. 217–219)',
        difficulty: 'Advanced',
        problemStatement: String.raw`Let $S = \{1 + x,\; 1 - x,\; x^2\}$ be an ordered basis of $P_2$. Find the coordinate vector $(p)_S$ of $p(x) = 3 + x - 2x^2$, and explain what happens if $S$ is reordered to $S' = \{1 - x,\; 1 + x,\; x^2\}$.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Express p(x) as a Linear Combination of Basis Vectors in S',
            narration: String.raw`Set $c_1(1 + x) + c_2(1 - x) + c_3(x^2) = 3 + x - 2x^2$ and group like powers of $1, x, x^2$:`,
            algebra: String.raw`(c_1 + c_2) + (c_1 - c_2)x + c_3 x^2 = 3 + 1x - 2x^2`,
            visualCue: 'Coefficients of {1, x, x²} map directly to linear equations',
          },
          {
            stepNumber: 2,
            title: 'Solve for c₁, c₂, c₃',
            narration: String.raw`Matching coefficients gives $c_1 + c_2 = 3$, $c_1 - c_2 = 1$, and $c_3 = -2$. Adding the first two equations gives $2c_1 = 4 \implies c_1 = 2$, $c_2 = 1$:`,
            algebra: String.raw`(p)_S = (2,\; 1,\; -2)`,
            visualCue: 'Verify: 2(1 + x) + 1(1 - x) - 2x² = 3 + x - 2x²',
          },
          {
            stepNumber: 3,
            title: 'Reorder Basis Vectors: Order-Sensitive Trap',
            narration: String.raw`Reordering to $S' = \{1 - x,\; 1 + x,\; x^2\}$ puts weight $1$ in slot 1 and weight $2$ in slot 2:`,
            algebra: String.raw`p(x) = 1(1 - x) + 2(1 + x) - 2x^2 \implies (p)_{S'} = (1,\; 2,\; -2) \neq (p)_S`,
            visualCue: 'Swapping basis elements flips the corresponding entries inside the coordinate vector',
            qa: {
              id: 'qa-post3-m3',
              studentName: 'Jordan',
              studentInitials: 'JD',
              avatarColor: 'amber',
              question: String.raw`In $M_{22}$, relative to $\{E_{11}, E_{12}, E_{21}, E_{22}\}$, does a matrix with top row $(a, b)$ and bottom row $(c, d)$ go to $(a,b,c,d)$ or $(a,c,b,d)$?`,
              answer: String.raw`Always follow the **exact order listed** in $S$. When $S$ lists row-by-row $\{E_{11}, E_{12}, E_{21}, E_{22}\}$, $(B)_S = (a,b,c,d)$; always read the basis order carefully.`,
            },
          },
        ],
        finalSummary: String.raw`With $S = \{1+x, 1-x, x^2\}$, $(3+x-2x^2)_S = (2, 1, -2) \in \mathbb{R}^3$; swapping the first two basis elements swaps coordinates to $(1, 2, -2)$.`,
      },
      stage5Lab: {
        intro: 'Drag x, v₁, and v₂ on the skewed-grid canvas above to build intuition for basis coordinates.',
        challenges: [
          {
            id: 'post3-ch1',
            title: 'Verify Why Order Matters',
            instruction: 'Pick "Skewed Basis {(2,1), (-1,1)}", note (x)_B, then click "Swap Order (v₁ ↔ v₂)".',
            revealInsight: 'Vector x itself never moved in ℝ², yet its coordinate tuple (c₁, c₂) immediately flipped to (c₂, c₁). Bases are always ordered.',
          },
          {
            id: 'post3-ch2',
            title: 'Kill Uniqueness & Spanning Together',
            instruction: 'Select "Trap: Collinear (Not a Basis)". Notice what happens to det([v₁ v₂]) and (x)_B.',
            revealInsight: 'When v₁ and v₂ lie on the same line, the skewed grid collapses flat (det = 0)—vectors off that line have NO coordinates, while vectors on it have infinitely many',
          },
        ],
      },
      quickRecall: [
        {
          id: 'qr-post3-1',
          tag: '§4.4 · Forward Reconstruction',
          sourceRef: 'Anton §4.4 Ex. 9(b)',
          prompt: String.raw`Relative to the ordered basis $S = \{(1, 2),\; (3, -1)\}$ of $\mathbb{R}^2$, a vector $\mathbf{w}$ has coordinate vector $(\mathbf{w})_S = (4, -2)$. Find $\mathbf{w}$.`,
          options: [
            { label: 'A', text: String.raw`$(-2, 10)$` },
            { label: 'B', text: String.raw`$(4, -2)$` },
            { label: 'C', text: String.raw`$(-2, 6)$` },
            { label: 'D', text: String.raw`$(10, -2)$` },
            { label: 'E', text: String.raw`$(-2, -10)$` },
          ],
          correct: 'A',
          hint: String.raw`Direct multiplication: $\mathbf{w} = 4(1, 2) + (-2)(3, -1)$. Do NOT solve a linear system.`,
          solution: String.raw`$\mathbf{w} = 4(1, 2) - 2(3, -1) = (4 - 6,\; 8 + 2) = (-2, 10)$.`,
        },
        {
          id: 'qr-post3-2',
          tag: '§4.4 · P₃ Coordinates',
          sourceRef: 'Anton §4.4 Ex. 8',
          prompt: String.raw`Find the coordinate vector $(p)_S$ of $p(x) = 4 - 3x^2 + x^3$ relative to the standard ordered basis $S = \{1,\; x,\; x^2,\; x^3\}$ of $P_3$.`,
          options: [
            { label: 'A', text: String.raw`$(4, -3, 1)$` },
            { label: 'B', text: String.raw`$(1, -3, 0, 4)$` },
            { label: 'C', text: String.raw`$(4, 0, -3, 1)$` },
            { label: 'D', text: String.raw`$(0, -3, 1)$` },
            { label: 'E', text: String.raw`$(4, -3, 0, 1)$` },
          ],
          correct: 'C',
          hint: String.raw`Watch the missing $x^1$ term. Write $p(x) = 4(1) + 0(x) + (-3)x^2 + 1(x^3)$.`,
          solution: String.raw`Since $P_3$ has $4$ basis elements $\{1, x, x^2, x^3\}$, $p(x) = 4(1) + 0(x) - 3(x^2) + 1(x^3)$ maps to $(4, 0, -3, 1) \in \mathbb{R}^4$.`,
        },
        {
          id: 'qr-post3-3',
          tag: '§4.4 · Basis Criterion',
          sourceRef: 'Anton §4.4',
          prompt: String.raw`For which value(s) of $k$ is $S = \{(1, 0, 2),\; (0, 1, k),\; (2, 1, 0)\}$ a **basis** for $\mathbb{R}^3$?`,
          options: [
            { label: 'A', text: String.raw`All $k \neq -4$` },
            { label: 'B', text: String.raw`Only $k = -4$` },
            { label: 'C', text: String.raw`All $k \neq 4$` },
            { label: 'D', text: String.raw`All $k \neq 0$` },
            { label: 'E', text: String.raw`No value of $k$` },
          ],
          correct: 'A',
          hint: String.raw`Compute the determinant of the $3\times 3$ matrix with these columns and require $\det \neq 0$.`,
          solution: String.raw`$\det\begin{bmatrix}1&0&2\\0&1&1\\2&k&0\end{bmatrix} = 1(0 - k) + 2(0 - 2) = -k - 4$. Setting $-k - 4 \neq 0$ gives $k \neq -4$.`,
        },
        {
          id: 'qr-post3-4',
          tag: '§4.4 · Conceptual Traps',
          sourceRef: 'Anton §4.4',
          prompt: String.raw`Which statement about bases is **TRUE**?`,
          options: [
            { label: 'A', text: String.raw`A finite-dimensional vector space $V \neq \{\mathbf{0}\}$ has a unique basis` },
            { label: 'B', text: String.raw`The set $\{\mathbf{0}\}$ is the standard basis for the zero space $V = \{\mathbf{0}\}$` },
            { label: 'C', text: String.raw`Swapping the order of two vectors in a basis $S$ leaves the coordinate vector $(\mathbf{v})_S$ unchanged` },
            { label: 'D', text: String.raw`Once an ordered basis $S$ is chosen, every $\mathbf{v} \in V$ has a unique coordinate vector $(\mathbf{v})_S$` },
            { label: 'E', text: String.raw`If $S$ spans $V$, then $S$ must be a basis for $V$` },
          ],
          correct: 'D',
          hint: String.raw`Recall Theorem 4.4.1 (uniqueness of coordinates relative to a fixed ordered basis).`,
          solution: String.raw`By Theorem 4.4.1, for a fixed ordered basis $S$, $(\mathbf{v})_S$ is unique. Options A, B, C, and E are classic traps: bases are non-unique, the zero space's basis is $\emptyset$, order flips coordinates, and a spanning set can still contain dependent vectors.`,
        },
      ],
    },

    // =========================================================================
    // LESSON: GRAM-SCHMIDT PROCESS (§6.3)
    // =========================================================================
    {
      id: 'lec-post-4',
      unitId: 'unit-post-1',
      numberLabel: '5.4',
      sectionRef: '§6.3',
      referencePdf: 'ch6.3-gram-schmidt.pdf (Anton §6.3, pp. 364–377)',
      title: 'Orthogonality & Gram–Schmidt',
      bigIdea:
        'Turn any tilted basis into perpendicular axes by subtracting parallel shadows, so finding coordinates needs only quick dot products.',
      flowType: 'rules-first',
      visualizerId: 'gram-schmidt',
      quickFormulas: [
        {
          label: 'Fast Coordinates Relative to Orthogonal / Orthonormal Basis',
          math: String.raw`\text{Orthogonal: } c_i = \frac{\langle \mathbf{u}, \mathbf{v}_i \rangle}{\|\mathbf{v}_i\|^2} \qquad\Big|\qquad \text{Orthonormal: } c_i = \langle \mathbf{u}, \mathbf{q}_i \rangle`,
          rule: 'NO row reduction. Each coordinate is independent of all the others.',
        },
        {
          label: 'Projection Onto a Subspace W',
          math: String.raw`\operatorname{proj}_W \mathbf{u} = \sum_{i=1}^r \frac{\langle \mathbf{u}, \mathbf{v}_i \rangle}{\|\mathbf{v}_i\|^2}\mathbf{v}_i \quad \text{and} \quad \operatorname{proj}_{W^\perp}\mathbf{u} = \mathbf{u} - \operatorname{proj}_W\mathbf{u}`,
          rule: 'Requires an orthogonal (or orthonormal) basis {v₁,…,vᵣ} of W; never apply this formula to a non-orthogonal basis.',
        },
        {
          label: 'Gram–Schmidt Orthogonalization Algorithm',
          math: String.raw`\mathbf{v}_1 = \mathbf{u}_1,\quad \mathbf{v}_2 = \mathbf{u}_2 - \frac{\langle \mathbf{u}_2, \mathbf{v}_1 \rangle}{\|\mathbf{v}_1\|^2}\mathbf{v}_1,\quad \mathbf{v}_3 = \mathbf{u}_3 - \frac{\langle \mathbf{u}_3, \mathbf{v}_1 \rangle}{\|\mathbf{v}_1\|^2}\mathbf{v}_1 - \frac{\langle \mathbf{u}_3, \mathbf{v}_2 \rangle}{\|\mathbf{v}_2\|^2}\mathbf{v}_2`,
          rule: 'Always subtract projections onto the previously orthogonalized v₁, v₂,… and never onto the original u₁, u₂.',
        },
        {
          label: 'Normalization to Orthonormal Basis',
          math: String.raw`\mathbf{q}_i = \frac{1}{\|\mathbf{v}_i\|}\mathbf{v}_i \qquad (\langle \mathbf{q}_i, \mathbf{q}_j \rangle = 0 \text{ for } i \neq j,\;\; \|\mathbf{q}_i\| = 1)`,
          rule: 'Tip: you may scale any intermediate vᵢ by a positive integer to clear fractions before continuing, then normalize at the end.',
        },
      ],
      aiStarterPrompts: [
        String.raw`Why do we divide by $\|\mathbf{v}_1\|^2$ (with the square) inside Gram–Schmidt?`,
        String.raw`Why MUST Step 3 project $\mathbf{u}_3$ onto $\mathbf{v}_2$ rather than original $\mathbf{u}_2$?`,
        String.raw`When am I allowed to rescale an orthogonal vector $\mathbf{v}_2$ to clear ugly fractions?`,
      ],
      stage1Hook: {
        question:
          'How can you turn any tilted pair of vectors into clean 90° coordinate axes without changing the plane they span?',
        narrative: String.raw`Working with skewed axes forces you to solve a linear system every time you want coordinates. Perpendicular axes make each coordinate a single dot product.

Start with two tilted vectors $\mathbf{u}_1 = (3, 1)$ and $\mathbf{u}_2 = (2, 3)$ in $\mathbb{R}^2$. Keep $\mathbf{v}_1 = \mathbf{u}_1$ as your first axis, then drop a shadow from $\mathbf{u}_2$ onto $\mathbf{v}_1$ and subtract that parallel piece: $\mathbf{v}_2 = \mathbf{u}_2 - \operatorname{proj}_{\mathbf{v}_1}\mathbf{u}_2$.

As shown on the right, the leftover vector $\mathbf{v}_2$ meets $\mathbf{v}_1$ at an exact $90^\circ$ angle ($\mathbf{v}_1 \cdot \mathbf{v}_2 = 0$). Repeating this shadow subtraction across higher dimensions is the **Gram–Schmidt Process**.`,
        visualCaption:
          'Subtracting the parallel shadow proj_v₁(u₂) from u₂ leaves a vector v₂ at an exact 90° angle to v₁.',
        takeaway:
          'Gram–Schmidt subtracts the parallel shadow of each new vector onto all previously built perpendicular axes, leaving only the 90° piece.',
      },
      stage2Theory: {
        sourcePdf: 'Anton §6.3 (pp. 364–377; Core Orthogonal Bases & Gram–Schmidt)',
        items: [
          {
            badge: '6.3 Def. 1, Theorem 6.3.1 & Theorem 6.3.2 (pp. 364–367)',
            title: 'Orthogonal & Orthonormal Bases: Instant Dot-Product Coordinates',
            formalStatement: String.raw`A set $\{\mathbf{v}_1,\dots,\mathbf{v}_r\}$ is **orthogonal** if $\langle \mathbf{v}_i, \mathbf{v}_j \rangle = 0$ for all $i \neq j$, and **orthonormal** if also $\|\mathbf{v}_i\| = 1$ for every $i$. Every orthogonal set of **nonzero** vectors is automatically linearly independent, and its basis coordinates require zero row reduction:`,
            math: String.raw`(\mathbf{u})_S = \left(\frac{\langle \mathbf{u}, \mathbf{v}_1 \rangle}{\|\mathbf{v}_1\|^2}, \dots, \frac{\langle \mathbf{u}, \mathbf{v}_n \rangle}{\|\mathbf{v}_n\|^2}\right) \qquad\Big|\qquad \text{Orthonormal: } c_i = \langle \mathbf{u}, \mathbf{q}_i \rangle`,
            visualTranslation: String.raw`Because perpendicular axes have zero cross-talk, taking a dot product isolates one coordinate at a time. Failure case: $\{(0, 0), (0, 1)\}$ satisfies $(0, 0)\cdot(0, 1) = 0$, yet it is linearly dependent because it contains $\mathbf{0}$, so it can never be an orthogonal basis.`,
          },
          {
            badge: '6.3 Theorems 6.3.3 & 6.3.4 (pp. 368–370)',
            title: 'Projecting Onto a Subspace W',
            formalStatement: String.raw`Given an **orthogonal basis** $\{\mathbf{v}_1,\dots,\mathbf{v}_r\}$ of a subspace $W \subseteq V$, every vector $\mathbf{u} \in V$ splits uniquely into a piece inside $W$ and a perpendicular remainder in $W^\perp$:`,
            math: String.raw`\operatorname{proj}_W \mathbf{u} = \sum_{i=1}^r \frac{\langle \mathbf{u}, \mathbf{v}_i\rangle}{\|\mathbf{v}_i\|^2}\mathbf{v}_i, \qquad \operatorname{proj}_{W^\perp}\mathbf{u} = \mathbf{u} - \operatorname{proj}_W\mathbf{u}`,
            visualTranslation: String.raw`Failure case: applying this sum to a non-orthogonal basis like $\{(1, 0), (1, 1)\}$ double-counts the shared horizontal direction and misses the true closest point in $W$. Always orthogonalize the basis of $W$ first.`,
          },
          {
            badge: '6.3 Gram–Schmidt Algorithm (pp. 370–372)',
            title: 'The Step-by-Step Gram–Schmidt Algorithm',
            formalStatement: String.raw`To convert any basis $\{\mathbf{u}_1, \dots, \mathbf{u}_r\}$ into an orthogonal basis $\{\mathbf{v}_1, \dots, \mathbf{v}_r\}$, subtract each new vector's shadow along all previously built orthogonal vectors:`,
            math: String.raw`\mathbf{v}_1 = \mathbf{u}_1, \qquad \mathbf{v}_k = \mathbf{u}_k - \sum_{i=1}^{k-1} \frac{\langle \mathbf{u}_k, \mathbf{v}_i\rangle}{\|\mathbf{v}_i\|^2}\mathbf{v}_i \quad (k = 2,\dots,r)`,
            bullets: [
              String.raw`**Optional normalization:** Divide each $\mathbf{v}_i$ by $\|\mathbf{v}_i\|$ at the end to get unit vectors $\mathbf{q}_i = \mathbf{v}_i / \|\mathbf{v}_i\|$.`,
              String.raw`**Scaling trick:** You may multiply any intermediate $\mathbf{v}_i$ by a nonzero scalar to clear fractions before the next step.`,
            ],
            visualTranslation: String.raw`Failure cases: projecting $\mathbf{u}_3$ onto original $\mathbf{u}_2$ instead of $\mathbf{v}_2$ ruins orthogonality because $\mathbf{u}_1$ and $\mathbf{u}_2$ are not perpendicular; and starting with dependent vectors like $\mathbf{u}_2 = 2\mathbf{u}_1$ collapses $\mathbf{v}_2 = \mathbf{0}$, making normalization impossible.`,
          },
        ],
        examRadar: [
          {
            trapTitle: 'Pitfall #1: Projecting Onto Original uᵢ Instead of Orthogonal vᵢ',
            detail: String.raw`In Step 3, students frequently subtract $\frac{\mathbf{u}_3\cdot\mathbf{u}_2}{\|\mathbf{u}_2\|^2}\mathbf{u}_2$ instead of using **$\mathbf{v}_2$**. Since $\mathbf{u}_1$ and $\mathbf{u}_2$ aren't orthogonal, using $\mathbf{u}_2$ ruins orthogonality. Always use the newly computed **$\mathbf{v}_1, \mathbf{v}_2, \dots$**.`,
          },
          {
            trapTitle: 'Pitfall #2: Forgetting to Square ‖vᵢ‖ in the Denominator',
            detail: String.raw`The projection scalar is $\frac{\mathbf{u}\cdot\mathbf{v}_i}{\mathbf{v}_i\cdot\mathbf{v}_i} = \frac{\mathbf{u}\cdot\mathbf{v}_i}{\|\mathbf{v}_i\|^2}$ (NO square root). Using $\|\mathbf{v}_i\|$ instead of $\|\mathbf{v}_i\|^2$ only works if $\mathbf{v}_i$ is already a unit vector.`,
          },
          {
            trapTitle: 'Pitfall #3: Using Theorem 6.3.4 on a Non-Orthogonal Basis of W',
            detail: String.raw`You CANNOT compute $\operatorname{proj}_W \mathbf{u}$ as $\sum \frac{\mathbf{u}\cdot\mathbf{u}_i}{\|\mathbf{u}_i\|^2}\mathbf{u}_i$ unless $\{\mathbf{u}_i\}$ is already orthogonal. First run Gram–Schmidt on the basis of $W$, *then* project.`,
          },
          {
            trapTitle: 'Pitfall #4: Zero Vector Trap in Orthogonal Sets (Ex. Set 6.3 #1d)',
            detail: String.raw`Wait: is $\{(0, 0), (0, 1)\}$ an orthogonal set? Technically $\mathbf{0}\cdot\mathbf{v}=0$, **BUT** by Theorem 6.3.1, an orthogonal set is guaranteed linearly independent ONLY when all vectors are **nonzero**. So $\{\mathbf{0}, (0,1)\}$ can NEVER be an orthogonal basis.`,
          },
        ],
      },
      stage3Walkthrough1: {
        title: 'Full 3D Gram–Schmidt & Normalization on a Standard Upper-Triangular Basis',
        sourceRef: 'Anton §6.3 Example 8 (p. 372)',
        difficulty: 'Foundational',
        problemStatement: String.raw`Consider the basis $\{\mathbf{u}_1 = (1, 1, 1),\; \mathbf{u}_2 = (0, 1, 1),\; \mathbf{u}_3 = (0, 0, 1)\}$ of $\mathbb{R}^3$ (Euclidean dot product). Transform it into an orthogonal basis $\{\mathbf{v}_1, \mathbf{v}_2, \mathbf{v}_3\}$ and normalize to an orthonormal basis $\{\mathbf{q}_1, \mathbf{q}_2, \mathbf{q}_3\}$.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Step 1: Anchor First Axis v₁ = u₁',
            narration: String.raw`Keep the first vector untouched and compute its squared length $\|\mathbf{v}_1\|^2 = \mathbf{v}_1\cdot\mathbf{v}_1$:`,
            algebra: String.raw`\mathbf{v}_1 = (1, 1, 1), \qquad \|\mathbf{v}_1\|^2 = 1^2 + 1^2 + 1^2 = 3`,
            visualCue: 'v₁ locks our first axis (length √3).',
          },
          {
            stepNumber: 2,
            title: 'Step 2: Subtract Projection Onto v₁ to Find v₂',
            narration: String.raw`Compute $\mathbf{u}_2 \cdot \mathbf{v}_1 = 0(1) + 1(1) + 1(1) = 2$ and subtract $\frac{2}{3}\mathbf{v}_1$ from $\mathbf{u}_2$:`,
            algebra: String.raw`\mathbf{v}_2 = (0, 1, 1) - \frac{2}{3}(1, 1, 1) = \left(-\frac{2}{3},\; \frac{1}{3},\; \frac{1}{3}\right), \qquad \|\mathbf{v}_2\|^2 = \frac{4 + 1 + 1}{9} = \frac{2}{3}`,
            visualCue: 'Check: v₁·v₂ = (-2 + 1 + 1)/3 = 0 -> exact 90° angle',
          },
          {
            stepNumber: 3,
            title: 'Step 3: Subtract Shadows Along BOTH v₁ and v₂ for v₃',
            narration: String.raw`Compute $\mathbf{u}_3\cdot\mathbf{v}_1 = 1$ and $\mathbf{u}_3\cdot\mathbf{v}_2 = \frac{1}{3}$. Divide by $\|\mathbf{v}_1\|^2 = 3$ and $\|\mathbf{v}_2\|^2 = \frac{2}{3}$:`,
            algebra: String.raw`\mathbf{v}_3 = (0, 0, 1) - \frac{1}{3}(1, 1, 1) - \frac{1/3}{2/3}\left(-\frac{2}{3}, \frac{1}{3}, \frac{1}{3}\right) = \left(0,\; -\frac{1}{2},\; \frac{1}{2}\right)`,
            visualCue: 'Check BOTH dot products: v₁·v₃ = 0 AND v₂·v₃ = -1/6 + 1/6 = 0',
            qa: {
              id: 'qa-post4-s3',
              studentName: 'Liam',
              studentInitials: 'LM',
              avatarColor: 'cyan',
              question: String.raw`In Step 2 could I scale $\mathbf{v}_2 = (-\frac{2}{3}, \frac{1}{3}, \frac{1}{3})$ by $3$ to use $\tilde{\mathbf{v}}_2 = (-2, 1, 1)$ in Step 3 so there are no nested fractions?`,
              answer: String.raw`YES. Scaling any orthogonal vector $\mathbf{v}_2$ by a nonzero scalar doesn't change the direction line it spans. Plugging $\tilde{\mathbf{v}}_2 = (-2, 1, 1)$ ($\|\tilde{\mathbf{v}}_2\|^2 = 6$) gives $\frac{1}{6}(-2,1,1) = (-\frac{1}{3},\frac{1}{6},\frac{1}{6})$: identical subtraction, zero fraction arithmetic mistakes.`,
            },
          },
          {
            stepNumber: 4,
            title: 'Step 4: Normalize Each Axis to Length 1',
            narration: String.raw`Divide $\mathbf{v}_1, \mathbf{v}_2, \mathbf{v}_3$ by $\|\mathbf{v}_1\| = \sqrt{3}$, $\|\mathbf{v}_2\| = \sqrt{2/3} = \frac{\sqrt{6}}{3}$, and $\|\mathbf{v}_3\| = \frac{1}{\sqrt{2}}$:`,
            algebra: String.raw`\mathbf{q}_1 = \frac{1}{\sqrt{3}}(1,1,1),\qquad \mathbf{q}_2 = \frac{1}{\sqrt{6}}(-2,1,1),\qquad \mathbf{q}_3 = \frac{1}{\sqrt{2}}(0,-1,1)`,
            visualCue: 'Orthonormal basis. All dot products = 0 and all lengths = 1.',
          },
        ],
        finalSummary: String.raw`Gram–Schmidt converts $\{(1,1,1), (0,1,1), (0,0,1)\}$ into $\{\frac{1}{\sqrt{3}}(1,1,1),\; \frac{1}{\sqrt{6}}(-2,1,1),\; \frac{1}{\sqrt{2}}(0,-1,1)\}$, and scaling $\mathbf{v}_2$ to integer $(-2,1,1)$ halfway is 100% legal and safer.`,
      },
      stage4Walkthrough2: {
        title: 'Orthonormal Subspace Projection proj_W(u) & Coordinate Speed Trick',
        sourceRef: 'Anton §6.3 Examples 5 & 7 (pp. 367, 369)',
        difficulty: 'Advanced',
        problemStatement: String.raw`Let $W = \operatorname{span}\{\mathbf{q}_1, \mathbf{q}_2\} \subset \mathbb{R}^3$ where $\mathbf{q}_1 = (0, 1, 0)$ and $\mathbf{q}_2 = \left(-\frac{4}{5}, 0, \frac{3}{5}\right)$, and let $\mathbf{u} = (1, 1, 1)$.
**(a)** Verify $\{\mathbf{q}_1, \mathbf{q}_2\}$ is orthonormal, then find $\operatorname{proj}_W \mathbf{u}$ and $\operatorname{proj}_{W^\perp}\mathbf{u}$.
**(b)** Also express $\mathbf{u}$ in the completed orthonormal basis $S = \{\mathbf{q}_1, \mathbf{q}_2, \mathbf{q}_3\}$ with $\mathbf{q}_3 = \left(\frac{3}{5}, 0, \frac{4}{5}\right)$.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Verify Orthonormality Before Projecting',
            narration: String.raw`Check $\mathbf{q}_1\cdot\mathbf{q}_2 = 0$, $\|\mathbf{q}_1\|^2 = 1$, and $\|\mathbf{q}_2\|^2 = \frac{16}{25} + \frac{9}{25} = 1$. Now the orthonormal projection formula applies with unit denominators.`,
            algebra: String.raw`\mathbf{q}_1\cdot\mathbf{q}_2 = 0,\qquad \|\mathbf{q}_1\| = \|\mathbf{q}_2\| = 1`,
            visualCue: 'Orthonormal check passes -> fast dot products unlocked',
          },
          {
            stepNumber: 2,
            title: 'Compute proj_W(u) Without Any Row Reduction',
            narration: String.raw`Compute $\mathbf{u}\cdot\mathbf{q}_1 = 1$ and $\mathbf{u}\cdot\mathbf{q}_2 = -\frac{4}{5} + 0 + \frac{3}{5} = -\frac{1}{5}$:`,
            algebra: String.raw`\operatorname{proj}_W \mathbf{u} = (1)\mathbf{q}_1 + \left(-\frac{1}{5}\right)\mathbf{q}_2 = (0, 1, 0) - \frac{1}{5}\left(-\frac{4}{5}, 0, \frac{3}{5}\right) = \left(\frac{4}{25},\; 1,\; -\frac{3}{25}\right)`,
            visualCue: 'That point is the closest point inside plane W to u',
          },
          {
            stepNumber: 3,
            title: 'Find Orthogonal Remainder proj_{W⊥}(u)',
            narration: String.raw`Subtract $\operatorname{proj}_W \mathbf{u}$ from $\mathbf{u} = (1, 1, 1)$:`,
            algebra: String.raw`\operatorname{proj}_{W^\perp}\mathbf{u} = (1, 1, 1) - \left(\frac{4}{25}, 1, -\frac{3}{25}\right) = \left(\frac{21}{25},\; 0,\; \frac{28}{25}\right)`,
            visualCue: 'Notice (21/25, 0, 28/25) = (7/5)·(3/5, 0, 4/5) = (7/5)q₃',
            qa: {
              id: 'qa-post4-m3',
              studentName: 'Aisha',
              studentInitials: 'AS',
              avatarColor: 'emerald',
              question: String.raw`Whoa. Why did $\operatorname{proj}_{W^\perp}\mathbf{u}$ turn out to equal $(\mathbf{u}\cdot\mathbf{q}_3)\mathbf{q}_3 = \frac{7}{5}\mathbf{q}_3$?`,
              answer: String.raw`Because in 3D, $W = \operatorname{span}\{\mathbf{q}_1,\mathbf{q}_2\}$ leaves a $1$D perpendicular complement $W^\perp = \operatorname{span}\{\mathbf{q}_3\}$. So $\operatorname{proj}_{W^\perp}\mathbf{u}$ MUST equal $(\mathbf{u}\cdot\mathbf{q}_3)\mathbf{q}_3$, which doubles as a 2-second error check for Part (b).`,
            },
          },
          {
            stepNumber: 4,
            title: 'Part (b): Read Coordinate Vector (u)_S Directly',
            narration: String.raw`Since $\mathbf{u}\cdot\mathbf{q}_3 = \frac{3}{5} + 0 + \frac{4}{5} = \frac{7}{5}$, the orthonormal coordinate formula gives $(\mathbf{u})_S$ directly from the three dot products:`,
            algebra: String.raw`(\mathbf{u})_S = \left(1,\; -\frac{1}{5},\; \frac{7}{5}\right), \qquad \mathbf{u} = \mathbf{q}_1 - \frac{1}{5}\mathbf{q}_2 + \frac{7}{5}\mathbf{q}_3`,
            visualCue: 'Notice proj_W(u) is literally the first two terms and perp_W(u) is the third term',
          },
        ],
        finalSummary: String.raw`For any orthonormal basis, $\operatorname{proj}_W \mathbf{u} = \sum (\mathbf{u}\cdot\mathbf{q}_i)\mathbf{q}_i$ and $(\mathbf{u})_S = (\mathbf{u}\cdot\mathbf{q}_1, \dots, \mathbf{u}\cdot\mathbf{q}_n)$, with zero matrices inverted.`,
      },
      stage5Lab: {
        intro: 'Drag u₁ and u₂ in the projection subtractor to test Gram–Schmidt intuition and edge cases.',
        challenges: [
          {
            id: 'post4-ch1',
            title: '90° Invariance',
            instruction: 'Drag u₂ all around the grid while watching the live v₁·v₂ readout in the HUD.',
            revealInsight: 'As long as u₂ is not parallel to u₁, v₂ = u₂ - proj_v₁(u₂) ALWAYS satisfies v₁·v₂ = 0 (yellow 90° square holds everywhere).',
          },
          {
            id: 'post4-ch2',
            title: 'Why Gram–Schmidt Requires Independence',
            instruction: 'Click "Linearly Dependent Trap (v₂ = 0)" to align u₂ = 2u₁.',
            revealInsight: 'Because u₂ has zero component perpendicular to v₁, Gram–Schmidt collapses v₂ = 0—making normalization 0/‖0‖ impossible',
          },
        ],
      },
      quickRecall: [
        {
          id: 'qr-post4-1',
          tag: '§6.3 · Gram–Schmidt Step 2',
          sourceRef: 'Anton §6.3 Ex. 29',
          prompt: String.raw`Apply Gram–Schmidt to $\mathbf{u}_1 = (1, 1, 1)$ and $\mathbf{u}_2 = (-1, 1, 0)$ (Euclidean dot product). What is the orthogonal vector $\mathbf{v}_2$?`,
          options: [
            { label: 'A', text: String.raw`$(-1, 1, 0)$` },
            { label: 'B', text: String.raw`$(0, 1, -1)$` },
            { label: 'C', text: String.raw`$\left(-\frac{4}{3},\; \frac{2}{3},\; -\frac{1}{3}\right)$` },
            { label: 'D', text: String.raw`$\left(\frac{1}{3},\; \frac{1}{3},\; -\frac{2}{3}\right)$` },
            { label: 'E', text: String.raw`$(-2, 2, 0)$` },
          ],
          correct: 'A',
          hint: String.raw`Check $\mathbf{u}_2 \cdot \mathbf{u}_1 = (-1)(1) + (1)(1) + 0(1)$ first.`,
          solution: String.raw`Surprise shortcut: $\mathbf{u}_2 \cdot \mathbf{v}_1 = -1 + 1 + 0 = 0$. Because $\mathbf{u}_2$ is ALREADY orthogonal to $\mathbf{u}_1$, $\mathbf{v}_2 = \mathbf{u}_2 - 0\mathbf{v}_1 = (-1, 1, 0)$ unchanged.`,
        },
        {
          id: 'qr-post4-2',
          tag: '§6.3 · Fast Coordinate Formula',
          sourceRef: 'Anton §6.3 Thm 6.3.2',
          prompt: String.raw`Verify that $S = \{\mathbf{v}_1 = (2, -2, 1),\; \mathbf{v}_2 = (2, 1, -2),\; \mathbf{v}_3 = (1, 2, 2)\}$ is an orthogonal basis of $\mathbb{R}^3$. What is the coordinate vector $(\mathbf{u})_S$ of $\mathbf{u} = (-1, 0, 2)$?`,
          options: [
            { label: 'A', text: String.raw`$(0,\; -6,\; 3)$` },
            { label: 'B', text: String.raw`$\left(0,\; -\frac{2}{3},\; \frac{1}{3}\right)$` },
            { label: 'C', text: String.raw`$\left(0,\; -\frac{2}{\sqrt{9}},\; \frac{1}{\sqrt{9}}\right)$` },
            { label: 'D', text: String.raw`$\left(0,\; \frac{2}{3},\; \frac{1}{3}\right)$` },
            { label: 'E', text: String.raw`$\left(\frac{1}{3},\; -\frac{2}{3},\; 0\right)$` },
          ],
          correct: 'B',
          hint: String.raw`Notice $\|\mathbf{v}_1\|^2 = \|\mathbf{v}_2\|^2 = \|\mathbf{v}_3\|^2 = 4 + 4 + 1 = 9$, and apply Theorem 6.3.2(a): $c_i = (\mathbf{u}\cdot\mathbf{v}_i)/9$.`,
          solution: String.raw`Here $\|\mathbf{v}_i\|^2 = 9$ for all $i=1,2,3$. Compute dot products with $\mathbf{u}=(-1,0,2)$:
$c_1 = \frac{-2 + 0 + 2}{9} = 0$, $\;c_2 = \frac{-2 + 0 - 4}{9} = -\frac{6}{9} = -\frac{2}{3}$, $\;c_3 = \frac{-1 + 0 + 4}{9} = \frac{3}{9} = \frac{1}{3}$.
(Watch Option A trap: forgetting to divide by $\|\mathbf{v}_i\|^2 = 9$)`,
        },
        {
          id: 'qr-post4-3',
          tag: '§6.3 · Subspace Projection',
          sourceRef: 'Anton §6.3 Ex. 19',
          prompt: String.raw`Let $W = \operatorname{span}\{\mathbf{v}_1, \mathbf{v}_2\} \subset \mathbb{R}^3$ where $\mathbf{v}_1 = \left(\frac{1}{3}, \frac{2}{3}, -\frac{2}{3}\right)$ and $\mathbf{v}_2 = \left(\frac{2}{3}, \frac{1}{3}, \frac{2}{3}\right)$ (verify orthonormal). Find $\operatorname{proj}_W \mathbf{u}$ for $\mathbf{u} = (4, 2, 1)$.`,
          options: [
            { label: 'A', text: String.raw`$(3, 2, 1)$` },
            { label: 'B', text: String.raw`$\left(\frac{10}{3},\; \frac{8}{3},\; \frac{4}{3}\right)$` },
            { label: 'C', text: String.raw`$\left(\frac{2}{3},\; -\frac{2}{3},\; -\frac{1}{3}\right)$` },
            { label: 'D', text: String.raw`$(2, 4, -4)$` },
            { label: 'E', text: String.raw`$\left(\frac{8}{3},\; \frac{10}{3},\; \frac{4}{3}\right)$` },
          ],
          correct: 'B',
          hint: String.raw`$\|\mathbf{v}_1\| = \|\mathbf{v}_2\| = 1$ and $\mathbf{v}_1\cdot\mathbf{v}_2 = 0$, so compute $(\mathbf{u}\cdot\mathbf{v}_1)\mathbf{v}_1 + (\mathbf{u}\cdot\mathbf{v}_2)\mathbf{v}_2$.`,
          solution: String.raw`Compute $\mathbf{u}\cdot\mathbf{v}_1 = \frac{4+4-2}{3} = 2$ and $\mathbf{u}\cdot\mathbf{v}_2 = \frac{8+2+2}{3} = 4$. Thus:
$$\operatorname{proj}_W \mathbf{u} = 2\left(\frac{1}{3},\frac{2}{3},-\frac{2}{3}\right) + 4\left(\frac{2}{3},\frac{1}{3},\frac{2}{3}\right) = \left(\frac{10}{3},\; \frac{8}{3},\; \frac{4}{3}\right).$$
Bonus check: $\operatorname{perp}_W\mathbf{u} = \mathbf{u} - \operatorname{proj}_W\mathbf{u} = \left(\frac{2}{3}, -\frac{2}{3}, -\frac{1}{3}\right)$ (Option C), which is orthogonal to both $\mathbf{v}_1$ and $\mathbf{v}_2$.`,
        },
        {
          id: 'qr-post4-4',
          tag: '§6.3 · Conceptual Trap',
          sourceRef: 'Anton §6.3 Thm 6.3.1–6.3.4',
          prompt: String.raw`Which statement about orthogonal sets and Gram–Schmidt is **FALSE**?`,
          options: [
            { label: 'A', text: String.raw`Every orthogonal set of nonzero vectors is linearly independent` },
            { label: 'B', text: String.raw`If $S$ is an orthonormal basis of $V$, then $(\mathbf{u})_S = (\mathbf{u}\cdot\mathbf{q}_1, \dots, \mathbf{u}\cdot\mathbf{q}_n)$` },
            { label: 'C', text: String.raw`Multiplying an intermediate Gram–Schmidt vector $\mathbf{v}_2$ by $3$ before Step 3 breaks orthogonality with $\mathbf{v}_1$` },
            { label: 'D', text: String.raw`In Gram–Schmidt Step 3, $\mathbf{u}_3$ must be projected onto $\mathbf{v}_1$ and $\mathbf{v}_2$, NOT onto the original $\mathbf{u}_2$` },
            { label: 'E', text: String.raw`For any subspace $W$, $\mathbf{u} - \operatorname{proj}_W\mathbf{u}$ is orthogonal to every vector in $W$` },
          ],
          correct: 'C',
          hint: String.raw`If $\mathbf{v}_1\cdot\mathbf{v}_2 = 0$, what does $\mathbf{v}_1\cdot(3\mathbf{v}_2)$ equal?`,
          solution: String.raw`Statement C is **FALSE**. Scaling $\mathbf{v}_2$ by any nonzero constant $c$ (to clear fractions) preserves $\mathbf{v}_1\cdot(c\mathbf{v}_2) = c(0) = 0$ and keeps the exact same orthogonal span. Statements A, B, D, and E are all true.`,
        },
      ],
    },
  ],
  summary: {
    unitId: 'unit-post-1',
    title: 'Spanning, Independence, Basis & Gram–Schmidt Summary',
    subtitle: 'Consolidated in the Unit 4 and Unit 5 summaries',
    cheatSheet: [],
    mcqs: [],
  },
};
