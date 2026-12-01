"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float, Html, MeshDistortMaterial, Sparkles } from "@react-three/drei";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { LANGUAGES, LANGUAGE_META, type Language } from "@/lib/types";

interface Props {
  active: Language | null;
  onSelect: (l: Language) => void;
  dark: boolean;
}

/** Dotted globe made of points distributed with a Fibonacci lattice. */
function DottedGlobe({ dark }: { dark: boolean }) {
  const ref = useRef<THREE.Points>(null);
  const geometry = useMemo(() => {
    const n = 1400, r = 1.62, pts = new Float32Array(n * 3);
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 2, rad = Math.sqrt(1 - y * y), th = golden * i;
      pts.set([Math.cos(th) * rad * r, y * r, Math.sin(th) * rad * r], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pts, 3));
    return g;
  }, []);
  useFrame((_, dt) => { if (ref.current) ref.current.rotation.y += dt * 0.08; });
  return (
    <points ref={ref} geometry={geometry}>
      <pointsMaterial size={0.022} color={dark ? "#a5b4fc" : "#6366f1"} transparent opacity={dark ? 0.75 : 0.55} sizeAttenuation />
    </points>
  );
}

function Core({ dark }: { dark: boolean }) {
  const shell = useRef<THREE.Mesh>(null);
  useFrame((s, dt) => {
    if (!shell.current) return;
    shell.current.rotation.x += dt * 0.05;
    shell.current.rotation.y -= dt * 0.07;
  });
  return (
    <group>
      <mesh>
        <sphereGeometry args={[1.18, 96, 96]} />
        <MeshDistortMaterial
          color={dark ? "#4f46e5" : "#818cf8"}
          emissive={dark ? "#3b0764" : "#c7d2fe"}
          emissiveIntensity={dark ? 0.6 : 0.25}
          roughness={0.15}
          metalness={0.35}
          distort={0.32}
          speed={1.6}
        />
      </mesh>
      <mesh ref={shell}>
        <icosahedronGeometry args={[1.9, 1]} />
        <meshBasicMaterial color={dark ? "#f0abfc" : "#a855f7"} wireframe transparent opacity={dark ? 0.16 : 0.12} />
      </mesh>
    </group>
  );
}

const ORBITS: Record<Language, { radius: number; tilt: number; speed: number; phase: number; size: number }> = {
  en: { radius: 2.7, tilt: 0.35, speed: 0.32, phase: 0, size: 0.3 },
  es: { radius: 3.25, tilt: -0.5, speed: 0.24, phase: 2.1, size: 0.26 },
  fr: { radius: 3.8, tilt: 0.15, speed: 0.19, phase: 4.2, size: 0.24 },
};

function LanguagePlanet({ lang, active, onSelect, dark }: { lang: Language; active: boolean; onSelect: (l: Language) => void; dark: boolean }) {
  const group = useRef<THREE.Group>(null);
  const planet = useRef<THREE.Mesh>(null);
  const [hover, setHover] = useState(false);
  const o = ORBITS[lang];
  const color = LANGUAGE_META[lang].color;

  useFrame(({ clock }, dt) => {
    const t = clock.getElapsedTime() * o.speed + o.phase;
    if (planet.current) {
      planet.current.position.set(Math.cos(t) * o.radius, 0, Math.sin(t) * o.radius);
      const target = active || hover ? 1.45 : 1;
      planet.current.scale.lerp(new THREE.Vector3(target, target, target), Math.min(1, dt * 6));
      planet.current.rotation.y += dt;
    }
  });

  return (
    <group ref={group} rotation={[o.tilt, 0, o.tilt * 0.4]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[o.radius, active ? 0.008 : 0.004, 8, 200]} />
        <meshBasicMaterial color={color} transparent opacity={active ? 0.9 : dark ? 0.3 : 0.35} />
      </mesh>
      <mesh
        ref={planet}
        onClick={(e) => { e.stopPropagation(); onSelect(lang); }}
        onPointerOver={(e) => { e.stopPropagation(); setHover(true); document.body.style.cursor = "pointer"; }}
        onPointerOut={() => { setHover(false); document.body.style.cursor = ""; }}
      >
        <sphereGeometry args={[o.size, 48, 48]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={active ? 1.1 : 0.45} roughness={0.25} metalness={0.2} />
        <Html center distanceFactor={7} position={[0, o.size + 0.38, 0]} zIndexRange={[10, 0]} style={{ pointerEvents: "none" }}>
          <div
            className={`whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold backdrop-blur-md transition-all ${
              active ? "scale-110 border-transparent bg-white text-slate-900 shadow-lg" : "border-white/30 bg-black/30 text-white"
            }`}
          >
            {LANGUAGE_META[lang].flag} {LANGUAGE_META[lang].native}
          </div>
        </Html>
      </mesh>
    </group>
  );
}

/** Smooth camera parallax following the pointer. */
function Rig() {
  const { camera, pointer, size } = useThree();
  useFrame((_, dt) => {
    const targetZ = size.width / size.height < 1 ? 11.5 : 8.2; // pull back on portrait screens so orbits fit
    camera.position.z += (targetZ - camera.position.z) * Math.min(1, dt * 3);
    camera.position.x += (pointer.x * 1.1 - camera.position.x) * Math.min(1, dt * 2);
    camera.position.y += (pointer.y * 0.7 + 0.6 - camera.position.y) * Math.min(1, dt * 2);
    camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function HeroScene({ active, onSelect, dark }: Props) {
  return (
    <Canvas camera={{ position: [0, 0.6, 8.2], fov: 45 }} dpr={[1, 1.8]} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={dark ? 0.35 : 0.7} />
      <pointLight position={[5, 5, 5]} intensity={dark ? 60 : 40} color="#a5b4fc" />
      <pointLight position={[-5, -3, 2]} intensity={dark ? 50 : 30} color="#f472b6" />
      <directionalLight position={[0, 4, 6]} intensity={dark ? 0.6 : 1.1} />
      <Float speed={1.4} rotationIntensity={0.25} floatIntensity={0.6}>
        <Core dark={dark} />
        <DottedGlobe dark={dark} />
      </Float>
      {LANGUAGES.map((l) => (
        <LanguagePlanet key={l} lang={l} active={active === l} onSelect={onSelect} dark={dark} />
      ))}
      <Sparkles count={90} scale={[11, 7, 6]} size={2.2} speed={0.35} color={dark ? "#c4b5fd" : "#8b5cf6"} opacity={dark ? 0.8 : 0.5} />
      <Rig />
    </Canvas>
  );
}
