import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Compass, RotateCcw } from 'lucide-react';
import { DockedTelemetryBar, TelemetryItem } from '../components/CanvasHUD';
import { MathTex } from '../components/MathTex';
import { useCanvasPalette } from '../theme/canvasPalette';
import { VisualizerGuidedProps } from '../types/curriculum';
import { toFraction, toLatexFraction } from './canvasUtils';

type Vec3 = [number, number, number];

function toThree(v: Vec3): THREE.Vector3 {
  return new THREE.Vector3(v[0], v[2], -v[1]);
}

function cross3(u: Vec3, v: Vec3): Vec3 {
  return [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
}

function det3Cols(a: Vec3, b: Vec3, c: Vec3): number {
  return (
    a[0] * (b[1] * c[2] - b[2] * c[1]) -
    b[0] * (a[1] * c[2] - a[2] * c[1]) +
    c[0] * (a[1] * b[2] - a[2] * b[1])
  );
}

function createArrowMesh(vec: Vec3, colorHex: number, radius = 0.055): THREE.Group {
  const group = new THREE.Group();
  const dirThree = toThree(vec);
  const len = dirThree.length();
  if (len < 1e-4) return group;
  const headLen = Math.min(0.42, len * 0.28);
  const shaftLen = Math.max(0.01, len - headLen);
  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.22,
    roughness: 0.35,
  });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, shaftLen, 14), mat);
  shaft.position.y = shaftLen / 2;
  const head = new THREE.Mesh(new THREE.ConeGeometry(radius * 2.4, headLen, 16), mat);
  head.position.y = shaftLen + headLen / 2;
  const inner = new THREE.Group();
  inner.add(shaft, head);
  inner.quaternion.copy(
    new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dirThree.clone().normalize())
  );
  group.add(inner);
  return group;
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

const AXIS_LABELS: { id: string; text: string; pos: Vec3 }[] = [
  { id: 'x', text: '+X', pos: [3.8, 0, 0] },
  { id: 'y', text: '+Y', pos: [0, 3.8, 0] },
  { id: 'z', text: '+Z', pos: [0, 0, 3.8] },
];

