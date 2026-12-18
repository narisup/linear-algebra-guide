import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CheckCircle2, Compass, RotateCcw, XCircle } from 'lucide-react';
import { DockedTelemetryBar } from '../components/CanvasHUD';
import { MathTex } from '../components/MathTex';
import { useCanvasPalette } from '../theme/canvasPalette';
import { VisualizerGuidedProps } from '../types/curriculum';
import { toFraction } from './canvasUtils';

type Vec3 = [number, number, number];

interface CandidateSubset {
  id: string;
  label: string;
  shortLabel: string;
  tex: string;
  inW: (p: Vec3) => boolean;
  defaultU: Vec3;
  defaultV: Vec3;
  defaultK: number;
  uChoices: Vec3[];
  vChoices: Vec3[];
  explanation: string;
}

const CANDIDATES: CandidateSubset[] = [
  {
    id: 'a-2c-0',
    label: 'W = {(a,b,c) : a − 2c = 0}',
    shortLabel: 'Plane Through 0 (Pass)',
    tex: String.raw`W = \{(a,b,c) \in \mathbb{R}^3 : a - 2c = 0\}`,
    inW: ([a, , c]) => Math.abs(a - 2 * c) < 1e-4,
    defaultU: [2, 1, 1],
    defaultV: [-2, 1.5, -1],
    defaultK: -1.5,
    uChoices: [
      [2, 1, 1],
      [1, -1.5, 0.5],
      [0, 2, 0],
    ],
    vChoices: [
      [-2, 1.5, -1],
      [2, -1, 1],
      [1, 1, 0.5],
    ],
    explanation: 'Plane through (0,0,0): passes all 3 closure tests → Subspace.',
  },
  {
    id: 'a-2c-1',
    label: 'Shifted Plane: a − 2c = 1',
    shortLabel: 'Shifted Plane (Fails Zero)',
    tex: String.raw`W = \{(a,b,c) \in \mathbb{R}^3 : a - 2c = 1\}`,
    inW: ([a, , c]) => Math.abs(a - 2 * c - 1) < 1e-4,
    defaultU: [1, 1, 0],
    defaultV: [3, -1, 1],
    defaultK: -1,
    uChoices: [
      [1, 1, 0],
      [3, 0.5, 1],
    ],
    vChoices: [
      [3, -1, 1],
      [-1, 1.5, -1],
    ],
    explanation: 'Shifted away from origin: 0 ∉ W, u + v satisfies a − 2c = 2 ≠ 1.',
  },
  {
    id: 'c-ge-0',
    label: 'Upper Half-Space: c ≥ 0',
    shortLabel: 'Half-Space (Fails Scalar)',
    tex: String.raw`W = \{(a, b, c) : c \ge 0\}`,
    inW: ([, , c]) => c >= -1e-4,
    defaultU: [1.5, 1, 1.5],
    defaultV: [-1, 0.5, 1],
    defaultK: -1,
    uChoices: [
      [1.5, 1, 1.5],
      [0, 1.5, 2],
    ],
    vChoices: [
      [-1, 0.5, 1],
      [1, -1, 0.8],
    ],
    explanation: 'Contains 0 and closed under addition, yet negative scalar k = −1 drops k·u below z = 0.',
  },
  {
    id: 'ab-ge-0',
    label: 'Q1+Q3 Bowtie: ab ≥ 0',
    shortLabel: 'Bowtie ab ≥ 0 (Fails Add)',
    tex: String.raw`W = \{(a, b, c) : ab \ge 0\}`,
    inW: ([a, b]) => a * b >= -1e-4,
    defaultU: [2, 0.5, 0.5],
    defaultV: [-0.5, -2, 0.5],
    defaultK: -1,
    uChoices: [
      [2, 0.5, 0.5],
      [2, 1, 0],
    ],
    vChoices: [
      [-0.5, -2, 0.5],
      [-1, -2, 0],
    ],
    explanation: 'Closed under scalar multiplication, yet u + v lands in Q4 where ab < 0.',
  },
  {
    id: 'y-dot-x',
    label: 'Orthogonal Plane: y·x = 0',
    shortLabel: 'Normal Plane (Pass)',
    tex: String.raw`W = \{\mathbf{x} \in \mathbb{R}^3 : (1, 1, 1)\cdot\mathbf{x} = 0\}`,
    inW: ([a, b, c]) => Math.abs(a + b + c) < 1e-4,
    defaultU: [1, -1, 0],
    defaultV: [0, 1, -1],
    defaultK: -2,
    uChoices: [
      [1, -1, 0],
      [2, -1, -1],
    ],
    vChoices: [
      [0, 1, -1],
      [-1, 2, -1],
    ],
    explanation: 'All vectors perpendicular to a fixed vector form a plane through 0 → Subspace.',
  },
];

