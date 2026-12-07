import React, {useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import {Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';

type BioParticle = {
  readonly angle: number;
  readonly radius: number;
  readonly yOffset: number;
  readonly speed: number;
  readonly size: number;
  readonly color: string;
};

/**
 * Drives camera position and lookAt purely from Remotion's useCurrentFrame()
 * so renders are deterministic and flicker-free (no useFrame).
 */
export const Scene1CameraRig: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames} = useVideoConfig();
  const {camera} = useThree();

  const hookEnd = 2 * fps; // 60 frames: 2-second hook
  const orbitEnd = 9 * fps; // 270 frames: cutaway inspection

  // 0-2s: fast dramatic dolly-in; 2-9s: smooth orbital sweep; 9-15s: pull back & shift right for title room
  const camX =
    frame <= hookEnd
      ? interpolate(frame, [0, hookEnd], [0, 0.6], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        })
      : frame <= orbitEnd
        ? interpolate(frame, [hookEnd, orbitEnd], [0.6, -1.8], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.inOut(Easing.sin),
          })
        : interpolate(frame, [orbitEnd, durationInFrames], [-1.8, -2.3], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.bezier(0.22, 1, 0.36, 1),
          });

  const camY =
    frame <= hookEnd
      ? interpolate(frame, [0, hookEnd], [1.4, 0.35], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        })
      : interpolate(frame, [hookEnd, durationInFrames], [0.35, 0.75], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.inOut(Easing.quad),
        });

  const camZ =
    frame <= hookEnd
      ? interpolate(frame, [0, hookEnd], [9.2, 4.6], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: Easing.bezier(0.16, 1, 0.3, 1),
        })
      : frame <= orbitEnd
        ? interpolate(frame, [hookEnd, orbitEnd], [4.6, 5.1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        : interpolate(frame, [orbitEnd, durationInFrames], [5.1, 6.1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: Easing.bezier(0.22, 1, 0.36, 1),
          });

  const targetX = interpolate(frame, [orbitEnd, durationInFrames], [0, -0.75], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });

  camera.position.set(camX, camY, camZ);
  camera.lookAt(targetX, 0, 0);

  return null;
};

/**
 * 3D anomalous organism/cell structure with cutaway outer membrane,
 * pulsing bioluminescent core, helical genome ring, and orbiting organelles.
 */
export const BioOrganism3D: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const slowRotY = frame * 0.012;
  const slowRotX = Math.sin(frame / (fps * 2.5)) * 0.14;

  // Heartbeat-like biological pulse stronger during the 2s hook
  const pulse =
    1 +
    0.065 * Math.sin((frame / fps) * Math.PI * 2.2) +
    interpolate(frame, [0, 20, 60], [0.08, 0.14, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

  const particles = useMemo<readonly BioParticle[]>(() => {
    const colors = ['#22d3ee', '#38bdf8', '#f43f5e', '#a855f7'];
    return Array.from({length: 28}, (_, i) => ({
      angle: (i / 28) * Math.PI * 2,
      radius: 2.1 + (i % 5) * 0.38,
      yOffset: ((i % 7) - 3) * 0.42,
      speed: 0.014 + (i % 4) * 0.004,
      size: 0.045 + (i % 3) * 0.025,
      color: colors[i % colors.length],
    }));
  }, []);

  const helixNodes = useMemo(() => {
    return Array.from({length: 20}, (_, i) => {
      const t = (i / 20) * Math.PI * 2;
      return {
        index: i,
        t,
      };
    });
  }, []);

  return (
    <group>
      {/* Deep abyssal background & fog for 3D depth separation */}
      <color attach="background" args={['#030712']} />
      <fog attach="fog" args={['#030712', 6.5, 16]} />

      {/* Three-point bioluminescent lighting */}
      <ambientLight intensity={0.45} color="#93c5fd" />
      <directionalLight position={[5, 6, 5]} intensity={1.3} color="#e0f2fe" />
      <pointLight position={[-4, -2, 3]} intensity={2.4} color="#06b6d4" distance={12} />
      <pointLight position={[3, 2, -3]} intensity={2.0} color="#f43f5e" distance={10} />

      <group rotation={[slowRotX, slowRotY, 0]}>
        {/* Outer translucent cell membrane cutaway */}
        <mesh scale={[pulse, pulse, pulse]}>
          <icosahedronGeometry args={[1.65, 3]} />
          <meshPhysicalMaterial
            color="#0ea5e9"
            emissive="#0369a1"
            emissiveIntensity={0.35}
            transparent
            opacity={0.22}
            roughness={0.18}
            metalness={0.05}
            transmission={0.35}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Wireframe membrane lattice for 2.5D/scientific scan aesthetic */}
        <mesh scale={[pulse * 1.015, pulse * 1.015, pulse * 1.015]}>
          <icosahedronGeometry args={[1.66, 2]} />
          <meshBasicMaterial color="#38bdf8" wireframe transparent opacity={0.28} />
        </mesh>

        {/* Inner anomalous nucleus core */}
        <mesh scale={[pulse * 0.96, pulse * 0.96, pulse * 0.96]}>
          <dodecahedronGeometry args={[0.72, 1]} />
          <meshStandardMaterial
            color="#fb7185"
            emissive="#e11d48"
            emissiveIntensity={1.4}
            roughness={0.25}
            metalness={0.2}
          />
        </mesh>

        {/* Glowing mitochondrial / bio-reversal rings */}
        <mesh rotation={[Math.PI / 3, frame * 0.025, 0]}>
          <torusGeometry args={[1.22, 0.032, 16, 72]} />
          <meshStandardMaterial
            color="#22d3ee"
            emissive="#06b6d4"
            emissiveIntensity={1.6}
            roughness={0.2}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 4, -frame * 0.02, Math.PI / 5]}>
          <torusGeometry args={[1.38, 0.024, 16, 72]} />
          <meshStandardMaterial
            color="#c084fc"
            emissive="#9333ea"
            emissiveIntensity={1.3}
            roughness={0.25}
          />
        </mesh>

        {/* Rule-breaking helical genome nodes */}
        {helixNodes.map(({index, t}) => {
          const angle = t + frame * 0.02;
          const r = 1.02;
          const x = Math.cos(angle) * r;
          const z = Math.sin(angle) * r;
          const y = Math.sin(t * 2 + frame * 0.04) * 0.35;
          return (
            <mesh key={index} position={[x, y, z]}>
              <sphereGeometry args={[0.055, 12, 12]} />
              <meshStandardMaterial
                color={index % 2 === 0 ? '#22d3ee' : '#f43f5e'}
                emissive={index % 2 === 0 ? '#06b6d4' : '#e11d48'}
                emissiveIntensity={1.5}
              />
            </mesh>
          );
        })}
      </group>

      {/* Orbiting bio-particles / spores */}
      {particles.map((p, idx) => {
        const theta = p.angle + frame * p.speed;
        const px = Math.cos(theta) * p.radius;
        const pz = Math.sin(theta) * p.radius;
        const py = p.yOffset + Math.sin(frame * 0.03 + idx) * 0.16;
        return (
          <mesh key={idx} position={[px, py, pz]}>
            <sphereGeometry args={[p.size, 10, 10]} />
            <meshStandardMaterial
              color={p.color}
              emissive={p.color}
              emissiveIntensity={1.2}
            />
          </mesh>
        );
      })}
    </group>
  );
};
