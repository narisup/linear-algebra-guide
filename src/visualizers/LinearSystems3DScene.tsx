import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CanvasPalette, useCanvasPalette } from '../theme/canvasPalette';
import {
  PRESETS_3D,
  PlaneEquation3D,
  System3DPreset,
  System3DPresetId,
} from './linearSystems3DData';

export { PRESETS_3D };
export type { PlaneEquation3D, System3DPreset, System3DPresetId };

type Vec3 = [number, number, number];

const BOX_HALF = 3.2;

// Standard right-handed math (x, y, z-up) -> Three.js (x, z, -y), det = +1
function toThree(v: Vec3): THREE.Vector3 {
  return new THREE.Vector3(v[0], v[2], -v[1]);
}

function disposeObject3D(obj: THREE.Object3D) {
  obj.traverse((child) => {
    const anyChild = child as THREE.Mesh & {
      geometry?: THREE.BufferGeometry;
      material?: THREE.Material | THREE.Material[];
    };
    if (anyChild.geometry) {
      anyChild.geometry.dispose();
    }
    const mat = anyChild.material;
    if (Array.isArray(mat)) {
      mat.forEach((m) => {
        disposeMaterialTextures(m);
        m.dispose();
      });
    } else if (mat) {
      disposeMaterialTextures(mat);
      mat.dispose();
    }
  });
}

function disposeMaterialTextures(mat: THREE.Material) {
  const rec = mat as unknown as Record<string, unknown>;
  for (const key of Object.keys(rec)) {
    const val = rec[key];
    if (val && typeof val === 'object' && 'isTexture' in val && (val as THREE.Texture).isTexture) {
      (val as THREE.Texture).dispose();
    }
  }
}

/**
 * Intersects plane ax + by + cz = d with the cube [-L, L]^3,
 * returning ordered polygon vertices in math coordinates.
 */
function clipPlaneToBox(coeffs: [number, number, number, number], L = BOX_HALF): Vec3[] {
  const [a, b, c, d] = coeffs;
  const nLen = Math.hypot(a, b, c);
  if (nLen < 1e-7) return [];

  const corners: Vec3[] = [
    [-L, -L, -L],
    [L, -L, -L],
    [L, L, -L],
    [-L, L, -L],
    [-L, -L, L],
    [L, -L, L],
    [L, L, L],
    [-L, L, L],
  ];
  const edges: [number, number][] = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ];

  const evalPlane = (p: Vec3) => a * p[0] + b * p[1] + c * p[2] - d;
  const rawPts: Vec3[] = [];

  for (const [i, j] of edges) {
    const p0 = corners[i];
    const p1 = corners[j];
    const f0 = evalPlane(p0);
    const f1 = evalPlane(p1);

    if (Math.abs(f0) < 1e-6) rawPts.push(p0);
    if (Math.abs(f1) < 1e-6) rawPts.push(p1);
    if (f0 * f1 < -1e-10) {
      const t = f0 / (f0 - f1);
      rawPts.push([
        p0[0] + t * (p1[0] - p0[0]),
        p0[1] + t * (p1[1] - p0[1]),
        p0[2] + t * (p1[2] - p0[2]),
      ]);
    }
  }

  // Deduplicate vertices
  const pts: Vec3[] = [];
  for (const p of rawPts) {
    const dup = pts.some(
      (q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 1e-4
    );
    if (!dup) pts.push(p);
  }
  if (pts.length < 3) return [];

  // Orthonormal basis (u, v) in the plane
  const nx = a / nLen;
  const ny = b / nLen;
  const nz = c / nLen;
  const ref: Vec3 = Math.abs(nx) < 0.8 ? [1, 0, 0] : [0, 1, 0];
  // u = normalize(ref x n)
  const ux0 = ref[1] * nz - ref[2] * ny;
  const uy0 = ref[2] * nx - ref[0] * nz;
  const uz0 = ref[0] * ny - ref[1] * nx;
  const uLen = Math.hypot(ux0, uy0, uz0);
  const u: Vec3 = [ux0 / uLen, uy0 / uLen, uz0 / uLen];
  // v = n x u
  const v: Vec3 = [
    ny * u[2] - nz * u[1],
    nz * u[0] - nx * u[2],
    nx * u[1] - ny * u[0],
  ];

  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length;
  const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  const cz = pts.reduce((s, p) => s + p[2], 0) / pts.length;

  pts.sort((pA, pB) => {
    const ax = (pA[0] - cx) * u[0] + (pA[1] - cy) * u[1] + (pA[2] - cz) * u[2];
    const ay = (pA[0] - cx) * v[0] + (pA[1] - cy) * v[1] + (pA[2] - cz) * v[2];
    const bx = (pB[0] - cx) * u[0] + (pB[1] - cy) * u[1] + (pB[2] - cz) * u[2];
    const by = (pB[0] - cx) * v[0] + (pB[1] - cy) * v[1] + (pB[2] - cz) * v[2];
    return Math.atan2(ay, ax) - Math.atan2(by, bx);
  });

  return pts;
}

