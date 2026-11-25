import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CheckCircle2, Compass, RotateCcw, XCircle } from 'lucide-react';
import { MathTex } from '../components/MathTex';
import { CanvasHUD, TelemetryItem } from '../components/CanvasHUD';
import { VisualizerGuidedProps } from '../types/curriculum';
import { formatNum } from './canvasUtils';

type Vec3 = [number, number, number];

interface CandidateSubset {
  id: string;
  label: string;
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
    label: 'W = {(a,b,c) : a - 2c = 0}',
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
    explanation: 'Plane passing through the origin (0,0,0)! Passes all 3 closure tests → SUBSPACE.',
  },
  {
    id: 'a-2c-1',
    label: 'Shifted Plane: a - 2c = 1',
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
    explanation: 'Shifted away from origin: 0 ∉ W, u + v satisfies a - 2c = 2 ≠ 1, ku satisfies a - 2c = k ≠ 1.',
  },
  {
    id: 'ab1',
    label: 'W = {(a,b,1)} (Exam Q10)',
    tex: String.raw`W = \{(a, b, 1) : a, b \in \mathbb{R}\}`,
    inW: ([, , c]) => Math.abs(c - 1) < 1e-4,
    defaultU: [1.5, 0.5, 1],
    defaultV: [-1, 1.5, 1],
    defaultK: -1,
    uChoices: [
      [1.5, 0.5, 1],
      [0, 2, 1],
    ],
    vChoices: [
      [-1, 1.5, 1],
      [1, -1.5, 1],
    ],
    explanation: 'Not closed under addition (z = 1+1 = 2 ≠ 1) OR scalar mult (z = k·1 ≠ 1). Also 0 ∉ W.',
  },
  {
    id: 'c-ge-0',
    label: 'Upper Half-Space: c ≥ 0',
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
    explanation: 'Contains 0 and is closed under addition (c₁+c₂ ≥ 0), yet FAILS negative scalars: k·u drops below z=0!',
  },
  {
    id: 'ab-ge-0',
    label: 'Q1+Q3 Bowtie: ab ≥ 0 (Exam Q10)',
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
    explanation: 'Closed under scalar mult because (ka)(kb) = k²(ab) ≥ 0! Yet u=(2,0.5) in Q1 + v=(-0.5,-2) in Q3 = (1.5,-1.5) in Q4 (ab < 0)!',
  },
  {
    id: 'y-dot-x',
    label: 'Orthogonal Plane: y·x = 0',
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
    explanation: 'All vectors perpendicular to fixed y form a plane through the origin → ALWAYS a subspace!',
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
    emissiveIntensity: 0.25,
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

function makeSlantedPlane(d: number, col: number, op = 0.24): THREE.Mesh {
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

const AXIS_LABELS_3D: { id: string; text: string; pos: Vec3; color: string }[] = [
  { id: 'x', text: '+X', pos: [4.1, 0, 0], color: '#94a3b8' },
  { id: 'y', text: '+Y', pos: [0, 4.1, 0], color: '#94a3b8' },
  { id: 'z', text: '+Z', pos: [0, 0, 4.1], color: '#e2e8f0' },
];

const GuidedSubspace3DCanvas: React.FC<{
  mode: 'hook' | 'walkthrough' | 'walkthrough2';
  step: number;
}> = ({ mode, step }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const dynRef = useRef<THREE.Group | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const labelElsRef = useRef<Record<string, HTMLDivElement | null>>({});

  const hudItems = useMemo<TelemetryItem[]>(() => {
    if (mode === 'hook') {
      return [
        { label: 'Emerald Plane', value: '0 ∈ W ✓', tone: 'emerald' },
        { label: 'Rose Shifted', value: '0 ∉ W ✗', tone: 'rose' },
      ];
    }
    if (mode === 'walkthrough') {
      const list: TelemetryItem[][] = [
        [{ label: 'Plane', value: 'a - 2c = 0', tone: 'cyan' }],
        [{ label: 'Check 1', value: '0 ∈ W ✓', tone: 'emerald' }],
        [{ label: 'Check 2', value: 'u + v ∈ W ✓', tone: 'emerald' }],
        [{ label: 'Check 3', value: '-1.5u ∈ W ✓', tone: 'amber' }],
        [{ label: 'Shifted a-2c=1', value: 'ALL 3 FAIL ✗', tone: 'rose' }],
      ];
      return list[Math.min(step, 4)];
    }
    const list2: TelemetryItem[][] = [
      [{ label: 'W={(a,b,1)}', value: 'z=1+1=2 ✗', tone: 'rose' }],
      [{ label: 'W={c ≥ 0}', value: '(-1)·u fails ✗', tone: 'rose' }],
      [{ label: 'W={ab ≥ 0}', value: 'Scalar ✓ · Add ✗', tone: 'amber' }],
      [{ label: 'W={y·x = 0}', value: 'ALL 3 PASS ✓', tone: 'emerald' }],
    ];
    return list2[Math.min(step, 3)];
  }, [mode, step]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#090d14');
    const w0 = Math.max(280, mount.clientWidth);
    const h0 = Math.max(350, mount.clientHeight);
    const camera = new THREE.PerspectiveCamera(44, w0 / h0, 0.1, 100);
    camera.position.set(5.2, 4.1, 5.8);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w0, h0);
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.autoRotate = mode === 'hook';
    controls.autoRotateSpeed = 0.8;
    controlsRef.current = controls;

    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const dl = new THREE.DirectionalLight(0xffffff, 0.9);
    dl.position.set(5, 8, 6);
    scene.add(dl);
    scene.add(new THREE.GridHelper(8, 8, 0x334155, 0x1e293b));

    const axisGrp = new THREE.Group();
    const mkAx = (a: Vec3, b: Vec3, c: number) =>
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([toThree(a), toThree(b)]),
        new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: 0.45 })
      );
    axisGrp.add(mkAx([-3.8, 0, 0], [3.8, 0, 0], 0x64748b));
    axisGrp.add(mkAx([0, -3.8, 0], [0, 3.8, 0], 0x64748b));
    axisGrp.add(mkAx([0, 0, -3.8], [0, 0, 3.8], 0x94a3b8));
    scene.add(axisGrp);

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
    const dyn = dynRef.current;
    if (!dyn) return;
    while (dyn.children.length > 0) dyn.remove(dyn.children[0]);

    if (mode === 'hook') {
      dyn.add(makeSlantedPlane(0, 0x34d399, 0.25));
      dyn.add(makeSlantedPlane(1.6, 0xfb7185, 0.18));
      dyn.add(
        new THREE.Mesh(
          new THREE.SphereGeometry(0.15, 16, 16),
          new THREE.MeshBasicMaterial({ color: 0x34d399 })
        )
      );
      dyn.add(makeArrow([2, 1, 1], 0x22d3ee, 0.055));
      dyn.add(makeArrow([-2, 1.5, -1], 0xa78bfa, 0.055));
      dyn.add(makeArrow([0, 2.5, 0], 0x34d399, 0.068));
      return;
    }

    if (mode === 'walkthrough') {
      if (step < 4) {
        dyn.add(makeSlantedPlane(0, 0x34d399, 0.24));
        if (step >= 1) {
          dyn.add(
            new THREE.Mesh(
              new THREE.SphereGeometry(0.17, 16, 16),
              new THREE.MeshBasicMaterial({ color: 0x34d399 })
            )
          );
        }
        if (step >= 2) {
          dyn.add(makeArrow([2, 1, 1], 0x22d3ee, 0.055));
          dyn.add(makeArrow([-2, 1.5, -1], 0xa78bfa, 0.055));
          dyn.add(makeArrow([0, 2.5, 0], 0x34d399, 0.07));
        }
        if (step >= 3) {
          dyn.add(makeArrow([-3, -1.5, -1.5], 0xfbbf24, 0.068));
        }
      } else {
        dyn.add(makeSlantedPlane(1, 0xfb7185, 0.24));
        dyn.add(
          new THREE.Mesh(
            new THREE.SphereGeometry(0.16, 16, 16),
            new THREE.MeshBasicMaterial({ color: 0xfb7185 })
          )
        );
        dyn.add(makeArrow([1, 1, 0], 0x22d3ee, 0.055));
        dyn.add(makeArrow([3, -1, 1], 0xa78bfa, 0.055));
        dyn.add(makeArrow([4, 0, 1], 0xfb7185, 0.072));
        dyn.add(makeArrow([-1, -1, 0], 0xfb7185, 0.072));
      }
      return;
    }

    // walkthrough2 (Stage 4 subsets)
    const pMat = (c: number, op = 0.22) =>
      new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, side: THREE.DoubleSide });
    if (step === 0) {
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 5.5), pMat(0xfb7185, 0.22));
      pl.rotation.x = -Math.PI / 2;
      pl.position.y = 1;
      dyn.add(pl);
      dyn.add(makeArrow([1.2, 0.5, 1], 0x22d3ee, 0.055));
      dyn.add(makeArrow([-0.8, 1.2, 1], 0xa78bfa, 0.055));
      dyn.add(makeArrow([0.4, 1.7, 2], 0xfb7185, 0.072));
    } else if (step === 1) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(5.5, 2.8, 5.5), pMat(0x22d3ee, 0.14));
      box.position.y = 1.4;
      dyn.add(box);
      dyn.add(makeArrow([1.5, 1, 1.5], 0x22d3ee, 0.055));
      dyn.add(makeArrow([-1.5, -1, -1.5], 0xfb7185, 0.072));
    } else if (step === 2) {
      const q1 = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.8, 2.8), pMat(0x22d3ee, 0.16));
      q1.position.set(1.4, 0, -1.4);
      const q3 = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.8, 2.8), pMat(0x22d3ee, 0.16));
      q3.position.set(-1.4, 0, 1.4);
      dyn.add(q1, q3);
      dyn.add(makeArrow([2, 0.5, 0.4], 0x22d3ee, 0.055));
      dyn.add(makeArrow([-0.5, -2, 0.4], 0xa78bfa, 0.055));
      dyn.add(makeArrow([1.5, -1.5, 0.8], 0xfb7185, 0.072));
    } else {
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 5.5), pMat(0x34d399, 0.25));
      pl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), toThree([1, 1, 1]).normalize());
      dyn.add(pl);
      dyn.add(makeArrow([1, -1, 0], 0x22d3ee, 0.055));
      dyn.add(makeArrow([0, 1, -1], 0xa78bfa, 0.055));
      dyn.add(makeArrow([1, 0, -1], 0x34d399, 0.07));
    }
  }, [mode, step]);

  return (
    <div className="relative h-[360px] overflow-hidden rounded-xl border border-slate-800 bg-[#090d14]">
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
      {AXIS_LABELS_3D.map((ax) => (
        <div
          key={ax.id}
          ref={(el) => {
            labelElsRef.current[ax.id] = el;
          }}
          style={{ color: ax.color }}
          className="pointer-events-none absolute left-0 top-0 rounded bg-slate-950/80 px-1 py-0.5 font-mono text-[10px] font-bold"
        >
          {ax.text}
        </div>
      ))}
      <CanvasHUD
        title={mode === 'hook' ? 'Origin Test in ℝ³' : mode === 'walkthrough' ? '3-Step Closure' : '5-Subset Gauntlet'}
        items={hudItems}
      />
      <button
        type="button"
        onClick={() => {
          if (cameraRef.current && controlsRef.current) {
            cameraRef.current.position.set(5.2, 4.1, 5.8);
            controlsRef.current.target.set(0, 0, 0);
            controlsRef.current.update();
          }
        }}
        className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950/85 px-2 py-1 text-[11px] text-slate-300 backdrop-blur hover:border-slate-500"
      >
        <RotateCcw className="h-3 w-3" /> Reset
      </button>
      <div className="pointer-events-none absolute bottom-2.5 left-2.5 rounded-lg border border-slate-800/90 bg-slate-950/85 px-2.5 py-1 text-[11px] text-slate-300">
        Drag to orbit 3D · Rose vector = escaped subset!
      </div>
    </div>
  );
};

