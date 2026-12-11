import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { useCanvasPalette } from '../theme/canvasPalette';

export type Vec3 = [number, number, number];

export interface GramSchmidt3DData {
  u1: Vec3;
  u2: Vec3;
  u3: Vec3;
  /** 1 = v1 = u1, 2 = v2 = u2 - proj_v1(u2), 3 = v3 = u3 - proj_W(u3), 4 = orthonormal {q1,q2,q3} */
  step: 1 | 2 | 3 | 4;
  normalize: boolean;
  /** Optional custom labels for walkthrough2 (projection onto orthonormal subspace W) */
  labels?: {
    v1?: string;
    v2?: string;
    v3?: string;
    u2?: string;
    u3?: string;
  };
}

interface GramSchmidt3DSceneProps {
  data: GramSchmidt3DData;
  resetSignal?: number;
  height?: number;
}

// Standard right-handed math (x, y, z-up) -> Three.js (x, z, -y), det = +1
function toThree(v: Vec3): THREE.Vector3 {
  return new THREE.Vector3(v[0], v[2], -v[1]);
}

function dot3(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function norm3(a: Vec3): number {
  return Math.hypot(a[0], a[1], a[2]);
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

function lerp3(a: Vec3, b: Vec3, t: number): Vec3 {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function cross3(a: Vec3, b: Vec3): Vec3 {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

function disposeObject3D(obj: THREE.Object3D) {
  obj.traverse((child) => {
    const anyChild = child as unknown as {
      geometry?: THREE.BufferGeometry;
      material?: THREE.Material | THREE.Material[];
    };
    if (anyChild.geometry) anyChild.geometry.dispose();
    const mat = anyChild.material;
    if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
    else if (mat) mat.dispose();
  });
}

function createArrowMesh(
  origin: Vec3,
  vec: Vec3,
  colorHex: number,
  isDark: boolean,
  radius = 0.048,
  opacity = 1
): THREE.Group {
  const group = new THREE.Group();
  const dirThree = toThree(vec);
  const len = dirThree.length();
  if (len < 1e-4) return group;

  const headLen = Math.min(0.32, len * 0.28);
  const shaftLen = Math.max(0.01, len - headLen);

  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: isDark ? 0.25 : 0.08,
    roughness: 0.35,
    metalness: 0.1,
    transparent: opacity < 1,
    opacity,
  });

  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, shaftLen, 14), mat);
  shaft.position.y = shaftLen / 2;

  const head = new THREE.Mesh(new THREE.ConeGeometry(radius * 2.35, headLen, 16), mat);
  head.position.y = shaftLen + headLen / 2;

  const inner = new THREE.Group();
  inner.add(shaft, head);
  inner.quaternion.copy(
    new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dirThree.clone().normalize())
  );

  group.position.copy(toThree(origin));
  group.add(inner);
  return group;
}

function createDashedLine(
  from: Vec3,
  to: Vec3,
  colorHex: number,
  opacity = 0.85,
  dashSize = 0.14,
  gapSize = 0.09
): THREE.Line {
  const geo = new THREE.BufferGeometry().setFromPoints([toThree(from), toThree(to)]);
  const mat = new THREE.LineDashedMaterial({
    color: colorHex,
    dashSize,
    gapSize,
    transparent: opacity < 1,
    opacity,
  });
  const line = new THREE.Line(geo, mat);
  line.computeLineDistances();
  return line;
}

