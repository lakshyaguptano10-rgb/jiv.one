import * as THREE from 'three';
import type { BodyBuild, CharacterSpec, Stance } from './types';
import { normalizeCharacterSpec } from './types';
import {
  addBodyOutline,
  addChestSigil,
  addCurvedCape,
  addFaceFeatures,
  addJivPedestal,
  createAccentMaterial,
  createCapsule,
  createClothMaterial,
  createEyeMaterial,
  createIrisMaterial,
  createSkinMaterial,
  createSphere,
  getRaceProfile,
} from './characterVisuals';

export type CharacterBones = {
  root: THREE.Group;
  hips: THREE.Group;
  spine: THREE.Group;
  head: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
};

export type CharacterRig = {
  group: THREE.Group;
  bones: CharacterBones;
  emissiveMeshes: THREE.Material[];
  cape?: THREE.Object3D;
};

function parseColor(hex: string, fallback = 0xffffff): number {
  const normalized = hex.startsWith('#') ? hex : `#${hex}`;
  const parsed = Number.parseInt(normalized.slice(1), 16);
  return Number.isNaN(parsed) ? fallback : parsed;
}

function buildScale(build: BodyBuild, height: number) {
  const base = height || 1;
  if (build === 'broad') return { x: 1.15 * base, y: base, z: 1.1 * base };
  if (build === 'slim') return { x: 0.88 * base, y: base, z: 0.9 * base };
  return { x: base, y: base, z: base };
}

function createBone(name: string): THREE.Group {
  const bone = new THREE.Group();
  bone.name = name;
  bone.userData.boneName = name;
  bone.userData.baseRotation = new THREE.Euler(0, 0, 0);
  bone.userData.basePosition = new THREE.Vector3();
  return bone;
}

function setBoneBase(bone: THREE.Group) {
  bone.userData.baseRotation = bone.rotation.clone();
  bone.userData.basePosition = bone.position.clone();
}

function stanceLegSpread(stance: Stance, scale: { x: number; y: number; z: number }) {
  if (stance === 'wide') return 0.2 * scale.x;
  if (stance === 'lean') return 0.12 * scale.x;
  return 0.14 * scale.x;
}

function hairMaterial(color: number) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0.04 });
}

function addHair(parent: THREE.Group, spec: CharacterSpec) {
  const hairColor = parseColor(spec.face.hairColor, 0x2c1810);
  const hairMat = hairMaterial(hairColor);
  const style = spec.face.hairStyle.toLowerCase();

  if (style.includes('hood') || style.includes('hooded')) {
    const cowl = new THREE.Mesh(
      new THREE.SphereGeometry(0.31, 28, 28, 0, Math.PI * 2, 0, Math.PI * 0.5),
      hairMat,
    );
    cowl.rotation.x = Math.PI * 0.1;
    cowl.position.set(0, 0.08, -0.05);
    parent.add(cowl);
    const shoulder = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.05), hairMat);
    shoulder.position.set(0, 0.18, 0.1);
    parent.add(shoulder);
    return;
  }

  if (style.includes('short') || style.includes('cropped')) {
    const cap = new THREE.Mesh(createSphere(0.28, 24), hairMat);
    cap.scale.y = 0.55;
    cap.position.y = 0.06;
    parent.add(cap);
    return;
  }

  if (style.includes('flow') || style.includes('long')) {
    const top = new THREE.Mesh(createSphere(0.27, 24), hairMat);
    top.scale.y = 0.65;
    top.position.y = 0.05;
    parent.add(top);
    const strand = new THREE.Mesh(createCapsule(0.1, 0.48, 10, 16), hairMat);
    strand.position.set(0, -0.18, 0.08);
    parent.add(strand);
    return;
  }

  const defaultHair = new THREE.Mesh(createSphere(0.29, 24), hairMat);
  defaultHair.scale.y = 0.58;
  defaultHair.position.y = 0.04;
  parent.add(defaultHair);
}

function addHeadwear(parent: THREE.Group, spec: CharacterSpec, emissiveMeshes: THREE.Material[]) {
  const headwear = spec.apparel.headwear?.toLowerCase();
  if (!headwear) return;

  const accent = parseColor(spec.apparel.accentColor, 0xc8d0dc);
  const emissive = parseColor(spec.accentEmissive, 0x000000);
  const mat = createAccentMaterial(
    accent,
    emissive,
    0.22,
    emissiveMeshes,
    headwear.includes('circlet') ? 0.85 : 0.35,
  );

  if (headwear.includes('circlet')) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.028, 16, 48), mat);
    ring.position.y = 0.18;
    ring.rotation.x = Math.PI / 2;
    parent.add(ring);
    return;
  }

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.12, 24), mat);
  cap.position.y = 0.22;
  parent.add(cap);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.03, 32), mat);
  brim.position.y = 0.16;
  parent.add(brim);
}

