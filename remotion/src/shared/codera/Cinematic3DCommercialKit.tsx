import React, { useEffect, useMemo } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import { CODERA_COLORS } from '../brandTheme';
import { hexToRgba } from '../studioConfig';
import { computeImpactShake, computeSpeedRamp, createSeededRng } from './Physics3D';

/**
 * CODERA Studio — Cinematic 3D Commercial Rendering, PBR Materials & Camera Kit
 *
 * Reusable default visual engine for commercial-grade 3D animations:
 *  - Real procedural Studio Softbox PMREM reflection environment
 *  - Physically Based Materials (PBR) with micro-surface imperfection roughness/bump maps
 *  - Beveled / rounded 3D product geometry builders (zero raw sharp primitives)
 *  - Professional 3D camera choreography (macro close-up, orbital reveal, dolly-in/out,
 *    dynamic tracking, low-angle hero, overhead flatlay, speed-ramp push)
 *  - Three-point studio softbox lighting + cinematic rim light + reflective ground plane
 *  - True 3D atmospheric depth particles & subtle optical bloom / rack-focus vignette
 */

export type CinematicCameraMode =
  | 'macro-closeup'
  | 'orbital-reveal'
  | 'dolly-in'
  | 'dolly-out'
  | 'dynamic-tracking'
  | 'low-angle-hero'
  | 'overhead-flatlay'
  | 'speed-ramp-push';

export type LightingPreset =
  | 'studio-clean'
  | 'dramatic-rim'
  | 'warm-tungsten'
  | 'cyber-teal'
  | 'moody-contrast';

export type PbrMaterialPreset =
  | 'brushedMetal'
  | 'polishedChrome'
  | 'anodizedTitanium'
  | 'opticalGlass'
  | 'mattePolycarbonate'
  | 'glossyCeramic'
  | 'darkLiquid'
  | 'coderaTealMetal';

export interface PbrMaterialSpec {
  color: string;
  metalness: number;
  roughness: number;
  clearcoat?: number;
  clearcoatRoughness?: number;
  transmission?: number;
  ior?: number;
  thickness?: number;
  envMapIntensity?: number;
  reflectivity?: number;
}

export const PBR_MATERIAL_PRESETS: Record<PbrMaterialPreset, PbrMaterialSpec> = {
  brushedMetal: {
    color: '#B8C5D0',
    metalness: 0.92,
    roughness: 0.24,
    clearcoat: 0.22,
    clearcoatRoughness: 0.3,
    envMapIntensity: 1.45,
  },
  polishedChrome: {
    color: '#E6EEF2',
    metalness: 1.0,
    roughness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.75,
  },
  anodizedTitanium: {
    color: '#2B3A42',
    metalness: 0.84,
    roughness: 0.32,
    clearcoat: 0.18,
    clearcoatRoughness: 0.4,
    envMapIntensity: 1.3,
  },
  opticalGlass: {
    color: '#E8F7FA',
    metalness: 0.04,
    roughness: 0.06,
    transmission: 0.88,
    ior: 1.52,
    thickness: 1.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    envMapIntensity: 1.65,
  },
  mattePolycarbonate: {
    color: '#1C2A32',
    metalness: 0.08,
    roughness: 0.52,
    clearcoat: 0.16,
    clearcoatRoughness: 0.42,
    envMapIntensity: 0.95,
  },
  glossyCeramic: {
    color: '#F2F6F8',
    metalness: 0.04,
    roughness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.35,
  },
  darkLiquid: {
    color: '#1B110B',
    metalness: 0.12,
    roughness: 0.05,
    transmission: 0.18,
    ior: 1.34,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    envMapIntensity: 1.8,
  },
  coderaTealMetal: {
    color: CODERA_COLORS.primaryTurquoise,
    metalness: 0.86,
    roughness: 0.2,
    clearcoat: 0.72,
    clearcoatRoughness: 0.14,
    envMapIntensity: 1.55,
  },
};

/**
 * Generates a realistic rounded/beveled 3D box geometry (no razor-sharp CG edges)
 * so studio softboxes catch smooth specular edge highlights like real product hardware.
 */