function toThree(v: Vec3): THREE.Vector3 {
  return new THREE.Vector3(v[0], v[2], -v[1]);
}

function add3(a: Vec3, b: Vec3): Vec3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

function scale3(a: Vec3, k: number): Vec3 {
  return [a[0] * k, a[1] * k, a[2] * k];
}

function makeArrow(vec: Vec3, colorHex: number, radius = 0.055): THREE.Group {
  const g = new THREE.Group();
  const v3 = toThree(vec);
  const len = v3.length();
  if (len < 1e-4) return g;
  const headLen = Math.min(0.4, len * 0.25);
  const shaftLen = Math.max(0.01, len - headLen);
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.22,
    roughness: 0.35,
  });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, shaftLen, 12), mat);
  shaft.position.y = shaftLen / 2;
  const head = new THREE.Mesh(new THREE.ConeGeometry(radius * 2.3, headLen, 14), mat);
  head.position.y = shaftLen + headLen / 2;
  const inner = new THREE.Group();
  inner.add(shaft, head);
  inner.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v3.clone().normalize());
  g.add(inner);
  return g;
}

function makeSlantedPlane(d: number, col: number, op = 0.22): THREE.Mesh {
  const pts = [
    toThree([2 * -1.8 + d, -2.8, -1.8]),
    toThree([2 * 1.8 + d, -2.8, 1.8]),
    toThree([2 * 1.8 + d, 2.8, 1.8]),
    toThree([2 * -1.8 + d, 2.8, -1.8]),
  ];
  const g = new THREE.BufferGeometry();
  g.setAttribute(
    'position',
    new THREE.BufferAttribute(
      new Float32Array([
        pts[0].x, pts[0].y, pts[0].z, pts[1].x, pts[1].y, pts[1].z, pts[2].x, pts[2].y, pts[2].z,
        pts[0].x, pts[0].y, pts[0].z, pts[2].x, pts[2].y, pts[2].z, pts[3].x, pts[3].y, pts[3].z,
      ]),
      3
    )
  );
  return new THREE.Mesh(
    g,
    new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, side: THREE.DoubleSide })
  );
}

const AXIS_LABELS_3D: { id: string; text: string; pos: Vec3 }[] = [
  { id: 'x', text: '+X', pos: [4.1, 0, 0] },
  { id: 'y', text: '+Y', pos: [0, 4.1, 0] },
  { id: 'z', text: '+Z', pos: [0, 0, 4.1] },
];

