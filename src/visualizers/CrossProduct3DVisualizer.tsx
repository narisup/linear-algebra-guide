import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Compass, RotateCcw } from 'lucide-react';
import { MathTex } from '../components/MathTex';
import { CanvasHUD, TelemetryItem } from '../components/CanvasHUD';
import { VisualizerGuidedProps } from '../types/curriculum';
import { formatNum } from './canvasUtils';

type Mode3D = 'parallelogram' | 'torque' | 'triple' | 'plane';
type Vec3 = [number, number, number];

// Standard right-handed math (x, y, z-up) -> Three.js (x, z, -y), det = +1
function toThree(v: Vec3): THREE.Vector3 {
  return new THREE.Vector3(v[0], v[2], -v[1]);
}

function cross3(u: Vec3, v: Vec3): Vec3 {
  return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
}

function dot3(u: Vec3, v: Vec3): number {
  return u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
}

function norm3(u: Vec3): number {
  return Math.hypot(u[0], u[1], u[2]);
}

function add3(a: Vec3, b: Vec3): Vec3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

function sub3(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function scale3(a: Vec3, s: number): Vec3 {
  return [a[0] * s, a[1] * s, a[2] * s];
}

function createArrowMesh(
  origin: Vec3,
  vec: Vec3,
  colorHex: number,
  radius = 0.058,
  opacity = 1
): THREE.Group {
  const group = new THREE.Group();
  const dirThree = toThree(vec);
  const len = dirThree.length();
  if (len < 1e-4) return group;

  const headLen = Math.min(0.45, len * 0.28);
  const shaftLen = Math.max(0.01, len - headLen);

  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.28,
    roughness: 0.32,
    metalness: 0.15,
    transparent: opacity < 1,
    opacity,
  });

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, shaftLen, 14), mat);
  shaft.position.y = shaftLen / 2;

  const head = new THREE.Mesh(new THREE.ConeGeometry(radius * 2.4, headLen, 16), mat);
  head.position.y = shaftLen + headLen / 2;

  const inner = new THREE.Group();
  inner.add(shaft, head);

  const up = new THREE.Vector3(0, 1, 0);
  const dirUnit = dirThree.clone().normalize();
  inner.quaternion.copy(new THREE.Quaternion().setFromUnitVectors(up, dirUnit));

  group.position.copy(toThree(origin));
  group.add(inner);
  return group;
}

function createPointSphere(pos: Vec3, colorHex: number, size = 0.14): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(size, 18, 18),
    new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: 0.45,
      roughness: 0.2,
    })
  );
  mesh.position.copy(toThree(pos));
  return mesh;
}

function createRightAngle3D(origin: Vec3, vecA: Vec3, vecB: Vec3, size = 0.42): THREE.Line | null {
  const nA = norm3(vecA);
  const nB = norm3(vecB);
  if (nA < 1e-4 || nB < 1e-4) return null;
  const uA = scale3(vecA, size / nA);
  const uB = scale3(vecB, size / nB);
  const p1 = toThree(add3(origin, uA));
  const p2 = toThree(add3(origin, add3(uA, uB)));
  const p3 = toThree(add3(origin, uB));
  const geo = new THREE.BufferGeometry().setFromPoints([p1, p2, p3]);
  return new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xfbbf24 }));
}

function disposeObject3D(obj: THREE.Object3D) {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const mat = mesh.material;
    if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
    else if (mat) mat.dispose();
  });
}

interface FloatingLabel {
  id: string;
  text: string;
  pos: Vec3;
  color: string;
}

const AXIS_LABELS: FloatingLabel[] = [
  { id: 'ax-x', text: '+X', pos: [4.75, 0, 0], color: '#94a3b8' },
  { id: 'ax-y', text: '+Y', pos: [0, 4.75, 0], color: '#94a3b8' },
  { id: 'ax-z', text: '+Z', pos: [0, 0, 4.75], color: '#e2e8f0' },
];

