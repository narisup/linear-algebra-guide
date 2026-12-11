import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { useCanvasPalette } from '../theme/canvasPalette';
import { Mat3, det3 } from './determinant3DMath';

export { det3 };
export type { Mat3 };

type Vec3 = [number, number, number];

// Standard right-handed math (x, y, z-up) -> Three.js (x, z, -y), det = +1
function toThree(v: Vec3): THREE.Vector3 {
  return new THREE.Vector3(v[0], v[2], -v[1]);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function disposeObject3D(obj: THREE.Object3D) {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const mat = mesh.material;
    if (Array.isArray(mat)) {
      mat.forEach((m) => disposeMaterial(m));
    } else if (mat) {
      disposeMaterial(mat);
    }
  });
}

function disposeMaterial(mat: THREE.Material) {
  const std = mat as THREE.MeshStandardMaterial;
  if (std.map) std.map.dispose();
  mat.dispose();
}

// 12 triangles (6 quads) for a parallelepiped defined by 8 corners
const FACE_TRIS: [number, number, number][] = [
  // Bottom (0, 1, 4, 2)
  [0, 2, 4],
  [0, 4, 1],
  // Top (3, 5, 7, 6)
  [3, 5, 7],
  [3, 7, 6],
  // Front (0, 1, 5, 3)
  [0, 1, 5],
  [0, 5, 3],
  // Back (2, 6, 7, 4)
  [2, 6, 7],
  [2, 7, 4],
  // Left (0, 3, 6, 2)
  [0, 3, 6],
  [0, 6, 2],
  // Right (1, 4, 7, 5)
  [1, 4, 7],
  [1, 7, 5],
];

const EDGE_PAIRS: [number, number][] = [
  [0, 1],
  [0, 2],
  [0, 3],
  [1, 4],
  [1, 5],
  [2, 4],
  [2, 6],
  [3, 5],
  [3, 6],
  [4, 7],
  [5, 7],
  [6, 7],
];

const AXIS_LABELS: { id: string; text: string; pos: Vec3 }[] = [
  { id: 'x', text: '+X', pos: [3.85, 0, 0] },
  { id: 'y', text: '+Y', pos: [0, 3.85, 0] },
  { id: 'z', text: '+Z', pos: [0, 0, 3.85] },
];

interface ArrowHandle {
  group: THREE.Group;
  inner: THREE.Group;
  shaft: THREE.Mesh;
  head: THREE.Mesh;
  mat: THREE.MeshStandardMaterial;
}

function makeArrowHandle(colorHex: number, isDark: boolean): ArrowHandle {
  const group = new THREE.Group();
  const inner = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: isDark ? 0.24 : 0.08,
    roughness: 0.35,
    metalness: 0.1,
  });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 1, 14), mat);
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.28, 16), mat);
  inner.add(shaft, head);
  group.add(inner);
  return { group, inner, shaft, head, mat };
}

function updateArrowHandle(handle: ArrowHandle, vec: Vec3) {
  const dirThree = toThree(vec);
  const len = dirThree.length();
  if (len < 1e-4) {
    handle.group.visible = false;
    return;
  }
  handle.group.visible = true;
  const headLen = Math.min(0.32, len * 0.28);
  const shaftLen = Math.max(0.005, len - headLen);

  handle.shaft.scale.set(1, shaftLen, 1);
  handle.shaft.position.y = shaftLen / 2;

  handle.head.scale.set(1, headLen / 0.28, 1);
  handle.head.position.y = shaftLen + headLen / 2;

  const up = new THREE.Vector3(0, 1, 0);
  const dirUnit = dirThree.clone().normalize();
  handle.inner.quaternion.setFromUnitVectors(up, dirUnit);
}

export interface DeterminantVolume3DSceneProps {
  matrix: Mat3;
  morphT: number;
  autoOrbit: boolean;
  onUserInteract: () => void;
  resetCameraSignal: number;
  height?: number;
}