const GuidedSubspace3DCanvas: React.FC<{
  mode: 'hook' | 'walkthrough' | 'walkthrough2';
  step: number;
}> = ({ mode, step }) => {
  const palette = useCanvasPalette();
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const gridRef = useRef<THREE.GridHelper | null>(null);
  const dynRef = useRef<THREE.Group | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const labelElsRef = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(palette.three.bg);
    sceneRef.current = scene;

    const w0 = Math.max(280, mount.clientWidth);
    const h0 = Math.max(340, mount.clientHeight);
    const camera = new THREE.PerspectiveCamera(44, w0 / h0, 0.1, 100);
    camera.position.set(5.2, 4.1, 5.8);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w0, h0);
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.autoRotate = false;
    controlsRef.current = controls;

    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const dl = new THREE.DirectionalLight(0xffffff, 0.9);
    dl.position.set(5, 8, 6);
    scene.add(dl);

    const grid = new THREE.GridHelper(8, 8, palette.three.gridCenter, palette.three.gridLines);
    scene.add(grid);
    gridRef.current = grid;

    const dyn = new THREE.Group();
    scene.add(dyn);
    dynRef.current = dyn;

    const ro = new ResizeObserver(() => {
      const w = Math.max(280, mount.clientWidth);
      const h = Math.max(340, mount.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(mount);

    let raf = 0;
    const tmp = new THREE.Vector3();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      controls.update();
      renderer.render(scene, camera);

      const cw = mount.clientWidth;
      const ch = mount.clientHeight;
      for (const ax of AXIS_LABELS_3D) {
        const el = labelElsRef.current[ax.id];
        if (!el) continue;
        tmp.copy(toThree(ax.pos)).project(camera);
        if (tmp.z > 1) {
          el.style.opacity = '0';
          continue;
        }
        el.style.opacity = '1';
        el.style.transform = `translate(-50%, -50%) translate(${((tmp.x * 0.5 + 0.5) * cw).toFixed(1)}px, ${((-tmp.y * 0.5 + 0.5) * ch).toFixed(1)}px)`;
      }
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, [mode]);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    scene.background = new THREE.Color(palette.three.bg);
    if (gridRef.current) scene.remove(gridRef.current);
    const grid = new THREE.GridHelper(8, 8, palette.three.gridCenter, palette.three.gridLines);
    scene.add(grid);
    gridRef.current = grid;
  }, [palette]);

  useEffect(() => {
    const dyn = dynRef.current;
    if (!dyn) return;
    while (dyn.children.length > 0) dyn.remove(dyn.children[0]);

    const mkAx = (a: Vec3, b: Vec3, c: number) =>
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([toThree(a), toThree(b)]),
        new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: 0.55 })
      );
    dyn.add(mkAx([-3.8, 0, 0], [3.8, 0, 0], palette.three.axisX));
    dyn.add(mkAx([0, -3.8, 0], [0, 3.8, 0], palette.three.axisY));
    dyn.add(mkAx([0, 0, -3.8], [0, 0, 3.8], palette.three.axisZ));

    if (mode === 'hook') {
      dyn.add(makeSlantedPlane(0, palette.three.tertiary, 0.24));
      dyn.add(makeSlantedPlane(1.6, palette.three.secondary, 0.18));
      dyn.add(
        new THREE.Mesh(
          new THREE.SphereGeometry(0.15, 16, 16),
          new THREE.MeshBasicMaterial({ color: palette.three.tertiary })
        )
      );
      dyn.add(makeArrow([2, 1, 1], palette.three.tertiary, 0.055));
      dyn.add(makeArrow([-2, 1.5, -1], palette.three.tertiary, 0.055));
      dyn.add(makeArrow([0, 2.5, 0], palette.three.tertiary, 0.068));
      return;
    }

    if (mode === 'walkthrough') {
      if (step < 4) {
        dyn.add(makeSlantedPlane(0, palette.three.tertiary, 0.2));
        if (step >= 1) {
          dyn.add(
            new THREE.Mesh(
              new THREE.SphereGeometry(0.17, 16, 16),
              new THREE.MeshBasicMaterial({ color: palette.three.tertiary })
            )
          );
        }
        if (step >= 2) {
          dyn.add(makeArrow([2, 1, 1], palette.three.tertiary, 0.055));
          dyn.add(makeArrow([-2, 1.5, -1], palette.three.tertiary, 0.055));
          dyn.add(makeArrow([0, 2.5, 0], palette.three.secondary, 0.07));
        }
        if (step >= 3) {
          dyn.add(makeArrow([-3, -1.5, -1.5], palette.three.secondary, 0.068));
        }
      } else {
        dyn.add(makeSlantedPlane(1, palette.three.secondary, 0.22));
        dyn.add(
          new THREE.Mesh(
            new THREE.SphereGeometry(0.16, 16, 16),
            new THREE.MeshBasicMaterial({ color: palette.three.secondary })
          )
        );
        dyn.add(makeArrow([1, 1, 0], palette.three.tertiary, 0.055));
        dyn.add(makeArrow([3, -1, 1], palette.three.tertiary, 0.055));
        dyn.add(makeArrow([4, 0, 1], palette.three.secondary, 0.072));
        dyn.add(makeArrow([-1, -1, 0], palette.three.secondary, 0.072));
      }
      return;
    }

    const pMat = (c: number, op = 0.22) =>
      new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, side: THREE.DoubleSide });
    if (step === 0) {
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 5.5), pMat(palette.three.secondary, 0.22));
      pl.rotation.x = -Math.PI / 2;
      pl.position.y = 1;
      dyn.add(pl);
      dyn.add(makeArrow([1.2, 0.5, 1], palette.three.tertiary, 0.055));
      dyn.add(makeArrow([-0.8, 1.2, 1], palette.three.tertiary, 0.055));
      dyn.add(makeArrow([0.4, 1.7, 2], palette.three.secondary, 0.072));
    } else if (step === 1) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(5.5, 2.8, 5.5), pMat(palette.three.tertiary, 0.14));
      box.position.y = 1.4;
      dyn.add(box);
      dyn.add(makeArrow([1.5, 1, 1.5], palette.three.tertiary, 0.055));
      dyn.add(makeArrow([-1.5, -1, -1.5], palette.three.secondary, 0.072));
    } else if (step === 2) {
      const q1 = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.8, 2.8), pMat(palette.three.tertiary, 0.16));
      q1.position.set(1.4, 0, -1.4);
      const q3 = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.8, 2.8), pMat(palette.three.tertiary, 0.16));
      q3.position.set(-1.4, 0, 1.4);
      dyn.add(q1, q3);
      dyn.add(makeArrow([2, 0.5, 0.4], palette.three.tertiary, 0.055));
      dyn.add(makeArrow([-0.5, -2, 0.4], palette.three.tertiary, 0.055));
      dyn.add(makeArrow([1.5, -1.5, 0.8], palette.three.secondary, 0.072));
    } else {
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 5.5), pMat(palette.three.tertiary, 0.22));
      pl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), toThree([1, 1, 1]).normalize());
      dyn.add(pl);
      dyn.add(makeArrow([1, -1, 0], palette.three.tertiary, 0.055));
      dyn.add(makeArrow([0, 1, -1], palette.three.tertiary, 0.055));
      dyn.add(makeArrow([1, 0, -1], palette.three.secondary, 0.07));
    }
  }, [mode, step, palette]);

  if (mode === 'hook') {
    return (
      <div style={{ backgroundColor: palette.surface, color: palette.text }}>
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs">
          <div className="flex items-center gap-4 text-[11px]" style={{ color: palette.textMuted }}>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: palette.tertiary }}
              />
              Through origin (0 ∈ W)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: palette.secondary }}
              />
              Shifted off origin (0 ∉ W)
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              if (cameraRef.current && controlsRef.current) {
                cameraRef.current.position.set(5.2, 4.1, 5.8);
                controlsRef.current.target.set(0, 0, 0);
                controlsRef.current.update();
              }
            }}
            className="inline-flex items-center gap-1 text-[11px] hover:underline"
            style={{ color: palette.textMuted }}
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
        </div>
        <div className="relative h-[310px] w-full" style={{ backgroundColor: palette.bg }}>
          <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
          {AXIS_LABELS_3D.map((ax) => (
            <div
              key={ax.id}
              ref={(el) => {
                labelElsRef.current[ax.id] = el;
              }}
              style={{
                backgroundColor: palette.badgeBg,
                borderColor: palette.badgeBorder,
                color: palette.axisLabelText,
              }}
              className="pointer-events-none absolute left-0 top-0 rounded border px-1 py-0.5 font-mono text-[10px] font-bold"
            >
              {ax.text}
            </div>
          ))}
        </div>
      </div>
    );
  }

  const caption =
    mode === 'walkthrough'
      ? [
          'Plane a − 2c = 0 passes through the origin',
          'Check 1: 0 ∈ W holds',
          'Check 2: u + v stays on the plane',
          'Check 3: −1.5u stays on the plane',
          'Shifted plane a − 2c = 1 fails all three closure checks',
        ][Math.min(step, 4)]
      : [
          'z = 1 fails addition closure (1 + 1 = 2)',
          'Half-space c ≥ 0 fails negative scalar closure',
          'Quadrants ab ≥ 0 pass scaling, fail addition',
          'Normal plane y · x = 0 passes all three closure checks',
        ][Math.min(step, 3)];

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs">
        <span className="font-medium" style={{ color: palette.textMuted }}>
          {caption}
        </span>
        <div className="flex items-center gap-4 text-[11px]" style={{ color: palette.textMuted }}>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.tertiary }} />
            Input / Plane
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.secondary }} />
            Result / Escape
          </span>
          <button
            type="button"
            onClick={() => {
              if (cameraRef.current && controlsRef.current) {
                cameraRef.current.position.set(5.2, 4.1, 5.8);
                controlsRef.current.target.set(0, 0, 0);
                controlsRef.current.update();
              }
            }}
            className="inline-flex items-center gap-1 hover:underline"
            style={{ color: palette.textMuted }}
          >
            <RotateCcw className="h-3 w-3" /> Reset
          </button>
        </div>
      </div>
      <div className="relative h-[340px] w-full" style={{ backgroundColor: palette.bg }}>
        <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
        {AXIS_LABELS_3D.map((ax) => (
          <div
            key={ax.id}
            ref={(el) => {
              labelElsRef.current[ax.id] = el;
            }}
            style={{
              backgroundColor: palette.badgeBg,
              borderColor: palette.badgeBorder,
              color: palette.axisLabelText,
            }}
            className="pointer-events-none absolute left-0 top-0 rounded border px-1 py-0.5 font-mono text-[10px] font-bold"
          >
            {ax.text}
          </div>
        ))}
      </div>
      <div
        className="border-t px-3.5 py-2 text-[11px]"
        style={{ borderColor: palette.border, color: palette.textMuted }}
      >
        Drag to orbit 3D
      </div>
    </div>
  );
};