const GuidedCross3DCanvas: React.FC<{
  mode: 'hook' | 'walkthrough' | 'walkthrough2';
  step: number;
}> = ({ mode, step }) => {
  const [testPointMode, setTestPointMode] = useState<'on' | 'off'>('on');

  const mountRef = useRef<HTMLDivElement>(null);
  const dynRef = useRef<THREE.Group | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const labelElsRef = useRef<Record<string, HTMLDivElement | null>>({});
  const labelsDataRef = useRef<FloatingLabel[]>([]);

  const labels = useMemo<FloatingLabel[]>(() => {
    const out: FloatingLabel[] = [...AXIS_LABELS];
    if (mode === 'hook') {
      out.push(
        { id: 'u', text: 'u', pos: [2.7, 0, 0], color: '#22d3ee' },
        { id: 'v', text: 'v', pos: [0.6, 2.4, 0], color: '#34d399' },
        { id: 'uv', text: 'u × v (90° Normal)', pos: [0, 0, 4.1], color: '#fb7185' }
      );
      return out;
    }
    if (mode === 'walkthrough') {
      const s = 0.55;
      const A = scale3([2, 1, 3], s);
      const B = scale3([3, -1, 5], s);
      const C = scale3([1, 2, -3], s);
      const nScaled = scale3([10, 4, -1], 0.25);

      out.push(
        { id: 'A', text: 'A(2,1,3)', pos: add3(A, [0, 0, 0.35]), color: '#22d3ee' },
        { id: 'B', text: 'B(3,-1,5)', pos: add3(B, [0, 0, 0.35]), color: '#34d399' },
        { id: 'C', text: 'C(1,2,-3)', pos: add3(C, [0, 0, -0.35]), color: '#fbbf24' }
      );
      if (step >= 2) {
        out.push({
          id: 'n',
          text: 'n = AB × AC = (10,4,-1)',
          pos: add3(A, add3(nScaled, [0.2, 0, 0.28])),
          color: '#fb7185',
        });
      }
      if (step >= 4) {
        const pPos = testPointMode === 'on' ? scale3([2, 0, -1], s) : ([0, 0, 0] as Vec3);
        out.push({
          id: 'P',
          text: testPointMode === 'on' ? 'P₁(2,0,-1) ON PLANE ✓' : 'P₂(0,0,0) OFF PLANE ✗',
          pos: add3(pPos, [0, 0, 0.38]),
          color: testPointMode === 'on' ? '#34d399' : '#fb7185',
        });
      }
      return out;
    }

    // walkthrough2 (Stage 4: Triangle area 3/2, Parallelepiped vol, Plane P0+Line)
    if (step <= 1) {
      const s = 0.85;
      const A = scale3([1, 1, 2], s);
      const B = scale3([2, 1, 3], s);
      const C = scale3([1, 3, 3], s);
      out.push(
        { id: 'A', text: 'A(1,1,2)', pos: add3(A, [0, 0, 0.28]), color: '#22d3ee' },
        { id: 'B', text: 'B(2,1,3)', pos: add3(B, [0, 0, 0.28]), color: '#34d399' },
        { id: 'C', text: 'C(1,3,3)', pos: add3(C, [0, 0, 0.28]), color: '#fbbf24' },
        { id: 'cr', text: 'AB × AC = (-2,-1,2) [||·||=3]', pos: add3(A, [-1.5, -0.8, 1.8]), color: '#fb7185' }
      );
    } else if (step === 2) {
      out.push(
        { id: 'u', text: 'u', pos: [1.2, 0.8, 2.3], color: '#fbbf24' },
        { id: 'v', text: 'v', pos: [2.7, 0.4, 0.1], color: '#22d3ee' },
        { id: 'w', text: 'w', pos: [0.6, 2.5, 0.1], color: '#34d399' },
        { id: 'n', text: 'v × w', pos: [0, 0, 2.8], color: '#fb7185' }
      );
    } else {
      out.push(
        { id: 'p0', text: 'P₀(2,3,-1)', pos: [1.2, 1.8, -0.6], color: '#22d3ee' },
        { id: 'q', text: 'Q(1,0,2)', pos: [0.6, 0, 1.2], color: '#34d399' },
        { id: 'n', text: 'n = QP₀ × d (90°)', pos: [1.0, 1.2, 2.4], color: '#fb7185' }
      );
    }
    return out;
  }, [mode, step, testPointMode]);

  labelsDataRef.current = labels;

  const hudItems = useMemo<TelemetryItem[]>(() => {
    if (mode === 'hook') {
      return [
        { label: '||u||', value: '2.50', tone: 'cyan' },
        { label: '||v||', value: '2.28', tone: 'emerald' },
        { label: '||u×v|| (Area)', value: '5.50', tone: 'rose' },
      ];
    }
    if (mode === 'walkthrough') {
      const arr: TelemetryItem[][] = [
        [{ label: 'A, B, C', value: '3 noncollinear pts', tone: 'cyan' }],
        [{ label: 'AB', value: '(1,-2,2)', tone: 'cyan' }, { label: 'AC', value: '(-1,1,-6)', tone: 'emerald' }],
        [{ label: 'n = AB×AC', value: '(10, 4, -1)', tone: 'rose' }, { label: '∠', value: '90°', tone: 'amber' }],
        [{ label: 'Plane', value: '10x + 4y - z = 21', tone: 'cyan' }],
        [{ label: 'n·AP₁', value: '0 ✓', tone: 'emerald' }, { label: 'n·AP₂', value: '-21 ✗', tone: 'rose' }],
      ];
      return arr[Math.min(step, 4)];
    }
    if (step <= 1) {
      return [
        { label: '||AB×AC||', value: '3 (Parallelogram)', tone: 'cyan' },
        { label: 'ΔABC Area', value: '3/2 = 1.50', tone: 'amber' },
      ];
    }
    if (step === 2) {
      return [
        { label: 'Vol', value: '|u·(v×w)| = |det|', tone: 'amber' },
        { label: 'Height', value: '||u|| cos φ', tone: 'rose' },
      ];
    }
    return [
      { label: 'Test #2 Q14', value: 'P₀ + Line → Plane', tone: 'emerald' },
      { label: 'Normal', value: 'QP₀ × d', tone: 'rose' },
    ];
  }, [mode, step]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#090d14');

    const w0 = Math.max(280, mount.clientWidth);
    const h0 = Math.max(360, mount.clientHeight);
    const camera = new THREE.PerspectiveCamera(44, w0 / h0, 0.1, 100);
    camera.position.set(5.6, 4.2, 6.2);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w0, h0);
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.autoRotate = mode === 'hook';
    controls.autoRotateSpeed = 0.85;
    controlsRef.current = controls;

    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const dl = new THREE.DirectionalLight(0xffffff, 1.0);
    dl.position.set(6, 10, 8);
    scene.add(dl);
    scene.add(new THREE.GridHelper(9, 9, 0x334155, 0x1e293b));

    const axisGroup = new THREE.Group();
    const makeAxis = (from: Vec3, to: Vec3, col: number) =>
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([toThree(from), toThree(to)]),
        new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.45 })
      );
    axisGroup.add(makeAxis([-4.5, 0, 0], [4.5, 0, 0], 0x64748b));
    axisGroup.add(makeAxis([0, -4.5, 0], [0, 4.5, 0], 0x64748b));
    axisGroup.add(makeAxis([0, 0, -4.5], [0, 0, 4.5], 0x94a3b8));
    scene.add(axisGroup);

    const dyn = new THREE.Group();
    scene.add(dyn);
    dynRef.current = dyn;

    const ro = new ResizeObserver(() => {
      const w = Math.max(280, mount.clientWidth);
      const h = Math.max(360, mount.clientHeight);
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
      for (const lbl of labelsDataRef.current) {
        const el = labelElsRef.current[lbl.id];
        if (!el) continue;
        tmp.copy(toThree(lbl.pos)).project(camera);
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
      disposeObject3D(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, [mode]);

  useEffect(() => {
    const dyn = dynRef.current;
    if (!dyn) return;
    while (dyn.children.length > 0) {
      const c = dyn.children[0];
      dyn.remove(c);
      disposeObject3D(c);
    }

    if (mode === 'hook') {
      const u: Vec3 = [2.5, 0, 0];
      const v: Vec3 = [0.6, 2.2, 0];
      const cr = scale3(cross3(u, v), 0.7);
      dyn.add(createArrowMesh([0, 0, 0], u, 0x22d3ee, 0.062));
      dyn.add(createArrowMesh([0, 0, 0], v, 0x34d399, 0.062));
      dyn.add(createArrowMesh([0, 0, 0], cr, 0xfb7185, 0.075));
      const ra = createRightAngle3D([0, 0, 0], u, cr, 0.45);
      if (ra) dyn.add(ra);

      const p0 = toThree([0, 0, 0]);
      const pu = toThree(u);
      const pv = toThree(v);
      const puv = toThree(add3(u, v));
      const g = new THREE.BufferGeometry();
      g.setAttribute(
        'position',
        new THREE.BufferAttribute(
          new Float32Array([
            p0.x, p0.y, p0.z, pu.x, pu.y, pu.z, puv.x, puv.y, puv.z,
            p0.x, p0.y, p0.z, puv.x, puv.y, puv.z, pv.x, pv.y, pv.z,
          ]),
          3
        )
      );
      dyn.add(
        new THREE.Mesh(
          g,
          new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.24, side: THREE.DoubleSide })
        )
      );
      dyn.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([p0, pu, puv, pv, p0]),
          new THREE.LineBasicMaterial({ color: 0x34d399 })
        )
      );
      return;
    }

    if (mode === 'walkthrough') {
      const s = 0.55;
      const A = scale3([2, 1, 3], s);
      const B = scale3([3, -1, 5], s);
      const C = scale3([1, 2, -3], s);
      const AB = sub3(B, A);
      const AC = sub3(C, A);
      const nScaled = scale3([10, 4, -1], 0.25);

      dyn.add(createPointSphere(A, 0x22d3ee, 0.16));
      dyn.add(createPointSphere(B, 0x34d399, 0.16));
      dyn.add(createPointSphere(C, 0xfbbf24, 0.16));

      if (step >= 1) {
        dyn.add(createArrowMesh(A, AB, 0x22d3ee, 0.052));
        dyn.add(createArrowMesh(A, AC, 0x34d399, 0.052));
      }

      if (step >= 2) {
        dyn.add(createArrowMesh(A, nScaled, 0xfb7185, 0.07));
        const ra = createRightAngle3D(A, AB, nScaled, 0.42);
        if (ra) dyn.add(ra);
        const pA = toThree(A);
        const pB = toThree(B);
        const pC = toThree(C);
        const pBC = toThree(add3(A, add3(AB, AC)));
        const pg = new THREE.BufferGeometry();
        pg.setAttribute(
          'position',
          new THREE.BufferAttribute(
            new Float32Array([
              pA.x, pA.y, pA.z, pB.x, pB.y, pB.z, pBC.x, pBC.y, pBC.z,
              pA.x, pA.y, pA.z, pBC.x, pBC.y, pBC.z, pC.x, pC.y, pC.z,
            ]),
            3
          )
        );
        dyn.add(
          new THREE.Mesh(
            pg,
            new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
          )
        );
      }

      if (step >= 3) {
        const center = scale3(add3(A, add3(B, C)), 1 / 3);
        const e1 = toThree(AB).normalize();
        const n3 = toThree(nScaled).normalize();
        const e2 = new THREE.Vector3().crossVectors(n3, e1).normalize();
        const cThree = toThree(center);
        const R = 3.4;
        const corners = [
          cThree.clone().addScaledVector(e1, R).addScaledVector(e2, R),
          cThree.clone().addScaledVector(e1, -R).addScaledVector(e2, R),
          cThree.clone().addScaledVector(e1, -R).addScaledVector(e2, -R),
          cThree.clone().addScaledVector(e1, R).addScaledVector(e2, -R),
        ];
        const planeGeo = new THREE.BufferGeometry();
        planeGeo.setAttribute(
          'position',
          new THREE.BufferAttribute(
            new Float32Array([
              corners[0].x, corners[0].y, corners[0].z,
              corners[1].x, corners[1].y, corners[1].z,
              corners[2].x, corners[2].y, corners[2].z,
              corners[0].x, corners[0].y, corners[0].z,
              corners[2].x, corners[2].y, corners[2].z,
              corners[3].x, corners[3].y, corners[3].z,
            ]),
            3
          )
        );
        dyn.add(
          new THREE.Mesh(
            planeGeo,
            new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.2, side: THREE.DoubleSide })
          )
        );
      }

      if (step >= 4) {
        const pPos = testPointMode === 'on' ? scale3([2, 0, -1], s) : ([0, 0, 0] as Vec3);
        const col = testPointMode === 'on' ? 0x34d399 : 0xfb7185;
        dyn.add(createPointSphere(pPos, col, 0.18));
        dyn.add(createArrowMesh(A, sub3(pPos, A), col, 0.048));
      }
      return;
    }

    // walkthrough2 (Stage 4)
    if (step <= 1) {
      const s = 0.85;
      const A = scale3([1, 1, 2], s);
      const B = scale3([2, 1, 3], s);
      const C = scale3([1, 3, 3], s);
      const AB = sub3(B, A);
      const AC = sub3(C, A);
      const cr = scale3(cross3(AB, AC), 0.72);
      dyn.add(createPointSphere(A, 0x22d3ee, 0.14));
      dyn.add(createPointSphere(B, 0x34d399, 0.14));
      dyn.add(createPointSphere(C, 0xfbbf24, 0.14));
      dyn.add(createArrowMesh(A, AB, 0x22d3ee, 0.05));
      dyn.add(createArrowMesh(A, AC, 0x34d399, 0.05));
      dyn.add(createArrowMesh(A, cr, 0xfb7185, 0.064));
      const ra = createRightAngle3D(A, AB, cr, 0.35);
      if (ra) dyn.add(ra);
      const pA = toThree(A);
      const pB = toThree(B);
      const pC = toThree(C);
      const tri = new THREE.BufferGeometry();
      tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([pA.x, pA.y, pA.z, pB.x, pB.y, pB.z, pC.x, pC.y, pC.z]), 3));
      dyn.add(new THREE.Mesh(tri, new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.4, side: THREE.DoubleSide })));
    } else if (step === 2) {
      const v: Vec3 = [2.4, 0.4, 0];
      const w: Vec3 = [0.5, 2.2, 0];
      const u: Vec3 = [0.8, 0.8, 2.2];
      dyn.add(createArrowMesh([0, 0, 0], v, 0x22d3ee, 0.055));
      dyn.add(createArrowMesh([0, 0, 0], w, 0x34d399, 0.055));
      dyn.add(createArrowMesh([0, 0, 0], u, 0xfbbf24, 0.06));
      dyn.add(createArrowMesh([0, 0, 0], scale3(cross3(v, w), 0.48), 0xfb7185, 0.055, 0.88));
      const pts = [
        toThree([0, 0, 0]), toThree(v), toThree(add3(v, w)), toThree(w),
        toThree(u), toThree(add3(u, v)), toThree(add3(u, add3(v, w))), toThree(add3(u, w)),
      ];
      [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]].forEach(([a, b]) => {
        dyn.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([pts[a], pts[b]]), new THREE.LineBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.8 })));
      });
    } else {
      const P0: Vec3 = [1.2, 1.8, -0.6];
      const Q: Vec3 = [0.6, 0, 1.2];
      const d: Vec3 = [1.0, 0.5, -1.0];
      const QP0 = sub3(P0, Q);
      const n = scale3(cross3(QP0, d), 0.7);
      dyn.add(createPointSphere(P0, 0x22d3ee, 0.16));
      dyn.add(createPointSphere(Q, 0x34d399, 0.16));
      dyn.add(createArrowMesh(Q, QP0, 0x22d3ee, 0.052));
      dyn.add(createArrowMesh(Q, d, 0x34d399, 0.052));
      dyn.add(createArrowMesh(Q, n, 0xfb7185, 0.068));
      const ra = createRightAngle3D(Q, d, n, 0.36);
      if (ra) dyn.add(ra);
    }
  }, [mode, step, testPointMode]);

  const snapEdgeOn = () => {
    if (!cameraRef.current || !controlsRef.current) return;
    if (mode === 'walkthrough') {
      const n = toThree([10, 4, -1]).normalize();
      const edge = new THREE.Vector3().crossVectors(n, new THREE.Vector3(0, 1, 0)).normalize();
      const pos = edge.multiplyScalar(7.2).addScaledVector(n, 0.4);
      cameraRef.current.position.copy(pos);
      controlsRef.current.target.set(0.8, 0.6, -0.4);
    } else {
      cameraRef.current.position.set(6.4, 0.45, 2.2);
      controlsRef.current.target.set(0, 0, 0);
    }
    controlsRef.current.update();
  };

  const resetCam = () => {
    if (!cameraRef.current || !controlsRef.current) return;
    cameraRef.current.position.set(5.6, 4.2, 6.2);
    controlsRef.current.target.set(0, 0, 0);
    controlsRef.current.update();
  };

  return (
    <div className="space-y-2.5">
      <div className="relative h-[370px] overflow-hidden rounded-xl border border-slate-800 bg-[#090d14]">
        <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
        {labels.map((lbl) => (
          <div
            key={lbl.id}
            ref={(el) => {
              labelElsRef.current[lbl.id] = el;
            }}
            style={{ color: lbl.color }}
            className="pointer-events-none absolute left-0 top-0 rounded bg-slate-950/85 px-1.5 py-0.5 font-mono text-[11px] font-semibold ring-1 ring-slate-800"
          >
            {lbl.text}
          </div>
        ))}
        <CanvasHUD
          title={mode === 'hook' ? '3D Right-Hand Rule' : mode === 'walkthrough' ? '3-Point Plane' : 'Area, Vol & Plane'}
          items={hudItems}
        />
        <div className="absolute right-3 top-3 flex gap-1.5">
          <button
            type="button"
            onClick={snapEdgeOn}
            className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-slate-950/85 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 backdrop-blur hover:border-emerald-400"
          >
            <Compass className="h-3 w-3" /> Edge-On 90°
          </button>
          <button
            type="button"
            onClick={resetCam}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-950/85 px-2 py-1 text-[11px] text-slate-300 backdrop-blur hover:border-slate-500"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>
        <div className="pointer-events-none absolute bottom-2.5 left-2.5 rounded-lg border border-slate-800/90 bg-slate-950/85 px-2.5 py-1 text-[11px] text-slate-300">
          Drag to orbit 3D · Scroll to zoom · Vertical = +Z
        </div>
      </div>

      {mode === 'walkthrough' && step >= 4 && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-2 text-xs">
          <span className="font-semibold text-slate-300">Test Point P:</span>
          <button
            type="button"
            onClick={() => setTestPointMode('on')}
            className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold ${
              testPointMode === 'on'
                ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                : 'border-slate-700 bg-slate-950 text-slate-400'
            }`}
          >
            P₁(2, 0, -1): 0 = 0 ✓ ON plane
          </button>
          <button
            type="button"
            onClick={() => setTestPointMode('off')}
            className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold ${
              testPointMode === 'off'
                ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                : 'border-slate-700 bg-slate-950 text-slate-400'
            }`}
          >
            P₂(0, 0, 0): -21 ≠ 0 ✗ OFF plane
          </button>
        </div>
      )}
    </div>
  );
};

