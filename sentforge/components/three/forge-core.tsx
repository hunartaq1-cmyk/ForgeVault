"use client";

import * as React from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { MeshDistortMaterial, Icosahedron } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";

/**
 * The "Forge Core" — a molten sphere that roils with noise displacement, wrapped
 * in a counter-rotating wireframe cage and a rising ember field, lit from within
 * and finished with cinematic bloom. Reacts to the cursor. Theme-aware so it
 * glows on the dark theme and reads as burnished metal on the light "paper" one.
 */

/* ---------- molten core + cage ---------- */
function MoltenCore({ dark }: { dark: boolean }) {
  const group = React.useRef<THREE.Group>(null);
  const core = React.useRef<THREE.Mesh>(null);
  const cage = React.useRef<THREE.Mesh>(null);
  const matRef = React.useRef<any>(null);
  const { viewport } = useThree();

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const d = Math.min(delta, 0.05);

    // Rig tilts toward the pointer for parallax.
    if (group.current) {
      const tx = state.pointer.y * 0.25;
      const ty = state.pointer.x * 0.4;
      group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, tx, 0.05);
      group.current.rotation.y += d * 0.12;
      group.current.rotation.y = THREE.MathUtils.lerp(
        group.current.rotation.y,
        group.current.rotation.y + ty * 0.0,
        0.05,
      );
    }
    if (core.current) {
      const s = 1 + Math.sin(t * 1.1) * 0.04; // breathing
      core.current.scale.setScalar(s);
    }
    if (cage.current) {
      cage.current.rotation.x -= d * 0.18;
      cage.current.rotation.z += d * 0.1;
    }
    // Distortion swells with pointer speed for a "reacting" feel.
    if (matRef.current) {
      const target =
        (dark ? 0.34 : 0.26) + Math.abs(state.pointer.x) * 0.18 + Math.sin(t * 0.7) * 0.05;
      matRef.current.distort = THREE.MathUtils.lerp(matRef.current.distort, target, 0.06);
    }
  });

  const scale = Math.min(1.25, Math.max(0.78, viewport.width / 9));

  return (
    <group ref={group} position={[1.7, 0.1, 0]} scale={scale}>
      {/* lights sculpting the molten surface */}
      <pointLight position={[3, 2, 4]} intensity={dark ? 60 : 30} color="#ff8a5c" distance={20} />
      <pointLight position={[-3, -1, 2]} intensity={dark ? 30 : 16} color="#6fe3c8" distance={18} />
      <ambientLight intensity={dark ? 0.25 : 0.9} />

      {/* molten core */}
      <Icosahedron ref={core} args={[1.5, 14]}>
        <MeshDistortMaterial
          ref={matRef}
          color={dark ? "#7a1d0a" : "#b3401a"}
          emissive={dark ? "#ff5e33" : "#d9431a"}
          emissiveIntensity={dark ? 0.9 : 0.35}
          roughness={dark ? 0.32 : 0.5}
          metalness={dark ? 0.7 : 0.55}
          distort={0.34}
          speed={2.2}
        />
      </Icosahedron>

      {/* inner glow */}
      <Icosahedron args={[1.18, 3]}>
        <meshBasicMaterial
          color={dark ? "#ffb27d" : "#e0613a"}
          transparent
          opacity={dark ? 0.16 : 0.08}
        />
      </Icosahedron>

      {/* counter-rotating wireframe cage */}
      <Icosahedron ref={cage} args={[2.25, 1]}>
        <meshBasicMaterial
          color={dark ? "#ff7d57" : "#c2410c"}
          wireframe
          transparent
          opacity={dark ? 0.16 : 0.22}
        />
      </Icosahedron>
    </group>
  );
}

/* ---------- rising ember field ---------- */
const COUNT = 700;
const BOUNDS = { x: 10, y: 6, z: 5 };

function Embers({ dark }: { dark: boolean }) {
  const ref = React.useRef<THREE.Points>(null);
  const { viewport } = useThree();

  const { positions, velocities, phases } = React.useMemo(() => {
    const positions = new Float32Array(COUNT * 3);
    const velocities = new Float32Array(COUNT);
    const phases = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      positions[i * 3] = (Math.random() - 0.5) * BOUNDS.x * 2;
      positions[i * 3 + 1] = (Math.random() - 0.5) * BOUNDS.y * 2;
      positions[i * 3 + 2] = (Math.random() - 0.5) * BOUNDS.z;
      velocities[i] = 0.25 + Math.random() * 0.8;
      phases[i] = Math.random() * Math.PI * 2;
    }
    return { positions, velocities, phases };
  }, []);

  const sprite = React.useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const ctx = c.getContext("2d")!;
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    if (dark) {
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.3, "rgba(255,180,120,0.9)");
      g.addColorStop(1, "rgba(255,94,51,0)");
    } else {
      g.addColorStop(0, "rgba(190,55,18,0.9)");
      g.addColorStop(0.45, "rgba(217,67,26,0.5)");
      g.addColorStop(1, "rgba(217,67,26,0)");
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }, [dark]);

  useFrame((state, delta) => {
    const pts = ref.current;
    if (!pts) return;
    const arr = (pts.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array;
    const t = state.clock.elapsedTime;
    const px = state.pointer.x * viewport.width * 0.05;
    const d = Math.min(delta, 0.05);
    for (let i = 0; i < COUNT; i++) {
      const iy = i * 3 + 1;
      const ix = i * 3;
      arr[iy] += velocities[i] * d;
      arr[ix] += Math.sin(t * 0.6 + phases[i]) * 0.004 + px * 0.0015;
      if (arr[iy] > BOUNDS.y) {
        arr[iy] = -BOUNDS.y;
        arr[ix] = (Math.random() - 0.5) * BOUNDS.x * 2;
      }
    }
    (pts.geometry.attributes.position as THREE.BufferAttribute).needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={sprite}
        color={dark ? "#ff7d57" : "#c2410c"}
        size={dark ? 0.14 : 0.1}
        sizeAttenuation
        transparent
        opacity={dark ? 0.9 : 0.5}
        depthWrite={false}
        blending={dark ? THREE.AdditiveBlending : THREE.NormalBlending}
      />
    </points>
  );
}

export function ForgeCore({
  reducedMotion = false,
  dark = true,
}: {
  reducedMotion?: boolean;
  dark?: boolean;
}) {
  if (reducedMotion) return null;
  return (
    <>
      <MoltenCore dark={dark} />
      <Embers dark={dark} />
      <EffectComposer enableNormalPass={false}>
        <Bloom
          intensity={dark ? 1.15 : 0.25}
          luminanceThreshold={dark ? 0.18 : 0.5}
          luminanceSmoothing={0.9}
          mipmapBlur
          radius={0.85}
        />
        <Vignette eskil={false} offset={0.25} darkness={dark ? 0.7 : 0.25} />
      </EffectComposer>
    </>
  );
}