export const SubspaceSandboxVisualizer: React.FC<VisualizerGuidedProps> = ({
  mode = 'sandbox',
  walkthroughStep = 0,
}) => {
  const [cand, setCand] = useState<CandidateSubset>(CANDIDATES[4]);
  const [u, setU] = useState<Vec3>(CANDIDATES[4].defaultU);
  const [v, setV] = useState<Vec3>(CANDIDATES[4].defaultV);
  const [k, setK] = useState<number>(CANDIDATES[4].defaultK);

  const mountRef = useRef<HTMLDivElement>(null);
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
    if (mode !== 'sandbox') return;
    const mount = mountRef.current;
    if (!mount) return;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#090d14');

    const camera = new THREE.PerspectiveCamera(44, mount.clientWidth / Math.max(360, mount.clientHeight), 0.1, 100);
    camera.position.set(5.2, 4.2, 5.8);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(mount.clientWidth, Math.max(360, mount.clientHeight));
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controlsRef.current = controls;

    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const dl = new THREE.DirectionalLight(0xffffff, 0.9);
    dl.position.set(5, 8, 6);
    scene.add(dl);
    scene.add(new THREE.GridHelper(8, 8, 0x334155, 0x1e293b));

    const axisGrp = new THREE.Group();
    const mkAx = (a: Vec3, b: Vec3, c: number) =>
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([toThree(a), toThree(b)]),
        new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: 0.45 })
      );
    axisGrp.add(mkAx([-3.8, 0, 0], [3.8, 0, 0], 0x64748b));
    axisGrp.add(mkAx([0, -3.8, 0], [0, 3.8, 0], 0x64748b));
    axisGrp.add(mkAx([0, 0, -3.8], [0, 0, 3.8], 0x94a3b8));
    scene.add(axisGrp);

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
    if (mode !== 'sandbox') return;
    const dyn = dynRef.current;
    if (!dyn) return;
    while (dyn.children.length > 0) dyn.remove(dyn.children[0]);

    const originSphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 16, 16),
      new THREE.MeshBasicMaterial({ color: checks.zeroOk ? 0x34d399 : 0xfb7185 })
    );
    dyn.add(originSphere);

    const planeMat = (col: number, op = 0.22) =>
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, side: THREE.DoubleSide });

    if (cand.id === 'a-2c-0' || cand.id === 'a-2c-1') {
      dyn.add(makeSlantedPlane(cand.id === 'a-2c-1' ? 1 : 0, cand.id === 'a-2c-0' ? 0x34d399 : 0xfb7185, 0.22));
    } else if (cand.id === 'ab1') {
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), planeMat(0xfb7185, 0.22));
      plane.rotation.x = -Math.PI / 2;
      plane.position.y = 1;
      dyn.add(plane);
    } else if (cand.id === 'c-ge-0') {
      const box = new THREE.Mesh(new THREE.BoxGeometry(6, 3, 6), planeMat(0x22d3ee, 0.14));
      box.position.y = 1.5;
      dyn.add(box);
    } else if (cand.id === 'ab-ge-0') {
      const q1 = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 3), planeMat(0x22d3ee, 0.16));
      q1.position.set(1.5, 0, -1.5);
      const q3 = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 3), planeMat(0x22d3ee, 0.16));
      q3.position.set(-1.5, 0, 1.5);
      dyn.add(q1, q3);
    } else if (cand.id === 'y-dot-x') {
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), planeMat(0x34d399, 0.24));
      const normalThree = toThree([1, 1, 1]).normalize();
      plane.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normalThree);
      dyn.add(plane);
    }

    dyn.add(makeArrow(u, 0x22d3ee, 0.055));
    dyn.add(makeArrow(v, 0xa78bfa, 0.055));
    dyn.add(makeArrow(sumUV, checks.addOk ? 0x34d399 : 0xfb7185, 0.068));
    dyn.add(makeArrow(ku, checks.scaleOk ? 0xfbbf24 : 0xfb7185, 0.068));
  }, [mode, cand, u, v, sumUV, ku, checks]);

  if (mode === 'hook' || mode === 'walkthrough' || mode === 'walkthrough2') {
    return <GuidedSubspace3DCanvas mode={mode} step={walkthroughStep} />;
  }

  const fmtVec = (p: Vec3) => `(${formatNum(p[0], 1)}, ${formatNum(p[1], 1)}, ${formatNum(p[2], 1)})`;

  return (
    <div className="rounded-2xl border border-slate-800/80 bg-board-850/90 p-5 shadow-xl">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-amber-400">
            3D Geometric Subspace Sandbox (§4.2)
          </span>
          <h3 className="text-base font-semibold text-white">
            Test the 3-Step Closure Shortcut: <MathTex tex={String.raw`\mathbf{0} \in W`} />,{' '}
            <MathTex tex={String.raw`\mathbf{u}+\mathbf{v} \in W`} />, <MathTex tex={String.raw`k\mathbf{u} \in W`} />
          </h3>
        </div>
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
            className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
          >
            <Compass className="h-3.5 w-3.5" /> Edge-On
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
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-300"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-1.5">
        {CANDIDATES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => selectCand(c)}
            className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
              cand.id === c.id
                ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                : 'border-slate-800 bg-slate-900/75 text-slate-300 hover:border-slate-600'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="relative h-[380px] overflow-hidden rounded-xl border border-slate-800 bg-[#090d14] lg:col-span-7">
          <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
          {AXIS_LABELS_3D.map((ax) => (
            <div
              key={ax.id}
              ref={(el) => {
                labelElsRef.current[ax.id] = el;
              }}
              style={{ color: ax.color }}
              className="pointer-events-none absolute left-0 top-0 rounded bg-slate-950/80 px-1 py-0.5 font-mono text-[10px] font-bold"
            >
              {ax.text}
            </div>
          ))}
          <CanvasHUD
            title="Subspace Closure"
            items={[
              { label: '0∈W', value: checks.zeroOk ? '✓' : '✗', tone: checks.zeroOk ? 'emerald' : 'rose' },
              { label: 'u+v', value: checks.addOk ? '✓' : 'ESCAPED', tone: checks.addOk ? 'emerald' : 'rose' },
              { label: 'k·u', value: checks.scaleOk ? '✓' : 'ESCAPED', tone: checks.scaleOk ? 'amber' : 'rose' },
            ]}
          />
          <div className="pointer-events-none absolute bottom-2.5 left-2.5 rounded-lg border border-slate-800/90 bg-slate-950/85 px-2.5 py-1 text-[11px] text-slate-300">
            <span className="text-cyan-300">u</span> · <span className="text-violet-300">v</span> ·{' '}
            <span className={checks.addOk ? 'text-emerald-300' : 'text-rose-400'}>u+v</span> ·{' '}
            <span className={checks.scaleOk ? 'text-amber-300' : 'text-rose-400'}>k·u</span> (Rose = ESCAPED W!)
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800/80 bg-slate-900/55 p-4 text-xs lg:col-span-5">
          <div className="space-y-3">
            <div className="rounded-xl border border-slate-800/80 bg-slate-900/80 p-3">
              <MathTex block tex={cand.tex} />
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-slate-400">Pick u ∈ W:</span>
                {cand.uChoices.map((ch, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setU(ch)}
                    className="rounded border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 font-mono text-[11px] text-cyan-200 hover:bg-cyan-500/20"
                  >
                    {fmtVec(ch)}
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-slate-400">Pick v ∈ W:</span>
                {cand.vChoices.map((ch, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setV(ch)}
                    className="rounded border border-violet-500/30 bg-violet-500/10 px-2 py-0.5 font-mono text-[11px] text-violet-200 hover:bg-violet-500/20"
                  >
                    {fmtVec(ch)}
                  </button>
                ))}
              </div>
              <label className="block space-y-1">
                <div className="flex justify-between text-slate-400">
                  <span>Scalar k (test negative!)</span>
                  <span className="font-mono font-bold text-amber-300">k = {k}</span>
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

            <div className="space-y-1.5 rounded-lg border border-slate-800 bg-slate-950/75 p-2.5">
              <div className="flex items-center justify-between">
                <span>1. Zero vector 0 ∈ W?</span>
                {checks.zeroOk ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" /> PASS
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-semibold text-rose-400">
                    <XCircle className="h-3.5 w-3.5" /> FAIL
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span>2. u + v = {fmtVec(sumUV)} ∈ W?</span>
                {checks.addOk ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" /> PASS
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-semibold text-rose-400">
                    <XCircle className="h-3.5 w-3.5" /> ESCAPED!
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span>3. k·u = {fmtVec(ku)} ∈ W?</span>
                {checks.scaleOk ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" /> PASS
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-semibold text-rose-400">
                    <XCircle className="h-3.5 w-3.5" /> ESCAPED!
                  </span>
                )}
              </div>
            </div>

            <p className="text-[11px] text-slate-300">{cand.explanation}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
