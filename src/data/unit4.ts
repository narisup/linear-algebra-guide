import { UnitData } from '../types/curriculum';

export const UNIT_4: UnitData = {
  id: 'unit-4',
  number: 4,
  title: 'Vector Spaces & Linear Structure',
  shortTitle: 'Vector Spaces & Subspaces',
  overviewDescription: 'Vector space axioms, subspace closure tests, spanning sets, and linear independence.',
  sections: '§4.1–4.2',
  accent: 'amber',
  lectures: [
    {
      id: 'lec-26',
      unitId: 'unit-4',
      numberLabel: '4.1',
      sectionRef: '§4.1',
      referencePdf: 'ch4-vector-spaces-subspaces.pdf (§4.1, pp. 183–191)',
      title: 'Vector Space Axioms',
      bigIdea:
        'A real vector space is any nonempty set with addition (⊕) and scalar multiplication (⊙) obeying the 10 algebraic axioms—even when the objects are matrices, functions, or positive pairs whose zero vector is (1, 0) instead of (0, 0).',
      flowType: 'rules-first',
      visualizerId: 'axiom-tester',
      quickFormulas: [
        {
          label: 'Bucket 1 · Closure Rules (Axioms 1 & 6)',
          math: String.raw`\mathbf{u}\oplus\mathbf{v} \in V \quad (\text{A1}), \qquad k\odot\mathbf{u} \in V \quad (\text{A6})`,
          rule: String.raw`Both operations MUST stay inside $V$ for all $\mathbf{u},\mathbf{v}\in V$ and ALL real $k \in \mathbb{R}$.`,
        },
        {
          label: 'Bucket 2 · Existence Rules (Axioms 4 & 5)',
          math: String.raw`\mathbf{u}\oplus\mathbf{0}_V = \mathbf{u} \quad (\text{A4}), \qquad \mathbf{u}\oplus(-\mathbf{u}) = \mathbf{0}_V \quad (\text{A5})`,
          rule: String.raw`Solve for $\mathbf{0}_V \in V$ FIRST (it doesn't have to be $(0,0)$), THEN solve for $-\mathbf{u} \in V$.`,
        },
        {
          label: 'Bucket 3 · Algebraic LHS = RHS Rules (A2, A3, A7–A10)',
          math: String.raw`k\odot(\mathbf{u}\oplus\mathbf{v}) = (k\odot\mathbf{u})\oplus(k\odot\mathbf{v}), \quad (k+m)\odot\mathbf{u} = (k\odot\mathbf{u})\oplus(m\odot\mathbf{u}), \quad 1\odot\mathbf{u} = \mathbf{u}`,
          rule: String.raw`Shifted addition breaks A7 & A8; $k^2$ scaling breaks ONLY A8; zeroing a component breaks A10.`,
        },
        {
          label: 'Fast Axiom Check & Thm 4.1.1',
          math: String.raw`0\odot\mathbf{u} = \mathbf{0}_V, \qquad k\odot\mathbf{0}_V = \mathbf{0}_V, \qquad (-1)\odot\mathbf{u} = -\mathbf{u}`,
          rule: String.raw`Fast failure scan: check **A10** ($1\odot\mathbf{u}=\mathbf{u}$) $\to$ **A1/A6** (closure) $\to$ **A8/A7** (distributivity).`,
        },
      ],
      aiStarterPrompts: [
        String.raw`Why do we have to find the custom zero vector $\mathbf{0}_V$ BEFORE we can find the additive inverse $-\mathbf{u}$?`,
        String.raw`Give me a fast checklist to spot which of the 10 axioms fails on weird non-standard operations.`,
        String.raw`Walk me through finding $\mathbf{0}_V$ and $-\mathbf{u}$ on a brand-new shifted or multiplicative operation.`,
      ],
      stage1Hook: {
        question: String.raw`Why do mathematicians call $2\times 2$ matrices, polynomials, sound-wave functions, AND even the positive half-plane $\{(u_1, u_2) : u_1 > 0\}$ with $\mathbf{u}\oplus\mathbf{v} = (u_1 v_1, u_2 + v_2)$ ALL "vectors"—and what do $\oplus$ and $\odot$ actually mean?`,
        narrative: String.raw`Until now, "vector" meant a geometric arrow or tuple in $\mathbb{R}^n$. Yet in physics and engineering, we add and scale **$m\times n$ matrices** ($M_{mn}$), **polynomials** ($P_n$), and **functions** ($F(-\infty, \infty)$ like sound waves) using the exact same rules of algebra. Instead of re-proving theorems separately for matrices, polynomials, and functions, mathematicians extracted **one universal 10-rule checklist**: if a set passes all 10 rules, it is a **real vector space**.

Because problems with non-standard spaces **redefine** how "addition" and "scalar multiplication" work on a set $V$, we write those custom operations with circles—**$\mathbf{u} \oplus \mathbf{v}$** ("abstract add") and **$k \odot \mathbf{u}$** ("abstract scale")—so you never confuse them with ordinary $+ $ and $\cdot$.

Look at the diagram on the right: $V = \{(u_1, u_2) : u_1 > 0\}$ bans the usual origin $(0,0)$ inside the red zone $u_1 \le 0$. Yet with custom addition $\mathbf{u}\oplus\mathbf{v} = (u_1 v_1, u_2 + v_2)$, **$(1, 0)$** serves as the zero vector $\mathbf{0}_V$. Before testing any space, Stage 2 introduces all **10 Vector Space Axioms** grouped into three parts.`,
        visualCaption:
          'In V = {(u₁, u₂) : u₁ > 0} with custom operations ⊕ and ⊙, (0, 0) is excluded—so (1, 0) serves as the custom zero vector 0_V.',
        takeaway:
          'A "vector" is any object obeying the 10 axioms under its defined ⊕ and ⊙ rules—and the zero vector 0_V does not have to be (0, 0).',
      },
      stage2Theory: {
        sourcePdf: 'ch4-vector-spaces-subspaces.pdf (§4.1, pp. 183–191)',
        items: [
          {
            badge: 'Bucket 1 of 3 · Closure Rules (Axioms 1 & 6)',
            title: 'Closure Rules: Staying Inside the Candidate Set V',
            formalStatement: String.raw`Let $V$ be a **nonempty** set of objects with an addition rule ($\mathbf{u} \oplus \mathbf{v}$) and a scalar multiplication rule ($k \odot \mathbf{u}$ for real scalars $k \in \mathbb{R}$). The first bucket checks that your operations **never kick you out of $V$**:
- **Axiom 1 (Closure under $\oplus$):** For every $\mathbf{u}, \mathbf{v} \in V$, the sum $\mathbf{u} \oplus \mathbf{v}$ is ALSO in $V$.
- **Axiom 6 (Closure under $\odot$):** For every scalar $k \in \mathbb{R}$ and $\mathbf{u} \in V$, the scaled object $k \odot \mathbf{u}$ is ALSO in $V$.`,
            math: String.raw`\textbf{A1:}\;\; \mathbf{u},\mathbf{v}\in V \implies \mathbf{u}\oplus\mathbf{v} \in V, \qquad \textbf{A6:}\;\; k\in\mathbb{R},\;\mathbf{u}\in V \implies k\odot\mathbf{u} \in V`,
            visualTranslation: String.raw`If combining two members of $V$ leaves the set $V$, Axiom 1 fails immediately. A standard counterexample is the set of **invertible $2\times 2$ matrices** under standard matrix addition, because $I_2$ and $-I_2$ are both invertible, yet $I_2 + (-I_2) = \begin{bmatrix}0&0\\0&0\end{bmatrix}$ is singular ($\det = 0$).`,
          },
          {
            badge: 'Bucket 2 of 3 · Existence Rules (Axioms 4 & 5)',
            title: 'Existence Rules: Finding the Custom Zero Vector 0_V and Negative -u',
            formalStatement: String.raw`Once operations stay in $V$, the second bucket checks whether $V$ has a neutral **zero vector** and an **undo inverse** inside $V$:
- **Axiom 4 (Zero Vector):** There exists a single object $\mathbf{0}_V \in V$ such that $\mathbf{0}_V \oplus \mathbf{u} = \mathbf{u} \oplus \mathbf{0}_V = \mathbf{u}$ for **all** $\mathbf{u} \in V$.
- **Axiom 5 (Negatives / Additive Inverses):** For each $\mathbf{u} \in V$, there exists an object $-\mathbf{u} \in V$ such that $\mathbf{u} \oplus (-\mathbf{u}) = (-\mathbf{u}) \oplus \mathbf{u} = \mathbf{0}_V$.`,
            math: String.raw`\textbf{A4:}\;\; \mathbf{u}\oplus\mathbf{0}_V = \mathbf{u} \;\; (\mathbf{0}_V \in V), \qquad \textbf{A5:}\;\; \mathbf{u}\oplus(-\mathbf{u}) = \mathbf{0}_V \;\; (-\mathbf{u} \in V)`,
            visualTranslation: String.raw`Key distinction: in non-standard spaces, the zero vector $\mathbf{0}_V$ does **not** have to be the number $0$ or $(0, 0)$. $\mathbf{0}_V$ simply means whichever element acts neutrally under $\oplus$. Solve $\mathbf{u}\oplus\mathbf{0}_V = \mathbf{u}$ for $\mathbf{0}_V$ **first**, verify $\mathbf{0}_V \in V$, and *only then* solve $\mathbf{u}\oplus(-\mathbf{u}) = \mathbf{0}_V$ for $-\mathbf{u} \in V$.`,
          },
          {
            badge: 'Bucket 3 of 3 · Algebraic LHS = RHS Rules (Axioms 2, 3, 7, 8, 9, 10)',
            title: 'Algebraic Identities: Commutativity, Associativity, Distributivity & Scalar Identity',
            formalStatement: String.raw`Finally, all 6 algebraic equations below must match **LHS = RHS** identically for ALL $\mathbf{u}, \mathbf{v}, \mathbf{w} \in V$ and ALL real scalars $k, m \in \mathbb{R}$:`,
            math: String.raw`k\odot(\mathbf{u}\oplus\mathbf{v}) = (k\odot\mathbf{u})\oplus(k\odot\mathbf{v}), \qquad (k+m)\odot\mathbf{u} = (k\odot\mathbf{u})\oplus(m\odot\mathbf{u}), \qquad 1\odot\mathbf{u} = \mathbf{u}`,
            bullets: [
              String.raw`**Axiom 2 (Commutativity):** $\mathbf{u} \oplus \mathbf{v} = \mathbf{v} \oplus \mathbf{u}$ (order of addition doesn't matter).`,
              String.raw`**Axiom 3 (Associativity):** $\mathbf{u} \oplus (\mathbf{v} \oplus \mathbf{w}) = (\mathbf{u} \oplus \mathbf{v}) \oplus \mathbf{w}$ (parentheses in addition don't matter).`,
              String.raw`**Axiom 7 (Distributivity over vectors):** $k \odot (\mathbf{u} \oplus \mathbf{v}) = (k \odot \mathbf{u}) \oplus (k \odot \mathbf{v})$.`,
              String.raw`**Axiom 8 (Distributivity over scalars):** $(k + m) \odot \mathbf{u} = (k \odot \mathbf{u}) \oplus (m \odot \mathbf{u})$.`,
              String.raw`**Axiom 9 (Scalar associativity):** $k \odot (m \odot \mathbf{u}) = (km) \odot \mathbf{u}$.`,
              String.raw`**Axiom 10 (Scalar identity):** $1 \odot \mathbf{u} = \mathbf{u}$ (multiplying by real $1$ must leave every vector completely unchanged).`,
            ],
            visualTranslation: String.raw`A single pair of numbers where LHS $\neq$ RHS breaks that axiom. Check **Axiom 10 ($1\odot\mathbf{u}=\mathbf{u}$)** and **Axiom 8 ($(1+1)\odot\mathbf{u} = 1\odot\mathbf{u} \oplus 1\odot\mathbf{u}$)** first on weird operation problems—they catch 90% of hidden traps in 5 seconds.`,
          },
          {
            badge: 'Standard Vector Spaces & Theorem 4.1.1 (§4.1, pp. 185–189)',
            title: 'Standard Real Vector Spaces & Four Guaranteed Consequences',
            formalStatement: String.raw`Under standard componentwise/pointwise operations, all of these automatically pass all 10 axioms: $\{\mathbf{0}\}$ (the **zero vector space** — just 1 vector), $\mathbb{R}^n$, $M_{mn}$ ($m\times n$ matrices), $P_n$ (polynomials of degree $\le n$), and $F(-\infty, \infty)$ (all real functions, where $\mathbf{0}$ is the flat function $f(x) = 0$ for EVERY $x$).

**Theorem 4.1.1:** Once ALL 10 axioms hold in $V$, then automatically for every $\mathbf{u} \in V$ and $k \in \mathbb{R}$:
**(a)** $0\odot\mathbf{u} = \mathbf{0}_V$ $\quad$ **(b)** $k\odot\mathbf{0}_V = \mathbf{0}_V$ $\quad$ **(c)** $(-1)\odot\mathbf{u} = -\mathbf{u}$ $\quad$ **(d)** If $k\odot\mathbf{u} = \mathbf{0}_V$, then $k = 0$ OR $\mathbf{u} = \mathbf{0}_V$.`,
            math: String.raw`0\odot\mathbf{u} = \mathbf{0}_V, \qquad k\odot\mathbf{0}_V = \mathbf{0}_V, \qquad (-1)\odot\mathbf{u} = -\mathbf{u}`,
            visualTranslation: String.raw`Look how satisfying Theorem 4.1.1(a) is in the positive half-plane where $k\odot u = u^k$ and $0_V = 1$: the vector-space law $0\odot u = 0_V$ literally turns into the familiar exponent rule **$u^0 = 1$**.`,
          },
        ],
        examRadar: [
          {
            trapTitle: 'Pitfall #1: 0_V Does NOT Have to Be 0 or (0, 0)',
            detail: String.raw`In $V = \{(u_1, u_2) : u_1 > 0\}$ with $(u_1 v_1, u_2 + v_2)$, solving $\mathbf{u}\oplus\mathbf{0}_V = \mathbf{u}$ gives **$\mathbf{0}_V = (1, 0)$**—NOT $(0,0)$. In shifted addition $\mathbf{u}\oplus\mathbf{v} = \mathbf{u}+\mathbf{v}+(1,1)$, $\mathbf{0}_V = (-1,-1)$. Never guess $(0,0)$ blindly: always solve Axiom 4 first, then Axiom 5.`,
          },
          {
            trapTitle: 'Pitfall #2: Watch for Systems Passing 9/10 Axioms',
            detail: String.raw`**Anton Ex. 7 & Ex. 4.1 #7:** $k\odot(u_1, u_2) = (ku_1, 0)$ passes A1–A9 and fails **ONLY Axiom 10** ($1\odot\mathbf{u} \neq \mathbf{u}$). Meanwhile $k\odot(x,y,z) = (k^2 x, k^2 y, k^2 z)$ passes A1–A7, A9, AND A10 ($1^2 = 1$), failing **ONLY Axiom 8** ($(k+m)^2 \neq k^2 + m^2$).`,
          },
          {
            trapTitle: 'Pitfall #3: Anton §4.1 True/False Traps (p. 191)',
            detail: String.raw`• "Every vector space has infinitely many vectors" → **FALSE.** ($V = \{\mathbf{0}\}$ has 1 vector)
• "If $k\mathbf{u} = \mathbf{0}$, then $k = 0$" → **FALSE.** ($\mathbf{u}$ could be $\mathbf{0}$)
• "Positive reals under *standard* operations form a vector space" → **FALSE.** ($-1 \cdot u < 0$ breaks closure Axiom 6)`,
          },
          {
            trapTitle: 'Pitfall #4: Zero Function vs. f(0) = 0 (§4.1 TF(f))',
            detail: String.raw`In $F(-\infty, \infty)$, a function satisfying $f(0) = 0$ is NOT the zero vector. The zero vector must satisfy $f(x) = 0$ for **every** $x \in (-\infty, \infty)$.`,
          },
        ],
      },
      stage3Walkthrough1: {
        title: 'Checking All 3 Axiom Buckets Step-by-Step on V = {(u₁, u₂) : u₁ > 0}',
        sourceRef: 'Anton §4.1 Example 8 (p. 188)',
        difficulty: 'Foundational',
        problemStatement: String.raw`Using the **3 Axiom Buckets** from Stage 2, test whether $V = \{(u_1, u_2) \in \mathbb{R}^2 : u_1 > 0\}$ equipped with
$$\mathbf{u}\oplus\mathbf{v} = (u_1 v_1,\; u_2 + v_2), \qquad k\odot\mathbf{u} = (u_1^k,\; k u_2)$$
is a real vector space—and explicitly find its custom zero vector $\mathbf{0}_V$ (Axiom 4) and additive inverse $-\mathbf{u}$ (Axiom 5). *(Compare why invertible $2\times 2$ matrices fail Bucket 1 immediately)*`,
        steps: [
          {
            stepNumber: 1,
            title: 'Inspect Domain V & Warm Up Bucket 1 (Why Invertible Matrices Fail Axiom 1)',
            narration: String.raw`First inspect what belongs to $V = \{(u_1, u_2) : u_1 > 0\}$: every point strictly to the right of the $u_2$-axis ($u_1 > 0$). Notice immediately that $(0, 0)$ is **NOT in $V$**—so if our custom operations happen to make $\mathbf{0}_V = (0,0)$, Axiom 4 would fail. Also compare Bucket 1 on a quick counterexample: the set of invertible $2\times 2$ matrices FAILS **Axiom 1** immediately because $I_2 + (-I_2) = \mathbf{0}_{2\times 2}$ (not invertible). Let's check whether $V = \{u_1 > 0\}$ survives all 3 buckets.`,
            algebra: String.raw`V = \{(u_1, u_2) \in \mathbb{R}^2 : u_1 > 0\} \qquad \bigl(\text{compare: } I_2 + (-I_2) = 0_{2\times 2} \text{ breaks Axiom 1.}\bigr)`,
            visualCue: 'Shading valid open half-plane u₁ > 0 (emerald) vs. forbidden zone u₁ ≤ 0 (rose containing (0,0)).',
          },
          {
            stepNumber: 2,
            title: 'Test Bucket 1 — Closure Rules (Axioms 1 & 6)',
            narration: String.raw`Take any $\mathbf{u} = (u_1, u_2) \in V$ ($u_1 > 0$), $\mathbf{v} = (v_1, v_2) \in V$ ($v_1 > 0$), and any real scalar $k \in \mathbb{R}$:
- **Axiom 1 ($\oplus$ closure):** Since $u_1 > 0$ and $v_1 > 0$, their product $u_1 v_1 > 0$ is strictly positive, so $\mathbf{u}\oplus\mathbf{v} = (u_1 v_1, u_2 + v_2) \in V$ ✓.
- **Axiom 6 ($\odot$ closure):** Any real power of a positive number is strictly positive ($u_1^k > 0$ even when $k = 0$ or $k = -2$), so $k\odot\mathbf{u} = (u_1^k, k u_2) \in V$ ✓.`,
            algebra: String.raw`(2, 1.5) \oplus (1.5, -1) = (2\cdot 1.5,\; 1.5 - 1) = (3,\; 0.5) \in V \;\checkmark \qquad (\textbf{Axioms 1 \& 6 PASS})`,
            visualCue: 'Plotting u = (2, 1.5), v = (1.5, -1), and their non-standard sum u ⊕ v = (3, 0.5) staying cleanly inside V',
          },
          {
            stepNumber: 3,
            title: 'Test Bucket 2 — Existence Rule Axiom 4 (Derive Zero Vector 0_V)',
            narration: String.raw`By **Axiom 4** from Stage 2, we need a fixed element $\mathbf{0}_V = (e_1, e_2) \in V$ such that $\mathbf{u} \oplus (e_1, e_2) = \mathbf{u}$ for every $\mathbf{u} \in V$. Match both coordinates and verify the result actually lies inside $V$ ($e_1 > 0$):`,
            algebra: String.raw`(u_1 e_1,\; u_2 + e_2) = (u_1,\; u_2) \implies \begin{cases} u_1 e_1 = u_1 \implies e_1 = 1 \; (\text{since } u_1 > 0) \\ u_2 + e_2 = u_2 \implies e_2 = 0 \end{cases} \implies \mathbf{0}_V = (1, 0) \in V \;\checkmark \;\;(\textbf{Axiom 4 PASS})`,
            visualCue: 'Illuminating 0_V = (1, 0) in gold — confirming u ⊕ (1, 0) leaves u untouched',
            qa: {
              id: 'qa-26-s3',
              studentName: 'Jasmine',
              studentInitials: 'JM',
              avatarColor: 'rose',
              question: String.raw`Wait—why did we have to check $(1, 0) \in V$ at the end of Axiom 4?`,
              answer: String.raw`**Axiom 4** requires $\mathbf{0}_V$ to belong to $V$ itself. Here $e_1 = 1 > 0$, so $(1, 0) \in V$ passes. If $V$ had been $\{(u_1, u_2) : u_1 > 2\}$, then $(1, 0) \notin V$ and Axiom 4 would FAIL.`,
            },
          },
          {
            stepNumber: 4,
            title: 'Test Bucket 2 — Existence Rule Axiom 5 (Derive Negative -u)',
            narration: String.raw`Now use our newly discovered $\mathbf{0}_V = (1, 0)$ inside **Axiom 5**: for any $\mathbf{u} = (u_1, u_2) \in V$, solve $\mathbf{u} \oplus (x_1, x_2) = (1, 0)$ for $-\mathbf{u} = (x_1, x_2)$ and confirm $x_1 = 1/u_1 > 0 \implies -\mathbf{u} \in V$:`,
            algebra: String.raw`(u_1 x_1,\; u_2 + x_2) = (1, 0) \implies x_1 = \frac{1}{u_1} > 0,\;\; x_2 = -u_2 \implies -\mathbf{u} = \left(\frac{1}{u_1},\; -u_2\right) \in V \;\checkmark \;\;(\textbf{Axiom 5 PASS})`,
            visualCue: 'Plotting -u = (1/2, -1.5) pulling u = (2, 1.5) straight back to the gold origin 0_V = (1, 0)',
            qa: {
              id: 'qa-26-s4',
              studentName: 'Tarek',
              studentInitials: 'TK',
              avatarColor: 'cyan',
              question: String.raw`Does Theorem 4.1.1(c) from Stage 2, $(-1)\odot\mathbf{u} = -\mathbf{u}$, match our Axiom 5 formula?`,
              answer: String.raw`YES. Plug $k = -1$ into $k\odot\mathbf{u} = (u_1^k, ku_2)$: $(-1)\odot(u_1, u_2) = (u_1^{-1}, -u_2) = (1/u_1, -u_2)$. Instant confirmation that our $-\mathbf{u}$ is 100% right.`,
            },
          },
          {
            stepNumber: 5,
            title: 'Test Bucket 3 — Algebraic Rules (Axioms 2, 3, 7, 8, 9, 10)',
            narration: String.raw`Finally check all 6 LHS = RHS identities in **Bucket 3**:
- **Axioms 2 & 3:** $\mathbf{u}\oplus\mathbf{v} = (u_1 v_1, u_2 + v_2) = (v_1 u_1, v_2 + u_2) = \mathbf{v}\oplus\mathbf{u}$, and multiplication/addition in $\mathbb{R}$ are associative ✓.
- **Axiom 7:** $k\odot(\mathbf{u}\oplus\mathbf{v}) = ((u_1 v_1)^k, k(u_2+v_2)) = (u_1^k v_1^k, ku_2 + kv_2) = (k\odot\mathbf{u})\oplus(k\odot\mathbf{v})$ ✓.
- **Axiom 8:** $(k+m)\odot\mathbf{u} = (u_1^{k+m}, (k+m)u_2) = (u_1^k u_1^m, ku_2 + mu_2) = (k\odot\mathbf{u})\oplus(m\odot\mathbf{u})$ ✓.
- **Axioms 9 & 10:** $k\odot(m\odot\mathbf{u}) = ((u_1^m)^k, kmu_2) = (km)\odot\mathbf{u}$ ✓, and $1\odot\mathbf{u} = (u_1^1, 1\cdot u_2) = \mathbf{u}$ ✓.`,
            algebra: String.raw`V = \{(u_1, u_2) : u_1 > 0\} \text{ passes ALL 3 Buckets (10/10 Axioms) — valid real vector space.}`,
            visualCue: 'Showing 2⊙u = (4, 3) and (-1)⊙u = (0.5, -1.5) with ALL 10 AXIOMS VERIFIED',
          },
        ],
        finalSummary: String.raw`Follow the 3-Bucket sequence every time: **Bucket 1** (A1, A6 closure) $\to$ **Bucket 2** (solve A4 for $\mathbf{0}_V$, then A5 for $-\mathbf{u}$) $\to$ **Bucket 3** (verify A2, A3, A7, A8, A9, A10 LHS = RHS).`,
      },
      stage4Walkthrough2: {
        title: 'Hunting Hidden Axiom Failures Across Three Deceptive Spaces',
        sourceRef: 'Anton §4.1 Example 7, Exercise 4.1 #2 & Exercise 4.1 #7',
        difficulty: 'Advanced',
        problemStatement: String.raw`Determine whether each system on $\mathbb{R}^2$ (or $\mathbb{R}^3$) is a real vector space—and if not, pinpoint **the EXACT axioms that fail** with concrete numeric counterexamples:
- **System 1 (Anton Ex. 7):** Standard addition, $k\odot(u_1, u_2) = (ku_1, 0)$.
- **System 2 (Anton Ex. 4.1 #2):** $\mathbf{u}\oplus\mathbf{v} = (u_1 + v_1 + 1,\; u_2 + v_2 + 1)$, standard scaling $k\odot\mathbf{u} = (ku_1, ku_2)$.
- **System 3 (Anton Ex. 4.1 #7):** Standard addition, $k\odot(x, y, z) = (k^2 x,\; k^2 y,\; k^2 z)$.`,
        steps: [
          {
            stepNumber: 1,
            title: 'System 1 (Anton Ex. 7): Passes A1–A9, Crashes ONLY on Axiom A10',
            narration: String.raw`With standard addition and $k\odot(u_1, u_2) = (ku_1, 0)$, Axioms A1–A6 pass immediately. Even A7, A8, and A9 pass because BOTH sides zero out the 2nd coordinate. Look at **Axiom A10** with $\mathbf{u} = (2, 4)$:`,
            algebra: String.raw`1\odot(2, 4) = (1\cdot 2,\; 0) = (2, 0) \neq (2, 4) \implies \textbf{Axiom A10 FAILS.}`,
          },
          {
            stepNumber: 2,
            title: 'System 2 (Anton Ex. 4.1 #2): Zero Vector & Inverse Exist—So What Breaks?',
            narration: String.raw`Don't stop at A4 & A5. Solving $(u_1 + e_1 + 1, u_2 + e_2 + 1) = (u_1, u_2)$ gives **$\mathbf{0}_V = (-1, -1)$**, and solving $(u_1 + x_1 + 1, u_2 + x_2 + 1) = (-1, -1)$ gives **$-\mathbf{u} = (-u_1 - 2, -u_2 - 2)$**. Yet look what happens to **Axiom A7** and **Axiom A8** when we plug in $k = 2, m = 3, \mathbf{u} = (0, 0), \mathbf{v} = (0, 0)$:`,
            algebra: String.raw`\begin{aligned} \textbf{A7:}\; & 2\odot\bigl((0,0)\oplus(0,0)\bigr) = 2\odot(1,1) = (2,2), \quad \text{but}\; (2\odot(0,0))\oplus(2\odot(0,0)) = (0,0)\oplus(0,0) = (1,1) \neq (2,2) \\ \textbf{A8:}\; & (2+3)\odot(0,0) = (0,0), \quad \text{but}\; (2\odot(0,0))\oplus(3\odot(0,0)) = (0,0)\oplus(0,0) = (1,1) \neq (0,0) \end{aligned}`,
            qa: {
              id: 'qa-26-m2',
              studentName: 'Hannah',
              studentInitials: 'HN',
              avatarColor: 'amber',
              question: String.raw`Wait—why did you test $\mathbf{u} = (0, 0)$ in System 2? Is $(0, 0)$ allowed?`,
              answer: String.raw`YES. In System 2, $V = \mathbb{R}^2$ (so $(0, 0) \in V$), and $(0, 0)$ is NOT even the zero vector of System 2. Plugging $(0, 0)$ makes the arithmetic instant and exposes A7 and A8 failing in 3 seconds.`,
            },
          },
          {
            stepNumber: 3,
            title: 'System 3 (Anton Ex. 4.1 #7): Even A10 Passes—Yet ONLY Axiom A8 Fails',
            narration: String.raw`With $k\odot(x, y, z) = (k^2 x, k^2 y, k^2 z)$, check A7: $k^2(x_1+x_2) = k^2x_1 + k^2x_2$ ✓. Check A9: $k^2(m^2 x) = (km)^2 x$ ✓. Check A10: $1^2 x = x$ ✓. Now test **Axiom A8** with $k = 1, m = 1, \mathbf{u} = (1, 0, 0)$:`,
            algebra: String.raw`(1 + 1)\odot(1, 0, 0) = 2\odot(1, 0, 0) = (4, 0, 0) \neq (2, 0, 0) = (1, 0, 0) + (1, 0, 0) = 1\odot\mathbf{u} + 1\odot\mathbf{u} \implies \textbf{ONLY A8 FAILS.}`,
          },
          {
            stepNumber: 4,
            title: 'Systematic Counterexample Checklist',
            narration: String.raw`When a problem asks *"Which axiom fails?"*, run this quick checklist in order:
1. Test **A10** ($1\odot\mathbf{u} = \mathbf{u}$) — catches zeroed or shifted scaling.
2. Test **A1 & A6** (closure — especially $k = -1$ or $k = 0$).
3. Test **A8** ($(1+1)\odot\mathbf{u} = 1\odot\mathbf{u} \oplus 1\odot\mathbf{u}$) and **A7** ($2\odot(\mathbf{u}\oplus\mathbf{v})$) — catches shifted addition and $k^2$ scaling.`,
            algebra: String.raw`\text{Quick Failure Order: } \text{A10} \longrightarrow \text{A1 / A6 (closure)} \longrightarrow \text{A8 / A7 (distributivity)} \longrightarrow \text{A4 / A5}`,
          },
        ],
        finalSummary: String.raw`Remember: passing 9 out of 10 axioms is STILL a failure. One single concrete numeric counterexample is 100% rigorous proof that a set is NOT a vector space.`,
      },
      stage5Lab: {
        intro: String.raw`Test all five candidate vector-space systems on the **10-Axiom Diagnostic Workbench** below—watch each axiom evaluate LHS vs. RHS in real time.`,
        challenges: [
          {
            id: 'ch-26-1',
            title: 'Spot the Lone Failing Axiom in Zero-y Scaling',
            instruction: String.raw`Select **Zero-y Scaling: k⊙(u₁,u₂) = (ku₁, 0) (Fails A10)**, then slide $u_2$ down to $0$ vs. nonzero $u_2 = 3$.`,
            revealInsight: String.raw`When $u_2 = 0$, A10 looks like it passes—yet an axiom must hold for **ALL** vectors in $V$. Moving $u_2$ to any nonzero value turns A10 bright rose while A1–A9 stay green.`,
          },
          {
            id: 'ch-26-2',
            title: 'Catch Squared Scalar Multiplication (k² Scaling)',
            instruction: String.raw`Select **Squared Scalar: k⊙u = (k²u₁, k²u₂) (Fails A8)** and try setting $k = 1, m = 1$ vs. $k = 0, m = 2$.`,
            revealInsight: String.raw`When $k = 0$, $(0+m)^2 = m^2$ hides the bug. Setting BOTH $k \neq 0$ and $m \neq 0$ immediately exposes $2km \neq 0$ and fails A8.`,
          },
          {
            id: 'ch-26-3',
            title: 'Verify the Multiplicative Space Across Slider Values',
            instruction: String.raw`Select **Positive-x Multiplicative Space** and drag $u_1, u_2, v_1, k, m$ anywhere (including negative $k, m$).`,
            revealInsight: String.raw`All 10 cards stay locked emerald ` + "`10/10`" + String.raw`, confirming $\mathbf{0}_V = (1, 0)$ and $-\mathbf{u} = (1/u_1, -u_2)$ universally.`,
          },
        ],
      },
      quickRecall: [
        {
          id: 'qr-26-1',
          sourceRef: 'Anton §4.1',
          prompt: String.raw`For $V = \{(u_1, u_2) : u_1 > 0\}$ with $\mathbf{u} \oplus \mathbf{v} = (u_1 v_1,\; u_2 + v_2)$ and $k \odot \mathbf{u} = (u_1^k,\; k u_2)$, what is the additive inverse $-\mathbf{u}$ of $\mathbf{u} = (u_1, u_2)$?`,
          options: [
            { label: 'A', text: String.raw`$(-u_1,\; -u_2)$` },
            { label: 'B', text: String.raw`$(1/u_1,\; 1/u_2)$` },
            { label: 'C', text: String.raw`$(1/u_1,\; -u_2)$` },
            { label: 'D', text: String.raw`$(1 - u_1,\; -u_2)$` },
            { label: 'E', text: String.raw`$(-1/u_1,\; -u_2)$` },
          ],
          correct: 'C',
          tag: 'Non-Standard Vector Spaces',
          hint: String.raw`First locate $\mathbf{0}_V = (1, 0)$, then solve $\mathbf{u}\oplus(-\mathbf{u}) = (1, 0)$.`,
          solution: String.raw`From $(u_1 e_1, u_2 + e_2) = (u_1, u_2)$, $\mathbf{0}_V = (1, 0)$. Solving $(u_1 x_1, u_2 + x_2) = (1, 0)$ yields $x_1 = 1/u_1$ and $x_2 = -u_2$, so $-\mathbf{u} = (1/u_1, -u_2)$.`,
        },
        {
          id: 'qr-26-2',
          sourceRef: 'Anton §4.1 Ex. 2',
          prompt: String.raw`On $V = \mathbb{R}^2$, define $\mathbf{u}\oplus\mathbf{v} = (u_1 + v_1 + 1,\; u_2 + v_2 + 1)$ and $k\odot\mathbf{u} = (ku_1, ku_2)$. What are $\mathbf{0}_V$, $-\mathbf{u}$, and which axioms fail?`,
          options: [
            { label: 'A', text: String.raw`$\mathbf{0}_V = (-1,-1)$, $-\mathbf{u} = (-u_1-2, -u_2-2)$, Axioms A7 & A8 fail` },
            { label: 'B', text: String.raw`$\mathbf{0}_V = (-1,-1)$, $-\mathbf{u} = (-u_1-1, -u_2-1)$, all 10 axioms pass` },
            { label: 'C', text: String.raw`$\mathbf{0}_V = (0,0)$, $-\mathbf{u} = (-u_1, -u_2)$, Axiom A10 fails` },
            { label: 'D', text: String.raw`$\mathbf{0}_V = (1,1)$, $-\mathbf{u} = (-u_1, -u_2)$, Axiom A4 fails` },
            { label: 'E', text: String.raw`No zero vector exists` },
          ],
          correct: 'A',
          hint: String.raw`Check $(u_1 + (-1) + 1, u_2 + (-1) + 1) = (u_1, u_2)$, then solve $u_1 + x_1 + 1 = -1$.`,
          solution: String.raw`$\mathbf{0}_V = (-1, -1)$ since $(u_1 - 1 + 1, u_2 - 1 + 1) = (u_1, u_2)$. Solving $u_1 + x_1 + 1 = -1$ gives $-\mathbf{u} = (-u_1 - 2, -u_2 - 2)$. Both distributivity axioms A7 and A8 fail (e.g., $2\odot((0,0)\oplus(0,0)) = (2,2) \neq (1,1)$).`,
        },
        {
          id: 'qr-26-3',
          sourceRef: 'Anton §4.1 Ex. 7',
          prompt: String.raw`On $\mathbb{R}^3$ with standard addition and scalar multiplication $k\odot(x, y, z) = (k^2 x,\; k^2 y,\; k^2 z)$, which statement is TRUE?`,
          options: [
            { label: 'A', text: String.raw`It is a valid real vector space` },
            { label: 'B', text: String.raw`ONLY Axiom A10 ($1\odot\mathbf{u} = \mathbf{u}$) fails` },
            { label: 'C', text: String.raw`ONLY Axiom A8 ($(k+m)\odot\mathbf{u} = k\odot\mathbf{u} + m\odot\mathbf{u}$) fails` },
            { label: 'D', text: String.raw`Axiom A6 (closure under scalar multiplication) fails` },
            { label: 'E', text: String.raw`Axiom A9 ($k\odot(m\odot\mathbf{u}) = (km)\odot\mathbf{u}$) fails` },
          ],
          correct: 'C',
          hint: String.raw`Compare $(k+m)^2$ against $k^2 + m^2$, and notice $1^2 = 1$ and $k^2(m^2 x) = (km)^2 x$.`,
          solution: String.raw`A1–A7, A9 ($k^2 m^2 = (km)^2$), and A10 ($1^2 = 1$) all pass. ONLY A8 fails: $(1+1)\odot(1,0,0) = (4,0,0) \neq (2,0,0) = 1\odot(1,0,0) + 1\odot(1,0,0)$.`,
        },
        {
          id: 'qr-26-4',
          sourceRef: 'Anton §4.1 Ex. 11',
          prompt: String.raw`Consider $V = \{(1, y) : y \in \mathbb{R}\}$ with custom operations $(1, y) \oplus (1, y') = (1, y + y')$ and $k \odot (1, y) = (1, ky)$. Is $V$ a real vector space?`,
          options: [
            { label: 'A', text: String.raw`No, because $(0, 0) \notin V$` },
            { label: 'B', text: String.raw`No, because $k \odot (1, y)$ should equal $(k, ky)$` },
            { label: 'C', text: String.raw`Yes — ALL 10 axioms hold, with zero vector $\mathbf{0}_V = (1, 0)$ and $-(1, y) = (1, -y)$` },
            { label: 'D', text: String.raw`No, Axiom A10 fails` },
            { label: 'E', text: String.raw`No, Axiom A7 fails` },
          ],
          correct: 'C',
          hint: String.raw`Check closure, $\mathbf{0}_V = (1, 0)$, and note the second coordinate just does ordinary real-number arithmetic.`,
          solution: String.raw`Under these custom operations (NOT standard $\mathbb{R}^2$ operations), the first entry stays locked at $1$ while the second entry obeys all real arithmetic rules, with $\mathbf{0}_V = (1, 0) \in V$ and $-(1, y) = (1, -y) \in V$. All 10 axioms hold.`,
        },
      ],
    },
    {
      id: 'lec-27',
      unitId: 'unit-4',
      numberLabel: '4.2',
      sectionRef: '§4.2',
      referencePdf: 'ch4-vector-spaces-subspaces.pdf (§4.2, pp. 191–195, 198–200)',
      title: 'Subspaces',
      bigIdea:
        'A subset W inside a known vector space V inherits 8 of the 10 axioms automatically once nonempty and closed—you only need to verify the 3-Step Subspace Test: (1) 0 ∈ W, (2) u + v stays in W, and (3) k·u stays in W for every real k.',
      flowType: 'rules-first',
      visualizerId: 'subspace-sandbox',
      quickFormulas: [
        {
          label: '3-Step Subspace Test (Thm 4.2.1)',
          math: String.raw`1.\;\mathbf{0} \in W \qquad 2.\;\mathbf{u},\mathbf{v} \in W \implies \mathbf{u}+\mathbf{v} \in W \qquad 3.\;\mathbf{u} \in W, k \in \mathbb{R} \implies k\mathbf{u} \in W`,
          rule: String.raw`Test $k = -1$ and $k = 0$ immediately to catch half-spaces and shifted sets.`,
        },
        {
          label: 'Homogeneous vs. Shifted Systems',
          math: String.raw`\{\mathbf{x} \in \mathbb{R}^n : A\mathbf{x} = \mathbf{0}\} \text{ is ALWAYS a subspace;} \quad A\mathbf{x} = \mathbf{b}\;(\mathbf{b}\neq\mathbf{0}) \text{ NEVER is.}`,
          rule: String.raw`In $\mathbb{R}^3$, ONLY $\{\mathbf{0}\}$, lines through $\mathbf{0}$, planes through $\mathbf{0}$, and $\mathbb{R}^3$ are subspaces.`,
        },
        {
          label: 'Intersection vs. Union (Thm 4.2.2)',
          math: String.raw`W_1 \cap W_2 \text{ is ALWAYS a subspace;} \qquad W_1 \cup W_2 \text{ generally FAILS addition.}`,
          rule: String.raw`Example: $x$-axis $\cup$ $y$-axis contains $(1,0)$ and $(0,1)$, yet $(1,1)$ is in neither.`,
        },
        {
          label: 'Split-Failure Subspace Examples',
          math: String.raw`c \ge 0:\;\text{Add }\checkmark,\;\text{Scale }\times \qquad ab \ge 0 \text{ or } \det(A)=0:\;\text{Add }\times,\;\text{Scale }\checkmark`,
          rule: String.raw`For $ab \ge 0$, $(ka)(kb) = k^2 ab \ge 0$ passes ALL $k$, yet $(1,0,0)+(0,-1,0)=(1,-1,0)$ fails.`,
        },
      ],
      aiStarterPrompts: [
        String.raw`Why does $W = \{(a,b,c) : ab \ge 0\}$ pass scalar multiplication even for negative $k$, yet fail addition?`,
        String.raw`How can I tell in 5 seconds whether a subset of matrices $M_{22}$ or polynomials $P_n$ is a subspace?`,
        String.raw`Explain why we only need to check 3 closure conditions for a subspace instead of all 10 vector space axioms.`,
      ],
      stage1Hook: {
        question: String.raw`If you carve out a subset $W$ inside $\mathbb{R}^3$—like a plane, a half-space, or a pair of quadrants—why do 8 of the 10 axioms come FREE, and what visually separates a true **subspace** from an impostor?`,
        narrative: String.raw`In Section 4.1, testing a brand-new vector space meant checking all 10 axioms from scratch. Yet if $W$ is a **subset** sitting *inside* a known vector space $V$ (such as $\mathbb{R}^3$, $M_{nn}$, or $P_n$) using the **same** $+$ and scalar multiplication, you almost never have to re-check Axioms 2, 3, 7, 8, 9, or 10—they already hold everywhere in $V$.

The ONLY way a subset $W$ can fail to be a vector space in its own right is by **leaking out of $W$** when you add two vectors, scale by $k \in \mathbb{R}$, or miss the zero vector $\mathbf{0}$ completely.

In the 3D diagram on the right, the **emerald plane** passes straight through $\mathbf{0}$, so adding $\mathbf{u} + \mathbf{v}$ or flipping by negative $k$ keeps every arrow trapped cleanly inside the plane (a valid subspace). Shift that exact same plane slightly off the origin (**rose plane**) and $\mathbf{0}$ is outside—so adding or scaling bursts right off the sheet. Stage 2 proves the **3-Step Subspace Test** cleanly before we test any examples.`,
        visualCaption:
          'The emerald plane contains the origin 0 (a subspace); the parallel rose plane misses 0, so u + v and k·u leave it (not a subspace).',
        takeaway:
          'Inside R³, the only possible subspaces are {0}, lines through 0, planes through 0, and all of R³—every shifted shape, curve, or inequality fence fails closure.',
      },
      stage2Theory: {
        sourcePdf: 'ch4-vector-spaces-subspaces.pdf (§4.2, pp. 191–195, 198–200)',
        items: [
          {
            badge: 'Definition 1 & Theorem 4.2.1 (§4.2, pp. 191–192)',
            title: 'Subspace & Why 8 of the 10 Axioms Come Free (The 3-Step Subspace Test)',
            formalStatement: String.raw`A subset $W$ of a known vector space $V$ is a **subspace** of $V$ if $W$ is itself a vector space under the **same** addition and scalar multiplication defined on $V$.

Why do **8 of the 10 axioms** require zero separate proof once $W$ passes closure?
- **6 Algebraic Laws Automatic (Axioms 2, 3, 7, 8, 9, 10):** Commutativity, associativity, distributivity, and $1\mathbf{u}=\mathbf{u}$ ALREADY hold for every vector in the surrounding room $V$, so they are automatically inherited by every subset $W \subseteq V$.
- **2 Existence Laws Free from Scaling (Axioms 4 & 5):** Once $W$ is nonempty ($\mathbf{0} \in W$) and closed under scalar multiplication (**Axiom 6**), setting $k = 0$ puts $0\mathbf{u} = \mathbf{0} \in W$ (**Axiom 4**) and setting $k = -1$ puts $(-1)\mathbf{u} = -\mathbf{u} \in W$ (**Axiom 5**).

**Theorem 4.2.1 (3-Step Subspace Test):** Therefore, $W \subseteq V$ is a subspace if and only if all 3 conditions hold:`,
            math: String.raw`W \text{ is a subspace of } V \iff \begin{cases} 1.\; \mathbf{0} \in W & (\text{nonempty / contains zero vector}) \\ 2.\; \mathbf{u}, \mathbf{v} \in W \implies \mathbf{u} + \mathbf{v} \in W & (\text{Axiom 1: closed under } +) \\ 3.\; \mathbf{u} \in W,\; k \in \mathbb{R} \implies k\mathbf{u} \in W & (\text{Axiom 6: closed under scaling}) \end{cases}`,
            visualTranslation: String.raw`Step 1 ($\mathbf{0} \in W$) simultaneously proves $W$ is nonempty AND instantly kills every shifted plane or curve that misses the origin. Steps 2 and 3 guarantee vector addition and stretching/flipping stay trapped inside $W$ forever.`,
          },
          {
            badge: 'Table 1 (§4.2, p. 193) & Theorems 4.2.2, 4.2.4, 4.2.5',
            title: 'Complete Geometric Classification & Key Subspace Families',
            formalStatement: String.raw`**Complete List of ALL Subspaces (Table 1, p. 193):**
- **In $\mathbb{R}^2$:** $\{\mathbf{0}\}$, lines through the origin, and $\mathbb{R}^2$.
- **In $\mathbb{R}^3$:** $\{\mathbf{0}\}$, lines through the origin, planes through the origin, and $\mathbb{R}^3$.

**Key Subspace Theorems in §4.2:**
- **Theorem 4.2.2 (p. 195):** The **intersection** $W_1 \cap W_2 \cap \cdots \cap W_r$ of any collection of subspaces of $V$ is ALWAYS a subspace of $V$ *(whereas the union $W_1 \cup W_2$ is almost NEVER a subspace)*.
- **Theorems 4.2.4–4.2.5 (pp. 198–200):** The solution set of any **homogeneous** linear system $A\mathbf{x} = \mathbf{0}$ (the nullspace of $A$, i.e., all solutions to $A\mathbf{x} = \mathbf{0}$) is ALWAYS a subspace of $\mathbb{R}^n$.`,
            math: String.raw`\{\mathbf{x} \in \mathbb{R}^n : A\mathbf{x} = \mathbf{0}\} \text{ is ALWAYS a subspace;} \qquad \{\mathbf{x} : A\mathbf{x} = \mathbf{b}\}\; (\mathbf{b} \neq \mathbf{0}) \text{ is NEVER a subspace.}`,
            visualTranslation: String.raw`Every homogeneous equation like $a - 2c = 0$ or $\mathbf{y}\cdot\mathbf{x} = 0$ is literally $A\mathbf{x} = \mathbf{0}$—so it passes through the origin and stays closed forever. Meanwhile, any nonzero RHS constant ($a - 2c = 1$) shifts off the origin and immediately fails.`,
          },
          {
            badge: 'Examples 5–10 (§4.2, pp. 193–194)',
            title: 'Matrix & Function Subspaces vs. Classic Non-Subspaces',
            formalStatement: String.raw`- **Subspaces of $M_{nn}$:** Symmetric ($A^T=A$), skew-symmetric ($A^T=-A$), diagonal, upper/lower triangular, trace-zero ($\operatorname{tr}(A)=0$), and matrices commuting with fixed $B$ ($AB=BA$).
- **NOT subspaces of $M_{nn}$:** Invertible matrices ($\det(A)\neq 0$ fails BOTH closure rules) and singular matrices ($\det(A)=0$ passes scaling yet FAILS addition).
- **Function Hierarchy (Fig. 4.2.5):** $P_n \subset P_\infty \subset C^\infty \subset C^m \subset C^1 \subset C(-\infty,\infty) \subset F(-\infty,\infty)$. *(Exact-degree-$n$ polynomials are NOT a subspace because leading terms can cancel when added)*`,
            visualTranslation: String.raw`Whenever a condition is **linear and equals $0$** (like $p(1)=0$, $\operatorname{tr}(A)=0$, $A^T = A$), it forms a subspace. Whenever a condition uses **$\det$, $\neq 0$, exact degree, or $\ge 0$**, be on high alert—it almost always breaks closure.`,
          },
        ],
        examRadar: [
          {
            trapTitle: 'Pitfall #1: ab ≥ 0 Passes Scalar Mult Yet Fails Addition',
            detail: String.raw`In $W = \{(a,b,c) : ab \ge 0\}$, scaling $(a,b,c)$ by ANY $k \in \mathbb{R}$ gives $(ka)(kb) = k^2(ab) \ge 0$ (even for negative $k$). Yet adding Q1 vector $(2, 1, 0)$ to Q3 vector $(-1, -2, 0)$ yields $(1, -1, 0)$ with $ab = -1 < 0$.`,
          },
          {
            trapTitle: 'Pitfall #2: c ≥ 0 Passes Addition Yet Fails Negative Scalars',
            detail: String.raw`**Anton Ex. 4:** Adding $c_1 \ge 0$ and $c_2 \ge 0$ always stays $\ge 0$, yet multiplying $(0, 0, 1) \in W$ by $k = -1$ drops to $(0, 0, -1) \notin W$.`,
          },
          {
            trapTitle: 'Pitfall #3: Rational Coefficients in a Real Vector Space (Ex. 4.2 #3c)',
            detail: String.raw`**Anton Ex. 4.2 #3(c):** Polynomials with *rational* coefficients are NOT a subspace of the real vector space $P_3$. Why? Because scalar $k$ can be **ANY real number**, such as $k = \sqrt{2}$, turning $1$ into irrational $\sqrt{2}$.`,
          },
          {
            trapTitle: 'Pitfall #4: Intersection ✓ vs. Union ✗',
            detail: String.raw`The **intersection** of two subspaces is ALWAYS a subspace (Theorem 4.2.2), whereas the **union** (e.g., $x$-axis $\cup$ $y$-axis in $\mathbb{R}^2$) fails addition: $(1,0) + (0,1) = (1,1)$ lies on neither axis.`,
          },
        ],
      },
      stage3Walkthrough1: {
        title: 'Applying the 3-Step Subspace Test: Plane Through 0 vs. Shifted Plane in R³',
        sourceRef: 'Anton §4.2 Examples 1 & 3',
        difficulty: 'Foundational',
        problemStatement: String.raw`Use **Theorem 4.2.1 (the 3-Step Subspace Test)** from Stage 2 to prove that $W = \{(a, b, c) \in \mathbb{R}^3 : a - 2c = 0\}$ is a subspace of $\mathbb{R}^3$, and contrast it step-by-step against the shifted plane $W_{\text{shift}} = \{(a, b, c) \in \mathbb{R}^3 : a - 2c = 1\}$.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Identify the Membership Rule of W',
            narration: String.raw`A vector $(a, b, c) \in \mathbb{R}^3$ belongs to $W$ if and only if its first coordinate equals twice its third coordinate ($a = 2c$, with $b$ completely free). Geometrically, this is a slanted plane in $\mathbb{R}^3$.`,
            algebra: String.raw`(a, b, c) \in W \iff a - 2c = 0 \iff a = 2c`,
            visualCue: 'Rendering the slanted emerald plane a - 2c = 0 in 3D space.',
          },
          {
            stepNumber: 2,
            title: 'Subspace Step 1: Verify W Is Nonempty (Check 0 ∈ W)',
            narration: String.raw`Plug the zero vector of $\mathbb{R}^3$, namely $\mathbf{0} = (0, 0, 0)$, into the defining equation $a - 2c = 0$:`,
            algebra: String.raw`0 - 2(0) = 0 \implies \mathbf{0} = (0, 0, 0) \in W \;\checkmark \quad (\text{so } W \neq \emptyset)`,
            visualCue: 'Origin point (0, 0, 0) lies directly on the plane.',
            qa: {
              id: 'qa-27-s2',
              studentName: 'Liam',
              studentInitials: 'LM',
              avatarColor: 'rose',
              question: String.raw`Why must we always check $\mathbf{0} \in W$ (that $W$ is nonempty) before testing addition and scalar multiplication?`,
              answer: String.raw`Because the empty set $\emptyset$ has no elements to break Steps 2 or 3—yet $\emptyset$ has no zero vector so it is NEVER a subspace. Checking $\mathbf{0} \in W$ proves nonemptiness AND kills shifted sets in 1 second.`,
            },
          },
          {
            stepNumber: 3,
            title: 'Closure Step 2: Test Addition (u, v ∈ W ⇒ u + v ∈ W)',
            narration: String.raw`Let $\mathbf{u} = (a_1, b_1, c_1) \in W$ and $\mathbf{v} = (a_2, b_2, c_2) \in W$ be **arbitrary** vectors in $W$ (so $a_1 - 2c_1 = 0$ and $a_2 - 2c_2 = 0$). Compute $\mathbf{u} + \mathbf{v} = (a_1+a_2,\; b_1+b_2,\; c_1+c_2)$ and test the rule:`,
            algebra: String.raw`(a_1 + a_2) - 2(c_1 + c_2) = (a_1 - 2c_1) + (a_2 - 2c_2) = 0 + 0 = 0 \implies \mathbf{u} + \mathbf{v} \in W \;\checkmark`,
            visualCue: 'Drawing u = (2, 1, 1), v = (-2, 1.5, -1), and their sum u + v = (0, 2.5, 0) staying flat IN the emerald plane',
          },
          {
            stepNumber: 4,
            title: 'Closure Step 3: Test Scalar Multiplication (k ∈ R, u ∈ W ⇒ ku ∈ W)',
            narration: String.raw`Let $k \in \mathbb{R}$ be **any** real scalar (positive, zero, OR negative) and $\mathbf{u} = (a, b, c) \in W$ (so $a - 2c = 0$). Check $k\mathbf{u} = (ka, kb, kc)$:`,
            algebra: String.raw`(ka) - 2(kc) = k(a - 2c) = k(0) = 0 \implies k\mathbf{u} \in W \;\checkmark \quad \therefore W \text{ IS a subspace of }\mathbb{R}^3.`,
            visualCue: 'Scaling u by k = -1.5 produces amber (-3, -1.5, -1.5) reversing through 0 and staying locked IN the plane',
          },
          {
            stepNumber: 5,
            title: 'Contrast: Shift to a - 2c = 1 and Watch ALL 3 Steps Shatter',
            narration: String.raw`Now watch what happens when we change $0$ to $1$ ($W_{\text{shift}}: a - 2c = 1$):
1. $\mathbf{0} = (0,0,0)$ gives $0 - 0 = 0 \neq 1 \implies \mathbf{0} \notin W_{\text{shift}}$ (**FAIL**).
2. Addition: $(1,1,0) + (3,-1,1) = (4,0,1)$ has $4 - 2(1) = 2 \neq 1$ (**FAIL**).
3. Scaling: $(-1)(1,1,0) = (-1,-1,0)$ has $-1 - 0 = -1 \neq 1$ (**FAIL**).`,
            algebra: String.raw`W_{\text{shift}} = \{(a, b, c) : a - 2c = 1\} \text{ fails ALL 3 closure conditions — NOT a subspace.}`,
            visualCue: 'Switching 3D scene to shifted rose plane a - 2c = 1: origin misses and u+v, -u burst straight off the sheet',
            qa: {
              id: 'qa-27-s5',
              studentName: 'Chloe',
              studentInitials: 'CH',
              avatarColor: 'emerald',
              question: String.raw`Wait: to prove $W$ IS a subspace we had to use general letters $(a_1, b_1, c_1)$, whereas to prove $W_{\text{shift}}$ is NOT a subspace we just gave concrete numbers like $(1, 1, 0)$?`,
              answer: String.raw`Exactly. Proving "for all vectors" requires general algebraic letters; disproving "for all vectors" only takes one concrete numeric counterexample.`,
            },
          },
        ],
        finalSummary: String.raw`Every homogeneous linear equation ($a - 2c = 0$, $\mathbf{y}\cdot\mathbf{x} = 0$, $b = a + c$) passes all 3 closure checks cleanly; adding any nonzero constant breaks all three.`,
      },
      stage4Walkthrough2: {
        title: 'Classifying Closure Across Five Subsets of ℝ³ and M₂₂',
        sourceRef: 'Anton §4.2 Examples 4, 6 & Ex. 2',
        difficulty: 'Advanced',
        problemStatement: String.raw`Classify the exact closure status (closed under addition? closed under scalar mult? valid subspace?) for five representative subsets of $\mathbb{R}^3$ and $M_{22}$:
1. $W_1 = \{(a, b, 1)\}$, $\quad$ 2. $W_2 = \{(a, b, c) : c \ge 0\}$, $\quad$ 3. $W_3 = \{(a, b, c) : ab \ge 0\}$,
4. $W_4 = \{\mathbf{x} \in \mathbb{R}^3 : \mathbf{y}\cdot\mathbf{x} = 0\}$ (fixed $\mathbf{y}$), $\quad$ 5. $S = \{A \in M_{22} : \det(A) = 0\}$ vs. $G = \{A \in M_{22} : \det(A) \neq 0\}$.`,
        steps: [
          {
            stepNumber: 1,
            title: 'W₁ = {(a, b, 1)}: Fails Both Addition & Scalar Multiplication',
            narration: String.raw`Immediately $(0, 0, 0) \notin W_1$ since $0 \neq 1$. Check both closure rules explicitly (multiple-choice questions often ask which rules fail):
- Addition: $(1, 0, 1) + (0, 1, 1) = (1, 1, \mathbf{2}) \notin W_1$ (**FAILS $+$**).
- Scaling: $2(1, 0, 1) = (2, 0, \mathbf{2}) \notin W_1$ (**FAILS scalar mult.**).`,
            algebra: String.raw`W_1 = \{(a, b, 1)\}:\quad \text{Add: FAIL} \;\;|\;\; \text{Scale: FAIL} \;\;|\;\; \text{Subspace: NO}`,
          },
          {
            stepNumber: 2,
            title: 'W₂ = {(a, b, c) : c ≥ 0}: Passes Addition, Fails Negative Scalars',
            narration: String.raw`First, $\mathbf{0} = (0,0,0) \in W_2$ since $0 \ge 0$. Second, if $c_1 \ge 0$ and $c_2 \ge 0$, then $c_1 + c_2 \ge 0$ (**CLOSED under $+$**). Third, test a **negative scalar** $k = -1$ on $\mathbf{u} = (0, 0, 1) \in W_2$:`,
            algebra: String.raw`(-1)(0, 0, 1) = (0, 0, -1) \notin W_2 \implies \text{Add: PASS} \;\;|\;\; \text{Scale: FAIL} \;\;|\;\; \text{Subspace: NO}`,
          },
          {
            stepNumber: 3,
            title: 'W₃ = {(a, b, c) : ab ≥ 0}: Passes ALL Scalars, Fails Addition',
            narration: String.raw`This is the most commonly missed case. Check scalar multiplication FIRST: for ANY $k \in \mathbb{R}$ (positive, zero, or negative), $(ka)(kb) = k^2(ab) \ge 0$ because $k^2 \ge 0$ and $ab \ge 0$ (**CLOSED under scalar mult.**). Now break addition by adding a Q1 vector to a Q3 vector:`,
            algebra: String.raw`\mathbf{u} = (2, 1, 0) \in W_3,\;\; \mathbf{v} = (-1, -2, 0) \in W_3 \implies \mathbf{u} + \mathbf{v} = (1, -1, 0),\;\; (1)(-1) = -1 < 0 \notin W_3`,
            qa: {
              id: 'qa-27-m3',
              studentName: 'Priya',
              studentInitials: 'PR',
              avatarColor: 'amber',
              question: String.raw`Could I also use $\mathbf{u} = (1, 0, 0)$ and $\mathbf{v} = (0, -1, 0)$ to break $ab \ge 0$?`,
              answer: String.raw`Yes, that is even simpler: $(1)(0) = 0 \ge 0$ and $(0)(-1) = 0 \ge 0$, while $(1,0,0) + (0,-1,0) = (1, -1, 0)$ gives $(1)(-1) = -1 < 0$.`,
            },
          },
          {
            stepNumber: 4,
            title: 'W₄ = {x : y · x = 0} & Matrix Determinant Sets in M₂₂ (Anton Ex. 4.2 #2b & Ex. 6)',
            narration: String.raw`- **$W_4 = \{\mathbf{x} : \mathbf{y}\cdot\mathbf{x} = 0\}$:** $\mathbf{y}\cdot\mathbf{0} = 0$, $\mathbf{y}\cdot(\mathbf{u}+\mathbf{v}) = 0+0 = 0$, $\mathbf{y}\cdot(k\mathbf{u}) = k(0) = 0 \implies$ **VALID SUBSPACE.**
- **Singular matrices $S = \{\det(A) = 0\}$ in $M_{22}$:** Passes scaling ($\det(kA) = k^2\det(A) = 0$), yet **FAILS addition**.
- **Invertible matrices $G = \{\det(A) \neq 0\}$ in $M_{22}$:** Fails BOTH ($0\cdot I_2 = 0$, and $I_2 + (-I_2) = 0$).`,
            algebra: String.raw`\det\!\begin{bmatrix} 1 & 0 \\ 0 & 0 \end{bmatrix} = 0,\;\; \det\!\begin{bmatrix} 0 & 0 \\ 0 & 1 \end{bmatrix} = 0, \quad \text{yet}\;\; \det\!\left(\begin{bmatrix} 1 & 0 \\ 0 & 0 \end{bmatrix} + \begin{bmatrix} 0 & 0 \\ 0 & 1 \end{bmatrix}\right) = \det(I_2) = 1 \neq 0`,
          },
        ],
        finalSummary: String.raw`Keep this 4-way classification table in mind: **Pass both** ($a-2c=0$, $\mathbf{y}\cdot\mathbf{x}=0$), **Pass $+$ only** ($c \ge 0$), **Pass scaling only** ($ab \ge 0$, $\det(A) = 0$), **Fail both** ($(a,b,1)$, $a-2c=1$, invertible matrices).`,
      },
      stage5Lab: {
        intro: String.raw`Test each candidate subset in the 3D Subspace Sandbox below; vectors turn rose whenever an operation leaves $W$.`,
        challenges: [
          {
            id: 'ch-27-1',
            title: 'Watch Q1 + Q3 Escape Into Q4 (ab ≥ 0)',
            instruction: String.raw`Select **Q1+Q3 Bowtie: ab ≥ 0**, slide $k$ from $+2.5$ to $-2.5$ (watch ` + "`k·u`" + String.raw`), and inspect ` + "`u + v`" + String.raw`.`,
            revealInsight: String.raw`No matter how negative $k$ gets, amber $k\mathbf{u}$ stays inside the blue bowtie (` + "`PASS`" + String.raw`), yet rose $\mathbf{u}+\mathbf{v}$ punches straight out into the empty space between quadrants (` + "`ESCAPED.`" + String.raw`).`,
          },
          {
            id: 'ch-27-2',
            title: 'Flip Upper Half-Space Below z = 0 (c ≥ 0)',
            instruction: String.raw`Select **Upper Half-Space: c ≥ 0**, start with $k = +1.5$, then drag $k$ past $0$ into negative values.`,
            revealInsight: String.raw`While $k \ge 0$, all three tests read green. The instant $k < 0$, $k\mathbf{u}$ plunges below the floor $z = 0$ and turns bright rose (` + "`ESCAPED.`" + String.raw`).`,
          },
          {
            id: 'ch-27-3',
            title: 'Verify Orthogonal Plane y · x = 0',
            instruction: String.raw`Select **Orthogonal Plane: y·x = 0** and test all combinations of $\mathbf{u}, \mathbf{v}$ and negative $k$.`,
            revealInsight: String.raw`Origin, $\mathbf{u}+\mathbf{v}$, and $k\mathbf{u}$ stay flat inside the emerald sheet for every single choice—confirming a genuine subspace of $\mathbb{R}^3$.`,
          },
        ],
      },
      quickRecall: [
        {
          id: 'qr-27-1',
          sourceRef: 'Anton §4.2',
          prompt: String.raw`Which of the following subsets of $\mathbb{R}^3$ is closed under **scalar multiplication**, yet **NOT** closed under vector addition?`,
          options: [
            { label: 'A', text: String.raw`$W = \{(a, b, 1) : a, b \in \mathbb{R}\}$` },
            { label: 'B', text: String.raw`$W = \{(a, b, c) : a - 2c = 0\}$` },
            { label: 'C', text: String.raw`$W = \{(a, b, c) : c \ge 0\}$` },
            { label: 'D', text: String.raw`$W = \{(a, b, c) : ab \ge 0\}$` },
            { label: 'E', text: String.raw`$W = \{\mathbf{x} \in \mathbb{R}^3 : \mathbf{y}\cdot\mathbf{x} = 0\}$ for a fixed $\mathbf{y}$` },
          ],
          correct: 'D',
          tag: 'Subspace Closure',
          hint: String.raw`Check $(ka)(kb) = k^2(ab) \ge 0$, then add $(1, 0, 0)$ and $(0, -1, 0)$.`,
          solution: String.raw`For $ab \ge 0$, $(ka)(kb) = k^2(ab) \ge 0$ holds for every real $k$, yet $(1,0,0)+(0,-1,0) = (1,-1,0)$ has $ab = -1 < 0$.`,
        },
        {
          id: 'qr-27-2',
          sourceRef: 'Anton §4.2 Ex. 2(b)',
          prompt: String.raw`Consider $W = \{A \in M_{22} : \det(A) = 0\}$ (all singular $2\times 2$ matrices). Which statement is TRUE?`,
          options: [
            { label: 'A', text: String.raw`$W$ is a subspace of $M_{22}$` },
            { label: 'B', text: String.raw`$W$ is closed under scalar multiplication, yet NOT closed under addition` },
            { label: 'C', text: String.raw`$W$ is closed under addition, yet NOT closed under scalar multiplication` },
            { label: 'D', text: String.raw`$W$ does not contain the zero matrix` },
            { label: 'E', text: String.raw`$W$ fails both addition and scalar multiplication` },
          ],
          correct: 'B',
          hint: String.raw`Compute $\det(kA) = k^2 \det(A)$, then add $\operatorname{diag}(1, 0)$ and $\operatorname{diag}(0, 1)$.`,
          solution: String.raw`$0_{2\times 2} \in W$, and $\det(kA) = k^2 \det(A) = 0$ (closed under scaling). Yet $\begin{bmatrix}1&0\\0&0\end{bmatrix} + \begin{bmatrix}0&0\\0&1\end{bmatrix} = I_2$ has $\det(I_2) = 1 \neq 0$, breaking addition.`,
        },
        {
          id: 'qr-27-3',
          sourceRef: 'Anton §4.2 Ex. 3(c)',
          prompt: String.raw`Which of the following subsets of the real vector space $P_3$ (polynomials of degree $\le 3$) is **NOT** a subspace of $P_3$?`,
          options: [
            { label: 'A', text: String.raw`Polynomials $a_0 + a_1 x + a_2 x^2 + a_3 x^3$ with $a_0 = 0$` },
            { label: 'B', text: String.raw`Polynomials with $a_0 + a_1 + a_2 + a_3 = 0$` },
            { label: 'C', text: String.raw`Polynomials whose coefficients $a_0, a_1, a_2, a_3$ are all rational numbers` },
            { label: 'D', text: String.raw`Polynomials of the form $a_0 + a_1 x$ ($a_0, a_1 \in \mathbb{R}$)` },
            { label: 'E', text: String.raw`The zero polynomial $\{0\}$` },
          ],
          correct: 'C',
          hint: String.raw`In a *real* vector space, what happens when you multiply $p(x) = 1$ by the real scalar $k = \sqrt{2}$?`,
          solution: String.raw`Options A ($p(0)=0$), B ($p(1)=0$), D ($P_1 \subset P_3$), and E are all subspaces. Option **C** fails real scalar multiplication: $p(x) = 1$ has rational coefficients, yet $\sqrt{2}\cdot 1 = \sqrt{2}$ is irrational.`,
        },
        {
          id: 'qr-27-4',
          sourceRef: 'Anton §4.2 Ex. 1',
          prompt: String.raw`Among the following subsets of $\mathbb{R}^3$, which ONE is **NOT** a subspace of $\mathbb{R}^3$?`,
          options: [
            { label: 'A', text: String.raw`All vectors of the form $(a, 0, 0)$` },
            { label: 'B', text: String.raw`All vectors of the form $(a, b, c)$ where $b = a + c$` },
            { label: 'C', text: String.raw`All vectors of the form $(a, b, 0)$` },
            { label: 'D', text: String.raw`All vectors of the form $(a, b, c)$ where $b = a + c + 1$` },
            { label: 'E', text: String.raw`$\{(0, 0, 0)\}$` },
          ],
          correct: 'D',
          hint: String.raw`Test $\mathbf{0} = (0, 0, 0)$ in every option.`,
          solution: String.raw`In **D**, plugging $(0, 0, 0)$ into $b = a + c + 1$ gives $0 = 1$ (false), so $\mathbf{0} \notin W$. All other sets pass through the origin and are homogeneous linear subspaces.`,
        },
      ],
    },
  ],
  summary: {
    unitId: 'unit-4',
    title: 'Unit 4 Summary: Real Vector Spaces & Subspaces',
    subtitle: 'Consolidate Anton §4.1 (the 10 Vector Space Axioms) and §4.2 (the 3-Step Subspace Closure Shortcut).',
    cheatSheet: [
      {
        heading: 'Real Vector Spaces & 10 Axioms (§4.1)',
        formula: String.raw`\mathbf{u} \oplus \mathbf{0}_V = \mathbf{u}, \qquad \mathbf{u} \oplus (-\mathbf{u}) = \mathbf{0}_V, \qquad (-1)\odot\mathbf{u} = -\mathbf{u}`,
        points: [
          String.raw`Always verify closure (A1, A6) and solve for $\mathbf{0}_V$ FIRST before solving for $-\mathbf{u}$.`,
          String.raw`Fast failure triage: check A10 ($1\odot\mathbf{u}=\mathbf{u}$), then A1/A6, then A8/A7 distributivity.`,
          String.raw`Theorem 4.1.1: $0\mathbf{u}=\mathbf{0}$, $k\mathbf{0}=\mathbf{0}$, $(-1)\mathbf{u}=-\mathbf{u}$, and $k\mathbf{u}=\mathbf{0} \implies k=0$ or $\mathbf{u}=\mathbf{0}$.`,
        ],
      },
      {
        heading: 'Subspaces & 3-Step Closure (§4.2)',
        formula: String.raw`(1)\; \mathbf{0}\in W, \qquad (2)\; \mathbf{u}+\mathbf{v} \in W, \qquad (3)\; k\mathbf{u} \in W`,
        points: [
          String.raw`Only subspaces of $\mathbb{R}^3$: $\{\mathbf{0}\}$, lines through $\mathbf{0}$, planes through $\mathbf{0}$, and $\mathbb{R}^3$.`,
          String.raw`Solution sets of $A\mathbf{x}=\mathbf{0}$ and intersections $W_1 \cap W_2$ are ALWAYS subspaces; $A\mathbf{x}=\mathbf{b}$ ($\mathbf{b}\neq\mathbf{0}$) and unions are NOT.`,
          String.raw`Watch the 4 closure classes: $c \ge 0$ (add only), $ab \ge 0$ & $\det(A)=0$ (scale only), shifted planes & $\det(A)\neq 0$ (neither).`,
        ],
      },
    ],
    mcqs: [
      {
        id: 'u4-sum-1',
        sourceRef: 'Anton §4.1 Ex. 8',
        prompt: String.raw`Let $V = \{(x, y) : x > 0, y > 0\}$ with $\mathbf{u}\oplus\mathbf{v} = (u_1 v_1,\; u_2 v_2)$ and $k\odot\mathbf{u} = (u_1^k,\; u_2^k)$. What are $\mathbf{0}_V$ and $-(2, 5)$?`,
        options: [
          { label: 'A', text: String.raw`$\mathbf{0}_V = (0, 0)$, inverse $(-2, -5)$` },
          { label: 'B', text: String.raw`$\mathbf{0}_V = (1, 1)$, inverse $(1/2,\; 1/5)$` },
          { label: 'C', text: String.raw`$\mathbf{0}_V = (1, 0)$, inverse $(1/2,\; -5)$` },
          { label: 'D', text: String.raw`$\mathbf{0}_V = (1, 1)$, inverse $(-2, -5)$` },
          { label: 'E', text: String.raw`No zero vector exists` },
        ],
        correct: 'B',
        hint: String.raw`Both coordinates use multiplication, so solve $(u_1 e_1, u_2 e_2) = (u_1, u_2)$.`,
        solution: String.raw`$(u_1 e_1, u_2 e_2) = (u_1, u_2) \implies \mathbf{0}_V = (1, 1)$. Solving $(2x_1, 5x_2) = (1, 1)$ gives $-(2, 5) = (1/2, 1/5)$.`,
      },
      {
        id: 'u4-sum-2',
        sourceRef: 'Anton §4.2',
        prompt: String.raw`Which of the following subsets of $\mathbb{R}^3$ are **subspaces**?
**(I)** $W_1 = \{(a, b, c) : a - 2c = 0\}$
**(II)** $W_2 = \{(a, b, c) : a - 2c = 1\}$
**(III)** $W_3 = \{\mathbf{x} \in \mathbb{R}^3 : \mathbf{y}\cdot\mathbf{x} = 0\}$ for a fixed $\mathbf{y} \in \mathbb{R}^3$`,
        options: [
          { label: 'A', text: String.raw`(I) only` },
          { label: 'B', text: String.raw`(I) and (II) only` },
          { label: 'C', text: String.raw`(I) and (III) only` },
          { label: 'D', text: String.raw`(III) only` },
          { label: 'E', text: String.raw`All three` },
        ],
        correct: 'C',
        tag: 'Subspace Classification',
        hint: String.raw`Check whether $\mathbf{0} = (0, 0, 0)$ satisfies each equation.`,
        solution: String.raw`(I) and (III) are homogeneous linear conditions passing through $\mathbf{0}$ and closed under both addition and scalar multiplication. (II) fails $\mathbf{0} \notin W_2$.`,
      },
      {
        id: 'u4-sum-3',
        sourceRef: 'Anton §4.2 Ex. 2(g)',
        prompt: String.raw`Fix a $2\times 2$ matrix $B$, and let $W = \{A \in M_{22} : AB = BA\}$ (all matrices that commute with $B$). Is $W$ a subspace of $M_{22}$?`,
        options: [
          { label: 'A', text: String.raw`Yes, because $0B = B0$ and matrix multiplication distributes over addition and scalars` },
          { label: 'B', text: String.raw`No, because matrix multiplication is not commutative in general` },
          { label: 'C', text: String.raw`No, because $W$ is not closed under addition` },
          { label: 'D', text: String.raw`Only when $B = I_2$` },
          { label: 'E', text: String.raw`Only when $B$ is invertible` },
        ],
        correct: 'A',
        hint: String.raw`Apply Theorem 4.2.1 directly to $A_1 B = B A_1$ and $A_2 B = B A_2$.`,
        solution: String.raw`Check all 3 steps: (1) $0B = 0 = B0 \implies 0 \in W$; (2) $(A_1 + A_2)B = A_1 B + A_2 B = B A_1 + B A_2 = B(A_1 + A_2) \implies A_1 + A_2 \in W$; (3) $(kA)B = k(AB) = k(BA) = B(kA) \implies kA \in W$. Always a subspace.`,
      },
      {
        id: 'u4-sum-4',
        sourceRef: 'Anton §4.2 Ex. 10',
        prompt: String.raw`Why is the set of all polynomials of **exact degree 2** ($ax^2 + bx + c$ with $a \neq 0$) NOT a subspace of $P_2$?`,
        options: [
          { label: 'A', text: String.raw`It is closed under addition, yet fails scalar multiplication only` },
          { label: 'B', text: String.raw`It fails BOTH addition (e.g., $(1+2x+3x^2) + (5+7x-3x^2) = 6+9x$ has degree 1) AND scalar multiplication ($0\cdot p(x) = 0$ has degree 0)` },
          { label: 'C', text: String.raw`Multiplying two quadratics gives degree 4` },
          { label: 'D', text: String.raw`It IS a subspace of $P_2$` },
          { label: 'E', text: String.raw`Polynomials cannot form a vector space` },
        ],
        correct: 'B',
        hint: String.raw`Add two quadratics with opposite $x^2$ coefficients, and check the zero polynomial.`,
        solution: String.raw`Anton §4.2 Example 10: $(1+2x+3x^2) + (5+7x-3x^2) = 6+9x$ drops to degree $1$ (fails addition), and multiplying by $k = 0$ gives $0$ (fails scalar mult. and misses the zero vector).`,
      },
      {
        id: 'u4-sum-5',
        sourceRef: 'Anton §4.1 TF(b)–(f)',
        prompt: String.raw`Which statement about real vector spaces (§4.1) is **TRUE**?`,
        options: [
          { label: 'A', text: String.raw`A vector space cannot contain only a single vector` },
          { label: 'B', text: String.raw`If $k\mathbf{u} = \mathbf{0}$, then $k$ MUST equal $0$` },
          { label: 'C', text: String.raw`In $F(-\infty, \infty)$, any function satisfying $f(0) = 0$ is a zero vector` },
          { label: 'D', text: String.raw`In EVERY real vector space $V$, $(-1)\mathbf{u} = -\mathbf{u}$ holds for all $\mathbf{u} \in V$` },
          { label: 'E', text: String.raw`The positive real numbers with *standard* addition and multiplication form a real vector space` },
        ],
        correct: 'D',
        hint: String.raw`Review Theorem 4.1.1(c) and the §4.1 True/False traps.`,
        solution: String.raw`By Theorem 4.1.1(c), $(-1)\mathbf{u} = -\mathbf{u}$ holds in EVERY vector space (D is TRUE). A fails on $\{\mathbf{0}\}$, B fails when $\mathbf{u} = \mathbf{0}$, C fails because $f(x)$ must be $0$ for *all* $x$, and E fails closure under negative scalars.`,
      },
      {
        id: 'u4-sum-6',
        sourceRef: 'Anton §4.2 Thm 4.2.2 & Remark',
        prompt: String.raw`Let $W_1$ and $W_2$ be subspaces of $\mathbb{R}^3$, and let $A\mathbf{x} = \mathbf{b}$ be a consistent linear system with $\mathbf{b} \neq \mathbf{0}$. Which statement is ALWAYS true?`,
        options: [
          { label: 'A', text: String.raw`$W_1 \cap W_2$ is a subspace of $\mathbb{R}^3$, while the solution set of $A\mathbf{x} = \mathbf{b}$ is NEVER a subspace` },
          { label: 'B', text: String.raw`$W_1 \cup W_2$ is always a subspace of $\mathbb{R}^3$` },
          { label: 'C', text: String.raw`The solution set of $A\mathbf{x} = \mathbf{b}$ is always a subspace of $\mathbb{R}^3$` },
          { label: 'D', text: String.raw`$W_1 \cap W_2$ can be empty` },
          { label: 'E', text: String.raw`Neither $W_1 \cap W_2$ nor $W_1 \cup W_2$ is ever a subspace` },
        ],
        correct: 'A',
        hint: String.raw`Recall Theorem 4.2.2 (intersections of subspaces) and Remark on p. 199 (nonhomogeneous systems).`,
        solution: String.raw`By Theorem 4.2.2, $W_1 \cap W_2$ always contains $\mathbf{0}$ and is always a subspace. Meanwhile, for $\mathbf{b} \neq \mathbf{0}$, $A\mathbf{0} = \mathbf{0} \neq \mathbf{b}$, so the solution set of $A\mathbf{x} = \mathbf{b}$ never contains $\mathbf{0}$ and is NEVER a subspace.`,
      },
    ],
  },
};
