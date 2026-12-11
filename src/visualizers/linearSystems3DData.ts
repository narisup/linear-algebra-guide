export type System3DPresetId = 'unique' | 'line' | 'none';

export interface PlaneEquation3D {
  /** [a, b, c, d] representing ax + by + cz = d */
  coeffs: [number, number, number, number];
  label: string;
}

export interface System3DPreset {
  id: System3DPresetId;
  shortLabel: string;
  label: string;
  badgeText: string;
  badgeTone: 'ok' | 'secondary' | 'err';
  summary: string;
  planes: [PlaneEquation3D, PlaneEquation3D, PlaneEquation3D];
  solutionTex: string;
  geometryDesc: string;
  uniquePoint?: [number, number, number];
  /** Parametric line p0 + t * dir */
  lineParam?: { p0: [number, number, number]; dir: [number, number, number] };
  /** Pairwise intersection lines for prism visualization */
  prismLines?: Array<{ p0: [number, number, number]; dir: [number, number, number] }>;
}

export const PRESETS_3D: System3DPreset[] = [
  {
    id: 'unique',
    shortLabel: 'Unique Point',
    label: 'Unique Point (1 Solution)',
    badgeText: '1 UNIQUE SOLUTION',
    badgeTone: 'ok',
    summary:
      'Three non-parallel planes with linearly independent normals meet at a single exact point (1, 2, 1).',
    planes: [
      { coeffs: [1, 1, 1, 4], label: 'Plane 1' },
      { coeffs: [1, -1, 1, 0], label: 'Plane 2' },
      { coeffs: [2, 1, -1, 3], label: 'Plane 3' },
    ],
    solutionTex: String.raw`(x, y, z) = (1,\, 2,\, 1)`,
    geometryDesc: '3 planes meet at 1 point',
    uniquePoint: [1, 2, 1],
  },
  {
    id: 'line',
    shortLabel: 'Line of Solutions (∞)',
    label: 'Line of Solutions (∞)',
    badgeText: '∞ SOLUTIONS (LINE)',
    badgeTone: 'ok',
    summary:
      'All three distinct planes share a common 1D line of intersection (rank 2, one free variable t).',
    planes: [
      { coeffs: [1, 1, 1, 2], label: 'Plane 1' },
      { coeffs: [1, -1, 2, 2], label: 'Plane 2' },
      { coeffs: [2, 0, 3, 4], label: 'Plane 3' },
    ],
    solutionTex: String.raw`(x, y, z) = (2, 0, 0) + t(-3, 1, 2)`,
    geometryDesc: '3 planes share 1 line',
    lineParam: { p0: [2, 0, 0], dir: [-3, 1, 2] },
  },
  {
    id: 'none',
    shortLabel: 'No Solution (0)',
    label: 'No Solution (0)',
    badgeText: '0 SOLUTIONS (PRISM)',
    badgeTone: 'err',
    summary:
      'Triangular prism: each pair of planes meets along a parallel line, but no point lies on all three.',
    planes: [
      { coeffs: [1, 1, 1, 3], label: 'Plane 1' },
      { coeffs: [1, -1, 1, 1], label: 'Plane 2' },
      { coeffs: [1, 0, 1, -1], label: 'Plane 3' },
    ],
    solutionTex: String.raw`\text{Inconsistent } (\varnothing)`,
    geometryDesc: 'Triangular prism (no common point)',
    prismLines: [
      { p0: [1, 1, 1], dir: [1, 0, -1] },
      { p0: [-0.5, 4, -0.5], dir: [1, 0, -1] },
      { p0: [-0.5, -2, -0.5], dir: [1, 0, -1] },
    ],
  },
];
