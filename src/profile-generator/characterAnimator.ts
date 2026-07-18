import * as THREE from 'three';
import type { CharacterRig } from './buildCharacter';
import type { AnimationStyle, CharacterAnimation } from './types';

export type CharacterAnimator = {
  update: (elapsed: number, delta: number) => void;
  setStyle: (style: AnimationStyle) => void;
  triggerEmote: (type: 'wave', elapsed: number) => void;
  getStyle: () => AnimationStyle;
};

type AnimatorState = {
  rig: CharacterRig;
  animation: CharacterAnimation;
  style: AnimationStyle;
  emote: { type: 'wave'; startElapsed: number } | null;
};

function resetBones(rig: CharacterRig) {
  for (const bone of Object.values(rig.bones)) {
    const baseRot = bone.userData.baseRotation as THREE.Euler | undefined;
    const basePos = bone.userData.basePosition as THREE.Vector3 | undefined;
    if (baseRot) bone.rotation.copy(baseRot);
    if (basePos) bone.position.copy(basePos);
  }
}

function applyWalk(rig: CharacterRig, t: number, anim: CharacterAnimation) {
  const swing = anim.amplitude * 0.55;
  const { armL, armR, legL, legR, hips } = rig.bones;
  legL.rotation.x = Math.sin(t * Math.PI * 2) * swing;
  legR.rotation.x = -Math.sin(t * Math.PI * 2) * swing;
  armL.rotation.x = -Math.sin(t * Math.PI * 2) * swing * 0.75;
  armR.rotation.x = Math.sin(t * Math.PI * 2) * swing * 0.75;
  const baseY = (hips.userData.basePosition as THREE.Vector3).y;
  hips.position.y = baseY + Math.abs(Math.sin(t * Math.PI * 2)) * 0.012 * anim.breathAmount;
}

function applyIdle(rig: CharacterRig, t: number, anim: CharacterAnimation) {
  const { spine, head, armL, armR } = rig.bones;
  const baseSpineY = (spine.userData.basePosition as THREE.Vector3).y;
  const breath = anim.breathAmount * 0.02;
  spine.position.y = baseSpineY + Math.sin(t * 1.8) * breath;
  head.rotation.x = (head.userData.baseRotation as THREE.Euler).x + anim.headTilt + Math.sin(t * 1.2) * 0.03 * anim.breathAmount;
  armL.rotation.x = Math.sin(t * 1.1) * 0.06 * anim.amplitude;
  armR.rotation.x = -Math.sin(t * 1.1) * 0.06 * anim.amplitude;
}

function applyGuard(rig: CharacterRig, t: number, anim: CharacterAnimation) {
  const { armL, armR, legL, legR, spine } = rig.bones;
  armL.rotation.x = -0.55;
  armL.rotation.z = 0.45;
  armR.rotation.x = -0.55;
  armR.rotation.z = -0.45;
  legL.rotation.x = 0.05;
  legR.rotation.x = -0.05;
  if (anim.breathAmount > 0) {
    const baseY = (spine.userData.basePosition as THREE.Vector3).y;
    spine.position.y = baseY + Math.sin(t * 1.2) * 0.008 * anim.breathAmount;
  }
}

function applyThink(rig: CharacterRig, t: number, anim: CharacterAnimation) {
  const { head, armL, spine } = rig.bones;
  head.rotation.x = (head.userData.baseRotation as THREE.Euler).x + anim.headTilt - 0.12;
  head.rotation.z = 0.08;
  armL.rotation.x = -1.1;
  armL.rotation.z = 0.65;
  const baseY = (spine.userData.basePosition as THREE.Vector3).y;
  spine.position.y = baseY + Math.sin(t * 0.9) * 0.012 * anim.breathAmount;
}

function applyWave(rig: CharacterRig, elapsed: number, emoteStart: number) {
  const progress = Math.min((elapsed - emoteStart) / 1.0, 1);
  const { armR, head } = rig.bones;
  const lift = Math.sin(progress * Math.PI);
  armR.rotation.x = -0.25 - lift * 1.4;
  armR.rotation.z = -0.25 - lift * 0.35;
  head.rotation.y = lift * 0.15;
  return progress >= 1;
}

function applyEmissivePulse(rig: CharacterRig, t: number) {
  for (const mat of rig.emissiveMeshes) {
    if (!('emissiveIntensity' in mat)) continue;
    const base = (mat.userData.baseEmissive as number | undefined) ?? mat.emissiveIntensity;
    mat.emissiveIntensity = base * (0.75 + Math.sin(t * 3) * 0.35);
  }
}

export function createCharacterAnimator(rig: CharacterRig, animation: CharacterAnimation): CharacterAnimator {
  const state: AnimatorState = {
    rig,
    animation,
    style: animation.style === 'wave' ? 'idle' : animation.style,
    emote: null,
  };

  const update = (elapsed: number, delta: number) => {
    resetBones(state.rig);
    const t = elapsed * state.animation.speed;

    if (state.emote?.type === 'wave') {
      const done = applyWave(state.rig, elapsed, state.emote.startElapsed);
      if (done) state.emote = null;
    } else {
      switch (state.style) {
        case 'walk':
          applyWalk(state.rig, t, state.animation);
          break;
        case 'guard':
          applyGuard(state.rig, t, state.animation);
          break;
        case 'think':
          applyThink(state.rig, t, state.animation);
          break;
        default:
          applyIdle(state.rig, t, state.animation);
      }
    }

    state.rig.bones.root.rotation.y += delta * 0.1;

    if (state.animation.emissivePulse) {
      applyEmissivePulse(state.rig, t);
    }

    if (state.rig.cape) {
      state.rig.cape.rotation.x = 0.15 + Math.sin(t * 2) * 0.04 * state.animation.amplitude;
    }
  };

  return {
    update,
    setStyle: (style: AnimationStyle) => {
      state.style = style;
      state.emote = null;
    },
    triggerEmote: (type: 'wave', emoteElapsed: number) => {
      if (type === 'wave') {
        state.emote = { type: 'wave', startElapsed: emoteElapsed };
      }
    },
    getStyle: () => state.style,
  };
}

export function setAnimationStyle(animator: CharacterAnimator, style: AnimationStyle) {
  animator.setStyle(style);
}

export function triggerEmote(animator: CharacterAnimator, emote: 'wave', elapsed: number) {
  animator.triggerEmote(emote, elapsed);
}
