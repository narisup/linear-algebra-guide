import React, { useEffect, useState } from 'react';
import { BookOpen, X } from 'lucide-react';
import { useSettings } from '../settings/settingsContext';
import { MathTex, RichMath } from './MathTex';
import { ImtCheckerPanel } from './ImtCheckerPanel';

export type FormulaTabId =
  | 'unit-1-matrices'
  | 'unit-2-determinants'
  | 'unit-3-vectors'
  | 'unit-4-spaces'
  | 'unit-5-basis'
  | 'unit-6-eigen'
  | 'special';

type DrawerSection = 'formulas' | 'imt';

interface FormulaSheetDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: FormulaTabId;
  onNavigateLecture?: (lectureId: string) => void;
}

const FORMULA_TABS: { id: FormulaTabId; label: string }[] = [
  { id: 'unit-1-matrices', label: 'Unit 1' },
  { id: 'unit-2-determinants', label: 'Unit 2' },
  { id: 'unit-3-vectors', label: 'Unit 3' },
  { id: 'unit-4-spaces', label: 'Unit 4' },
  { id: 'unit-5-basis', label: 'Unit 5' },
  { id: 'unit-6-eigen', label: 'Unit 6' },
  { id: 'special', label: 'Special' },
];

export const FormulaSheetDrawer: React.FC<FormulaSheetDrawerProps> = ({
  isOpen,
  onClose,
  defaultTab = 'unit-1-matrices',
  onNavigateLecture,
}) => {
  const [section, setSection] = useState<DrawerSection>('formulas');
  const [tab, setTab] = useState<FormulaTabId>(defaultTab);
  const { settings } = useSettings();

  useEffect(() => {
    setTab(defaultTab);
  }, [defaultTab]);

  if (!isOpen) return null;

  const handleNavigateLecture = (lectureId: string) => {
    onClose();
    onNavigateLecture?.(lectureId);
  };

  const cardStyle: React.CSSProperties = {
    backgroundColor: 'var(--bg-page)',
    borderColor: 'var(--border-subtle)',
  };

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div className="fixed inset-0 bg-black/55 backdrop-blur-sm" onClick={onClose} />

      <aside
        className="relative z-10 flex h-full w-full max-w-2xl flex-col border-l shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-strong)',
          color: 'var(--text-primary)',
        }}
      >
        {/* Header */}
        <div className="border-b px-6 py-4" style={{ borderColor: 'var(--border-subtle)' }}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <BookOpen className="h-5 w-5 shrink-0" style={{ color: 'var(--accent-text)' }} />
              <div>
                <h2 className="text-base font-semibold">Formula Reference</h2>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {section === 'formulas'
                    ? 'Key identities, geometric rules, and pitfalls organized by unit'
                    : 'Test any 2×2 or 3×3 matrix and observe all 10 equivalences together'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md p-1.5 transition hover:opacity-80"
              style={{ color: 'var(--text-muted)' }}
              aria-label="Close formula reference"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Primary Segmented Switch: Formulas | Invertible Matrix Theorem */}
          <div
            className="mt-3.5 grid grid-cols-2 rounded-lg border p-0.5 text-xs"
            style={{
              backgroundColor: 'var(--bg-page)',
              borderColor: 'var(--border-subtle)',
            }}
            role="tablist"
            aria-label="Reference mode"
          >
            {(
              [
                { id: 'formulas', label: 'Formulas' },
                { id: 'imt', label: 'Invertible Matrix Theorem' },
              ] as { id: DrawerSection; label: string }[]
            ).map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSection(item.id)}
                  className="rounded-md px-3 py-1.5 font-medium transition"
                  style={
                    active
                      ? {
                          backgroundColor: 'var(--accent)',
                          color: '#FFFFFF',
                        }
                      : {
                          color: 'var(--text-secondary)',
                        }
                  }
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* 7 Unit Tabs when Formulas is active */}
          {section === 'formulas' && (
            <div className="mt-3 flex flex-wrap gap-1.5 text-xs">
              {FORMULA_TABS.map((t) => {
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className="rounded-md border px-3 py-1.5 font-medium transition"
                    style={
                      active
                        ? {
                            backgroundColor: 'var(--accent)',
                            borderColor: 'var(--accent)',
                            color: '#FFFFFF',
                          }
                        : {
                            backgroundColor: 'var(--bg-page)',
                            borderColor: 'var(--border-subtle)',
                            color: 'var(--text-secondary)',
                          }
                    }
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Scrollable Content */}
        <div className="lesson-prose flex-1 space-y-4 overflow-y-auto px-6 py-5 text-xs">
          {section === 'imt' && (
            <ImtCheckerPanel onNavigateLecture={handleNavigateLecture} />
          )}

          {section === 'formulas' && tab === 'unit-1-matrices' && (
            <>
              <div className="space-y-2 rounded-lg border p-4" style={cardStyle}>
                <div className="font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-text)' }}>
                  1. Linear Systems, RREF &amp; Matrix Arithmetic
                  {settings.showTextbookRefs ? ' (Anton §1.1–1.3)' : ''}
                </div>
                <MathTex
                  tex={String.raw`\text{Homogeneous } A\mathbf{x}=\mathbf{0}\;\;(n\text{ unknowns},\; r\text{ pivots}) \implies n - r \text{ free variables}`}
                  block
                />
                <RichMath
                  text={String.raw`- $[0\;\dots\;0 \mid c\neq 0] \implies$ inconsistent. RREF is **unique**; REF is not unique.
- $n > m \implies \infty$ nontrivial solutions applies **only to homogeneous $A\mathbf{x}=\mathbf{0}$**.`}
                />
              </div>

              <div className="space-y-2 rounded-lg border p-4" style={cardStyle}>
                <div className="font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-text)' }}>
                  2. Inverses, Elementary Matrices &amp; Equivalences
                  {settings.showTextbookRefs ? ' (Anton §1.4–1.7)' : ''}
                </div>
                <MathTex
                  tex={String.raw`(AB)^{-1} = B^{-1}A^{-1},\qquad (AB)^T = B^T A^T,\qquad E_k\cdots E_1 A = I \implies A = E_1^{-1}\cdots E_k^{-1}`}
                  block
                />
                <RichMath
                  text={String.raw`- For **square $A$**: invertible $\iff A\mathbf{x}=\mathbf{0}$ trivial only $\iff \operatorname{rref}(A)=I_n \iff \det(A)\neq 0 \iff A\mathbf{x}=\mathbf{b}$ unique $\forall \mathbf{b}$.
- Symmetric $A, B$: $AB$ is symmetric **iff $AB = BA$**. Triangular inverses preserve the same zero triangle.`}
                />
              </div>
            </>
          )}

          {section === 'formulas' && tab === 'unit-2-determinants' && (
            <div className="space-y-2 rounded-lg border p-4" style={cardStyle}>
              <div className="font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-text)' }}>
                Determinants, Row Operations &amp; Multiplicative Laws
                {settings.showTextbookRefs ? ' (Anton §2.1–2.3)' : ''}
              </div>
              <MathTex
                tex={String.raw`\det(kA) = k^n\det(A),\qquad \det(AB)=\det(A)\det(B),\qquad \det(A^T)=\det(A),\qquad \det(A^{-1})=\frac{1}{\det A}`}
                block
              />
              <RichMath
                text={String.raw`- Row scale by $k \implies k\det$ · Row swap $\implies -\det$ · Add row multiple $\implies$ **unchanged**.
- Triangular $\det =$ product of diagonal entries. Never distribute $\det(A+B)=\det A+\det B$ or use 3×3 diagonals on 4×4 matrices.`}
              />
            </div>
          )}

          {section === 'formulas' && tab === 'unit-3-vectors' && (
            <>
              <div className="space-y-2 rounded-lg border p-4" style={cardStyle}>
                <div className="font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-text)' }}>
                  1. Norms, Dot Product &amp; Projections
                  {settings.showTextbookRefs ? ' (Anton §3.1–3.4)' : ''}
                </div>
                <MathTex
                  tex={String.raw`\mathbf{u}\cdot\mathbf{v} = \|\mathbf{u}\|\|\mathbf{v}\|\cos\theta,\qquad \operatorname{proj}_{\mathbf{a}}\mathbf{u} = \frac{\mathbf{u}\cdot\mathbf{a}}{\|\mathbf{a}\|^2}\mathbf{a},\qquad D_{\text{plane}} = \frac{|ax_0+by_0+cz_0+d|}{\sqrt{a^2+b^2+c^2}}`}
                  block
                />
                <RichMath
                  text={String.raw`- $\mathbf{u}\perp\mathbf{v} \iff \mathbf{u}\cdot\mathbf{v}=0$. Cauchy–Schwarz: $|\mathbf{u}\cdot\mathbf{v}|\le\|\mathbf{u}\|\|\mathbf{v}\|$.`}
                />
              </div>

              <div className="space-y-2 rounded-lg border p-4" style={cardStyle}>
                <div className="font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-text)' }}>
                  2. Cross Product &amp; Scalar Triple Product
                  {settings.showTextbookRefs ? ' (Anton §3.5)' : ''}
                </div>
                <MathTex
                  tex={String.raw`\|\mathbf{u}\times\mathbf{v}\| = \|\mathbf{u}\|\|\mathbf{v}\|\sin\theta = \text{Area}(\square),\qquad \text{Area}(\triangle) = \frac{1}{2}\|\mathbf{u}\times\mathbf{v}\|,\qquad V = |\mathbf{u}\cdot(\mathbf{v}\times\mathbf{w})|`}
                  block
                />
                <RichMath
                  text={String.raw`- Cross product obeys the right-hand rule and reverses sign under swaps: $\mathbf{v}\times\mathbf{u} = -(\mathbf{u}\times\mathbf{v})$.`}
                />
              </div>
            </>
          )}

          {section === 'formulas' && tab === 'unit-4-spaces' && (
            <>
              <div className="space-y-2 rounded-lg border p-4" style={cardStyle}>
                <div className="font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-text)' }}>
                  1. Vector Space Axioms &amp; Subspace Closure Test
                  {settings.showTextbookRefs ? ' (Anton §4.1–4.2)' : ''}
                </div>
                <MathTex
                  tex={String.raw`W \le V \iff \mathbf{0}_V \in W,\quad \mathbf{u}+\mathbf{v} \in W,\quad k\mathbf{u} \in W`}
                  block
                />
                <RichMath
                  text={String.raw`- In non-standard vector spaces, $\mathbf{0}_V$ does NOT have to be $(0,0)$.
- Homogeneous solution sets $A\mathbf{x}=\mathbf{0}$ and intersections $W_1\cap W_2$ always form subspaces; shifted flats missing $\mathbf{0}$ and unions generally fail.`}
                />
              </div>

              <div className="space-y-2 rounded-lg border p-4" style={cardStyle}>
                <div className="font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-text)' }}>
                  2. Spanning Sets &amp; Linear Independence
                  {settings.showTextbookRefs ? ' (Anton §4.2–4.3)' : ''}
                </div>
                <MathTex
                  tex={String.raw`\mathbf{w}\in\operatorname{span}(S)\iff [A\mid\mathbf{w}]\text{ consistent},\qquad S\text{ LI}\iff A\mathbf{k}=\mathbf{0}\text{ has only }\mathbf{k}=\mathbf{0}`}
                  block
                />
                <RichMath
                  text={String.raw`- More than $n$ vectors in $\mathbb{R}^n$ ($r > n$) are **always linearly dependent**.`}
                />
              </div>
            </>
          )}

          {section === 'formulas' && tab === 'unit-5-basis' && (
            <>
              <div className="space-y-2 rounded-lg border p-4" style={cardStyle}>
                <div className="font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-text)' }}>
                  1. Basis, Dimension &amp; Gram–Schmidt
                  {settings.showTextbookRefs ? ' (Anton §4.4–4.5, §6.3)' : ''}
                </div>
                <MathTex
                  tex={String.raw`\dim(\mathbb{R}^n)=n,\quad \dim(P_n)=n+1,\quad \dim(M_{mn})=mn,\qquad \mathbf{v}_k = \mathbf{u}_k - \sum_{i=1}^{k-1}\frac{\langle\mathbf{u}_k,\mathbf{v}_i\rangle}{\|\mathbf{v}_i\|^2}\mathbf{v}_i`}
                  block
                />
                <RichMath
                  text={String.raw`- **Half-is-Enough:** $|S| = \dim(V) \implies$ checking LI OR spanning proves basis.
- **Gram–Schmidt Rule:** Project onto already-orthogonalized $\mathbf{v}_i$, never onto raw $\mathbf{u}_i$. Relative to orthonormal $\{\mathbf{q}_i\}$, $(\mathbf{u})_S = (\langle\mathbf{u},\mathbf{q}_1\rangle,\dots,\langle\mathbf{u},\mathbf{q}_n\rangle)$.`}
                />
              </div>

              <div className="space-y-3 rounded-lg border p-4" style={cardStyle}>
                <div className="font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-text)' }}>
                  2. Row, Column &amp; Null Space Preservation Table
                  {settings.showTextbookRefs ? ' (Anton §4.7)' : ''}
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-[11px]">
                    <thead>
                      <tr className="border-b" style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}>
                        <th className="py-1.5 pr-2">Subspace</th>
                        <th className="py-1.5 pr-2">Lives In</th>
                        <th className="py-1.5 pr-2">Dim</th>
                        <th className="py-1.5 pr-2">Preserved by Row Ops?</th>
                        <th className="py-1.5">Where to Pick Basis</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                      <tr>
                        <td className="py-2 pr-2 font-semibold" style={{ color: 'var(--text-primary)' }}>row(A)</td>
                        <td className="py-2 pr-2 font-mono">ℝⁿ</td>
                        <td className="py-2 pr-2 font-mono">r = rank(A)</td>
                        <td className="py-2 pr-2 font-semibold" style={{ color: 'var(--ok-text)' }}>YES</td>
                        <td className="py-2">Nonzero rows of REF or RREF</td>
                      </tr>
                      <tr>
                        <td className="py-2 pr-2 font-semibold" style={{ color: 'var(--text-primary)' }}>col(A)</td>
                        <td className="py-2 pr-2 font-mono">ℝᵐ</td>
                        <td className="py-2 pr-2 font-mono">r = rank(A)</td>
                        <td className="py-2 pr-2 font-semibold" style={{ color: 'var(--err-text)' }}>NO (Changes)</td>
                        <td className="py-2">Pivot cols of <strong>ORIGINAL A</strong></td>
                      </tr>
                      <tr>
                        <td className="py-2 pr-2 font-semibold" style={{ color: 'var(--text-primary)' }}>null(A)</td>
                        <td className="py-2 pr-2 font-mono">ℝⁿ</td>
                        <td className="py-2 pr-2 font-mono">n - r</td>
                        <td className="py-2 pr-2 font-semibold" style={{ color: 'var(--ok-text)' }}>YES</td>
                        <td className="py-2">Free-var vectors of RREF x = 0</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <RichMath
                  text={String.raw`**Rank-Nullity:** $\operatorname{rank}(A) + \operatorname{nullity}(A) = n$ (number of columns). Consistent $A\mathbf{x}=\mathbf{b} \iff \mathbf{b}\in\operatorname{col}(A)$.`}
                />
              </div>
            </>
          )}

          {section === 'formulas' && tab === 'unit-6-eigen' && (
            <div className="space-y-2 rounded-lg border p-4" style={cardStyle}>
              <div className="font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-text)' }}>
                Eigenvalues, Diagonalization &amp; Markov Chains
                {settings.showTextbookRefs ? ' (Anton §5.1–5.2, §5.5)' : ''}
              </div>
              <MathTex
                tex={String.raw`p(\lambda)=\det(\lambda I - A)=0,\qquad A = P D P^{-1} \implies A^k = P D^k P^{-1},\qquad (I - P)\mathbf{q} = \mathbf{0}\;\;(\Sigma q_i = 1)`}
                block
              />
              <RichMath
                text={String.raw`- $A$ is diagonalizable **iff** $A$ has $n$ linearly independent eigenvectors (each eigenvalue’s geometric multiplicity $=$ algebraic multiplicity). Row-reducing $A$ changes eigenvalues.
- Regular Markov: some $P^k$ has all positive entries. For $2\times 2$ $\begin{bmatrix}1-\alpha & \beta \\ \alpha & 1-\beta\end{bmatrix}$, $\mathbf{q} = \frac{1}{\alpha+\beta}\begin{bmatrix}\beta\\\alpha\end{bmatrix}$.`}
              />
            </div>
          )}

          {section === 'formulas' && tab === 'special' && (
            <>
              <div className="space-y-2 rounded-lg border p-4" style={cardStyle}>
                <div className="font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-text)' }}>
                  Complex Numbers, De Moivre &amp; Roots
                  {settings.showTextbookRefs ? ' (Anton §10.1–10.3)' : ''}
                </div>
                <MathTex
                  tex={String.raw`z = r(\cos\theta + i\sin\theta) = re^{i\theta},\qquad z^n = r^n e^{in\theta},\qquad z_k = r^{1/n} e^{i(\theta + 2k\pi)/n}\;\;(k=0,\dots,n-1)`}
                  block
                />
                <RichMath
                  text={String.raw`- Always check the quadrant of $(a,b)$ before taking $\tan^{-1}(b/a)$ so $\operatorname{Arg}(z) \in (-\pi, \pi]$.
- The $n$ distinct roots space evenly around $|z| = r^{1/n}$ at intervals of $\frac{2\pi}{n}$.`}
                />
              </div>

              <div className="space-y-3 rounded-lg border p-4" style={cardStyle}>
                <div className="font-semibold uppercase tracking-wider" style={{ color: 'var(--accent-text)' }}>
                  Hill Ciphers &amp; Reciprocals Modulo 26
                  {settings.showTextbookRefs ? ' (Anton §10.14)' : ''}
                </div>
                <RichMath
                  text={String.raw`- **Letter Encoding:** $A=1,\; B=2,\;\dots,\; Y=25,\; Z=0$. Negative residue: $-R \equiv 26 - R \pmod{26}$.
- **Invertibility:** $A$ is invertible mod $26$ **iff $\gcd(\det A, 26) = 1$** ($2 \nmid \det A$ and $13 \nmid \det A$).`}
                />
                <div
                  className="overflow-x-auto rounded-md border p-2.5"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <table className="w-full text-center font-mono text-[11px]">
                    <tbody>
                      <tr className="border-b" style={{ borderColor: 'var(--border-subtle)', color: 'var(--accent-text)' }}>
                        <td className="py-1 pr-2 text-left font-semibold" style={{ color: 'var(--text-muted)' }}>a</td>
                        {[1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25].map((n) => (
                          <td key={n} className="px-1.5 py-1 font-semibold">{n}</td>
                        ))}
                      </tr>
                      <tr style={{ color: 'var(--ok-text)' }}>
                        <td className="py-1 pr-2 text-left font-semibold" style={{ color: 'var(--text-muted)' }}>a⁻¹ mod 26</td>
                        {[1, 9, 21, 15, 3, 19, 7, 23, 11, 5, 17, 25].map((n) => (
                          <td key={n} className="px-1.5 py-1 font-semibold">{n}</td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </aside>
    </div>
  );
};
