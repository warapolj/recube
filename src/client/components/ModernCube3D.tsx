import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  invertMoves3x3,
  parseMoves3x3,
  type Axis3D,
  type ParsedMove3D,
} from "../../shared/cubing/moveParser3x3";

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

// Rich, High-Contrast GAN / MoYu Speedcube Color Palette (vivid under ACES Filmic lighting)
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

function createRoundedTileGeometry(size = 0.85, radius = 0.16, depth = 0.022): THREE.ExtrudeGeometry {
  const half = size / 2;
  const r = Math.min(radius, half - 0.01);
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
    bevelThickness: 0.026,
    bevelSize: 0.024,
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
  homePos: THREE.Vector3;
}

export const ModernCube3D = forwardRef<ModernCube3DHandle, ModernCube3DProps>(function ModernCube3D(
  {
    setupAlg = "",
    alg = "",
    setupAnchor = "start",
    tempoScale = 1.5,
    jumpToEnd = false,
    onTimelineChange,
  },
  ref,
) {
  const hostRef = useRef<HTMLDivElement>(null);
  const onTimelineChangeRef = useRef(onTimelineChange);
  onTimelineChangeRef.current = onTimelineChange;

  const tempoScaleRef = useRef(tempoScale);
  tempoScaleRef.current = tempoScale;

  const { setupMoves, algMoves } = useMemo(() => {
    const parsedSetup = parseMoves3x3(setupAlg);
    const parsedAlg = parseMoves3x3(alg);
    if (setupAnchor === "end") {
      // Cube starts in unsolved state so playing `alg` solves it
      return {
        setupMoves: [...parsedSetup, ...invertMoves3x3(parsedAlg)],
        algMoves: parsedAlg,
      };
    }
    return {
      setupMoves: parsedSetup,
      algMoves: parsedAlg,
    };
  }, [setupAlg, alg, setupAnchor]);

  const setupMovesRef = useRef<ParsedMove3D[]>(setupMoves);
  const algMovesRef = useRef<ParsedMove3D[]>(algMoves);
  setupMovesRef.current = setupMoves;
  algMovesRef.current = algMoves;

  // Mutable animation & camera state kept outside React renders for 60fps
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

  // Sync timeline when moves or jumpToEnd change
  useEffect(() => {
    const st = stateRef.current;
    st.playing = false;
    st.stopAtBoundary = null;
    st.progress = jumpToEnd ? algMoves.length : 0;
    st.needsCubeUpdate = true;
    emitTimeline();
  }, [setupMoves, algMoves, jumpToEnd]);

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
    renderer.toneMappingExposure = 0.96;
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

    // Soft Studio Environment Reflections for UV-Coated Clearcoat
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmrem.dispose();

    // Balanced 3-Point Studio Lighting (tuned to preserve rich, saturated sticker colors)
    const hemi = new THREE.HemisphereLight(0xf8fafc, 0x18181b, 0.38);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.05);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xe2e8f0, 0.25);
    fillLight.position.set(-6, 2, 4);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x34d399, 0.28);
    rimLight.position.set(-4, -5, -6);
    scene.add(rimLight);

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);

    // Build Rounded Stickerless 3x3x3 Cubies
    const cubeGroup = new THREE.Group();
    scene.add(cubeGroup);

    const bodyGeom = new RoundedBoxGeometry(0.955, 0.955, 0.955, 4, 0.11);
    const tileGeom = createRoundedTileGeometry(0.84, 0.16, 0.02);

    const bodyMat = new THREE.MeshStandardMaterial({
      color: CORE_COLOR,
      roughness: 0.42,
      metalness: 0.08,
    });

    const makeFaceMaterial = (color: number) =>
      new THREE.MeshPhysicalMaterial({
        color,
        roughness: 0.24,
        metalness: 0.0,
        clearcoat: 0.75,
        clearcoatRoughness: 0.14,
        reflectivity: 0.75,
        envMapIntensity: 0.42,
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
    const tileOffset = 0.478;

    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          if (x === 0 && y === 0 && z === 0) continue;
          const cubie = new THREE.Group();
          const body = new THREE.Mesh(bodyGeom, bodyMat);
          cubie.add(body);

          if (y === 1) {
            const tile = new THREE.Mesh(tileGeom, faceMaterials.U);
            tile.position.y = tileOffset;
            tile.rotation.x = -Math.PI / 2;
            cubie.add(tile);
          }
          if (y === -1) {
            const tile = new THREE.Mesh(tileGeom, faceMaterials.D);
            tile.position.y = -tileOffset;
            tile.rotation.x = Math.PI / 2;
            cubie.add(tile);
          }
          if (z === 1) {
            const tile = new THREE.Mesh(tileGeom, faceMaterials.F);
            tile.position.z = tileOffset;
            cubie.add(tile);
          }
          if (z === -1) {
            const tile = new THREE.Mesh(tileGeom, faceMaterials.B);
            tile.position.z = -tileOffset;
            tile.rotation.y = Math.PI;
            cubie.add(tile);
          }
          if (x === 1) {
            const tile = new THREE.Mesh(tileGeom, faceMaterials.R);
            tile.position.x = tileOffset;
            tile.rotation.y = Math.PI / 2;
            cubie.add(tile);
          }
          if (x === -1) {
            const tile = new THREE.Mesh(tileGeom, faceMaterials.L);
            tile.position.x = -tileOffset;
            tile.rotation.y = -Math.PI / 2;
            cubie.add(tile);
          }

          cubeGroup.add(cubie);
          cubies.push({
            mesh: cubie,
            homePos: new THREE.Vector3(x, y, z),
          });
        }
      }
    }

    // Reusable math scratch objects (zero per-frame allocations)
    const tmpQuat = new THREE.Quaternion();
    const layerCoords = new Map<CubieData, [number, number, number]>();

    const applyMoveToCubies = (move: ParsedMove3D, fraction: number, snapCoords: boolean) => {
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
          const nx = Math.round(c.mesh.position.x);
          const ny = Math.round(c.mesh.position.y);
          const nz = Math.round(c.mesh.position.z);
          c.mesh.position.set(nx, ny, nz);
          coords[0] = nx;
          coords[1] = ny;
          coords[2] = nz;
        }
      }
    };

    const updateCubePose = (progress: number) => {
      // 1. Reset to solved home pose
      for (const c of cubies) {
        c.mesh.position.copy(c.homePos);
        c.mesh.quaternion.identity();
        layerCoords.set(c, [c.homePos.x, c.homePos.y, c.homePos.z]);
      }

      // 2. Apply setup moves
      for (const mv of setupMovesRef.current) {
        applyMoveToCubies(mv, 1, true);
      }

      // 3. Apply completed alg moves
      const moves = algMovesRef.current;
      const clamped = Math.max(0, Math.min(moves.length, progress));
      const fullCount = Math.floor(clamped);
      for (let i = 0; i < fullCount; i++) {
        applyMoveToCubies(moves[i], 1, true);
      }

      // 4. Apply in-flight move with smooth cubic easing
      const frac = clamped - fullCount;
      if (frac > 0.0001 && fullCount < moves.length) {
        applyMoveToCubies(moves[fullCount], easeInOutCubic(frac), false);
      }
    };

    // ResizeObserver for crisp HiDPI sizing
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

    // Animation loop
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

      // Advance playback
      if (st.playing && moves.length > 0) {
        const curIdx = Math.min(
          moves.length - 1,
          Math.max(0, Math.floor(st.progress - (st.playDir < 0 ? 0.0001 : 0))),
        );
        const moveTurns = moves[curIdx]?.turns ?? 1;
        // ~2.6 moves/sec at 1.0x for 90° turns, slightly more time for 180° turns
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

      // Smooth damped camera orbit & zoom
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
  }, []);

  return <div ref={hostRef} className="h-full w-full" data-modern-cube="3x3x3" />;
});
