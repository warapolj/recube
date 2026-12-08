import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  invertMovesNxN,
  parseMovesNxN,
  type Axis3D,
  type ParsedMoveNxN,
} from "../../shared/cubing/moveParserNxN";

export interface ModernCube3DHandle {
  play: () => void;
  pause: () => void;
  togglePlay: () => void;
  jumpToStart: () => void;
  jumpToEnd: () => void;
  step: (direction: 1 | -1) => void;
  seek: (timelinePos: number) => void;
  zoomBy: (delta: number) => void;
  resetCamera: () => void;
}

export interface ModernCube3DProps {
  /** Cube order N for an NxNxN puzzle (2..7, default 3) */
  size?: number;
  setupAlg?: string;
  alg?: string;
  setupAnchor?: "start" | "end";
  tempoScale?: number;
  jumpToEnd?: boolean;
  onTimelineChange?: (info: {
    playing: boolean;
    atStart: boolean;
    atEnd: boolean;
    current: number;
    duration: number;
  }) => void;
}

// Rich, High-Contrast GAN / MoYu Speedcube Color Palette (matte-satin finish)
const FACE_COLORS = {
  U: 0xf1f5f9, // Crisp Pure White
  D: 0xf5c400, // Rich Speedcube Yellow
  F: 0x00b84c, // Vivid Emerald Green
  B: 0x0052e0, // Deep Cobalt Blue
  R: 0xd91c1c, // Saturated Crimson Red
  L: 0xff5e00, // Bright Speedcube Orange
} as const;

const CORE_COLOR = 0x111318; // Deep Obsidian Magnetic Core
const DEFAULT_AZIMUTH = (33 * Math.PI) / 180;
const DEFAULT_ELEVATION = (26 * Math.PI) / 180;
const DEFAULT_CAMERA_DISTANCE = 9.2;
const MIN_CAMERA_DISTANCE = 5.2;
const MAX_CAMERA_DISTANCE = 15.0;
const NORMALIZED_CUBE_SPAN = 3.0;

function createRoundedTileGeometry(unit: number): THREE.ExtrudeGeometry {
  const size = 0.84 * unit;
  const radius = 0.16 * unit;
  const depth = 0.02 * unit;
  const half = size / 2;
  const r = Math.min(radius, half - 0.005);
  const shape = new THREE.Shape();
  shape.moveTo(-half + r, -half);
  shape.lineTo(half - r, -half);
  shape.quadraticCurveTo(half, -half, half, -half + r);
  shape.lineTo(half, half - r);
  shape.quadraticCurveTo(half, half, half - r, half);
  shape.lineTo(-half + r, half);
  shape.quadraticCurveTo(-half, half, -half, half - r);
  shape.lineTo(-half, -half + r);
  shape.quadraticCurveTo(-half, -half, -half + r, -half);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.024 * unit,
    bevelSize: 0.022 * unit,
    bevelSegments: 3,
    curveSegments: 8,
  });
  geom.center();
  return geom;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

const AXIS_VECTORS: Record<Axis3D, THREE.Vector3> = {
  x: new THREE.Vector3(1, 0, 0),
  y: new THREE.Vector3(0, 1, 0),
  z: new THREE.Vector3(0, 0, 1),
};

interface CubieData {
  mesh: THREE.Group;
  homeIdx: [number, number, number];
  homePos: THREE.Vector3;
}

