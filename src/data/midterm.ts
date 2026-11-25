import { MCQQuestion } from '../types/curriculum';

export const MIDTERM_QUESTIONS: MCQQuestion[] = [
  {
    id: 'mt-1',
    unitId: 'unit-1',
    tag: 'Unit 1 · §5.1',
    sourceRef: 'Anton §5.1',
    prompt: String.raw`Let $A = \begin{bmatrix} 4 & 1 \\ -2 & 1 \end{bmatrix}$. Which statement about the eigenvalues of $A$ is TRUE?`,
    options: [
      { label: 'A', text: String.raw`The eigenvalues are $4$ and $1$` },
      { label: 'B', text: String.raw`The eigenvalues are $2$ and $3$` },
      { label: 'C', text: String.raw`Row-reducing $A$ to $I_2$ proves $\lambda = 1$ is the only eigenvalue` },
      { label: 'D', text: String.raw`The eigenvalues are $-2$ and $-3$` },
      { label: 'E', text: String.raw`$A$ has no real eigenvalues` },
    ],
    correct: 'B',
    hint: String.raw`Solve $p(\lambda) = \det(\lambda I - A) = \lambda^2 - \operatorname{tr}(A)\lambda + \det(A) = 0$.`,
    solution: String.raw`Compute $p(\lambda) = \det\begin{bmatrix}\lambda-4 & -1 \\ 2 & \lambda-1\end{bmatrix} = (\lambda-4)(\lambda-1) + 2 = \lambda^2 - 5\lambda + 6 = (\lambda-2)(\lambda-3) = 0$. Thus $\lambda = 2, 3$. (Row-reducing $A$ destroys eigenvalues!)`,
  },
  {
    id: 'mt-2',
    unitId: 'unit-1',
    tag: 'Unit 1 · §5.2 (Authentic Exam Style)',
    sourceRef: 'Anton §5.2 · Test #2 Style',
    prompt: String.raw`Suppose $A$ is a **diagonalizable** $3\times 3$ matrix whose characteristic polynomial is $p(\lambda) = (\lambda - 1)^3$. Find $A^{25}$.`,
    options: [
      { label: 'A', text: String.raw`$25 I_3$` },
      { label: 'B', text: String.raw`$0_{3\times 3}$` },
      { label: 'C', text: String.raw`$I_3$` },
      { label: 'D', text: String.raw`$3^{25} I_3$` },
      { label: 'E', text: String.raw`Cannot be determined without knowing the eigenvectors of $A$` },
    ],
    correct: 'C',
    hint: String.raw`Write $A = P D P^{-1}$ where $D$ contains the eigenvalues on its diagonal.`,
    solution: String.raw`Since $p(\lambda) = (\lambda - 1)^3$, all three eigenvalues of $A$ equal $1$, so $D = I_3$. Because $A$ is diagonalizable, $A = P D P^{-1} = P I_3 P^{-1} = I_3$. Therefore $A^{25} = I_3^{25} = I_3$.`,
  },
  {
    id: 'mt-3',
    unitId: 'unit-1',
    tag: 'Unit 1 · §5.5 (Authentic Exam Style)',
    sourceRef: 'Anton §5.5 · Test #2 Style',
    prompt: String.raw`Which of the stochastic matrices below is **regular**, and what is its steady-state probability vector $\mathbf{q}$?
$$A = \begin{bmatrix} 1/5 & 0 \\ 4/5 & 1 \end{bmatrix}, \qquad B = \begin{bmatrix} 1 & 2/3 \\ 0 & 1/3 \end{bmatrix}, \qquad C = \begin{bmatrix} 1/2 & 1 \\ 1/2 & 0 \end{bmatrix}$$`,
    options: [
      { label: 'A', text: String.raw`$A$ is regular; $\mathbf{q} = [0,\; 1]^T$` },
      { label: 'B', text: String.raw`$B$ is regular; $\mathbf{q} = [1,\; 0]^T$` },
      { label: 'C', text: String.raw`$C$ is regular; $\mathbf{q} = [1/3,\; 2/3]^T$` },
      { label: 'D', text: String.raw`$C$ is regular; $\mathbf{q} = [2/3,\; 1/3]^T$` },
      { label: 'E', text: String.raw`None of $A, B, C$ is regular` },
    ],
    correct: 'D',
    hint: String.raw`Check $A^k, B^k, C^2$ for zero entries; then solve $(C - I)\mathbf{q} = \mathbf{0}$ with $q_1 + q_2 = 1$.`,
    solution: String.raw`Both $A$ and $B$ have absorbing states, so their $0$ entries never vanish in any power $A^k$ or $B^k$. For $C$:
$$C^2 = \begin{bmatrix} 1/2 & 1 \\ 1/2 & 0 \end{bmatrix}^2 = \begin{bmatrix} 3/4 & 1/2 \\ 1/4 & 1/2 \end{bmatrix},$$
which has all strictly positive entries, proving $C$ is regular! Solving $(C - I)\mathbf{q} = \mathbf{0}$ gives $-\frac{1}{2}q_1 + q_2 = 0 \implies q_1 = 2q_2$. With $q_1 + q_2 = 1$, we get $\mathbf{q} = [2/3,\; 1/3]^T$.`,
  },
  {
    id: 'mt-4',
    unitId: 'unit-1',
    tag: 'Unit 1 · §5.5 (Authentic Exam Style)',
    sourceRef: 'Anton §5.5 · Test #2 Style',
    prompt: String.raw`A discrete dynamical system $\mathbf{v}_{t+1} = A\mathbf{v}_t$ has eigenvalues $\lambda_1 = 1$, $\lambda_2 = \frac{1}{2}$, $\lambda_3 = 0$ with corresponding eigenvectors $\mathbf{x}_1 = (60, 20, 30)^T$, $\mathbf{x}_2 = (-60, -30, 90)^T$, and $\mathbf{x}_3$. If $\mathbf{v}_0 = 500\mathbf{x}_1 + 200\mathbf{x}_2 + 100\mathbf{x}_3$, what is the **2nd component** of $\mathbf{v}_2$ (at $t = 2$)?`,
    options: [
      { label: 'A', text: String.raw`$10000$` },
      { label: 'B', text: String.raw`$8500$` },
      { label: 'C', text: String.raw`$7000$` },
      { label: 'D', text: String.raw`$11500$` },
      { label: 'E', text: String.raw`$-1500$` },
    ],
    correct: 'B',
    hint: String.raw`Use $\mathbf{v}_t = c_1\lambda_1^t\mathbf{x}_1 + c_2\lambda_2^t\mathbf{x}_2 + c_3\lambda_3^t\mathbf{x}_3$ at $t = 2$.`,
    solution: String.raw`At $t = 2$:
$$\mathbf{v}_2 = 500(1)^2\mathbf{x}_1 + 200\left(\frac{1}{2}\right)^2\mathbf{x}_2 + 100(0)^2\mathbf{x}_3 = 500\mathbf{x}_1 + 50\mathbf{x}_2 + \mathbf{0}.$$
Taking the 2nd component gives $500(20) + 50(-30) = 10000 - 1500 = 8500$.`,
  },
  {
    id: 'mt-5',
    unitId: 'unit-2',
    tag: 'Unit 2 · §10.3 (Authentic Exam Style)',
    sourceRef: 'Anton §10.3 · Test #2 Q10 Style',
    prompt: String.raw`Evaluate $\left(\dfrac{1}{2} + \dfrac{\sqrt{3}}{2}i\right)^{60}$.`,
    options: [
      { label: 'A', text: String.raw`$-1$` },
      { label: 'B', text: String.raw`$i$` },
      { label: 'C', text: String.raw`$1$` },
      { label: 'D', text: String.raw`$-i$` },
      { label: 'E', text: String.raw`$\dfrac{1}{2} - \dfrac{\sqrt{3}}{2}i$` },
    ],
    correct: 'C',
    hint: String.raw`Express $\frac{1}{2} + \frac{\sqrt{3}}{2}i$ as $e^{i\pi/3}$ and apply De Moivre's Theorem.`,
    solution: String.raw`Here $r = \sqrt{(1/2)^2 + (\sqrt{3}/2)^2} = 1$ and $\theta = \pi/3$. Thus:
$$\left(e^{i\pi/3}\right)^{60} = e^{i20\pi} = \cos(20\pi) + i\sin(20\pi) = 1.$$`,
  },
  {
    id: 'mt-6',
    unitId: 'unit-2',
    tag: 'Unit 2 · §10.1–10.2 (Authentic Exam Style)',
    sourceRef: 'Anton §10.1–10.2',
    prompt: String.raw`Determine which of the following statements hold for **all** complex numbers $z \in \mathbb{C}$:
**(I)** $\operatorname{Re}(iz) = \operatorname{Im}(z)$
**(II)** $z - \bar{z} = 2i\operatorname{Re}(z)$`,
    options: [
      { label: 'A', text: String.raw`(I) only` },
      { label: 'B', text: String.raw`(II) only` },
      { label: 'C', text: String.raw`Both (I) and (II)` },
      { label: 'D', text: String.raw`Neither (I) nor (II)` },
      { label: 'E', text: String.raw`Only when $|z| = 1$` },
    ],
    correct: 'D',
    hint: String.raw`Test $z = a + bi$ (for instance $z = 1 + 2i$) on both identities.`,
    solution: String.raw`Writing $z = a + bi$:
- $iz = -b + ai \implies \operatorname{Re}(iz) = -b = -\operatorname{Im}(z)$, which does NOT equal $\operatorname{Im}(z)$ when $b \neq 0$.
- $z - \bar{z} = (a+bi) - (a-bi) = 2bi = 2i\operatorname{Im}(z)$, which does NOT equal $2i\operatorname{Re}(z)$ when $a \neq b$.
Therefore **Neither** identity is always true.`,
  },
  {
    id: 'mt-7',
    unitId: 'unit-2',
    tag: 'Unit 2 · §10.3 + MATLAB',
    sourceRef: 'MATLAB Lab · §10.2',
    prompt: String.raw`Let \`z = -3 + 4i\` and \`A = [1+i, 2; 3i, 4]\` in MATLAB. Which pair of expressions gives the modulus $|z| = 5$ and the **plain (non-conjugate) transpose** $A^T$?`,
    options: [
      { label: 'A', text: String.raw`\`abs(z)\` and \`A.'\`` },
      { label: 'B', text: String.raw`\`abs(z)\` and \`A'\`` },
      { label: 'C', text: String.raw`\`mod(z)\` and \`A.'\`` },
      { label: 'D', text: String.raw`\`norm(z)\` and \`conj(A)\`` },
      { label: 'E', text: String.raw`\`angle(z)\` and \`A.'\`` },
    ],
    correct: 'A',
    isMatlab: true,
    hint: String.raw`Remember \`A'\` conjugates complex entries whereas \`A.'\` does not.`,
    solution: String.raw`In MATLAB, \`abs(z)\` computes the complex modulus $|z| = 5$. For transposition, \`A'\` takes the **conjugate transpose** $\bar{A}^T$, whereas \`A.'\` performs the plain transpose $A^T$ without conjugating.`,
  },
  {
    id: 'mt-8',
    unitId: 'unit-3',
    tag: 'Unit 3 · §3.2 (Authentic Exam Style)',
    sourceRef: 'Test #2 Q7 · Anton §3.2',
    prompt: String.raw`Given $\|\mathbf{u}\| = 2$, $\|\mathbf{v}\| = 3$, and $\mathbf{u}\cdot\mathbf{v} = -2$, evaluate $\|2\mathbf{u} - \mathbf{v}\|$.`,
    options: [
      { label: 'A', text: String.raw`$\sqrt{17}$` },
      { label: 'B', text: String.raw`$33$` },
      { label: 'C', text: String.raw`$\sqrt{33}$` },
      { label: 'D', text: String.raw`$1$` },
      { label: 'E', text: String.raw`$\sqrt{25}$` },
    ],
    correct: 'C',
    hint: String.raw`Expand $\|2\mathbf{u} - \mathbf{v}\|^2 = (2\mathbf{u}-\mathbf{v})\cdot(2\mathbf{u}-\mathbf{v})$ and remember the square root at the end.`,
    solution: String.raw`Compute the squared norm:
$$\|2\mathbf{u} - \mathbf{v}\|^2 = 4\|\mathbf{u}\|^2 - 4(\mathbf{u}\cdot\mathbf{v}) + \|\mathbf{v}\|^2 = 4(2^2) - 4(-2) + 3^2 = 16 + 8 + 9 = 33.$$
Taking the square root gives $\|2\mathbf{u} - \mathbf{v}\| = \sqrt{33}$.`,
  },
  {
    id: 'mt-9',
    unitId: 'unit-3',
    tag: 'Unit 3 · §3.3–3.4',
    sourceRef: 'Anton §3.3–3.4',
    prompt: String.raw`Let $\mathbf{u} = (4, -1, 3)$ and $\mathbf{a} = (1, 2, -2)$. Find the orthogonal projection $\operatorname{proj}_{\mathbf{a}}(\mathbf{u})$ and the shortest distance from $P_0(1, -2, 3)$ to the plane $2x - y + 2z - 5 = 0$.`,
    options: [
      { label: 'A', text: String.raw`$\operatorname{proj}_{\mathbf{a}}(\mathbf{u}) = \left(-\frac{4}{9},\; -\frac{8}{9},\; \frac{8}{9}\right)$ and $D = \frac{5}{3}$` },
      { label: 'B', text: String.raw`$\operatorname{proj}_{\mathbf{a}}(\mathbf{u}) = \left(-\frac{4}{3},\; -\frac{8}{3},\; \frac{8}{3}\right)$ and $D = \frac{5}{3}$` },
      { label: 'C', text: String.raw`$\operatorname{proj}_{\mathbf{a}}(\mathbf{u}) = \left(-\frac{4}{9},\; -\frac{8}{9},\; \frac{8}{9}\right)$ and $D = \frac{5}{9}$` },
      { label: 'D', text: String.raw`$\operatorname{proj}_{\mathbf{a}}(\mathbf{u}) = \left(\frac{4}{9},\; \frac{8}{9},\; -\frac{8}{9}\right)$ and $D = 5$` },
      { label: 'E', text: String.raw`$\operatorname{proj}_{\mathbf{a}}(\mathbf{u}) = \left(-\frac{16}{26},\; \frac{4}{26},\; -\frac{12}{26}\right)$ and $D = \frac{5}{3}$` },
    ],
    correct: 'A',
    hint: String.raw`Use $\frac{\mathbf{u}\cdot\mathbf{a}}{\|\mathbf{a}\|^2}\mathbf{a}$ (divide by $\|\mathbf{a}\|^2 = 9$!) and $D = \frac{|ax_0+by_0+cz_0+d|}{\sqrt{a^2+b^2+c^2}}$.`,
    solution: String.raw`First, $\mathbf{u}\cdot\mathbf{a} = 4(1) + (-1)(2) + 3(-2) = 4 - 2 - 6 = -4$ and $\|\mathbf{a}\|^2 = 1 + 4 + 4 = 9$. So:
$$\operatorname{proj}_{\mathbf{a}}(\mathbf{u}) = -\frac{4}{9}(1, 2, -2) = \left(-\frac{4}{9},\; -\frac{8}{9},\; \frac{8}{9}\right).$$
Second, the point-to-plane distance is:
$$D = \frac{|2(1) - (-2) + 2(3) - 5|}{\sqrt{2^2 + (-1)^2 + 2^2}} = \frac{|5|}{3} = \frac{5}{3}.$$`,
  },
  {
    id: 'mt-10',
    unitId: 'unit-3',
    tag: 'Unit 3 · §3.5 (Authentic Exam Style)',
    sourceRef: 'Anton §3.5 · Test #2 Style',
    prompt: String.raw`Find an equation of the plane passing through the three points $A(2, 1, 3)$, $B(3, -1, 5)$, and $C(1, 2, -3)$.`,
    options: [
      { label: 'A', text: String.raw`$10x + 4y - z - 21 = 0$` },
      { label: 'B', text: String.raw`$10x - 4y - z - 13 = 0$` },
      { label: 'C', text: String.raw`$10x + 4y + z - 27 = 0$` },
      { label: 'D', text: String.raw`$4x + 10y - z - 15 = 0$` },
      { label: 'E', text: String.raw`$10x + 4y - z + 21 = 0$` },
    ],
    correct: 'A',
    hint: String.raw`Form $\overrightarrow{AB}$ and $\overrightarrow{AC}$, compute $\mathbf{n} = \overrightarrow{AB}\times\overrightarrow{AC}$, then test all three points $A, B, C$ in the equation!`,
    solution: String.raw`Form $\overrightarrow{AB} = (1, -2, 2)$ and $\overrightarrow{AC} = (-1, 1, -6)$. Their cross product is:
$$\mathbf{n} = \overrightarrow{AB}\times\overrightarrow{AC} = (12 - 2,\; -(-6 + 2),\; 1 - 2) = (10, 4, -1).$$
Substituting $A(2, 1, 3)$ into $10(x-2) + 4(y-1) - 1(z-3) = 0$ yields $10x + 4y - z - 21 = 0$.`,
  },
  {
    id: 'mt-11',
    unitId: 'unit-3',
    tag: 'Unit 3 · §3.5 (Authentic Exam Style)',
    sourceRef: 'Test #2 Q9 · Anton §3.5',
    prompt: String.raw`Find the area of the triangle with vertices $A(1, 1, 2)$, $B(2, 1, 3)$, and $C(1, 3, 3)$.`,
    options: [
      { label: 'A', text: String.raw`$3$` },
      { label: 'B', text: String.raw`$\dfrac{9}{2}$` },
      { label: 'C', text: String.raw`$\dfrac{3}{2}$` },
      { label: 'D', text: String.raw`$\sqrt{3}$` },
      { label: 'E', text: String.raw`$6$` },
    ],
    correct: 'C',
    hint: String.raw`Area of $\triangle ABC = \frac{1}{2}\|\overrightarrow{AB} \times \overrightarrow{AC}\|$.`,
    solution: String.raw`Compute $\overrightarrow{AB} = (1, 0, 1)$ and $\overrightarrow{AC} = (0, 2, 1)$. Then:
$$\overrightarrow{AB}\times\overrightarrow{AC} = (0(1)-1(2),\; -(1(1)-1(0)),\; 1(2)-0(0)) = (-2, -1, 2).$$
Since $\|(-2,-1,2)\| = \sqrt{4+1+4} = 3$, the triangle area is $\frac{1}{2}(3) = \frac{3}{2}$.`,
  },
  {
    id: 'mt-12',
    unitId: 'unit-4',
    tag: 'Unit 4 · §4.1 (Authentic Exam Style)',
    sourceRef: 'Anton §4.1 · Test #2 Style',
    prompt: String.raw`Consider the real vector space $V = \{(u_1, u_2) : u_1 > 0\}$ with operations $\mathbf{u}\oplus\mathbf{v} = (u_1 v_1,\; u_2 + v_2)$ and $k\odot\mathbf{u} = (u_1^k,\; ku_2)$. What is the additive inverse $-\mathbf{u}$ of $\mathbf{u} = (u_1, u_2)$?`,
    options: [
      { label: 'A', text: String.raw`$(-u_1,\; -u_2)$` },
      { label: 'B', text: String.raw`$(1/u_1,\; 1/u_2)$` },
      { label: 'C', text: String.raw`$(1 - u_1,\; -u_2)$` },
      { label: 'D', text: String.raw`$(1/u_1,\; -u_2)$` },
      { label: 'E', text: String.raw`$(e^{-u_1},\; -u_2)$` },
    ],
    correct: 'D',
    hint: String.raw`Find $\mathbf{0}_V$ first from $\mathbf{u}\oplus\mathbf{0}_V = \mathbf{u}$, then solve $\mathbf{u}\oplus(-\mathbf{u}) = \mathbf{0}_V$.`,
    solution: String.raw`Since $(u_1 \cdot 1,\; u_2 + 0) = (u_1, u_2)$, the zero vector is $\mathbf{0}_V = (1, 0)$. Solving $\mathbf{u}\oplus(x_1, x_2) = (1, 0)$ gives $u_1 x_1 = 1 \implies x_1 = 1/u_1$ and $u_2 + x_2 = 0 \implies x_2 = -u_2$, so $-\mathbf{u} = (1/u_1, -u_2)$.`,
  },
  {
    id: 'mt-13',
    unitId: 'unit-4',
    tag: 'Unit 4 · §4.2 (Authentic Exam Style)',
    sourceRef: 'Anton §4.2 · Test #2 Style',
    prompt: String.raw`Among the following subsets of $\mathbb{R}^3$, which ONE is closed under **scalar multiplication** yet **NOT** closed under vector addition?`,
    options: [
      { label: 'A', text: String.raw`$W = \{(a, b, 1) : a, b \in \mathbb{R}\}$` },
      { label: 'B', text: String.raw`$W = \{(a, b, c) : a - 2c = 0\}$` },
      { label: 'C', text: String.raw`$W = \{(a, b, c) : c \ge 0\}$` },
      { label: 'D', text: String.raw`$W = \{(a, b, c) : ab \ge 0\}$` },
      { label: 'E', text: String.raw`$W = \{\mathbf{x} \in \mathbb{R}^3 : \mathbf{y}\cdot\mathbf{x} = 0\}$ for a fixed vector $\mathbf{y}$` },
    ],
    correct: 'D',
    hint: String.raw`Compare $(ka)(kb) = k^2(ab) \ge 0$ with $(2,1,0) + (-1,-2,0)$.`,
    solution: String.raw`For $W = \{(a, b, c) : ab \ge 0\}$, scaling $(a,b,c)$ by any $k \in \mathbb{R}$ gives $(ka)(kb) = k^2(ab) \ge 0$, so it IS closed under scalar multiplication. However, $(2, 1, 0) \in W$ and $(-1, -2, 0) \in W$, yet their sum $(1, -1, 0)$ has $ab = -1 < 0$, so it is NOT closed under addition!`,
  },
  {
    id: 'mt-14',
    unitId: 'unit-4',
    tag: 'Unit 4 · §4.2 (Authentic Exam Style)',
    sourceRef: 'Anton §4.2 · Test #2 Style',
    prompt: String.raw`How many of the following five subsets of $\mathbb{R}^3$ are valid **subspaces** of $\mathbb{R}^3$?
1. $W_1 = \{(a, b, 1)\}$
2. $W_2 = \{(a, b, c) : a - 2c = 0\}$
3. $W_3 = \{(a, b, c) : c \ge 0\}$
4. $W_4 = \{(a, b, c) : ab \ge 0\}$
5. $W_5 = \{\mathbf{x} \in \mathbb{R}^3 : \mathbf{y}\cdot\mathbf{x} = 0\}$ for a fixed $\mathbf{y} \in \mathbb{R}^3$`,
    options: [
      { label: 'A', text: String.raw`$0$` },
      { label: 'B', text: String.raw`$1$` },
      { label: 'C', text: String.raw`$2$` },
      { label: 'D', text: String.raw`$3$` },
      { label: 'E', text: String.raw`$4$` },
    ],
    correct: 'C',
    hint: String.raw`Test $\mathbf{0} \in W$, addition closure, and scalar multiplication closure on all five.`,
    solution: String.raw`Only **$2$** of the five are subspaces:
- $W_1$: fails $\mathbf{0}\notin W_1$, addition, and scalar mult.
- **$W_2$**: plane through the origin ($a-2c=0$) $\implies$ **Subspace!**
- $W_3$: fails negative scalar multiplication ($k = -1$).
- $W_4$: fails addition.
- **$W_5$**: homogeneous linear condition $\mathbf{y}\cdot\mathbf{x} = 0$ $\implies$ **Subspace!**`,
  },
  {
    id: 'mt-15',
    unitId: 'unit-1',
    tag: 'MATLAB Quick-Check (Authentic Exam Style)',
    sourceRef: 'Test #2 Q19 · MATLAB',
    prompt: String.raw`Which statement correctly describes ALL THREE MATLAB commands: \`abs(z)\`, \`tic; A^4; toc\`, and \`repmat(eye(2), 3, 2)\`?`,
    options: [
      { label: 'A', text: String.raw`\`abs(z)\` computes $|z|$; \`tic; A^4; toc\` times computing $A^4$; \`repmat(eye(2), 3, 2)\` builds a $6\times 4$ block tiling of $I_2$` },
      { label: 'B', text: String.raw`\`abs(z)\` takes $|\operatorname{Re}(z)|$; \`tic; A^4; toc\` times entrywise $A.^4$; \`repmat(eye(2), 3, 2)\` builds a $3\times 2$ matrix` },
      { label: 'C', text: String.raw`\`abs(z)\` computes $|z|$; \`tic; A^4; toc\` computes eigenvalues; \`repmat(eye(2), 3, 2)\` returns $I_6$` },
      { label: 'D', text: String.raw`\`abs(z)\` returns $z\bar{z} = |z|^2$; \`tic; A^4; toc\` times $A^4$; \`repmat(eye(2), 3, 2)\` builds a $6\times 4$ block tiling of $I_2$` },
      { label: 'E', text: String.raw`\`abs(z)\` computes $|z|$; \`tic; A^4; toc\` times $A^4$; \`repmat(eye(2), 3, 2)\` throws an error` },
    ],
    correct: 'A',
    isMatlab: true,
    hint: String.raw`Check whether \`abs(z)\` returns $|z|$ or $|z|^2$, and remember \`3\` vertical $\times$ \`2\` horizontal copies of $2\times 2$ \`eye(2)\` gives size $(3\cdot 2)\times(2\cdot 2) = 6\times 4$.`,
    solution: String.raw`- \`abs(z)\` returns the complex modulus $|z| = \sqrt{a^2 + b^2}$ (not $|z|^2$).
- \`tic; A^4; toc\` starts a stopwatch, multiplies $A^4$, and prints elapsed seconds.
- \`repmat(eye(2), 3, 2)\` repeats the $2\times 2$ identity matrix $3$ times vertically and $2$ times horizontally, forming a $6\times 4$ tiled matrix.`,
  },
];