export const DeterminantVolume3DScene: React.FC<DeterminantVolume3DSceneProps> = ({
  matrix,
  morphT,
  autoOrbit,
  onUserInteract,
  resetCameraSignal,
  height = 350,
}) => {
  const palette = useCanvasPalette();
  const mountRef = useRef<HTMLDivElement>(null);
  const labelElsRef = useRef<Record<string, HTMLDivElement | null>>({});

  // Live refs read by the animation loop
  const targetMatRef = useRef<Mat3>(matrix);
  const currMatRef = useRef<Mat3>([
    [...matrix[0]] as Vec3,
    [...matrix[1]] as Vec3,
    [...matrix[2]] as Vec3,
  ]);
  const targetTRef = useRef<number>(morphT);
  const currTRef = useRef<number>(morphT);
  const autoOrbitRef = useRef<boolean>(autoOrbit);
  const onUserInteractRef = useRef(onUserInteract);
  const paletteRef = useRef(palette);

  const sceneRef = useRef<THREE.Scene | null>(null);
  const gridRef = useRef<THREE.GridHelper | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const axesMatRef = useRef<{
    x: THREE.LineBasicMaterial;
    y: THREE.LineBasicMaterial;
    z: THREE.LineBasicMaterial;
  } | null>(null);
  const unitCubeMatRef = useRef<THREE.LineBasicMaterial | null>(null);
  const faceMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const edgeMatRef = useRef<THREE.LineBasicMaterial | null>(null);
  const arrowsRef = useRef<[ArrowHandle, ArrowHandle, ArrowHandle] | null>(null);

  targetMatRef.current = matrix;
  targetTRef.current = morphT;
  autoOrbitRef.current = autoOrbit;
  onUserInteractRef.current = onUserInteract;
  paletteRef.current = palette;

  // Mount Three.js scene once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const pal = paletteRef.current;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(pal.three.bg);
    sceneRef.current = scene;

    const w = container.clientWidth || 600;
    const camera = new THREE.PerspectiveCamera(44, w / height, 0.1, 100);
    camera.position.set(4.8, 3.8, 5.2);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.target.set(0.5, 0.5, -0.5);
    controls.autoRotate = autoOrbitRef.current;
    controls.autoRotateSpeed = 0.8;
    controlsRef.current = controls;

    const handleControlStart = () => {
      controls.autoRotate = false;
      onUserInteractRef.current();
    };
    controls.addEventListener('start', handleControlStart);

    scene.add(new THREE.AmbientLight(0xffffff, 0.78));
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.85);
    dirLight.position.set(6, 10, 6);
    scene.add(dirLight);

    const grid = new THREE.GridHelper(8, 8, pal.three.gridCenter, pal.three.gridLines);
    scene.add(grid);
    gridRef.current = grid;

    // Coordinate axes
    const mkAxis = (a: Vec3, b: Vec3, color: number) => {
      const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.45 });
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([toThree(a), toThree(b)]),
        mat
      );
      scene.add(line);
      return mat;
    };
    axesMatRef.current = {
      x: mkAxis([-3.6, 0, 0], [3.6, 0, 0], pal.three.axisX),
      y: mkAxis([0, -3.6, 0], [0, 3.6, 0], pal.three.axisY),
      z: mkAxis([0, 0, -3.6], [0, 0, 3.6], pal.three.axisZ),
    };

    // Reference unit cube [0,1]^3 wireframe
    const unitCorners = [
      toThree([0, 0, 0]),
      toThree([1, 0, 0]),
      toThree([0, 1, 0]),
      toThree([0, 0, 1]),
      toThree([1, 1, 0]),
      toThree([1, 0, 1]),
      toThree([0, 1, 1]),
      toThree([1, 1, 1]),
    ];
    const unitPts: THREE.Vector3[] = [];
    EDGE_PAIRS.forEach(([i, j]) => {
      unitPts.push(unitCorners[i], unitCorners[j]);
    });
    const unitCubeMat = new THREE.LineBasicMaterial({
      color: pal.three.metalLight,
      transparent: true,
      opacity: 0.48,
    });
    unitCubeMatRef.current = unitCubeMat;
    scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(unitPts), unitCubeMat));

    // Dynamic parallelepiped faces (36 vertices)
    const facePositions = new Float32Array(FACE_TRIS.length * 3 * 3);
    const faceGeom = new THREE.BufferGeometry();
    faceGeom.setAttribute('position', new THREE.BufferAttribute(facePositions, 3));
    const faceMat = new THREE.MeshBasicMaterial({
      color: pal.three.ok,
      transparent: true,
      opacity: pal.isDark ? 0.2 : 0.16,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    faceMatRef.current = faceMat;
    scene.add(new THREE.Mesh(faceGeom, faceMat));

    // Dynamic parallelepiped edges (24 vertices)
    const edgePositions = new Float32Array(EDGE_PAIRS.length * 2 * 3);
    const edgeGeom = new THREE.BufferGeometry();
    edgeGeom.setAttribute('position', new THREE.BufferAttribute(edgePositions, 3));
    const edgeMat = new THREE.LineBasicMaterial({
      color: pal.three.ok,
      transparent: true,
      opacity: 0.9,
    });
    edgeMatRef.current = edgeMat;
    scene.add(new THREE.LineSegments(edgeGeom, edgeMat));

    // 3 Basis column vectors
    const arrow1 = makeArrowHandle(pal.three.primary, pal.isDark);
    const arrow2 = makeArrowHandle(pal.three.tertiary, pal.isDark);
    const arrow3 = makeArrowHandle(pal.three.secondary, pal.isDark);
    scene.add(arrow1.group, arrow2.group, arrow3.group);
    arrowsRef.current = [arrow1, arrow2, arrow3];

    let rafId = 0;
    let lastTime = performance.now();
    const tmp = new THREE.Vector3();
    const cornerVecs = Array.from({ length: 8 }, () => new THREE.Vector3());

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const alpha = 1 - Math.exp(-11 * dt);
      const cm = currMatRef.current;
      const tm = targetMatRef.current;
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          cm[r][c] = Math.abs(cm[r][c] - tm[r][c]) < 1e-4 ? tm[r][c] : lerp(cm[r][c], tm[r][c], alpha);
        }
      }
      currTRef.current =
        Math.abs(currTRef.current - targetTRef.current) < 1e-4
          ? targetTRef.current
          : lerp(currTRef.current, targetTRef.current, alpha);

      const t = currTRef.current;
      const v1: Vec3 = [lerp(1, cm[0][0], t), lerp(0, cm[1][0], t), lerp(0, cm[2][0], t)];
      const v2: Vec3 = [lerp(0, cm[0][1], t), lerp(1, cm[1][1], t), lerp(0, cm[2][1], t)];
      const v3: Vec3 = [lerp(0, cm[0][2], t), lerp(0, cm[1][2], t), lerp(1, cm[2][2], t)];

      const morphedMat: Mat3 = [
        [v1[0], v2[0], v3[0]],
        [v1[1], v2[1], v3[1]],
        [v1[2], v2[2], v3[2]],
      ];
      const d = det3(morphedMat);
      const activePal = paletteRef.current;
      const toneHex =
        Math.abs(d) < 0.025
          ? activePal.three.secondary
          : d < 0
            ? activePal.three.err
            : activePal.three.ok;

      faceMat.color.setHex(toneHex);
      faceMat.opacity = Math.abs(d) < 0.025 ? 0.24 : activePal.isDark ? 0.2 : 0.16;
      edgeMat.color.setHex(toneHex);

      const t1 = toThree(v1);
      const t2 = toThree(v2);
      const t3 = toThree(v3);

      cornerVecs[0].set(0, 0, 0);
      cornerVecs[1].copy(t1);
      cornerVecs[2].copy(t2);
      cornerVecs[3].copy(t3);
      cornerVecs[4].copy(t1).add(t2);
      cornerVecs[5].copy(t1).add(t3);
      cornerVecs[6].copy(t2).add(t3);
      cornerVecs[7].copy(t1).add(t2).add(t3);

      let fIdx = 0;
      for (const [a, b, c] of FACE_TRIS) {
        const va = cornerVecs[a];
        const vb = cornerVecs[b];
        const vc = cornerVecs[c];
        facePositions[fIdx++] = va.x;
        facePositions[fIdx++] = va.y;
        facePositions[fIdx++] = va.z;
        facePositions[fIdx++] = vb.x;
        facePositions[fIdx++] = vb.y;
        facePositions[fIdx++] = vb.z;
        facePositions[fIdx++] = vc.x;
        facePositions[fIdx++] = vc.y;
        facePositions[fIdx++] = vc.z;
      }
      faceGeom.attributes.position.needsUpdate = true;

      let eIdx = 0;
      for (const [a, b] of EDGE_PAIRS) {
        const va = cornerVecs[a];
        const vb = cornerVecs[b];
        edgePositions[eIdx++] = va.x;
        edgePositions[eIdx++] = va.y;
        edgePositions[eIdx++] = va.z;
        edgePositions[eIdx++] = vb.x;
        edgePositions[eIdx++] = vb.y;
        edgePositions[eIdx++] = vb.z;
      }
      edgeGeom.attributes.position.needsUpdate = true;

      updateArrowHandle(arrow1, v1);
      updateArrowHandle(arrow2, v2);
      updateArrowHandle(arrow3, v3);

      controls.autoRotate = autoOrbitRef.current;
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

    rafId = requestAnimationFrame(animate);

    const ro = new ResizeObserver(() => {
      const nw = container.clientWidth || 600;
      camera.aspect = nw / height;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, height);
    });
    ro.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.removeEventListener('start', handleControlStart);
      controls.dispose();
      disposeObject3D(scene);
      renderer.dispose();
      container.innerHTML = '';
    };
  }, [height]);

  // Update theme colors cleanly on palette switch
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    scene.background = new THREE.Color(palette.three.bg);

    if (gridRef.current) {
      scene.remove(gridRef.current);
      disposeObject3D(gridRef.current);
    }
    const grid = new THREE.GridHelper(8, 8, palette.three.gridCenter, palette.three.gridLines);
    scene.add(grid);
    gridRef.current = grid;

    if (axesMatRef.current) {
      axesMatRef.current.x.color.setHex(palette.three.axisX);
      axesMatRef.current.y.color.setHex(palette.three.axisY);
      axesMatRef.current.z.color.setHex(palette.three.axisZ);
    }
    if (unitCubeMatRef.current) {
      unitCubeMatRef.current.color.setHex(palette.three.metalLight);
    }
    if (arrowsRef.current) {
      const [a1, a2, a3] = arrowsRef.current;
      const colors = [palette.three.primary, palette.three.tertiary, palette.three.secondary];
      [a1, a2, a3].forEach((arr, idx) => {
        arr.mat.color.setHex(colors[idx]);
        arr.mat.emissive.setHex(colors[idx]);
        arr.mat.emissiveIntensity = palette.isDark ? 0.24 : 0.08;
      });
    }
  }, [palette]);

  // Reset camera on demand
  useEffect(() => {
    if (resetCameraSignal === 0) return;
    cameraRef.current?.position.set(4.8, 3.8, 5.2);
    controlsRef.current?.target.set(0.5, 0.5, -0.5);
    controlsRef.current?.update();
  }, [resetCameraSignal]);

  return (
    <div
      className="relative w-full select-none overflow-hidden"
      style={{ height, backgroundColor: palette.bg }}
    >
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {AXIS_LABELS.map((ax) => (
          <div
            key={ax.id}
            ref={(el) => {
              labelElsRef.current[ax.id] = el;
            }}
            className="absolute left-0 top-0 font-mono text-[10px] font-semibold"
            style={{ color: ax.id === 'z' ? palette.text : palette.textMuted }}
          >
            {ax.text}
          </div>
        ))}
      </div>
    </div>
  );
};