export const ModernCube3D = forwardRef<ModernCube3DHandle, ModernCube3DProps>(function ModernCube3D(
  {
    size = 3,
    setupAlg = "",
    alg = "",
    setupAnchor = "start",
    tempoScale = 1.5,
    jumpToEnd = false,
    onTimelineChange,
  },
  ref,
) {
  const n = Math.max(2, Math.min(7, Math.floor(size)));
  const hostRef = useRef<HTMLDivElement>(null);
  const onTimelineChangeRef = useRef(onTimelineChange);
  onTimelineChangeRef.current = onTimelineChange;

  const tempoScaleRef = useRef(tempoScale);
  tempoScaleRef.current = tempoScale;

  const { setupMoves, algMoves } = useMemo(() => {
    const parsedSetup = parseMovesNxN(setupAlg, n);
    const parsedAlg = parseMovesNxN(alg, n);
    if (setupAnchor === "end") {
      return {
        setupMoves: [...parsedSetup, ...invertMovesNxN(parsedAlg)],
        algMoves: parsedAlg,
      };
    }
    return {
      setupMoves: parsedSetup,
      algMoves: parsedAlg,
    };
  }, [setupAlg, alg, setupAnchor, n]);

  const setupMovesRef = useRef<ParsedMoveNxN[]>(setupMoves);
  const algMovesRef = useRef<ParsedMoveNxN[]>(algMoves);
  setupMovesRef.current = setupMoves;
  algMovesRef.current = algMoves;

  const stateRef = useRef({
    progress: jumpToEnd ? algMoves.length : 0,
    playing: false,
    playDir: 1 as 1 | -1,
    stopAtBoundary: null as number | null,
    azimuth: DEFAULT_AZIMUTH,
    elevation: DEFAULT_ELEVATION,
    targetAzimuth: DEFAULT_AZIMUTH,
    targetElevation: DEFAULT_ELEVATION,
    distance: DEFAULT_CAMERA_DISTANCE,
    targetDistance: DEFAULT_CAMERA_DISTANCE,
    needsCubeUpdate: true,
  });

  const emitTimeline = () => {
    const st = stateRef.current;
    const dur = algMovesRef.current.length;
    onTimelineChangeRef.current?.({
      playing: st.playing,
      atStart: st.progress <= 0.0001,
      atEnd: dur === 0 || st.progress >= dur - 0.0001,
      current: Math.round(st.progress * 1000),
      duration: dur * 1000,
    });
  };

  useEffect(() => {
    const st = stateRef.current;
    st.playing = false;
    st.stopAtBoundary = null;
    st.progress = jumpToEnd ? algMoves.length : 0;
    st.needsCubeUpdate = true;
    emitTimeline();
  }, [setupMoves, algMoves, jumpToEnd, n]);

  useImperativeHandle(
    ref,
    () => ({
      play() {
        const st = stateRef.current;
        const dur = algMovesRef.current.length;
        if (dur === 0) return;
        if (st.progress >= dur - 0.0001) {
          st.progress = 0;
          st.needsCubeUpdate = true;
        }
        st.playDir = 1;
        st.stopAtBoundary = null;
        st.playing = true;
        emitTimeline();
      },
      pause() {
        const st = stateRef.current;
        st.playing = false;
        st.stopAtBoundary = null;
        emitTimeline();
      },
      togglePlay() {
        const st = stateRef.current;
        if (st.playing) {
          st.playing = false;
          st.stopAtBoundary = null;
          emitTimeline();
        } else {
          const dur = algMovesRef.current.length;
          if (dur === 0) return;
          if (st.progress >= dur - 0.0001) {
            st.progress = 0;
            st.needsCubeUpdate = true;
          }
          st.playDir = 1;
          st.stopAtBoundary = null;
          st.playing = true;
          emitTimeline();
        }
      },
      jumpToStart() {
        const st = stateRef.current;
        st.playing = false;
        st.stopAtBoundary = null;
        st.progress = 0;
        st.needsCubeUpdate = true;
        emitTimeline();
      },
      jumpToEnd() {
        const st = stateRef.current;
        st.playing = false;
        st.stopAtBoundary = null;
        st.progress = algMovesRef.current.length;
        st.needsCubeUpdate = true;
        emitTimeline();
      },
      step(direction: 1 | -1) {
        const st = stateRef.current;
        const dur = algMovesRef.current.length;
        if (dur === 0) return;
        const target =
          direction === 1
            ? Math.min(dur, Math.floor(st.progress + 0.0001) + 1)
            : Math.max(0, Math.ceil(st.progress - 0.0001) - 1);
        if (Math.abs(target - st.progress) < 0.0001) return;
        st.playDir = direction;
        st.stopAtBoundary = target;
        st.playing = true;
        emitTimeline();
      },
      seek(timelineMs: number) {
        const st = stateRef.current;
        const dur = algMovesRef.current.length;
        st.playing = false;
        st.stopAtBoundary = null;
        st.progress = Math.max(0, Math.min(dur, timelineMs / 1000));
        st.needsCubeUpdate = true;
        emitTimeline();
      },
      zoomBy(delta: number) {
        const st = stateRef.current;
        st.targetDistance = Math.max(
          MIN_CAMERA_DISTANCE,
          Math.min(MAX_CAMERA_DISTANCE, st.targetDistance + delta),
        );
      },
      resetCamera() {
        const st = stateRef.current;
        st.targetAzimuth = DEFAULT_AZIMUTH;
        st.targetElevation = DEFAULT_ELEVATION;
        st.targetDistance = DEFAULT_CAMERA_DISTANCE;
      },
    }),
    [],
  );

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.88;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    canvas.style.cursor = "grab";
    canvas.style.touchAction = "none";
    host.innerHTML = "";
    host.appendChild(canvas);

    const scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmrem.dispose();

    // Soft, glare-free matte-satin studio lighting
    const hemi = new THREE.HemisphereLight(0xf8fafc, 0x27272a, 0.58);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 0.65);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe2e8f0, 0.2);
    fillLight.position.set(-6, 2, 4);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x34d399, 0.15);
    rimLight.position.set(-4, -5, -6);
    scene.add(rimLight);

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);

    // Build Normalized Rounded Stickerless NxNxN Cubies (total span = 3.0 world units)
    const unit = NORMALIZED_CUBE_SPAN / n;
    const halfOffset = (n - 1) / 2;

    const cubeGroup = new THREE.Group();
    scene.add(cubeGroup);

    const bodyGeom = new RoundedBoxGeometry(0.955 * unit, 0.955 * unit, 0.955 * unit, 4, 0.11 * unit);
    const tileGeom = createRoundedTileGeometry(unit);

    const bodyMat = new THREE.MeshStandardMaterial({
      color: CORE_COLOR,
      roughness: 0.45,
      metalness: 0.06,
    });

    const makeFaceMaterial = (color: number) =>
      new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.48,
        metalness: 0.0,
        clearcoat: 0.12,
        clearcoatRoughness: 0.45,
        reflectivity: 0.35,
        envMapIntensity: 0.15,
      });

    const faceMaterials: Record<keyof typeof FACE_COLORS, THREE.MeshPhysicalMaterial> = {
      U: makeFaceMaterial(FACE_COLORS.U),
      D: makeFaceMaterial(FACE_COLORS.D),
      F: makeFaceMaterial(FACE_COLORS.F),
      B: makeFaceMaterial(FACE_COLORS.B),
      R: makeFaceMaterial(FACE_COLORS.R),
      L: makeFaceMaterial(FACE_COLORS.L),
    };

    const cubies: CubieData[] = [];
    const tileOffset = 0.478 * unit;

    for (let ix = 0; ix < n; ix++) {
      for (let iy = 0; iy < n; iy++) {
        for (let iz = 0; iz < n; iz++) {
          // Only create outer shell cubies
          const isOuter =
            ix === 0 || ix === n - 1 || iy === 0 || iy === n - 1 || iz === 0 || iz === n - 1;
          if (!isOuter) continue;

          const cubie = new THREE.Group();
          const body = new THREE.Mesh(bodyGeom, bodyMat);
          cubie.add(body);

          if (iy === n - 1) {
            const tile = new THREE.Mesh(tileGeom, faceMaterials.U);
            tile.position.y = tileOffset;
            tile.rotation.x = -Math.PI / 2;
            cubie.add(tile);
          }
          if (iy === 0) {
            const tile = new THREE.Mesh(tileGeom, faceMaterials.D);
            tile.position.y = -tileOffset;
            tile.rotation.x = Math.PI / 2;
            cubie.add(tile);
          }
          if (iz === n - 1) {
            const tile = new THREE.Mesh(tileGeom, faceMaterials.F);
            tile.position.z = tileOffset;
            cubie.add(tile);
          }
          if (iz === 0) {
            const tile = new THREE.Mesh(tileGeom, faceMaterials.B);
            tile.position.z = -tileOffset;
            tile.rotation.y = Math.PI;
            cubie.add(tile);
          }
          if (ix === n - 1) {
            const tile = new THREE.Mesh(tileGeom, faceMaterials.R);
            tile.position.x = tileOffset;
            tile.rotation.y = Math.PI / 2;
            cubie.add(tile);
          }
          if (ix === 0) {
            const tile = new THREE.Mesh(tileGeom, faceMaterials.L);
            tile.position.x = -tileOffset;
            tile.rotation.y = -Math.PI / 2;
            cubie.add(tile);
          }

          cubeGroup.add(cubie);
          cubies.push({
            mesh: cubie,
            homeIdx: [ix, iy, iz],
            homePos: new THREE.Vector3(
              (ix - halfOffset) * unit,
              (iy - halfOffset) * unit,
              (iz - halfOffset) * unit,
            ),
          });
        }
      }
    }

    const tmpQuat = new THREE.Quaternion();
    const layerCoords = new Map<CubieData, [number, number, number]>();

    const applyMoveToCubies = (move: ParsedMoveNxN, fraction: number, snapCoords: boolean) => {
      const axisVec = AXIS_VECTORS[move.axis];
      const angle = move.angle * fraction;
      tmpQuat.setFromAxisAngle(axisVec, angle);

      const axisIdx = move.axis === "x" ? 0 : move.axis === "y" ? 1 : 2;
      for (const c of cubies) {
        const coords = layerCoords.get(c)!;
        if (!move.layers.includes(coords[axisIdx])) continue;

        c.mesh.position.applyQuaternion(tmpQuat);
        c.mesh.quaternion.premultiply(tmpQuat);

        if (snapCoords) {
          const nx = Math.max(0, Math.min(n - 1, Math.round(c.mesh.position.x / unit + halfOffset)));
          const ny = Math.max(0, Math.min(n - 1, Math.round(c.mesh.position.y / unit + halfOffset)));
          const nz = Math.max(0, Math.min(n - 1, Math.round(c.mesh.position.z / unit + halfOffset)));
          c.mesh.position.set(
            (nx - halfOffset) * unit,
            (ny - halfOffset) * unit,
            (nz - halfOffset) * unit,
          );
          coords[0] = nx;
          coords[1] = ny;
          coords[2] = nz;
        }
      }
    };

    const updateCubePose = (progress: number) => {
      for (const c of cubies) {
        c.mesh.position.copy(c.homePos);
        c.mesh.quaternion.identity();
        layerCoords.set(c, [c.homeIdx[0], c.homeIdx[1], c.homeIdx[2]]);
      }

      for (const mv of setupMovesRef.current) {
        applyMoveToCubies(mv, 1, true);
      }

      const moves = algMovesRef.current;
      const clamped = Math.max(0, Math.min(moves.length, progress));
      const fullCount = Math.floor(clamped);
      for (let i = 0; i < fullCount; i++) {
        applyMoveToCubies(moves[i], 1, true);
      }

      const frac = clamped - fullCount;
      if (frac > 0.0001 && fullCount < moves.length) {
        applyMoveToCubies(moves[fullCount], easeInOutCubic(frac), false);
      }
    };

    const syncSize = () => {
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(host);

    // Pointer Orbit + Pinch-to-Zoom + Wheel Zoom Controls
    const activePointers = new Map<number, { x: number; y: number }>();
    let lastPinchDist: number | null = null;

    const getPinchDistance = () => {
      const pts = Array.from(activePointers.values());
      if (pts.length < 2) return null;
      return Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
    };

    const onPointerDown = (e: PointerEvent) => {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      lastPinchDist = getPinchDistance();
      canvas.style.cursor = "grabbing";
      canvas.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      const prev = activePointers.get(e.pointerId);
      if (!prev) return;
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      const st = stateRef.current;
      if (activePointers.size >= 2) {
        const dist = getPinchDistance();
        if (dist !== null && lastPinchDist !== null) {
          const delta = (lastPinchDist - dist) * 0.025;
          st.targetDistance = Math.max(
            MIN_CAMERA_DISTANCE,
            Math.min(MAX_CAMERA_DISTANCE, st.targetDistance + delta),
          );
        }
        lastPinchDist = dist;
        return;
      }

      st.targetAzimuth -= dx * 0.011;
      st.targetElevation = Math.max(
        -Math.PI / 2 + 0.08,
        Math.min(Math.PI / 2 - 0.08, st.targetElevation + dy * 0.011),
      );
    };
    const onPointerUp = (e: PointerEvent) => {
      activePointers.delete(e.pointerId);
      lastPinchDist = getPinchDistance();
      if (activePointers.size === 0) {
        canvas.style.cursor = "grab";
      }
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const st = stateRef.current;
      const step = Math.sign(e.deltaY) * Math.min(1.2, Math.max(0.35, Math.abs(e.deltaY) * 0.008));
      st.targetDistance = Math.max(
        MIN_CAMERA_DISTANCE,
        Math.min(MAX_CAMERA_DISTANCE, st.targetDistance + step),
      );
    };
    const onDoubleClick = () => {
      stateRef.current.targetAzimuth = DEFAULT_AZIMUTH;
      stateRef.current.targetElevation = DEFAULT_ELEVATION;
      stateRef.current.targetDistance = DEFAULT_CAMERA_DISTANCE;
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    canvas.addEventListener("dblclick", onDoubleClick);

    let rafId = 0;
    let lastTs = performance.now();
    let lastEmitTs = 0;

    stateRef.current.needsCubeUpdate = true;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dtSec = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;

      const st = stateRef.current;
      const moves = algMovesRef.current;

      if (st.playing && moves.length > 0) {
        const curIdx = Math.min(
          moves.length - 1,
          Math.max(0, Math.floor(st.progress - (st.playDir < 0 ? 0.0001 : 0))),
        );
        const moveTurns = moves[curIdx]?.turns ?? 1;
        const baseMovesPerSec = moveTurns === 2 ? 2.0 : 2.6;
        const delta = dtSec * baseMovesPerSec * Math.max(0.25, tempoScaleRef.current) * st.playDir;
        st.progress += delta;
        st.needsCubeUpdate = true;

        let stopped = false;
        if (st.stopAtBoundary !== null) {
          if (
            (st.playDir === 1 && st.progress >= st.stopAtBoundary) ||
            (st.playDir === -1 && st.progress <= st.stopAtBoundary)
          ) {
            st.progress = st.stopAtBoundary;
            st.playing = false;
            st.stopAtBoundary = null;
            stopped = true;
          }
        } else if (st.progress >= moves.length) {
          st.progress = moves.length;
          st.playing = false;
          stopped = true;
        } else if (st.progress <= 0) {
          st.progress = 0;
          st.playing = false;
          stopped = true;
        }

        if (stopped || now - lastEmitTs > 32) {
          lastEmitTs = now;
          emitTimeline();
        }
      }

      if (st.needsCubeUpdate) {
        updateCubePose(st.progress);
        st.needsCubeUpdate = false;
      }

      const damp = 1 - Math.exp(-14 * dtSec);
      st.azimuth += (st.targetAzimuth - st.azimuth) * damp;
      st.elevation += (st.targetElevation - st.elevation) * damp;
      st.distance += (st.targetDistance - st.distance) * damp;

      const cosEl = Math.cos(st.elevation);
      const aspectBoost = camera.aspect < 1 ? 1 / Math.max(0.65, camera.aspect) : 1;
      const dist = st.distance * aspectBoost;
      camera.position.set(
        dist * cosEl * Math.sin(st.azimuth),
        dist * Math.sin(st.elevation),
        dist * cosEl * Math.cos(st.azimuth),
      );
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("dblclick", onDoubleClick);

      bodyGeom.dispose();
      tileGeom.dispose();
      bodyMat.dispose();
      Object.values(faceMaterials).forEach((m) => m.dispose());
      envRT.dispose();
      renderer.dispose();
      host.innerHTML = "";
    };
  }, [n]);

  return <div ref={hostRef} className="h-full w-full" data-modern-cube={`${n}x${n}x${n}`} />;
});
