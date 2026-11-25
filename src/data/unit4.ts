import { UnitData } from '../types/curriculum';

export const UNIT_4: UnitData = {
  id: 'unit-4',
  number: 4,
  title: 'Real Vector Spaces & Subspaces',
  shortTitle: 'Vector Spaces & Subspaces',
  sections: '§4.1–4.2',
  accent: 'amber',
  lectures: [
    {
      id: 'lec-26',
      unitId: 'unit-4',
      numberLabel: 'Lecture 26',
      sectionRef: '§4.1',
      referencePdf: 'ch4-vector-spaces-subspaces.pdf (§4.1, pp. 183–191)',
      title: 'Real Vector Spaces & the 10 Axioms',
      bigIdea:
        'A real vector space is ANY nonempty set with addition (⊕) and scalar multiplication (⊙) obeying Anton’s 10 algebraic axioms—even when the objects are matrices, functions, or positive pairs whose zero vector is (1, 0) instead of (0, 0)!',
      visualizerId: 'axiom-tester',
      stage1Hook: {
        question: String.raw`What do arrows in $\mathbb{R}^3$, $2\times 2$ matrices, continuous sound waves, polynomials, and the positive half-plane $\{(u_1, u_2) : u_1 > 0\}$ with $\mathbf{u}\oplus\mathbf{v} = (u_1 v_1, u_2 + v_2)$ ALL have in common?`,
        narrative: String.raw`In Chapter 3, we studied arrows in $\mathbb{R}^n$. Yet in engineering and physics, we add and scale **functions** (superposition of waves), **matrices** (quantum states), and **polynomials** (signal filters) using the exact same rules of algebra!

Mathematicians asked: *what is the minimal checklist of rules that guarantees all of linear algebra still works?* The answer is **Anton's 10 Vector Space Axioms**!

Look at the warped half-plane below: $V = \{(u_1, u_2) : u_1 > 0\}$. Notice the usual origin $(0, 0)$ is literally **banned** (inside the red forbidden zone $u_1 \le 0$)! Yet if we redefine addition to *multiply* the first coordinate ($\mathbf{u}\oplus\mathbf{v} = (u_1 v_1, u_2 + v_2)$), the point **$(1, 0)$** magically takes over as the brand-new zero vector $\mathbf{0}_V$, and $(1/u_1, -u_2)$ becomes the exact opposite $-\mathbf{u}$—passing all 10 axioms!`,
        visualCaption:
          'In V = {(u₁, u₂) : u₁ > 0} with (u₁v₁, u₂ + v₂), the red half-plane u₁ ≤ 0 is off-limits—so (1, 0) glows as the true zero vector 0_V and (1/u₁, -u₂) pulls u right back to 0_V!',
        takeaway:
          'Never assume 0_V = (0, 0) or -u = (-u₁, -u₂)! In abstract vector spaces, the operations ⊕ and ⊙ decide everything.',
      },
      stage2Theory: {
        sourcePdf: 'ch4-vector-spaces-subspaces.pdf (§4.1, pp. 183–191)',
        items: [
          {
            badge: 'Definition 1 (§4.1, p. 184)',
            title: 'Real Vector Space & All 10 Axioms (Exact Anton Numbering)',
            formalStatement: String.raw`Let $V$ be a **nonempty** set of objects with two operations: addition ($\mathbf{u} + \mathbf{v}$) and scalar multiplication ($k\mathbf{u}$ for $k \in \mathbb{R}$). $V$ is a **real vector space** if ALL 10 axioms hold for all $\mathbf{u}, \mathbf{v}, \mathbf{w} \in V$ and all $k, m \in \mathbb{R}$:`,
            bullets: [
              String.raw`**A1 (Closure under $+$):** If $\mathbf{u}, \mathbf{v} \in V$, then $\mathbf{u} + \mathbf{v} \in V$.`,
              String.raw`**A2 (Commutativity):** $\mathbf{u} + \mathbf{v} = \mathbf{v} + \mathbf{u}$.`,
              String.raw`**A3 (Associativity):** $\mathbf{u} + (\mathbf{v} + \mathbf{w}) = (\mathbf{u} + \mathbf{v}) + \mathbf{w}$.`,
              String.raw`**A4 (Zero vector):** There exists $\mathbf{0} \in V$ such that $\mathbf{0} + \mathbf{u} = \mathbf{u} + \mathbf{0} = \mathbf{u}$ for all $\mathbf{u} \in V$.`,
              String.raw`**A5 (Negatives):** For each $\mathbf{u} \in V$, there exists $-\mathbf{u} \in V$ such that $\mathbf{u} + (-\mathbf{u}) = (-\mathbf{u}) + \mathbf{u} = \mathbf{0}$.`,
              String.raw`**A6 (Closure under scalar mult.):** If $k \in \mathbb{R}$ and $\mathbf{u} \in V$, then $k\mathbf{u} \in V$.`,
              String.raw`**A7 (Distributivity over vectors):** $k(\mathbf{u} + \mathbf{v}) = k\mathbf{u} + k\mathbf{v}$.`,
              String.raw`**A8 (Distributivity over scalars):** $(k + m)\mathbf{u} = k\mathbf{u} + m\mathbf{u}$.`,
              String.raw`**A9 (Scalar associativity):** $k(m\mathbf{u}) = (km)\mathbf{u}$.`,
              String.raw`**A10 (Scalar identity):** $1\mathbf{u} = \mathbf{u}$.`,
            ],
            visualTranslation: String.raw`Think of the 10 axioms in two teams: **A1 & A6** make sure your operations never kick you out of the room $V$; **A2–A5** ensure addition behaves cleanly with an anchor $\mathbf{0}_V$ and undo buttons $-\mathbf{u}$; **A7–A10** lock scalar scaling cleanly to addition!`,
          },
          {
            badge: 'Theorem 4.1.1 (§4.1, p. 189)',
            title: 'Four Universal Consequences of the 10 Axioms',
            formalStatement: String.raw`Once ALL 10 axioms hold in a vector space $V$, then for every $\mathbf{u} \in V$ and scalar $k \in \mathbb{R}$:
**(a)** $0\mathbf{u} = \mathbf{0}$ $\quad$ **(b)** $k\mathbf{0} = \mathbf{0}$ $\quad$ **(c)** $(-1)\mathbf{u} = -\mathbf{u}$ $\quad$ **(d)** If $k\mathbf{u} = \mathbf{0}$, then $k = 0$ OR $\mathbf{u} = \mathbf{0}$.`,
            math: String.raw`0\odot\mathbf{u} = \mathbf{0}_V, \qquad k\odot\mathbf{0}_V = \mathbf{0}_V, \qquad (-1)\odot\mathbf{u} = -\mathbf{u}`,
            visualTranslation: String.raw`Look how cool Anton's Remark on p. 189 is: in the positive-number space where $k \odot u = u^k$ and $\mathbf{0}_V = 1$, Theorem 4.1.1(a) ($0\odot u = \mathbf{0}_V$) literally translates into the familiar exponent rule **$u^0 = 1$**!`,
          },
          {
            badge: 'Standard Gallery (§4.1 Examples 1–6)',
            title: 'Core Everyday Real Vector Spaces to Recognize Instantly',
            formalStatement: String.raw`Under standard componentwise/pointwise operations, ALL of the following are real vector spaces:
- $\{\mathbf{0}\}$ (the **zero vector space** — just 1 vector!), $\mathbb{R}^n$, $\mathbb{R}^\infty$ (infinite sequences),
- $M_{mn}$ (all $m \times n$ real matrices),
- $F(-\infty, \infty)$ (all real-valued functions, where $\mathbf{0}$ is the identically-zero function $f(x) = 0$ for ALL $x$),
- $P_n$ (polynomials of degree $\le n$).`,
            visualTranslation: String.raw`Don't confuse the zero vector in $F(-\infty, \infty)$ with a graph passing through $(0,0)$: $\sin(x)$ hits $(0,0)$, yet $\sin(x) \neq \mathbf{0}$ because the zero function must lie flat along the ENTIRE $x$-axis!`,
          },
        ],
        examRadar: [
          {
            trapTitle: 'Scantron Trap #1: Watch for Systems Passing 9/10 Axioms!',
            detail: String.raw`**Anton Ex. 7 & Ex. 4.1 #7:** $k\odot(u_1, u_2) = (ku_1, 0)$ passes A1–A9 and fails **ONLY A10** ($1\odot\mathbf{u} \neq \mathbf{u}$)! Meanwhile $k\odot(x,y,z) = (k^2 x, k^2 y, k^2 z)$ passes A1–A7, A9, AND A10 ($1^2 = 1$), failing **ONLY A8** ($(k+m)^2 \neq k^2 + m^2$)!`,
          },
          {
            trapTitle: 'Scantron Trap #2: Always Find 0_V FIRST Before Finding -u!',
            detail: String.raw`**Authentic Exam Problem #9:** In $V = \{(u_1, u_2) : u_1 > 0\}$ with $(u_1 v_1, u_2 + v_2)$, you MUST solve $\mathbf{u}\oplus\mathbf{0}_V = \mathbf{u} \implies \mathbf{0}_V = (1, 0)$ FIRST, then solve $\mathbf{u}\oplus(-\mathbf{u}) = (1, 0) \implies -\mathbf{u} = (1/u_1, -u_2)$!`,
          },
          {
            trapTitle: 'Scantron Trap #3: Anton §4.1 True/False Traps (p. 191)',
            detail: String.raw`• "Every vector space has infinitely many vectors" → **FALSE!** ($V = \{\mathbf{0}\}$ has 1 vector!)
• "If $k\mathbf{u} = \mathbf{0}$, then $k = 0$" → **FALSE!** ($\mathbf{u}$ could be $\mathbf{0}$!)
• "Positive reals under *standard* operations form a vector space" → **FALSE!** ($-1 \cdot u < 0$ breaks closure A6!)`,
          },
          {
            trapTitle: 'Scantron Trap #4: Zero Function vs. f(0) = 0 (§4.1 TF(f))',
            detail: String.raw`In $F(-\infty, \infty)$, a function satisfying $f(0) = 0$ is NOT the zero vector! The zero vector must satisfy $f(x) = 0$ for **every** $x \in (-\infty, \infty)$.`,
          },
        ],
      },
      stage3Walkthrough1: {
        title: 'Verifying a Non-Standard Vector Space & Finding 0_V and -u',
        sourceRef: 'Anton §4.1 Example 8 (p. 188) & Authentic Exam Problem #9',
        difficulty: 'Foundational',
        problemStatement: String.raw`Consider the set $V = \{(u_1, u_2) \in \mathbb{R}^2 : u_1 > 0\}$ equipped with non-standard operations:
$$\mathbf{u}\oplus\mathbf{v} = (u_1 v_1,\; u_2 + v_2), \qquad k\odot\mathbf{u} = (u_1^k,\; k u_2).$$
Verify closure, find the zero vector $\mathbf{0}_V$, find the additive inverse $-\mathbf{u}$, and verify the key distributive and identity axioms.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Step 1 (Anton 4-Step Box): Inspect the Domain V = {u₁ > 0}',
            narration: String.raw`Notice our set $V$ is the strict open right half-plane where the first coordinate $u_1$ is strictly positive ($u_1 > 0$), while $u_2$ can be any real number. Immediately note that the usual origin $(0, 0)$ is **NOT even inside $V$**!`,
            algebra: String.raw`V = \{(u_1, u_2) \in \mathbb{R}^2 : u_1 > 0\} \qquad \bigl((0, 0) \notin V!\bigr)`,
            visualCue: 'Shading valid open half-plane u₁ > 0 (emerald) vs. forbidden zone u₁ ≤ 0 (rose containing (0,0)).',
          },
          {
            stepNumber: 2,
            title: 'Verify Closure Axioms A1 & A6 (Never Leave V!)',
            narration: String.raw`Take any $\mathbf{u} = (u_1, u_2)$ and $\mathbf{v} = (v_1, v_2)$ in $V$ (so $u_1 > 0, v_1 > 0$) and any real scalar $k \in \mathbb{R}$:
- Product of two positive numbers is positive: $u_1 v_1 > 0 \implies \mathbf{u}\oplus\mathbf{v} \in V$ (**A1 PASS**).
- Any real power of a positive number is positive: $u_1^k > 0$ (even for $k = -2$ or $k = 0$!) $\implies k\odot\mathbf{u} \in V$ (**A6 PASS**).`,
            algebra: String.raw`(2, 1.5) \oplus (1.5, -1) = (2\cdot 1.5,\; 1.5 - 1) = (3,\; 0.5) \in V \;\checkmark`,
            visualCue: 'Plotting u = (2, 1.5), v = (1.5, -1), and their non-standard sum u ⊕ v = (3, 0.5) staying cleanly inside V!',
          },
          {
            stepNumber: 3,
            title: 'Derive the Custom Zero Vector 0_V (Axiom A4)',
            narration: String.raw`We need a single fixed vector $\mathbf{0}_V = (e_1, e_2) \in V$ such that $\mathbf{u} \oplus (e_1, e_2) = \mathbf{u}$ for EVERY $\mathbf{u} \in V$. Match both components:`,
            algebra: String.raw`(u_1 e_1,\; u_2 + e_2) = (u_1,\; u_2) \implies \begin{cases} u_1 e_1 = u_1 \implies e_1 = 1 \; (\text{since } u_1 > 0) \\ u_2 + e_2 = u_2 \implies e_2 = 0 \end{cases} \implies \mathbf{0}_V = (1, 0) \in V`,
            visualCue: 'Illuminating 0_V = (1, 0) in gold — confirming u ⊕ (1, 0) leaves u untouched!',
            qa: {
              id: 'qa-26-s3',
              studentName: 'Jasmine',
              studentInitials: 'JM',
              avatarColor: 'rose',
              question: String.raw`Wait—why did we have to check $(1, 0) \in V$ at the end?`,
              answer: String.raw`Axiom 4 requires $\mathbf{0}_V$ to actually **belong to $V$**! Here $e_1 = 1 > 0$, so $(1, 0) \in V$ passes! If $V$ had been $\{(u_1, u_2) : u_1 > 2\}$, then $1$ wouldn't be in $V$ and Axiom 4 would FAIL!`,
            },
          },
          {
            stepNumber: 4,
            title: 'Derive the Additive Inverse -u (Axiom A5 — Exam Q9!)',
            narration: String.raw`Given any $\mathbf{u} = (u_1, u_2) \in V$, solve $\mathbf{u} \oplus (x_1, x_2) = \mathbf{0}_V = (1, 0)$:`,
            algebra: String.raw`(u_1 x_1,\; u_2 + x_2) = (1, 0) \implies x_1 = \frac{1}{u_1},\;\; x_2 = -u_2 \implies -\mathbf{u} = \left(\frac{1}{u_1},\; -u_2\right) \in V`,
            visualCue: 'Plotting -u = (1/2, -1.5) pulling u = (2, 1.5) straight back to the gold origin 0_V = (1, 0)!',
            qa: {
              id: 'qa-26-s4',
              studentName: 'Tarek',
              studentInitials: 'TK',
              avatarColor: 'cyan',
              question: String.raw`Does Theorem 4.1.1(c), $(-1)\odot\mathbf{u} = -\mathbf{u}$, match our formula?`,
              answer: String.raw`YES! Plug $k = -1$ into $k\odot\mathbf{u} = (u_1^k, ku_2)$: $(-1)\odot(u_1, u_2) = (u_1^{-1}, -u_2) = (1/u_1, -u_2)$! Instant confirmation that our $-\mathbf{u}$ is 100% right!`,
            },
          },
          {
            stepNumber: 5,
            title: 'Verify Distributivity (A7, A8), A9 & A10 — All 10 Axioms Pass!',
            narration: String.raw`Exponent laws handle every remaining axiom smoothly:
- **A7:** $k\odot(\mathbf{u}\oplus\mathbf{v}) = ((u_1 v_1)^k, k(u_2+v_2)) = (u_1^k v_1^k, ku_2 + kv_2) = (k\odot\mathbf{u})\oplus(k\odot\mathbf{v})$ ✓
- **A8:** $(k+m)\odot\mathbf{u} = (u_1^{k+m}, (k+m)u_2) = (u_1^k u_1^m, ku_2 + mu_2) = (k\odot\mathbf{u})\oplus(m\odot\mathbf{u})$ ✓
- **A9:** $k\odot(m\odot\mathbf{u}) = ((u_1^m)^k, k(mu_2)) = (u_1^{km}, (km)u_2) = (km)\odot\mathbf{u}$ ✓
- **A10:** $1\odot\mathbf{u} = (u_1^1, 1\cdot u_2) = (u_1, u_2) = \mathbf{u}$ ✓`,
            algebra: String.raw`V = \{(u_1, u_2) : u_1 > 0\} \text{ with } (\oplus, \odot) \text{ IS a genuine real vector space!}`,
            visualCue: 'Showing 2⊙u = (4, 3) and (-1)⊙u = (0.5, -1.5) with ALL 10 AXIOMS VERIFIED!',
          },
        ],
        finalSummary: String.raw`Always follow the exact sequence: Closure (A1, A6) $\to$ solve $\mathbf{u}\oplus\mathbf{0}_V = \mathbf{u}$ for $\mathbf{0}_V$ $\to$ solve $\mathbf{u}\oplus(-\mathbf{u}) = \mathbf{0}_V$ for $-\mathbf{u}$ $\to$ check A7, A8, A9, A10!`,
      },
      stage4Walkthrough2: {
        title: 'Midterm-Caliber: Hunting Hidden Axiom Failures Across Three Deceptive Spaces',
        sourceRef: 'Anton §4.1 Example 7, Exercise 4.1 #2 & Exercise 4.1 #7',
        difficulty: 'Midterm-Caliber',
        problemStatement: String.raw`Determine whether each system on $\mathbb{R}^2$ (or $\mathbb{R}^3$) is a real vector space—and if not, pinpoint **the EXACT axioms that fail** with concrete numeric counterexamples:
- **System 1 (Anton Ex. 7):** Standard addition, $k\odot(u_1, u_2) = (ku_1, 0)$.
- **System 2 (Anton Ex. 4.1 #2):** $\mathbf{u}\oplus\mathbf{v} = (u_1 + v_1 + 1,\; u_2 + v_2 + 1)$, standard scaling $k\odot\mathbf{u} = (ku_1, ku_2)$.
- **System 3 (Anton Ex. 4.1 #7):** Standard addition, $k\odot(x, y, z) = (k^2 x,\; k^2 y,\; k^2 z)$.`,
        steps: [
          {
            stepNumber: 1,
            title: 'System 1 (Anton Ex. 7): Passes A1–A9, Crashes ONLY on Axiom A10!',
            narration: String.raw`With standard addition and $k\odot(u_1, u_2) = (ku_1, 0)$, Axioms A1–A6 pass immediately. Even A7, A8, and A9 pass because BOTH sides zero out the 2nd coordinate! Look at **Axiom A10** with $\mathbf{u} = (2, 4)$:`,
            algebra: String.raw`1\odot(2, 4) = (1\cdot 2,\; 0) = (2, 0) \neq (2, 4) \implies \textbf{Axiom A10 FAILS!}`,
          },
          {
            stepNumber: 2,
            title: 'System 2 (Anton Ex. 4.1 #2): Zero Vector & Inverse Exist—So What Breaks?',
            narration: String.raw`Don't stop at A4 & A5! Solving $(u_1 + e_1 + 1, u_2 + e_2 + 1) = (u_1, u_2)$ gives **$\mathbf{0}_V = (-1, -1)$**, and solving $(u_1 + x_1 + 1, u_2 + x_2 + 1) = (-1, -1)$ gives **$-\mathbf{u} = (-u_1 - 2, -u_2 - 2)$**! Yet look what happens to **Axiom A7** and **Axiom A8** when we plug in $k = 2, m = 3, \mathbf{u} = (0, 0), \mathbf{v} = (0, 0)$:`,
            algebra: String.raw`\begin{aligned} \textbf{A7:}\; & 2\odot\bigl((0,0)\oplus(0,0)\bigr) = 2\odot(1,1) = (2,2), \quad \text{but}\; (2\odot(0,0))\oplus(2\odot(0,0)) = (0,0)\oplus(0,0) = (1,1) \neq (2,2) \\ \textbf{A8:}\; & (2+3)\odot(0,0) = (0,0), \quad \text{but}\; (2\odot(0,0))\oplus(3\odot(0,0)) = (0,0)\oplus(0,0) = (1,1) \neq (0,0) \end{aligned}`,
            qa: {
              id: 'qa-26-m2',
              studentName: 'Hannah',
              studentInitials: 'HN',
              avatarColor: 'amber',
              question: String.raw`Wait—why did you test $\mathbf{u} = (0, 0)$ in System 2? Is $(0, 0)$ allowed?`,
              answer: String.raw`YES! In System 2, $V = \mathbb{R}^2$ (so $(0, 0) \in V$!), and $(0, 0)$ is NOT even the zero vector of System 2! Plugging $(0, 0)$ makes the arithmetic instant and exposes A7 and A8 failing in 3 seconds!`,
            },
          },
          {
            stepNumber: 3,
            title: 'System 3 (Anton Ex. 4.1 #7): Even A10 Passes—Yet ONLY Axiom A8 Fails!',
            narration: String.raw`With $k\odot(x, y, z) = (k^2 x, k^2 y, k^2 z)$, check A7: $k^2(x_1+x_2) = k^2x_1 + k^2x_2$ ✓! Check A9: $k^2(m^2 x) = (km)^2 x$ ✓! Check A10: $1^2 x = x$ ✓! Now test **Axiom A8** with $k = 1, m = 1, \mathbf{u} = (1, 0, 0)$:`,
            algebra: String.raw`(1 + 1)\odot(1, 0, 0) = 2\odot(1, 0, 0) = (4, 0, 0) \neq (2, 0, 0) = (1, 0, 0) + (1, 0, 0) = 1\odot\mathbf{u} + 1\odot\mathbf{u} \implies \textbf{ONLY A8 FAILS!}`,
          },
          {
            stepNumber: 4,
            title: 'Exam Counterexample Battle Plan',
            narration: String.raw`When a multiple-choice question asks *"Which axiom fails?"*, run this 15-second rapid-fire triage in exact order:
1. Test **A10** ($1\odot\mathbf{u} = \mathbf{u}$?) — instant catch for zeroing/shifting in scaling!
2. Test **A1 & A6** (closure — especially $k = -1$ or $k = 0$!).
3. Test **A8** ($(1+1)\odot\mathbf{u} = 1\odot\mathbf{u} \oplus 1\odot\mathbf{u}$?) and **A7** ($2\odot(\mathbf{u}\oplus\mathbf{v})$) — catches shifted addition and $k^2$ scaling every time!`,
            algebra: String.raw`\text{Fast Failure Triage: } \text{A10} \longrightarrow \text{A1 / A6 (closure)} \longrightarrow \text{A8 / A7 (distributivity)} \longrightarrow \text{A4 / A5}`,
          },
        ],
        finalSummary: String.raw`Remember: passing 9 out of 10 axioms is STILL a failure! One single concrete numeric counterexample is 100% rigorous proof that a set is NOT a vector space.`,
      },
      stage5Lab: {
        intro: String.raw`Test all 5 weird vector-space systems live on the **10-Axiom Diagnostic Workbench** below—watch each axiom evaluate LHS vs. RHS in real time!`,
        challenges: [
          {
            id: 'ch-26-1',
            title: 'Spot the Lone Failing Axiom in Anton Ex. 7',
            instruction: String.raw`Select **Anton Ex. 7: k⊙(u₁,u₂) = (ku₁, 0)**, then slide $u_2$ down to $0$ vs. nonzero $u_2 = 3$.`,
            revealInsight: String.raw`When $u_2 = 0$, A10 looks like it passes—yet an axiom must hold for **ALL** vectors in $V$! Moving $u_2$ to any nonzero value turns A10 bright rose while A1–A9 stay green!`,
          },
          {
            id: 'ch-26-2',
            title: 'Catch Anton Ex. 4.1 #7 (k² Scaling)',
            instruction: String.raw`Select **Anton Ex. 4.1 #7: k⊙u = (k²u₁, k²u₂)** and try setting $k = 1, m = 1$ vs. $k = 0, m = 2$.`,
            revealInsight: String.raw`When $k = 0$, $(0+m)^2 = m^2$ hides the bug! Setting BOTH $k \neq 0$ and $m \neq 0$ immediately exposes $2km \neq 0$ and fails A8!`,
          },
          {
            id: 'ch-26-3',
            title: 'Verify Exam Q9 Across Extreme Sliders',
            instruction: String.raw`Select **Positive-x Multiplicative Space** and drag $u_1, u_2, v_1, k, m$ anywhere (including negative $k, m$).`,
            revealInsight: String.raw`All 10 cards stay locked emerald ` + "`10/10`" + String.raw`, confirming $\mathbf{0}_V = (1, 0)$ and $-\mathbf{u} = (1/u_1, -u_2)$ universally!`,
          },
        ],
      },
      quickRecall: [
        {
          id: 'qr-26-1',
          sourceRef: 'Authentic Exam Problem #9',
          prompt: String.raw`For $V = \{(u_1, u_2) : u_1 > 0\}$ with $\mathbf{u} \oplus \mathbf{v} = (u_1 v_1,\; u_2 + v_2)$ and $k \odot \mathbf{u} = (u_1^k,\; k u_2)$, what is the additive inverse $-\mathbf{u}$ of $\mathbf{u} = (u_1, u_2)$?`,
          options: [
            { label: 'A', text: String.raw`$(-u_1,\; -u_2)$` },
            { label: 'B', text: String.raw`$(1/u_1,\; 1/u_2)$` },
            { label: 'C', text: String.raw`$(1/u_1,\; -u_2)$` },
            { label: 'D', text: String.raw`$(1 - u_1,\; -u_2)$` },
            { label: 'E', text: String.raw`$(-1/u_1,\; -u_2)$` },
          ],
          correct: 'C',
          tag: 'Authentic Exam Style',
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
          hint: String.raw`Compare $(k+m)^2$ against $k^2 + m^2$, and notice $1^2 = 1$ and $k^2(m^2 x) = (km)^2 x$!`,
          solution: String.raw`A1–A7, A9 ($k^2 m^2 = (km)^2$), and A10 ($1^2 = 1$) all pass! ONLY A8 fails: $(1+1)\odot(1,0,0) = (4,0,0) \neq (2,0,0) = 1\odot(1,0,0) + 1\odot(1,0,0)$.`,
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
          hint: String.raw`Check closure, $\mathbf{0}_V = (1, 0)$, and note the second coordinate just does ordinary real-number arithmetic!`,
          solution: String.raw`Under these custom operations (NOT standard $\mathbb{R}^2$ operations!), the first entry stays locked at $1$ while the second entry obeys all real arithmetic rules, with $\mathbf{0}_V = (1, 0) \in V$ and $-(1, y) = (1, -y) \in V$. All 10 axioms hold!`,
        },
      ],
    },
    {
      id: 'lec-27',
      unitId: 'unit-4',
      numberLabel: 'Lecture 27',
      sectionRef: '§4.2',
      referencePdf: 'ch4-vector-spaces-subspaces.pdf (§4.2, pp. 191–195, 198–200)',
      title: 'Subspaces & the 3-Step Closure Shortcut',
      bigIdea:
        'A subset W inside a known vector space V inherits 6 of the 10 axioms automatically—you ONLY need to verify 3 geometric closure tests: (1) 0 ∈ W (nonempty), (2) u + v stays in W, and (3) k·u stays in W for every real k!',
      visualizerId: 'subspace-sandbox',
      stage1Hook: {
        question: String.raw`If you carve out a subset $W$ inside $\mathbb{R}^3$—like a plane, a half-space, or a pair of quadrants—why do you NOT have to check all 10 axioms again, and what visually separates a true **subspace** from an impostor?`,
        narrative: String.raw`Once you already live inside a real vector space $V = \mathbb{R}^3$, properties like commutativity ($\mathbf{u}+\mathbf{v} = \mathbf{v}+\mathbf{u}$), associativity, distributivity, and $1\mathbf{u} = \mathbf{u}$ are **already true for every vector in the room**! They are automatically *inherited* by any subset $W \subseteq V$.

The ONLY way a subset $W$ can fail to be a vector space in its own right is by **leaking out of $W$** when you add two vectors, stretch/flip a vector by a scalar $k$, or miss the origin $\mathbf{0}$ completely!

Orbit the 3D scene below: the glowing **emerald plane** passes straight through $\mathbf{0}$, so adding $\mathbf{u} + \mathbf{v}$ or flipping by negative $k$ keeps every arrow trapped cleanly inside the plane (a valid subspace!). Shift that exact same plane slightly off the origin (**rose plane**) and suddenly $\mathbf{0}$ is outside—and adding or scaling bursts right off the plane!`,
        visualCaption:
          'Drag to orbit! The emerald plane hits the origin 0 (valid subspace ✓); the parallel rose shifted plane misses 0 so u + v and k·u escape immediately (not a subspace ✗).',
        takeaway:
          'Inside R³, the ONLY possible subspaces are {0}, lines through 0, planes through 0, and all of R³—every shifted shape, curve, or inequality fence leaks out!',
      },
      stage2Theory: {
        sourcePdf: 'ch4-vector-spaces-subspaces.pdf (§4.2, pp. 191–195, 198–200)',
        items: [
          {
            badge: 'Definition 1 & Theorem 4.2.1 (§4.2, pp. 191–192)',
            title: 'Subspace & the 3-Step Closure Shortcut (Subspace Test)',
            formalStatement: String.raw`A subset $W$ of a vector space $V$ is a **subspace** of $V$ if $W$ is itself a vector space under the **same** addition and scalar multiplication defined on $V$.

**Theorem 4.2.1 (Subspace Test):** If $W$ is a **nonempty** set of one or more vectors in $V$ (fastest check: **$\mathbf{0} \in W$**), then $W$ is a subspace of $V$ if and only if:
- **(a)** $\mathbf{u}, \mathbf{v} \in W \implies \mathbf{u} + \mathbf{v} \in W$ (*closed under addition*), AND
- **(b)** $\mathbf{u} \in W, \; k \in \mathbb{R} \implies k\mathbf{u} \in W$ (*closed under scalar multiplication*).`,
            math: String.raw`W \text{ is a subspace of } V \iff \begin{cases} 1.\; \mathbf{0} \in W & (\text{nonempty / hits origin}) \\ 2.\; \mathbf{u}, \mathbf{v} \in W \implies \mathbf{u} + \mathbf{v} \in W & (\text{closed under } +) \\ 3.\; \mathbf{u} \in W,\; k \in \mathbb{R} \implies k\mathbf{u} \in W & (\text{closed under scaling}) \end{cases}`,
            visualTranslation: String.raw`Why don't we have to separately check Axiom 5 (negatives $-\mathbf{u} \in W$)? Because once $W$ is nonempty and closed under scalar multiplication, plugging $k = 0$ puts $0\mathbf{u} = \mathbf{0} \in W$ and plugging $k = -1$ puts $(-1)\mathbf{u} = -\mathbf{u} \in W$ automatically!`,
          },
          {
            badge: 'Table 1 (§4.2, p. 193) & Theorems 4.2.2, 4.2.4, 4.2.5',
            title: 'Complete Geometric Classification & Key Subspace Families',
            formalStatement: String.raw`**Complete List of ALL Subspaces (Table 1, p. 193):**
- **In $\mathbb{R}^2$:** $\{\mathbf{0}\}$, lines through the origin, and $\mathbb{R}^2$.
- **In $\mathbb{R}^3$:** $\{\mathbf{0}\}$, lines through the origin, planes through the origin, and $\mathbb{R}^3$.

**Key Subspace Theorems in §4.2:**
- **Theorem 4.2.2 (p. 195):** The **intersection** $W_1 \cap W_2 \cap \cdots \cap W_r$ of any collection of subspaces of $V$ is ALWAYS a subspace of $V$ *(whereas the union $W_1 \cup W_2$ is almost NEVER a subspace!)*.
- **Theorems 4.2.4–4.2.5 (pp. 198–200):** The solution set of any **homogeneous** linear system $A\mathbf{x} = \mathbf{0}$ (equivalently $\ker(T_A)$) is ALWAYS a subspace of $\mathbb{R}^n$!`,
            math: String.raw`\{\mathbf{x} \in \mathbb{R}^n : A\mathbf{x} = \mathbf{0}\} \text{ is ALWAYS a subspace;} \qquad \{\mathbf{x} : A\mathbf{x} = \mathbf{b}\}\; (\mathbf{b} \neq \mathbf{0}) \text{ is NEVER a subspace!}`,
            visualTranslation: String.raw`Every homogeneous equation like $a - 2c = 0$ or $\mathbf{y}\cdot\mathbf{x} = 0$ is literally $A\mathbf{x} = \mathbf{0}$—so it passes through the origin and stays closed forever! Meanwhile, any nonzero RHS constant ($a - 2c = 1$) shifts off the origin and immediately fails.`,
          },
          {
            badge: 'Examples 5–10 (§4.2, pp. 193–194)',
            title: 'Matrix & Function Subspaces vs. Classic Non-Subspaces',
            formalStatement: String.raw`- **Subspaces of $M_{nn}$:** Symmetric ($A^T=A$), skew-symmetric ($A^T=-A$), diagonal, upper/lower triangular, trace-zero ($\operatorname{tr}(A)=0$), and matrices commuting with fixed $B$ ($AB=BA$).
- **NOT subspaces of $M_{nn}$:** Invertible matrices ($\det(A)\neq 0$ fails BOTH closure rules!) and singular matrices ($\det(A)=0$ passes scaling yet FAILS addition!).
- **Function Hierarchy (Fig. 4.2.5):** $P_n \subset P_\infty \subset C^\infty \subset C^m \subset C^1 \subset C(-\infty,\infty) \subset F(-\infty,\infty)$. *(Exact-degree-$n$ polynomials are NOT a subspace because leading terms can cancel when added!)*`,
            visualTranslation: String.raw`Whenever a condition is **linear and equals $0$** (like $p(1)=0$, $\operatorname{tr}(A)=0$, $A^T = A$), it forms a subspace. Whenever a condition uses **$\det$, $\neq 0$, exact degree, or $\ge 0$**, be on high alert—it almost always breaks closure!`,
          },
        ],
        examRadar: [
          {
            trapTitle: 'Scantron Trap #1: ab ≥ 0 Passes Scalar Mult Yet Fails Addition!',
            detail: String.raw`**Authentic Exam Problem #10:** In $W = \{(a,b,c) : ab \ge 0\}$, scaling $(a,b,c)$ by ANY $k \in \mathbb{R}$ gives $(ka)(kb) = k^2(ab) \ge 0$ (even for negative $k$!). Yet adding Q1 vector $(2, 1, 0)$ to Q3 vector $(-1, -2, 0)$ yields $(1, -1, 0)$ with $ab = -1 < 0$!`,
          },
          {
            trapTitle: 'Scantron Trap #2: c ≥ 0 Passes Addition Yet Fails Negative Scalars!',
            detail: String.raw`**Authentic Exam Problem #10 & Anton Ex. 4:** Adding $c_1 \ge 0$ and $c_2 \ge 0$ always stays $\ge 0$, yet multiplying $(0, 0, 1) \in W$ by $k = -1$ drops to $(0, 0, -1) \notin W$!`,
          },
          {
            trapTitle: 'Scantron Trap #3: Rational Coefficients in a Real Vector Space (Ex. 4.2 #3c)',
            detail: String.raw`**Anton Ex. 4.2 #3(c):** Polynomials with *rational* coefficients are NOT a subspace of the real vector space $P_3$! Why? Because scalar $k$ can be **ANY real number**, such as $k = \sqrt{2}$, turning $1$ into irrational $\sqrt{2}$!`,
          },
          {
            trapTitle: 'Scantron Trap #4: Intersection ✓ vs. Union ✗',
            detail: String.raw`The **intersection** of two subspaces is ALWAYS a subspace (Theorem 4.2.2), whereas the **union** (e.g., $x$-axis $\cup$ $y$-axis in $\mathbb{R}^2$) fails addition: $(1,0) + (0,1) = (1,1)$ lies on neither axis!`,
          },
        ],
      },
      stage3Walkthrough1: {
        title: 'Testing a Plane Through the Origin vs. a Shifted Plane in R³',
        sourceRef: 'Anton §4.2 Example 3, Ex. 4.2 #1 & Exam Problem #10',
        difficulty: 'Foundational',
        problemStatement: String.raw`Use Theorem 4.2.1 (the 3-Step Closure Shortcut) to prove that $W = \{(a, b, c) \in \mathbb{R}^3 : a - 2c = 0\}$ is a subspace of $\mathbb{R}^3$, and then contrast it step-by-step against the shifted plane $W_{\text{shift}} = \{(a, b, c) \in \mathbb{R}^3 : a - 2c = 1\}$.`,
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
            title: 'Closure Step 1: Verify W Is Nonempty (Check 0 ∈ W)',
            narration: String.raw`Plug the zero vector of $\mathbb{R}^3$, namely $\mathbf{0} = (0, 0, 0)$, into the defining equation $a - 2c = 0$:`,
            algebra: String.raw`0 - 2(0) = 0 \implies \mathbf{0} = (0, 0, 0) \in W \;\checkmark \quad (\text{so } W \neq \emptyset!)`,
            visualCue: 'Origin sphere (0, 0, 0) glows bright emerald directly ON the plane!',
            qa: {
              id: 'qa-27-s2',
              studentName: 'Liam',
              studentInitials: 'LM',
              avatarColor: 'rose',
              question: String.raw`Why did Anton's margin note on p. 195 warn us never to skip proving $W$ is nonempty?`,
              answer: String.raw`Because the empty set $\emptyset$ vacuously satisfies "if $\mathbf{u}, \mathbf{v} \in \emptyset$..."—yet $\emptyset$ has no zero vector so it is NEVER a subspace! Checking $\mathbf{0} \in W$ first proves nonemptiness AND kills shifted planes in 1 second!`,
            },
          },
          {
            stepNumber: 3,
            title: 'Closure Step 2: Test Addition (u, v ∈ W ⇒ u + v ∈ W)',
            narration: String.raw`Let $\mathbf{u} = (a_1, b_1, c_1) \in W$ and $\mathbf{v} = (a_2, b_2, c_2) \in W$ be **arbitrary** vectors in $W$ (so $a_1 - 2c_1 = 0$ and $a_2 - 2c_2 = 0$). Compute $\mathbf{u} + \mathbf{v} = (a_1+a_2,\; b_1+b_2,\; c_1+c_2)$ and test the rule:`,
            algebra: String.raw`(a_1 + a_2) - 2(c_1 + c_2) = (a_1 - 2c_1) + (a_2 - 2c_2) = 0 + 0 = 0 \implies \mathbf{u} + \mathbf{v} \in W \;\checkmark`,
            visualCue: 'Drawing u = (2, 1, 1), v = (-2, 1.5, -1), and their sum u + v = (0, 2.5, 0) staying flat IN the emerald plane!',
          },
          {
            stepNumber: 4,
            title: 'Closure Step 3: Test Scalar Multiplication (k ∈ R, u ∈ W ⇒ ku ∈ W)',
            narration: String.raw`Let $k \in \mathbb{R}$ be **any** real scalar (positive, zero, OR negative!) and $\mathbf{u} = (a, b, c) \in W$ (so $a - 2c = 0$). Check $k\mathbf{u} = (ka, kb, kc)$:`,
            algebra: String.raw`(ka) - 2(kc) = k(a - 2c) = k(0) = 0 \implies k\mathbf{u} \in W \;\checkmark \quad \therefore W \text{ IS a subspace of }\mathbb{R}^3!`,
            visualCue: 'Scaling u by k = -1.5 produces amber (-3, -1.5, -1.5) reversing through 0 and staying locked IN the plane!',
          },
          {
            stepNumber: 5,
            title: 'Contrast: Shift to a - 2c = 1 and Watch ALL 3 Steps Shatter!',
            narration: String.raw`Now watch what happens when we change $0$ to $1$ ($W_{\text{shift}}: a - 2c = 1$):
1. $\mathbf{0} = (0,0,0)$ gives $0 - 0 = 0 \neq 1 \implies \mathbf{0} \notin W_{\text{shift}}$ (**FAIL**).
2. Addition: $(1,1,0) + (3,-1,1) = (4,0,1)$ has $4 - 2(1) = 2 \neq 1$ (**FAIL**).
3. Scaling: $(-1)(1,1,0) = (-1,-1,0)$ has $-1 - 0 = -1 \neq 1$ (**FAIL**).`,
            algebra: String.raw`W_{\text{shift}} = \{(a, b, c) : a - 2c = 1\} \text{ fails ALL 3 closure conditions — NOT a subspace!}`,
            visualCue: 'Switching 3D scene to shifted rose plane a - 2c = 1: origin misses and u+v, -u burst straight off the sheet!',
            qa: {
              id: 'qa-27-s5',
              studentName: 'Chloe',
              studentInitials: 'CH',
              avatarColor: 'emerald',
              question: String.raw`Wait: to prove $W$ IS a subspace we had to use general letters $(a_1, b_1, c_1)$, whereas to prove $W_{\text{shift}}$ is NOT a subspace we just gave concrete numbers like $(1, 1, 0)$?`,
              answer: String.raw`100% spot on! Proving "for ALL vectors" requires general algebraic letters; disproving "for ALL vectors" only takes ONE concrete numeric counterexample!`,
            },
          },
        ],
        finalSummary: String.raw`Every homogeneous linear equation ($a - 2c = 0$, $\mathbf{y}\cdot\mathbf{x} = 0$, $b = a + c$) passes all 3 closure checks cleanly; adding any nonzero constant breaks all three!`,
      },
      stage4Walkthrough2: {
        title: 'Midterm-Caliber: The 5-Subset Closure Gauntlet (Exam Q10 + Anton Ex. 4.2 #2)',
        sourceRef: 'Authentic Exam Problem #10 & Anton §4.2 Examples 4, 6 & Ex. 2',
        difficulty: 'Midterm-Caliber',
        problemStatement: String.raw`Classify the exact closure status (closed under addition? closed under scalar mult? valid subspace?) for ALL FIVE classic exam subsets of $\mathbb{R}^3$, PLUS two tricky subsets of $M_{22}$:
1. $W_1 = \{(a, b, 1)\}$, $\quad$ 2. $W_2 = \{(a, b, c) : c \ge 0\}$, $\quad$ 3. $W_3 = \{(a, b, c) : ab \ge 0\}$,
4. $W_4 = \{\mathbf{x} \in \mathbb{R}^3 : \mathbf{y}\cdot\mathbf{x} = 0\}$ (fixed $\mathbf{y}$), $\quad$ 5. $S = \{A \in M_{22} : \det(A) = 0\}$ vs. $G = \{A \in M_{22} : \det(A) \neq 0\}$.`,
        steps: [
          {
            stepNumber: 1,
            title: 'W₁ = {(a, b, 1)}: Fails Both Addition & Scalar Multiplication',
            narration: String.raw`Immediately $(0, 0, 0) \notin W_1$ since $0 \neq 1$. Check both closure rules explicitly (Scantron questions often ask WHICH rules fail!):
- Addition: $(1, 0, 1) + (0, 1, 1) = (1, 1, \mathbf{2}) \notin W_1$ (**FAILS $+$**).
- Scaling: $2(1, 0, 1) = (2, 0, \mathbf{2}) \notin W_1$ (**FAILS scalar mult.**).`,
            algebra: String.raw`W_1 = \{(a, b, 1)\}:\quad \text{Add: FAIL} \;\;|\;\; \text{Scale: FAIL} \;\;|\;\; \text{Subspace: NO}`,
          },
          {
            stepNumber: 2,
            title: 'W₂ = {(a, b, c) : c ≥ 0}: Passes Addition, Fails Negative Scalars!',
            narration: String.raw`First, $\mathbf{0} = (0,0,0) \in W_2$ since $0 \ge 0$. Second, if $c_1 \ge 0$ and $c_2 \ge 0$, then $c_1 + c_2 \ge 0$ (**CLOSED under $+$**!). Third, test a **negative scalar** $k = -1$ on $\mathbf{u} = (0, 0, 1) \in W_2$:`,
            algebra: String.raw`(-1)(0, 0, 1) = (0, 0, -1) \notin W_2 \implies \text{Add: PASS} \;\;|\;\; \text{Scale: FAIL} \;\;|\;\; \text{Subspace: NO}`,
          },
          {
            stepNumber: 3,
            title: 'W₃ = {(a, b, c) : ab ≥ 0}: Passes ALL Scalars, Fails Addition!',
            narration: String.raw`This is the #1 McMaster Scantron stumper! Check scalar multiplication FIRST: for ANY $k \in \mathbb{R}$ (positive, zero, or negative!), $(ka)(kb) = k^2(ab) \ge 0$ because $k^2 \ge 0$ and $ab \ge 0$ (**CLOSED under scalar mult.!**). Now break addition by adding a Q1 vector to a Q3 vector:`,
            algebra: String.raw`\mathbf{u} = (2, 1, 0) \in W_3,\;\; \mathbf{v} = (-1, -2, 0) \in W_3 \implies \mathbf{u} + \mathbf{v} = (1, -1, 0),\;\; (1)(-1) = -1 < 0 \notin W_3`,
            qa: {
              id: 'qa-27-m3',
              studentName: 'Priya',
              studentInitials: 'PR',
              avatarColor: 'amber',
              question: String.raw`Could I also use $\mathbf{u} = (1, 0, 0)$ and $\mathbf{v} = (0, -1, 0)$ to break $ab \ge 0$?`,
              answer: String.raw`EVEN CLEANER! Check both: $(1)(0) = 0 \ge 0$ ✓ and $(0)(-1) = 0 \ge 0$ ✓, yet $(1,0,0) + (0,-1,0) = (1, -1, 0)$ has $(1)(-1) = -1 < 0$! Fastest counterexample on Earth.`,
            },
          },
          {
            stepNumber: 4,
            title: 'W₄ = {x : y · x = 0} & Matrix Determinant Sets in M₂₂ (Anton Ex. 4.2 #2b & Ex. 6)',
            narration: String.raw`- **$W_4 = \{\mathbf{x} : \mathbf{y}\cdot\mathbf{x} = 0\}$:** $\mathbf{y}\cdot\mathbf{0} = 0$, $\mathbf{y}\cdot(\mathbf{u}+\mathbf{v}) = 0+0 = 0$, $\mathbf{y}\cdot(k\mathbf{u}) = k(0) = 0 \implies$ **VALID SUBSPACE!**
- **Singular matrices $S = \{\det(A) = 0\}$ in $M_{22}$:** Passes scaling ($\det(kA) = k^2\det(A) = 0$), yet **FAILS addition**!
- **Invertible matrices $G = \{\det(A) \neq 0\}$ in $M_{22}$:** Fails BOTH ($0\cdot I_2 = 0$, and $I_2 + (-I_2) = 0$)!`,
            algebra: String.raw`\det\!\begin{bmatrix} 1 & 0 \\ 0 & 0 \end{bmatrix} = 0,\;\; \det\!\begin{bmatrix} 0 & 0 \\ 0 & 1 \end{bmatrix} = 0, \quad \text{yet}\;\; \det\!\left(\begin{bmatrix} 1 & 0 \\ 0 & 0 \end{bmatrix} + \begin{bmatrix} 0 & 0 \\ 0 & 1 \end{bmatrix}\right) = \det(I_2) = 1 \neq 0`,
          },
        ],
        finalSummary: String.raw`Memorize this 4-quadrant classification table for Term Test #2: **Pass both** ($a-2c=0$, $\mathbf{y}\cdot\mathbf{x}=0$), **Pass $+$ only** ($c \ge 0$), **Pass scaling only** ($ab \ge 0$, $\det(A) = 0$), **Fail both** ($(a,b,1)$, $a-2c=1$, invertible matrices)!`,
      },
      stage5Lab: {
        intro: String.raw`Test every single Exam Q10 candidate live in our 3D Three.js Subspace Sandbox below—watch vectors turn glowing rose the instant they burst outside $W$!`,
        challenges: [
          {
            id: 'ch-27-1',
            title: 'Watch Q1 + Q3 Escape Into Q4 (ab ≥ 0)',
            instruction: String.raw`Select **Q1+Q3 Bowtie: ab ≥ 0**, slide $k$ from $+2.5$ to $-2.5$ (watch ` + "`k·u`" + String.raw`), and inspect ` + "`u + v`" + String.raw`.`,
            revealInsight: String.raw`No matter how negative $k$ gets, amber $k\mathbf{u}$ stays inside the blue bowtie (` + "`PASS`" + String.raw`), yet rose $\mathbf{u}+\mathbf{v}$ punches straight out into the empty space between quadrants (` + "`ESCAPED!`" + String.raw`)!`,
          },
          {
            id: 'ch-27-2',
            title: 'Flip Upper Half-Space Below z = 0 (c ≥ 0)',
            instruction: String.raw`Select **Upper Half-Space: c ≥ 0**, start with $k = +1.5$, then drag $k$ past $0$ into negative values.`,
            revealInsight: String.raw`While $k \ge 0$, all three tests read green! The instant $k < 0$, $k\mathbf{u}$ plunges below the floor $z = 0$ and turns bright rose (` + "`ESCAPED!`" + String.raw`)!`,
          },
          {
            id: 'ch-27-3',
            title: 'Verify Orthogonal Plane y · x = 0',
            instruction: String.raw`Select **Orthogonal Plane: y·x = 0** and test all combinations of $\mathbf{u}, \mathbf{v}$ and negative $k$.`,
            revealInsight: String.raw`Origin, $\mathbf{u}+\mathbf{v}$, and $k\mathbf{u}$ stay flat inside the emerald sheet for every single choice—confirming a genuine subspace of $\mathbb{R}^3$!`,
          },
        ],
      },
      quickRecall: [
        {
          id: 'qr-27-1',
          sourceRef: 'Authentic Exam Problem #10',
          prompt: String.raw`Which of the following subsets of $\mathbb{R}^3$ is closed under **scalar multiplication**, yet **NOT** closed under vector addition?`,
          options: [
            { label: 'A', text: String.raw`$W = \{(a, b, 1) : a, b \in \mathbb{R}\}$` },
            { label: 'B', text: String.raw`$W = \{(a, b, c) : a - 2c = 0\}$` },
            { label: 'C', text: String.raw`$W = \{(a, b, c) : c \ge 0\}$` },
            { label: 'D', text: String.raw`$W = \{(a, b, c) : ab \ge 0\}$` },
            { label: 'E', text: String.raw`$W = \{\mathbf{x} \in \mathbb{R}^3 : \mathbf{y}\cdot\mathbf{x} = 0\}$ for a fixed $\mathbf{y}$` },
          ],
          correct: 'D',
          tag: 'Authentic Exam Style',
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
          hint: String.raw`Compute $\det(kA) = k^2 \det(A)$, then add $\operatorname{diag}(1, 0)$ and $\operatorname{diag}(0, 1)$!`,
          solution: String.raw`$0_{2\times 2} \in W$, and $\det(kA) = k^2 \det(A) = 0$ (closed under scaling!). Yet $\begin{bmatrix}1&0\\0&0\end{bmatrix} + \begin{bmatrix}0&0\\0&1\end{bmatrix} = I_2$ has $\det(I_2) = 1 \neq 0$, breaking addition!`,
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
          solution: String.raw`Options A ($p(0)=0$), B ($p(1)=0$), D ($P_1 \subset P_3$), and E are all subspaces. Option **C** fails real scalar multiplication: $p(x) = 1$ has rational coefficients, yet $\sqrt{2}\cdot 1 = \sqrt{2}$ is irrational!`,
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
          hint: String.raw`Test $\mathbf{0} = (0, 0, 0)$ in every option!`,
          solution: String.raw`In **D**, plugging $(0, 0, 0)$ into $b = a + c + 1$ gives $0 = 1$ (false!), so $\mathbf{0} \notin W$. All other sets pass through the origin and are homogeneous linear subspaces!`,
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
        sourceRef: 'Authentic Exam Problem #10',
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
        tag: 'Authentic Exam Style',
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
        solution: String.raw`Check all 3 steps: (1) $0B = 0 = B0 \implies 0 \in W$; (2) $(A_1 + A_2)B = A_1 B + A_2 B = B A_1 + B A_2 = B(A_1 + A_2) \implies A_1 + A_2 \in W$; (3) $(kA)B = k(AB) = k(BA) = B(kA) \implies kA \in W$. Always a subspace!`,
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
        hint: String.raw`Add two quadratics with opposite $x^2$ coefficients, and check the zero polynomial!`,
        solution: String.raw`Anton §4.2 Example 10: $(1+2x+3x^2) + (5+7x-3x^2) = 6+9x$ drops to degree $1$ (fails addition), and multiplying by $k = 0$ gives $0$ (fails scalar mult. and misses the zero vector!).`,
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
        hint: String.raw`Review Theorem 4.1.1(c) and the §4.1 True/False traps!`,
        solution: String.raw`By Theorem 4.1.1(c), $(-1)\mathbf{u} = -\mathbf{u}$ holds in EVERY vector space (D is TRUE!). A fails on $\{\mathbf{0}\}$, B fails when $\mathbf{u} = \mathbf{0}$, C fails because $f(x)$ must be $0$ for *all* $x$, and E fails closure under negative scalars.`,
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
        solution: String.raw`By Theorem 4.2.2, $W_1 \cap W_2$ always contains $\mathbf{0}$ and is always a subspace! Meanwhile, for $\mathbf{b} \neq \mathbf{0}$, $A\mathbf{0} = \mathbf{0} \neq \mathbf{b}$, so the solution set of $A\mathbf{x} = \mathbf{b}$ never contains $\mathbf{0}$ and is NEVER a subspace.`,
      },
    ],
  },
};
