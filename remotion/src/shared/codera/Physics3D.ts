/**
 * CODERA Studio — Deterministic 3D Physics, Fracture & Atmospheric Simulation Kit
 *
 * 100% frame-deterministic physics utilities for Remotion 60fps Three.js scenes:
 *  - Gravity, weight, inertia, ground collision & restitution bouncing
 *  - Two-body impact momentum transfer & damped recoil
 *  - Seeded 3D fracture/debris bursts with tumbling angular momentum & floor bounce
 *  - Organic rising steam, smoke & liquid droplet plumes
 *  - Smooth cinematic speed-ramp time warping with acceleration/deceleration
 */

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface RigidBodyState {
  position: [number, number, number];
  rotation: [number, number, number];
  velocity: [number, number, number];
  impactIntensity: number;
  bounces: number;
  settled: boolean;
}

/** Deterministic Mulberry32 PRNG (frame-exact across parallel cloud render workers) */
export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/**
 * Smooth cinematic speed-ramp time warp.
 * Maps normalized progress `u in [0..1]` with smooth acceleration into a fast middle burst
 * (or slow-motion hero moment) and controlled deceleration at landing.
 */
export function computeSpeedRamp(
  u: number,
  mode: 'fast-in-slow-land' | 'slow-in-fast-burst' | 'hero-slowmo-center' = 'fast-in-slow-land'
): number {
  const t = clamp(u, 0, 1);
  if (mode === 'fast-in-slow-land') {
    // Quintic ease-out with subtle initial impulse
    return 1 - Math.pow(1 - t, 3.6);
  }
  if (mode === 'slow-in-fast-burst') {
    return t < 0.5
      ? 4 * t * t * t
      : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
  // Dramatic slow-motion trough around t=0.5 (classic product commercial hero reveal)
  const s = 0.5 - 0.5 * Math.cos(t * Math.PI);
  return clamp(t * 0.35 + s * 0.65 - 0.08 * Math.sin(t * Math.PI * 2), 0, 1);
}

export interface GravityBounceParams {
  /** Elapsed time since drop release in seconds */
  tSec: number;
  /** Starting 3D position */
  startPos: [number, number, number];
  /** Initial velocity in m/s */
  initialVel?: [number, number, number];
  /** Initial angular velocity in rad/s */
  angularVel?: [number, number, number];
  /** Floor height Y coordinate (default 0) */
  floorY?: number;
  /** Object half-height / collision radius above floor (default 0.35) */
  radius?: number;
  /** Gravitational acceleration (default 9.81) */
  gravity?: number;
  /** Coefficient of restitution 0..0.85 (default 0.44 for realistic metal/plastic) */
  restitution?: number;
  /** Ground friction damping per bounce (default 0.72) */
  friction?: number;
  /** Fixed simulation sub-step in seconds (default 1/120 for crisp collision accuracy) */
  dt?: number;
}

/**
 * Deterministic sub-stepped rigid-body gravity, inertia & floor-bounce simulation.
 */
export function simulateGravityBounce(params: GravityBounceParams): RigidBodyState {
  const {
    tSec,
    startPos,
    initialVel = [0, 0, 0],
    angularVel = [1.4, 0.9, -1.1],
    floorY = 0,
    radius = 0.35,
    gravity = 9.81,
    restitution = 0.44,
    friction = 0.72,
    dt = 1 / 120,
  } = params;

  let x = startPos[0];
  let y = startPos[1];
  let z = startPos[2];
  let vx = initialVel[0];
  let vy = initialVel[1];
  let vz = initialVel[2];
  let rx = 0;
  let ry = 0;
  let rz = 0;
  let avx = angularVel[0];
  let avy = angularVel[1];
  let avz = angularVel[2];

  const minY = floorY + radius;
  const elapsed = Math.max(0, tSec);
  const steps = Math.min(2400, Math.floor(elapsed / dt));
  let bounces = 0;
  let impactIntensity = 0;

  for (let i = 0; i < steps; i++) {
    vy -= gravity * dt;
    x += vx * dt;
    y += vy * dt;
    z += vz * dt;
    rx += avx * dt;
    ry += avy * dt;
    rz += avz * dt;

    impactIntensity *= 0.92;

    if (y <= minY) {
      y = minY;
      if (vy < -0.35) {
        impactIntensity = clamp(Math.abs(vy) / 8.5, 0, 1);
        vy = -vy * restitution;
        vx *= friction;
        vz *= friction;
        avx *= friction * 0.85;
        avy *= friction * 0.85;
        avz *= friction * 0.85;
        bounces += 1;
      } else {
        vy = 0;
        vx *= 0.94;
        vz *= 0.94;
        avx *= 0.88;
        avy *= 0.88;
        avz *= 0.88;
      }
    }
  }

  const speed = Math.hypot(vx, vy, vz);
  const settled = y <= minY + 0.005 && speed < 0.06;

  return {
    position: [x, y, z],
    rotation: [rx, ry, rz],
    velocity: [vx, vy, vz],
    impactIntensity,
    bounces,
    settled,
  };
}

export interface FractureShardState {
  id: number;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  opacity: number;
}

export interface FractureDebrisParams {
  /** Time since fracture impact in seconds */
  tSec: number;
  /** Origin point of fracture/explosion */
  origin: [number, number, number];
  /** Number of 3D fragments */
  count: number;
  /** Deterministic seed */
  seed: number;
  /** Radial impulse strength in m/s (default 4.2) */
  burstSpeed?: number;
  /** Floor Y plane for realistic shard bounces (default -1.6) */
  floorY?: number;
  /** Gravity (default 9.81) */
  gravity?: number;
}

/**
 * Deterministic 3D fracture & scattered debris simulation with inertia, gravity,
 * tumbling rotation, and realistic floor bounce.
 */
export function simulateFractureDebris(params: FractureDebrisParams): FractureShardState[] {
  const {
    tSec,
    origin,
    count,
    seed,
    burstSpeed = 4.2,
    floorY = -1.6,
    gravity = 9.81,
  } = params;

  const rng = createSeededRng(seed);
  const shards: FractureShardState[] = [];
  const t = Math.max(0, tSec);

  for (let i = 0; i < count; i++) {
    const theta = rng() * Math.PI * 2;
    const phi = Math.acos(2 * rng() - 1);
    const speed = burstSpeed * (0.45 + rng() * 0.95);
    const sx = 0.08 + rng() * 0.24;
    const sy = 0.06 + rng() * 0.2;
    const sz = 0.04 + rng() * 0.14;
    const ox = origin[0] + (rng() - 0.5) * 0.35;
    const oy = origin[1] + (rng() - 0.5) * 0.35;
    const oz = origin[2] + (rng() - 0.5) * 0.35;

    const vx = Math.sin(phi) * Math.cos(theta) * speed;
    const vy = Math.abs(Math.cos(phi)) * speed * 0.85 + 1.1;
    const vz = Math.sin(phi) * Math.sin(theta) * speed;

    const avx = (rng() - 0.5) * 11;
    const avy = (rng() - 0.5) * 11;
    const avz = (rng() - 0.5) * 11;

    const body = simulateGravityBounce({
      tSec: t,
      startPos: [ox, oy, oz],
      initialVel: [vx, vy, vz],
      angularVel: [avx, avy, avz],
      floorY,
      radius: Math.min(sx, sy) * 0.5,
      gravity,
      restitution: 0.34 + rng() * 0.18,
      friction: 0.68,
      dt: 1 / 60,
    });

    shards.push({
      id: i,
      position: body.position,
      rotation: body.rotation,
      scale: [sx, sy, sz],
      opacity: clamp(1 - Math.max(0, t - 2.6) * 0.45, 0, 1),
    });
  }

  return shards;
}

export interface SteamParticleState {
  id: number;
  position: [number, number, number];
  scale: number;
  opacity: number;
}

/**
 * Deterministic rising steam / smoke / atmospheric plume simulation (buoyancy + curl sway).
 */
export function simulateSteamPlume(
  tSec: number,
  origin: [number, number, number],
  count = 24,
  seed = 42,
  riseHeight = 2.8,
  cycleSec = 3.2
): SteamParticleState[] {
  const rng = createSeededRng(seed);
  const particles: SteamParticleState[] = [];

  for (let i = 0; i < count; i++) {
    const phase = rng();
    const spreadX = (rng() - 0.5) * 0.35;
    const spreadZ = (rng() - 0.5) * 0.35;
    const swayFreq = 1.2 + rng() * 1.6;
    const swayAmp = 0.14 + rng() * 0.22;
    const baseSize = 0.12 + rng() * 0.18;

    const life = ((tSec / cycleSec) + phase) % 1;
    const y = origin[1] + Math.pow(life, 0.88) * riseHeight;
    const x = origin[0] + spreadX * (0.4 + life * 1.8) + Math.sin(life * Math.PI * swayFreq + i) * swayAmp * life;
    const z = origin[2] + spreadZ * (0.4 + life * 1.8) + Math.cos(life * Math.PI * swayFreq + i * 0.7) * swayAmp * life;
    const scale = baseSize * (0.6 + life * 2.4);
    const fadeIn = clamp(life / 0.18, 0, 1);
    const fadeOut = clamp((1 - life) / 0.35, 0, 1);

    particles.push({
      id: i,
      position: [x, y, z],
      scale,
      opacity: fadeIn * fadeOut * 0.36,
    });
  }

  return particles;
}

/**
 * Computes damped micro camera-shake offset for believable physical impact response.
 */
export function computeImpactShake(
  tSinceImpactSec: number,
  intensity = 0.14,
  decay = 7.5
): [number, number, number] {
  if (tSinceImpactSec < 0 || tSinceImpactSec > 1.4) return [0, 0, 0];
  const amp = intensity * Math.exp(-tSinceImpactSec * decay);
  return [
    Math.sin(tSinceImpactSec * 58) * amp,
    Math.cos(tSinceImpactSec * 71) * amp * 0.85,
    Math.sin(tSinceImpactSec * 43) * amp * 0.35,
  ];
}
