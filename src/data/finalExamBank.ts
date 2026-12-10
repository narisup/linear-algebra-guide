import { ExamBlockId, MCQQuestion } from '../types/curriculum';
import { MIDTERM_QUESTIONS } from './midterm';

export interface FinalExamQuestion extends MCQQuestion {
  blockId: ExamBlockId;
}

const BLOCK_1_FINAL_QS: FinalExamQuestion[] = [
  {
    id: 'fin-b1-1',
    blockId: 'block-1',
    unitId: 'unit-pre-1',
    tag: 'Linear Systems Properties',
    sourceRef: 'Anton §1.2 Thms 1.2.1–1.2.2',
    prompt: String.raw`Determine which of the following statements about linear systems are **ALWAYS TRUE**:
**(I)** If a homogeneous system $A\mathbf{x} = \mathbf{0}$ has $4$ equations and $6$ unknowns, then it has infinitely many nontrivial solutions.
**(II)** If a nonhomogeneous system $A\mathbf{x} = \mathbf{b}$ has $4$ equations and $6$ unknowns, then it must be consistent.
**(III)** The reduced row echelon form (RREF) of any matrix is unique.`,
    options: [
      { label: 'A', text: String.raw`(I) only` },
      { label: 'B', text: String.raw`(I) and (II) only` },
      { label: 'C', text: String.raw`(I) and (III) only` },
      { label: 'D', text: String.raw`(II) and (III) only` },
      { label: 'E', text: String.raw`All three (I), (II), and (III)` },
    ],
    correct: 'C',
    hint: String.raw`Check whether $n > m$ guarantees consistency when $\mathbf{b} \neq \mathbf{0}$.`,
    solution: String.raw`- **(I) True:** By Theorem 1.2.2, $n = 6 > m = 4$ forces at least $2$ free variables in $A\mathbf{x} = \mathbf{0}$, hence infinitely many solutions.
- **(II) False:** A nonhomogeneous system with parallel or conflicting equations (e.g., Row 2 $= 2\cdot$Row 1 on the left, unequal RHS) can still be inconsistent ($0 = 1$).
- **(III) True:** RREF is unique for every matrix (only REF is non-unique).`,
  },
  {
    id: 'fin-b1-2',
    blockId: 'block-1',
    unitId: 'unit-pre-1',
    tag: 'Matrix Equations & Elementary Ops',
    sourceRef: 'Anton §1.4–1.5',
    prompt: String.raw`Let $A$ and $B$ be invertible $n\times n$ matrices, and suppose $E_1, E_2$ perform Row $1 \leftrightarrow$ Row $2$ and $R_2 + 3R_1 \to R_2$ respectively. If $E_2 E_1 A = I_n$, what is $A$ and what is $(A B^T)^{-1}$?`,
    options: [
      { label: 'A', text: String.raw`$A = E_1^{-1} E_2^{-1}$ and $(A B^T)^{-1} = (B^{-1})^T A^{-1}$` },
      { label: 'B', text: String.raw`$A = E_2^{-1} E_1^{-1}$ and $(A B^T)^{-1} = A^{-1} (B^{-1})^T$` },
      { label: 'C', text: String.raw`$A = E_1 E_2$ and $(A B^T)^{-1} = (B^T)^{-1} A$` },
      { label: 'D', text: String.raw`$A = E_1^{-1} E_2^{-1}$ and $(A B^T)^{-1} = A^{-1} (B^T)^{-1}$` },
      { label: 'E', text: String.raw`$A = E_2 E_1$ and $(A B^T)^{-1} = (B^{-1})^T A^{-1}$` },
    ],
    correct: 'A',
    hint: String.raw`Invert both factors in REVERSE order: $(E_2 E_1)^{-1} = E_1^{-1} E_2^{-1}$ and $(A B^T)^{-1} = (B^T)^{-1} A^{-1}$.`,
    solution: String.raw`Since $E_2 E_1 A = I_n$, $A = (E_2 E_1)^{-1} = E_1^{-1} E_2^{-1}$ (putting $E_1^{-1}$ leftmost). Similarly $(A B^T)^{-1} = (B^T)^{-1} A^{-1} = (B^{-1})^T A^{-1}$.`,
  },
  {
    id: 'fin-b1-3',
    blockId: 'block-1',
    unitId: 'unit-pre-1',
    tag: 'Symmetric & Triangular Matrices',
    sourceRef: 'Anton §1.7 Thm 1.7.1 & 1.7.3',
    prompt: String.raw`Which statement about square $n\times n$ matrices ($n \ge 2$) is **ALWAYS TRUE**?`,
    options: [
      { label: 'A', text: String.raw`If $A$ and $B$ are symmetric, then $AB$ is symmetric` },
      { label: 'B', text: String.raw`If $A$ is invertible and lower triangular, then $A^{-1}$ is upper triangular` },
      { label: 'C', text: String.raw`If $A$ is both upper triangular and symmetric, then $A$ must be a diagonal matrix` },
      { label: 'D', text: String.raw`If $A^2$ is symmetric, then $A$ must be symmetric` },
      { label: 'E', text: String.raw`If $A$ is diagonal with entries $(2, -1, 0)$, then $A$ is invertible` },
    ],
    correct: 'C',
    hint: String.raw`Check what $A^T = A$ forces on all off-diagonal entries of an upper triangular matrix.`,
    solution: String.raw`In an upper triangular matrix, all entries below the diagonal ($i > j$) are $0$. Requiring $A = A^T$ forces all entries above the diagonal ($i < j$) to match $0$ as well, leaving ONLY diagonal entries nonzero. (Option A fails unless $AB=BA$; B stays lower triangular; D fails for $A=\begin{bmatrix}0&1\\0&0\end{bmatrix}$; E has a zero diagonal entry.)`,
  },
  {
    id: 'fin-b1-4',
    blockId: 'block-1',
    unitId: 'unit-pre-1',
    tag: 'Row Ops + Scalar Det',
    sourceRef: 'Anton §2.2–2.3',
    prompt: String.raw`Let $A$ be a **$3\times 3$** invertible matrix with $\det(A) = 5$. Matrix $B$ is formed by swapping Rows $1$ and $2$ of $A$, multiplying Row $3$ by $-2$, and adding $4R_1$ to Row $3$. Evaluate $\det(3 B^{-1})$.`,
    options: [
      { label: 'A', text: String.raw`$\frac{27}{10}$` },
      { label: 'B', text: String.raw`$-\frac{27}{10}$` },
      { label: 'C', text: String.raw`$\frac{3}{10}$` },
      { label: 'D', text: String.raw`$\frac{1}{270}$` },
      { label: 'E', text: String.raw`$\frac{10}{27}$` },
    ],
    correct: 'A',
    hint: String.raw`First track $\det(B) = (-1)(-2)(1)\det(A) = 10$, then apply $\det(k B^{-1}) = k^3 / \det(B)$ for $3\times 3$.`,
    solution: String.raw`Row swap ($\times (-1)$), Row 3 scale by $-2$ ($\times (-2)$), and row addition ($\times 1$) give $\det(B) = (-1)(-2)(5) = 10$. Because $B^{-1}$ is $3\times 3$, $\det(3B^{-1}) = 3^3 \cdot \frac{1}{\det(B)} = \frac{27}{10}$.`,
  },
  {
    id: 'fin-b1-5',
    blockId: 'block-1',
    unitId: 'unit-pre-1',
    tag: 'Symbolic Determinant',
    sourceRef: 'Anton §2.1 & §2.3',
    prompt: String.raw`Given $\begin{vmatrix} a & b & c \\ d & e & f \\ g & h & i \end{vmatrix} = -4$, find $\begin{vmatrix} a & b & c \\ 3g & 3h & 3i \\ d - 5a & e - 5b & f - 5c \end{vmatrix}$.`,
    options: [
      { label: 'A', text: String.raw`$-12$` },
      { label: 'B', text: String.raw`$12$` },
      { label: 'C', text: String.raw`$60$` },
      { label: 'D', text: String.raw`$-60$` },
      { label: 'E', text: String.raw`$-36$` },
    ],
    correct: 'B',
    hint: String.raw`Factor $3$ out of Row 2 ($\times 3$), ignore $-5R_1$ inside Row 3 ($\times 1$), then swap Rows 2 and 3 ($\times (-1)$).`,
    solution: String.raw`Factoring $3$ from Row 2 gives $3\det$, adding $-5R_1$ to Row 3 changes nothing, and swapping Row 2 & Row 3 multiplies by $-1$:
$$\text{Det} = 3(-1)\begin{vmatrix}a&b&c\\d&e&f\\g&h&i\end{vmatrix} = -3(-4) = +12.$$`,
  },
  {
    id: 'fin-b1-6',
    blockId: 'block-1',
    unitId: 'unit-pre-1',
    tag: 'MATLAB Linear Systems',
    sourceRef: 'MATLAB · §1.2 & §2.3',
    isMatlab: true,
    prompt: String.raw`In MATLAB, which statement correctly tests whether a square matrix \`A\` is invertible and solves $A\mathbf{x} = \mathbf{b}$ without computing \`inv(A)\`?`,
    options: [
      { label: 'A', text: String.raw`\`abs(det(A)) > 1e-12\` and \`x = A \ b\`` },
      { label: 'B', text: String.raw`\`det(A) == 0\` and \`x = b / A\`` },
      { label: 'C', text: String.raw`\`rref(A) ~= 0\` and \`x = A / b\`` },
      { label: 'D', text: String.raw`\`eig(A) > 0\` and \`x = A * b\`` },
      { label: 'E', text: String.raw`\`det(A) != 0\` and \`x = A \ b\`` },
    ],
    correct: 'A',
    hint: String.raw`Note MATLAB uses \`~=\` (never \`!=\`), and left-division \`A \ b\` solves $A\mathbf{x} = \mathbf{b}$.`,
    solution: String.raw`A square matrix is invertible iff $\det(A) \neq 0$ (checked in floating-point with a tolerance like \`abs(det(A)) > 1e-12\`), and \`A \ b\` solves $A\mathbf{x}=\mathbf{b}$ via Gaussian elimination. (Notice Option E uses invalid MATLAB \`!=\`.)`,
  },
];