export function createRoundedBoxGeometry(
  width: number,
  height: number,
  depth: number,
  radius = 0.08,
  bevelSegments = 5
): THREE.ExtrudeGeometry {
  const r = Math.min(radius, width * 0.42, height * 0.42, depth * 0.42);
  const w = width - 2 * r;
  const h = height - 2 * r;
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;

  shape.moveTo(x, y - r);
  shape.lineTo(x + w, y - r);
  shape.quadraticCurveTo(x + w + r, y - r, x + w + r, y);
  shape.lineTo(x + w + r, y + h);
  shape.quadraticCurveTo(x + w + r, y + h + r, x + w, y + h + r);
  shape.lineTo(x, y + h + r);
  shape.quadraticCurveTo(x - r, y + h + r, x - r, y + h);
  shape.lineTo(x - r, y);
  shape.quadraticCurveTo(x - r, y - r, x, y - r);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.01, depth - 2 * r),
    bevelEnabled: true,
    bevelSegments,
    steps: 1,
    bevelSize: r,
    bevelThickness: r,
    curveSegments: 12,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a deterministic procedural micro-roughness / surface-imperfection DataTexture
 * (subtle brushed grain & organic micro-variation so PBR materials never look sterile).
 */
export function createSurfaceImperfectionTexture(
  seed = 101,
  style: 'brushed' | 'micro-grain' = 'micro-grain',
  size = 128
): THREE.DataTexture {
  const rng = createSeededRng(seed);
  const data = new Uint8Array(size * size * 4);
  const rowBias = new Float32Array(size);
  for (let y = 0; y < size; y++) {
    rowBias[y] = (rng() - 0.5) * 42;
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const base =
        style === 'brushed'
          ? 128 + rowBias[y] + (rng() - 0.5) * 18
          : 128 + (rng() - 0.5) * 34;
      const val = Math.max(0, Math.min(255, Math.round(base)));
      data[idx] = val;
      data[idx + 1] = val;
      data[idx + 2] = val;
      data[idx + 3] = 255;
    }
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Procedural Studio Softbox PMREM Environment
 * Builds realistic studio light panels (overhead softbox, warm side strip, CODERA cyan rim strip)
 * baked into a PMREM CubeMap so all metallic, glass, liquid & clearcoat materials show rich moving reflections!
 */
export const StudioSoftboxEnvironment: React.FC<{
  preset?: LightingPreset;
  envRotationRad?: number;
}> = ({ preset = 'studio-clean', envRotationRad = 0 }) => {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color('#041117');

    // Overhead main commercial softbox strip
    const topSoftbox = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 5),
      new THREE.MeshBasicMaterial({
        color: preset === 'warm-tungsten' ? '#FFF1DC' : '#F4FAFC',
        side: THREE.DoubleSide,
      })
    );
    topSoftbox.position.set(0, 7.5, 0);
    topSoftbox.rotation.x = Math.PI / 2;
    envScene.add(topSoftbox);

    // Key side vertical softbox panel
    const keyPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(6, 10),
      new THREE.MeshBasicMaterial({
        color: preset === 'warm-tungsten' ? '#FFD7A1' : '#DFF5F8',
        side: THREE.DoubleSide,
      })
    );
    keyPanel.position.set(8, 2.2, 4);
    keyPanel.lookAt(0, 0, 0);
    envScene.add(keyPanel);

    // Cinematic CODERA turquoise-cyan rim softbox strip
    const rimColor =
      preset === 'warm-tungsten'
        ? '#F59E0B'
        : preset === 'moody-contrast'
          ? CODERA_COLORS.primaryTurquoise
          : CODERA_COLORS.brightTurquoise;
    const rimPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 3.2),
      new THREE.MeshBasicMaterial({
        color: rimColor,
        side: THREE.DoubleSide,
      })
    );
    rimPanel.position.set(-7.5, 3.5, -5.5);
    rimPanel.lookAt(0, 0, 0);
    envScene.add(rimPanel);

    // Subtle cool silver fill bounce
    const fillPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(7, 4),
      new THREE.MeshBasicMaterial({
        color: '#6E8A98',
        side: THREE.DoubleSide,
      })
    );
    fillPanel.position.set(-6, -2, 6);
    fillPanel.lookAt(0, 0, 0);
    envScene.add(fillPanel);

    const renderTarget = pmrem.fromScene(envScene, 0.035);
    scene.environment = renderTarget.texture;
    if ('environmentRotation' in scene && scene.environmentRotation) {
      scene.environmentRotation.y = envRotationRad;
    }

    return () => {
      scene.environment = null;
      renderTarget.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, preset, envRotationRad]);

  return null;
};