function addApparelOnSpine(
  spine: THREE.Group,
  spec: CharacterSpec,
  scale: { x: number; y: number; z: number },
  emissiveMeshes: THREE.Material[],
): THREE.Object3D | undefined {
  const primary = parseColor(spec.apparel.primaryColor, 0x4a4035);
  const accent = parseColor(spec.apparel.accentColor, 0xa89070);
  const emissive = parseColor(spec.accentEmissive, 0x000000);

  const torsoMat = createClothMaterial(primary, emissive, 0.1, emissiveMeshes);
  const accentMat = createAccentMaterial(accent, emissive, 0.18, emissiveMeshes);

  const style = spec.apparel.style.toLowerCase();
  const jacket = new THREE.Mesh(createCapsule(0.28 * scale.x, 0.52 * scale.y, 14, 24), torsoMat);
  jacket.scale.set(1, 1, 0.75 * scale.z);
  jacket.position.y = 0.05 * scale.y;
  addBodyOutline(jacket, spine);

  if (style.includes('formal') || style.includes('ceremonial')) {
    const lapelGeo = createCapsule(0.04, 0.32, 8, 12);
    const lapel = new THREE.Mesh(lapelGeo, accentMat);
    lapel.position.set(-0.12 * scale.x, 0.08, 0.18 * scale.z);
    lapel.rotation.z = 0.15;
    spine.add(lapel);
    const lapelR = lapel.clone();
    lapelR.position.x = 0.12 * scale.x;
    lapelR.rotation.z = -0.15;
    spine.add(lapelR);
  }

  if (style.includes('utilitarian') || style.includes('explorer')) {
    const strap = new THREE.Mesh(createCapsule(0.045, 0.48, 8, 12), accentMat);
    strap.position.set(0.22 * scale.x, 0.05, 0);
    strap.rotation.z = -0.2;
    spine.add(strap);
  }

  if (spec.traits.some((t) => t.toLowerCase().includes('bold'))) {
    const padGeo = createCapsule(0.08, 0.14, 8, 16);
    const padL = new THREE.Mesh(padGeo, accentMat);
    padL.position.set(-0.36 * scale.x, 0.22 * scale.y, 0);
    spine.add(padL);
    const padR = padL.clone();
    padR.position.x = 0.36 * scale.x;
    spine.add(padR);
  }

  addChestSigil(spine, accent, scale);

  if (!spec.apparel.cape) return undefined;
  return addCurvedCape(spine, accentMat, scale);
}