function createRightAngle3D(
  origin: Vec3,
  vecA: Vec3,
  vecB: Vec3,
  colorHex: number,
  size = 0.26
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

interface LabelAnchor {
  id: string;
  text: string;
  pos: Vec3;
  color: string;
  visible: boolean;
}

const LABEL_IDS = ['ax-x', 'ax-y', 'ax-z', 'u1', 'u2', 'u3', 'v1', 'v2', 'v3', 'proj2', 'proj3'] as const;

export const GramSchmidt3DScene: React.FC<GramSchmidt3DSceneProps> = ({
  data,
  resetSignal = 0,
  height = 360,
}) => {
  const palette = useCanvasPalette();
  const mountRef = useRef<HTMLDivElement>(null);

  const sceneRef = useRef<THREE.Scene | null>(null);
  const gridRef = useRef<THREE.GridHelper | null>(null);
  const ambientRef = useRef<THREE.AmbientLight | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const dynRef = useRef<THREE.Group | null>(null);
  const axisGroupRef = useRef<THREE.Group | null>(null);
  const labelElsRef = useRef<Record<string, HTMLDivElement | null>>({});

  // Latest target data & palette stored in refs so rAF loop animates smoothly without re-mounting WebGL
  const targetDataRef = useRef<GramSchmidt3DData>(data);
  targetDataRef.current = data;
  const paletteRef = useRef(palette);
  paletteRef.current = palette;

  // Animated state refs
  const animStateRef = useRef({
    u1: data.u1,
    u2: data.u2,
    u3: data.u3,
    t2: data.step >= 2 ? 1 : 0,
    t3: data.step >= 3 ? 1 : 0,
    tNorm: data.normalize || data.step >= 4 ? 1 : 0,
    dirty: true,
  });

  const labelsAnchorsRef = useRef<LabelAnchor[]>([]);

  useEffect(() => {
    animStateRef.current.dirty = true;
  }, [data, palette]);

  useEffect(() => {
    if (resetSignal === 0) return;
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(4.5, 3.3, 4.9);
      controlsRef.current.target.set(0, 0.35, 0);
      controlsRef.current.autoRotate = true;
      controlsRef.current.update();
    }
  }, [resetSignal]);

  // One-time WebGL scene setup + clean disposal
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const pal = paletteRef.current;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(pal.three.bg);
    sceneRef.current = scene;

    const w0 = Math.max(280, mount.clientWidth);
    const h0 = Math.max(280, mount.clientHeight || height);
    const camera = new THREE.PerspectiveCamera(42, w0 / h0, 0.1, 100);
    camera.position.set(4.5, 3.3, 4.9);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w0, h0);
    mount.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.set(0, 0.35, 0);
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.55;
    controlsRef.current = controls;

    // Pause subtle auto-orbit immediately on user pointer drag/zoom
    const onControlStart = () => {
      controls.autoRotate = false;
    };
    controls.addEventListener('start', onControlStart);

    const ambient = new THREE.AmbientLight(0xffffff, pal.isDark ? 0.85 : 1.05);
    scene.add(ambient);
    ambientRef.current = ambient;

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.9);
    dirLight.position.set(5, 9, 7);
    scene.add(dirLight);

    const grid = new THREE.GridHelper(7, 7, pal.three.gridCenter, pal.three.gridLines);
    scene.add(grid);
    gridRef.current = grid;

    const axisGroup = new THREE.Group();
    scene.add(axisGroup);
    axisGroupRef.current = axisGroup;

    const dyn = new THREE.Group();
    scene.add(dyn);
    dynRef.current = dyn;

    const rebuildDynamicScene = () => {
      const p = paletteRef.current;
      const t = p.three;
      const td = targetDataRef.current;
      const st = animStateRef.current;

      while (dyn.children.length > 0) {
        const child = dyn.children[0];
        dyn.remove(child);
        disposeObject3D(child);
      }

      const u1 = st.u1;
      const u2 = st.u2;
      const u3 = st.u3;
      const t2 = st.t2;
      const t3 = st.t3;
      const tNorm = st.tNorm;

      const v1 = u1;
      const v1Sq = dot3(v1, v1);
      const c21 = v1Sq > 1e-6 ? dot3(u2, v1) / v1Sq : 0;
      const proj12 = scale3(v1, c21);
      const v2Full = sub3(u2, proj12);

      const v2Sq = dot3(v2Full, v2Full);
      const c31 = v1Sq > 1e-6 ? dot3(u3, v1) / v1Sq : 0;
      const c32 = v2Sq > 1e-6 ? dot3(u3, v2Full) / v2Sq : 0;
      const proj13 = scale3(v1, c31);
      const proj23 = scale3(v2Full, c32);
      const projW3 = add3(proj13, proj23);
      const v3Full = sub3(u3, projW3);

      const n1 = norm3(v1);
      const n2 = norm3(v2Full);
      const n3 = norm3(v3Full);

      const q1: Vec3 = n1 > 1e-5 ? scale3(v1, 1 / n1) : [0, 0, 0];
      const q2: Vec3 = n2 > 1e-5 ? scale3(v2Full, 1 / n2) : [0, 0, 0];
      const q3: Vec3 = n3 > 1e-5 ? scale3(v3Full, 1 / n3) : [0, 0, 0];

      // Interpolated orthogonal/orthonormal vectors
      const v1Disp = lerp3(v1, q1, tNorm);
      const v2Cur = sub3(u2, scale3(proj12, t2));
      const v2Disp = lerp3(v2Cur, q2, tNorm);
      const v3Cur = sub3(u3, scale3(projW3, t3));
      const v3Disp = lerp3(v3Cur, q3, tNorm);

      // Show unit sphere wireframe softly when normalizing
      if (tNorm > 0.03) {
        const sphereGeo = new THREE.SphereGeometry(1, 20, 14);
        const wireGeo = new THREE.WireframeGeometry(sphereGeo);
        sphereGeo.dispose();
        const wireMat = new THREE.LineBasicMaterial({
          color: t.primary,
          transparent: true,
          opacity: 0.18 * tNorm,
        });
        dyn.add(new THREE.LineSegments(wireGeo, wireMat));
      }

      // 1. Input vectors (faint/dashed reference when orthogonalized)
      const inputOpacity = td.step === 1 ? 0.5 : 0.35;
      dyn.add(createArrowMesh([0, 0, 0], u2, t.primary, p.isDark, 0.034, inputOpacity));
      dyn.add(createArrowMesh([0, 0, 0], u3, t.secondary, p.isDark, 0.034, inputOpacity));

      // 2. Step 1: v1 = u1 (and q1 when normalized)
      dyn.add(
        createArrowMesh(
          [0, 0, 0],
          v1Disp,
          t.tertiary,
          p.isDark,
          0.058,
          1
        )
      );

      // 3. Step 2: Projection onto v1 & v2
      if (t2 > 0.02) {
        // Show projection vector along v1
        if (norm3(proj12) > 0.05 && tNorm < 0.85) {
          dyn.add(createArrowMesh([0, 0, 0], proj12, t.secondary, p.isDark, 0.036, 0.82 * (1 - tNorm)));
          // Dashed drop-line from u2 down to proj12 on v1
          dyn.add(createDashedLine(u2, proj12, t.metalLight, 0.8 * (1 - tNorm)));
          // Dashed subtraction line from u2 to v2Cur
          dyn.add(createDashedLine(u2, v2Cur, t.secondary, 0.75 * (1 - tNorm)));
          // Right-angle marker at proj12 foot
          if (t2 > 0.85 && n2 > 0.08) {
            const raProj = createRightAngle3D(proj12, scale3(proj12, -1), sub3(u2, proj12), t.metalLight, 0.2);
            if (raProj) dyn.add(raProj);
          }
        }

        // v2 arrow (and q2 when normalized)
        if (norm3(v2Disp) > 0.05) {
          dyn.add(
            createArrowMesh(
              [0, 0, 0],
              v2Disp,
              t.ok,
              p.isDark,
              0.058,
              1
            )
          );
        }

        // Right-angle marker at origin between v1 and v2
        if (t2 > 0.85 && n1 > 0.08 && n2 > 0.08) {
          const ra12 = createRightAngle3D([0, 0, 0], v1Disp, v2Disp, t.secondary, 0.28);
          if (ra12) dyn.add(ra12);
        }
      }

      // 4. Step 3: Span{v1, v2} plane, proj_W(u3) drop-line, and v3
      if (t3 > 0.02 && n1 > 0.08 && n2 > 0.08) {
        // Translucent plane W = span{v1, v2}
        const normalW = cross3(v1, v2Full);
        if (norm3(normalW) > 1e-4) {
          const planeGeo = new THREE.PlaneGeometry(4.4, 4.4);
          const planeMat = new THREE.MeshBasicMaterial({
            color: t.tertiary,
            transparent: true,
            opacity: (p.isDark ? 0.13 : 0.11) * t3,
            side: THREE.DoubleSide,
            depthWrite: false,
          });
          const planeMesh = new THREE.Mesh(planeGeo, planeMat);
          const nThree = toThree(normalW).normalize();
          planeMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), nThree);
          dyn.add(planeMesh);
        }

        // Projection of u3 onto plane W & drop-lines
        if (norm3(projW3) > 0.05 && tNorm < 0.85) {
          dyn.add(createArrowMesh([0, 0, 0], projW3, t.secondary, p.isDark, 0.036, 0.85 * (1 - tNorm)));
          // Dashed drop-line from u3 perpendicular down to projW3 in plane W
          dyn.add(createDashedLine(u3, projW3, t.primary, 0.9 * (1 - tNorm)));
          // Dashed subtraction line from u3 to v3Cur
          dyn.add(createDashedLine(u3, v3Cur, t.ok, 0.7 * (1 - tNorm)));

          if (t3 > 0.85 && n3 > 0.08) {
            const raPlane = createRightAngle3D(projW3, scale3(projW3, -1), sub3(u3, projW3), t.metalLight, 0.22);
            if (raPlane) dyn.add(raPlane);
          }
        }

        // v3 arrow (and q3 when normalized)
        if (norm3(v3Disp) > 0.05) {
          dyn.add(
            createArrowMesh(
              [0, 0, 0],
              v3Disp,
              t.primary,
              p.isDark,
              0.06,
              1
            )
          );
        }

        // Right-angle markers at origin: (v1, v3) and (v2, v3)
        if (t3 > 0.85 && n3 > 0.08) {
          const ra13 = createRightAngle3D([0, 0, 0], v1Disp, v3Disp, t.primary, 0.26);
          if (ra13) dyn.add(ra13);
          const ra23 = createRightAngle3D([0, 0, 0], v2Disp, v3Disp, t.ok, 0.26);
          if (ra23) dyn.add(ra23);
        }
      }

      // Update projected label anchors
      const lbls = td.labels ?? {};
      const v1Label = tNorm > 0.5 ? 'q₁' : lbls.v1 ?? 'v₁ = u₁';
      const v2Label = tNorm > 0.5 ? 'q₂' : lbls.v2 ?? 'v₂';
      const v3Label = tNorm > 0.5 ? 'q₃' : lbls.v3 ?? 'v₃';

      labelsAnchorsRef.current = [
        { id: 'ax-x', text: '+X', pos: [3.65, 0, 0], color: p.textMuted, visible: true },
        { id: 'ax-y', text: '+Y', pos: [0, 3.65, 0], color: p.textMuted, visible: true },
        { id: 'ax-z', text: '+Z', pos: [0, 0, 3.65], color: p.text, visible: true },
        {
          id: 'u1',
          text: 'u₁',
          pos: scale3(u1, 1.12),
          color: p.textMuted,
          visible: false,
        },
        {
          id: 'u2',
          text: lbls.u2 ?? 'u₂',
          pos: scale3(u2, 1.1),
          color: p.primary,
          visible: tNorm < 0.7,
        },
        {
          id: 'u3',
          text: lbls.u3 ?? 'u₃',
          pos: scale3(u3, 1.1),
          color: p.secondary,
          visible: tNorm < 0.7,
        },
        {
          id: 'v1',
          text: v1Label,
          pos: scale3(v1Disp, 1.14),
          color: p.tertiary,
          visible: n1 > 0.05,
        },
        {
          id: 'v2',
          text: v2Label,
          pos: scale3(v2Disp, 1.16),
          color: p.ok,
          visible: t2 > 0.4 && norm3(v2Disp) > 0.08,
        },
        {
          id: 'v3',
          text: v3Label,
          pos: scale3(v3Disp, 1.18),
          color: p.primary,
          visible: t3 > 0.4 && norm3(v3Disp) > 0.08,
        },
        {
          id: 'proj2',
          text: 'proj_v₁(u₂)',
          pos: add3(proj12, [0, 0, -0.22]),
          color: p.secondary,
          visible: td.step === 2 && t2 > 0.7 && tNorm < 0.5 && norm3(proj12) > 0.25,
        },
        {
          id: 'proj3',
          text: 'proj_W(u₃)',
          pos: add3(projW3, [0, 0, -0.22]),
          color: p.secondary,
          visible: td.step === 3 && t3 > 0.7 && tNorm < 0.5 && norm3(projW3) > 0.25,
        },
      ];
    };

    const rebuildAxes = () => {
      const p = paletteRef.current;
      while (axisGroup.children.length > 0) {
        const c = axisGroup.children[0];
        axisGroup.remove(c);
        disposeObject3D(c);
      }
      const mkAx = (a: Vec3, b: Vec3, col: number) =>
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([toThree(a), toThree(b)]),
          new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.5 })
        );
      axisGroup.add(mkAx([-3.4, 0, 0], [3.4, 0, 0], p.three.axisX));
      axisGroup.add(mkAx([0, -3.4, 0], [0, 3.4, 0], p.three.axisY));
      axisGroup.add(mkAx([0, 0, -3.4], [0, 0, 3.4], p.three.axisZ));
    };

    rebuildAxes();
    rebuildDynamicScene();

    const ro = new ResizeObserver(() => {
      const nw = Math.max(280, mount.clientWidth);
      const nh = Math.max(280, mount.clientHeight || height);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(mount);

    let rafId = 0;
    let lastTime = performance.now();
    const tmp = new THREE.Vector3();

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const td = targetDataRef.current;
      const st = animStateRef.current;
      const lerpAlpha = 1 - Math.exp(-8.5 * dt);

      const targetT2 = td.step >= 2 ? 1 : 0;
      const targetT3 = td.step >= 3 ? 1 : 0;
      const targetTNorm = td.normalize || td.step >= 4 ? 1 : 0;

      const moved =
        norm3(sub3(st.u1, td.u1)) > 1e-3 ||
        norm3(sub3(st.u2, td.u2)) > 1e-3 ||
        norm3(sub3(st.u3, td.u3)) > 1e-3 ||
        Math.abs(st.t2 - targetT2) > 1e-3 ||
        Math.abs(st.t3 - targetT3) > 1e-3 ||
        Math.abs(st.tNorm - targetTNorm) > 1e-3;

      if (moved) {
        st.u1 = lerp3(st.u1, td.u1, lerpAlpha);
        st.u2 = lerp3(st.u2, td.u2, lerpAlpha);
        st.u3 = lerp3(st.u3, td.u3, lerpAlpha);
        st.t2 = st.t2 + (targetT2 - st.t2) * lerpAlpha;
        st.t3 = st.t3 + (targetT3 - st.t3) * lerpAlpha;
        st.tNorm = st.tNorm + (targetTNorm - st.tNorm) * lerpAlpha;
        st.dirty = true;
      } else if (
        norm3(sub3(st.u1, td.u1)) > 1e-6 ||
        norm3(sub3(st.u2, td.u2)) > 1e-6 ||
        norm3(sub3(st.u3, td.u3)) > 1e-6 ||
        Math.abs(st.t2 - targetT2) > 1e-6 ||
        Math.abs(st.t3 - targetT3) > 1e-6 ||
        Math.abs(st.tNorm - targetTNorm) > 1e-6
      ) {
        st.u1 = td.u1;
        st.u2 = td.u2;
        st.u3 = td.u3;
        st.t2 = targetT2;
        st.t3 = targetT3;
        st.tNorm = targetTNorm;
        st.dirty = true;
      }

      if (st.dirty) {
        rebuildDynamicScene();
        st.dirty = false;
      }

      controls.update();
      renderer.render(scene, camera);

      const cw = mount.clientWidth;
      const ch = mount.clientHeight;
      for (const lbl of labelsAnchorsRef.current) {
        const el = labelElsRef.current[lbl.id];
        if (!el) continue;
        if (!lbl.visible) {
          el.style.opacity = '0';
          continue;
        }
        tmp.copy(toThree(lbl.pos)).project(camera);
        if (tmp.z > 1) {
          el.style.opacity = '0';
          continue;
        }
        el.textContent = lbl.text;
        el.style.color = lbl.color;
        el.style.opacity = '1';
        el.style.transform = `translate(-50%, -50%) translate(${((tmp.x * 0.5 + 0.5) * cw).toFixed(1)}px, ${((-tmp.y * 0.5 + 0.5) * ch).toFixed(1)}px)`;
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      disposeObject3D(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [height]);

  // Update theme-dependent scene background, grid, axes, and lighting cleanly on theme switch
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    scene.background = new THREE.Color(palette.three.bg);
    if (ambientRef.current) {
      ambientRef.current.intensity = palette.isDark ? 0.85 : 1.05;
    }
    if (gridRef.current) {
      scene.remove(gridRef.current);
      disposeObject3D(gridRef.current);
    }
    const grid = new THREE.GridHelper(7, 7, palette.three.gridCenter, palette.three.gridLines);
    scene.add(grid);
    gridRef.current = grid;

    if (axisGroupRef.current) {
      const axisGroup = axisGroupRef.current;
      while (axisGroup.children.length > 0) {
        const c = axisGroup.children[0];
        axisGroup.remove(c);
        disposeObject3D(c);
      }
      const mkAx = (a: Vec3, b: Vec3, col: number) =>
        new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([toThree(a), toThree(b)]),
          new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: 0.5 })
        );
      axisGroup.add(mkAx([-3.4, 0, 0], [3.4, 0, 0], palette.three.axisX));
      axisGroup.add(mkAx([0, -3.4, 0], [0, 3.4, 0], palette.three.axisY));
      axisGroup.add(mkAx([0, 0, -3.4], [0, 0, 3.4], palette.three.axisZ));
    }

    animStateRef.current.dirty = true;
  }, [palette]);

  return (
    <div
      className="relative w-full overflow-hidden"
      style={{ height, backgroundColor: palette.bg }}
    >
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
      {LABEL_IDS.map((id) => (
        <div
          key={id}
          ref={(el) => {
            labelElsRef.current[id] = el;
          }}
          style={{
            backgroundColor: palette.badgeBg,
            borderColor: palette.badgeBorder,
            color: palette.axisLabelText,
            opacity: 0,
          }}
          className="pointer-events-none absolute left-0 top-0 rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold shadow-sm transition-opacity duration-150"
        >
          {id}
        </div>
      ))}
    </div>
  );
};