export const CrossProduct3DVisualizer: React.FC<VisualizerGuidedProps> = ({
  mode: guidedMode = 'sandbox',
  walkthroughStep = 0,
}) => {
  const [mode, setMode] = useState<Mode3D>('parallelogram');
  const [lenU, setLenU] = useState(2.6);
  const [lenV, setLenV] = useState(2.3);
  const [angleDeg, setAngleDeg] = useState(65);
  const [flipOrder, setFlipOrder] = useState(false);
  const [showTriangle, setShowTriangle] = useState(false);

  const [leverR, setLeverR] = useState(2.8);
  const [forceF, setForceF] = useState(2.2);
  const [torqueAngleDeg, setTorqueAngleDeg] = useState(90);

  const [wHeight, setWHeight] = useState(2.4);
  const [wShearX, setWShearX] = useState(0.8);

  const [planeExample, setPlaneExample] = useState<'examPlane' | 'examTriangle'>('examPlane');

  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const dynamicGroupRef = useRef<THREE.Group | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const labelElsRef = useRef<Record<string, HTMLDivElement | null>>({});
  const labelsDataRef = useRef<FloatingLabel[]>([]);
  const torqueMetaRef = useRef<{ ring: THREE.Mesh | null; speed: number }>({ ring: null, speed: 0 });

  const computed = useMemo(() => {
    if (mode === 'parallelogram') {
      const rad = (angleDeg * Math.PI) / 180;
      const u: Vec3 = [lenU, 0, 0];
      const v: Vec3 = [lenV * Math.cos(rad), lenV * Math.sin(rad), 0];
      const rawCross = flipOrder ? cross3(v, u) : cross3(u, v);
      const areaPara = norm3(rawCross);
      const areaTri = areaPara / 2;
      const labels: FloatingLabel[] = [
        ...AXIS_LABELS,
        { id: 'u', text: 'u', pos: scale3(u, 1.08), color: '#22d3ee' },
        { id: 'v', text: 'v', pos: scale3(v, 1.08), color: '#34d399' },
        {
          id: 'cross',
          text: flipOrder ? 'v × u' : 'u × v',
          pos: add3(rawCross, [0, 0, rawCross[2] >= 0 ? 0.38 : -0.38]),
          color: '#fb7185',
        },
      ];
      return { u, v, cross: rawCross, areaPara, areaTri, labels };
    }

    if (mode === 'torque') {
      const rad = (torqueAngleDeg * Math.PI) / 180;
      const r: Vec3 = [leverR, 0, 0];
      const F: Vec3 = [forceF * Math.cos(rad), forceF * Math.sin(rad), 0];
      const tau = cross3(r, F);
      const tauMag = norm3(tau);
      const labels: FloatingLabel[] = [
        ...AXIS_LABELS,
        { id: 'r', text: 'r (lever arm)', pos: [leverR * 0.55, -0.35, 0.25], color: '#22d3ee' },
        { id: 'F', text: 'F (force)', pos: add3(r, scale3(F, 1.08)), color: '#34d399' },
        {
          id: 'tau',
          text: `τ = r × F (${formatNum(tau[2], 2)} k̂)`,
          pos: [0, 0, tau[2] >= 0 ? tau[2] + 0.45 : tau[2] - 0.45],
          color: '#fb7185',
        },
      ];
      return { r, F, tau, tauMag, labels };
    }

    if (mode === 'triple') {
      const v: Vec3 = [2.6, 0.4, 0];
      const w: Vec3 = [0.6, 2.4, 0];
      const u: Vec3 = [wShearX, 0.9, wHeight];
      const baseCross = cross3(v, w);
      const tripleVal = dot3(u, baseCross);
      const volume = Math.abs(tripleVal);
      const labels: FloatingLabel[] = [
        ...AXIS_LABELS,
        { id: 'u', text: 'u', pos: scale3(u, 1.08), color: '#fbbf24' },
        { id: 'v', text: 'v', pos: scale3(v, 1.08), color: '#22d3ee' },
        { id: 'w', text: 'w', pos: scale3(w, 1.08), color: '#34d399' },
        { id: 'vxw', text: 'v × w', pos: scale3(baseCross, 0.55), color: '#fb7185' },
      ];
      return { u, v, w, baseCross, tripleVal, volume, labels };
    }

    if (planeExample === 'examPlane') {
      const A: Vec3 = [2, 1, 3];
      const B: Vec3 = [3, -1, 5];
      const C: Vec3 = [1, 2, -3];
      const AB = sub3(B, A);
      const AC = sub3(C, A);
      const n = cross3(AB, AC);
      const labels: FloatingLabel[] = [
        ...AXIS_LABELS,
        { id: 'A', text: 'A(2,1,3)', pos: scale3(A, 0.55), color: '#22d3ee' },
        { id: 'B', text: 'B(3,-1,5)', pos: scale3(B, 0.55), color: '#34d399' },
        { id: 'C', text: 'C(1,2,-3)', pos: scale3(C, 0.55), color: '#fbbf24' },
        {
          id: 'n',
          text: 'n = AB × AC = (10,4,-1)',
          pos: add3(scale3(A, 0.55), scale3(n, 0.28)),
          color: '#fb7185',
        },
      ];
      return { A, B, C, AB, AC, n, labels };
    } else {
      const A: Vec3 = [1, 1, 2];
      const B: Vec3 = [2, 1, 3];
      const C: Vec3 = [1, 3, 3];
      const AB = sub3(B, A);
      const AC = sub3(C, A);
      const n = cross3(AB, AC);
      const labels: FloatingLabel[] = [
        ...AXIS_LABELS,
        { id: 'A', text: 'A(1,1,2)', pos: scale3(A, 0.85), color: '#22d3ee' },
        { id: 'B', text: 'B(2,1,3)', pos: scale3(B, 0.85), color: '#34d399' },
        { id: 'C', text: 'C(1,3,3)', pos: scale3(C, 0.85), color: '#fbbf24' },
        {
          id: 'n',
          text: 'AB × AC = (-2,-1,2)',
          pos: add3(scale3(A, 0.85), scale3(n, 0.8)),
          color: '#fb7185',
        },
      ];
      return { A, B, C, AB, AC, n, labels };
    }
  }, [mode, lenU, lenV, angleDeg, flipOrder, leverR, forceF, torqueAngleDeg, wHeight, wShearX, planeExample]);

  labelsDataRef.current = computed.labels;

  useEffect(() => {
    if (guidedMode !== 'sandbox') return;
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#090d14');
    sceneRef.current = scene;

    const width = Math.max(300, mount.clientWidth);
    const height = Math.max(380, mount.clientHeight);
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 100);
    camera.position.set(5.4, 4.4, 6.2);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 3;
    controls.maxDistance = 18;
    controlsRef.current = controls;

    scene.add(new THREE.AmbientLight(0xffffff, 0.82));
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.1);
    dirLight.position.set(6, 10, 8);
    scene.add(dirLight);
    const fillLight = new THREE.DirectionalLight(0x34d399, 0.32);
    fillLight.position.set(-6, -4, -6);
    scene.add(fillLight);

    scene.add(new THREE.GridHelper(10, 10, 0x334155, 0x1e293b));

    const axisGroup = new THREE.Group();
    const makeAxisLine = (from: Vec3, to: Vec3, color: number) => {
      const geo = new THREE.BufferGeometry().setFromPoints([toThree(from), toThree(to)]);
      return new THREE.Line(geo, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.45 }));
    };
    axisGroup.add(makeAxisLine([-4.5, 0, 0], [4.5, 0, 0], 0x64748b));
    axisGroup.add(makeAxisLine([0, -4.5, 0], [0, 4.5, 0], 0x64748b));
    axisGroup.add(makeAxisLine([0, 0, -4.5], [0, 0, 4.5], 0x94a3b8));
    scene.add(axisGroup);

    const dynGroup = new THREE.Group();
    scene.add(dynGroup);
    dynamicGroupRef.current = dynGroup;

    const ro = new ResizeObserver(() => {
      const w = Math.max(280, mount.clientWidth);
      const h = Math.max(360, mount.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    ro.observe(mount);

    let rafId = 0;
    const tempV = new THREE.Vector3();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      controls.update();

      if (torqueMetaRef.current.ring) {
        torqueMetaRef.current.ring.rotation.y += torqueMetaRef.current.speed * 0.025;
      }

      renderer.render(scene, camera);

      const w = mount.clientWidth;
      const h = mount.clientHeight;
      for (const lbl of labelsDataRef.current) {
        const el = labelElsRef.current[lbl.id];
        if (!el) continue;
        tempV.copy(toThree(lbl.pos)).project(camera);
        if (tempV.z > 1) {
          el.style.opacity = '0';
          continue;
        }
        const sx = (tempV.x * 0.5 + 0.5) * w;
        const sy = (-tempV.y * 0.5 + 0.5) * h;
        el.style.opacity = '1';
        el.style.transform = `translate(-50%, -50%) translate(${sx.toFixed(1)}px, ${sy.toFixed(1)}px)`;
      }
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      disposeObject3D(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [guidedMode]);

  useEffect(() => {
    if (guidedMode !== 'sandbox') return;
    const dyn = dynamicGroupRef.current;
    if (!dyn) return;
    while (dyn.children.length > 0) {
      const child = dyn.children[0];
      dyn.remove(child);
      disposeObject3D(child);
    }
    torqueMetaRef.current = { ring: null, speed: 0 };

    if (mode === 'parallelogram') {
      const u = computed.u as Vec3;
      const v = computed.v as Vec3;
      const cross = computed.cross as Vec3;

      dyn.add(createArrowMesh([0, 0, 0], u, 0x22d3ee, 0.062));
      dyn.add(createArrowMesh([0, 0, 0], v, 0x34d399, 0.062));
      dyn.add(createArrowMesh([0, 0, 0], cross, 0xfb7185, 0.07));
      const ra = createRightAngle3D([0, 0, 0], u, cross, 0.42);
      if (ra) dyn.add(ra);

      const p0 = toThree([0, 0, 0]);
      const pu = toThree(u);
      const pv = toThree(v);
      const puv = toThree(add3(u, v));
      const verts = showTriangle
        ? new Float32Array([p0.x, p0.y, p0.z, pu.x, pu.y, pu.z, pv.x, pv.y, pv.z])
        : new Float32Array([
            p0.x, p0.y, p0.z, pu.x, pu.y, pu.z, puv.x, puv.y, puv.z,
            p0.x, p0.y, p0.z, puv.x, puv.y, puv.z, pv.x, pv.y, pv.z,
          ]);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
      geo.computeVertexNormals();
      dyn.add(
        new THREE.Mesh(
          geo,
          new THREE.MeshBasicMaterial({
            color: showTriangle ? 0xfbbf24 : 0x34d399,
            transparent: true,
            opacity: 0.28,
            side: THREE.DoubleSide,
          })
        )
      );

      const outlinePts = showTriangle ? [p0, pu, pv, p0] : [p0, pu, puv, pv, p0];
      dyn.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(outlinePts),
          new THREE.LineBasicMaterial({ color: showTriangle ? 0xfbbf24 : 0x34d399 })
        )
      );

      if (norm3(cross) > 0.25) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.55, 0.025, 10, 32, Math.PI * 1.45),
          new THREE.MeshBasicMaterial({ color: 0xfb7185, transparent: true, opacity: 0.85 })
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.y = cross[2] >= 0 ? 0.45 : -0.45;
        dyn.add(ring);
      }
    } else if (mode === 'torque') {
      const r = computed.r as Vec3;
      const F = computed.F as Vec3;
      const tau = computed.tau as Vec3;

      const bolt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.36, 0.36, 0.35, 6),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7, roughness: 0.25 })
      );
      dyn.add(bolt);

      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(leverR, 0.16, 0.08),
        new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.3 })
      );
      bar.position.set(leverR / 2, 0, 0);
      dyn.add(bar);

      const spinRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.62, 0.035, 12, 6),
        new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.8 })
      );
      spinRing.rotation.x = Math.PI / 2;
      spinRing.position.y = 0.25;
      dyn.add(spinRing);
      torqueMetaRef.current = { ring: spinRing, speed: tau[2] * 0.25 };

      dyn.add(createArrowMesh([0, 0, 0], r, 0x22d3ee, 0.05));
      dyn.add(createArrowMesh(r, F, 0x34d399, 0.06));
      dyn.add(createArrowMesh([0, 0, 0], tau, 0xfb7185, 0.075));
      const ra = createRightAngle3D([0, 0, 0], r, tau, 0.42);
      if (ra) dyn.add(ra);
    } else if (mode === 'triple') {
      const u = computed.u as Vec3;
      const v = computed.v as Vec3;
      const w = computed.w as Vec3;
      const baseCross = computed.baseCross as Vec3;

      dyn.add(createArrowMesh([0, 0, 0], v, 0x22d3ee, 0.055));
      dyn.add(createArrowMesh([0, 0, 0], w, 0x34d399, 0.055));
      dyn.add(createArrowMesh([0, 0, 0], u, 0xfbbf24, 0.06));
      dyn.add(createArrowMesh([0, 0, 0], scale3(baseCross, 0.45), 0xfb7185, 0.05, 0.85));

      const c000 = toThree([0, 0, 0]);
      const c100 = toThree(v);
      const c010 = toThree(w);
      const c110 = toThree(add3(v, w));
      const c001 = toThree(u);
      const c101 = toThree(add3(u, v));
      const c011 = toThree(add3(u, w));
      const c111 = toThree(add3(u, add3(v, w)));

      const edgePairs = [
        [c000, c100], [c100, c110], [c110, c010], [c010, c000],
        [c001, c101], [c101, c111], [c111, c011], [c011, c001],
        [c000, c001], [c100, c101], [c110, c111], [c010, c011],
      ];
      edgePairs.forEach(([a, b]) => {
        dyn.add(
          new THREE.Line(
            new THREE.BufferGeometry().setFromPoints([a, b]),
            new THREE.LineBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.75 })
          )
        );
      });

      const quad = (p1: THREE.Vector3, p2: THREE.Vector3, p3: THREE.Vector3, p4: THREE.Vector3, col: number) => {
        const g = new THREE.BufferGeometry();
        g.setAttribute(
          'position',
          new THREE.BufferAttribute(
            new Float32Array([
              p1.x, p1.y, p1.z, p2.x, p2.y, p2.z, p3.x, p3.y, p3.z,
              p1.x, p1.y, p1.z, p3.x, p3.y, p3.z, p4.x, p4.y, p4.z,
            ]),
            3
          )
        );
        return new THREE.Mesh(
          g,
          new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.14, side: THREE.DoubleSide })
        );
      };
      dyn.add(quad(c000, c100, c110, c010, 0x22d3ee));
      dyn.add(quad(c001, c101, c111, c011, 0xfbbf24));
      dyn.add(quad(c000, c100, c101, c001, 0x34d399));
      dyn.add(quad(c010, c110, c111, c011, 0x34d399));
    } else {
      const s = planeExample === 'examPlane' ? 0.55 : 0.85;
      const A = scale3(computed.A as Vec3, s);
      const B = scale3(computed.B as Vec3, s);
      const C = scale3(computed.C as Vec3, s);
      const AB = sub3(B, A);
      const AC = sub3(C, A);
      const nScaled = scale3(computed.n as Vec3, planeExample === 'examPlane' ? 0.26 : 0.72);

      dyn.add(createPointSphere(A, 0x22d3ee));
      dyn.add(createPointSphere(B, 0x34d399));
      dyn.add(createPointSphere(C, 0xfbbf24));

      dyn.add(createArrowMesh(A, AB, 0x34d399, 0.048));
      dyn.add(createArrowMesh(A, AC, 0xfbbf24, 0.048));
      dyn.add(createArrowMesh(A, nScaled, 0xfb7185, 0.065));
      const ra = createRightAngle3D(A, AB, nScaled, 0.36);
      if (ra) dyn.add(ra);

      if (planeExample === 'examPlane') {
        const center = scale3(add3(A, add3(B, C)), 1 / 3);
        const e1 = toThree(AB).normalize();
        const norm3Vec = toThree(nScaled).normalize();
        const e2 = new THREE.Vector3().crossVectors(norm3Vec, e1).normalize();
        const cThree = toThree(center);
        const R = 3.2;
        const corners = [
          cThree.clone().addScaledVector(e1, R).addScaledVector(e2, R),
          cThree.clone().addScaledVector(e1, -R).addScaledVector(e2, R),
          cThree.clone().addScaledVector(e1, -R).addScaledVector(e2, -R),
          cThree.clone().addScaledVector(e1, R).addScaledVector(e2, -R),
        ];
        const planeGeo = new THREE.BufferGeometry();
        planeGeo.setAttribute(
          'position',
          new THREE.BufferAttribute(
            new Float32Array([
              corners[0].x, corners[0].y, corners[0].z,
              corners[1].x, corners[1].y, corners[1].z,
              corners[2].x, corners[2].y, corners[2].z,
              corners[0].x, corners[0].y, corners[0].z,
              corners[2].x, corners[2].y, corners[2].z,
              corners[3].x, corners[3].y, corners[3].z,
            ]),
            3
          )
        );
        dyn.add(
          new THREE.Mesh(
            planeGeo,
            new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.2, side: THREE.DoubleSide })
          )
        );
      } else {
        const pA = toThree(A);
        const pB = toThree(B);
        const pC = toThree(C);
        const triGeo = new THREE.BufferGeometry();
        triGeo.setAttribute(
          'position',
          new THREE.BufferAttribute(new Float32Array([pA.x, pA.y, pA.z, pB.x, pB.y, pB.z, pC.x, pC.y, pC.z]), 3)
        );
        dyn.add(
          new THREE.Mesh(
            triGeo,
            new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.38, side: THREE.DoubleSide })
          )
        );
      }
    }
  }, [guidedMode, mode, computed, showTriangle, leverR, planeExample]);

  if (guidedMode === 'hook' || guidedMode === 'walkthrough' || guidedMode === 'walkthrough2') {
    return <GuidedCross3DCanvas mode={guidedMode} step={walkthroughStep} />;
  }

  const resetCamera = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(5.4, 4.4, 6.2);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  };

  const snapEdgeOnView = () => {
    if (!cameraRef.current || !controlsRef.current) return;
    if (mode === 'plane') {
      const nVec = toThree(computed.n as Vec3).normalize();
      const edge = new THREE.Vector3().crossVectors(nVec, new THREE.Vector3(0, 1, 0)).normalize();
      if (edge.lengthSq() < 0.01) edge.set(1, 0, 0);
      cameraRef.current.position.copy(edge.multiplyScalar(7.0).addScaledVector(nVec, 0.35));
      controlsRef.current.target.set(0.7, 0.5, -0.3);
    } else {
      cameraRef.current.position.set(6.5, 0.38, 2.2);
      controlsRef.current.target.set(0, 0, 0);
    }
    controlsRef.current.update();
  };

  const sandboxHudItems: TelemetryItem[] = useMemo(() => {
    if (mode === 'parallelogram') {
      return [
        { label: '||u||', value: formatNum(lenU, 1), tone: 'cyan' },
        { label: '||v||', value: formatNum(lenV, 1), tone: 'emerald' },
        { label: '||u×v||', value: formatNum(computed.areaPara ?? 0, 2), tone: 'rose' },
        { label: 'Area', value: formatNum(showTriangle ? (computed.areaTri ?? 0) : (computed.areaPara ?? 0), 2), tone: 'amber' },
      ];
    }
    if (mode === 'torque') {
      return [
        { label: '||r||', value: `${formatNum(leverR, 1)} m`, tone: 'cyan' },
        { label: '||F||', value: `${formatNum(forceF, 1)} N`, tone: 'emerald' },
        { label: '|τ|', value: `${formatNum(computed.tauMag ?? 0, 2)} N·m`, tone: 'rose' },
      ];
    }
    if (mode === 'triple') {
      return [
        { label: 'Volume', value: formatNum(computed.volume ?? 0, 2), tone: 'amber' },
        { label: 'Coplanar', value: (computed.volume ?? 0) < 0.05 ? 'YES (Vol=0)' : 'NO', tone: 'rose' },
      ];
    }
    return planeExample === 'examPlane'
      ? [{ label: 'n = AB×AC', value: '(10, 4, -1)', tone: 'rose' }, { label: 'Plane', value: '10x+4y-z=21', tone: 'emerald' }]
      : [{ label: '||AB×AC||', value: '3', tone: 'rose' }, { label: 'Δ Area', value: '3/2 = 1.50', tone: 'amber' }];
  }, [mode, lenU, lenV, leverR, forceF, computed, showTriangle, planeExample]);

  return (
    <div className="rounded-2xl border border-slate-800/80 bg-board-850/90 p-5 shadow-xl">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
            Flagship 3D Three.js Cross Product Lab
          </span>
          <h3 className="text-base font-semibold text-white">
            What <MathTex tex={String.raw`\mathbf{u} \times \mathbf{v}`} /> ACTUALLY means in 3D space (orbit &amp; zoom freely!)
          </h3>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={snapEdgeOnView}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/45 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/25"
          >
            <Compass className="h-3.5 w-3.5" /> Snap to Edge-On View
          </button>
          <button
            type="button"
            onClick={resetCamera}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-300 hover:border-slate-500"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Camera
          </button>
        </div>
      </div>

      <div className="mb-4 flex flex-wrap gap-1.5 text-xs">
        {[
          { id: 'parallelogram' as Mode3D, label: '1. Area & Right-Hand Rule' },
          { id: 'torque' as Mode3D, label: '2. Torque (Wrench Physics)' },
          { id: 'triple' as Mode3D, label: '3. Scalar Triple Product (Volume)' },
          { id: 'plane' as Mode3D, label: '4. Plane / Triangle from 3 Points' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setMode(t.id)}
            className={`rounded-lg border px-3 py-1.5 font-medium transition ${
              mode === t.id
                ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                : 'border-slate-800 bg-slate-900/75 text-slate-300 hover:border-slate-600'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <div className="relative h-[410px] overflow-hidden rounded-xl border border-slate-800 bg-[#090d14] lg:col-span-7">
          <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
          {computed.labels.map((lbl) => (
            <div
              key={lbl.id}
              ref={(el) => {
                labelElsRef.current[lbl.id] = el;
              }}
              style={{ color: lbl.color }}
              className="pointer-events-none absolute left-0 top-0 rounded bg-slate-950/85 px-1.5 py-0.5 font-mono text-[11px] font-semibold ring-1 ring-slate-800"
            >
              {lbl.text}
            </div>
          ))}
          <CanvasHUD title="3D Telemetry" items={sandboxHudItems} />
          <div className="pointer-events-none absolute bottom-2.5 left-2.5 rounded-lg border border-slate-800/90 bg-slate-950/85 px-2.5 py-1 text-[11px] text-slate-300">
            Drag to orbit 3D · Scroll to zoom · Vertical axis = +Z
          </div>
        </div>

        <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800/80 bg-slate-900/55 p-4 text-xs lg:col-span-5">
          {mode === 'parallelogram' && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setFlipOrder((f) => !f)}
                  className={`rounded-lg border px-2.5 py-1.5 font-semibold transition ${
                    flipOrder
                      ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                      : 'border-slate-700 bg-slate-900 text-slate-200 hover:border-rose-400/50'
                  }`}
                >
                  Order: {flipOrder ? 'v × u = -(u × v) (Flipped!)' : 'u × v (Click to Flip)'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowTriangle((s) => !s)}
                  className={`rounded-lg border px-2.5 py-1.5 font-semibold transition ${
                    showTriangle
                      ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                      : 'border-slate-700 bg-slate-900 text-slate-300'
                  }`}
                >
                  {showTriangle ? 'Showing Triangle (½ Area)' : 'Showing Parallelogram'}
                </button>
              </div>

              <label className="block space-y-1">
                <div className="flex justify-between text-slate-400">
                  <span>Angle θ between u and v</span>
                  <span className="font-mono font-bold text-amber-300">{angleDeg}°</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={180}
                  step={1}
                  value={angleDeg}
                  onChange={(e) => setAngleDeg(parseInt(e.target.value, 10))}
                  className="w-full"
                />
              </label>

              <div className="grid grid-cols-2 gap-2.5">
                <label className="space-y-1">
                  <div className="flex justify-between text-slate-400">
                    <span>||u||</span>
                    <span className="font-mono text-cyan-300">{formatNum(lenU, 1)}</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={3.5}
                    step={0.1}
                    value={lenU}
                    onChange={(e) => setLenU(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </label>
                <label className="space-y-1">
                  <div className="flex justify-between text-slate-400">
                    <span>||v||</span>
                    <span className="font-mono text-emerald-300">{formatNum(lenV, 1)}</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={3.5}
                    step={0.1}
                    value={lenV}
                    onChange={(e) => setLenV(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </label>
              </div>

              <div className="rounded-xl border border-slate-800/80 bg-slate-900/80 p-3">
                <MathTex
                  block
                  tex={String.raw`\|\mathbf{u}\times\mathbf{v}\| = \|\mathbf{u}\|\|\mathbf{v}\|\sin(${angleDeg}^\circ) = ${formatNum(computed.areaPara ?? 0, 2)}`}
                />
                <div className="text-center text-[11px] text-amber-300">
                  Parallelogram Area = {formatNum(computed.areaPara ?? 0, 2)} · Triangle Area ={' '}
                  {formatNum(computed.areaTri ?? 0, 2)}
                </div>
              </div>
              <p className="text-[11px] text-slate-300">
                Curl fingers of your <strong>right hand</strong> from the first vector toward the second: your thumb points along the rose normal! Click <strong>Snap to Edge-On View</strong> to inspect the exact 90° angle.
              </p>
            </div>
          )}

          {mode === 'torque' && (
            <div className="space-y-3">
              <div className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 p-2.5 text-cyan-200">
                <strong>Physical Intuition:</strong> Pushing straight out along the handle (<MathTex tex={String.raw`\theta=0^\circ`} />) gives ZERO twist. Pushing perpendicular (<MathTex tex={String.raw`\theta=90^\circ`} />) maximizes torque!
              </div>
              <label className="block space-y-1">
                <div className="flex justify-between text-slate-400">
                  <span>Force angle θ (relative to wrench)</span>
                  <span className="font-mono font-bold text-amber-300">{torqueAngleDeg}°</span>
                </div>
                <input
                  type="range"
                  min={-180}
                  max={180}
                  step={5}
                  value={torqueAngleDeg}
                  onChange={(e) => setTorqueAngleDeg(parseInt(e.target.value, 10))}
                  className="w-full"
                />
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <label className="space-y-1">
                  <div className="flex justify-between text-slate-400">
                    <span>Lever ||r||</span>
                    <span className="font-mono text-cyan-300">{formatNum(leverR, 1)} m</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={3.5}
                    step={0.1}
                    value={leverR}
                    onChange={(e) => setLeverR(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </label>
                <label className="space-y-1">
                  <div className="flex justify-between text-slate-400">
                    <span>Force ||F||</span>
                    <span className="font-mono text-emerald-300">{formatNum(forceF, 1)} N</span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={3.0}
                    step={0.1}
                    value={forceF}
                    onChange={(e) => setForceF(parseFloat(e.target.value))}
                    className="w-full"
                  />
                </label>
              </div>
              <div className="rounded-xl border border-slate-800/80 bg-slate-900/80 p-3">
                <MathTex
                  block
                  tex={String.raw`\boldsymbol{\tau} = \mathbf{r} \times \mathbf{F} \implies \|\boldsymbol{\tau}\| = ${formatNum(computed.tauMag ?? 0, 2)}\text{ N}\cdot\text{m}`}
                />
                <p className="text-center text-[11px] text-rose-300">
                  {Math.abs((computed.tau as Vec3)[2]) < 0.05
                    ? 'No torque! Bolt stays frozen.'
                    : (computed.tau as Vec3)[2] > 0
                    ? 'Right-hand thumb UP (+z): bolt loosens (CCW)!'
                    : 'Right-hand thumb DOWN (-z): bolt tightens (CW)!'}
                </p>
              </div>
            </div>
          )}

          {mode === 'triple' && (
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setWHeight(0)}
                className="w-full rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 font-semibold text-rose-300 hover:bg-rose-500/20"
              >
                Flatten u into Base Plane (Make Coplanar → Volume = 0!)
              </button>
              <label className="block space-y-1">
                <div className="flex justify-between text-slate-400">
                  <span>Height of u (z-component)</span>
                  <span className="font-mono text-amber-300">{formatNum(wHeight, 2)}</span>
                </div>
                <input
                  type="range"
                  min={-3}
                  max={3}
                  step={0.1}
                  value={wHeight}
                  onChange={(e) => setWHeight(parseFloat(e.target.value))}
                  className="w-full"
                />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between text-slate-400">
                  <span>Horizontal Shear of u (x-component)</span>
                  <span className="font-mono text-cyan-300">{formatNum(wShearX, 2)}</span>
                </div>
                <input
                  type="range"
                  min={-2.5}
                  max={2.5}
                  step={0.1}
                  value={wShearX}
                  onChange={(e) => setWShearX(parseFloat(e.target.value))}
                  className="w-full"
                />
              </label>
              <div className="rounded-xl border border-slate-800/80 bg-slate-900/80 p-3">
                <MathTex
                  block
                  tex={String.raw`\text{Vol} = |\mathbf{u}\cdot(\mathbf{v}\times\mathbf{w})| = \left|\det\begin{bmatrix}\mathbf{u}&\mathbf{v}&\mathbf{w}\end{bmatrix}\right| = ${formatNum(computed.volume ?? 0, 2)}`}
                />
                <p className="text-center text-[11px] text-slate-300">
                  Notice horizontal shear does NOT change volume — only altitude perpendicular to base{' '}
                  <MathTex tex={String.raw`\mathbf{v}\times\mathbf{w}`} /> matters!
                </p>
              </div>
            </div>
          )}

          {mode === 'plane' && (
            <div className="space-y-3">
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setPlaneExample('examPlane')}
                  className={`flex-1 rounded-lg border px-2 py-1.5 font-medium ${
                    planeExample === 'examPlane'
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                      : 'border-slate-700 bg-slate-900 text-slate-300'
                  }`}
                >
                  Exam Q6: Plane
                </button>
                <button
                  type="button"
                  onClick={() => setPlaneExample('examTriangle')}
                  className={`flex-1 rounded-lg border px-2 py-1.5 font-medium ${
                    planeExample === 'examTriangle'
                      ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                      : 'border-slate-700 bg-slate-900 text-slate-300'
                  }`}
                >
                  Test #2 Q9: Triangle Area
                </button>
              </div>

              {planeExample === 'examPlane' ? (
                <div className="space-y-2 rounded-xl border border-slate-800/80 bg-slate-900/80 p-3 text-[11px]">
                  <div className="font-semibold text-cyan-300">Points: A(2,1,3), B(3,-1,5), C(1,2,-3)</div>
                  <MathTex block tex={String.raw`\overrightarrow{AB} = (1,-2,2), \quad \overrightarrow{AC} = (-1,1,-6)`} />
                  <MathTex block tex={String.raw`\mathbf{n} = \overrightarrow{AB}\times\overrightarrow{AC} = (10, 4, -1)`} />
                  <MathTex block tex={String.raw`10(x-2) + 4(y-1) - 1(z-3) = 0 \implies 10x + 4y - z - 21 = 0`} />
                </div>
              ) : (
                <div className="space-y-2 rounded-xl border border-slate-800/80 bg-slate-900/80 p-3 text-[11px]">
                  <div className="font-semibold text-amber-300">Vertices: A(1,1,2), B(2,1,3), C(1,3,3)</div>
                  <MathTex block tex={String.raw`\overrightarrow{AB} = (1,0,1), \quad \overrightarrow{AC} = (0,2,1)`} />
                  <MathTex block tex={String.raw`\overrightarrow{AB}\times\overrightarrow{AC} = (-2,-1,2), \quad \|\overrightarrow{AB}\times\overrightarrow{AC}\| = \sqrt{4+1+4} = 3`} />
                  <MathTex block tex={String.raw`\text{Area}(\triangle ABC) = \frac{1}{2}\|\overrightarrow{AB}\times\overrightarrow{AC}\| = \frac{3}{2}`} />
                </div>
              )}
            </div>
          )}

          <div className="border-t border-slate-800 pt-2 text-[11px] text-slate-400">
            <span className="text-cyan-300">Cyan</span> / <span className="text-emerald-300">Emerald</span> = base vectors ·{' '}
            <span className="text-rose-300">Rose</span> = cross product normal
          </div>
        </div>
      </div>
    </div>
  );
};