/**
 * Three-point commercial studio lighting + rim light + optional reflective studio floor.
 */
export const StudioCommercialLighting: React.FC<{
  preset?: LightingPreset;
  showReflectiveFloor?: boolean;
  floorY?: number;
}> = ({ preset = 'studio-clean', showReflectiveFloor = true, floorY = -1.6 }) => {
  const keyColor = preset === 'warm-tungsten' ? '#FFE4C2' : '#F4F9FB';
  const rimColor =
    preset === 'warm-tungsten'
      ? '#F59E0B'
      : preset === 'moody-contrast'
        ? CODERA_COLORS.primaryTurquoise
        : CODERA_COLORS.brightTurquoise;
  const keyIntensity = preset === 'moody-contrast' ? 2.4 : 3.2;
  const rimIntensity = preset === 'dramatic-rim' || preset === 'cyber-teal' ? 5.2 : 3.6;

  return (
    <>
      <ambientLight intensity={preset === 'moody-contrast' ? 0.25 : 0.42} color="#B8CDD6" />
      <hemisphereLight args={['#D8EFF4', '#061B22', 0.55]} />
      <directionalLight
        position={[5.5, 7.5, 6.2]}
        intensity={keyIntensity}
        color={keyColor}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0004}
      />
      {/* Cinematic rim backlight */}
      <spotLight
        position={[-5.2, 4.6, -4.8]}
        angle={0.58}
        penumbra={0.85}
        intensity={rimIntensity}
        color={rimColor}
      />
      {/* Soft side fill bounce */}
      <pointLight position={[4.5, -0.8, 3.8]} intensity={1.8} color="#9AC5D2" distance={18} />

      {showReflectiveFloor && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, floorY, 0]} receiveShadow>
          <planeGeometry args={[48, 48]} />
          <meshPhysicalMaterial
            color="#04151B"
            metalness={0.45}
            roughness={0.22}
            clearcoat={0.75}
            clearcoatRoughness={0.18}
            envMapIntensity={1.1}
          />
        </mesh>
      )}
    </>
  );
};

/**
 * Real 3D atmospheric depth dust/bokeh particles moving gently with scene depth parallax.
 */
export const Atmospheric3DParticles: React.FC<{
  count?: number;
  seed?: number;
  color?: string;
  spread?: [number, number, number];
}> = ({ count = 48, seed = 77, color = CODERA_COLORS.brightTurquoise, spread = [8, 9, 7] }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / Math.max(1, fps);

  const items = useMemo(() => {
    const rng = createSeededRng(seed);
    return Array.from({ length: count }, (_, i) => ({
      id: i,
      base: [
        (rng() - 0.5) * spread[0],
        (rng() - 0.5) * spread[1],
        (rng() - 0.5) * spread[2] - 0.8,
      ] as [number, number, number],
      size: 0.012 + rng() * 0.026,
      speed: 0.16 + rng() * 0.34,
      phase: rng() * Math.PI * 2,
    }));
  }, [count, seed, spread]);

  return (
    <group>
      {items.map((p) => (
        <mesh
          key={p.id}
          position={[
            p.base[0] + Math.sin(t * p.speed + p.phase) * 0.28,
            p.base[1] + Math.cos(t * p.speed * 0.85 + p.phase) * 0.22 + t * 0.06,
            p.base[2],
          ]}
        >
          <sphereGeometry args={[p.size, 8, 8]} />
          <meshBasicMaterial color={color} transparent opacity={0.42} />
        </mesh>
      ))}
    </group>
  );
};

export interface CinematicCameraRigProps {
  mode: CinematicCameraMode;
  target?: [number, number, number];
  /** Base orbit/viewing distance (default 5.6) */
  distance?: number;
  /** Optional impact timestamp in seconds for subtle physical camera-shake response */
  impactAtSec?: number;
  impactShakeIntensity?: number;
  /** Optional FOV (default 38 for crisp commercial telephoto compression) */
  fov?: number;
}