/**
 * Clips parametric line p0 + t * dir to [-L, L]^3.
 */
function clipLineToBox(p0: Vec3, dir: Vec3, L = BOX_HALF): [Vec3, Vec3] | null {
  let tMin = -Infinity;
  let tMax = Infinity;
  for (let i = 0; i < 3; i++) {
    if (Math.abs(dir[i]) < 1e-8) {
      if (p0[i] < -L || p0[i] > L) return null;
    } else {
      let t1 = (-L - p0[i]) / dir[i];
      let t2 = (L - p0[i]) / dir[i];
      if (t1 > t2) [t1, t2] = [t2, t1];
      tMin = Math.max(tMin, t1);
      tMax = Math.min(tMax, t2);
      if (tMin > tMax) return null;
    }
  }
  return [
    [p0[0] + tMin * dir[0], p0[1] + tMin * dir[1], p0[2] + tMin * dir[2]],
    [p0[0] + tMax * dir[0], p0[1] + tMax * dir[1], p0[2] + tMax * dir[2]],
  ];
}

function createCylinderBetween(
  a: Vec3,
  b: Vec3,
  radius: number,
  colorHex: number,
  isDark: boolean,
  opacity = 1
): THREE.Mesh | null {
  const pA = toThree(a);
  const pB = toThree(b);
  const delta = pB.clone().sub(pA);
  const len = delta.length();
  if (len < 1e-4) return null;

  const geo = new THREE.CylinderGeometry(radius, radius, len, 14);
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: isDark ? 0.35 : 0.14,
    roughness: 0.3,
    transparent: opacity < 1,
    opacity,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.copy(pA).add(pB).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize());
  return mesh;
}

const AXIS_LABELS: { id: string; text: string; pos: Vec3 }[] = [
  { id: 'x', text: '+x₁', pos: [3.85, 0, 0] },
  { id: 'y', text: '+x₂', pos: [0, 3.85, 0] },
  { id: 'z', text: '+x₃', pos: [0, 0, 3.85] },
];

export interface LinearSystems3DSceneProps {
  preset: System3DPreset;
  height?: number;
  resetSignal?: number;
}

