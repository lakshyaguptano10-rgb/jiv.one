import * as THREE from 'three';
import type { MonumentType } from '../data/monuments';

function emissiveMat(color: number, emissive: number, roughness = 0.55): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: emissive,
    roughness,
    metalness: 0.1,
  });
}

function buildDefenceDeterrence(accent: number): THREE.Group {
  const group = new THREE.Group();
  const concrete = emissiveMat(0x6a6e72, 0.08);
  const alert = emissiveMat(accent, 0.22);

  const foundation = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.04, 0.28), concrete);
  foundation.position.y = 0.02;
  group.add(foundation);

  const bunker = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 0.18), concrete);
  bunker.position.set(-0.04, 0.09, 0);
  group.add(bunker);

  const slit = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.04), emissiveMat(0x2a2e32, 0.04));
  slit.position.set(-0.04, 0.09, 0.1);
  group.add(slit);

  const tower = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.08), concrete);
  tower.position.set(0.1, 0.18, -0.02);
  group.add(tower);

  const radarDish = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.015, 10), alert);
  radarDish.position.set(0.1, 0.34, -0.02);
  radarDish.rotation.x = Math.PI / 2;
  group.add(radarDish);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.1, 6), alert);
  mast.position.set(0.1, 0.38, -0.02);
  group.add(mast);

  const wall = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.14, 0.22), concrete);
  wall.position.set(-0.14, 0.11, 0);
  group.add(wall);

  const beacon = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.03), emissiveMat(0xff5544, 0.55));
  beacon.position.set(0.1, 0.42, -0.02);
  group.add(beacon);

  return group;
}

function buildLogisticsManagement(accent: number): THREE.Group {
  const group = new THREE.Group();
  const steel = emissiveMat(0x8899aa, 0.08);
  const accentMat = emissiveMat(accent, 0.2);

  const slab = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.03, 0.26), steel);
  slab.position.y = 0.015;
  group.add(slab);

  const warehouse = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.18), emissiveMat(0xb8c0c8, 0.07));
  warehouse.position.set(0, 0.1, 0);
  group.add(warehouse);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.02, 0.2), accentMat);
  roof.position.set(0, 0.18, 0);
  group.add(roof);

  for (let i = 0; i < 3; i += 1) {
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.01), steel);
    door.position.set(-0.08 + i * 0.08, 0.08, 0.095);
    group.add(door);
  }

  const craneBase = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.02, 0.04), steel);
  craneBase.position.set(0.14, 0.02, -0.06);
  group.add(craneBase);

  const craneMast = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.26, 0.025), accentMat);
  craneMast.position.set(0.14, 0.15, -0.06);
  group.add(craneMast);

  const craneArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.02, 0.02), accentMat);
  craneArm.position.set(0.06, 0.28, -0.06);
  group.add(craneArm);

  const container = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.05), emissiveMat(0x4a7ab8, 0.12));
  container.position.set(-0.1, 0.05, 0.1);
  group.add(container);

  return group;
}

function buildEducationSkills(accent: number): THREE.Group {
  const group = new THREE.Group();
  const stone = emissiveMat(0xc8c0b4, 0.07);
  const accentMat = emissiveMat(accent, 0.22);

  const quad = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.025, 0.24), stone);
  quad.position.y = 0.012;
  group.add(quad);

  const mainHall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.14), stone);
  mainHall.position.set(-0.04, 0.08, 0);
  group.add(mainHall);

  const hallRoof = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.06, 4), accentMat);
  hallRoof.position.set(-0.04, 0.17, 0);
  hallRoof.rotation.y = Math.PI / 4;
  group.add(hallRoof);

  const libraryTower = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.22, 0.07), accentMat);
  libraryTower.position.set(0.1, 0.13, -0.02);
  group.add(libraryTower);

  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.06, 4), emissiveMat(0xf0ece4, 0.15));
  spire.position.set(0.1, 0.27, -0.02);
  group.add(spire);

  const wingA = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.1), stone);
  wingA.position.set(-0.12, 0.06, 0.08);
  group.add(wingA);

  const wingB = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.1), stone);
  wingB.position.set(0.04, 0.06, 0.1);
  group.add(wingB);

  for (const [x, z] of [
    [-0.04, -0.1],
    [0.06, -0.08],
  ]) {
    const windowRow = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.01), emissiveMat(0xffeeaa, 0.35));
    windowRow.position.set(x, 0.09, z);
    group.add(windowRow);
  }

  return group;
}

