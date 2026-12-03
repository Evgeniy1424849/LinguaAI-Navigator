"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float, Html, MeshDistortMaterial, Sparkles } from "@react-three/drei";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { FEATURED_LANGUAGES, LANGUAGE_META, type Language } from "@/lib/types";
import { Flag } from "./flag";

export type Spotlight = Partial<Record<Language, { name: string; tag: string; price: string; rating: number } | null>>;

interface Props {
  active: Language | null;
  onSelect: (l: Language) => void;
  dark: boolean;
  spotlight: Spotlight;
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

// One orbit per featured language, spread in radius, tilt and phase so labels don't collide.
const ORBITS = Object.fromEntries(
  FEATURED_LANGUAGES.map((l, i) => [l, {
    radius: 2.55 + i * 0.42,
    tilt: [0.35, -0.5, 0.15, -0.25, 0.5][i % 5],
    speed: 0.32 - i * 0.035,
    phase: (i * 2 * Math.PI) / FEATURED_LANGUAGES.length,
    size: 0.3 - i * 0.015,
  }]),
) as Record<Language, { radius: number; tilt: number; speed: number; phase: number; size: number }>;

function LanguagePlanet({ lang, active, onSelect, dark, info }: { lang: Language; active: boolean; onSelect: (l: Language) => void; dark: boolean; info: Spotlight[Language] }) {
  const group = useRef<THREE.Group>(null);
  const planet = useRef<THREE.Mesh>(null);
  const [hover, setHover] = useState(false);
  const o = ORBITS[lang];
  const color = LANGUAGE_META[lang].color;

  const angle = useRef(o.phase);
  useFrame((_, dt) => {
    if (!hover) angle.current += dt * o.speed; // satellite pauses while hovered so it's easy to read and click
    const t = angle.current;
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
        {/* glass satellite tinted with the language colour */}
        <meshPhysicalMaterial color={color} emissive={color} emissiveIntensity={active || hover ? 0.55 : 0.18}
          roughness={0.05} metalness={0} transmission={0.6} thickness={0.6} clearcoat={1} clearcoatRoughness={0.1} transparent opacity={0.9} />
        <Html center distanceFactor={7} zIndexRange={[20, 0]}>
          <div className="relative flex flex-col items-center"
            onPointerEnter={() => setHover(true)} onPointerLeave={() => setHover(false)}>
            <button onClick={() => onSelect(lang)} aria-label={LANGUAGE_META[lang].label}
              className={`grid h-12 w-12 place-items-center rounded-full border backdrop-blur-md transition-all duration-300 ${
                active ? "scale-110 border-white/80 bg-white/30 shadow-[0_0_30px_rgba(255,255,255,.5)]" : "border-white/40 bg-white/10 hover:scale-110 hover:border-white/80"
              }`}
              style={{ boxShadow: `0 0 26px ${color}${active || hover ? "cc" : "66"}` }}>
              <Flag lang={lang} className="text-[30px] ring-white/40" />
            </button>
            <span className={`mt-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold backdrop-blur-md ${
              active ? "bg-white text-slate-900" : dark ? "bg-black/40 text-white" : "bg-white/70 text-slate-800"}`}>
              {LANGUAGE_META[lang].native}
            </span>
            {hover && info && (
              <div className={`pointer-events-none absolute bottom-full mb-3 w-52 rounded-2xl border p-3 text-left shadow-2xl backdrop-blur-xl ${
                dark ? "border-white/15 bg-slate-900/80 text-white" : "border-slate-200 bg-white/90 text-slate-900"}`}>
                <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider opacity-60">Лучший репетитор</div>
                <div className="text-sm font-semibold leading-tight">{info.name}</div>
                <div className="mt-1 text-xs opacity-75">★ {info.rating} · {info.tag}</div>
                <div className="mt-1 text-xs font-semibold" style={{ color }}>от {info.price}</div>
              </div>
            )}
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

export default function HeroScene({ active, onSelect, dark, spotlight }: Props) {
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
      {FEATURED_LANGUAGES.map((l) => (
        <LanguagePlanet key={l} lang={l} active={active === l} onSelect={onSelect} dark={dark} info={spotlight[l]} />
      ))}
      <Sparkles count={90} scale={[11, 7, 6]} size={2.2} speed={0.35} color={dark ? "#c4b5fd" : "#8b5cf6"} opacity={dark ? 0.8 : 0.5} />
      <Rig />
    </Canvas>
  );
}