/**
 * Deterministic 60fps Three.js Camera Choreography Rig
 * Smooth acceleration/deceleration across macro, orbital, dolly, tracking, low-angle & speed-ramp moves.
 */
export const CinematicCameraRig: React.FC<CinematicCameraRigProps> = ({
  mode,
  target = [0, 0, 0],
  distance = 5.6,
  impactAtSec,
  impactShakeIntensity = 0.12,
  fov = 38,
}) => {
  const { camera } = useThree();
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const tSec = frame / Math.max(1, fps);
  const rawU = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const smoothU = Easing.inOut(Easing.cubic)(rawU);

  let cx = 0;
  let cy = 0.2;
  let cz = distance;
  let activeFov = fov;

  switch (mode) {
    case 'macro-closeup': {
      const r = distance * 0.44;
      const angle = interpolate(smoothU, [0, 1], [-0.42, 0.36]);
      cx = target[0] + Math.sin(angle) * r;
      cy = target[1] + interpolate(smoothU, [0, 1], [0.22, -0.08]);
      cz = target[2] + Math.cos(angle) * r;
      activeFov = 30;
      break;
    }
    case 'orbital-reveal': {
      const angle = interpolate(smoothU, [0, 1], [-0.88, 0.72]);
      const rad = interpolate(smoothU, [0, 1], [distance * 1.08, distance * 0.88]);
      cx = target[0] + Math.sin(angle) * rad;
      cy = target[1] + interpolate(smoothU, [0, 1], [0.95, 0.15]);
      cz = target[2] + Math.cos(angle) * rad;
      break;
    }
    case 'dolly-in': {
      const zDist = interpolate(smoothU, [0, 1], [distance * 1.32, distance * 0.72]);
      cx = target[0] + Math.sin(smoothU * 0.9) * 0.28;
      cy = target[1] + interpolate(smoothU, [0, 1], [0.35, 0.05]);
      cz = target[2] + zDist;
      break;
    }
    case 'dolly-out': {
      const zDist = interpolate(smoothU, [0, 1], [distance * 0.68, distance * 1.3]);
      cx = target[0] + Math.sin(smoothU * 0.8) * 0.32;
      cy = target[1] + interpolate(smoothU, [0, 1], [-0.1, 0.42]);
      cz = target[2] + zDist;
      break;
    }
    case 'dynamic-tracking': {
      cx = target[0] + interpolate(smoothU, [0, 1], [-2.1, 2.1]);
      cy = target[1] + 0.35 + Math.sin(smoothU * Math.PI) * 0.25;
      cz = target[2] + distance * 0.92;
      break;
    }
    case 'low-angle-hero': {
      const angle = interpolate(smoothU, [0, 1], [-0.35, 0.38]);
      const rad = interpolate(smoothU, [0, 1], [distance * 1.05, distance * 0.84]);
      cx = target[0] + Math.sin(angle) * rad;
      cy = target[1] + interpolate(smoothU, [0, 1], [-1.25, -0.55]);
      cz = target[2] + Math.cos(angle) * rad;
      activeFov = 34;
      break;
    }
    case 'overhead-flatlay': {
      const angle = interpolate(smoothU, [0, 1], [-0.45, 0.45]);
      cx = target[0] + Math.sin(angle) * 1.1;
      cy = target[1] + interpolate(smoothU, [0, 1], [distance * 1.15, distance * 0.82]);
      cz = target[2] + Math.cos(angle) * 1.45;
      break;
    }
    case 'speed-ramp-push': {
      const warp = computeSpeedRamp(rawU, 'hero-slowmo-center');
      const zDist = interpolate(warp, [0, 1], [distance * 1.45, distance * 0.56]);
      const angle = interpolate(warp, [0, 1], [-0.55, 0.22]);
      cx = target[0] + Math.sin(angle) * zDist;
      cy = target[1] + interpolate(warp, [0, 1], [0.75, 0.04]);
      cz = target[2] + Math.cos(angle) * zDist;
      activeFov = interpolate(warp, [0, 1], [42, 32]);
      break;
    }
  }

  // Subtle organic optical handheld breathing + optional physical impact shake
  const breatheX = Math.sin(tSec * 0.9) * 0.025;
  const breatheY = Math.cos(tSec * 0.72) * 0.02;
  const [sx, sy, sz] =
    impactAtSec !== undefined
      ? computeImpactShake(tSec - impactAtSec, impactShakeIntensity)
      : [0, 0, 0];

  camera.position.set(cx + breatheX + sx, cy + breatheY + sy, cz + sz);
  camera.lookAt(target[0], target[1], target[2]);
  if (camera instanceof THREE.PerspectiveCamera && Math.abs(camera.fov - activeFov) > 0.05) {
    camera.fov = activeFov;
    camera.updateProjectionMatrix();
  }

  return null;
};