function buildFloraFauna(accent: number): THREE.Group {
  const group = new THREE.Group();
  const frame = emissiveMat(0x889980, 0.08);
  const glass = emissiveMat(accent, 0.15, 0.2);
  glass.transparent = true;
  glass.opacity = 0.85;

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.03, 12), frame);
  base.position.y = 0.015;
  group.add(base);

  const domeFrame = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), frame);
  domeFrame.position.y = 0.03;
  group.add(domeFrame);

  const domeGlass = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), glass);
  domeGlass.position.y = 0.04;
  group.add(domeGlass);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.1, 6), emissiveMat(0x6b4a2a, 0.06));
  trunk.position.set(0, 0.08, 0);
  group.add(trunk);

  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), emissiveMat(0x3d8b40, 0.25));
  canopy.position.set(0, 0.16, 0);
  group.add(canopy);

  for (let i = 0; i < 4; i += 1) {
    const angle = (i / 4) * Math.PI * 2;
    const shrub = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 6), emissiveMat(0x4caf50, 0.2));
    shrub.position.set(Math.cos(angle) * 0.08, 0.05, Math.sin(angle) * 0.08);
    group.add(shrub);
  }

  const arch = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.012, 6, 12, Math.PI), frame);
  arch.position.set(0, 0.04, 0.1);
  arch.rotation.y = Math.PI / 2;
  group.add(arch);

  return group;
}

function buildHealthcareWellness(accent: number): THREE.Group {
  const group = new THREE.Group();
  const white = emissiveMat(0xe8eeec, 0.1);
  const accentMat = emissiveMat(accent, 0.22);

  const platform = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.025, 0.22), white);
  platform.position.y = 0.012;
  group.add(platform);

  const mainWing = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.1, 0.12), white);
  mainWing.position.set(0, 0.07, 0);
  group.add(mainWing);

  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.02), accentMat);
  crossH.position.set(0, 0.1, 0.065);
  group.add(crossH);

  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.08, 0.02), accentMat);
  crossV.position.set(0, 0.1, 0.065);
  group.add(crossV);

  const leftWing = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.1), white);
  leftWing.position.set(-0.12, 0.055, 0);
  group.add(leftWing);

  const rightWing = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.07, 0.1), white);
  rightWing.position.set(0.12, 0.055, 0);
  group.add(rightWing);

  const helipad = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.01, 12), accentMat);
  helipad.position.set(0, 0.13, 0);
  group.add(helipad);

  const hMark = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.005, 0.01), white);
  hMark.position.set(0, 0.135, 0);
  group.add(hMark);

  const hMarkV = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.025, 0.01), white);
  hMarkV.position.set(0, 0.135, 0);
  group.add(hMarkV);

  const entrance = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.02), emissiveMat(0xaadddd, 0.18));
  entrance.position.set(0, 0.05, 0.07);
  group.add(entrance);

  return group;
}

const builders: Record<MonumentType, (accent: number) => THREE.Group> = {
  defenceDeterrence: buildDefenceDeterrence,
  logisticsManagement: buildLogisticsManagement,
  educationSkills: buildEducationSkills,
  floraFauna: buildFloraFauna,
  healthcareWellness: buildHealthcareWellness,
};

export function createMonumentMesh(type: MonumentType, accentColor: number): THREE.Group {
  const group = builders[type](accentColor);
  group.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      child.castShadow = false;
      child.receiveShadow = false;
    }
  });
  return group;
}

export function collectEmissiveMaterials(group: THREE.Group): THREE.MeshStandardMaterial[] {
  const materials: THREE.MeshStandardMaterial[] = [];
  group.traverse((child) => {
    if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
      materials.push(child.material);
    }
  });
  return materials;
}
