"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

import { useReducedMotion } from "@/lib/use-reduced-motion";

/*
 * A slow field of drifting particles. Motion happens entirely in the vertex
 * shader (cheap), and the speed is deliberately low so it never competes
 * with the text. With prefers-reduced-motion, a single still frame renders.
 */

const COUNT = 900;
const ACCENT = new THREE.Color("#f0b35a");
const NEUTRAL = new THREE.Color("#9aa0aa");

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uPixelRatio;
  attribute float aSize;
  attribute float aSeed;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    float t = uTime * 0.07;
    // Gentle, layered drift; each particle has its own phase.
    p.x += sin(t + aSeed * 6.2831) * 0.35 + sin(t * 0.37 + p.y * 0.4) * 0.25;
    p.y += cos(t * 0.8 + aSeed * 4.0) * 0.30;
    p.z += sin(t * 0.6 + aSeed * 9.0) * 0.20;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = aSize * uPixelRatio * (11.0 / -mv.z);

    vColor = aColor;
    // Slow twinkle, kept subtle.
    vAlpha = 0.55 + 0.25 * sin(uTime * 0.25 + aSeed * 20.0);
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    // Soft round sprite.
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vColor, a * vAlpha);
  }
`;

/** Builds the particle positions, colors, sizes, and per-particle seeds. */
function buildGeometry(): THREE.BufferGeometry {
  // Deterministic pseudo-random so the layout is stable between visits.
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const positions = new Float32Array(COUNT * 3);
  const colors = new Float32Array(COUNT * 3);
  const sizes = new Float32Array(COUNT);
  const seeds = new Float32Array(COUNT);

  for (let i = 0; i < COUNT; i++) {
    positions[i * 3] = (rand() - 0.5) * 22;
    positions[i * 3 + 1] = (rand() - 0.5) * 14;
    positions[i * 3 + 2] = (rand() - 0.5) * 10;

    // Roughly 1 in 8 particles takes the accent color.
    const c = rand() < 0.12 ? ACCENT : NEUTRAL;
    colors.set([c.r, c.g, c.b], i * 3);

    sizes[i] = 1.5 + rand() * 3.5;
    seeds[i] = rand();
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("aColor", new THREE.BufferAttribute(colors, 3));
  geo.setAttribute("aSize", new THREE.BufferAttribute(sizes, 1));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
  return geo;
}

function buildMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 1.5) },
    },
  });
}

function Particles({ animate }: { animate: boolean }) {
  const pointsRef = useRef<THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>>(null);
  const [geometry] = useState(buildGeometry);
  const [material] = useState(buildMaterial);

  // Free GPU memory when the canvas unmounts.
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  useFrame((_, delta) => {
    const points = pointsRef.current;
    if (!animate || !points) return;
    points.material.uniforms.uTime.value += delta;
    // Very slow rotation adds depth without drawing the eye.
    points.rotation.y += delta * 0.006;
  });

  return <points ref={pointsRef} geometry={geometry} material={material} />;
}

export default function ParticleField() {
  const reducedMotion = useReducedMotion();

  return (
    <Canvas
      className="!absolute inset-0"
      camera={{ position: [0, 0, 9], fov: 60 }}
      dpr={[1, 1.5]}
      gl={{ antialias: false, alpha: true, powerPreference: "low-power" }}
      // "demand" renders once and stops: a still frame for reduced motion.
      frameloop={reducedMotion ? "demand" : "always"}
    >
      <Particles animate={!reducedMotion} />
    </Canvas>
  );
}
