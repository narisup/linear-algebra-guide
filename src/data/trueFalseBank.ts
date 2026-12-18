export type TfUnitGroup = 'unit-1-2' | 'unit-3-4' | 'unit-5-6' | 'special';

export interface TrueFalseItem {
  id: string;
  unitLabel: string;
  unitGroup: TfUnitGroup;
  relatedLectureId: string;
  statement: string;
  answer: boolean;
  /** Concise proof (if true) or counterexample explanation (if false) */
  explanation: string;
  /** Optional display KaTeX showing the concrete counterexample or proof algebra */
  math?: string;
}

export const TRUE_FALSE_BANK: TrueFalseItem[] = [
  // --- Unit 1: Systems & Matrices ---
  {
    id: 'tf-1',
    unitLabel: 'Unit 1',
    unitGroup: 'unit-1-2',
    relatedLectureId: 'lec-1-3',
    statement: String.raw`For any $n \times n$ matrices $A$ and $B$, if $AB = 0$, then $A = 0$ or $B = 0$.`,
    answer: false,
    explanation:
      'Matrix multiplication has zero divisors: two nonzero matrices can multiply to the zero matrix.',
    math: String.raw`A = \begin{bmatrix} 1 & 0 \\ 0 & 0 \end{bmatrix}, \quad B = \begin{bmatrix} 0 & 0 \\ 0 & 1 \end{bmatrix} \implies AB = \begin{bmatrix} 0 & 0 \\ 0 & 0 \end{bmatrix}`,
  },
  {
    id: 'tf-2',
    unitLabel: 'Unit 1',
    unitGroup: 'unit-1-2',
    relatedLectureId: 'lec-1-3',
    statement: String.raw`For any $n \times n$ matrices $A$ and $B$, $(A + B)^2 = A^2 + 2AB + B^2$.`,
    answer: false,
    explanation:
      'Expanding $(A+B)(A+B)$ yields $A^2 + AB + BA + B^2$. Since matrix multiplication is not commutative in general, $AB + BA$ need not equal $2AB$.',
    math: String.raw`A = \begin{bmatrix} 1 & 0 \\ 0 & 0 \end{bmatrix}, \quad B = \begin{bmatrix} 0 & 1 \\ 0 & 0 \end{bmatrix} \implies AB = B \neq 0 = BA`,
  },
  {
    id: 'tf-3',
    unitLabel: 'Unit 1',
    unitGroup: 'unit-1-2',
    relatedLectureId: 'lec-1-4',
    statement: String.raw`If $A$ and $B$ are invertible $n \times n$ matrices, then $(AB)^{-1} = B^{-1}A^{-1}$.`,
    answer: true,
    explanation:
      'Verify directly by multiplying in both orders: $(AB)(B^{-1}A^{-1}) = A(BB^{-1})A^{-1} = AA^{-1} = I$, and similarly on the left.',
    math: String.raw`(AB)(B^{-1}A^{-1}) = A I A^{-1} = I`,
  },
  {
    id: 'tf-4',
    unitLabel: 'Unit 1',
    unitGroup: 'unit-1-2',
    relatedLectureId: 'lec-1-4',
    statement: String.raw`If $A$ and $B$ are invertible $n \times n$ matrices, then $A + B$ must also be invertible.`,
    answer: false,
    explanation:
      'Invertibility is not preserved under addition. Take $A = I$ and $B = -I$: both are invertible, yet $A + B = 0$ is singular.',
    math: String.raw`A = I_2, \quad B = -I_2 \implies A + B = \begin{bmatrix} 0 & 0 \\ 0 & 0 \end{bmatrix}`,
  },
  {
    id: 'tf-5',
    unitLabel: 'Unit 1',
    unitGroup: 'unit-1-2',
    relatedLectureId: 'lec-1-2',
    statement: String.raw`A homogeneous linear system $A\mathbf{x} = \mathbf{0}$ with more unknowns than equations always has infinitely many solutions.`,
    answer: true,
    explanation: String.raw`If $A$ is $m \times n$ with $n > m$, there are at most $m$ pivot columns, leaving at least $n - m \ge 1$ free variables. Since $\mathbf{x} = \mathbf{0}$ is always a solution, the system is consistent with infinitely many solutions.`,
  },
  {
    id: 'tf-6',
    unitLabel: 'Unit 1',
    unitGroup: 'unit-1-2',
    relatedLectureId: 'lec-1-5',
    statement: String.raw`Every elementary matrix is invertible, and its inverse is also an elementary matrix.`,
    answer: true,
    explanation:
      'Each elementary row operation can be undone by a single elementary row operation of the same type (swap again, scale by $1/k$, or subtract $k$ times the same row).',
  },

  // --- Unit 2: Determinants ---
  {
    id: 'tf-7',
    unitLabel: 'Unit 2',
    unitGroup: 'unit-1-2',
    relatedLectureId: 'lec-2-2',
    statement: String.raw`For all $n \times n$ matrices $A$ and $B$, $\det(A + B) = \det(A) + \det(B)$.`,
    answer: false,
    explanation: String.raw`The determinant is multiplicative ($\det(AB) = \det(A)\det(B)$), not additive. Adding two identity matrices scales the determinant by $2^n$, not $2$.`,
    math: String.raw`\det(I_2 + I_2) = \det(2I_2) = 4 \neq 1 + 1 = \det(I_2) + \det(I_2)`,
  },
  {
    id: 'tf-8',
    unitLabel: 'Unit 2',
    unitGroup: 'unit-1-2',
    relatedLectureId: 'lec-2-2',
    statement: String.raw`If $A$ is a $3 \times 3$ matrix with $\det(A) = 5$, then $\det(2A) = 10$.`,
    answer: false,
    explanation: String.raw`Multiplying every row of an $n \times n$ matrix by $k$ multiplies the determinant by $k^n$, not $k$. For $n = 3$, $\det(2A) = 2^3 \det(A) = 40$.`,
    math: String.raw`\det(kA) = k^n \det(A) \implies \det(2A) = 2^3(5) = 40`,
  },
  {
    id: 'tf-9',
    unitLabel: 'Unit 2',
    unitGroup: 'unit-1-2',
    relatedLectureId: 'lec-2-3',
    statement: String.raw`If $A$ is an $n \times n$ matrix satisfying $A^T = -A$ (skew-symmetric) and $n$ is odd, then $\det(A) = 0$.`,
    answer: true,
    explanation: String.raw`Using $\det(A^T) = \det(A)$ and $\det(-A) = (-1)^n \det(A)$, odd $n$ gives $\det(A) = -\det(A)$, forcing $\det(A) = 0$.`,
    math: String.raw`\det(A) = \det(A^T) = \det(-A) = (-1)^n \det(A) = -\det(A) \implies \det(A) = 0`,
  },
  {
    id: 'tf-10',
    unitLabel: 'Unit 2',
    unitGroup: 'unit-1-2',
    relatedLectureId: 'lec-2-2',
    statement: String.raw`Adding a multiple of one row of $A$ to another row changes the sign of $\det(A)$.`,
    answer: false,
    explanation: String.raw`Swapping two rows flips the sign of $\det(A)$. Adding a multiple of one row to another leaves $\det(A)$ completely unchanged.`,
  },

  // --- Unit 3: Vectors & Geometry ---
  {
    id: 'tf-11',
    unitLabel: 'Unit 3',
    unitGroup: 'unit-3-4',
    relatedLectureId: 'lec-23',
    statement: String.raw`If $\mathbf{u} \cdot \mathbf{v} = \mathbf{u} \cdot \mathbf{w}$ and $\mathbf{u} \neq \mathbf{0}$, then $\mathbf{v} = \mathbf{w}$.`,
    answer: false,
    explanation: String.raw`Dot products do not satisfy cancellation: $\mathbf{u} \cdot (\mathbf{v} - \mathbf{w}) = 0$ only implies that $\mathbf{v} - \mathbf{w}$ is orthogonal to $\mathbf{u}$.`,
    math: String.raw`\mathbf{u}=(1,0),\; \mathbf{v}=(1,0),\; \mathbf{w}=(1,5) \implies \mathbf{u}\cdot\mathbf{v} = 1 = \mathbf{u}\cdot\mathbf{w}`,
  },
  {
    id: 'tf-12',
    unitLabel: 'Unit 3',
    unitGroup: 'unit-3-4',
    relatedLectureId: 'lec-25',
    statement: String.raw`For all vectors $\mathbf{u}, \mathbf{v}, \mathbf{w} \in \mathbb{R}^3$, the cross product is associative: $(\mathbf{u} \times \mathbf{v}) \times \mathbf{w} = \mathbf{u} \times (\mathbf{v} \times \mathbf{w})$.`,
    answer: false,
    explanation:
      'The cross product is not associative. Standard basis vectors provide a one-line counterexample.',
    math: String.raw`(\mathbf{i} \times \mathbf{i}) \times \mathbf{j} = \mathbf{0}, \quad \text{but} \quad \mathbf{i} \times (\mathbf{i} \times \mathbf{j}) = \mathbf{i} \times \mathbf{k} = -\mathbf{j}`,
  },
  {
    id: 'tf-13',
    unitLabel: 'Unit 3',
    unitGroup: 'unit-3-4',
    relatedLectureId: 'lec-24',
    statement: String.raw`For any nonzero vector $\mathbf{a}$ and any vector $\mathbf{b}$ in $\mathbb{R}^n$, the component $\mathbf{b} - \operatorname{proj}_{\mathbf{a}}\mathbf{b}$ is orthogonal to $\mathbf{a}$.`,
    answer: true,
    explanation: String.raw`Taking the dot product with $\mathbf{a}$ cancels $\|\mathbf{a}\|^2$ directly, giving $\mathbf{a} \cdot \mathbf{b} - \mathbf{a} \cdot \mathbf{b} = 0$.`,
    math: String.raw`\mathbf{a} \cdot \left(\mathbf{b} - \frac{\mathbf{a}\cdot\mathbf{b}}{\|\mathbf{a}\|^2}\mathbf{a}\right) = \mathbf{a}\cdot\mathbf{b} - \frac{\mathbf{a}\cdot\mathbf{b}}{\|\mathbf{a}\|^2}(\mathbf{a}\cdot\mathbf{a}) = 0`,
  },

  // --- Unit 4: Vector Spaces & Linear Structure ---
  {
    id: 'tf-14',
    unitLabel: 'Unit 4',
    unitGroup: 'unit-3-4',
    relatedLectureId: 'lec-27',
    statement: String.raw`The union $W_1 \cup W_2$ of two subspaces of a vector space $V$ is always a subspace of $V$.`,
    answer: false,
    explanation:
      'The intersection $W_1 \cap W_2$ is always a subspace, but the union fails closure under addition unless one subspace contains the other.',
    math: String.raw`W_1 = x\text{-axis},\; W_2 = y\text{-axis} \implies (1,0) + (0,1) = (1,1) \notin W_1 \cup W_2`,
  },
  {
    id: 'tf-15',
    unitLabel: 'Unit 4',
    unitGroup: 'unit-3-4',
    relatedLectureId: 'lec-27',
    statement: String.raw`The set of all solutions to a nonhomogeneous linear system $A\mathbf{x} = \mathbf{b}$ (with $\mathbf{b} \neq \mathbf{0}$) is a subspace of $\mathbb{R}^n$.`,
    answer: false,
    explanation: String.raw`Every subspace must contain the zero vector. Here $A\mathbf{0} = \mathbf{0} \neq \mathbf{b}$, so $\mathbf{0}$ is not in the solution set.`,
  },
  {
    id: 'tf-16',
    unitLabel: 'Unit 4',
    unitGroup: 'unit-3-4',
    relatedLectureId: 'lec-post-2',
    statement: String.raw`Any set of $4$ vectors in $\mathbb{R}^3$ is linearly dependent.`,
    answer: true,
    explanation: String.raw`Since $\dim(\mathbb{R}^3) = 3$, any set with strictly more than $3$ vectors in $\mathbb{R}^3$ must be linearly dependent (equivalently, $A\mathbf{c} = \mathbf{0}$ has a free variable).`,
  },
  {
    id: 'tf-17',
    unitLabel: 'Unit 4',
    unitGroup: 'unit-3-4',
    relatedLectureId: 'lec-post-2',
    statement: String.raw`If a set of vectors $\{\mathbf{v}_1, \mathbf{v}_2, \mathbf{v}_3\}$ contains no scalar multiples of one another, then the set is linearly independent.`,
    answer: false,
    explanation:
      'Pairwise non-parallel only guarantees independence for 2 vectors. With 3 vectors, one can be a linear combination of the other two without being a multiple of either.',
    math: String.raw`\{(1,0),\, (0,1),\, (1,1)\} \subset \mathbb{R}^2 \text{ is dependent since } (1,0)+(0,1)-(1,1)=\mathbf{0}`,
  },

  // --- Unit 5: Basis, Dimension & Orthogonality ---
  {
    id: 'tf-18',
    unitLabel: 'Unit 5',
    unitGroup: 'unit-5-6',
    relatedLectureId: 'lec-post-6',
    statement: String.raw`Elementary row operations do not change the column space of a matrix $A$.`,
    answer: false,
    explanation: String.raw`Row operations preserve the row space and null space, but they generally change the column space. Always take pivot columns from the original matrix $A$, not from $\operatorname{rref}(A)$.`,
    math: String.raw`A = \begin{bmatrix} 1 & 2 \\ 2 & 4 \end{bmatrix} \to \operatorname{rref}(A) = \begin{bmatrix} 1 & 2 \\ 0 & 0 \end{bmatrix}, \quad \operatorname{col}(A) = \operatorname{span}\{(1,2)\} \neq \operatorname{span}\{(1,0)\}`,
  },
  {
    id: 'tf-19',
    unitLabel: 'Unit 5',
    unitGroup: 'unit-5-6',
    relatedLectureId: 'lec-post-6',
    statement: String.raw`For any $m \times n$ matrix $A$, $\operatorname{rank}(A) + \operatorname{nullity}(A) = n$ (the number of columns).`,
    answer: true,
    explanation: String.raw`By the Rank-Nullity Theorem, every column of $\operatorname{rref}(A)$ is either a pivot column (counted in $\operatorname{rank}(A)$) or a free-variable column (counted in $\operatorname{nullity}(A)$).`,
  },
  {
    id: 'tf-20',
    unitLabel: 'Unit 5',
    unitGroup: 'unit-5-6',
    relatedLectureId: 'lec-post-4',
    statement: String.raw`Any orthogonal set of nonzero vectors in $\mathbb{R}^n$ is linearly independent.`,
    answer: true,
    explanation: String.raw`If $c_1\mathbf{v}_1 + \dots + c_k\mathbf{v}_k = \mathbf{0}$, dotting both sides with $\mathbf{v}_j$ kills every term except $c_j \|\mathbf{v}_j\|^2 = 0$. Since $\mathbf{v}_j \neq \mathbf{0}$, every $c_j = 0$.`,
  },
  {
    id: 'tf-21',
    unitLabel: 'Unit 5',
    unitGroup: 'unit-5-6',
    relatedLectureId: 'lec-post-5',
    statement: String.raw`If $S$ is a linearly independent set of $n$ vectors in an $n$-dimensional vector space $V$, then $S$ automatically spans $V$.`,
    answer: true,
    explanation:
      'In a finite-dimensional space of dimension $n$, any set of exactly $n$ vectors that is linearly independent is automatically a basis (and vice versa for spanning).',
  },

  // --- Unit 6: Eigenvalues & Diagonalization ---
  {
    id: 'tf-22',
    unitLabel: 'Unit 6',
    unitGroup: 'unit-5-6',
    relatedLectureId: 'lec-14-15',
    statement: String.raw`An $n \times n$ matrix $A$ is invertible if and only if $\lambda = 0$ is not an eigenvalue of $A$.`,
    answer: true,
    explanation: String.raw`$\lambda = 0$ is an eigenvalue precisely when $A\mathbf{x} = 0\mathbf{x} = \mathbf{0}$ has a nontrivial solution, which is equivalent to $A$ being singular.`,
  },
  {
    id: 'tf-23',
    unitLabel: 'Unit 6',
    unitGroup: 'unit-5-6',
    relatedLectureId: 'lec-16',
    statement: String.raw`Every invertible $n \times n$ matrix is diagonalizable.`,
    answer: false,
    explanation: String.raw`Invertibility ($\det(A) \neq 0$) and diagonalizability ($n$ linearly independent eigenvectors) are independent properties. A shear matrix is invertible yet not diagonalizable.`,
    math: String.raw`A = \begin{bmatrix} 1 & 1 \\ 0 & 1 \end{bmatrix}: \quad \det(A) = 1 \neq 0, \text{ but } E_{\lambda=1} = \operatorname{span}\{(1,0)\} \text{ has dimension } 1`,
  },
  {
    id: 'tf-24',
    unitLabel: 'Unit 6',
    unitGroup: 'unit-5-6',
    relatedLectureId: 'lec-16',
    statement: String.raw`If $A$ and $B$ are similar matrices ($B = P^{-1}AP$), then $A$ and $B$ have the same eigenvalues and the same eigenvectors.`,
    answer: false,
    explanation: String.raw`Similar matrices share the same characteristic polynomial and eigenvalues, but their eigenvectors transform via $P$: if $A\mathbf{v} = \lambda \mathbf{v}$, then $B(P^{-1}\mathbf{v}) = \lambda(P^{-1}\mathbf{v})$.`,
  },
  {
    id: 'tf-25',
    unitLabel: 'Unit 6',
    unitGroup: 'unit-5-6',
    relatedLectureId: 'lec-14-15',
    statement: String.raw`If an $n \times n$ matrix $A$ has $n$ distinct real eigenvalues, then $A$ is guaranteed to be diagonalizable.`,
    answer: true,
    explanation:
      'Eigenvectors corresponding to distinct eigenvalues are always linearly independent, so $n$ distinct eigenvalues immediately yield a basis of $n$ eigenvectors.',
  },
  {
    id: 'tf-26',
    unitLabel: 'Unit 6',
    unitGroup: 'unit-5-6',
    relatedLectureId: 'lec-17-18',
    statement: String.raw`Every stochastic (Markov) matrix has $\lambda = 1$ as an eigenvalue.`,
    answer: true,
    explanation: String.raw`Each column of a stochastic matrix $P$ sums to $1$, so each row of $P^T$ sums to $1$, meaning $P^T \mathbf{1} = 1 \cdot \mathbf{1}$. Since $P$ and $P^T$ have the same eigenvalues, $\lambda = 1$ is always an eigenvalue of $P$.`,
  },

  // --- Special Topics: Complex & Cryptography ---
  {
    id: 'tf-27',
    unitLabel: 'Complex',
    unitGroup: 'special',
    relatedLectureId: 'lec-19-20',
    statement: String.raw`For any two complex numbers $z_1$ and $z_2$, $|z_1 z_2| = |z_1||z_2|$ and $\overline{z_1 z_2} = \overline{z_1}\,\overline{z_2}$.`,
    answer: true,
    explanation: String.raw`Both modulus and conjugation are multiplicative across complex products (immediately visible in polar form $r_1 e^{i\theta_1} \cdot r_2 e^{i\theta_2} = r_1 r_2 e^{i(\theta_1+\theta_2)}$).`,
  },
  {
    id: 'tf-28',
    unitLabel: 'Cryptography',
    unitGroup: 'special',
    relatedLectureId: 'lec-post-7',
    statement: String.raw`Any $2 \times 2$ integer matrix $A$ with $\det(A) \not\equiv 0 \pmod{26}$ is a valid Hill cipher encryption key modulo $26$.`,
    answer: false,
    explanation: String.raw`To invert $A$ modulo $26$, $\det(A)$ must have a modular reciprocal mod $26$, which requires $\gcd(\det(A), 26) = 1$ (not divisible by $2$ or $13$). Having $\det(A) = 2$ is nonzero mod $26$ yet not invertible.`,
    math: String.raw`\det(A) = 2 \not\equiv 0 \pmod{26}, \quad \text{but } \gcd(2, 26) = 2 \neq 1`,
  },
];