export const SubspaceSandboxVisualizer: React.FC<VisualizerGuidedProps> = ({
  mode = 'sandbox',
  walkthroughStep = 0,
}) => {
  const palette = useCanvasPalette();
  const [cand, setCand] = useState<CandidateSubset>(CANDIDATES[mode === 'discovery' ? 0 : 3]);
  const [u, setU] = useState<Vec3>(CANDIDATES[mode === 'discovery' ? 0 : 3].defaultU);
  const [v, setV] = useState<Vec3>(CANDIDATES[mode === 'discovery' ? 0 : 3].defaultV);
  const [k, setK] = useState<number>(CANDIDATES[mode === 'discovery' ? 0 : 3].defaultK);

  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const gridRef = useRef<THREE.GridHelper | null>(null);
  const dynRef = useRef<THREE.Group | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const labelElsRef = useRef<Record<string, HTMLDivElement | null>>({});

  const selectCand = (c: CandidateSubset) => {
    setCand(c);
    setU(c.defaultU);
    setV(c.defaultV);
    setK(c.defaultK);
  };

  const sumUV = useMemo(() => add3(u, v), [u, v]);
  const ku = useMemo(() => scale3(u, k), [u, k]);

  const checks = useMemo(() => {
    const zeroOk = cand.inW([0, 0, 0]);
    const addOk = cand.inW(sumUV);
    const scaleOk = cand.inW(ku);
    return { zeroOk, addOk, scaleOk };
  }, [cand, sumUV, ku]);

  useEffect(() => {
    if (mode !== 'sandbox' && mode !== 'discovery') return;
    const mount = mountRef.current;
    if (!mount) return;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(palette.three.bg);
    sceneRef.current = scene;

    const w0 = Math.max(280, mount.clientWidth);
    const h0 = Math.max(350, mount.clientHeight);
    const camera = new THREE.PerspectiveCamera(44, w0 / h0, 0.1, 100);
    camera.position.set(5.2, 4.2, 5.8);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w0, h0);
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controlsRef.current = controls;

    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const dl = new THREE.DirectionalLight(0xffffff, 0.9);
    dl.position.set(5, 8, 6);
    scene.add(dl);

    const grid = new THREE.GridHelper(8, 8, palette.three.gridCenter, palette.three.gridLines);
    scene.add(grid);
    gridRef.current = grid;

    const dyn = new THREE.Group();
    scene.add(dyn);
    dynRef.current = dyn;

    const ro = new ResizeObserver(() => {
      const w = Math.max(280, mount.clientWidth);
      const h = Math.max(350, mount.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(mount);

    let rafId = 0;
    const tmp = new THREE.Vector3();
    const tick = () => {
      rafId = requestAnimationFrame(tick);
      controls.update();
      renderer.render(scene, camera);

      const cw = mount.clientWidth;
      const ch = mount.clientHeight;
      for (const ax of AXIS_LABELS_3D) {
        const el = labelElsRef.current[ax.id];
        if (!el) continue;
        tmp.copy(toThree(ax.pos)).project(camera);
        if (tmp.z > 1) {
          el.style.opacity = '0';
          continue;
        }
        el.style.opacity = '1';
        el.style.transform = `translate(-50%, -50%) translate(${((tmp.x * 0.5 + 0.5) * cw).toFixed(1)}px, ${((-tmp.y * 0.5 + 0.5) * ch).toFixed(1)}px)`;
      }
    };
    tick();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, [mode]);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    scene.background = new THREE.Color(palette.three.bg);
    if (gridRef.current) scene.remove(gridRef.current);
    const grid = new THREE.GridHelper(8, 8, palette.three.gridCenter, palette.three.gridLines);
    scene.add(grid);
    gridRef.current = grid;
  }, [palette]);

  useEffect(() => {
    if (mode !== 'sandbox' && mode !== 'discovery') return;
    const dyn = dynRef.current;
    if (!dyn) return;
    while (dyn.children.length > 0) dyn.remove(dyn.children[0]);

    const mkAx = (a: Vec3, b: Vec3, c: number) =>
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([toThree(a), toThree(b)]),
        new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: 0.55 })
      );
    dyn.add(mkAx([-3.8, 0, 0], [3.8, 0, 0], palette.three.axisX));
    dyn.add(mkAx([0, -3.8, 0], [0, 3.8, 0], palette.three.axisY));
    dyn.add(mkAx([0, 0, -3.8], [0, 0, 3.8], palette.three.axisZ));

    const originSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 16, 16),
      new THREE.MeshBasicMaterial({ color: checks.zeroOk ? palette.three.ok : palette.three.err })
    );
    dyn.add(originSphere);

    const planeMat = (col: number, op = 0.22) =>
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, side: THREE.DoubleSide });

    if (cand.id === 'a-2c-0' || cand.id === 'a-2c-1') {
      dyn.add(
        makeSlantedPlane(
          cand.id === 'a-2c-1' ? 1 : 0,
          cand.id === 'a-2c-0' ? palette.three.ok : palette.three.err,
          0.22
        )
      );
    } else if (cand.id === 'c-ge-0') {
      const box = new THREE.Mesh(new THREE.BoxGeometry(6, 3, 6), planeMat(palette.three.tertiary, 0.14));
      box.position.y = 1.5;
      dyn.add(box);
    } else if (cand.id === 'ab-ge-0') {
      const q1 = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 3), planeMat(palette.three.tertiary, 0.16));
      q1.position.set(1.5, 0, -1.5);
      const q3 = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 3), planeMat(palette.three.tertiary, 0.16));
      q3.position.set(-1.5, 0, 1.5);
      dyn.add(q1, q3);
    } else if (cand.id === 'y-dot-x') {
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), planeMat(palette.three.ok, 0.24));
      const normalThree = toThree([1, 1, 1]).normalize();
      plane.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normalThree);
      dyn.add(plane);
    }

    dyn.add(makeArrow(u, palette.three.tertiary, 0.055));
    dyn.add(makeArrow(v, palette.three.primary, 0.055));
    dyn.add(makeArrow(sumUV, checks.addOk ? palette.three.ok : palette.three.err, 0.068));
    dyn.add(makeArrow(ku, checks.scaleOk ? palette.three.secondary : palette.three.err, 0.068));
  }, [mode, cand, u, v, sumUV, ku, checks, palette]);

  if (mode === 'hook' || mode === 'walkthrough' || mode === 'walkthrough2') {
    return <GuidedSubspace3DCanvas mode={mode} step={walkthroughStep} />;
  }

  const fmtVec = (p: Vec3) => `(${toFraction(p[0])}, ${toFraction(p[1])}, ${toFraction(p[2])})`;
  const isSubspace = checks.zeroOk && checks.addOk && checks.scaleOk;

  if (mode === 'discovery') {
    return (
      <div style={{ backgroundColor: palette.surface, color: palette.text }}>
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs">
          <div className="flex items-center gap-4 text-[11px]" style={{ color: palette.textMuted }}>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.tertiary }} />
              u, v
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.secondary }} />
              u + v, k·u
            </span>
          </div>
          <div className="flex items-center gap-3 text-[11px]" style={{ color: palette.textMuted }}>
            <button
              type="button"
              onClick={() => {
                if (cameraRef.current && controlsRef.current) {
                  cameraRef.current.position.set(6.4, 0.45, 2.2);
                  controlsRef.current.target.set(0, 0, 0);
                  controlsRef.current.update();
                }
              }}
              className="inline-flex items-center gap-1 hover:underline"
            >
              <Compass className="h-3 w-3" /> Edge-On
            </button>
            <button
              type="button"
              onClick={() => {
                if (cameraRef.current && controlsRef.current) {
                  cameraRef.current.position.set(5.2, 4.2, 5.8);
                  controlsRef.current.target.set(0, 0, 0);
                  controlsRef.current.update();
                }
              }}
              className="inline-flex items-center gap-1 hover:underline"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-12">
          <div
            className="border-t border-b lg:col-span-7 lg:border-b-0 lg:border-r"
            style={{ borderColor: palette.border }}
          >
            <div className="relative h-[340px] w-full" style={{ backgroundColor: palette.bg }}>
              <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
              {AXIS_LABELS_3D.map((ax) => (
                <div
                  key={ax.id}
                  ref={(el) => {
                    labelElsRef.current[ax.id] = el;
                  }}
                  style={{
                    backgroundColor: palette.badgeBg,
                    borderColor: palette.badgeBorder,
                    color: palette.axisLabelText,
                  }}
                  className="pointer-events-none absolute left-0 top-0 rounded border px-1 py-0.5 font-mono text-[10px] font-bold"
                >
                  {ax.text}
                </div>
              ))}
            </div>
          </div>

          <div
            className="flex flex-col justify-between gap-3 border-t p-4 text-xs lg:col-span-5"
            style={{ borderColor: palette.border }}
          >
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {CANDIDATES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => selectCand(c)}
                    className="rounded-md border px-2 py-1 text-[11px] font-semibold transition"
                    style={
                      cand.id === c.id
                        ? {
                            backgroundColor: palette.primaryFill,
                            borderColor: palette.primary,
                            color: palette.primary,
                          }
                        : {
                            backgroundColor: palette.badgeBg,
                            borderColor: palette.border,
                            color: palette.textMuted,
                          }
                    }
                  >
                    {c.shortLabel}
                  </button>
                ))}
              </div>
              <MathTex block tex={cand.tex} />
            </div>

            <div className="space-y-1 border-t pt-3 text-[11px]" style={{ borderColor: palette.border }}>
              <div className="font-semibold" style={{ color: isSubspace ? palette.tertiary : palette.secondary }}>
                {isSubspace ? 'Valid subspace: 0 ∈ W, u + v ∈ W, and k·u ∈ W' : 'Not a subspace'}
              </div>
              <div style={{ color: palette.textMuted }}>
                0 ∈ W: {checks.zeroOk ? 'yes' : 'no'} · u + v ∈ W: {checks.addOk ? 'yes' : 'escapes'} · k·u ∈ W: {checks.scaleOk ? 'yes' : 'escapes'}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <DockedTelemetryBar
        title="3D Subspace Closure Sandbox"
        badge={{
          text: isSubspace ? 'SUBSPACE ✓' : 'NOT A SUBSPACE',
          tone: isSubspace ? 'ok' : 'err',
        }}
        items={[
          { label: '0 ∈ W', value: checks.zeroOk ? '✓' : '✗', tone: checks.zeroOk ? 'ok' : 'err' },
          { label: 'u + v', value: checks.addOk ? '✓' : 'ESCAPED', tone: checks.addOk ? 'ok' : 'err' },
          { label: 'k · u', value: checks.scaleOk ? '✓' : 'ESCAPED', tone: checks.scaleOk ? 'secondary' : 'err' },
        ]}
        rightSlot={
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => {
                if (cameraRef.current && controlsRef.current) {
                  cameraRef.current.position.set(6.4, 0.45, 2.2);
                  controlsRef.current.target.set(0, 0, 0);
                  controlsRef.current.update();
                }
              }}
              className="inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-semibold"
              style={{
                backgroundColor: palette.surface,
                borderColor: palette.borderStrong,
                color: palette.secondary,
              }}
            >
              <Compass className="h-3 w-3" /> Edge-On
            </button>
            <button
              type="button"
              onClick={() => {
                if (cameraRef.current && controlsRef.current) {
                  cameraRef.current.position.set(5.2, 4.2, 5.8);
                  controlsRef.current.target.set(0, 0, 0);
                  controlsRef.current.update();
                }
              }}
              className="inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px]"
              style={{
                backgroundColor: palette.surface,
                borderColor: palette.borderStrong,
                color: palette.textMuted,
              }}
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          </div>
        }
      />

      <div className="grid lg:grid-cols-12">
        <div
          className="border-b lg:col-span-7 lg:border-b-0 lg:border-r"
          style={{ borderColor: palette.border }}
        >
          <div className="relative h-[360px] w-full" style={{ backgroundColor: palette.bg }}>
            <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
            {AXIS_LABELS_3D.map((ax) => (
              <div
                key={ax.id}
                ref={(el) => {
                  labelElsRef.current[ax.id] = el;
                }}
                style={{
                  backgroundColor: palette.badgeBg,
                  borderColor: palette.badgeBorder,
                  color: palette.axisLabelText,
                }}
                className="pointer-events-none absolute left-0 top-0 rounded border px-1 py-0.5 font-mono text-[10px] font-bold"
              >
                {ax.text}
              </div>
            ))}
          </div>
          <div
            className="flex flex-wrap items-center gap-3 border-t px-3.5 py-2 text-[11px]"
            style={{ backgroundColor: palette.badgeBg, borderColor: palette.border, color: palette.textMuted }}
          >
            <span style={{ color: palette.tertiary }}>■ u</span>
            <span style={{ color: palette.primary }}>■ v</span>
            <span style={{ color: checks.addOk ? palette.ok : palette.err }}>■ u + v</span>
            <span style={{ color: checks.scaleOk ? palette.secondary : palette.err }}>■ k·u</span>
            <span>· Drag to orbit 3D</span>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 p-4 text-xs lg:col-span-5">
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              {CANDIDATES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => selectCand(c)}
                  className="rounded-md border px-2 py-1 text-[11px] font-semibold transition"
                  style={
                    cand.id === c.id
                      ? {
                          backgroundColor: palette.primaryFill,
                          borderColor: palette.primary,
                          color: palette.primary,
                        }
                      : {
                          backgroundColor: palette.badgeBg,
                          borderColor: palette.border,
                          color: palette.textMuted,
                        }
                  }
                >
                  {c.label}
                </button>
              ))}
            </div>

            <div
              className="rounded-lg border p-2.5"
              style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
            >
              <MathTex block tex={cand.tex} />
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-1.5">
                  <span style={{ color: palette.textMuted }}>Pick u ∈ W:</span>
                  {cand.uChoices.map((ch, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setU(ch)}
                      className="rounded border px-2 py-0.5 font-mono text-[11px]"
                      style={{
                        backgroundColor: palette.tertiaryFill,
                        borderColor: palette.tertiary,
                        color: palette.tertiary,
                      }}
                    >
                      {fmtVec(ch)}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span style={{ color: palette.textMuted }}>Pick v ∈ W:</span>
                  {cand.vChoices.map((ch, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setV(ch)}
                      className="rounded border px-2 py-0.5 font-mono text-[11px]"
                      style={{
                        backgroundColor: palette.primaryFill,
                        borderColor: palette.primary,
                        color: palette.primary,
                      }}
                    >
                      {fmtVec(ch)}
                    </button>
                  ))}
                </div>
                <label className="block space-y-1">
                  <div className="flex justify-between" style={{ color: palette.textMuted }}>
                    <span>Scalar k (test negative)</span>
                    <span className="font-mono font-bold" style={{ color: palette.secondary }}>
                      k = {k}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-2.5}
                    max={2.5}
                    step={0.5}
                    value={k}
                    onChange={(e) => setK(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </label>
              </div>

            <div
              className="space-y-1.5 rounded-lg border p-2.5"
              style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
            >
              <div className="flex items-center justify-between">
                <span>1. Zero vector 0 ∈ W?</span>
                <span
                  className="inline-flex items-center gap-1 font-semibold"
                  style={{ color: checks.zeroOk ? palette.ok : palette.err }}
                >
                  {checks.zeroOk ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                  {checks.zeroOk ? 'PASS' : 'FAIL'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>2. u + v = {fmtVec(sumUV)} ∈ W?</span>
                <span
                  className="inline-flex items-center gap-1 font-semibold"
                  style={{ color: checks.addOk ? palette.ok : palette.err }}
                >
                  {checks.addOk ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                  {checks.addOk ? 'PASS' : 'ESCAPED'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>3. k·u = {fmtVec(ku)} ∈ W?</span>
                <span
                  className="inline-flex items-center gap-1 font-semibold"
                  style={{ color: checks.scaleOk ? palette.ok : palette.err }}
                >
                  {checks.scaleOk ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                  {checks.scaleOk ? 'PASS' : 'ESCAPED'}
                </span>
              </div>
            </div>

            <p className="text-[11px] leading-relaxed" style={{ color: palette.textMuted }}>
              {cand.explanation}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
