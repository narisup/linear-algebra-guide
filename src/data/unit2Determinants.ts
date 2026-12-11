import { UnitData } from '../types/curriculum';

export const UNIT_2_DETERMINANTS: UnitData = {
  id: 'unit-2-determinants',
  unitCategory: 'core',
  unitCode: 'Unit 2',
  number: 2,
  title: 'Determinants',
  shortTitle: 'Determinants',
  overviewDescription:
    'Cofactor expansion, row-operation evaluation rules, signed area scaling, and determinant properties.',
  sections: '2.1–2.3',
  accent: 'amber',
  lectures: [
    // =========================================================================
    // 2.1 COFACTOR EXPANSION (§2.1)
    // =========================================================================
    {
      id: 'lec-2-1',
      unitId: 'unit-2-determinants',
      numberLabel: '2.1',
      sectionRef: '2.1',
      antonSectionRef: 'Anton 11th ed. §2.1',
      referencePdf: 'ch2-determinants.pdf (Anton §2.1, pp. 105–112)',
      title: 'Cofactor Expansion',
      bigIdea:
        'Expanding along any row or column multiplies entries by signed submatrix minors, turning an n × n determinant into smaller determinants and yielding the triangular diagonal-product shortcut.',
      flowType: 'rules-first',
      visualizerId: 'cofactor-expansion',
      quickFormulas: [
        {
          label: '2 × 2 Base Formula & 1 × 1 Case',
          math: String.raw`\det[a_{11}] = a_{11},\qquad \det\begin{bmatrix} a & b \\ c & d \end{bmatrix} = ad - bc`,
          rule: 'det(A) is a real number, whereas A itself is a matrix.',
        },
        {
          label: 'Minor Mᵢⱼ & Cofactor Cᵢⱼ',
          math: String.raw`M_{ij} = \det(\text{submatrix deleting row } i,\; \text{col } j),\qquad C_{ij} = (-1)^{i+j} M_{ij}`,
          rule: String.raw`Signs $(-1)^{i+j}$ follow a checkerboard pattern starting with $+$ in position $(1, 1)$.`,
        },
        {
          label: 'Cofactor Expansion Invariance (Thm 2.1.1)',
          math: String.raw`\det(A) = \sum_{j=1}^n a_{ij} C_{ij} = \sum_{i=1}^n a_{ij} C_{ij}`,
          rule: 'Always expand along the row or column containing the greatest number of zeros.',
        },
        {
          label: 'Triangular Matrix Determinant (Thm 2.1.2)',
          math: String.raw`A \text{ upper/lower triangular or diagonal} \implies \det(A) = a_{11} a_{22} \cdots a_{nn}`,
          rule: 'The diagonal arrow rule works only for 2×2 and 3×3 matrices—never for 4×4 or larger.',
        },
      ],
      aiStarterPrompts: [
        String.raw`Why does expanding along different rows or columns always give the exact same determinant?`,
        String.raw`How do I keep the checkerboard sign pattern $(-1)^{i+j}$ straight when expanding along Row 2 or Column 2?`,
        String.raw`Why does the 3×3 diagonal arrow technique fail on $4\times 4$ matrices?`,
      ],
      stage1Hook: {
        question:
          'How do we extend the 2 × 2 quantity ad - bc to square matrices of any size n × n, and why do zeros dramatically reduce the work?',
        narrative: String.raw`For a $2 \times 2$ matrix $\begin{bmatrix}a&b\\c&d\end{bmatrix}$, the number $ad - bc$ measures the signed area of the parallelogram formed by its columns and determines whether the matrix is invertible. To extend that measurement to $3 \times 3$, $4 \times 4$, and general $n \times n$ matrices, we break larger matrices down recursively into smaller ones.

Deleting row $i$ and column $j$ from an $n \times n$ matrix leaves an $(n-1) \times (n-1)$ submatrix whose determinant is the **minor** $M_{ij}$. Multiplying by an alternating checkerboard sign $(-1)^{i+j}$ turns that minor into the **cofactor** $C_{ij}$. Remarkable invariance holds: summing $a_{ij} C_{ij}$ across **any** single row or **any** single column always produces the exact same number $\det(A)$.

Choosing a row or column rich in zeros eliminates most cofactor terms immediately, and for triangular matrices this collapses the entire calculation to multiplying the main diagonal.`,
        visualCaption:
          'Hover or click any entry aᵢⱼ in the 3×3 matrix to cross out row i and column j, revealing the surviving 2×2 minor Mᵢⱼ and checkerboard sign (−1)ⁱ⁺ʲ for cofactor Cᵢⱼ.',
        takeaway:
          'Cofactor expansion computes det(A) recursively along any row or column; picking rows or columns packed with zeros collapses higher-order determinants quickly.',
      },
      stage2Theory: {
        sourcePdf: 'Anton Ch. 2 (§2.1, pp. 105–112)',
        items: [
          {
            badge: 'Minors, Cofactors & Expansion (Anton §2.1 Defs. 1–2, Thm 2.1.1)',
            title: 'Minors Mᵢⱼ, Cofactors Cᵢⱼ & General Cofactor Expansion',
            formalStatement: String.raw`Let $A = [a_{ij}]$ be an $n \times n$ square matrix ($n \ge 2$). The **minor** $M_{ij}$ is the determinant of the $(n-1) \times (n-1)$ submatrix obtained by deleting row $i$ and column $j$. The **cofactor** of $a_{ij}$ is the signed number
$$C_{ij} = (-1)^{i+j} M_{ij}.$$
**Theorem 2.1.1:** Regardless of which row $i$ or column $j$ is chosen, the cofactor expansion
$$\det(A) = a_{i1}C_{i1} + a_{i2}C_{i2} + \cdots + a_{in}C_{in} = a_{1j}C_{1j} + a_{2j}C_{2j} + \cdots + a_{nj}C_{nj}$$
always produces the exact same number $\det(A)$.`,
            math: String.raw`\text{Checkerboard signs: } \begin{bmatrix} + & - & + & - \\ - & + & - & + \\ + & - & + & - \\ - & + & - & + \end{bmatrix}`,
            visualTranslation: String.raw`Each term weights an entry $a_{ij}$ by its signed complementary sub-determinant $C_{ij}$. Whenever $a_{ij} = 0$, that entire cofactor $M_{ij}$ never needs to be computed.`,
          },
          {
            badge: 'Triangular Shortcut & Size Bounds (Anton Theorem 2.1.2)',
            title: 'Determinant of a Triangular Matrix & Arrow Method Limits',
            formalStatement: String.raw`**Theorem 2.1.2:** If $A$ is an $n \times n$ upper triangular, lower triangular, or diagonal matrix, then $\det(A)$ equals the **product** of its main diagonal entries:
$$\det(A) = a_{11} a_{22} \cdots a_{nn}.$$
For $2 \times 2$ and $3 \times 3$ matrices, summing downward diagonal products minus upward diagonal products matches cofactor expansion, yet this arrow shortcut **fails** for $4 \times 4$ and higher.`,
            math: String.raw`\det(\text{Triangular } A) = \prod_{i=1}^n a_{ii}`,
            visualTranslation: String.raw`In a lower or upper triangular matrix, expanding repeatedly along the corner with $n - 1$ zeros peels off one diagonal factor at a time.`,
          },
        ],
        examRadar: [
          {
            trapTitle: String.raw`Pitfall #1: Missing the Alternating $(-1)^{i+j}$ Sign`,
            detail: String.raw`Expanding along Row 2 or Column 2 starts with a **minus** sign at $(2,1)$ and $(1,2)$ since $(-1)^{2+1} = -1$. Only entries where $i + j$ is even satisfy $C_{ij} = M_{ij}$.`,
          },
          {
            trapTitle: 'Pitfall #2: Using 3×3 Diagonal Arrows on a 4×4 Matrix',
            detail: String.raw`A $4 \times 4$ determinant has $4! = 24$ signed permutation terms, while repeating the columns and multiplying diagonals only captures $8$ of them. Always use cofactor expansion or row reduction for $n \ge 4$.`,
          },
          {
            trapTitle: 'Pitfall #3: Summing Diagonal Entries of a Triangular Matrix',
            detail: String.raw`The sum of main diagonal entries is the **trace** $\operatorname{tr}(A)$; the determinant of a triangular matrix is the **product** $a_{11}a_{22}\cdots a_{nn}$.`,
          },
        ],
      },
      stage3Walkthrough1: {
        title: 'Row vs. Column Expansion & Smart Zero Hunting in 4 × 4',
        sourceRef: 'Anton §2.1 Examples 3–5 (pp. 108–109)',
        difficulty: 'Foundational',
        problemStatement: String.raw`**Part A:** Evaluate $\det(A) = \begin{vmatrix} 3 & 1 & 0 \\ -2 & -4 & 3 \\ 5 & 4 & -2 \end{vmatrix}$ by expanding along Row 1.
**Part B:** Evaluate $\det(B) = \begin{vmatrix} 1 & 0 & 0 & -1 \\ 3 & 1 & 2 & 2 \\ 1 & 0 & -2 & 1 \\ 2 & 0 & 0 & 1 \end{vmatrix}$ using the column with the most zeros.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Part A: Expand Along Row 1 (Signs +, -, +)',
            narration: String.raw`Entry $(1,3)$ is $0$, leaving only two $2 \times 2$ minors along Row 1 (note the $-$ sign on $(1,2)$):`,
            algebra: String.raw`\det(A) = 3\begin{vmatrix}-4&3\\4&-2\end{vmatrix} - 1\begin{vmatrix}-2&3\\5&-2\end{vmatrix} + 0 = 3(8 - 12) - 1(4 - 15) = -12 + 11 = -1`,
            visualCue: 'Expanding along Column 3 instead would also yield -1.',
          },
          {
            stepNumber: 2,
            title: 'Part B: Expand Along Column 2 of 4 × 4 Matrix B',
            narration: String.raw`Column 2 has three zeros and a single $1$ in position $(2,2)$, where $(-1)^{2+2} = +1$:`,
            algebra: String.raw`\det(B) = +1 \cdot \begin{vmatrix} 1 & 0 & -1 \\ 1 & -2 & 1 \\ 2 & 0 & 1 \end{vmatrix}`,
            visualCue: 'Three zeros eliminate three 3×3 submatrices immediately.',
            qa: {
              id: 'qa-2-1-s2',
              studentName: 'Sofia',
              studentInitials: 'SF',
              avatarColor: 'amber',
              question: String.raw`Why did we not have to negate that leading $1$ from Column 2?`,
              answer: String.raw`Entry $b_{22} = 1$ sits in Row $2$, Column $2$, so its checkerboard sign is $(-1)^{2+2} = (-1)^4 = +1$.`,
            },
          },
          {
            stepNumber: 3,
            title: 'Expand the Remaining 3 × 3 Along Column 2 Again',
            narration: String.raw`Column 2 of the $3 \times 3$ submatrix has two zeros and $-2$ at position $(2,2)$ with sign $+1$:`,
            algebra: String.raw`\det(B) = 1 \cdot (-2) \cdot \begin{vmatrix} 1 & -1 \\ 2 & 1 \end{vmatrix} = -2\bigl(1(1) - (-1)(2)\bigr) = -2(3) = -6`,
            visualCue: 'Two smart zero-column expansions evaluate a 4×4 determinant in seconds.',
          },
        ],
        finalSummary: String.raw`Choosing rows or columns packed with zeros collapses large cofactor expansions down to a single $2 \times 2$ determinant.`,
      },
      stage4Walkthrough2: {
        title: 'Triangular Symmetry, Symbolic Cofactors & Zero-Minor Logic',
        sourceRef: 'Anton §2.1 Example 1 & TF (pp. 106–112)',
        difficulty: 'Advanced',
        problemStatement: String.raw`**Part A:** For $A = \begin{bmatrix} 3 & 1 & -4 \\ 2 & 5 & 6 \\ 1 & 4 & 8 \end{bmatrix}$, compute minor $M_{32}$ and cofactor $C_{32}$.
**Part B:** Find all values of $x$ for which $T = \begin{bmatrix} 2 & x & 5 \\ 0 & x - 3 & 9 \\ 0 & 0 & x + 1 \end{bmatrix}$ has $\det(T) = 0$.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Part A: Delete Row 3 and Column 2 Carefully',
            narration: String.raw`Removing Row 3 and Column 2 leaves entries from Rows 1–2 and Columns 1, 3:`,
            algebra: String.raw`M_{32} = \begin{vmatrix} 3 & -4 \\ 2 & 6 \end{vmatrix} = 3(6) - (-4)(2) = 18 + 8 = 26`,
            visualCue: 'Remember that M₃₂ is a scalar number, not the submatrix itself.',
          },
          {
            stepNumber: 2,
            title: 'Attach Checkerboard Sign (-1)³⁺² = -1',
            narration: String.raw`Multiply $M_{32}$ by $(-1)^{3+2} = -1$ to obtain cofactor $C_{32}$:`,
            algebra: String.raw`C_{32} = (-1)^{3+2}(26) = -26`,
            visualCue: 'Notice C₃₂ and M₃₂ have opposite signs because 3 + 2 = 5 is odd.',
          },
          {
            stepNumber: 3,
            title: 'Part B: Apply Theorem 2.1.2 to Upper Triangular T',
            narration: String.raw`Because all entries below the main diagonal are $0$, $\det(T)$ is the product of its diagonal entries regardless of $x$ in position $(1,2)$:`,
            algebra: String.raw`\det(T) = 2(x - 3)(x + 1) = 0 \iff x = 3 \text{ or } x = -1`,
            visualCue: 'Off-diagonal entries above the main diagonal never enter det(T).',
            qa: {
              id: 'qa-2-1-m3',
              studentName: 'Noah',
              studentInitials: 'NH',
              avatarColor: 'amber',
              question: String.raw`Why did the $x$ in Row 1, Column 2 not enter the determinant at all?`,
              answer: String.raw`Expanding along Column 1 leaves only the $(1,1)$ entry $2$ multiplied by $\begin{vmatrix}x-3 & 9 \\ 0 & x+1\end{vmatrix}$, deleting Column 2 and eliminating $(1,2)$ completely.`,
            },
          },
        ],
        finalSummary: String.raw`Watch the $(i+j)$ parity when converting minors to cofactors, and use Theorem 2.1.2 to read triangular determinants straight off the diagonal.`,
      },
      stage5Lab: {
        intro: 'Use the Cofactor Expansion & Minor Workbench to cross out rows and columns, inspect (−1)ⁱ⁺ʲ checkerboard signs, and exploit zero-rich lines.',
        challenges: [
          {
            id: 'c-2-1-a',
            title: 'Exploit Zero-Rich Columns',
            instruction: 'Select "Zero-Rich Column 2" and click entry a₂₂ = 3 to see why only one cofactor term survives.',
            revealInsight: 'Any zero entry aᵢⱼ contributes 0 · Cᵢⱼ = 0, so expanding along Column 2 reduces a 3×3 determinant to a single 2×2 minor.',
          },
          {
            id: 'c-2-1-b',
            title: 'Triangular Diagonal Product',
            instruction: 'Select "Upper Triangular" and click a₁₁ = 3 to trace the remaining 2×2 triangular minor.',
            revealInsight: 'Zeros below the diagonal collapse each cofactor expansion to the main-diagonal product 3 · (−4) · 2 = −24.',
          },
        ],
      },
      quickRecall: [
        {
          id: 'qr-2-1-1',
          tag: 'Minors vs. Cofactors',
          sourceRef: 'Anton §2.1 Def. 1',
          prompt: String.raw`For $A = \begin{bmatrix} 1 & 4 & -2 \\ 3 & 0 & 5 \\ -1 & 2 & 6 \end{bmatrix}$, what are the minor $M_{21}$ and cofactor $C_{21}$?`,
          options: [
            { label: 'A', text: String.raw`$M_{21} = 28$ and $C_{21} = -28$` },
            { label: 'B', text: String.raw`$M_{21} = 28$ and $C_{21} = 28$` },
            { label: 'C', text: String.raw`$M_{21} = -20$ and $C_{21} = 20$` },
            { label: 'D', text: String.raw`$M_{21} = 20$ and $C_{21} = -20$` },
            { label: 'E', text: String.raw`$M_{21} = -28$ and $C_{21} = 28$` },
          ],
          correct: 'A',
          hint: String.raw`Delete Row 2 and Column 1, compute the $2\times 2$ determinant, then apply $(-1)^{2+1} = -1$.`,
          solution: String.raw`Deleting Row 2 and Column 1 leaves $\begin{bmatrix} 4 & -2 \\ 2 & 6 \end{bmatrix}$, giving $M_{21} = 4(6) - (-2)(2) = 28$. Because $2 + 1 = 3$ is odd, $C_{21} = (-1)^3(28) = -28$.`,
        },
        {
          id: 'qr-2-1-2',
          tag: 'Lower Triangular Determinant',
          sourceRef: 'Anton §2.1 Thm 2.1.2',
          prompt: String.raw`Evaluate the determinant of $A = \begin{bmatrix} 3 & 0 & 0 & 0 \\ 9 & -2 & 0 & 0 \\ -4 & 7 & 5 & 0 \\ 12 & 1 & 8 & -1 \end{bmatrix}$.`,
          options: [
            { label: 'A', text: String.raw`$30$` },
            { label: 'B', text: String.raw`$-30$` },
            { label: 'C', text: String.raw`$5$` },
            { label: 'D', text: String.raw`$15$` },
            { label: 'E', text: String.raw`$-15$` },
          ],
          correct: 'A',
          hint: String.raw`$A$ is lower triangular, so multiply its main diagonal entries.`,
          solution: String.raw`By Theorem 2.1.2, the determinant of a lower triangular matrix is the product of its main diagonal entries: $\det(A) = (3)(-2)(5)(-1) = 30$.`,
        },
        {
          id: 'qr-2-1-3',
          tag: 'Cofactor Logic',
          sourceRef: 'Anton §2.1 TF(c)–(g)',
          prompt: String.raw`Which statement about cofactors and determinants is **TRUE**?`,
          options: [
            { label: 'A', text: String.raw`For any square matrix $A$, $C_{ij} = M_{ij}$ whenever $i + j$ is even` },
            { label: 'B', text: String.raw`Expanding along Row 1 and Column 2 can give different values for $\det(A)$` },
            { label: 'C', text: String.raw`The diagonal arrow rule works for all $n \times n$ matrices` },
            { label: 'D', text: String.raw`Two square matrices with the same determinant must have the same size` },
            { label: 'E', text: String.raw`The determinant of a triangular matrix equals the sum of its diagonal entries` },
          ],
          correct: 'A',
          hint: String.raw`Recall $C_{ij} = (-1)^{i+j} M_{ij}$.`,
          solution: String.raw`When $i + j$ is even, $(-1)^{i+j} = +1$, so $C_{ij} = M_{ij}$. Expansion is row/column independent (Thm 2.1.1), arrows fail for $n \ge 4$, $I_2$ and $I_3$ share $\det = 1$, and triangular determinants multiply diagonal entries.`,
        },
        {
          id: 'qr-pre4-4',
          tag: 'Symbolic Triangular Matrix',
          sourceRef: 'Anton §2.1–2.3',
          prompt: String.raw`For what value(s) of $x$ is the matrix $A = \begin{bmatrix} 2 & x & 5 \\ 0 & x - 3 & 9 \\ 0 & 0 & x + 1 \end{bmatrix}$ **NOT invertible**?`,
          options: [
            { label: 'A', text: String.raw`$x = 3$ or $x = -1$` },
            { label: 'B', text: String.raw`$x = 0$ only` },
            { label: 'C', text: String.raw`$x = -3$ or $x = 1$` },
            { label: 'D', text: String.raw`$x = 2$, $x = 3$, or $x = -1$` },
            { label: 'E', text: String.raw`Invertible for all $x$` },
          ],
          correct: 'A',
          hint: String.raw`$A$ is upper triangular, so $\det(A) = 2(x - 3)(x + 1)$.`,
          solution: String.raw`Since $A$ is upper triangular, $\det(A) = 2(x - 3)(x + 1)$. Thus $\det(A) = 0$ (not invertible) iff $x = 3$ or $x = -1$.`,
        },
      ],
    },

    // =========================================================================
    // 2.2 DETERMINANTS BY ROW OPERATIONS (§2.2)
    // =========================================================================
    {
      id: 'lec-2-2',
      unitId: 'unit-2-determinants',
      numberLabel: '2.2',
      sectionRef: '2.2',
      antonSectionRef: 'Anton 11th ed. §2.2',
      referencePdf: 'ch2-determinants.pdf (Anton §2.2, pp. 113–118)',
      title: 'Determinants by Row Operations',
      bigIdea:
        'Row reduction evaluates large determinants quickly once you track three multipliers: scaling a row multiplies det by k, swapping rows flips sign (-1), and adding row multiples leaves det unchanged.',
      flowType: 'rules-first',
      visualizerId: 'determinant-scaling',
      quickFormulas: [
        {
          label: 'Three Elementary Row/Column Operation Rules (Thm 2.2.3)',
          math: String.raw`kR_i \implies k\det(A),\qquad R_i\leftrightarrow R_j \implies -\det(A),\qquad R_j + cR_i \implies \det(A) \text{ unchanged}`,
          rule: 'Because det(Aᵀ) = det(A), every row rule holds identically for columns as well.',
        },
        {
          label: 'Determinants of Elementary Matrices (Thm 2.2.4)',
          math: String.raw`\det(E_{kR_i}) = k \;(k\neq 0),\qquad \det(E_{\text{swap}}) = -1,\qquad \det(E_{R_j + cR_i}) = 1`,
          rule: 'No elementary matrix ever has determinant 0.',
        },
        {
          label: 'Zero-Determinant Shortcuts (Thms 2.2.1, 2.2.5)',
          math: String.raw`\text{Zero row/column or proportional rows/columns} \implies \det(A) = 0`,
          rule: 'Transpose invariance: det(Aᵀ) = det(A) holds for every square matrix A.',
        },
      ],
      aiStarterPrompts: [
        String.raw`Why does adding a multiple of one row to another leave the determinant completely unchanged?`,
        String.raw`How do I keep the factor sign straight when factoring a constant out of a single row vs. multiplying a row by k?`,
        String.raw`How can we combine row additions with cofactor expansion on a 4×4 matrix with no zeros?`,
      ],
      stage1Hook: {
        question:
          'Why does swapping two rows negate the determinant while shearing one row by a multiple of another leaves the determinant completely unchanged?',
        narrative: String.raw`Cofactor expansion on a dense $4 \times 4$ matrix takes $24$ products, and on a $10 \times 10$ matrix takes more than three million. Row reduction collapses that complexity to a handful of steps—as long as you track how each elementary move affects signed area or volume.

Look at the parallelogram formed by the columns or rows of a $2 \times 2$ matrix in the diagram:
- **Adding $c R_2$ to $R_1$** shears the parallelogram sideways without altering its base or perpendicular height, so **area $|\det(A)|$ does not change**.
- **Swapping $R_1 \leftrightarrow R_2$** flips the orientation inside out (turning clockwise into counterclockwise), multiplying $\det(A)$ by **$-1$**.
- **Scaling one row by $k$** stretches that edge by $k$, multiplying $\det(A)$ by **$k$**.

Combining row additions to manufacture zeros with a single cofactor expansion (or reducing all the way to upper triangular form) evaluates large determinants in seconds.`,
        visualCaption:
          'Green marks positive orientation, rose marks flipped orientation (det < 0), and amber marks collapsed zero-area matrices (det = 0).',
        takeaway:
          'Row additions leave det(A) unchanged, row swaps flip the sign (-1), and scaling one row scales det(A) by k; det(Aᵀ) = det(A) extends all three rules to columns.',
      },
      stage2Theory: {
        sourcePdf: 'Anton Ch. 2 (§2.2, pp. 113–118)',
        items: [
          {
            badge: 'Zero Rules & Transpose Invariance (Anton Thms 2.2.1–2.2.2, 2.2.5)',
            title: 'Zero Rows, Proportional Rows & Transpose Invariance',
            formalStatement: String.raw`For any square matrix $A$:
- **Theorem 2.2.1:** If $A$ has a row of zeros or a column of zeros, then $\det(A) = 0$.
- **Theorem 2.2.2:** $\det(A^T) = \det(A)$. Because transposing swaps rows and columns, every determinant theorem about rows also holds for columns.
- **Theorem 2.2.5:** If $A$ has two proportional rows or two proportional columns, then $\det(A) = 0$.`,
            math: String.raw`\det(A^T) = \det(A),\qquad \text{Proportional rows or cols} \implies \det(A) = 0`,
            visualTranslation: String.raw`Proportional rows or columns collapse at least one dimension onto an existing line or plane, crushing the $n$-dimensional volume to $0$.`,
          },
          {
            badge: 'Row-Operation Multipliers (Anton Theorems 2.2.3–2.2.4)',
            title: 'Effect of Elementary Row and Column Operations',
            formalStatement: String.raw`Let $A$ be an $n \times n$ matrix (**Theorem 2.2.3**):
- **(a) Scaling one row/col by $k$:** Multiplying a single row or column of $A$ by $k$ multiplies $\det(A)$ by $k$ (equivalently, a common factor $k$ in one row or column factors outside the determinant bars).
- **(b) Swapping two rows/cols:** Interchanging two rows or two columns multiplies $\det(A)$ by $-1$.
- **(c) Adding a multiple of one row/col to another:** Leaves $\det(A)$ **unchanged** ($\times 1$).`,
            math: String.raw`\begin{vmatrix} ka & kb \\ c & d \end{vmatrix} = k\begin{vmatrix} a & b \\ c & d \end{vmatrix},\qquad \begin{vmatrix} c & d \\ a & b \end{vmatrix} = -\begin{vmatrix} a & b \\ c & d \end{vmatrix},\qquad \begin{vmatrix} a+kc & b+kd \\ c & d \end{vmatrix} = \begin{vmatrix} a & b \\ c & d \end{vmatrix}`,
            visualTranslation: String.raw`Factoring $k$ out of a determinant pulls $k$ from **one row only**; to factor $k$ out of all $n$ rows simultaneously requires $k^n$.`,
          },
        ],
        examRadar: [
          {
            trapTitle: 'Pitfall #1: Row Addition Does Not Multiply det(A)',
            detail: String.raw`Adding $5R_1$ to $R_2$ and $5R_1$ to $R_3$ leaves $\det(A)$ completely unchanged ($\det(B) = \det(A)$, not $25\det(A)$).`,
          },
          {
            trapTitle: 'Pitfall #2: Factoring Direction When Scaling a Row',
            detail: String.raw`If you multiply Row 1 by $\frac{1}{3}$ inside a determinant to turn $[3\;\;-6\;\;9]$ into $[1\;\;-2\;\;3]$, you must place $3$ **outside** the determinant bars so $3\cdot \frac{1}{3} = 1$ keeps equality true.`,
          },
          {
            trapTitle: 'Pitfall #3: Multiplying Row i by Row Number i',
            detail: String.raw`Multiplying each row $i$ of an $n \times n$ matrix by $i$ multiplies the determinant by the **product** $1\cdot 2\cdots n = n!$, not the sum $\frac{n(n+1)}{2}$.`,
          },
        ],
      },
      stage3Walkthrough1: {
        title: 'Reducing a 3 × 3 Matrix & Using Column Ops on 4 × 4',
        sourceRef: 'Anton §2.2 Examples 3 & 4 (pp. 115–116)',
        difficulty: 'Foundational',
        problemStatement: String.raw`**Part A:** Evaluate $\det(A) = \begin{vmatrix} 0 & 1 & 5 \\ 3 & -6 & 9 \\ 2 & 6 & 1 \end{vmatrix}$ by row reduction.
**Part B:** Evaluate $\det(B) = \begin{vmatrix} 1 & 0 & 0 & 3 \\ 2 & 7 & 0 & 6 \\ 0 & 6 & 3 & 0 \\ 7 & 3 & 1 & -5 \end{vmatrix}$ in one column operation.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Part A: Swap Rows 1 & 2 and Factor 3 From Row 1',
            narration: String.raw`Swap $R_1 \leftrightarrow R_2$ (bringing out $-1$), then factor $3$ out of the new Row 1:`,
            algebra: String.raw`\det(A) = -\begin{vmatrix} 3 & -6 & 9 \\ 0 & 1 & 5 \\ 2 & 6 & 1 \end{vmatrix} = -3\begin{vmatrix} 1 & -2 & 3 \\ 0 & 1 & 5 \\ 2 & 6 & 1 \end{vmatrix}`,
            visualCue: 'Keep the cumulative multiplier (-3) outside the determinant bars.',
          },
          {
            stepNumber: 2,
            title: 'Clear Below Pivots 1 and 2 via Row Additions',
            narration: String.raw`Perform $R_3 - 2R_1 \to R_3$ and then $R_3 - 10R_2 \to R_3$ (row additions do not change the determinant):`,
            algebra: String.raw`\det(A) = -3\begin{vmatrix} 1 & -2 & 3 \\ 0 & 1 & 5 \\ 0 & 10 & -5 \end{vmatrix} = -3\begin{vmatrix} 1 & -2 & 3 \\ 0 & 1 & 5 \\ 0 & 0 & -55 \end{vmatrix} = (-3)(1)(1)(-55) = 165`,
            visualCue: 'Upper triangular form lets us multiply the main diagonal.',
          },
          {
            stepNumber: 3,
            title: 'Part B: Subtract 3 × Column 1 From Column 4',
            narration: String.raw`Because column additions also preserve $\det(B)$, apply $C_4 - 3C_1 \to C_4$ to turn $B$ lower triangular in a single step:`,
            algebra: String.raw`\det(B) = \begin{vmatrix} 1 & 0 & 0 & 0 \\ 2 & 7 & 0 & 0 \\ 0 & 6 & 3 & 0 \\ 7 & 3 & 1 & -26 \end{vmatrix} = (1)(7)(3)(-26) = -546`,
            visualCue: 'Note -5 - 3(7) = -26 in the bottom-right corner.',
            qa: {
              id: 'qa-2-2-s3',
              studentName: 'Elena',
              studentInitials: 'EL',
              avatarColor: 'amber',
              question: String.raw`Can we mix row operations and column operations in the same determinant evaluation?`,
              answer: String.raw`Yes. By Theorem 2.2.2 ($\det(A^T) = \det(A)$), both row operations and column operations follow identical multiplier rules when computing a determinant.`,
            },
          },
        ],
        finalSummary: String.raw`Tracking swaps ($\times -1$) and single-row factors ($\times k$) alongside free row/column additions reduces determinants cleanly to diagonal products.`,
      },
      stage4Walkthrough2: {
        title: 'Hybrid Reduction + Symbolic Determinant Rearrangement',
        sourceRef: 'Anton §2.2 Example 5 & Symbolic Practice (pp. 116–118)',
        difficulty: 'Advanced',
        problemStatement: String.raw`**Part A:** Evaluate $\det(A) = \begin{vmatrix} 3 & 5 & -2 & 6 \\ 1 & 2 & -1 & 1 \\ 2 & 4 & 1 & 5 \\ 3 & 7 & 5 & 3 \end{vmatrix}$.
**Part B:** Given $\begin{vmatrix} a & b & c \\ d & e & f \\ g & h & i \end{vmatrix} = 7$, find $\begin{vmatrix} 2d & 2e & 2f \\ a + 3g & b + 3h & c + 3i \\ -g & -h & -i \end{vmatrix}$.`,
        steps: [
          {
            stepNumber: 1,
            title: 'Part A: Use Row 2 to Create Three Zeros in Column 1',
            narration: String.raw`Keep the $1$ in Row 2, Column 1 and clear above and below using row additions ($R_1 - 3R_2$, $R_3 - 2R_2$, $R_4 - 3R_2$), leaving $\det(A)$ unchanged:`,
            algebra: String.raw`\det(A) = \begin{vmatrix} 0 & -1 & 1 & 3 \\ 1 & 2 & -1 & 1 \\ 0 & 0 & 3 & 3 \\ 0 & 1 & 8 & 0 \end{vmatrix} = -\begin{vmatrix} -1 & 1 & 3 \\ 0 & 3 & 3 \\ 1 & 8 & 0 \end{vmatrix}`,
            visualCue: 'Expanding along Column 1 takes (-1)²⁺¹ = -1 from Row 2.',
          },
          {
            stepNumber: 2,
            title: 'Finish the 3 × 3 With One More Row Addition',
            narration: String.raw`Add Row 1 to Row 3 ($R_3 + R_1 \to R_3$) and expand along Column 1 (entry $-1$ at $(1,1)$ has sign $+1$):`,
            algebra: String.raw`\det(A) = -\begin{vmatrix} -1 & 1 & 3 \\ 0 & 3 & 3 \\ 0 & 9 & 3 \end{vmatrix} = -(-1)\begin{vmatrix} 3 & 3 \\ 9 & 3 \end{vmatrix} = (9 - 27) = -18`,
            visualCue: 'Hybrid row-addition + cofactor expansion avoids fractions completely.',
          },
          {
            stepNumber: 3,
            title: 'Part B: Factor & Unwind Row Operations Step by Step',
            narration: String.raw`Factor $2$ from Row 1 and $-1$ from Row 3 ($\times (-2)$), subtract $3R_3$ from Row 2 ($\times 1$), and swap Rows 1 and 2 ($\times (-1)$):`,
            algebra: String.raw`\begin{vmatrix} 2d & 2e & 2f \\ a+3g & b+3h & c+3i \\ -g & -h & -i \end{vmatrix} = (2)(-1)(-1)\begin{vmatrix} a&b&c \\ d&e&f \\ g&h&i \end{vmatrix} = (+2)(7) = 14`,
            visualCue: 'Notice the two (-1) signs from factoring Row 3 and swapping Rows 1 and 2 cancel to +1.',
            qa: {
              id: 'qa-2-2-m3',
              studentName: 'Jordan',
              studentInitials: 'JD',
              avatarColor: 'amber',
              question: String.raw`Why did $+3g, +3h, +3i$ in Row 2 not multiply the determinant by $3$?`,
              answer: String.raw`Because $3$ times Row 3 was **added** to Row 1 rather than scaling Row 2 itself. Removing $+3\cdot\text{Row }3$ is a row addition, which preserves the determinant exactly.`,
            },
          },
        ],
        finalSummary: String.raw`Row additions manufacture zeros without fractions while keeping $\det(A)$ unchanged; undo symbolic row scales and swaps one step at a time.`,
      },
      stage5Lab: {
        intro: 'Use the Row-Op Experiment buttons on the 2×2 Signed Area canvas to watch how each elementary operation transforms geometry and det(A).',
        challenges: [
          {
            id: 'c-2-2-a',
            title: 'Shear Without Area Change',
            instruction: 'Click "R₁ + R₂ (Same det)" (and reverse with "R₁ − R₂ (Same det)") to watch the parallelogram lean without changing area.',
            revealInsight: 'Shearing keeps base × height invariant, demonstrating Theorem 2.2.3(c) visually.',
          },
          {
            id: 'c-2-2-b',
            title: 'Orientation Flip Under Row Swap',
            instruction: 'Click "Swap R₁ ↔ R₂ (-det)" and watch the color and sign of det(A).',
            revealInsight: 'Swapping two rows reverses orientation, turning det(A) negative while preserving area |det(A)|.',
          },
        ],
      },
      quickRecall: [
        {
          id: 'qr-pre4-2',
          tag: 'Row-Operation Multipliers',
          sourceRef: 'Anton §2.2 TF',
          prompt: String.raw`Suppose $A$ is $3\times 3$ with $\det(A) = 5$. You form $B$ by swapping Rows $1$ and $3$, multiplying Row $2$ by $-4$, and adding $7\times$ Row $1$ to Row $2$. What is $\det(B)$?`,
          options: [
            { label: 'A', text: String.raw`$20$` },
            { label: 'B', text: String.raw`$-20$` },
            { label: 'C', text: String.raw`$140$` },
            { label: 'D', text: String.raw`$-140$` },
            { label: 'E', text: String.raw`$-28$` },
          ],
          correct: 'A',
          hint: String.raw`Track multipliers: Swap ($-1$), Scale Row 2 ($-4$), Row Addition ($\times 1$).`,
          solution: String.raw`Swapping multiplies by $-1$, scaling Row 2 multiplies by $-4$, and adding $7$ times Row 1 leaves $\det$ unchanged ($\times 1$): $\det(B) = (-1)(-4)(1)(5) = 20$.`,
        },
        {
          id: 'qr-2-2-2',
          tag: 'Symbolic Row Operations',
          sourceRef: 'Anton §2.2 Exercises',
          prompt: String.raw`Given $\begin{vmatrix} a & b & c \\ d & e & f \\ g & h & i \end{vmatrix} = -3$, evaluate $\begin{vmatrix} a & b & c \\ g & h & i \\ 2d + a & 2e + b & 2f + c \end{vmatrix}$.`,
          options: [
            { label: 'A', text: String.raw`$-6$` },
            { label: 'B', text: String.raw`$6$` },
            { label: 'C', text: String.raw`$3$` },
            { label: 'D', text: String.raw`$-12$` },
            { label: 'E', text: String.raw`$12$` },
          ],
          correct: 'B',
          hint: String.raw`Subtract Row 1 from Row 3 first, factor $2$ from Row 3, then swap Rows 2 and 3.`,
          solution: String.raw`Subtracting Row 1 from Row 3 leaves $[2d, 2e, 2f]$ ($\times 1$). Factoring $2$ out of Row 3 gives $\times 2$, and swapping Rows 2 and 3 introduces $\times (-1)$. Total: $(2)(-1)(-3) = 6$.`,
        },
        {
          id: 'qr-2-2-3',
          tag: 'Row-Op True/False',
          sourceRef: 'Anton §2.2 TF(a)–(f)',
          prompt: String.raw`Let $A$ be a $6 \times 6$ matrix. Under which condition is $\det(A) = 0$ **NOT** guaranteed?`,
          options: [
            { label: 'A', text: String.raw`Row 2 plus Row 4 equals Row 6` },
            { label: 'B', text: String.raw`Column 5 is $3$ times Column 1` },
            { label: 'C', text: String.raw`Row 3 consists entirely of zeros` },
            { label: 'D', text: String.raw`$A$ has two identical rows` },
            { label: 'E', text: String.raw`$A$ is symmetric with nonzero diagonal entries $(1, 1, 1, 1, 1, 1)$` },
          ],
          correct: 'E',
          hint: String.raw`Test $A = I_6$ in choice E, while checking choices A–D for linear combinations of rows or columns.`,
          solution: String.raw`The identity matrix $I_6$ satisfies choice E and has $\det(I_6) = 1 \neq 0$. Choices A–D each force a zero row/column (after row/column additions in A, B, D), guaranteeing $\det(A) = 0$.`,
        },
        {
          id: 'qr-2-2-4',
          tag: 'Row Scaling Factor',
          sourceRef: 'Anton §2.2 TF(b),(d)',
          prompt: String.raw`Matrix $B$ is formed from a $3 \times 3$ matrix $A$ by multiplying Column 1 by $4$ and Column 3 by $\frac{3}{4}$, then subtracting $5$ times Row 1 from Row 2. What is $\det(B)$?`,
          options: [
            { label: 'A', text: String.raw`$-15\det(A)$` },
            { label: 'B', text: String.raw`$3\det(A)$` },
            { label: 'C', text: String.raw`$27\det(A)$` },
            { label: 'D', text: String.raw`$4\det(A)$` },
            { label: 'E', text: String.raw`$\frac{3}{4}\det(A)$` },
          ],
          correct: 'B',
          hint: String.raw`Column scaling acts identically to row scaling, and row addition leaves the determinant unchanged.`,
          solution: String.raw`Scaling Column 1 by $4$ and Column 3 by $\frac{3}{4}$ multiplies the determinant by $4 \cdot \frac{3}{4} = 3$. Subtracting $5R_1$ from $R_2$ leaves $\det$ unchanged, giving $\det(B) = 3\det(A)$.`,
        },
      ],
    },

    // =========================================================================
    // 2.3 PROPERTIES OF DETERMINANTS (§2.3)
    // =========================================================================
    {
      id: 'lec-2-3',
      unitId: 'unit-2-determinants',
      numberLabel: '2.3',
      sectionRef: '2.3',
      antonSectionRef: 'Anton 11th ed. §2.3',
      referencePdf: 'ch2-determinants.pdf (Anton §2.3, pp. 118–128)',
      title: 'Properties of Determinants',
      bigIdea:
        'Determinants multiply cleanly across products and invert via reciprocals, scale as kⁿ on kA for n × n matrices, and provide the exact test det(A) ≠ 0 for invertibility.',
      flowType: 'rules-first',
      visualizerId: 'determinant-scaling',
      quickFormulas: [
        {
          label: 'Scalar Power Law',
          math: String.raw`\det(kA) = k^n \det(A) \qquad (\text{for } n\times n \text{ matrix } A)`,
          rule: 'Factoring k out of ALL n rows pulls out k separate factors of k, producing kⁿ.',
        },
        {
          label: 'Multiplicative, Inverse & Transpose Laws',
          math: String.raw`\det(AB) = \det(A)\det(B),\qquad \det(A^{-1}) = \frac{1}{\det(A)},\qquad \det(A^T) = \det(A)`,
          rule: 'Similarity invariance: det(P⁻¹AP) = det(A) for any invertible P.',
        },
        {
          label: 'Invertibility Equivalence (Thm 2.3.3 & 2.3.8)',
          math: String.raw`A \text{ is invertible} \iff \det(A) \neq 0`,
          rule: 'Links determinants directly to RREF = Iₙ, trivial Ax = 0, and consistency for all b.',
        },
        {
          label: 'Adjoint Identity (Thm 2.3.6)',
          math: String.raw`\operatorname{adj}(A) = [C_{ij}]^T,\qquad A\,\operatorname{adj}(A) = \det(A) I_n,\qquad A^{-1} = \frac{1}{\det(A)}\operatorname{adj}(A)`,
          rule: 'Non-additivity warning: det(A + B) ≠ det(A) + det(B) in general.',
        },
      ],
      aiStarterPrompts: [
        String.raw`Why does $\det(2A)$ equal $2^n \det(A)$ instead of $2\det(A)$?`,
        String.raw`Give a counterexample showing that $\det(A + B) \neq \det(A) + \det(B)$.`,
        String.raw`Why does $\det(P^{-1} A P)$ always equal $\det(A)$?`,
      ],
      stage1Hook: {
        question:
          'Why does doubling an entire 3 × 3 matrix multiply its determinant by 8 rather than 2, and why can det(A + B) differ completely from det(A) + det(B)?',
        narrative: String.raw`Think geometrically about what $\det(A)$ measures: the signed $n$-dimensional volume of the box formed by the $n$ rows (or columns) of $A$. When you double a $3 \times 3$ matrix to form $2A$, you double its width, its depth, **and** its height simultaneously—multiplying total volume by $2 \times 2 \times 2 = 2^3 = 8$. In general, scaling an $n \times n$ matrix by $k$ multiplies its determinant by $k^n$.

Because volume scaling composes by multiplication, applying $B$ and then $A$ multiplies their volume scaling factors: $\det(AB) = \det(A)\det(B)$. Reversing an invertible map $A$ via $A^{-1}$ scales volume back by the reciprocal $1 / \det(A)$, which is finite precisely when $\det(A) \neq 0$.

By contrast, matrix addition does **not** preserve volume scaling: adding two invertible matrices $I_2 + (-I_2)$ gives $0$, collapsing area from $1 + 1 = 2$ down to $0$.`,
        visualCaption:
          'Switch between 2D Area and 3D Volume to watch det(A) track signed area or parallelepiped volume—including why 2A scales 3D volume by 2³ = 8, row swaps flip orientation, and singular matrices collapse to zero volume.',
        takeaway:
          'det(AB) = det(A)det(B), det(A⁻¹) = 1/det(A), det(kA) = kⁿ det(A), and A is invertible if and only if det(A) ≠ 0.',
      },
      stage2Theory: {
        sourcePdf: 'Anton Ch. 2 (§2.3, pp. 118–128)',
        items: [
          {
            badge: 'Scalar Scaling & Single-Row Additivity (Anton §2.3, Thm 2.3.1)',
            title: 'det(kA) = kⁿ det(A) & Non-Additivity of Sums',
            formalStatement: String.raw`For any $n \times n$ matrix $A$ and scalar $k$, $\det(kA) = k^n \det(A)$.
In general, **$\det(A + B) \neq \det(A) + \det(B)$**. Additivity holds only row-by-row (**Theorem 2.3.1**): if $n \times n$ matrices $A, B, C$ are identical in $n - 1$ rows and differ only in row $r$ where row $r$ of $C$ is the sum of row $r$ of $A$ and row $r$ of $B$, then $\det(C) = \det(A) + \det(B)$.`,
            math: String.raw`\det(kA) = k^n \det(A),\qquad \det(A + B) \neq \det(A) + \det(B) \text{ generally}`,
            visualTranslation: String.raw`Scaling $A$ by $k$ scales every row $1, 2, \dots, n$, pulling $k$ out $n$ times; adding two matrices alters every row simultaneously.`,
          },
          {
            badge: 'Products, Inverses, Equivalence & Adjoint (Anton Thms 2.3.3–2.3.8)',
            title: 'Multiplicative Laws, Invertibility Test & Adjoint Formula',
            formalStatement: String.raw`For $n \times n$ matrices $A$ and $B$:
- **Theorem 2.3.3 & 2.3.8:** $A$ is invertible **if and only if** $\det(A) \neq 0$ (extending the Square Equivalence Theorem to 7 equivalent statements).
- **Theorem 2.3.4:** $\det(AB) = \det(A)\det(B)$.
- **Theorem 2.3.5:** If $A$ is invertible, $\det(A^{-1}) = \frac{1}{\det(A)}$.
- **Adjoint (Thm 2.3.6):** Letting $\operatorname{adj}(A) = [C_{ij}]^T$ denote the transpose of the cofactor matrix, $A\,\operatorname{adj}(A) = \det(A)I_n$; when $\det(A) \neq 0$, $A^{-1} = \frac{1}{\det(A)}\operatorname{adj}(A)$.`,
            math: String.raw`\det(AB) = \det(A)\det(B),\qquad \det(A^{-1}) = \frac{1}{\det(A)},\qquad A\,\operatorname{adj}(A) = \det(A) I_n`,
            visualTranslation: String.raw`Because scalar numbers commute, $\det(P^{-1}AP) = \det(P^{-1})\det(A)\det(P) = \det(A)$ even though matrices $P^{-1}$ and $A$ do not commute.`,
          },
        ],
        examRadar: [
          {
            trapTitle: 'Pitfall #1: Writing det(kA) = k det(A) Instead of kⁿ det(A)',
            detail: String.raw`For a $3 \times 3$ matrix $A$ with $\det(A) = 5$, $\det(2A) = 2^3(5) = 40$ (not $10$), and $\det((2A)^{-1}) = \frac{1}{40}$, whereas $\det(2A^{-1}) = 2^3 \cdot \frac{1}{5} = \frac{8}{5}$.`,
          },
          {
            trapTitle: 'Pitfall #2: Distributing det Across Addition',
            detail: String.raw`Take $A = I_2$ and $B = -I_2$: $\det(A) = 1$ and $\det(B) = 1$, yet $\det(A + B) = \det(0) = 0 \neq 2$.`,
          },
          {
            trapTitle: 'Pitfall #3: Zero Row in A vs. Zero Column in adj(A)',
            detail: String.raw`Because $\operatorname{adj}(A)$ is the **transpose** of $[C_{ij}]$, a row of zeros in $A$ produces a **column** of zeros in $\operatorname{adj}(A)$, not necessarily a row of zeros (test $A = \begin{bmatrix}0&0\\1&2\end{bmatrix} \implies \operatorname{adj}(A) = \begin{bmatrix}2&0\\-1&0\end{bmatrix}$).`,
          },
        ],
      },
      stage3Walkthrough1: {
        title: 'Evaluating Scalar, Inverse & Product Determinants',
        sourceRef: 'Anton §2.3 Exercises 33–35 Style (p. 128)',
        difficulty: 'Foundational',
        problemStatement: String.raw`Let $A$ and $B$ be **$3 \times 3$** invertible matrices with $\det(A) = 4$ and $\det(B) = -2$. Evaluate:
**(a)** $\det\bigl(2 A^{-1} B^T A^2\bigr)$
**(b)** $\det\bigl((3B)^{-1}\bigr)$ vs. $\det\bigl(3B^{-1}\bigr)$`,
        steps: [
          {
            stepNumber: 1,
            title: 'Factor Out Scalar 2ⁿ Using Matrix Size n = 3',
            narration: String.raw`Every matrix in the product $A^{-1} B^T A^2$ is $3 \times 3$, so pulling $2$ outside the determinant gives $2^3 = 8$. Then split the product via $\det(XY) = \det(X)\det(Y)$:`,
            algebra: String.raw`\det\bigl(2 A^{-1} B^T A^2\bigr) = 2^3 \det(A^{-1}) \det(B^T) (\det A)^2 = 8 \cdot \frac{1}{4} \cdot (-2) \cdot 4^2 = -64`,
            visualCue: 'Note det(A⁻¹)·(det A)² simplifies to det(A) = 4, leaving 8·(-2)·4 = -64.',
          },
          {
            stepNumber: 2,
            title: 'Contrast (3B)⁻¹ vs. 3B⁻¹ Carefully',
            narration: String.raw`In $(3B)^{-1}$, the scalar $3$ sits **inside** the inverse; take the reciprocal first, then pull out $3^3 = 27$. In $3B^{-1}$, $3$ sits **outside** the inverse:`,
            algebra: String.raw`\det\bigl((3B)^{-1}\bigr) = \frac{1}{\det(3B)} = \frac{1}{3^3 \det(B)} = \frac{1}{27(-2)} = -\frac{1}{54},\qquad \det\bigl(3B^{-1}\bigr) = 3^3 \det(B^{-1}) = \frac{27}{-2} = -\frac{27}{2}`,
            visualCue: 'Parentheses determine whether 3³ lands in the denominator or numerator.',
            qa: {
              id: 'qa-2-3-s2',
              studentName: 'Aisha',
              studentInitials: 'AS',
              avatarColor: 'amber',
              question: String.raw`Does $(3B)^{-1}$ simplify algebraically before taking $\det$?`,
              answer: String.raw`Yes: by Theorem 1.4.7(c), $(3B)^{-1} = \frac{1}{3}B^{-1}$. Pulling $\frac{1}{3}$ outside a $3\times 3$ determinant gives $(\frac{1}{3})^3 \det(B^{-1}) = \frac{1}{27} \cdot (-\frac{1}{2}) = -\frac{1}{54}$, confirming the exact same value.`,
            },
          },
        ],
        finalSummary: String.raw`Track matrix size $n$ in $\det(kA) = k^n\det(A)$, apply $(AB)$ and transpose laws term by term, and respect inverse parentheses.`,
      },
      stage4Walkthrough2: {
        title: 'Adjoint Verification, Similarity & Parameter Invertibility',
        sourceRef: 'Anton §2.3 Examples 6–7 & Thm 2.3.8 (pp. 122–126)',
        difficulty: 'Advanced',
        problemStatement: String.raw`**Part A:** Verify that $A = \begin{bmatrix} 1 & 2 & 3 \\ 1 & 0 & 1 \\ 2 & 4 & 6 \end{bmatrix}$ is singular using determinants.
**Part B:** Given $P$ invertible $n \times n$ and $A, B$ any $n \times n$ matrices, simplify $\det(P^{-1} A P)$ and determine $\det(\operatorname{adj}(A))$ when $\det(A) = 5$ ($n = 4$).`,
        steps: [
          {
            stepNumber: 1,
            title: 'Part A: Inspect Proportional Rows',
            narration: String.raw`Notice Row 3 of $A$ is exactly $2$ times Row 1 ($[2, 4, 6] = 2[1, 2, 3]$). Subtracting $2R_1$ from $R_3$ leaves a zero row:`,
            algebra: String.raw`\det(A) = \begin{vmatrix} 1&2&3 \\ 1&0&1 \\ 0&0&0 \end{vmatrix} = 0 \implies A \text{ is singular}`,
            visualCue: 'By Theorem 2.3.3, det(A) = 0 immediately proves A has no inverse.',
          },
          {
            stepNumber: 2,
            title: 'Part B: Similarity Determinant Cancellation',
            narration: String.raw`Apply $\det(XY) = \det(X)\det(Y)$ and $\det(P^{-1}) = 1/\det(P)$:`,
            algebra: String.raw`\det(P^{-1} A P) = \det(P^{-1}) \det(A) \det(P) = \frac{1}{\det(P)} \cdot \det(A) \cdot \det(P) = \det(A)`,
            visualCue: 'Similar matrices P⁻¹AP and A always share the exact same determinant.',
          },
          {
            stepNumber: 3,
            title: 'Compute det(adj(A)) Using A·adj(A) = det(A) Iₙ',
            narration: String.raw`Take determinants on both sides of $A\,\operatorname{adj}(A) = \det(A) I_4$, recalling $\det(c I_4) = c^4$:`,
            algebra: String.raw`\det(A)\det(\operatorname{adj}(A)) = \det(\det(A) I_4) = (\det A)^4 \implies \det(\operatorname{adj}(A)) = (\det A)^3 = 5^3 = 125`,
            visualCue: 'Note that adj(A) is invertible whenever A is invertible.',
            qa: {
              id: 'qa-2-3-m3',
              studentName: 'Maya',
              studentInitials: 'MY',
              avatarColor: 'amber',
              question: String.raw`Why did $(\det A)$ on the right-hand side get raised to the $4$th power?`,
              answer: String.raw`Because $\det(A)$ is a scalar $c = 5$ multiplying the $4 \times 4$ identity matrix $I_4$, so $\det(c I_4) = c^4 \det(I_4) = 5^4$. Dividing both sides by $\det(A) = 5$ leaves $5^3 = 125$.`,
            },
          },
        ],
        finalSummary: String.raw`Combining $\det(AB) = \det(A)\det(B)$, $\det(kA) = k^n\det(A)$, and $A\,\operatorname{adj}(A) = \det(A)I_n$ resolves symbolic determinant identities directly.`,
      },
      stage5Lab: {
        intro: 'Use the Signed Area Scaling canvas to verify det(kA) = k² det(A) on 2×2 matrices and see when det(A) = 0 prevents invertibility.',
        challenges: [
          {
            id: 'c-2-3-a',
            title: 'Compare "2 × Row 1" vs. "2A"',
            instruction: 'Click Reset (det(A) = 11/4), click "2 × Row 1 (det ×2)" (det = 11/2), then Reset and click "2A (det ×4)" (det = 11).',
            revealInsight: 'Scaling one row doubles det(A), whereas scaling both rows multiplies det(A) by 2² = 4.',
          },
          {
            id: 'c-2-3-b',
            title: 'Singularity Criterion det(A) = 0',
            instruction: 'Choose "Singular [2 3; 1 3/2]" or drag Column 2 onto the line of Column 1.',
            revealInsight: 'Whenever Column 2 becomes proportional to Column 1, det(A) drops to 0 and A loses invertibility.',
          },
        ],
      },
      quickRecall: [
        {
          id: 'qr-pre4-1',
          tag: 'Scalar Scaling & Inverse Parentheses',
          sourceRef: 'Anton §2.3 Ex. 34',
          prompt: String.raw`Let $A$ be a **$4 \times 4$** matrix with $\det(A) = 3$. Compute $\det\bigl(2A^{-1}\bigr)$ and $\det\bigl((2A)^{-1}\bigr)$.`,
          options: [
            { label: 'A', text: String.raw`$\frac{16}{3}$ and $\frac{1}{48}$` },
            { label: 'B', text: String.raw`$\frac{2}{3}$ and $\frac{1}{6}$` },
            { label: 'C', text: String.raw`$\frac{16}{3}$ and $\frac{1}{6}$` },
            { label: 'D', text: String.raw`$24$ and $\frac{1}{48}$` },
            { label: 'E', text: String.raw`$\frac{8}{3}$ and $\frac{1}{24}$` },
          ],
          correct: 'A',
          hint: String.raw`For $n = 4$, pulling $2$ out of any $4\times 4$ determinant produces $2^4 = 16$.`,
          solution: String.raw`For $4\times 4$ matrices:
- $\det(2A^{-1}) = 2^4 \det(A^{-1}) = 16 \cdot \frac{1}{3} = \frac{16}{3}$.
- $\det((2A)^{-1}) = \frac{1}{\det(2A)} = \frac{1}{2^4 \det(A)} = \frac{1}{16 \cdot 3} = \frac{1}{48}$.`,
        },
        {
          id: 'qr-pre4-3',
          tag: 'Determinant Properties & Traps',
          sourceRef: 'Anton §2.1–2.3 TF',
          prompt: String.raw`Which statement about square $n\times n$ matrices ($n \ge 2$) is **ALWAYS TRUE**?`,
          options: [
            { label: 'A', text: String.raw`$\det(A + B) = \det(A) + \det(B)$` },
            { label: 'B', text: String.raw`If $\det(A) = 0$, then $A$ has a row or column of all zeros` },
            { label: 'C', text: String.raw`$\det(A^T A) = (\det A)^2 \ge 0$` },
            { label: 'D', text: String.raw`The determinant of a lower triangular matrix is the sum of its diagonal entries` },
            { label: 'E', text: String.raw`If $\det(A) = \det(B)$, then $A$ and $B$ have the same size` },
          ],
          correct: 'C',
          hint: String.raw`Apply $\det(AB) = \det(A)\det(B)$ and $\det(A^T) = \det(A)$.`,
          solution: String.raw`$\det(A^T A) = \det(A^T)\det(A) = (\det A)^2 \ge 0$ always holds. Addition does not distribute, $\begin{bmatrix}1&1\\1&1\end{bmatrix}$ has $\det=0$ without zero rows, triangular determinants multiply diagonal entries, and $I_2$ and $I_3$ share $\det=1$.`,
        },
        {
          id: 'qr-2-3-3',
          tag: 'Product & Similarity Determinants',
          sourceRef: 'Anton §2.3 TF(c)',
          prompt: String.raw`Let $A, B, P$ be $3 \times 3$ matrices with $P$ invertible, $\det(A) = -4$, $\det(B) = 3$, and $\det(P) = 10$. Evaluate $\det(P^{-1} A B^T P)$.`,
          options: [
            { label: 'A', text: String.raw`$-120$` },
            { label: 'B', text: String.raw`$-12$` },
            { label: 'C', text: String.raw`$12$` },
            { label: 'D', text: String.raw`$-1.2$` },
            { label: 'E', text: String.raw`$-36$` },
          ],
          correct: 'B',
          hint: String.raw`Notice $\det(P^{-1})\det(P) = 1$ cancels regardless of $\det(P) = 10$.`,
          solution: String.raw`$\det(P^{-1} A B^T P) = \det(P^{-1})\det(A)\det(B^T)\det(P) = \frac{1}{10}(-4)(3)(10) = -12$.`,
        },
        {
          id: 'qr-2-3-4',
          tag: 'Symbolic Adjoint Identity',
          sourceRef: 'Anton §2.3 TF(f),(l)',
          prompt: String.raw`Which statement about the adjoint $\operatorname{adj}(A)$ of an $n \times n$ matrix ($n \ge 2$) is **FALSE**?`,
          options: [
            { label: 'A', text: String.raw`For every $n \times n$ matrix $A$, $A\,\operatorname{adj}(A) = \det(A) I_n$` },
            { label: 'B', text: String.raw`If $A$ is invertible, then $\operatorname{adj}(A)$ is invertible` },
            { label: 'C', text: String.raw`The matrix of cofactors of $A$ equals $[\operatorname{adj}(A)]^T$` },
            { label: 'D', text: String.raw`If $A$ has a row of zeros, then $\operatorname{adj}(A)$ must also have a row of zeros` },
            { label: 'E', text: String.raw`If $A$ is invertible, $A^{-1} = \frac{1}{\det(A)}\operatorname{adj}(A)$` },
          ],
          correct: 'D',
          hint: String.raw`Test $A = \begin{bmatrix} 0 & 0 \\ 1 & 2 \end{bmatrix}$ and compute its cofactor matrix and transpose.`,
          solution: String.raw`A row of zeros in $A$ produces a **column** of zeros in $\operatorname{adj}(A)$ because $\operatorname{adj}(A) = [C_{ij}]^T$ transposes indices. For $A = \begin{bmatrix}0&0\\1&2\end{bmatrix}$, $\operatorname{adj}(A) = \begin{bmatrix}2&0\\-1&0\end{bmatrix}$ has no row of zeros.`,
        },
      ],
    },
  ],
  summary: {
    unitId: 'unit-2-determinants',
    title: 'Unit 2 Summary: Determinants',
    subtitle: 'Cofactor expansion, row-operation evaluation rules, multiplicative laws, and invertibility criteria.',
    cheatSheet: [
      {
        heading: 'Cofactor Expansion & Triangular Matrices',
        formula: String.raw`C_{ij} = (-1)^{i+j} M_{ij},\qquad \det(\text{Triangular } A) = \prod_{i=1}^n a_{ii}`,
        points: [
          String.raw`Expand along the row or column with the most zeros; all rows and columns yield the same $\det(A)$.`,
          String.raw`The 3×3 diagonal arrow technique does not apply to $4 \times 4$ or larger matrices.`,
        ],
      },
      {
        heading: 'Row-Operation Determinant Multipliers',
        formula: String.raw`kR_i \implies k\det(A),\qquad R_i\leftrightarrow R_j \implies -\det(A),\qquad R_j + cR_i \implies \det(A)`,
        points: [
          String.raw`Proportional rows or columns, or a zero row/column, force $\det(A) = 0$.`,
          String.raw`Because $\det(A^T) = \det(A)$, identical multiplier rules apply to columns.`,
        ],
      },
      {
        heading: 'Scalar, Product, Inverse & Equivalence Laws',
        formula: String.raw`\det(kA) = k^n\det(A),\qquad \det(AB) = \det(A)\det(B),\qquad \det(A^{-1}) = \frac{1}{\det(A)}`,
        points: [
          String.raw`A square matrix $A$ is invertible if and only if $\det(A) \neq 0$.`,
          String.raw`Never distribute determinants across sums: $\det(A + B) \neq \det(A) + \det(B)$ in general.`,
        ],
      },
    ],
    mcqs: [
      {
        id: 'sum-pre-2',
        unitId: 'unit-2-determinants',
        tag: 'Elementary Matrices & Det',
        sourceRef: 'Anton §1.5 & §2.2–2.3',
        prompt: String.raw`Let $E_1, E_2, E_3$ be $4\times 4$ elementary matrices: $E_1$ swaps Rows $1$ & $2$; $E_2$ scales Row $3$ by $-2$; $E_3$ adds $5R_1$ to Row $4$. If $B = E_3 E_2 E_1 A$ and $\det(A) = 6$, find $\det(B)$ and $\det(B^{-1})$.`,
        options: [
          { label: 'A', text: String.raw`$\det(B) = 12$ and $\det(B^{-1}) = \frac{1}{12}$` },
          { label: 'B', text: String.raw`$\det(B) = -60$ and $\det(B^{-1}) = -\frac{1}{60}$` },
          { label: 'C', text: String.raw`$\det(B) = -12$ and $\det(B^{-1}) = -\frac{1}{12}$` },
          { label: 'D', text: String.raw`$\det(B) = 96$ and $\det(B^{-1}) = \frac{1}{96}$` },
          { label: 'E', text: String.raw`$\det(B) = -96$ and $\det(B^{-1}) = -\frac{1}{96}$` },
        ],
        correct: 'A',
        hint: String.raw`Apply Theorem 2.2.4 and 2.3.4: $\det(E_1) = -1$, $\det(E_2) = -2$, and $\det(E_3) = 1$.`,
        solution: String.raw`$\det(B) = \det(E_3)\det(E_2)\det(E_1)\det(A) = (1)(-2)(-1)(6) = +12$, so $\det(B^{-1}) = \frac{1}{12}$. Note that $-2$ scales a single row, not the entire $4\times 4$ matrix.`,
      },
      {
        id: 'sum-pre-6',
        unitId: 'unit-2-determinants',
        tag: 'Determinant & Consistency',
        sourceRef: 'Anton §2.3 Thm 2.3.8',
        prompt: String.raw`For what value(s) of $k$ does $A\mathbf{x} = \mathbf{b}$ fail to be consistent for ALL $\mathbf{b} \in \mathbb{R}^3$ when $A = \begin{bmatrix} 1 & 2 & 1 \\ 2 & 5 & 4 \\ 0 & 1 & k \end{bmatrix}$?`,
        options: [
          { label: 'A', text: String.raw`$k = 2$ only` },
          { label: 'B', text: String.raw`$k = 2$ or $k = 1$` },
          { label: 'C', text: String.raw`$k = 4$ only` },
          { label: 'D', text: String.raw`$k = 0$ only` },
          { label: 'E', text: String.raw`Consistent for all $k$` },
        ],
        correct: 'A',
        hint: String.raw`By Theorem 2.3.8, $A\mathbf{x}=\mathbf{b}$ fails universal consistency iff $\det(A) = 0$. Expand along Column 1.`,
        solution: String.raw`Expanding $\det(A)$ along Column 1 gives $\det(A) = 1(5k - 4) - 2(2k - 1) = k - 2$. Setting $\det(A) = 0$ yields $k = 2$, which is the sole value where $A$ fails to be invertible.`,
      },
      {
        id: 'sum-det-3',
        unitId: 'unit-2-determinants',
        tag: 'Row Operations & Scalar Inverse',
        sourceRef: 'Anton §2.2–2.3',
        prompt: String.raw`Let $A$ be a $3\times 3$ invertible matrix with $\det(A) = 5$. Matrix $B$ is formed by swapping Rows $1$ and $2$ of $A$, multiplying Row $3$ by $-2$, and adding $4R_1$ to Row $3$. Evaluate $\det(3 B^{-1})$.`,
        options: [
          { label: 'A', text: String.raw`$\frac{27}{10}$` },
          { label: 'B', text: String.raw`$-\frac{27}{10}$` },
          { label: 'C', text: String.raw`$\frac{3}{10}$` },
          { label: 'D', text: String.raw`$\frac{1}{270}$` },
          { label: 'E', text: String.raw`$\frac{10}{27}$` },
        ],
        correct: 'A',
        hint: String.raw`Track $\det(B) = (-1)(-2)(1)\det(A) = 10$, then use $\det(kB^{-1}) = k^3 / \det(B)$ for $3 \times 3$.`,
        solution: String.raw`Swapping ($\times -1$), scaling Row 3 ($\times -2$), and adding a multiple ($\times 1$) give $\det(B) = (-1)(-2)(5) = 10$. Because $B^{-1}$ is $3 \times 3$, $\det(3B^{-1}) = 3^3 \cdot \frac{1}{\det(B)} = \frac{27}{10}$.`,
      },
      {
        id: 'sum-det-4',
        unitId: 'unit-2-determinants',
        tag: 'Symbolic 4×4 Cofactor Reduction',
        sourceRef: 'Anton §2.1 & §2.2',
        prompt: String.raw`Evaluate $\det(M)$ for $M = \begin{bmatrix} 0 & 2 & 0 & 0 \\ 3 & 9 & -1 & 4 \\ 0 & 5 & 2 & 1 \\ 0 & -3 & 0 & 6 \end{bmatrix}$.`,
        options: [
          { label: 'A', text: String.raw`$-72$` },
          { label: 'B', text: String.raw`$72$` },
          { label: 'C', text: String.raw`$-36$` },
          { label: 'D', text: String.raw`$36$` },
          { label: 'E', text: String.raw`$0$` },
        ],
        correct: 'A',
        hint: String.raw`Expand along Row 1 first (watch sign $(-1)^{1+2} = -1$), then expand along Column 1 of the remaining $3 \times 3$.`,
        solution: String.raw`Expanding along Row 1 gives $-2 \begin{vmatrix} 3 & -1 & 4 \\ 0 & 2 & 1 \\ 0 & 0 & 6 \end{vmatrix}$. Because the $3\times 3$ submatrix is upper triangular with diagonal $(3, 2, 6)$, its determinant is $36$, giving $\det(M) = -2(36) = -72$.`,
      },
    ],
  },
};
