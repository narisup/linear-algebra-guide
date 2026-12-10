import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Compass, RotateCcw } from 'lucide-react';
import { MathTex } from '../components/MathTex';
import { DockedTelemetryBar, TelemetryItem } from '../components/CanvasHUD';
import { useCanvasPalette } from '../theme/canvasPalette';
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
  isDark: boolean,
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
    emissiveIntensity: isDark ? 0.24 : 0.08,
    roughness: 0.35,
    metalness: 0.1,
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

function createPointSphere(pos: Vec3, colorHex: number, isDark: boolean, size = 0.14): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(size, 18, 18),
    new THREE.MeshStandardMaterial({
      color: colorHex,
      emissive: colorHex,
      emissiveIntensity: isDark ? 0.35 : 0.1,
      roughness: 0.25,
    })
  );
  mesh.position.copy(toThree(pos));
  return mesh;
}

function createRightAngle3D(
  origin: Vec3,
  vecA: Vec3,
  vecB: Vec3,
  colorHex: number,
  size = 0.42
): THREE.Line | null {
  const nA = norm3(vecA);
  const nB = norm3(vecB);
  if (nA < 1e-4 || nB < 1e-4) return null;
  const uA = scale3(vecA, size / nA);
  const uB = scale3(vecB, size / nB);
  const p1 = toThree(add3(origin, uA));
  const p2 = toThree(add3(origin, add3(uA, uB)));
  const p3 = toThree(add3(origin, uB));
  const geo = new THREE.BufferGeometry().setFromPoints([p1, p2, p3]);
  return new THREE.Line(geo, new THREE.LineBasicMaterial({ color: colorHex }));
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

const GuidedCross3DCanvas: React.FC<{
  mode: 'hook' | 'discovery' | 'walkthrough' | 'walkthrough2';
  step: number;
}> = ({ mode, step }) => {
  const palette = useCanvasPalette();
  const [testPointMode, setTestPointMode] = useState<'on' | 'off'>('on');
  const [discAngleDeg, setDiscAngleDeg] = useState<number>(90);
  const [discFlip, setDiscFlip] = useState<boolean>(false);

  const mountRef = useRef<HTMLDivElement>(null);
  const dynRef = useRef<THREE.Group | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const labelElsRef = useRef<Record<string, HTMLDivElement | null>>({});
  const labelsDataRef = useRef<FloatingLabel[]>([]);

  const discRad = (discAngleDeg * Math.PI) / 180;
  const discU: Vec3 = [2.5, 0, 0];
  const discV: Vec3 = [2.3 * Math.cos(discRad), 2.3 * Math.sin(discRad), 0];
  const discCrRaw = discFlip ? cross3(discV, discU) : cross3(discU, discV);
  const discArea = norm3(discCrRaw);

  const axisLabels = useMemo<FloatingLabel[]>(
    () => [
      { id: 'ax-x', text: '+X', pos: [4.75, 0, 0], color: palette.textMuted },
      { id: 'ax-y', text: '+Y', pos: [0, 4.75, 0], color: palette.textMuted },
      { id: 'ax-z', text: '+Z', pos: [0, 0, 4.75], color: palette.text },
    ],
    [palette.textMuted, palette.text]
  );

  const labels = useMemo<FloatingLabel[]>(() => {
    const out: FloatingLabel[] = [...axisLabels];
    if (mode === 'hook') {
      out.push(
        { id: 'u', text: 'u', pos: [2.7, 0, 0], color: palette.tertiary },
        { id: 'v', text: 'v', pos: [0.6, 2.4, 0], color: palette.ok },
        { id: 'uv', text: 'u × v (90° Normal)', pos: [0, 0, 4.1], color: palette.primary }
      );
      return out;
    }
    if (mode === 'discovery') {
      out.push(
        { id: 'u', text: 'u', pos: [2.75, 0, 0], color: palette.tertiary },
        {
          id: 'v',
          text: `v (${discAngleDeg}°)`,
          pos: [discV[0] * 1.12, discV[1] * 1.12, 0.15],
          color: palette.ok,
        }
      );
      if (discArea > 0.15) {
        const zTip = discCrRaw[2] * 0.68;
        out.push({
          id: 'uv',
          text: discFlip ? 'v × u (−Z Down)' : 'u × v (+Z Up)',
          pos: [0, 0, zTip + (zTip >= 0 ? 0.35 : -0.35)],
          color: palette.primary,
        });
      }
      return out;
    }
    if (mode === 'walkthrough') {
      const s = 0.55;
      const A = scale3([2, 1, 3], s);
      const B = scale3([3, -1, 5], s);
      const C = scale3([1, 2, -3], s);
      const nScaled = scale3([10, 4, -1], 0.25);

      out.push(
        { id: 'A', text: 'A(2,1,3)', pos: add3(A, [0, 0, 0.35]), color: palette.tertiary },
        { id: 'B', text: 'B(3,−1,5)', pos: add3(B, [0, 0, 0.35]), color: palette.ok },
        { id: 'C', text: 'C(1,2,−3)', pos: add3(C, [0, 0, -0.35]), color: palette.secondary }
      );
      if (step >= 2) {
        out.push({
          id: 'n',
          text: 'n = AB × AC = (10,4,−1)',
          pos: add3(A, add3(nScaled, [0.2, 0, 0.28])),
          color: palette.primary,
        });
      }
      if (step >= 4) {
        const pPos = testPointMode === 'on' ? scale3([2, 0, -1], s) : ([0, 0, 0] as Vec3);
        out.push({
          id: 'P',
          text: testPointMode === 'on' ? 'P₁(2,0,−1) ON PLANE ✓' : 'P₂(0,0,0) OFF PLANE ✗',
          pos: add3(pPos, [0, 0, 0.38]),
          color: testPointMode === 'on' ? palette.ok : palette.err,
        });
      }
      return out;
    }

    if (step <= 1) {
      const s = 0.85;
      const A = scale3([1, 1, 2], s);
      const B = scale3([2, 1, 3], s);
      const C = scale3([1, 3, 3], s);
      out.push(
        { id: 'A', text: 'A(1,1,2)', pos: add3(A, [0, 0, 0.28]), color: palette.tertiary },
        { id: 'B', text: 'B(2,1,3)', pos: add3(B, [0, 0, 0.28]), color: palette.ok },
        { id: 'C', text: 'C(1,3,3)', pos: add3(C, [0, 0, 0.28]), color: palette.secondary },
        { id: 'cr', text: 'AB × AC = (−2,−1,2)', pos: add3(A, [-1.5, -0.8, 1.8]), color: palette.primary }
      );
    } else if (step === 2) {
      out.push(
        { id: 'u', text: 'u', pos: [1.2, 0.8, 2.3], color: palette.secondary },
        { id: 'v', text: 'v', pos: [2.7, 0.4, 0.1], color: palette.tertiary },
        { id: 'w', text: 'w', pos: [0.6, 2.5, 0.1], color: palette.ok },
        { id: 'n', text: 'v × w', pos: [0, 0, 2.8], color: palette.primary }
      );
    } else {
      out.push(
        { id: 'p0', text: 'P₀(2,3,−1)', pos: [1.2, 1.8, -0.6], color: palette.tertiary },
        { id: 'q', text: 'Q(1,0,2)', pos: [0.6, 0, 1.2], color: palette.ok },
        { id: 'n', text: 'n = QP₀ × d (90°)', pos: [1.0, 1.2, 2.4], color: palette.primary }
      );
    }
    return out;
  }, [mode, step, testPointMode, discAngleDeg, discFlip, discV, discArea, discCrRaw, axisLabels, palette]);

  labelsDataRef.current = labels;

  const hudItems = useMemo<TelemetryItem[]>(() => {
    if (mode === 'hook') {
      return [
        { label: '||u||', value: '5/2', tone: 'tertiary' },
        { label: '||v||', value: '2.28', tone: 'ok' },
        { label: '||u×v|| (Area)', value: '11/2', tone: 'primary' },
      ];
    }
    if (mode === 'discovery') {
      return [
        { label: 'Angle θ', value: `${discAngleDeg}°`, tone: 'secondary' },
        { label: 'Area', value: formatNum(discArea, 2), tone: discArea > 0.05 ? 'ok' : 'err' },
        {
          label: 'Direction',
          value: discArea < 0.05 ? '0 (Parallel)' : discFlip ? '−Z (Down)' : '+Z (Up)',
          tone: 'primary',
        },
      ];
    }
    if (mode === 'walkthrough') {
      const arr: TelemetryItem[][] = [
        [{ label: 'A, B, C', value: '3 noncollinear points', tone: 'tertiary' }],
        [
          { label: 'AB', value: '(1, −2, 2)', tone: 'tertiary' },
          { label: 'AC', value: '(−1, 1, −6)', tone: 'ok' },
        ],
        [
          { label: 'n = AB×AC', value: '(10, 4, −1)', tone: 'primary' },
          { label: 'Angle', value: '90°', tone: 'secondary' },
        ],
        [{ label: 'Plane', value: '10x + 4y − z = 21', tone: 'tertiary' }],
        [
          { label: 'n·AP₁', value: '0 ✓', tone: 'ok' },
          { label: 'n·AP₂', value: '−21 ✗', tone: 'err' },
        ],
      ];
      return arr[Math.max(0, Math.min(step, 4))];
    }
    if (step <= 0) {
      return [{ label: 'AB × AC', value: '(−2, −1, 2), ||·|| = 3', tone: 'primary' }];
    }
    if (step === 1) {
      return [
        { label: 'Parallelogram', value: '3', tone: 'tertiary' },
        { label: 'ΔABC Area', value: '3/2', tone: 'secondary' },
      ];
    }
    if (step === 2) {
      return [
        { label: 'Volume', value: '|u·(v×w)| = |det|', tone: 'secondary' },
        { label: 'Altitude', value: '||u|| cos φ', tone: 'primary' },
      ];
    }
    return [
      { label: 'Point + Line', value: 'P₀ + Line → Plane', tone: 'ok' },
      { label: 'Normal', value: 'QP₀ × d', tone: 'primary' },
    ];
  }, [mode, step, discAngleDeg, discArea, discFlip]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(palette.three.bg);

    const w0 = Math.max(280, mount.clientWidth);
    const h0 = Math.max(340, mount.clientHeight);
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
    controls.autoRotateSpeed = 0.7;
    controlsRef.current = controls;

    scene.add(new THREE.AmbientLight(0xffffff, palette.isDark ? 0.85 : 1.05));
    const dl = new THREE.DirectionalLight(0xffffff, 0.95);
    dl.position.set(6, 10, 8);
    scene.add(dl);
    scene.add(new THREE.GridHelper(9, 9, palette.three.gridCenter, palette.three.gridLines));

    const axisGroup = new THREE.Group();
    const makeAxis = (from: Vec3, to: Vec3, col: number) =>
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([toThree(from), toThree(to)]),
        new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.55 })
      );
    axisGroup.add(makeAxis([-4.5, 0, 0], [4.5, 0, 0], palette.three.axisX));
    axisGroup.add(makeAxis([0, -4.5, 0], [0, 4.5, 0], palette.three.axisY));
    axisGroup.add(makeAxis([0, 0, -4.5], [0, 0, 4.5], palette.three.axisZ));
    scene.add(axisGroup);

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
  }, [mode, palette.mode, palette.isDark, palette.three]);

  useEffect(() => {
    const dyn = dynRef.current;
    if (!dyn) return;
    while (dyn.children.length > 0) {
      const c = dyn.children[0];
      dyn.remove(c);
      disposeObject3D(c);
    }

    const t = palette.three;

    if (mode === 'hook' || mode === 'discovery') {
      const u: Vec3 = mode === 'discovery' ? discU : [2.5, 0, 0];
      const v: Vec3 = mode === 'discovery' ? discV : [0.6, 2.2, 0];
      const rawCr = mode === 'discovery' ? discCrRaw : cross3(u, v);
      const cr = scale3(rawCr, 0.68);
      dyn.add(createArrowMesh([0, 0, 0], u, t.tertiary, palette.isDark, 0.062));
      dyn.add(createArrowMesh([0, 0, 0], v, t.ok, palette.isDark, 0.062));
      if (norm3(cr) > 0.08) {
        dyn.add(createArrowMesh([0, 0, 0], cr, t.primary, palette.isDark, 0.075));
        const ra = createRightAngle3D([0, 0, 0], u, cr, t.secondary, 0.45);
        if (ra) dyn.add(ra);
      }

      if (norm3(rawCr) > 0.08) {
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
            new THREE.MeshBasicMaterial({ color: t.ok, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
          )
        );
        dyn.add(
          new THREE.Line(
            new THREE.BufferGeometry().setFromPoints([p0, pu, puv, pv, p0]),
            new THREE.LineBasicMaterial({ color: t.ok })
          )
        );
      }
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

      dyn.add(createPointSphere(A, t.tertiary, palette.isDark, 0.16));
      dyn.add(createPointSphere(B, t.ok, palette.isDark, 0.16));
      dyn.add(createPointSphere(C, t.secondary, palette.isDark, 0.16));

      if (step >= 1) {
        dyn.add(createArrowMesh(A, AB, t.tertiary, palette.isDark, 0.052));
        dyn.add(createArrowMesh(A, AC, t.ok, palette.isDark, 0.052));
      }

      if (step >= 2) {
        dyn.add(createArrowMesh(A, nScaled, t.primary, palette.isDark, 0.07));
        const ra = createRightAngle3D(A, AB, nScaled, t.secondary, 0.42);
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
            new THREE.MeshBasicMaterial({ color: t.secondary, transparent: true, opacity: 0.2, side: THREE.DoubleSide })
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
            new THREE.MeshBasicMaterial({ color: t.ok, transparent: true, opacity: 0.18, side: THREE.DoubleSide })
          )
        );
      }

      if (step >= 4) {
        const pPos = testPointMode === 'on' ? scale3([2, 0, -1], s) : ([0, 0, 0] as Vec3);
        const col = testPointMode === 'on' ? t.ok : t.err;
        dyn.add(createPointSphere(pPos, col, palette.isDark, 0.18));
        dyn.add(createArrowMesh(A, sub3(pPos, A), col, palette.isDark, 0.048));
      }
      return;
    }

    // walkthrough2
    if (step <= 1) {
      const s = 0.85;
      const A = scale3([1, 1, 2], s);
      const B = scale3([2, 1, 3], s);
      const C = scale3([1, 3, 3], s);
      const AB = sub3(B, A);
      const AC = sub3(C, A);
      const cr = scale3(cross3(AB, AC), 0.72);
      dyn.add(createPointSphere(A, t.tertiary, palette.isDark, 0.14));
      dyn.add(createPointSphere(B, t.ok, palette.isDark, 0.14));
      dyn.add(createPointSphere(C, t.secondary, palette.isDark, 0.14));
      dyn.add(createArrowMesh(A, AB, t.tertiary, palette.isDark, 0.05));
      dyn.add(createArrowMesh(A, AC, t.ok, palette.isDark, 0.05));
      dyn.add(createArrowMesh(A, cr, t.primary, palette.isDark, 0.064));
      const ra = createRightAngle3D(A, AB, cr, t.secondary, 0.35);
      if (ra) dyn.add(ra);
      if (step === 1) {
        const pA = toThree(A);
        const pB = toThree(B);
        const pC = toThree(C);
        const tri = new THREE.BufferGeometry();
        tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([pA.x, pA.y, pA.z, pB.x, pB.y, pB.z, pC.x, pC.y, pC.z]), 3));
        dyn.add(new THREE.Mesh(tri, new THREE.MeshBasicMaterial({ color: t.secondary, transparent: true, opacity: 0.36, side: THREE.DoubleSide })));
      }
    } else if (step === 2) {
      const v: Vec3 = [2.4, 0.4, 0];
      const w: Vec3 = [0.5, 2.2, 0];
      const u: Vec3 = [0.8, 0.8, 2.2];
      dyn.add(createArrowMesh([0, 0, 0], v, t.tertiary, palette.isDark, 0.055));
      dyn.add(createArrowMesh([0, 0, 0], w, t.ok, palette.isDark, 0.055));
      dyn.add(createArrowMesh([0, 0, 0], u, t.secondary, palette.isDark, 0.06));
      dyn.add(createArrowMesh([0, 0, 0], scale3(cross3(v, w), 0.48), t.primary, palette.isDark, 0.055, 0.88));
      const pts = [
        toThree([0, 0, 0]), toThree(v), toThree(add3(v, w)), toThree(w),
        toThree(u), toThree(add3(u, v)), toThree(add3(u, add3(v, w))), toThree(add3(u, w)),
      ];
      [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]].forEach(([a, b]) => {
        dyn.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([pts[a], pts[b]]), new THREE.LineBasicMaterial({ color: t.ok, transparent: true, opacity: 0.75 })));
      });
    } else {
      const P0: Vec3 = [1.2, 1.8, -0.6];
      const Q: Vec3 = [0.6, 0, 1.2];
      const d: Vec3 = [1.0, 0.5, -1.0];
      const QP0 = sub3(P0, Q);
      const n = scale3(cross3(QP0, d), 0.7);
      dyn.add(createPointSphere(P0, t.tertiary, palette.isDark, 0.16));
      dyn.add(createPointSphere(Q, t.ok, palette.isDark, 0.16));
      dyn.add(createArrowMesh(Q, QP0, t.tertiary, palette.isDark, 0.052));
      dyn.add(createArrowMesh(Q, d, t.ok, palette.isDark, 0.052));
      dyn.add(createArrowMesh(Q, n, t.primary, palette.isDark, 0.068));
      const ra = createRightAngle3D(Q, d, n, t.secondary, 0.36);
      if (ra) dyn.add(ra);
    }
  }, [mode, step, testPointMode, discAngleDeg, discFlip, discU, discV, discCrRaw, palette]);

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
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <DockedTelemetryBar
        title={
          mode === 'discovery'
            ? '3D Cross Product Presets'
            : mode === 'hook'
            ? '3D Right-Hand Rule'
            : mode === 'walkthrough'
            ? '3-Point Plane'
            : 'Area, Volume & Plane'
        }
        items={hudItems}
        rightSlot={
          <>
            <button
              type="button"
              onClick={snapEdgeOn}
              className="inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-semibold"
              style={{
                backgroundColor: palette.surface,
                borderColor: palette.borderStrong,
                color: palette.ok,
              }}
            >
              <Compass className="h-3 w-3" /> Edge-On
            </button>
            <button
              type="button"
              onClick={resetCam}
              className="inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px]"
              style={{
                backgroundColor: palette.surface,
                borderColor: palette.border,
                color: palette.textMuted,
              }}
              aria-label="Reset camera"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          </>
        }
      />

      <div className="relative h-[350px] w-full overflow-hidden" style={{ backgroundColor: palette.bg }}>
        <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
        {labels.map((lbl) => (
          <div
            key={lbl.id}
            ref={(el) => {
              labelElsRef.current[lbl.id] = el;
            }}
            style={{
              color: lbl.color,
              backgroundColor: palette.badgeBg,
              borderColor: palette.badgeBorder,
            }}
            className="pointer-events-none absolute left-0 top-0 rounded border px-1.5 py-0.5 font-mono text-[11px] font-semibold"
          >
            {lbl.text}
          </div>
        ))}
      </div>

      <div
        className="border-t px-3.5 py-1.5 text-[11px]"
        style={{
          backgroundColor: palette.badgeBg,
          borderColor: palette.border,
          color: palette.textMuted,
        }}
      >
        Drag to orbit 3D · Scroll to zoom · Vertical axis = +Z
      </div>

      {mode === 'discovery' && (
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-t px-3.5 py-2.5 text-xs"
          style={{ backgroundColor: palette.surface, borderColor: palette.border }}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { label: '90° Peak Area', deg: 90, flip: false },
              { label: '0° Parallel (0)', deg: 0, flip: false },
              { label: 'Flip: v × u (−Z)', deg: 90, flip: true },
            ].map((p) => {
              const active = discAngleDeg === p.deg && discFlip === p.flip;
              return (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setDiscAngleDeg(p.deg);
                    setDiscFlip(p.flip);
                  }}
                  className="rounded-md border px-2.5 py-1 text-[11px] font-semibold transition"
                  style={
                    active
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
                  {p.label}
                </button>
              );
            })}
          </div>
          <span className="text-[11px]" style={{ color: palette.textMuted }}>
            Swapping order negates the normal vector.
          </span>
        </div>
      )}

      {mode === 'walkthrough' && step >= 4 && (
        <div
          className="flex flex-wrap items-center gap-2 border-t px-3.5 py-2.5 text-xs"
          style={{ backgroundColor: palette.surface, borderColor: palette.border }}
        >
          <span className="font-semibold" style={{ color: palette.textMuted }}>
            Test Point P:
          </span>
          <button
            type="button"
            onClick={() => setTestPointMode('on')}
            className="rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold"
            style={
              testPointMode === 'on'
                ? { backgroundColor: palette.okFill, borderColor: palette.ok, color: palette.ok }
                : { backgroundColor: palette.badgeBg, borderColor: palette.border, color: palette.textMuted }
            }
          >
            P₁(2, 0, −1): 0 = 0 ✓ ON plane
          </button>
          <button
            type="button"
            onClick={() => setTestPointMode('off')}
            className="rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold"
            style={
              testPointMode === 'off'
                ? { backgroundColor: palette.errFill, borderColor: palette.err, color: palette.err }
                : { backgroundColor: palette.badgeBg, borderColor: palette.border, color: palette.textMuted }
            }
          >
            P₂(0, 0, 0): −21 ≠ 0 ✗ OFF plane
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
  const palette = useCanvasPalette();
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

  const axisLabels = useMemo<FloatingLabel[]>(
    () => [
      { id: 'ax-x', text: '+X', pos: [4.75, 0, 0], color: palette.textMuted },
      { id: 'ax-y', text: '+Y', pos: [0, 4.75, 0], color: palette.textMuted },
      { id: 'ax-z', text: '+Z', pos: [0, 0, 4.75], color: palette.text },
    ],
    [palette.textMuted, palette.text]
  );

  const computed = useMemo(() => {
    if (mode === 'parallelogram') {
      const rad = (angleDeg * Math.PI) / 180;
      const u: Vec3 = [lenU, 0, 0];
      const v: Vec3 = [lenV * Math.cos(rad), lenV * Math.sin(rad), 0];
      const rawCross = flipOrder ? cross3(v, u) : cross3(u, v);
      const areaPara = norm3(rawCross);
      const areaTri = areaPara / 2;
      const labels: FloatingLabel[] = [
        ...axisLabels,
        { id: 'u', text: 'u', pos: scale3(u, 1.08), color: palette.tertiary },
        { id: 'v', text: 'v', pos: scale3(v, 1.08), color: palette.ok },
        {
          id: 'cross',
          text: flipOrder ? 'v × u' : 'u × v',
          pos: add3(rawCross, [0, 0, rawCross[2] >= 0 ? 0.38 : -0.38]),
          color: palette.primary,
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
        ...axisLabels,
        { id: 'r', text: 'r (lever)', pos: [leverR * 0.55, -0.35, 0.25], color: palette.tertiary },
        { id: 'F', text: 'F (force)', pos: add3(r, scale3(F, 1.08)), color: palette.ok },
        {
          id: 'tau',
          text: `τ = r × F (${formatNum(tau[2], 2)} k̂)`,
          pos: [0, 0, tau[2] >= 0 ? tau[2] + 0.45 : tau[2] - 0.45],
          color: palette.primary,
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
        ...axisLabels,
        { id: 'u', text: 'u', pos: scale3(u, 1.08), color: palette.secondary },
        { id: 'v', text: 'v', pos: scale3(v, 1.08), color: palette.tertiary },
        { id: 'w', text: 'w', pos: scale3(w, 1.08), color: palette.ok },
        { id: 'vxw', text: 'v × w', pos: scale3(baseCross, 0.55), color: palette.primary },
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
        ...axisLabels,
        { id: 'A', text: 'A(2,1,3)', pos: scale3(A, 0.55), color: palette.tertiary },
        { id: 'B', text: 'B(3,−1,5)', pos: scale3(B, 0.55), color: palette.ok },
        { id: 'C', text: 'C(1,2,−3)', pos: scale3(C, 0.55), color: palette.secondary },
        {
          id: 'n',
          text: 'n = AB × AC = (10,4,−1)',
          pos: add3(scale3(A, 0.55), scale3(n, 0.28)),
          color: palette.primary,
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
        ...axisLabels,
        { id: 'A', text: 'A(1,1,2)', pos: scale3(A, 0.85), color: palette.tertiary },
        { id: 'B', text: 'B(2,1,3)', pos: scale3(B, 0.85), color: palette.ok },
        { id: 'C', text: 'C(1,3,3)', pos: scale3(C, 0.85), color: palette.secondary },
        {
          id: 'n',
          text: 'AB × AC = (−2,−1,2)',
          pos: add3(scale3(A, 0.85), scale3(n, 0.8)),
          color: palette.primary,
        },
      ];
      return { A, B, C, AB, AC, n, labels };
    }
  }, [
    mode,
    lenU,
    lenV,
    angleDeg,
    flipOrder,
    leverR,
    forceF,
    torqueAngleDeg,
    wHeight,
    wShearX,
    planeExample,
    axisLabels,
    palette,
  ]);

  labelsDataRef.current = computed.labels;

  useEffect(() => {
    if (guidedMode !== 'sandbox') return;
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(palette.three.bg);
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

    scene.add(new THREE.AmbientLight(0xffffff, palette.isDark ? 0.85 : 1.05));
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.0);
    dirLight.position.set(6, 10, 8);
    scene.add(dirLight);

    scene.add(new THREE.GridHelper(10, 10, palette.three.gridCenter, palette.three.gridLines));

    const axisGroup = new THREE.Group();
    const makeAxisLine = (from: Vec3, to: Vec3, color: number) => {
      const geo = new THREE.BufferGeometry().setFromPoints([toThree(from), toThree(to)]);
      return new THREE.Line(geo, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.55 }));
    };
    axisGroup.add(makeAxisLine([-4.5, 0, 0], [4.5, 0, 0], palette.three.axisX));
    axisGroup.add(makeAxisLine([0, -4.5, 0], [0, 4.5, 0], palette.three.axisY));
    axisGroup.add(makeAxisLine([0, 0, -4.5], [0, 0, 4.5], palette.three.axisZ));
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
  }, [guidedMode, palette.mode, palette.isDark, palette.three]);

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

    const t = palette.three;

    if (mode === 'parallelogram') {
      const u = computed.u as Vec3;
      const v = computed.v as Vec3;
      const cross = computed.cross as Vec3;

      dyn.add(createArrowMesh([0, 0, 0], u, t.tertiary, palette.isDark, 0.062));
      dyn.add(createArrowMesh([0, 0, 0], v, t.ok, palette.isDark, 0.062));
      dyn.add(createArrowMesh([0, 0, 0], cross, t.primary, palette.isDark, 0.07));
      const ra = createRightAngle3D([0, 0, 0], u, cross, t.secondary, 0.42);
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
            color: showTriangle ? t.secondary : t.ok,
            transparent: true,
            opacity: 0.24,
            side: THREE.DoubleSide,
          })
        )
      );

      const outlinePts = showTriangle ? [p0, pu, pv, p0] : [p0, pu, puv, pv, p0];
      dyn.add(
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints(outlinePts),
          new THREE.LineBasicMaterial({ color: showTriangle ? t.secondary : t.ok })
        )
      );

      if (norm3(cross) > 0.25) {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.55, 0.025, 10, 32, Math.PI * 1.45),
          new THREE.MeshBasicMaterial({ color: t.primary, transparent: true, opacity: 0.85 })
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
        new THREE.MeshStandardMaterial({ color: t.metalLight, metalness: 0.65, roughness: 0.28 })
      );
      dyn.add(bolt);

      const bar = new THREE.Mesh(
        new THREE.BoxGeometry(leverR, 0.16, 0.08),
        new THREE.MeshStandardMaterial({ color: t.metalDark, metalness: 0.55, roughness: 0.32 })
      );
      bar.position.set(leverR / 2, 0, 0);
      dyn.add(bar);

      const spinRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.62, 0.035, 12, 6),
        new THREE.MeshBasicMaterial({ color: t.secondary, transparent: true, opacity: 0.85 })
      );
      spinRing.rotation.x = Math.PI / 2;
      spinRing.position.y = 0.25;
      dyn.add(spinRing);
      torqueMetaRef.current = { ring: spinRing, speed: tau[2] * 0.25 };

      dyn.add(createArrowMesh([0, 0, 0], r, t.tertiary, palette.isDark, 0.05));
      dyn.add(createArrowMesh(r, F, t.ok, palette.isDark, 0.06));
      dyn.add(createArrowMesh([0, 0, 0], tau, t.primary, palette.isDark, 0.075));
      const ra = createRightAngle3D([0, 0, 0], r, tau, t.secondary, 0.42);
      if (ra) dyn.add(ra);
    } else if (mode === 'triple') {
      const u = computed.u as Vec3;
      const v = computed.v as Vec3;
      const w = computed.w as Vec3;
      const baseCross = computed.baseCross as Vec3;

      dyn.add(createArrowMesh([0, 0, 0], v, t.tertiary, palette.isDark, 0.055));
      dyn.add(createArrowMesh([0, 0, 0], w, t.ok, palette.isDark, 0.055));
      dyn.add(createArrowMesh([0, 0, 0], u, t.secondary, palette.isDark, 0.06));
      dyn.add(createArrowMesh([0, 0, 0], scale3(baseCross, 0.45), t.primary, palette.isDark, 0.05, 0.85));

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
            new THREE.LineBasicMaterial({ color: t.ok, transparent: true, opacity: 0.72 })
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
      dyn.add(quad(c000, c100, c110, c010, t.tertiary));
      dyn.add(quad(c001, c101, c111, c011, t.secondary));
      dyn.add(quad(c000, c100, c101, c001, t.ok));
      dyn.add(quad(c010, c110, c111, c011, t.ok));
    } else {
      const s = planeExample === 'examPlane' ? 0.55 : 0.85;
      const A = scale3(computed.A as Vec3, s);
      const B = scale3(computed.B as Vec3, s);
      const C = scale3(computed.C as Vec3, s);
      const AB = sub3(B, A);
      const AC = sub3(C, A);
      const nScaled = scale3(computed.n as Vec3, planeExample === 'examPlane' ? 0.26 : 0.72);

      dyn.add(createPointSphere(A, t.tertiary, palette.isDark));
      dyn.add(createPointSphere(B, t.ok, palette.isDark));
      dyn.add(createPointSphere(C, t.secondary, palette.isDark));

      dyn.add(createArrowMesh(A, AB, t.ok, palette.isDark, 0.048));
      dyn.add(createArrowMesh(A, AC, t.secondary, palette.isDark, 0.048));
      dyn.add(createArrowMesh(A, nScaled, t.primary, palette.isDark, 0.065));
      const ra = createRightAngle3D(A, AB, nScaled, t.secondary, 0.36);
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
            new THREE.MeshBasicMaterial({ color: t.ok, transparent: true, opacity: 0.18, side: THREE.DoubleSide })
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
            new THREE.MeshBasicMaterial({ color: t.secondary, transparent: true, opacity: 0.34, side: THREE.DoubleSide })
          )
        );
      }
    }
  }, [guidedMode, mode, computed, showTriangle, leverR, planeExample, palette]);

  const sandboxHudItems: TelemetryItem[] = useMemo(() => {
    if (mode === 'parallelogram') {
      return [
        { label: '||u||', value: formatNum(lenU, 1), tone: 'tertiary' },
        { label: '||v||', value: formatNum(lenV, 1), tone: 'ok' },
        { label: '||u×v||', value: formatNum(computed.areaPara ?? 0, 2), tone: 'primary' },
        {
          label: 'Area',
          value: formatNum(showTriangle ? computed.areaTri ?? 0 : computed.areaPara ?? 0, 2),
          tone: 'secondary',
        },
      ];
    }
    if (mode === 'torque') {
      return [
        { label: '||r||', value: `${formatNum(leverR, 1)} m`, tone: 'tertiary' },
        { label: '||F||', value: `${formatNum(forceF, 1)} N`, tone: 'ok' },
        { label: '|τ|', value: `${formatNum(computed.tauMag ?? 0, 2)} N·m`, tone: 'primary' },
      ];
    }
    if (mode === 'triple') {
      return [
        { label: 'Volume', value: formatNum(computed.volume ?? 0, 2), tone: 'secondary' },
        { label: 'Coplanar', value: (computed.volume ?? 0) < 0.05 ? 'YES (Vol = 0)' : 'NO', tone: 'primary' },
      ];
    }
    return planeExample === 'examPlane'
      ? [
          { label: 'n = AB×AC', value: '(10, 4, −1)', tone: 'primary' },
          { label: 'Plane', value: '10x + 4y − z = 21', tone: 'ok' },
        ]
      : [
          { label: '||AB×AC||', value: '3', tone: 'primary' },
          { label: 'Δ Area', value: '3/2', tone: 'secondary' },
        ];
  }, [mode, lenU, lenV, leverR, forceF, computed, showTriangle, planeExample]);

  if (
    guidedMode === 'hook' ||
    guidedMode === 'discovery' ||
    guidedMode === 'walkthrough' ||
    guidedMode === 'walkthrough2'
  ) {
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

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <DockedTelemetryBar
        title="3D Cross Product Lab"
        items={sandboxHudItems}
        rightSlot={
          <>
            <button
              type="button"
              onClick={snapEdgeOnView}
              className="inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-semibold"
              style={{
                backgroundColor: palette.surface,
                borderColor: palette.borderStrong,
                color: palette.ok,
              }}
            >
              <Compass className="h-3 w-3" /> Edge-On
            </button>
            <button
              type="button"
              onClick={resetCamera}
              className="inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px]"
              style={{
                backgroundColor: palette.surface,
                borderColor: palette.border,
                color: palette.textMuted,
              }}
              aria-label="Reset camera"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          </>
        }
      />

      {/* Mode Tabs */}
      <div
        className="flex flex-wrap gap-1.5 border-b px-3.5 py-2 text-xs"
        style={{ backgroundColor: palette.surface, borderColor: palette.border }}
      >
        {[
          { id: 'parallelogram' as Mode3D, label: '1. Area & Right-Hand Rule' },
          { id: 'torque' as Mode3D, label: '2. Torque' },
          { id: 'triple' as Mode3D, label: '3. Scalar Triple Product' },
          { id: 'plane' as Mode3D, label: '4. Plane / Triangle' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setMode(t.id)}
            className="rounded-md border px-2.5 py-1 text-[11px] font-semibold transition"
            style={
              mode === t.id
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
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="relative h-[390px] w-full overflow-hidden" style={{ backgroundColor: palette.bg }}>
            <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
            {computed.labels.map((lbl) => (
              <div
                key={lbl.id}
                ref={(el) => {
                  labelElsRef.current[lbl.id] = el;
                }}
                style={{
                  color: lbl.color,
                  backgroundColor: palette.badgeBg,
                  borderColor: palette.badgeBorder,
                }}
                className="pointer-events-none absolute left-0 top-0 rounded border px-1.5 py-0.5 font-mono text-[11px] font-semibold"
              >
                {lbl.text}
              </div>
            ))}
          </div>
          <div
            className="border-t px-3.5 py-1.5 text-[11px]"
            style={{
              backgroundColor: palette.badgeBg,
              borderColor: palette.border,
              color: palette.textMuted,
            }}
          >
            Drag to orbit 3D · Scroll to zoom · Vertical axis = +Z
          </div>
        </div>

        <div
          className="flex flex-col justify-between gap-3 border-t p-4 text-xs lg:col-span-5 lg:border-l lg:border-t-0"
          style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
        >
          {mode === 'parallelogram' && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setFlipOrder((f) => !f)}
                  className="rounded-md border px-2.5 py-1.5 text-[11px] font-semibold"
                  style={
                    flipOrder
                      ? { backgroundColor: palette.primaryFill, borderColor: palette.primary, color: palette.primary }
                      : { backgroundColor: palette.surface, borderColor: palette.borderStrong, color: palette.text }
                  }
                >
                  {flipOrder ? 'Order: v × u = −(u × v)' : 'Order: u × v (Flip)'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowTriangle((s) => !s)}
                  className="rounded-md border px-2.5 py-1.5 text-[11px] font-semibold"
                  style={
                    showTriangle
                      ? { backgroundColor: palette.secondaryFill, borderColor: palette.secondary, color: palette.secondary }
                      : { backgroundColor: palette.surface, borderColor: palette.borderStrong, color: palette.text }
                  }
                >
                  {showTriangle ? 'Triangle (½ Area)' : 'Parallelogram'}
                </button>
              </div>

              <label className="block space-y-1">
                <div className="flex justify-between" style={{ color: palette.textMuted }}>
                  <span>Angle θ between u and v</span>
                  <span className="font-mono font-semibold" style={{ color: palette.secondary }}>
                    {angleDeg}°
                  </span>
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
                  <div className="flex justify-between" style={{ color: palette.textMuted }}>
                    <span>||u||</span>
                    <span className="font-mono" style={{ color: palette.tertiary }}>
                      {formatNum(lenU, 1)}
                    </span>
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
                  <div className="flex justify-between" style={{ color: palette.textMuted }}>
                    <span>||v||</span>
                    <span className="font-mono" style={{ color: palette.ok }}>
                      {formatNum(lenV, 1)}
                    </span>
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

              <div
                className="rounded-lg border p-3"
                style={{ backgroundColor: palette.surface, borderColor: palette.border }}
              >
                <MathTex
                  block
                  tex={String.raw`\|\mathbf{u}\times\mathbf{v}\| = \|\mathbf{u}\|\|\mathbf{v}\|\sin(${angleDeg}^\circ) = ${formatNum(computed.areaPara ?? 0, 2)}`}
                />
                <div className="text-center text-[11px]" style={{ color: palette.secondary }}>
                  Parallelogram = {formatNum(computed.areaPara ?? 0, 2)} · Triangle ={' '}
                  {formatNum(computed.areaTri ?? 0, 2)}
                </div>
              </div>
            </div>
          )}

          {mode === 'torque' && (
            <div className="space-y-3">
              <label className="block space-y-1">
                <div className="flex justify-between" style={{ color: palette.textMuted }}>
                  <span>Force angle θ</span>
                  <span className="font-mono font-semibold" style={{ color: palette.secondary }}>
                    {torqueAngleDeg}°
                  </span>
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
                  <div className="flex justify-between" style={{ color: palette.textMuted }}>
                    <span>Lever ||r||</span>
                    <span className="font-mono" style={{ color: palette.tertiary }}>
                      {formatNum(leverR, 1)} m
                    </span>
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
                  <div className="flex justify-between" style={{ color: palette.textMuted }}>
                    <span>Force ||F||</span>
                    <span className="font-mono" style={{ color: palette.ok }}>
                      {formatNum(forceF, 1)} N
                    </span>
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
              <div
                className="rounded-lg border p-3"
                style={{ backgroundColor: palette.surface, borderColor: palette.border }}
              >
                <MathTex
                  block
                  tex={String.raw`\boldsymbol{\tau} = \mathbf{r} \times \mathbf{F} \implies \|\boldsymbol{\tau}\| = ${formatNum(computed.tauMag ?? 0, 2)}\text{ N}\cdot\text{m}`}
                />
                <p className="text-center text-[11px]" style={{ color: palette.primary }}>
                  {Math.abs((computed.tau as Vec3)[2]) < 0.05
                    ? 'Zero torque (force parallel to lever).'
                    : (computed.tau as Vec3)[2] > 0
                    ? 'Thumb UP (+Z): loosens counterclockwise.'
                    : 'Thumb DOWN (−Z): tightens clockwise.'}
                </p>
              </div>
            </div>
          )}

          {mode === 'triple' && (
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => setWHeight(0)}
                className="w-full rounded-md border px-3 py-1.5 font-semibold"
                style={{
                  backgroundColor: palette.primaryFill,
                  borderColor: palette.primary,
                  color: palette.primary,
                }}
              >
                Flatten u into Base Plane (Coplanar → Vol = 0)
              </button>
              <label className="block space-y-1">
                <div className="flex justify-between" style={{ color: palette.textMuted }}>
                  <span>Altitude of u (z)</span>
                  <span className="font-mono" style={{ color: palette.secondary }}>
                    {formatNum(wHeight, 2)}
                  </span>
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
                <div className="flex justify-between" style={{ color: palette.textMuted }}>
                  <span>Horizontal Shear of u (x)</span>
                  <span className="font-mono" style={{ color: palette.tertiary }}>
                    {formatNum(wShearX, 2)}
                  </span>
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
              <div
                className="rounded-lg border p-3"
                style={{ backgroundColor: palette.surface, borderColor: palette.border }}
              >
                <MathTex
                  block
                  tex={String.raw`\text{Vol} = |\mathbf{u}\cdot(\mathbf{v}\times\mathbf{w})| = ${formatNum(computed.volume ?? 0, 2)}`}
                />
              </div>
            </div>
          )}

          {mode === 'plane' && (
            <div className="space-y-3">
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => setPlaneExample('examPlane')}
                  className="flex-1 rounded-md border px-2 py-1.5 font-semibold"
                  style={
                    planeExample === 'examPlane'
                      ? { backgroundColor: palette.primaryFill, borderColor: palette.primary, color: palette.primary }
                      : { backgroundColor: palette.surface, borderColor: palette.border, color: palette.textMuted }
                  }
                >
                  3-Point Plane
                </button>
                <button
                  type="button"
                  onClick={() => setPlaneExample('examTriangle')}
                  className="flex-1 rounded-md border px-2 py-1.5 font-semibold"
                  style={
                    planeExample === 'examTriangle'
                      ? { backgroundColor: palette.secondaryFill, borderColor: palette.secondary, color: palette.secondary }
                      : { backgroundColor: palette.surface, borderColor: palette.border, color: palette.textMuted }
                  }
                >
                  Triangle Area
                </button>
              </div>

              {planeExample === 'examPlane' ? (
                <div
                  className="space-y-2 rounded-lg border p-3 text-[11px]"
                  style={{ backgroundColor: palette.surface, borderColor: palette.border }}
                >
                  <div className="font-semibold" style={{ color: palette.tertiary }}>
                    Points: A(2,1,3), B(3,−1,5), C(1,2,−3)
                  </div>
                  <MathTex block tex={String.raw`\mathbf{n} = \overrightarrow{AB}\times\overrightarrow{AC} = (10, 4, -1)`} />
                  <MathTex block tex={String.raw`10x + 4y - z - 21 = 0`} />
                </div>
              ) : (
                <div
                  className="space-y-2 rounded-lg border p-3 text-[11px]"
                  style={{ backgroundColor: palette.surface, borderColor: palette.border }}
                >
                  <div className="font-semibold" style={{ color: palette.secondary }}>
                    Vertices: A(1,1,2), B(2,1,3), C(1,3,3)
                  </div>
                  <MathTex block tex={String.raw`\overrightarrow{AB}\times\overrightarrow{AC} = (-2,-1,2),\quad \|\cdot\| = 3`} />
                  <MathTex block tex={String.raw`\text{Area}(\triangle ABC) = \frac{1}{2}(3) = \frac{3}{2}`} />
                </div>
              )}
            </div>
          )}

          <div
            className="border-t pt-2 text-[11px]"
            style={{ borderColor: palette.border, color: palette.textMuted }}
          >
            <strong style={{ color: palette.tertiary }}>Cobalt/Blue</strong> &amp;{' '}
            <strong style={{ color: palette.ok }}>Green</strong> = base vectors ·{' '}
            <strong style={{ color: palette.primary }}>Maroon/Rose</strong> = cross product normal
          </div>
        </div>
      </div>
    </div>
  );
};