export interface Cinematic3DCommercialCanvasProps {
  width?: number;
  height?: number;
  cameraMode?: CinematicCameraMode;
  cameraTarget?: [number, number, number];
  cameraDistance?: number;
  lightingPreset?: LightingPreset;
  backgroundColor?: string;
  showReflectiveFloor?: boolean;
  floorY?: number;
  particleCount?: number;
  particleSeed?: number;
  impactAtSec?: number;
  impactShakeIntensity?: number;
  /** Enables subtle rack-focus edge blur & controlled volumetric bloom overlay */
  opticalFinishing?: boolean;
  /** Custom 3D objects, products, physics simulations & environments inside the Three.js scene */
  children: React.ReactNode;
  /** Optional 2D authentic overlay layer (e.g. official brand logo or minimal subtitles) */
  overlay?: React.ReactNode;
}

/**
 * CODERA Studio — Default Reusable Cinematic 3D Commercial Stage
 * Provides ACES Filmic tone-mapped PBR rendering, procedural Studio Softbox PMREM reflections,
 * three-point + rim lighting, reflective studio floor, 3D atmospheric depth particles,
 * deterministic 60fps camera choreography, and subtle optical finishing.
 */
export const Cinematic3DCommercialCanvas: React.FC<Cinematic3DCommercialCanvasProps> = ({
  width = 1080,
  height = 1920,
  cameraMode = 'orbital-reveal',
  cameraTarget = [0, 0, 0],
  cameraDistance = 5.6,
  lightingPreset = 'studio-clean',
  backgroundColor = '#04141B',
  showReflectiveFloor = true,
  floorY = -1.6,
  particleCount = 44,
  particleSeed = 77,
  impactAtSec,
  impactShakeIntensity = 0.12,
  opticalFinishing = true,
  children,
  overlay,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / Math.max(1, fps);

  return (
    <AbsoluteFill style={{ backgroundColor, overflow: 'hidden' }}>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.12,
        }}
        camera={{ position: [0, 0.2, cameraDistance], fov: 38, near: 0.1, far: 120 }}
      >
        <color attach="background" args={[backgroundColor]} />
        <fog attach="fog" args={[backgroundColor, 9, 28]} />
        <StudioSoftboxEnvironment preset={lightingPreset} envRotationRad={t * 0.14} />
        <StudioCommercialLighting
          preset={lightingPreset}
          showReflectiveFloor={showReflectiveFloor}
          floorY={floorY}
        />
        <CinematicCameraRig
          mode={cameraMode}
          target={cameraTarget}
          distance={cameraDistance}
          impactAtSec={impactAtSec}
          impactShakeIntensity={impactShakeIntensity}
        />
        {particleCount > 0 && (
          <Atmospheric3DParticles count={particleCount} seed={particleSeed} />
        )}
        {children}
      </ThreeCanvas>

      {opticalFinishing && (
        <AbsoluteFill
          style={{
            backgroundImage: `
              radial-gradient(circle at 20% 16%, ${hexToRgba(CODERA_COLORS.brightTurquoise, 0.14)} 0%, transparent 45%),
              radial-gradient(ellipse at 50% 48%, transparent 56%, rgba(2, 12, 17, 0.52) 100%)
            `,
            pointerEvents: 'none',
          }}
        />
      )}

      {overlay}
    </AbsoluteFill>
  );
};