export function buildCharacterRig(inputSpec: CharacterSpec): CharacterRig {
  const spec = normalizeCharacterSpec(inputSpec);
  const animation = spec.animation!;
  const scale = buildScale(spec.body.build, spec.body.height);
  const race = getRaceProfile(spec.body.race);
  const emissiveMeshes: THREE.Material[] = [];

  const root = createBone('root');
  const hips = createBone('hips');
  const spine = createBone('spine');
  const head = createBone('head');
  const armL = createBone('armL');
  const armR = createBone('armR');
  const legL = createBone('legL');
  const legR = createBone('legR');

  root.add(hips);
  hips.add(spine);
  hips.add(legL);
  hips.add(legR);
  spine.add(head);
  spine.add(armL);
  spine.add(armR);

  root.position.y = 0.15;
  hips.position.y = 0.05 * scale.y;

  if (animation.stance === 'lean') {
    spine.rotation.z = 0.06;
    spine.userData.baseRotation.z = 0.06;
  }

  const legSpread = stanceLegSpread(animation.stance, scale);
  legL.position.set(-legSpread, -0.05 * scale.y, 0);
  legR.position.set(legSpread, -0.05 * scale.y, 0);
  legL.userData.legSide = 'L';
  legR.userData.legSide = 'R';
  armL.userData.armSide = 'L';
  armR.userData.armSide = 'R';

  const skinColor = parseColor(spec.body.skinTone, 0xc68642);
  const skinMat = createSkinMaterial(skinColor);
  const eyeColor = parseColor(spec.face.eyeColor, 0x9eb4d0);
  const eyeMat = createEyeMaterial(eyeColor, emissiveMeshes);
  const irisMat = createIrisMaterial(eyeColor);

  const clothColor = parseColor(spec.apparel.primaryColor, 0x4a4035);
  const limbMat = createClothMaterial(
    clothColor,
    parseColor(spec.accentEmissive, 0x000000),
    0.06,
    emissiveMeshes,
  );

  spine.position.y = 0.15 * scale.y;

  const torso = new THREE.Mesh(createCapsule(0.22 * scale.x, 0.48 * scale.y, 14, 24), skinMat);
  torso.position.y = 0.05 * scale.y;
  addBodyOutline(torso, spine);

  const cape = addApparelOnSpine(spine, spec, scale, emissiveMeshes);

  head.position.y = 0.38 * scale.y;
  const headMesh = new THREE.Mesh(createSphere(0.26 * scale.y, 32), skinMat);
  headMesh.scale.set(race.headScale.x, race.headScale.y, race.headScale.z);
  head.add(headMesh);

  addFaceFeatures(head, skinMat, race, scale);

  const eyeRadius = 0.042 * race.eyeScale;
  const eyeGeo = createSphere(eyeRadius, 16);
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.position.set(-0.09 * scale.x, 0.02, 0.22 * scale.z);
  head.add(eyeL);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.09 * scale.x;
  head.add(eyeR);

  const irisGeo = createSphere(eyeRadius * 0.55, 12);
  const irisL = new THREE.Mesh(irisGeo, irisMat);
  irisL.position.set(-0.09 * scale.x, 0.02, 0.248 * scale.z);
  head.add(irisL);
  const irisR = irisL.clone();
  irisR.position.x = 0.09 * scale.x;
  head.add(irisR);

  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x0a0f18 });
  const pupilL = new THREE.Mesh(createSphere(eyeRadius * 0.28, 12), pupilMat);
  pupilL.position.set(-0.09 * scale.x, 0.02, 0.262 * scale.z);
  head.add(pupilL);
  const pupilR = pupilL.clone();
  pupilR.position.x = 0.09 * scale.x;
  head.add(pupilR);

  addHair(head, spec);

  if (spec.face.facialHair) {
    const beard = new THREE.Mesh(createCapsule(0.06, 0.14, 8, 14), hairMaterial(parseColor(spec.face.hairColor, 0x2c1810)));
    beard.position.set(0, -0.14, 0.2 * scale.z);
    head.add(beard);
  }

  addHeadwear(head, spec, emissiveMeshes);

  const armLen = 0.42 * scale.y;
  armL.position.set(-0.28 * scale.x, 0.22 * scale.y, 0);
  armR.position.set(0.28 * scale.x, 0.22 * scale.y, 0);
  armL.rotation.z = 0.25;
  armR.rotation.z = -0.25;
  armL.userData.baseRotation.z = 0.25;
  armR.userData.baseRotation.z = -0.25;

  const armMeshL = new THREE.Mesh(createCapsule(0.075, armLen, 12, 20), limbMat);
  armMeshL.position.y = -armLen / 2;
  addBodyOutline(armMeshL, armL);
  const handL = new THREE.Mesh(createSphere(0.065, 16), skinMat);
  handL.position.y = -armLen - 0.02;
  armL.add(handL);

  const armMeshR = new THREE.Mesh(createCapsule(0.075, armLen, 12, 20), limbMat);
  armMeshR.position.y = -armLen / 2;
  addBodyOutline(armMeshR, armR);
  const handR = handL.clone();
  handR.position.y = -armLen - 0.02;
  armR.add(handR);

  const legLen = 0.48 * scale.y;
  const legMeshL = new THREE.Mesh(createCapsule(0.095, legLen, 12, 20), limbMat);
  legMeshL.position.y = -legLen / 2;
  addBodyOutline(legMeshL, legL);

  const legMeshR = new THREE.Mesh(createCapsule(0.095, legLen, 12, 20), limbMat);
  legMeshR.position.y = -legLen / 2;
  addBodyOutline(legMeshR, legR);

  const bootMat = createAccentMaterial(0x1a1a22, 0x000000, 0, emissiveMeshes, 0.55);
  const bootL = new THREE.Mesh(createCapsule(0.08, 0.12, 10, 16), bootMat);
  bootL.position.set(0, -legLen - 0.04, 0.03);
  legL.add(bootL);
  const bootR = bootL.clone();
  legR.add(bootR);

  addJivPedestal(root, parseColor(spec.accentEmissive, 0x5b9fd4));

  setBoneBase(hips);
  setBoneBase(spine);
  setBoneBase(head);
  setBoneBase(armL);
  setBoneBase(armR);
  setBoneBase(legL);
  setBoneBase(legR);

  return {
    group: root,
    bones: { root, hips, spine, head, armL, armR, legL, legR },
    emissiveMeshes,
    cape,
  };
}

export function buildCharacterFromSpec(spec: CharacterSpec): THREE.Group {
  return buildCharacterRig(spec).group;
}