export const SpanIndependence3DVisualizer: React.FC<VisualizerGuidedProps> = ({
  mode = 'sandbox',
  walkthroughStep = 0,
  lectureId,
}) => {
  const palette = useCanvasPalette();
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const gridRef = useRef<THREE.GridHelper | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const dynamicGroupRef = useRef<THREE.Group | null>(null);
  const labelElsRef = useRef<Record<string, HTMLDivElement | null>>({});

  const [v1, setV1] = useState<Vec3>([2, 0, 0.5]);
  const [v2, setV2] = useState<Vec3>([0, 2, 0.5]);
  const [v3, setV3] = useState<Vec3>([0.5, 0.5, 2.2]);
  const [collapseToPlane, setCollapseToPlane] = useState(false);
  const [hookCollapsed, setHookCollapsed] = useState(false);
  const [discoveryPreset, setDiscoveryPreset] = useState<'indep' | 'coplanar' | 'collinear'>('indep');

  const isLesson44 = lectureId === 'lec-post-2';

  const eff = useMemo<{ a: Vec3; b: Vec3; c: Vec3; thirdLabel: string; note?: string }>(() => {
    if (mode === 'hook') {
      return hookCollapsed
        ? {
            a: [2, 0, 0.4],
            b: [0, 2, 0.4],
            c: [1.2, 1.4, 0.52],
            thirdLabel: 'v₃ = 0.6v₁ + 0.7v₂ (Coplanar)',
          }
        : {
            a: [2, 0, 0.4],
            b: [0, 2, 0.4],
            c: [0.5, 0.5, 2.2],
            thirdLabel: 'v₃ (Independent)',
          };
    }
    if (mode === 'discovery') {
      if (discoveryPreset === 'coplanar') {
        return {
          a: [2, 0, 0.3],
          b: [0, 2, 0.3],
          c: [1.4, 1.2, 0.39],
          thirdLabel: 'v₃ ∈ span{v₁, v₂}',
          note: 'det = 0: v₃ lies inside the plane spanned by v₁ and v₂ (dim = 2).',
        };
      }
      if (discoveryPreset === 'collinear') {
        return {
          a: [1.8, 0.9, 0.6],
          b: [-1.2, -0.6, -0.4],
          c: [2.4, 1.2, 0.8],
          thirdLabel: 'v₃ = (4/3)v₁',
          note: 'All three vectors lie on one 1D line through the origin (dim = 1).',
        };
      }
      return {
        a: [2, 0, 0.4],
        b: [0, 2, 0.4],
        c: [0.4, 0.4, 2.2],
        thirdLabel: 'v₃ (Out of plane)',
        note: 'det ≠ 0: 3 independent vectors span all of ℝ³ (dim = 3).',
      };
    }
    if (mode === 'walkthrough') {
      if (isLesson44) {
        // Lesson 4.4 Ex 1: v1=(1,-2,3), v2=(5,6,-1), v3=(3,2,1) scaled for clean 3D view
        const baseA: Vec3 = [0.6, -1.2, 1.8];
        const baseB: Vec3 = [2.0, 2.4, -0.4];
        const baseC: Vec3 = [1.5, 1.0, 0.5];
        return {
          a: baseA,
          b: baseB,
          c: baseC,
          thirdLabel: walkthroughStep >= 2 ? 'v₃ = ½v₁ + ½v₂ (Dependent)' : 'v₃',
        };
      }
      // Lesson 4.3 Ex 1: b=(1,-8,5) outside plane vs b2=(1,0,1) inside plane
      return {
        a: [1, 1, 2],
        b: [1, 0, 1],
        c: walkthroughStep >= 2 ? [1, 0, 1] : [0.4, -2.6, 1.6],
        thirdLabel: walkthroughStep >= 2 ? 'b₂ ∈ span{v₁, v₂}' : 'b ∉ span{v₁, v₂}',
      };
    }
    if (mode === 'walkthrough2') {
      if (isLesson44) {
        // Lesson 4.4 Ex 2: coord vectors of p1=1-x, p2=5+3x-2x^2, p3=1+3x-x^2 -> coplanar
        return {
          a: [1, -1, 0],
          b: [2.5, 1.5, -1],
          c: [1, 3, -1],
          thirdLabel: walkthroughStep >= 1 ? '3p₁ − p₂ + 2p₃ = 0' : 'p₃',
        };
      }
      // Lesson 4.3 Ex 2: polynomial coords in R^3
      return {
        a: [1, 0, 1],
        b: [2, -1, 0],
        c: walkthroughStep >= 2 ? [2, 1, 2] : [1.8, 0.5, 2.2],
        thirdLabel: walkthroughStep >= 2 ? 'q̃ ∈ span' : 'q ∉ span',
      };
    }
    const effectiveC: Vec3 = collapseToPlane
      ? [0.6 * v1[0] + 0.7 * v2[0], 0.6 * v1[1] + 0.7 * v2[1], 0.6 * v1[2] + 0.7 * v2[2]]
      : v3;
    return { a: v1, b: v2, c: effectiveC, thirdLabel: collapseToPlane ? 'v₃ (Coplanar)' : 'v₃' };
  }, [mode, hookCollapsed, discoveryPreset, isLesson44, walkthroughStep, v1, v2, v3, collapseToPlane]);

  const det = det3Cols(eff.a, eff.b, eff.c);
  const nVec = cross3(eff.a, eff.b);
  const nNorm = Math.hypot(nVec[0], nVec[1], nVec[2]);
  const isIndependent = Math.abs(det) > 0.05;
  const isCollinear12 = nNorm < 0.05;
  const spanDesc = isIndependent
    ? 'dim = 3 · Full ℝ³'
    : !isCollinear12
    ? 'dim = 2 · Plane through 0'
    : 'dim = 1 · Line through 0';

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(palette.three.bg);
    sceneRef.current = scene;

    const w = container.clientWidth || 600;
    const h = 350;
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
    camera.position.set(5.4, 4.2, 5.8);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.target.set(0, 0.4, 0);
    controlsRef.current = controls;

    scene.add(new THREE.AmbientLight(0xffffff, 0.72));
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.85);
    dirLight.position.set(6, 10, 6);
    scene.add(dirLight);

    const grid = new THREE.GridHelper(8, 8, palette.three.gridCenter, palette.three.gridLines);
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
      const nw = container.clientWidth || 600;
      camera.aspect = nw / h;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, h);
    });
    ro.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      controls.dispose();
      disposeObject3D(scene);
      renderer.dispose();
    };
  }, []);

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
    const group = dynamicGroupRef.current;
    if (!group) return;
    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
      disposeObject3D(child);
    }

    const mkAx = (a: Vec3, b: Vec3, c: number) =>
      new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([toThree(a), toThree(b)]),
        new THREE.LineBasicMaterial({ color: c, transparent: true, opacity: 0.5 })
      );
    group.add(mkAx([-3.6, 0, 0], [3.6, 0, 0], palette.three.axisX));
    group.add(mkAx([0, -3.6, 0], [0, 3.6, 0], palette.three.axisY));
    group.add(mkAx([0, 0, -3.6], [0, 0, 3.6], palette.three.axisZ));

    group.add(createArrowMesh(eff.a, palette.three.tertiary, 0.06));
    group.add(createArrowMesh(eff.b, mode !== 'sandbox' ? palette.three.tertiary : palette.three.secondary, 0.06));
    group.add(
      createArrowMesh(
        eff.c,
        mode !== 'sandbox' ? palette.three.secondary : isIndependent ? palette.three.ok : palette.three.err,
        0.06
      )
    );

    if (!isCollinear12) {
      const planeGeom = new THREE.PlaneGeometry(5.6, 5.6);
      const planeMat = new THREE.MeshBasicMaterial({
        color: mode !== 'sandbox' ? palette.three.tertiary : isIndependent ? palette.three.tertiary : palette.three.err,
        transparent: true,
        opacity: mode !== 'sandbox' ? 0.16 : isIndependent ? 0.14 : 0.24,
        side: THREE.DoubleSide,
      });
      const planeMesh = new THREE.Mesh(planeGeom, planeMat);
      const nThree = toThree(nVec).normalize();
      planeMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), nThree);
      group.add(planeMesh);
    }

    if (isIndependent) {
      const aT = toThree(eff.a);
      const bT = toThree(eff.b);
      const cT = toThree(eff.c);
      const pts: THREE.Vector3[] = [];
      const corners = [
        new THREE.Vector3(0, 0, 0),
        aT,
        bT,
        cT,
        aT.clone().add(bT),
        aT.clone().add(cT),
        bT.clone().add(cT),
        aT.clone().add(bT).add(cT),
      ];
      const edges: [number, number][] = [
        [0, 1], [0, 2], [0, 3],
        [1, 4], [1, 5],
        [2, 4], [2, 6],
        [3, 5], [3, 6],
        [4, 7], [5, 7], [6, 7],
      ];
      edges.forEach(([i, j]) => {
        pts.push(corners[i], corners[j]);
      });
      group.add(
        new THREE.LineSegments(
          new THREE.BufferGeometry().setFromPoints(pts),
          new THREE.LineBasicMaterial({
            color: mode !== 'sandbox' ? palette.three.secondary : palette.three.ok,
            transparent: true,
            opacity: 0.45,
          })
        )
      );
    }
  }, [eff, isIndependent, isCollinear12, nVec, palette, mode]);

  const hudItems: TelemetryItem[] = [
    { label: 'det(A)', value: toFraction(det), tone: isIndependent ? 'ok' : 'err' },
    { label: 'span(S)', value: spanDesc, tone: isIndependent ? 'tertiary' : 'err' },
  ];

  const snapEdgeOn = () => {
    if (!isCollinear12 && cameraRef.current && controlsRef.current) {
      const dir = toThree(eff.a).clone().normalize().multiplyScalar(6.6);
      cameraRef.current.position.set(dir.x, Math.max(0.4, dir.y), dir.z);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  };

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
              v₁, v₂ (base plane)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{ backgroundColor: palette.secondary }}
              />
              {hookCollapsed ? 'v₃ (in plane)' : 'v₃ (out of plane)'}
            </span>
          </div>
          <div className="flex items-center gap-3 text-[11px]">
            <button
              type="button"
              onClick={() => setHookCollapsed((h) => !h)}
              className="font-semibold hover:underline"
              style={{ color: palette.secondary }}
            >
              {hookCollapsed ? 'Lift v₃ out of plane' : 'Collapse v₃ into plane'}
            </button>
            <button
              type="button"
              onClick={() => {
                cameraRef.current?.position.set(5.4, 4.2, 5.8);
                controlsRef.current?.target.set(0, 0.4, 0);
                controlsRef.current?.update();
              }}
              className="inline-flex items-center gap-1 hover:underline"
              style={{ color: palette.textMuted }}
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          </div>
        </div>

        <div className="relative h-[310px] w-full" style={{ backgroundColor: palette.bg }}>
          <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
          {AXIS_LABELS.map((ax) => (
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

  if (mode !== 'sandbox') {
    return (
      <div style={{ backgroundColor: palette.surface, color: palette.text }}>
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs">
          <div className="flex items-center gap-4 text-[11px]" style={{ color: palette.textMuted }}>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.tertiary }} />
              v₁, v₂
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: palette.secondary }} />
              {eff.thirdLabel}
            </span>
          </div>
          <div className="flex items-center gap-3 text-[11px]" style={{ color: palette.textMuted }}>
            <button type="button" onClick={snapEdgeOn} className="inline-flex items-center gap-1 hover:underline">
              <Compass className="h-3 w-3" /> Edge-On
            </button>
            <button
              type="button"
              onClick={() => {
                cameraRef.current?.position.set(5.4, 4.2, 5.8);
                controlsRef.current?.target.set(0, 0.4, 0);
                controlsRef.current?.update();
              }}
              className="inline-flex items-center gap-1 hover:underline"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          </div>
        </div>

        <div className="relative h-[350px] w-full" style={{ backgroundColor: palette.bg }}>
          <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
          {AXIS_LABELS.map((ax) => (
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

        <div className="border-t px-4 py-2.5 text-xs" style={{ borderColor: palette.border }}>
          <MathTex
            tex={String.raw`\det([\mathbf{v}_1\;\mathbf{v}_2\;\mathbf{v}_3]) = ${toLatexFraction(det)} \implies ${
              isIndependent
                ? String.raw`\text{Independent (fills all }\mathbb{R}^3\text{)}`
                : String.raw`\text{Dependent (}\mathbf{v}_3 \text{ lies inside } \operatorname{span}\{\mathbf{v}_1,\mathbf{v}_2\}\text{)}`
            }`}
            block
          />
        </div>

        {mode === 'discovery' && (
          <div
            className="flex flex-wrap items-center justify-between gap-2 border-t px-3.5 py-2.5 text-xs"
            style={{ borderColor: palette.border }}
          >
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'indep', label: 'Independent Trio (ℝ³)' },
                  { id: 'coplanar', label: 'Coplanar (2D Plane)' },
                  { id: 'collinear', label: 'Collinear (1D Line)' },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setDiscoveryPreset(p.id)}
                  className="rounded-md border px-2.5 py-1 text-[11px] font-semibold transition"
                  style={
                    discoveryPreset === p.id
                      ? {
                          backgroundColor: palette.primaryFill,
                          borderColor: palette.primary,
                          color: palette.primary,
                        }
                      : {
                          backgroundColor: palette.surface,
                          borderColor: palette.border,
                          color: palette.textMuted,
                        }
                  }
                >
                  {p.label}
                </button>
              ))}
            </div>
            <span className="text-[11px]" style={{ color: palette.textMuted }}>
              {eff.note}
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ backgroundColor: palette.surface, color: palette.text }}>
      <DockedTelemetryBar
        title="3D Span & Linear Independence"
        badge={{
          text: isIndependent ? 'INDEPENDENT' : 'DEPENDENT',
          tone: isIndependent ? 'ok' : 'err',
        }}
        items={hudItems}
        rightSlot={
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={snapEdgeOn}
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
                cameraRef.current?.position.set(5.4, 4.2, 5.8);
                controlsRef.current?.target.set(0, 0.4, 0);
                controlsRef.current?.update();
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

      <div className="relative h-[350px] w-full" style={{ backgroundColor: palette.bg }}>
        <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
        {AXIS_LABELS.map((ax) => (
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
        className="flex flex-wrap items-center justify-between gap-2 border-t px-3.5 py-2 text-[11px]"
        style={{ backgroundColor: palette.badgeBg, borderColor: palette.border, color: palette.textMuted }}
      >
        <div className="flex flex-wrap items-center gap-3">
          <span style={{ color: palette.tertiary }}>■ v₁</span>
          <span style={{ color: palette.secondary }}>■ v₂</span>
          <span style={{ color: isIndependent ? palette.ok : palette.err }}>■ {eff.thirdLabel}</span>
        </div>
        <span>Drag to orbit 3D</span>
      </div>

      <div
        className="border-t px-4 py-2.5 text-xs"
        style={{ backgroundColor: palette.surface, borderColor: palette.border }}
      >
        <MathTex
          tex={String.raw`\det([\mathbf{v}_1\;\mathbf{v}_2\;\mathbf{v}_3]) = ${toLatexFraction(det)} \implies ${
            isIndependent
              ? String.raw`\text{Independent (fills all }\mathbb{R}^3\text{)}`
              : String.raw`\text{Dependent (}\mathbf{v}_3 \text{ lies inside } \operatorname{span}\{\mathbf{v}_1,\mathbf{v}_2\}\text{)}`
          }`}
          block
        />
      </div>

      <div
        className="flex flex-wrap items-center justify-between gap-2 border-t p-3.5 text-xs"
        style={{ backgroundColor: palette.badgeBg, borderColor: palette.border }}
      >
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCollapseToPlane((c) => !c)}
              className="rounded-md border px-3 py-1.5 font-semibold transition"
              style={
                collapseToPlane
                  ? {
                      backgroundColor: palette.errFill,
                      borderColor: palette.err,
                      color: palette.err,
                    }
                  : {
                      backgroundColor: palette.okFill,
                      borderColor: palette.ok,
                      color: palette.ok,
                    }
              }
            >
              {collapseToPlane
                ? 'Un-collapse v₃ Back Out of Plane'
                : 'Collapse v₃ Into Plane (0.6v₁ + 0.7v₂)'}
            </button>
            <button
              type="button"
              onClick={() => {
                setCollapseToPlane(false);
                setV1([2, 0, 0]);
                setV2([0, 2, 0]);
                setV3([0, 0, 2]);
              }}
              className="rounded-md border px-2.5 py-1.5 text-[11px]"
              style={{
                backgroundColor: palette.surface,
                borderColor: palette.borderStrong,
                color: palette.text,
              }}
            >
              Orthogonal Basis
            </button>
            <button
              type="button"
              onClick={() => {
                setCollapseToPlane(false);
                setV1([2, 0, 0.5]);
                setV2([0, 2, 0.5]);
                setV3([0.5, 0.5, 2.2]);
              }}
              className="rounded-md border px-2.5 py-1.5 text-[11px]"
              style={{
                backgroundColor: palette.surface,
                borderColor: palette.borderStrong,
                color: palette.text,
              }}
            >
              Skewed Basis
            </button>
          </div>

          <label className="flex items-center gap-2 text-[11px]" style={{ color: palette.textMuted }}>
            <span>v₃ z-height: {toFraction(eff.c[2])}</span>
            <input
              type="range"
              min={-2.5}
              max={2.5}
              step={0.25}
              disabled={collapseToPlane}
              value={v3[2]}
              onChange={(e) => setV3([v3[0], v3[1], parseFloat(e.target.value)])}
            />
          </label>
        </div>
    </div>
  );
};