// Reuse 9 diverse, verified questions from the Eigenvalues/Complex/Vectors/Spaces bank
const BLOCK_2_IDS = ['mt-1', 'mt-2', 'mt-3', 'mt-5', 'mt-6', 'mt-8', 'mt-9', 'mt-11', 'mt-14'];
const BLOCK_2_FINAL_QS: FinalExamQuestion[] = MIDTERM_QUESTIONS.filter((q) =>
  BLOCK_2_IDS.includes(q.id)
).map((q) => ({
  ...q,
  blockId: 'block-2' as const,
}));

const BLOCK_3_FINAL_QS: FinalExamQuestion[] = [
  {
    id: 'fin-b3-1',
    blockId: 'block-3',
    unitId: 'unit-post-1',
    tag: 'Spanning Sets',
    sourceRef: 'Anton §4.2 Ex. 14',
    prompt: String.raw`For what value of $k$ does $\mathbf{w} = (3, 1, k)$ lie in $\operatorname{span}\{(1, 2, -1),\; (1, -3, 2)\}$?`,
    options: [
      { label: 'A', text: String.raw`$k = 0$` },
      { label: 'B', text: String.raw`$k = 1$` },
      { label: 'C', text: String.raw`$k = -1$` },
      { label: 'D', text: String.raw`$k = 5$` },
      { label: 'E', text: String.raw`No value of $k$` },
    ],
    correct: 'A',
    hint: String.raw`Solve $c_1(1, 2, -1) + c_2(1, -3, 2) = (3, 1, k)$ using the first two entries first.`,
    solution: String.raw`Solving $c_1(1,2,-1) + c_2(1,-3,2) = (3,1,k)$ from the first two components gives $c_1 + c_2 = 3$ and $2c_1 - 3c_2 = 1 \implies c_1 = 2,\; c_2 = 1$. Plugging into the third component forces $k = -1(2) + 2(1) = 0$.`,
  },
  {
    id: 'fin-b3-2',
    blockId: 'block-3',
    unitId: 'unit-post-1',
    tag: 'Polynomial Span',
    sourceRef: 'Anton §4.2 TF(k)',
    prompt: String.raw`Does $S = \{x - 2,\; (x - 2)^2,\; (x - 2)^3,\; x^2 - 4\}$ span $P_3$?`,
    options: [
      { label: 'A', text: String.raw`Yes, because $S$ contains four polynomials and $\dim(P_3) = 4$` },
      { label: 'B', text: String.raw`No, because every polynomial in $\operatorname{span}(S)$ equals $0$ at $x = 2$` },
      { label: 'C', text: String.raw`Yes, because $(x-2)^3$ has degree $3$` },
      { label: 'D', text: String.raw`No, because $S$ needs five polynomials to span $P_3$` },
      { label: 'E', text: String.raw`Yes, because $x^2 - 4$ is linearly independent from $x - 2$` },
    ],
    correct: 'B',
    hint: String.raw`Evaluate EVERY polynomial in $S$ at $x = 2$.`,
    solution: String.raw`Notice $2 - 2 = 0$, $(2-2)^2 = 0$, $(2-2)^3 = 0$, AND $2^2 - 4 = 0$. Therefore every $p(x) \in \operatorname{span}(S)$ must vanish at $x = 2$, so constant $1 \notin \operatorname{span}(S)$.`,
  },
  {
    id: 'fin-b3-3',
    blockId: 'block-3',
    unitId: 'unit-post-1',
    tag: 'Polynomial Independence',
    sourceRef: 'Anton §4.3 Ex. 5 Style',
    prompt: String.raw`For what value(s) of $c$ are the polynomials $\{1 + x,\; 2 - x + x^2,\; 3 + cx + x^2\}$ **linearly dependent** in $P_2$?`,
    options: [
      { label: 'A', text: String.raw`$c = 0$ only` },
      { label: 'B', text: String.raw`$c = 1$ only` },
      { label: 'C', text: String.raw`$c = -1$ only` },
      { label: 'D', text: String.raw`All $c \neq 0$` },
      { label: 'E', text: String.raw`Linearly independent for ALL $c$` },
    ],
    correct: 'A',
    hint: String.raw`Check $(1 + x) + (2 - x + x^2)$ cleanly, or set $\det\begin{bmatrix}1&2&3\\1&-1&c\\0&1&1\end{bmatrix} = 0$.`,
    solution: String.raw`Notice $(1 + x) + (2 - x + x^2) = 3 + 0x + x^2$, which equals the third polynomial when **$c = 0$**. Checking $\det$: $1(-1 - c) - 1(2 - 3) = -1 - c + 1 = -c = 0 \implies c = 0$.`,
  },
  {
    id: 'fin-b3-4',
    blockId: 'block-3',
    unitId: 'unit-post-1',
    tag: 'Linear Dependence Properties',
    sourceRef: 'Anton §4.3–4.4 Logic',
    prompt: String.raw`Let $S$ be a finite subset of a vector space $V$. Which statements are **ALWAYS TRUE**?
**(I)** If $S$ contains $\mathbf{0}$, then $S$ is linearly dependent.
**(II)** If $S$ is linearly dependent, then $S$ must contain $\mathbf{0}$.
**(III)** Any set of $5$ vectors in $\mathbb{R}^4$ is linearly dependent.`,
    options: [
      { label: 'A', text: String.raw`(I) only` },
      { label: 'B', text: String.raw`(I) and (II) only` },
      { label: 'C', text: String.raw`(I) and (III) only` },
      { label: 'D', text: String.raw`(II) and (III) only` },
      { label: 'E', text: String.raw`All three (I), (II), and (III)` },
    ],
    correct: 'C',
    hint: String.raw`Does $\{(1,0), (2,0)\}$ contain $\mathbf{0}$?`,
    solution: String.raw`Statements (I) (Thm 4.3.2a) and (III) (Thm 4.3.3, $r = 5 > 4$) are ALWAYS true. Statement (II) is the classic false converse: $\{(1,0),(2,0)\}$ is dependent without containing $\mathbf{0}$.`,
  },
  {
    id: 'fin-b3-5',
    blockId: 'block-3',
    unitId: 'unit-post-1',
    tag: 'Basis & Coordinates',
    sourceRef: 'Anton §4.4 Ex. 9 Style',
    prompt: String.raw`Let $S = \{\mathbf{v}_1 = (1, 1, 0),\; \mathbf{v}_2 = (0, 1, 1),\; \mathbf{v}_3 = (1, 0, 1)\}$ be an ordered basis of $\mathbb{R}^3$. Find $(\mathbf{w})_S$ for $\mathbf{w} = (4, 2, 0)$.`,
    options: [
      { label: 'A', text: String.raw`$(3, -1, 1)$` },
      { label: 'B', text: String.raw`$(4, 2, 0)$` },
      { label: 'C', text: String.raw`$(3, 1, -1)$` },
      { label: 'D', text: String.raw`$(1, -1, 3)$` },
      { label: 'E', text: String.raw`$(6, 4, 2)$` },
    ],
    correct: 'A',
    hint: String.raw`Check $c_1(1,1,0) + c_2(0,1,1) + c_3(1,0,1) = (4,2,0)$: try plugging Option A directly.`,
    solution: String.raw`Test $3(1,1,0) + (-1)(0,1,1) + 1(1,0,1) = (3+1,\; 3-1,\; -1+1) = (4, 2, 0)$. Or solve $c_1+c_3=4$, $c_1+c_2=2$, $c_2+c_3=0$: adding all three gives $2(c_1+c_2+c_3)=6 \implies c_1+c_2+c_3=3 \implies c_2=-1, c_1=3, c_3=1$.`,
  },
  {
    id: 'fin-b3-6',
    blockId: 'block-3',
    unitId: 'unit-post-1',
    tag: 'Matrix Space Coordinates',
    sourceRef: 'Anton §4.4 Ex. 8',
    prompt: String.raw`Suppose $V = M_{2\times 2}$ has ordered basis $S = \left\{\begin{bmatrix}1&0\\0&0\end{bmatrix}, \begin{bmatrix}0&0\\1&0\end{bmatrix}, \begin{bmatrix}0&1\\0&0\end{bmatrix}, \begin{bmatrix}0&0\\0&1\end{bmatrix}\right\}$ (**column-major** order). Find $(A)_S$ for $A = \begin{bmatrix} 5 & -2 \\ 7 & 4 \end{bmatrix}$.`,
    options: [
      { label: 'A', text: String.raw`$(5, -2, 7, 4)$` },
      { label: 'B', text: String.raw`$(5, 7, -2, 4)$` },
      { label: 'C', text: String.raw`$(5, 4, -2, 7)$` },
      { label: 'D', text: String.raw`$(7, 5, 4, -2)$` },
      { label: 'E', text: String.raw`$(4, -2, 7, 5)$` },
    ],
    correct: 'B',
    hint: String.raw`Read the SECOND basis matrix carefully—it puts $1$ in Row 2, Col 1 ($7$).`,
    solution: String.raw`Following the exact column-major order listed in $S$, $A = 5 E_{11} + 7 E_{21} + (-2) E_{12} + 4 E_{22}$, so $(A)_S = (5, 7, -2, 4)$.`,
  },
  {
    id: 'fin-b3-7',
    blockId: 'block-3',
    unitId: 'unit-post-1',
    tag: 'Gram–Schmidt Calculation',
    sourceRef: 'Anton §6.3 Ex. 8 Style',
    prompt: String.raw`Apply Gram–Schmidt to $\mathbf{u}_1 = (1, 1, 0, 0)$ and $\mathbf{u}_2 = (1, 0, 1, 1)$. What is $\mathbf{v}_2$ (orthogonal to $\mathbf{v}_1 = \mathbf{u}_1$)?`,
    options: [
      { label: 'A', text: String.raw`$\left(\frac{1}{2},\; -\frac{1}{2},\; 1,\; 1\right)$` },
      { label: 'B', text: String.raw`$\left(\frac{1}{3},\; -\frac{1}{3},\; 1,\; 1\right)$` },
      { label: 'C', text: String.raw`$(0, -1, 1, 1)$` },
      { label: 'D', text: String.raw`$\left(\frac{1}{\sqrt{2}},\; -\frac{1}{\sqrt{2}},\; 1,\; 1\right)$` },
      { label: 'E', text: String.raw`$\left(\frac{1}{2},\; \frac{1}{2},\; 1,\; 1\right)$` },
    ],
    correct: 'A',
    hint: String.raw`$\mathbf{v}_2 = \mathbf{u}_2 - \frac{\mathbf{u}_2\cdot\mathbf{v}_1}{\|\mathbf{v}_1\|^2}\mathbf{v}_1$ where $\mathbf{u}_2\cdot\mathbf{v}_1 = 1$ and $\|\mathbf{v}_1\|^2 = 2$.`,
    solution: String.raw`Compute $\mathbf{u}_2\cdot\mathbf{v}_1 = 1(1) + 0(1) + 0 + 0 = 1$ and $\|\mathbf{v}_1\|^2 = 1^2 + 1^2 = 2$. Thus:
$$\mathbf{v}_2 = (1, 0, 1, 1) - \frac{1}{2}(1, 1, 0, 0) = \left(\frac{1}{2},\; -\frac{1}{2},\; 1,\; 1\right),$$
and indeed $\mathbf{v}_1\cdot\mathbf{v}_2 = \frac{1}{2} - \frac{1}{2} = 0$.`,
  },
  {
    id: 'fin-b3-8',
    blockId: 'block-3',
    unitId: 'unit-post-1',
    tag: 'Orthogonal Projection & Distance',
    sourceRef: 'Anton §6.3 Ex. 7',
    prompt: String.raw`Let $W = \operatorname{span}\{\mathbf{q}_1, \mathbf{q}_2\} \subset \mathbb{R}^4$ where $\mathbf{q}_1 = \left(\frac{1}{2}, \frac{1}{2}, \frac{1}{2}, \frac{1}{2}\right)$ and $\mathbf{q}_2 = \left(\frac{1}{2}, -\frac{1}{2}, \frac{1}{2}, -\frac{1}{2}\right)$ form an orthonormal set. Find $\operatorname{proj}_W\mathbf{u}$ for $\mathbf{u} = (2, 0, 2, 4)$.`,
    options: [
      { label: 'A', text: String.raw`$(2, 2, 2, 2)$` },
      { label: 'B', text: String.raw`$(2, 3, 2, 3)$` },
      { label: 'C', text: String.raw`$(1, 3, 1, 3)$` },
      { label: 'D', text: String.raw`$(4, 0, 4, 0)$` },
      { label: 'E', text: String.raw`$(2, -2, 2, -2)$` },
    ],
    correct: 'A',
    hint: String.raw`Use Theorem 6.3.4(b): $\operatorname{proj}_W\mathbf{u} = (\mathbf{u}\cdot\mathbf{q}_1)\mathbf{q}_1 + (\mathbf{u}\cdot\mathbf{q}_2)\mathbf{q}_2$.`,
    solution: String.raw`Since $\|\mathbf{q}_1\| = \|\mathbf{q}_2\| = 1$ and $\mathbf{q}_1\cdot\mathbf{q}_2 = 0$, Theorem 6.3.4(b) gives $\mathbf{u}\cdot\mathbf{q}_1 = \frac{2+0+2+4}{2} = 4$ and $\mathbf{u}\cdot\mathbf{q}_2 = \frac{2-0+2-4}{2} = 0$, so:
$$\operatorname{proj}_W\mathbf{u} = 4\left(\frac{1}{2},\frac{1}{2},\frac{1}{2},\frac{1}{2}\right) + 0\,\mathbf{q}_2 = (2, 2, 2, 2).$$`,
  },
  {
    id: 'fin-b3-9',
    blockId: 'block-3',
    unitId: 'unit-post-1',
    tag: 'Orthogonal Coordinate Speed',
    sourceRef: 'Anton §6.3 Thm 6.3.2',
    prompt: String.raw`Vectors $\mathbf{v}_1 = (1, 1, 0)$, $\mathbf{v}_2 = (-1, 1, 0)$, $\mathbf{v}_3 = (0, 0, 2)$ form an orthogonal basis $S$ for $\mathbb{R}^3$. Express $\mathbf{u} = (3, 1, 6)$ in terms of $S$, i.e., find $(\mathbf{u})_S$.`,
    options: [
      { label: 'A', text: String.raw`$(4, -2, 12)$` },
      { label: 'B', text: String.raw`$(2, -1, 3)$` },
      { label: 'C', text: String.raw`$(2, -1, 6)$` },
      { label: 'D', text: String.raw`$(2, 1, 3)$` },
      { label: 'E', text: String.raw`$(1, -2, 3)$` },
    ],
    correct: 'B',
    hint: String.raw`Divide each dot product by $\|\mathbf{v}_i\|^2$: here $\|\mathbf{v}_1\|^2 = 2$, $\|\mathbf{v}_2\|^2 = 2$, $\|\mathbf{v}_3\|^2 = 4$.`,
    solution: String.raw`Compute $c_1 = \frac{3+1+0}{2} = 2$, $\;c_2 = \frac{-3+1+0}{2} = -1$, $\;c_3 = \frac{0+0+12}{4} = 3$. Check: $2(1,1,0) - 1(-1,1,0) + 3(0,0,2) = (3, 1, 6)$.`,
  },
  {
    id: 'fin-b3-10',
    blockId: 'block-3',
    unitId: 'unit-post-2',
    tag: 'Dimension & Subspaces',
    sourceRef: 'Anton §4.5',
    prompt: String.raw`Find the dimension of the subspace $W = \left\{\begin{bmatrix}a&b\\c&d\end{bmatrix} \in M_{2\times 2} : a + d = 0 \text{ and } b = c\right\}$ (trace-zero symmetric $2\times 2$ matrices).`,
    options: [
      { label: 'A', text: String.raw`$1$` },
      { label: 'B', text: String.raw`$2$` },
      { label: 'C', text: String.raw`$3$` },
      { label: 'D', text: String.raw`$4$` },
      { label: 'E', text: String.raw`$0$` },
    ],
    correct: 'B',
    hint: String.raw`Substitute $d = -a$ and $c = b$: $\begin{bmatrix}a&b\\b&-a\end{bmatrix} = a\begin{bmatrix}1&0\\0&-1\end{bmatrix} + b\begin{bmatrix}0&1\\1&0\end{bmatrix}$.`,
    solution: String.raw`Every matrix in $W$ has the form $a\begin{bmatrix}1&0\\0&-1\end{bmatrix} + b\begin{bmatrix}0&1\\1&0\end{bmatrix}$ for free scalars $a, b \in \mathbb{R}$. Since those two basis matrices are linearly independent, $\dim(W) = 2$ (equivalently, $\dim(M_{22}) = 4$ minus $2$ independent constraints $= 2$).`,
  },
  {
    id: 'fin-b3-11',
    blockId: 'block-3',
    unitId: 'unit-post-2',
    tag: 'Half-is-Enough',
    sourceRef: 'Anton Thm 4.5.4 Logic',
    prompt: String.raw`Which of the following statements about dimension and bases are **ALWAYS TRUE**?
**(I)** Any $5$ linearly independent matrices in $M_{2\times 3}$ span $M_{2\times 3}$.
**(II)** Any $4$ polynomials in $P_3$ that span $P_3$ are automatically linearly independent.
**(III)** If $W$ is a subspace of $\mathbb{R}^4$ with $\dim(W) = 4$, then $W = \mathbb{R}^4$.`,
    options: [
      { label: 'A', text: String.raw`(I) and (II) only` },
      { label: 'B', text: String.raw`(II) and (III) only` },
      { label: 'C', text: String.raw`(III) only` },
      { label: 'D', text: String.raw`(I) and (III) only` },
      { label: 'E', text: String.raw`All three (I), (II), and (III)` },
    ],
    correct: 'B',
    hint: String.raw`Check $\dim(M_{2\times 3}) = 2 \times 3 = 6$ vs $\dim(P_3) = 4$.`,
    solution: String.raw`- **(I) False:** $\dim(M_{2\times 3}) = 6$, so $5$ matrices can NEVER span a $6$-dimensional space.
- **(II) True:** Because $\dim(P_3) = 4$, Half-is-Enough (Thm 4.5.4) guarantees any spanning set of size $4$ is a basis (hence linearly independent).
- **(III) True:** The only $4$-dimensional subspace of $\mathbb{R}^4$ is $\mathbb{R}^4$ itself.`,
  },
  {
    id: 'fin-b3-12',
    blockId: 'block-3',
    unitId: 'unit-post-2',
    tag: 'Column Space & RREF',
    sourceRef: 'Anton §4.7 Ex. 7 & 10',
    prompt: String.raw`Let $A = \begin{bmatrix} 1 & 2 & 1 & 4 \\ 2 & 4 & 3 & 9 \\ 1 & 2 & 0 & 3 \end{bmatrix}$, which row-reduces to $\operatorname{rref}(A) = \begin{bmatrix} 1 & 2 & 0 & 3 \\ 0 & 0 & 1 & 1 \\ 0 & 0 & 0 & 0 \end{bmatrix}$. Which set is a valid **basis for $\operatorname{col}(A)$**?`,
    options: [
      { label: 'A', text: String.raw`$\left\{\begin{bmatrix}1\\0\\0\end{bmatrix},\; \begin{bmatrix}0\\1\\0\end{bmatrix}\right\}$` },
      { label: 'B', text: String.raw`$\left\{\begin{bmatrix}1\\2\\1\end{bmatrix},\; \begin{bmatrix}1\\3\\0\end{bmatrix}\right\}$` },
      { label: 'C', text: String.raw`$\left\{\begin{bmatrix}1\\2\\0\\3\end{bmatrix},\; \begin{bmatrix}0\\0\\1\\1\end{bmatrix}\right\}$` },
      { label: 'D', text: String.raw`$\left\{\begin{bmatrix}1\\2\\1\end{bmatrix},\; \begin{bmatrix}2\\4\\2\end{bmatrix}\right\}$` },
      { label: 'E', text: String.raw`$\left\{\begin{bmatrix}2\\4\\2\end{bmatrix},\; \begin{bmatrix}4\\9\\3\end{bmatrix}\right\}$` },
    ],
    correct: 'B',
    hint: String.raw`Leading $1$s sit in Columns $1$ and $3$ of $\operatorname{rref}(A)$—take Columns $1$ and $3$ from **ORIGINAL $A$**.`,
    solution: String.raw`Columns $1$ and $3$ contain the pivots of $\operatorname{rref}(A)$, so Columns $1$ and $3$ of **original $A$**—namely $(1,2,1)^T$ and $(1,3,0)^T$—form a basis for $\operatorname{col}(A) \subseteq \mathbb{R}^3$. Notice Option A wrongly used RREF columns and Option C listed $\operatorname{row}(A) \subseteq \mathbb{R}^4$.`,
  },
  {
    id: 'fin-b3-13',
    blockId: 'block-3',
    unitId: 'unit-post-2',
    tag: 'Fundamental Spaces & MATLAB',
    sourceRef: 'MATLAB · §4.7 null / colspace',
    isMatlab: true,
    prompt: String.raw`Let \`A\` be a $4\times 7$ matrix with \`rank(A) = 3\`. Which statement about MATLAB’s \`null(A)\`, \`null(A,'r')\`, and \`colspace(sym(A))\` is **TRUE**?`,
    options: [
      { label: 'A', text: String.raw`\`size(null(A))\` is \`7 × 4\`, and \`colspace(sym(A))\` has \`3\` columns in $\mathbb{R}^4$` },
      { label: 'B', text: String.raw`\`size(null(A))\` is \`4 × 3\`, and \`colspace(sym(A))\` has \`4\` columns in $\mathbb{R}^7$` },
      { label: 'C', text: String.raw`\`null(A)\` returns an exact rational RREF basis whereas \`null(A,'r')\` runs Gram–Schmidt orthonormalization` },
      { label: 'D', text: String.raw`\`colspace(sym(A))\` returns the columns of \`rref(A)\` containing pivots` },
      { label: 'E', text: String.raw`\`rank(A) + size(null(A), 2) = 4\`` },
    ],
    correct: 'A',
    hint: String.raw`Null vectors live in $\mathbb{R}^7$ with $\operatorname{nullity} = 7 - 3 = 4$ basis columns; column space vectors have height $m = 4$ with $\operatorname{rank} = 3$ basis columns.`,
    solution: String.raw`Because $A$ is $4\times 7$ with $\operatorname{rank}(A) = 3$, $\operatorname{null}(A) \subseteq \mathbb{R}^7$ has dimension $7 - 3 = 4$, so \`null(A)\` returns a \`7 × 4\` orthonormal basis matrix (\`null(A,'r')\` gives rational RREF basis). Meanwhile $\operatorname{col}(A) \subseteq \mathbb{R}^4$ has dimension $3$, so \`colspace(sym(A))\` returns $3$ basis columns of length $4$.`,
  },
  {
    id: 'fin-b3-14',
    blockId: 'block-3',
    unitId: 'unit-post-2',
    tag: 'Hill Encryption',
    sourceRef: 'Anton §10.14 Ex. 1 & Table 1',
    prompt: String.raw`Using Anton Table 1 ($A=1,\dots,Y=25, Z=0$), encipher the plaintext pair \`ZO\` under the Hill $2$-cipher key $A = \begin{bmatrix} 3 & 5 \\ 1 & 2 \end{bmatrix}$.`,
    options: [
      { label: 'A', text: String.raw`\`WD\`` },
      { label: 'B', text: String.raw`\`DZ\`` },
      { label: 'C', text: String.raw`\`XD\`` },
      { label: 'D', text: String.raw`\`ZE\`` },
      { label: 'E', text: String.raw`\`WC\`` },
    ],
    correct: 'A',
    hint: String.raw`Map \`Z\` $\to 0$ and \`O\` $\to 15$, compute $A\begin{bmatrix}0\\15\end{bmatrix}$, and reduce modulo $26$.`,
    solution: String.raw`With $Z = 0$ and $O = 15$,
$$A\mathbf{p} = \begin{bmatrix}3&5\\1&2\end{bmatrix}\begin{bmatrix}0\\15\end{bmatrix} = \begin{bmatrix}75\\30\end{bmatrix} \equiv \begin{bmatrix}23\\4\end{bmatrix} \pmod{26}$$
(since $75 = 2(26) + 23$ and $30 = 26 + 4$). In Table 1, $23 = W$ and $4 = D$, yielding \`WD\`.`,
  },
  {
    id: 'fin-b3-15',
    blockId: 'block-3',
    unitId: 'unit-post-2',
    tag: 'Hill Cipher & MATLAB mod()',
    sourceRef: 'Anton §10.14 Cor. 10.14.4 & MATLAB mod()',
    isMatlab: true,
    prompt: String.raw`Let $A = \begin{bmatrix} 7 & 4 \\ 1 & 3 \end{bmatrix}$ be a proposed Hill $2$-cipher matrix. Which statement about $A^{-1} \pmod{26}$ and MATLAB’s \`mod(-38, 26)\` is **TRUE**?`,
    options: [
      { label: 'A', text: String.raw`$\det(A) = 17$, $17^{-1} \equiv 23 \pmod{26}$, $A^{-1} \equiv \begin{bmatrix}17&12\\3&5\end{bmatrix} \pmod{26}$, and \`mod(-38,26)\` $= 14$` },
      { label: 'B', text: String.raw`$\det(A) = 17$, $17^{-1} \equiv 23 \pmod{26}$, $A^{-1} \equiv \begin{bmatrix}17&12\\3&5\end{bmatrix} \pmod{26}$, and \`mod(-38,26)\` $= -12$` },
      { label: 'C', text: String.raw`$A$ is NOT invertible $\bmod 26$ because $\det(A) = 17 > 13$` },
      { label: 'D', text: String.raw`$\det(A) = 17$, $17^{-1} \equiv 9 \pmod{26}$, and \`mod(-38,26)\` $= 14$` },
      { label: 'E', text: String.raw`$\det(A) = 17$, $A^{-1} \equiv \begin{bmatrix}17&14\\23&5\end{bmatrix} \pmod{26}$, and \`mod(-38,26)\` $= 12$` },
    ],
    correct: 'A',
    hint: String.raw`Check $17 \times 23 = 391 = 15(26) + 1$, multiply $23\begin{bmatrix}3&-4\\-1&7\end{bmatrix} \pmod{26}$, and note MATLAB \`mod\` returns $0..25$.`,
    solution: String.raw`Compute $\det(A) = 21 - 4 = 17$. Since $\gcd(17, 26) = 1$, Table 2 gives $17^{-1} \equiv 23 \pmod{26}$. Then:
$$A^{-1} \equiv 23\begin{bmatrix}3&-4\\-1&7\end{bmatrix} = \begin{bmatrix}69&-92\\-23&161\end{bmatrix} \equiv \begin{bmatrix}17&12\\3&5\end{bmatrix} \pmod{26}$$
(check: $69 = 2(26)+17$, $-92 = -4(26)+12$, $-23 = -26+3$, $161 = 6(26)+5$). And MATLAB \`mod(-38, 26)\` returns positive residue $26 - 12 = 14$.`,
  },
];

// Complete ordered bank of 30 cumulative questions
export const FINAL_EXAM_QUESTIONS: FinalExamQuestion[] = [
  ...BLOCK_3_FINAL_QS,
  ...BLOCK_2_FINAL_QS,
  ...BLOCK_1_FINAL_QS,
];

export function getQuestionsForExamMode(mode: 'post-midterm' | 'quick-sprint' | 'full-final'): FinalExamQuestion[] {
  if (mode === 'post-midterm') {
    return BLOCK_3_FINAL_QS; // 15 Qs
  }
  if (mode === 'quick-sprint') {
    // Balanced 20 Qs
    return [
      ...BLOCK_3_FINAL_QS.slice(0, 10),
      ...BLOCK_2_FINAL_QS.slice(0, 6),
      ...BLOCK_1_FINAL_QS.slice(0, 4),
    ];
  }
  // Full 30-question cumulative pool
  return FINAL_EXAM_QUESTIONS;
}
