import React, { useMemo } from 'react';
import { ThreeCanvas } from '@remotion/three';
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import { CODERA_COLORS } from '../brandTheme';

const SHADER_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SHADER_FRAGMENT = `
  uniform float uTime;
  uniform vec3 uDeep;
  uniform vec3 uTeal;
  uniform vec3 uBright;
  varying vec2 vUv;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float wave1 = sin(p.x * 2.8 + uTime * 0.9) * cos(p.y * 2.2 - uTime * 0.6);
    float wave2 = sin((p.x + p.y) * 3.4 - uTime * 1.1);
    float glow = smoothstep(-0.35, 0.85, (wave1 + wave2) * 0.5);
    vec3 col = mix(uDeep, uTeal, glow * 0.65);
    float core = exp(-length(p * vec2(1.2, 0.8)) * 1.9);
    col = mix(col, uBright, core * 0.28);
    gl_FragColor = vec4(col, 1.0);
  }
`;

export interface ThreeGlassStageProps {
  width?: number;
  height?: number;
  /** Render the custom GLSL CODERA ocean-teal shader backdrop */
  showShaderBackdrop?: boolean;
  /** Floating 3D object preset */
  objectPreset?: 'crystal-core' | 'metallic-rings' | 'cube-cluster';
}

const Hybrid3DScene: React.FC<{
  t: number;
  showShaderBackdrop: boolean;
  objectPreset: 'crystal-core' | 'metallic-rings' | 'cube-cluster';
}> = ({ t, showShaderBackdrop, objectPreset }) => {
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color(CODERA_COLORS.deepestNavy) },
      uTeal: { value: new THREE.Color(CODERA_COLORS.darkTurquoise) },
      uBright: { value: new THREE.Color(CODERA_COLORS.brightTurquoise) },
    }),
    []
  );

  uniforms.uTime.value = t;

  return (
    <>
      <ambientLight intensity={0.75} color={CODERA_COLORS.lightSilver} />
      <directionalLight position={[4, 6, 5]} intensity={2.2} color={CODERA_COLORS.offWhite} />
      <pointLight position={[-4, -2, 3]} intensity={3.4} color={CODERA_COLORS.brightTurquoise} />
      <pointLight position={[3, 2, -2]} intensity={2.6} color={CODERA_COLORS.primaryTurquoise} />

      {showShaderBackdrop && (
        <mesh position={[0, 0, -4.5]}>
          <planeGeometry args={[18, 28]} />
          <shaderMaterial
            vertexShader={SHADER_VERTEX}
            fragmentShader={SHADER_FRAGMENT}
            uniforms={uniforms}
          />
        </mesh>
      )}

      {objectPreset === 'crystal-core' && (
        <group rotation={[t * 0.45, t * 0.72, t * 0.2]}>
          <mesh>
            <icosahedronGeometry args={[1.35, 0]} />
            <meshPhysicalMaterial
              color={CODERA_COLORS.brightTurquoise}
              roughness={0.12}
              metalness={0.15}
              transmission={0.72}
              thickness={1.4}
              clearcoat={1}
              clearcoatRoughness={0.08}
            />
          </mesh>
          <mesh rotation={[Math.PI / 3, 0, 0]}>
            <torusGeometry args={[2.1, 0.06, 20, 96]} />
            <meshStandardMaterial
              color={CODERA_COLORS.lightSilver}
              metalness={0.88}
              roughness={0.18}
            />
          </mesh>
        </group>
      )}

      {objectPreset === 'metallic-rings' && (
        <group>
          {[1.4, 2.0, 2.6].map((r, i) => (
            <mesh
              key={i}
              rotation={[t * (0.5 + i * 0.18), t * (0.4 - i * 0.15), i * 0.7]}
            >
              <torusGeometry args={[r, 0.08, 24, 96]} />
              <meshStandardMaterial
                color={i === 1 ? CODERA_COLORS.brightTurquoise : CODERA_COLORS.lightSilver}
                metalness={0.9}
                roughness={0.16}
              />
            </mesh>
          ))}
        </group>
      )}

      {objectPreset === 'cube-cluster' && (
        <group rotation={[t * 0.3, t * 0.55, 0]}>
          {[
            [0, 0, 0],
            [1.35, 0.85, -0.4],
            [-1.35, -0.85, 0.4],
          ].map(([x, y, z], i) => (
            <mesh key={i} position={[x, y, z]} rotation={[t * (0.5 + i * 0.2), t * 0.4, 0]}>
              <boxGeometry args={[i === 0 ? 1.25 : 0.65, i === 0 ? 1.25 : 0.65, i === 0 ? 1.25 : 0.65]} />
              <meshPhysicalMaterial
                color={i === 0 ? CODERA_COLORS.primaryTurquoise : CODERA_COLORS.lightSilver}
                metalness={0.65}
                roughness={0.18}
                clearcoat={0.9}
              />
            </mesh>
          ))}
        </group>
      )}
    </>
  );
};

/**
 * CODERA Deterministic Three.js + GLSL Shader Stage
 * Powered by `@remotion/three` for frame-exact 3D glass, metallic materials,
 * dynamic studio lighting, and custom GLSL shaders.
 */
export const ThreeGlassStage: React.FC<ThreeGlassStageProps> = ({
  width = 1080,
  height = 1920,
  showShaderBackdrop = true,
  objectPreset = 'crystal-core',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / Math.max(1, fps);

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <ThreeCanvas
        width={width}
        height={height}
        camera={{ position: [0, 0, 7.2], fov: 42 }}
      >
        <Hybrid3DScene
          t={t}
          showShaderBackdrop={showShaderBackdrop}
          objectPreset={objectPreset}
        />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
