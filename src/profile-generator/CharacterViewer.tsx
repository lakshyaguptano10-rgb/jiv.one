import { ContactShadows, OrbitControls, Sparkles } from '@react-three/drei';
import { Canvas, useFrame, type ThreeEvent } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { buildCharacterRig } from './buildCharacter';
import { createCharacterAnimator, type CharacterAnimator } from './characterAnimator';
import type { AnimationStyle, CharacterSpec } from './types';
import { normalizeCharacterSpec } from './types';

function parseAccentHex(spec: CharacterSpec): number {
  const hex = spec.accentEmissive.startsWith('#') ? spec.accentEmissive : `#${spec.accentEmissive}`;
  const parsed = Number.parseInt(hex.slice(1), 16);
  return Number.isNaN(parsed) ? 0x5b9fd4 : parsed;
}

type CharacterModelProps = {
  spec: CharacterSpec;
  animationStyle?: AnimationStyle;
  onAnimatorReady?: (animator: CharacterAnimator) => void;
};

function CharacterModel({ spec, animationStyle, onAnimatorReady }: CharacterModelProps) {
  const groupRef = useRef<THREE.Group>(null);
  const animatorRef = useRef<CharacterAnimator | null>(null);
  const elapsedRef = useRef(0);
  const normalized = useMemo(() => normalizeCharacterSpec(spec), [spec]);
  const accentHex = useMemo(() => parseAccentHex(normalized), [normalized]);

  const rig = useMemo(() => buildCharacterRig(normalized), [normalized]);

  useEffect(() => {
    const animator = createCharacterAnimator(rig, normalized.animation!);
    animatorRef.current = animator;
    onAnimatorReady?.(animator);
  }, [rig, normalized, onAnimatorReady]);

  useEffect(() => {
    if (animationStyle && animatorRef.current) {
      animatorRef.current.setStyle(animationStyle);
    }
  }, [animationStyle]);

  useFrame((state, delta) => {
    elapsedRef.current = state.clock.elapsedTime;
    animatorRef.current?.update(state.clock.elapsedTime, delta);
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    animatorRef.current?.triggerEmote('wave', elapsedRef.current);
  };

  return (
    <group ref={groupRef} onClick={handleClick}>
      <primitive object={rig.group} />
      <Sparkles count={28} scale={[1.2, 1.6, 1.2]} size={1.2} speed={0.2} color={`#${accentHex.toString(16).padStart(6, '0')}`} />
    </group>
  );
}

type CharacterViewerProps = {
  spec: CharacterSpec;
  className?: string;
  animationStyle?: AnimationStyle;
};

export default function CharacterViewer({ spec, className = '', animationStyle }: CharacterViewerProps) {
  const accent = parseAccentHex(normalizeCharacterSpec(spec));

  return (
    <div
      className={`pointer-events-auto relative overflow-hidden rounded-lg border border-white/10 bg-gradient-to-b from-[#0c1420] to-[#060a10] ${className}`}
    >
      <Canvas
        camera={{ position: [0, 0.95, 2.65], fov: 40 }}
        gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}
        style={{ background: 'transparent', touchAction: 'none' }}
      >
        <color attach="background" args={['#080d14']} />
        <fog attach="fog" args={['#080d14', 4, 9]} />
        <hemisphereLight intensity={0.65} color="#ffe8d6" groundColor="#1a1208" />
        <directionalLight position={[3, 5, 2]} intensity={1.5} color="#fff8ee" castShadow />
        <directionalLight position={[-2.5, 2, -1]} intensity={0.55} color="#a8c8e8" />
        <pointLight position={[0, 1.2, 1.5]} intensity={0.45} color={accent} distance={5} />
        <ContactShadows position={[0, 0.04, 0]} opacity={0.45} scale={2.2} blur={2.2} far={1.6} />
        <CharacterModel spec={spec} animationStyle={animationStyle} />
        <OrbitControls
          enablePan={false}
          minDistance={1.9}
          maxDistance={4.2}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={Math.PI / 1.65}
          autoRotate={false}
        />
      </Canvas>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-1 pb-2">
        <p className="text-[0.6rem] tracking-wide text-white/40">Click character to wave · drag to orbit</p>
        <div className="h-8 w-full bg-gradient-to-t from-black/60 to-transparent" />
      </div>
    </div>
  );
}
