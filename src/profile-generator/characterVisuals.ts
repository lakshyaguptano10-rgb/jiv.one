import * as THREE from 'three';

export type RaceProfile = {
  skinTones: string[];
  headScale: { x: number; y: number; z: number };
  eyeScale: number;
  hairColors: string[];
};

export const RACE_PROFILES: Record<string, RaceProfile> = {
  'East Asian': {
    skinTones: ['#f5d0b5', '#e8bf9a', '#ddb896', '#c9a882'],
    headScale: { x: 0.96, y: 1.02, z: 0.94 },
    eyeScale: 0.88,
    hairColors: ['#1a1a1a', '#2c1810', '#0d0d0d'],
  },
  'South Asian': {
    skinTones: ['#c68642', '#a86532', '#8d5524', '#d4a574', '#e0ac69'],
    headScale: { x: 0.98, y: 1, z: 0.97 },
    eyeScale: 0.95,
    hairColors: ['#1a1a1a', '#2c1810', '#4a3728'],
  },
  African: {
    skinTones: ['#6b4423', '#5c3d20', '#8d5524', '#4a3020', '#3d2518'],
    headScale: { x: 1.02, y: 1, z: 1.02 },
    eyeScale: 1.05,
    hairColors: ['#1a1a1a', '#0d0d0d', '#2c1810'],
  },
  European: {
    skinTones: ['#f1c27d', '#e0ac69', '#d4a574', '#c68642', '#ffe4c4'],
    headScale: { x: 0.94, y: 1.04, z: 0.92 },
    eyeScale: 1,
    hairColors: ['#4a3728', '#8b6914', '#1a1a1a', '#c0c0c0', '#2c1810'],
  },
  'Middle Eastern': {
    skinTones: ['#c68642', '#a86532', '#d4a574', '#8d5524', '#b87850'],
    headScale: { x: 0.97, y: 1.01, z: 0.98 },
    eyeScale: 0.98,
    hairColors: ['#1a1a1a', '#2c1810', '#4a3728', '#8b6914'],
  },
  Indigenous: {
    skinTones: ['#8d5524', '#6b4423', '#a86532', '#c68642', '#5c3d20'],
    headScale: { x: 1, y: 0.98, z: 1.01 },
    eyeScale: 1.02,
    hairColors: ['#1a1a1a', '#2c1810', '#4a3728'],
  },
  Latino: {
    skinTones: ['#c68642', '#d4a574', '#a86532', '#8d5524', '#e0ac69'],
    headScale: { x: 0.99, y: 1, z: 0.99 },
    eyeScale: 1,
    hairColors: ['#1a1a1a', '#2c1810', '#4a3728', '#8b6914'],
  },
  'Mixed heritage': {
    skinTones: ['#d4a574', '#c68642', '#e0ac69', '#a86532', '#8d5524', '#f1c27d'],
    headScale: { x: 1, y: 1, z: 1 },
    eyeScale: 1,
    hairColors: ['#2c1810', '#4a3728', '#1a1a1a', '#8b6914', '#c0c0c0'],
  },
};

export function getRaceProfile(race: string): RaceProfile {
  return RACE_PROFILES[race] ?? RACE_PROFILES['Mixed heritage'];
}

export function createSkinMaterial(color: number): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.62,
    metalness: 0.02,
    emissive: new THREE.Color(color).multiplyScalar(0.04),
    emissiveIntensity: 0.35,
  });
}

export function createClothMaterial(
  color: number,
  emissive: number,
  emissiveIntensity: number,
  list: THREE.Material[],
): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive,
    emissiveIntensity,
    roughness: 0.72,
    metalness: 0.04,
  });
  mat.userData.baseEmissive = emissiveIntensity;
  list.push(mat);
  return mat;
}

export function createAccentMaterial(
  color: number,
  emissive: number,
  emissiveIntensity: number,
  list: THREE.Material[],
  metalness = 0.35,
): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive,
    emissiveIntensity,
    metalness,
    roughness: 0.32,
  });
  mat.userData.baseEmissive = emissiveIntensity;
  list.push(mat);
  return mat;
}

export function createEyeMaterial(color: number, list: THREE.Material[]): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.2,
    metalness: 0.05,
  });
  mat.userData.baseEmissive = 0;
  list.push(mat);
  return mat;
}

export function createIrisMaterial(color: number): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.15,
    roughness: 0.35,
    metalness: 0.1,
  });
}

/** Subtle body outline — skip head to keep facial features visible. */
export function addBodyOutline(mesh: THREE.Mesh, parent: THREE.Object3D, color = 0x0a0e14, scale = 1.04) {
  const shell = mesh.clone();
  shell.material = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
  shell.scale.setScalar(scale);
  parent.add(shell);
  parent.add(mesh);
}

export function createCapsule(radius: number, length: number, capSegments = 12, radialSegments = 20) {
  return new THREE.CapsuleGeometry(radius, Math.max(length - radius * 2, 0.05), capSegments, radialSegments);
}

export function createSphere(radius: number, segments = 24) {
  return new THREE.SphereGeometry(radius, segments, segments);
}

export function addJivPedestal(parent: THREE.Group, accentHex: number) {
  const ringMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 0.3,
    metalness: 0.65,
    roughness: 0.25,
  });
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x121820,
    metalness: 0.4,
    roughness: 0.55,
  });

  const disk = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.06, 32), baseMat);
  disk.position.y = 0.03;
  parent.add(disk);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.025, 12, 48), ringMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.07;
  parent.add(ring);
}

export function addChestSigil(parent: THREE.Group, accentHex: number, scale: { x: number; y: number; z: number }) {
  const mat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 0.4,
    metalness: 0.7,
    roughness: 0.2,
  });
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.045 * scale.y, 0), mat);
  gem.position.set(0, 0.16 * scale.y, 0.2 * scale.z);
  parent.add(gem);
}

/** Curved cape panels — avoids flat rectangle artifact. */
export function addCurvedCape(
  spine: THREE.Group,
  mat: THREE.Material,
  scale: { x: number; y: number; z: number },
): THREE.Group {
  const capeRoot = new THREE.Group();
  capeRoot.position.set(0, 0.12 * scale.y, -0.16 * scale.z);
  const panelCount = 5;
  for (let i = 0; i < panelCount; i += 1) {
    const t = i / (panelCount - 1) - 0.5;
    const angle = t * 0.55;
    const panel = new THREE.Mesh(new THREE.BoxGeometry(0.15 * scale.x, 0.88 * scale.y, 0.025), mat);
    panel.position.x = Math.sin(angle) * 0.38 * scale.x;
    panel.position.z = -Math.abs(Math.cos(angle)) * 0.06;
    panel.rotation.y = angle;
    capeRoot.add(panel);
  }
  spine.add(capeRoot);
  return capeRoot;
}

export function addFaceFeatures(
  head: THREE.Group,
  skinMat: THREE.Material,
  race: RaceProfile,
  scale: { x: number; y: number; z: number },
) {
  const nose = new THREE.Mesh(createCapsule(0.028 * scale.y, 0.07 * scale.y, 6, 10), skinMat);
  nose.position.set(0, -0.02, 0.24 * scale.z);
  nose.rotation.x = Math.PI / 2;
  head.add(nose);

  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.2 * scale.x, 0.025, 0.04), skinMat);
  brow.position.set(0, 0.08, 0.21 * scale.z);
  head.add(brow);
}