export const LinearSystems3DScene: React.FC<LinearSystems3DSceneProps> = ({
  preset,
  height = 350,
  resetSignal = 0,
}) => {
  const palette = useCanvasPalette();
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const gridRef = useRef<THREE.GridHelper | null>(null);
  const dynamicGroupRef = useRef<THREE.Group | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const labelElsRef = useRef<Record<string, HTMLDivElement | null>>({});
  const paletteRef = useRef<CanvasPalette>(palette);
  paletteRef.current = palette;

  const planeColors = useMemo(
    () => [palette.three.primary, palette.three.tertiary, palette.three.secondary],
    [palette.three.primary, palette.three.tertiary, palette.three.secondary]
  );

  // Initialize WebGLRenderer, Scene, Camera, OrbitControls once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const initialPalette = paletteRef.current;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(initialPalette.three.bg);
    sceneRef.current = scene;

    const w0 = container.clientWidth || 560;
    const h0 = container.clientHeight || height;
    const camera = new THREE.PerspectiveCamera(44, w0 / h0, 0.1, 100);
    camera.position.set(5.8, 4.4, 6.2);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w0, h0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enableZoom = true;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.65;
    controls.target.set(0, 0.2, 0);
    controlsRef.current = controls;

    const onControlsStart = () => {
      controls.autoRotate = false;
    };
    controls.addEventListener('start', onControlsStart);

    scene.add(new THREE.AmbientLight(0xffffff, 0.78));
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.85);
    dirLight.position.set(6, 10, 7);
    scene.add(dirLight);

    const grid = new THREE.GridHelper(
      7,
      7,
      initialPalette.three.gridCenter,
      initialPalette.three.gridLines
    );
    grid.position.y = -BOX_HALF;
    scene.add(grid);
    gridRef.current = grid;

    const dynGroup = new THREE.Group();
    scene.add(dynGroup);
    dynamicGroupRef.current = dynGroup;

    let rafId = 0;
    const tmp = new THREE.Vector3();
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);

      const cw = container.clientWidth;
      const ch = container.clientHeight;
      for (const ax of AXIS_LABELS) {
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
    animate();

    const ro = new ResizeObserver(() => {
      const nw = container.clientWidth || 560;
      const nh = container.clientHeight || height;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.removeEventListener('start', onControlsStart);
      controls.dispose();
      disposeObject3D(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [height]);

  // Reset camera & re-enable subtle auto-orbit when resetSignal increments
  useEffect(() => {
    if (resetSignal === 0) return;
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(5.8, 4.4, 6.2);
      controlsRef.current.target.set(0, 0.2, 0);
      controlsRef.current.autoRotate = true;
      controlsRef.current.update();
    }
  }, [resetSignal]);

  // Update theme background and grid cleanly
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    scene.background = new THREE.Color(palette.three.bg);
    if (gridRef.current) {
      scene.remove(gridRef.current);
      disposeObject3D(gridRef.current);
    }
    const grid = new THREE.GridHelper(7, 7, palette.three.gridCenter, palette.three.gridLines);
    grid.position.y = -BOX_HALF;
    scene.add(grid);
    gridRef.current = grid;
  }, [palette]);

  // Rebuild axes, 3 translucent planes, and solution highlights
  useEffect(() => {
    const group = dynamicGroupRef.current;
    if (!group) return;

    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
      disposeObject3D(child);
    }

    // Coordinate axes
    const makeAxis = (a: Vec3, b: Vec3, colorHex: number) =>
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([toThree(a), toThree(b)]),
        new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.55 })
      );
    group.add(makeAxis([-3.5, 0, 0], [3.5, 0, 0], palette.three.axisX));
    group.add(makeAxis([0, -3.5, 0], [0, 3.5, 0], palette.three.axisY));
    group.add(makeAxis([0, 0, -3.5], [0, 0, 3.5], palette.three.axisZ));

    // Render 3 clipped translucent planes with crisp borders
    preset.planes.forEach((plane, idx) => {
      const poly = clipPlaneToBox(plane.coeffs, BOX_HALF);
      if (poly.length < 3) return;

      const colorHex = planeColors[idx];
      const threePts = poly.map(toThree);

      // Fan triangulation from first vertex
      const positions: number[] = [];
      for (let i = 1; i < threePts.length - 1; i++) {
        positions.push(
          threePts[0].x, threePts[0].y, threePts[0].z,
          threePts[i].x, threePts[i].y, threePts[i].z,
          threePts[i + 1].x, threePts[i + 1].y, threePts[i + 1].z
        );
      }
      const planeGeo = new THREE.BufferGeometry();
      planeGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      planeGeo.computeVertexNormals();

      const planeMat = new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: palette.isDark ? 0.24 : 0.2,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const planeMesh = new THREE.Mesh(planeGeo, planeMat);
      planeMesh.renderOrder = idx + 1;
      group.add(planeMesh);

      const borderGeo = new THREE.BufferGeometry().setFromPoints(threePts);
      const borderMat = new THREE.LineBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: palette.isDark ? 0.78 : 0.82,
      });
      group.add(new THREE.LineLoop(borderGeo, borderMat));
    });

    // Highlight unique intersection point
    if (preset.id === 'unique' && preset.uniquePoint) {
      const ptThree = toThree(preset.uniquePoint);
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.17, 24, 24),
        new THREE.MeshStandardMaterial({
          color: palette.three.ok,
          emissive: palette.three.ok,
          emissiveIntensity: palette.isDark ? 0.5 : 0.22,
          roughness: 0.2,
        })
      );
      sphere.position.copy(ptThree);
      sphere.renderOrder = 10;
      group.add(sphere);

      // Subtle halo ring around the unique point
      const ringGeo = new THREE.RingGeometry(0.24, 0.31, 32);
      const ringMat = new THREE.MeshBasicMaterial({
        color: palette.three.ok,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.7,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.copy(ptThree);
      ring.rotation.x = -Math.PI / 2;
      group.add(ring);
    }

    // Highlight line of intersection
    if (preset.id === 'line' && preset.lineParam) {
      const seg = clipLineToBox(preset.lineParam.p0, preset.lineParam.dir, BOX_HALF);
      if (seg) {
        const cyl = createCylinderBetween(
          seg[0],
          seg[1],
          0.075,
          palette.three.ok,
          palette.isDark,
          0.95
        );
        if (cyl) {
          cyl.renderOrder = 10;
          group.add(cyl);
        }
      }
    }

    // Highlight pairwise parallel prism edges (no common intersection)
    if (preset.id === 'none' && preset.prismLines) {
      for (const pl of preset.prismLines) {
        const seg = clipLineToBox(pl.p0, pl.dir, BOX_HALF);
        if (!seg) continue;
        const cyl = createCylinderBetween(
          seg[0],
          seg[1],
          0.038,
          palette.three.err,
          palette.isDark,
          0.8
        );
        if (cyl) {
          cyl.renderOrder = 9;
          group.add(cyl);
        }
      }
    }
  }, [preset, palette, planeColors]);

  return (
    <div
      className="relative w-full overflow-hidden"
      style={{ height, backgroundColor: palette.bg }}
    >
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
      {/* Minimal projected axis labels only (no opaque HUD cards over 3D canvas) */}
      {AXIS_LABELS.map((ax) => (
        <div
          key={ax.id}
          ref={(el) => {
            labelElsRef.current[ax.id] = el;
          }}
          className="pointer-events-none absolute left-0 top-0 select-none font-mono text-[11px] font-semibold"
          style={{ color: palette.axisLabelText }}
        >
          {ax.text}
        </div>
      ))}
    </div>
  );
};
