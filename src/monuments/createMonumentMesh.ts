import * as THREE from 'three';
import type { MonumentType } from '../data/monuments';

const CARBON = 0x3d9b6a;
const SILICON = 0x4a9fd4;

function emissiveMat(
  color: number,
  emissive: number,
  roughness = 0.55,
  metalness = 0.15,
): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: emissive,
    roughness,
    metalness,
  });
  mat.userData.baseEmissive = emissive;
  return mat;
}

/** Constant glow — skipped by monument emissive modulation / blink. */
function steadyGlowMat(
  color: number,
  emissive: number,
  roughness = 0.55,
  metalness = 0.05,
): THREE.MeshStandardMaterial {
  const mat = emissiveMat(color, emissive, roughness, metalness);
  mat.userData.steadyGlow = true;
  return mat;
}

function tag(mesh: THREE.Object3D, animType: string) {
  mesh.userData.animType = animType;
}

/** Dark edge lines on a mesh (copied into parent at mesh transform). */
function addOutline(mesh: THREE.Mesh, parent: THREE.Object3D, color = 0x1a1e24) {
  const edges = new THREE.EdgesGeometry(mesh.geometry, 24);
  const lines = new THREE.LineSegments(
    edges,
    new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.55 }),
  );
  lines.position.copy(mesh.position);
  lines.rotation.copy(mesh.rotation);
  lines.scale.copy(mesh.scale);
  parent.add(lines);
}

/** Flat translucent contact shadow disc. */
function addContactShadow(
  parent: THREE.Group,
  x: number,
  z: number,
  radius: number,
  y = 0.012,
  opacity = 0.22,
) {
  const mat = new THREE.MeshBasicMaterial({
    color: 0x000000,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(radius, 22), mat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(x, y, z);
  parent.add(shadow);
}

type PlantKind = 'tree' | 'bush' | 'fern' | 'crystalPlant' | 'planter';

function addTree(parent: THREE.Group, x: number, z: number, scale = 1) {
  const cluster = new THREE.Group();
  cluster.position.set(x, 0, z);
  cluster.scale.setScalar(scale);
  const bark = emissiveMat(0x5c4030, 0.04, 0.85, 0.05);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.014, 0.085, 7), bark);
  trunk.position.y = 0.042;
  cluster.add(trunk);
  // Branch stubs
  for (let i = 0; i < 2; i += 1) {
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.005, 0.03, 4), bark);
    branch.position.set(i === 0 ? 0.015 : -0.012, 0.06, i === 0 ? 0.005 : -0.008);
    branch.rotation.z = i === 0 ? 0.9 : -0.85;
    cluster.add(branch);
  }
  const greens = [CARBON, 0x4caf50, 0x2e7d4a];
  for (let i = 0; i < 4; i += 1) {
    const lobe = new THREE.Mesh(
      new THREE.SphereGeometry(0.028 + (i % 2) * 0.008, 8, 8),
      emissiveMat(greens[i % 3], 0.22 + i * 0.02, 0.7, 0.05),
    );
    const a = (i / 4) * Math.PI * 2;
    lobe.position.set(Math.cos(a) * 0.018, 0.095 + (i % 2) * 0.012, Math.sin(a) * 0.018);
    lobe.scale.set(1.15, 0.8, 1.05);
    cluster.add(lobe);
  }
  parent.add(cluster);
}

function addBush(parent: THREE.Group, x: number, z: number, scale = 1) {
  const cluster = new THREE.Group();
  cluster.position.set(x, 0, z);
  cluster.scale.setScalar(scale);
  const greens = [0x4caf50, CARBON, 0x6bbf6e, 0x3d8b4f];
  for (let i = 0; i < 5; i += 1) {
    const sphere = new THREE.Mesh(
      new THREE.SphereGeometry(0.014 + (i % 3) * 0.005, 7, 7),
      emissiveMat(greens[i % 4], 0.18, 0.75, 0.05),
    );
    const a = (i / 5) * Math.PI * 2;
    sphere.position.set(Math.cos(a) * 0.016, 0.016 + (i % 2) * 0.008, Math.sin(a) * 0.016);
    cluster.add(sphere);
  }
  parent.add(cluster);
}

function addFern(parent: THREE.Group, x: number, z: number, scale = 1) {
  const cluster = new THREE.Group();
  cluster.position.set(x, 0, z);
  cluster.scale.setScalar(scale);
  const stemMat = emissiveMat(0x3d6b3a, 0.06, 0.8, 0.05);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0045, 0.04, 5), stemMat);
  stem.position.y = 0.02;
  cluster.add(stem);
  for (let i = 0; i < 6; i += 1) {
    const leaf = new THREE.Mesh(
      new THREE.SphereGeometry(0.014, 6, 4),
      emissiveMat(i % 2 ? CARBON : 0x5cb85c, 0.24, 0.7, 0.05),
    );
    leaf.scale.set(1.6, 0.18, 0.55);
    const a = (i / 6) * Math.PI * 2;
    leaf.position.set(Math.cos(a) * 0.02, 0.028 + (i % 3) * 0.006, Math.sin(a) * 0.02);
    leaf.rotation.z = Math.cos(a) * 0.5;
    leaf.rotation.x = Math.sin(a) * 0.4;
    cluster.add(leaf);
  }
  parent.add(cluster);
}

function addCrystalPlant(parent: THREE.Group, x: number, z: number, scale = 1) {
  const cluster = new THREE.Group();
  cluster.position.set(x, 0, z);
  cluster.scale.setScalar(scale);
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.018, 0.012, 6),
    emissiveMat(0x3a4555, 0.1, 0.4, 0.4),
  );
  base.position.y = 0.006;
  cluster.add(base);
  for (let i = 0; i < 4; i += 1) {
    const crystal = new THREE.Mesh(
      new THREE.ConeGeometry(0.009 - i * 0.001, 0.038 + i * 0.012, 6),
      emissiveMat(i % 2 ? SILICON : 0x6ab8e8, 0.42, 0.25, 0.55),
    );
    const a = (i / 4) * Math.PI * 2;
    crystal.position.set(Math.cos(a) * 0.01, 0.03 + i * 0.006, Math.sin(a) * 0.01);
    crystal.rotation.z = Math.cos(a) * 0.25;
    crystal.rotation.x = Math.sin(a) * 0.2;
    tag(crystal, 'pulse');
    cluster.add(crystal);
  }
  parent.add(cluster);
}

function addPlanter(parent: THREE.Group, x: number, z: number, scale = 1) {
  const cluster = new THREE.Group();
  cluster.position.set(x, 0, z);
  cluster.scale.setScalar(scale);
  const rim = emissiveMat(0x6a5a48, 0.06, 0.75, 0.1);
  const bed = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.016, 0.038), rim);
  bed.position.y = 0.008;
  cluster.add(bed);
  const lip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.004, 0.042), rim);
  lip.position.y = 0.016;
  cluster.add(lip);
  const soil = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.006, 0.03), emissiveMat(0x2e2218, 0.03));
  soil.position.y = 0.018;
  cluster.add(soil);
  const greens = [CARBON, 0x4caf50, 0x6bbf6e];
  for (let i = 0; i < 4; i += 1) {
    const sprout = new THREE.Mesh(
      new THREE.SphereGeometry(0.009, 6, 6),
      emissiveMat(greens[i % 3], 0.26, 0.7, 0.05),
    );
    sprout.position.set(-0.014 + (i % 3) * 0.014, 0.026, (i < 2 ? -0.006 : 0.006));
    sprout.scale.set(1, 1.4, 0.9);
    cluster.add(sprout);
  }
  parent.add(cluster);
}

const plantBuilders: Record<PlantKind, (p: THREE.Group, x: number, z: number, s?: number) => void> = {
  tree: addTree,
  bush: addBush,
  fern: addFern,
  crystalPlant: addCrystalPlant,
  planter: addPlanter,
};

const HAIR_COLORS = [0x2a2218, 0x4a3020, 0x1a2a1a, 0x3a2820, 0x5a4030];
const SKIN_COLORS = [0xe8d5c4, 0xd4a574, 0xc68642, 0xf1c27d, 0x8d5524];
const SHIRT_COLORS = [0xc4b8a8, SILICON, 0x6a7a8a, CARBON, 0xb8a090, 0x4a5a6a];

type CapStyle = 'brim' | 'beanie' | 'visor' | 'none';
type HairStyle = 'dome' | 'bun' | 'flat' | 'none';

function addHairOrCap(
  root: THREE.Group,
  headY: number,
  hairStyle: HairStyle,
  capStyle: CapStyle,
  hairColor: number,
) {
  if (capStyle === 'brim') {
    const crown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.013, 0.011, 10),
      emissiveMat(0x2a3a4a, 0.08, 0.6, 0.2),
    );
    crown.position.y = headY + 0.01;
    root.add(crown);
    const brim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.019, 0.019, 0.0025, 12),
      emissiveMat(0x2a3a4a, 0.06),
    );
    brim.position.set(0, headY + 0.005, 0.007);
    root.add(brim);
    return;
  }
  if (capStyle === 'beanie') {
    const beanie = new THREE.Mesh(
      new THREE.SphereGeometry(0.0135, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58),
      emissiveMat(SILICON, 0.18, 0.55, 0.15),
    );
    beanie.position.y = headY + 0.002;
    root.add(beanie);
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.004, 5, 5), emissiveMat(0xe8e8e8, 0.1));
    pom.position.y = headY + 0.014;
    root.add(pom);
    return;
  }
  if (capStyle === 'visor') {
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.0125, 0.0025, 5, 14),
      emissiveMat(SILICON, 0.42),
    );
    band.position.y = headY + 0.002;
    band.rotation.x = Math.PI / 2;
    tag(band, 'pulse');
    root.add(band);
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.02, 0.005, 0.008),
      emissiveMat(0x88cce8, 0.35, 0.2, 0.4),
    );
    visor.position.set(0, headY + 0.001, 0.01);
    root.add(visor);
  }

  if (hairStyle === 'dome') {
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.013, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
      emissiveMat(hairColor, 0.05, 0.8, 0.05),
    );
    hair.position.y = headY + 0.002;
    root.add(hair);
  } else if (hairStyle === 'bun') {
    const hair = new THREE.Mesh(
      new THREE.SphereGeometry(0.0125, 9, 7, 0, Math.PI * 2, 0, Math.PI * 0.5),
      emissiveMat(hairColor, 0.05, 0.8, 0.05),
    );
    hair.position.y = headY + 0.001;
    root.add(hair);
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.0075, 7, 7), emissiveMat(hairColor, 0.06));
    bun.position.set(0.01, headY + 0.01, -0.004);
    root.add(bun);
  } else if (hairStyle === 'flat') {
    const hair = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0125, 0.013, 0.01, 10),
      emissiveMat(hairColor, 0.05, 0.8, 0.05),
    );
    hair.position.y = headY + 0.008;
    root.add(hair);
  }
}

function addNpc(
  parent: THREE.Group,
  path: [number, number][],
  opts: {
    seed: number;
    hasTool?: boolean;
    phase?: number;
    speed?: number;
  },
) {
  const root = new THREE.Group();
  const start = path[0];
  root.position.set(start[0], 0, start[1]);
  root.userData.animType = 'patrol';
  root.userData.path = path;
  root.userData.phase = opts.phase ?? 0;
  root.userData.speed = opts.speed ?? 0.12;
  root.userData.baseY = 0;

  const seed = opts.seed;
  const skin = SKIN_COLORS[seed % SKIN_COLORS.length];
  const shirt = SHIRT_COLORS[seed % SHIRT_COLORS.length];
  const hairColor = HAIR_COLORS[seed % HAIR_COLORS.length];
  const capStyles: CapStyle[] = ['brim', 'beanie', 'visor', 'none'];
  const hairStyles: HairStyle[] = ['dome', 'bun', 'flat', 'none'];
  const capStyle = capStyles[seed % capStyles.length];
  const hairStyle =
    capStyle === 'beanie' || capStyle === 'brim'
      ? 'none'
      : hairStyles[(seed + 1) % hairStyles.length];

  const pantMat = emissiveMat(0x2e3440, 0.05, 0.7, 0.15);
  const shoeMat = emissiveMat(0x1a1e24, 0.04);

  // Shoes
  const shoeL = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.005, 0.014), shoeMat);
  shoeL.position.set(-0.006, 0.0025, 0.002);
  root.add(shoeL);
  const shoeR = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.005, 0.014), shoeMat);
  shoeR.position.set(0.006, 0.0025, 0.002);
  root.add(shoeR);

  const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.005, 0.03, 6), pantMat);
  legL.position.set(-0.006, 0.018, 0);
  legL.userData.legSide = 'L';
  root.add(legL);
  const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.005, 0.03, 6), pantMat);
  legR.position.set(0.006, 0.018, 0);
  legR.userData.legSide = 'R';
  root.add(legR);

  const hips = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.01, 0.014), pantMat);
  hips.position.y = 0.034;
  root.add(hips);

  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.011, 0.022, 4, 8),
    emissiveMat(shirt, 0.1, 0.55, 0.12),
  );
  body.position.y = 0.052;
  root.add(body);

  // Arms
  const armMat = emissiveMat(shirt, 0.08);
  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.0035, 0.018, 3, 5), armMat);
  armL.position.set(-0.016, 0.052, 0);
  armL.userData.armSide = 'L';
  root.add(armL);
  const armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.0035, 0.018, 3, 5), armMat);
  armR.position.set(0.016, 0.052, 0);
  armR.userData.armSide = 'R';
  root.add(armR);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.005, 0.008, 6), emissiveMat(skin, 0.06));
  neck.position.y = 0.068;
  root.add(neck);

  const headY = 0.08;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.0115, 10, 10), emissiveMat(skin, 0.06, 0.65, 0.05));
  head.position.y = headY;
  root.add(head);

  addHairOrCap(root, headY, hairStyle, capStyle, hairColor);

  if (opts.hasTool) {
    const tool = new THREE.Mesh(
      new THREE.BoxGeometry(0.007, 0.012, 0.004),
      emissiveMat(seed % 2 ? 0xe8a84b : SILICON, 0.38),
    );
    tool.position.set(0.02, 0.05, 0.008);
    tag(tool, 'pulse');
    root.add(tool);
  }

  root.scale.setScalar(0.6);
  parent.add(root);
}

/** Defence surveillance drone — hovers with spinning rotors. */
function addDrone(parent: THREE.Group, x: number, y: number, z: number) {
  const root = new THREE.Group();
  root.position.set(x, y, z);
  root.userData.animType = 'hover';
  root.userData.baseX = x;
  root.userData.baseY = y;
  root.userData.baseZ = z;
  root.userData.hoverAmp = 0.018;
  root.userData.orbitR = 0.16;
  root.userData.orbitSpeed = 0.4;

  const bodyMat = emissiveMat(0x3a424c, 0.12, 0.35, 0.55);
  const accentMat = emissiveMat(CARBON, 0.35);
  const siliconMat = emissiveMat(SILICON, 0.45);

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.012, 0.04), bodyMat);
  root.add(body);
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.01, 8, 8), siliconMat);
  core.position.y = 0.004;
  tag(core, 'pulse');
  root.add(core);

  const armOffsets: [number, number][] = [
    [0.028, 0.028],
    [0.028, -0.028],
    [-0.028, 0.028],
    [-0.028, -0.028],
  ];
  armOffsets.forEach(([ax, az]) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.004, 0.008), bodyMat);
    arm.position.set(ax * 0.5, 0, az * 0.5);
    root.add(arm);
    const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.006, 8), accentMat);
    motor.position.set(ax, 0.004, az);
    root.add(motor);
    const rotor = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.0015, 0.004), siliconMat);
    rotor.position.set(ax, 0.01, az);
    tag(rotor, 'rotor');
    root.add(rotor);
  });

  const cam = new THREE.Mesh(new THREE.SphereGeometry(0.006, 6, 6), emissiveMat(0xff5544, 0.55));
  cam.position.set(0, -0.008, 0.012);
  tag(cam, 'beacon');
  root.add(cam);

  parent.add(root);
}

/** Small ground truck / AGV — forward is +Z so yaw matches travel direction. */
function addTruck(
  parent: THREE.Group,
  path: [number, number][],
  color: number,
  opts?: { phase?: number; speed?: number },
) {
  const root = new THREE.Group();
  const start = path[0];
  root.position.set(start[0], 0, start[1]);
  root.userData.animType = 'vehiclePatrol';
  root.userData.path = path;
  root.userData.phase = opts?.phase ?? 0;
  root.userData.speed = opts?.speed ?? 0.14;
  root.userData.baseY = 0;
  root.userData.turnInPlace = true;

  const bodyMat = emissiveMat(color, 0.15, 0.4, 0.45);
  // Cabin toward +Z (front), bed toward -Z (rear)
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.028, 0.035), bodyMat);
  cabin.position.set(0, 0.024, 0.018);
  root.add(cabin);
  const bed = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.018, 0.05), emissiveMat(0x4a5560, 0.1));
  bed.position.set(0, 0.016, -0.02);
  root.add(bed);
  const window = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.012, 0.01), emissiveMat(SILICON, 0.35));
  window.position.set(0, 0.028, 0.032);
  tag(window, 'pulse');
  root.add(window);

  const wheelMat = emissiveMat(0x1a1a1a, 0.04);
  for (const [wx, wz] of [
    [0.018, 0.02],
    [-0.018, 0.02],
    [0.018, -0.025],
    [-0.018, -0.025],
  ] as [number, number][]) {
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.006, 8), wheelMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(wx, 0.008, wz);
    root.add(wheel);
  }

  // Cart/AGV scale beside NPCs
  root.scale.setScalar(1.65);
  parent.add(root);
}

/** Compact medical rover — forward is +Z. */
function addMedRover(parent: THREE.Group, path: [number, number][]) {
  const root = new THREE.Group();
  const start = path[0];
  root.position.set(start[0], 0, start[1]);
  root.userData.animType = 'vehiclePatrol';
  root.userData.path = path;
  root.userData.phase = 0.2;
  root.userData.speed = 0.12;
  root.userData.baseY = 0;
  root.userData.turnInPlace = true;

  const white = emissiveMat(0xeef4f2, 0.1, 0.4, 0.2);
  const teal = emissiveMat(0x6ecfc9, 0.35);
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.018, 0.04, 4, 8), white);
  body.rotation.x = Math.PI / 2;
  body.position.y = 0.02;
  root.add(body);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.005, 0.005), teal);
  crossH.position.set(0, 0.032, 0.012);
  root.add(crossH);
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.02, 0.005), teal);
  crossV.position.set(0, 0.032, 0.012);
  tag(crossV, 'beacon');
  root.add(crossV);
  const light = new THREE.Mesh(new THREE.SphereGeometry(0.005, 6, 6), emissiveMat(SILICON, 0.5));
  light.position.set(0, 0.028, 0.025);
  tag(light, 'pulse');
  root.add(light);

  root.scale.setScalar(1.65);
  parent.add(root);
}

/**
 * Rectangular loop clearly outside the building/plaza footprint.
 * Extra mid-edge points keep agents on the ring (no diagonal cuts through massing).
 */
function perimeterPath(halfX = 0.32, halfZ = 0.3): [number, number][] {
  return [
    [halfX, halfZ],
    [0, halfZ],
    [-halfX, halfZ],
    [-halfX, 0],
    [-halfX, -halfZ],
    [0, -halfZ],
    [halfX, -halfZ],
    [halfX, 0],
  ];
}

function addSiteVehicles(group: THREE.Group, type: MonumentType) {
  // Outside pad/plaza edges so trucks never clip building massing
  const outer = perimeterPath(0.34, 0.32);
  const inner = perimeterPath(0.32, 0.3);
  const hqOuter = perimeterPath(0.56, 0.54);
  const hqInner = perimeterPath(0.52, 0.5);

  if (type === 'headquarters') {
    addDrone(group, 0, 0.62, 0);
    const drone = group.children[group.children.length - 1];
    drone.userData.orbitR = 0.32;
    drone.userData.hoverAmp = 0.022;
    drone.userData.baseY = 0.62;
    addTruck(group, hqOuter, 0xd8dee6, { phase: 0, speed: 0.12 });
    addTruck(group, [...hqInner].reverse(), SILICON, { phase: 0.5, speed: 0.1 });
  } else if (type === 'defenceDeterrence') {
    addDrone(group, 0, 0.48, 0);
    addTruck(group, outer, 0x5a6068, { speed: 0.1 });
  } else if (type === 'logisticsManagement') {
    addTruck(group, outer, 0xe8a84b, { phase: 0.1, speed: 0.12 });
    addTruck(group, [...inner].reverse(), 0x3d6a9a, { phase: 0.6, speed: 0.1 });
  } else if (type === 'healthcareWellness') {
    addMedRover(group, outer);
  } else if (type === 'educationSkills') {
    addTruck(group, outer, 0x5b9fd4, { speed: 0.1 });
  } else if (type === 'floraFauna') {
    addTruck(group, outer, 0x5cb85c, { speed: 0.09 });
  }
}

/** Plants + walking NPCs + vehicles around each monument footprint. */
function dressSite(group: THREE.Group, type: MonumentType) {
  const seedMap: Record<MonumentType, number> = {
    headquarters: 5,
    defenceDeterrence: 0,
    logisticsManagement: 1,
    educationSkills: 2,
    floraFauna: 3,
    healthcareWellness: 4,
  };
  const seed = seedMap[type];
  const jitter = (n: number) => ((seed * 17 + n * 13) % 7) * 0.004 - 0.012;
  const isHq = type === 'headquarters';
  // Plants sit just outside the walk ring so agents stay clear of massing
  const r = isHq ? 0.58 : type === 'floraFauna' ? 0.42 : 0.36;

  const plantPlan: { kind: PlantKind; x: number; z: number; scale?: number }[] = [
    { kind: 'tree', x: -r + jitter(0), z: r * 0.7 + jitter(1), scale: 1.05 + (seed % 3) * 0.08 },
    { kind: 'bush', x: r + jitter(2), z: r * 0.55 + jitter(3), scale: 1.1 },
    { kind: 'fern', x: -r + jitter(4), z: -r * 0.75 + jitter(5) },
    {
      kind: seed % 2 === 0 ? 'crystalPlant' : 'planter',
      x: r * 0.85 + jitter(6),
      z: -r * 0.8 + jitter(0),
      scale: 1.1,
    },
    { kind: 'bush', x: 0.02 + jitter(1), z: r + jitter(3), scale: 0.95 },
  ];
  const extras: PlantKind[] = ['planter', 'crystalPlant', 'fern', 'tree', 'bush'];
  plantPlan.push({
    kind: extras[seed % extras.length],
    x: -0.08 + jitter(2),
    z: -r + jitter(4),
    scale: 0.95,
  });

  if (isHq) {
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      const kinds: PlantKind[] = ['tree', 'bush', 'fern', 'crystalPlant', 'planter', 'bush', 'tree', 'fern'];
      plantPlan.push({
        kind: kinds[i],
        x: Math.cos(a) * 0.6 + jitter(i),
        z: Math.sin(a) * 0.58 + jitter(i + 1),
        scale: 0.95 + (i % 3) * 0.08,
      });
    }
  }

  plantPlan.forEach(({ kind, x, z, scale }) => plantBuilders[kind](group, x, z, scale));

  // All NPCs walk the outer ring only — never cut through buildings/plaza
  if (isHq) {
    const plazaRing = perimeterPath(0.54, 0.52);
    const plazaRing2 = perimeterPath(0.58, 0.56);
    addNpc(group, plazaRing, { seed, hasTool: false, phase: 0, speed: 0.12 });
    addNpc(group, [...plazaRing].reverse(), { seed: seed + 1, hasTool: true, phase: 0.25, speed: 0.11 });
    addNpc(group, plazaRing2, { seed: seed + 2, hasTool: false, phase: 0.5, speed: 0.1 });
    addNpc(group, [...plazaRing2].reverse(), { seed: seed + 3, hasTool: true, phase: 0.75, speed: 0.09 });
  } else {
    const ringA = perimeterPath(0.34, 0.32);
    const ringB = perimeterPath(0.36, 0.34);
    addNpc(group, ringA, { seed, hasTool: false, phase: 0, speed: 0.13 });
    addNpc(group, [...ringB].reverse(), { seed: seed + 3, hasTool: true, phase: 0.45, speed: 0.11 });
  }
  addSiteVehicles(group, type);
}

function addHqTower(
  group: THREE.Group,
  x: number,
  z: number,
  height: number,
  radius: number,
  silver: THREE.MeshStandardMaterial,
  carbonGlow: THREE.MeshStandardMaterial,
  siliconGlow: THREE.MeshStandardMaterial,
  glass: THREE.MeshStandardMaterial,
) {
  const tower = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.85, radius, height, 12),
    silver,
  );
  tower.position.set(x, height / 2, z);
  group.add(tower);
  const bands = Math.max(3, Math.floor(height / 0.08));
  for (let i = 0; i < bands; i += 1) {
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(radius * 0.95, 0.0035, 4, 16),
      i % 2 ? siliconGlow : carbonGlow,
    );
    band.position.set(x, 0.06 + i * (height / bands), z);
    band.rotation.x = Math.PI / 2;
    group.add(band);
  }
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2;
    const win = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.45, 0.022, 0.006), glass);
    win.position.set(x + Math.cos(a) * radius * 0.95, height * 0.45, z + Math.sin(a) * radius * 0.95);
    win.rotation.y = -a;
    tag(win, 'pulse');
    group.add(win);
  }
  const crown = new THREE.Mesh(
    new THREE.ConeGeometry(radius * 0.45, 0.05, 8),
    emissiveMat(0xf0f4f8, 0.5),
  );
  crown.position.set(x, height + 0.02, z);
  tag(crown, 'beacon');
  group.add(crown);
}

/** Older glowing carbon–silicon tree — steady light, visible from space. */
function addHqCenterTree(group: THREE.Group) {
  const bark = emissiveMat(0x3d2818, 0.1, 0.85, 0.05);
  const leafBright = steadyGlowMat(0x5ecf6a, 0.85, 0.5, 0.05);
  const leafDeep = steadyGlowMat(CARBON, 0.78, 0.55, 0.05);
  const siliconOrb = steadyGlowMat(SILICON, 0.8);

  // Gnarled multi-segment trunk
  const trunkLow = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.058, 0.12, 10), bark);
  trunkLow.position.set(0.008, 0.06, -0.004);
  trunkLow.rotation.z = 0.08;
  group.add(trunkLow);
  const trunkMid = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.042, 0.12, 10), bark);
  trunkMid.position.set(-0.006, 0.16, 0.006);
  trunkMid.rotation.z = -0.1;
  trunkMid.rotation.x = 0.06;
  group.add(trunkMid);
  const trunkUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.032, 0.11, 8), bark);
  trunkUpper.position.set(0.004, 0.26, -0.002);
  trunkUpper.rotation.z = 0.05;
  group.add(trunkUpper);

  // Aerial roots from mid-trunk down to plaza
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + 0.2;
    const root = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.01, 0.14, 5), bark);
    root.position.set(Math.cos(a) * 0.04, 0.08, Math.sin(a) * 0.04);
    root.rotation.z = Math.cos(a) * 0.85;
    root.rotation.x = Math.sin(a) * 0.8;
    group.add(root);
    const rootTip = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.006, 0.06, 4), bark);
    rootTip.position.set(Math.cos(a) * 0.09, 0.02, Math.sin(a) * 0.09);
    rootTip.rotation.z = Math.cos(a) * 1.1;
    rootTip.rotation.x = Math.sin(a) * 1.05;
    group.add(rootTip);
  }

  // Dense older branch set
  for (let i = 0; i < 14; i += 1) {
    const a = (i / 14) * Math.PI * 2;
    const h = 0.18 + (i % 5) * 0.028;
    const len = 0.1 + (i % 3) * 0.025;
    const branch = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.011, len, 6), bark);
    branch.position.set(Math.cos(a) * 0.045, h, Math.sin(a) * 0.045);
    branch.rotation.z = Math.cos(a) * (0.7 + (i % 3) * 0.15);
    branch.rotation.x = Math.sin(a) * (0.65 + (i % 4) * 0.12);
    group.add(branch);

    // Secondary twig
    const twig = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.005, len * 0.55, 4), bark);
    twig.position.set(Math.cos(a) * 0.08, h + 0.04, Math.sin(a) * 0.08);
    twig.rotation.z = Math.cos(a + 0.4) * 1.1;
    twig.rotation.x = Math.sin(a + 0.4) * 0.9;
    group.add(twig);

    const tipX = Math.cos(a) * (0.1 + (i % 3) * 0.02);
    const tipZ = Math.sin(a) * (0.1 + (i % 3) * 0.02);
    const tipY = h + 0.06;
    for (let j = 0; j < 3; j += 1) {
      const leaf = new THREE.Mesh(
        new THREE.SphereGeometry(0.035 - j * 0.005, 8, 8),
        j % 2 ? leafBright : leafDeep,
      );
      leaf.position.set(
        tipX + Math.cos(a + j) * 0.018,
        tipY + j * 0.022,
        tipZ + Math.sin(a + j) * 0.018,
      );
      leaf.scale.set(1.35, 0.7, 1.15);
      group.add(leaf);
    }
    if (i % 3 === 0) {
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.009, 6, 6), siliconOrb);
      orb.position.set(tipX * 0.75, tipY - 0.015, tipZ * 0.75);
      group.add(orb);
    }
  }

  // Dense crown canopy — steady glow, no pulse/beacon tags
  for (let i = 0; i < 7; i += 1) {
    const a = (i / 7) * Math.PI * 2;
    const canopy = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 10, 10),
      i % 2 ? leafBright : leafDeep,
    );
    canopy.position.set(Math.cos(a) * 0.05, 0.34 + (i % 3) * 0.03, Math.sin(a) * 0.05);
    canopy.scale.set(1.25, 0.72, 1.2);
    group.add(canopy);
  }
  const apex = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), leafBright);
  apex.position.y = 0.46;
  apex.scale.set(1.15, 0.85, 1.15);
  group.add(apex);

  // Light source visible from space (tight circumference)
  const treeLight = new THREE.PointLight(0x7dff9a, 1.6, 1.2, 1.8);
  treeLight.position.set(0, 0.4, 0);
  group.add(treeLight);
  group.userData.treeLight = treeLight;
}

/** HQ campus — green base, water perimeter, spinning perimeter ring, 4 towers, center tree. */
function buildHeadquarters(_accent: number): THREE.Group {
  const group = new THREE.Group();
  group.userData.lookHeight = 0.22;
  group.userData.frontStandoff = 2.2;
  group.userData.frontElevation = 0.55;
  group.userData.activeScale = 1.05;
  group.userData.calloutHeight = 0.42;

  const carbonGlow = emissiveMat(CARBON, 0.45);
  const siliconGlow = emissiveMat(SILICON, 0.55);
  const towerBlue = emissiveMat(0x2a4a7a, 0.22, 0.4, 0.35);
  const greenBase = emissiveMat(0x2f6b45, 0.18, 0.7, 0.08);
  const waterDeep = emissiveMat(0x0a2a4a, 0.35, 0.25, 0.2);
  waterDeep.transparent = true;
  waterDeep.opacity = 0.82;
  const waterSurface = emissiveMat(0x0e3a62, 0.4, 0.2, 0.25);
  waterSurface.transparent = true;
  waterSurface.opacity = 0.75;
  const glass = emissiveMat(0xa8c4e0, 0.28, 0.15, 0.35);
  glass.transparent = true;
  glass.opacity = 0.72;

  const PLAZA_R = 0.47;
  const TOWER_H = 0.3;

  // Green campus plaza
  const plaza = new THREE.Mesh(
    new THREE.CylinderGeometry(PLAZA_R - 0.02, PLAZA_R, 0.022, 32),
    greenBase,
  );
  plaza.position.y = 0.011;
  group.add(plaza);

  // Static water perimeter (moat)
  const baseRing = new THREE.Mesh(
    new THREE.TorusGeometry(PLAZA_R + 0.01, 0.026, 10, 40),
    waterDeep,
  );
  baseRing.position.y = 0.024;
  baseRing.rotation.x = Math.PI / 2;
  group.add(baseRing);

  // One perimeter ring — spins around earth/campus vertical axis
  const movingRing = new THREE.Mesh(
    new THREE.TorusGeometry(PLAZA_R + 0.01, 0.014, 8, 40, Math.PI * 1.65),
    waterSurface,
  );
  movingRing.position.y = 0.036;
  movingRing.rotation.x = Math.PI / 2;
  tag(movingRing, 'spinY');
  group.add(movingRing);

  // Center glowing tree
  addHqCenterTree(group);

  // Four equal-height blue towers
  addHqTower(group, 0.28, -0.12, TOWER_H, 0.05, towerBlue, carbonGlow, siliconGlow, glass);
  addHqTower(group, -0.26, -0.1, TOWER_H, 0.05, towerBlue, carbonGlow, siliconGlow, glass);
  addHqTower(group, -0.18, 0.26, TOWER_H, 0.05, towerBlue, carbonGlow, siliconGlow, glass);
  addHqTower(group, 0.2, 0.28, TOWER_H, 0.05, towerBlue, carbonGlow, siliconGlow, glass);

  return group;
}

function buildDefenceDeterrence(accent: number): THREE.Group {
  const group = new THREE.Group();
  const concrete = emissiveMat(0x5a6068, 0.08, 0.72, 0.28);
  const dark = emissiveMat(0x3a4048, 0.06, 0.7, 0.35);
  const alert = emissiveMat(accent, 0.42);
  const carbonStrip = emissiveMat(CARBON, 0.48);
  const siliconStrip = emissiveMat(SILICON, 0.45);
  const dishMat = emissiveMat(0x6a7580, 0.18, 0.35, 0.55);

  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.026, 0.36), concrete);
  pad.position.y = 0.013;
  group.add(pad);
  for (let i = 0; i < 3; i += 1) {
    const mark = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.002, 0.01), alert);
    mark.position.set(-0.08 + i * 0.08, 0.027, 0.15);
    group.add(mark);
  }

  // Command bunker (front-left)
  const bunker = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.14), concrete);
  bunker.position.set(-0.1, 0.085, 0.08);
  group.add(bunker);
  const bunkerRoof = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.02, 0.15), dark);
  bunkerRoof.position.set(-0.1, 0.155, 0.08);
  group.add(bunkerRoof);
  for (let i = 0; i < 3; i += 1) {
    const slit = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.012, 0.006), carbonStrip);
    slit.position.set(-0.14 + i * 0.04, 0.1, 0.155);
    group.add(slit);
  }

  // Barracks block (back)
  const barracks = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 0.12), concrete);
  barracks.position.set(-0.02, 0.075, -0.1);
  group.add(barracks);
  for (let i = 0; i < 4; i += 1) {
    const win = new THREE.Mesh(
      new THREE.BoxGeometry(0.028, 0.022, 0.005),
      i % 2 ? siliconStrip : carbonStrip,
    );
    win.position.set(-0.08 + i * 0.045, 0.08, -0.038);
    if (i === 1) tag(win, 'pulse');
    group.add(win);
  }

  // Sensor annex (right)
  const annex = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.14), dark);
  annex.position.set(0.12, 0.07, 0.02);
  group.add(annex);
  const annexPanel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.006), siliconStrip);
  annexPanel.position.set(0.12, 0.085, 0.095);
  tag(annexPanel, 'pulse');
  group.add(annexPanel);

  // Low skybridges linking the complex
  const bridgeA = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.018, 0.04), concrete);
  bridgeA.position.set(-0.04, 0.12, -0.02);
  bridgeA.rotation.y = 0.55;
  group.add(bridgeA);
  const bridgeB = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.016, 0.035), dark);
  bridgeB.position.set(0.05, 0.11, 0.04);
  bridgeB.rotation.y = -0.4;
  group.add(bridgeB);

  // Wall segments between buildings
  const wallL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.014), concrete);
  wallL.position.set(-0.12, 0.05, -0.02);
  group.add(wallL);
  const wallR = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.055, 0.1), concrete);
  wallR.position.set(0.04, 0.052, 0.02);
  group.add(wallR);

  // Accent strips
  const accentStrip = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.14, 0.012), siliconStrip);
  accentStrip.position.set(-0.18, 0.12, 0.1);
  group.add(accentStrip);
  const accentStrip2 = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.1, 0.012), carbonStrip);
  accentStrip2.position.set(-0.18, 0.1, -0.08);
  group.add(accentStrip2);

  // Radar: mast + parabolic dish + feed horn
  const mastX = 0.14;
  const mastZ = -0.08;
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.02, 0.32, 8), concrete);
  mast.position.set(mastX, 0.19, mastZ);
  group.add(mast);
  for (let i = 0; i < 3; i += 1) {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.2 - i * 0.02, 0.006), siliconStrip);
    const a = (i / 3) * Math.PI * 2;
    strut.position.set(mastX + Math.cos(a) * 0.018, 0.16, mastZ + Math.sin(a) * 0.018);
    group.add(strut);
  }
  const mastCap = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.012, 0.04), dark);
  mastCap.position.set(mastX, 0.36, mastZ);
  group.add(mastCap);

  const dishPivot = new THREE.Group();
  dishPivot.position.set(mastX, 0.34, mastZ);
  tag(dishPivot, 'spinY');
  // Thin hemisphere dish facing outward (+Z local)
  const dish = new THREE.Mesh(
    new THREE.SphereGeometry(0.07, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.48),
    dishMat,
  );
  dish.rotation.x = Math.PI / 2.15;
  dish.position.z = 0.01;
  dishPivot.add(dish);
  const dishRim = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.004, 6, 20), alert);
  dishRim.rotation.x = Math.PI / 2.15;
  dishRim.position.z = 0.01;
  dishPivot.add(dishRim);
  // Feed horn / LNB
  const feedArm = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.055, 5), dark);
  feedArm.position.set(0, 0.01, 0.045);
  feedArm.rotation.x = Math.PI / 2.4;
  dishPivot.add(feedArm);
  const feedHorn = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.02, 8), siliconStrip);
  feedHorn.position.set(0, 0.015, 0.062);
  feedHorn.rotation.x = -Math.PI / 2.2;
  dishPivot.add(feedHorn);
  group.add(dishPivot);

  const beacon = new THREE.Mesh(
    new THREE.BoxGeometry(0.018, 0.018, 0.018),
    emissiveMat(0xff4433, 0.78),
  );
  beacon.position.set(mastX, 0.42, mastZ);
  tag(beacon, 'beacon');
  group.add(beacon);

  return group;
}

function buildLogisticsManagement(accent: number): THREE.Group {
  const group = new THREE.Group();
  const steel = emissiveMat(0x7a8898, 0.08, 0.45, 0.52);
  const amber = emissiveMat(accent, 0.35);
  const carbonLight = emissiveMat(CARBON, 0.4);
  const siliconLight = emissiveMat(SILICON, 0.42);

  const yard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.018, 0.36), steel);
  yard.position.y = 0.009;
  group.add(yard);
  // Lane markings
  for (let i = 0; i < 4; i += 1) {
    const lane = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.002, 0.008), emissiveMat(0xf0e8c8, 0.15));
    lane.position.set(-0.12 + i * 0.08, 0.019, 0.15);
    group.add(lane);
  }

  const shed = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.11, 0.24), emissiveMat(0x8a96a4, 0.08, 0.5, 0.35));
  shed.position.set(-0.12, 0.07, -0.02);
  group.add(shed);
  const shedRoof = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.014, 0.26), amber);
  shedRoof.position.set(-0.12, 0.135, -0.02);
  group.add(shedRoof);

  for (let i = 0; i < 2; i += 1) {
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.075, 0.008), steel);
    door.position.set(-0.145 + i * 0.065, 0.055, 0.105);
    group.add(door);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.012, 0.004), siliconLight);
    handle.position.set(-0.145 + i * 0.065, 0.055, 0.112);
    group.add(handle);
  }

  const containers: { c: number; p: [number, number, number]; s: [number, number, number] }[] = [
    { c: 0x3d6a9a, p: [0.06, 0.04, 0.08], s: [0.1, 0.055, 0.06] },
    { c: 0xc96a3a, p: [0.06, 0.095, 0.08], s: [0.1, 0.055, 0.06] },
    { c: 0x3a8a5a, p: [0.15, 0.038, -0.02], s: [0.08, 0.05, 0.055] },
    { c: 0xb8860b, p: [0.15, 0.09, -0.02], s: [0.08, 0.05, 0.055] },
  ];
  containers.forEach(({ c, p, s }, i) => {
    const box = new THREE.Mesh(new THREE.BoxGeometry(...s), emissiveMat(c, 0.18));
    box.position.set(...p);
    if (i === 1) tag(box, 'pulse');
    group.add(box);
    const rib = new THREE.Mesh(new THREE.BoxGeometry(s[0] * 0.9, 0.004, 0.004), emissiveMat(0xffffff, 0.08));
    rib.position.set(p[0], p[1] + s[1] * 0.2, p[2] + s[2] * 0.5);
    group.add(rib);
  });

  const craneLegA = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.24, 0.018), amber);
  craneLegA.position.set(0.16, 0.14, -0.1);
  group.add(craneLegA);
  const craneLegB = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.24, 0.018), amber);
  craneLegB.position.set(-0.02, 0.14, -0.1);
  group.add(craneLegB);
  const gantry = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.018, 0.022), steel);
  gantry.position.set(0.07, 0.27, -0.1);
  group.add(gantry);

  const cranePivot = new THREE.Group();
  cranePivot.position.set(0.07, 0.28, -0.1);
  tag(cranePivot, 'spinY');
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.014, 0.014), amber);
  arm.position.set(0.07, 0, 0);
  cranePivot.add(arm);
  const hook = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.04, 0.014), siliconLight);
  hook.position.set(0.16, -0.025, 0);
  cranePivot.add(hook);
  group.add(cranePivot);

  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.01, 0.042), emissiveMat(0x3a4048, 0.06));
  belt.position.set(0.02, 0.018, 0.15);
  group.add(belt);
  for (let i = 0; i < 5; i += 1) {
    const parcel = new THREE.Mesh(
      new THREE.BoxGeometry(0.028, 0.016, 0.026),
      i % 2 ? siliconLight : carbonLight,
    );
    parcel.position.set(-0.11 + i * 0.055, 0.032, 0.15);
    tag(parcel, 'pulse');
    group.add(parcel);
  }

  return group;
}

function buildEducationSkills(accent: number): THREE.Group {
  const group = new THREE.Group();
  const stone = emissiveMat(0xc4b8a8, 0.07, 0.68, 0.1);
  const darkStone = emissiveMat(0x9a8e7e, 0.06, 0.72, 0.12);
  const accentMat = emissiveMat(accent, 0.35);
  const siliconGlow = emissiveMat(SILICON, 0.45);
  const carbonGlow = emissiveMat(CARBON, 0.4);
  const warm = emissiveMat(0xffe8a0, 0.5);

  // Wide pad under amphitheatre
  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.23, 0.016, 24), stone);
  plaza.position.y = 0.008;
  group.add(plaza);
  addContactShadow(group, 0, 0.02, 0.2, 0.017, 0.18);

  // Stepped bowl — 6 concentric partial rings, open toward +Z (stage end)
  const thetaStart = Math.PI * 0.55;
  const thetaLength = Math.PI * 1.35;
  for (let i = 0; i < 6; i += 1) {
    const rOuter = 0.2 - i * 0.022;
    const rInner = rOuter - 0.018;
    const step = new THREE.Mesh(
      new THREE.CylinderGeometry(rInner, rOuter, 0.02, 20, 1, false, thetaStart, thetaLength),
      i % 2 ? stone : darkStone,
    );
    step.position.set(0, 0.018 + i * 0.02, -0.02);
    group.add(step);
    if (i === 0 || i === 5) addOutline(step, group);
  }

  // Clear stage at open end (+Z)
  const stage = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.022, 16), accentMat);
  stage.position.set(0, 0.028, 0.12);
  group.add(stage);
  addOutline(stage, group);
  addContactShadow(group, 0, 0.12, 0.065, 0.018, 0.2);
  const podium = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.028), darkStone);
  podium.position.set(0, 0.05, 0.12);
  group.add(podium);

  // Tall signal/library tower at closed end (−Z)
  const towerX = 0;
  const towerZ = -0.14;
  const tower = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.42, 0.07), accentMat);
  tower.position.set(towerX, 0.23, towerZ);
  group.add(tower);
  addOutline(tower, group);
  addContactShadow(group, towerX, towerZ, 0.08, 0.018, 0.28);
  const towerCap = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.02, 0.082), darkStone);
  towerCap.position.set(towerX, 0.45, towerZ);
  group.add(towerCap);
  addOutline(towerCap, group);

  for (let i = 0; i < 6; i += 1) {
    const band = new THREE.Mesh(
      new THREE.BoxGeometry(0.074, 0.012, 0.012),
      i % 2 ? siliconGlow : carbonGlow,
    );
    band.position.set(towerX, 0.08 + i * 0.055, towerZ + 0.038);
    if (i % 2 === 0) tag(band, 'pulse');
    group.add(band);
  }

  const holoPivot = new THREE.Group();
  holoPivot.position.set(towerX, 0.5, towerZ);
  tag(holoPivot, 'spinY');
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.005, 6, 18), siliconGlow);
  ring.rotation.x = Math.PI / 2.5;
  holoPivot.add(ring);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.003, 5, 14), carbonGlow);
  ring2.rotation.x = Math.PI / 3;
  holoPivot.add(ring2);
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 10), warm);
  tag(core, 'beacon');
  holoPivot.add(core);
  group.add(holoPivot);

  return group;
}

function buildFloraFauna(accent: number): THREE.Group {
  const group = new THREE.Group();
  const frame = emissiveMat(0x7a9078, 0.1, 0.5, 0.22);
  const glass = emissiveMat(accent, 0.28, 0.12, 0.05);
  glass.transparent = true;
  glass.opacity = 0.72;
  const soil = emissiveMat(0x5a4638, 0.06, 0.85, 0.05);
  const crop = emissiveMat(CARBON, 0.38);
  const cropBright = emissiveMat(0x5cb85c, 0.32);
  const waterDeep = emissiveMat(0x0a3a5a, 0.4, 0.2, 0.2);
  waterDeep.transparent = true;
  waterDeep.opacity = 0.85;
  const waterSurface = emissiveMat(0x1a6a9a, 0.45, 0.15, 0.25);
  waterSurface.transparent = true;
  waterSurface.opacity = 0.7;
  const siliconRing = emissiveMat(SILICON, 0.48);
  const rimStone = emissiveMat(0x8a9688, 0.08, 0.55, 0.2);

  // Split pad ~0.4 across — left pool, right farmland
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.02, 0.34), soil);
  pad.position.y = 0.01;
  group.add(pad);

  // Left: large water pool
  const poolX = -0.11;
  const poolRim = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.125, 0.022, 20), rimStone);
  poolRim.position.set(poolX, 0.022, 0);
  group.add(poolRim);
  const pool = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.014, 20), waterDeep);
  pool.position.set(poolX, 0.028, 0);
  group.add(pool);
  const poolTop = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.006, 20), waterSurface);
  poolTop.position.set(poolX, 0.036, 0);
  tag(poolTop, 'pulse');
  group.add(poolTop);
  const poolRing = new THREE.Mesh(new THREE.TorusGeometry(0.108, 0.005, 6, 22), siliconRing);
  poolRing.position.set(poolX, 0.038, 0);
  poolRing.rotation.x = Math.PI / 2;
  tag(poolRing, 'spinY');
  group.add(poolRing);

  // Right: farmland crop rows
  const farmX = 0.12;
  const farmBed = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.016, 0.28), soil);
  farmBed.position.set(farmX, 0.02, 0);
  group.add(farmBed);
  for (let row = 0; row < 5; row += 1) {
    const strip = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.014, 0.26),
      row % 2 ? crop : cropBright,
    );
    strip.position.set(farmX - 0.06 + row * 0.03, 0.032, 0);
    if (row === 2) tag(strip, 'pulse');
    group.add(strip);
    // Tiny plant tops along row
    for (let k = 0; k < 4; k += 1) {
      const sprout = new THREE.Mesh(
        new THREE.SphereGeometry(0.008, 5, 5),
        row % 2 ? cropBright : crop,
      );
      sprout.position.set(farmX - 0.06 + row * 0.03, 0.045, -0.1 + k * 0.065);
      sprout.scale.set(1.1, 0.7, 1);
      group.add(sprout);
    }
  }

  // Small greenhouse / shed between pool and farm
  const shed = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.055, 0.08), frame);
  shed.position.set(0.02, 0.045, -0.02);
  group.add(shed);
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.04, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    glass,
  );
  dome.position.set(0.02, 0.07, -0.02);
  tag(dome, 'pulse');
  group.add(dome);
  for (let i = 0; i < 3; i += 1) {
    const rib = new THREE.Mesh(
      new THREE.TorusGeometry(0.038, 0.003, 4, 12, Math.PI / 2),
      frame,
    );
    rib.position.set(0.02, 0.072, -0.02);
    rib.rotation.y = (i / 3) * Math.PI * 2;
    rib.rotation.x = Math.PI / 2;
    group.add(rib);
  }
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.028, 0.006), siliconRing);
  door.position.set(0.02, 0.035, 0.025);
  tag(door, 'beacon');
  group.add(door);

  // Path strip between zones
  const path = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.004, 0.3), rimStone);
  path.position.set(0.01, 0.022, 0);
  group.add(path);

  return group;
}

function buildHealthcareWellness(accent: number): THREE.Group {
  const group = new THREE.Group();
  const white = emissiveMat(0xeef4f2, 0.1, 0.35, 0.18);
  const teal = emissiveMat(accent, 0.38);
  const carbonTrim = emissiveMat(CARBON, 0.4);
  const siliconTrim = emissiveMat(SILICON, 0.45);

  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.18, 0.018, 18), white);
  plaza.position.y = 0.009;
  group.add(plaza);

  const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 0.34, 12), white);
  tower.position.set(0, 0.19, -0.02);
  group.add(tower);

  for (let i = 0; i < 6; i += 1) {
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(0.05, 0.0035, 4, 18),
      i % 2 ? siliconTrim : carbonTrim,
    );
    band.position.set(0, 0.07 + i * 0.045, -0.02);
    band.rotation.x = Math.PI / 2;
    group.add(band);
  }

  // Window strips on tower
  for (let i = 0; i < 4; i += 1) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.018, 0.006), siliconTrim);
    win.position.set(0.04, 0.1 + i * 0.05, -0.02);
    tag(win, 'pulse');
    group.add(win);
  }

  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.016, 0.016), teal);
  crossH.position.set(0, 0.38, -0.02);
  tag(crossH, 'beacon');
  group.add(crossH);
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.075, 0.016), teal);
  crossV.position.set(0, 0.38, -0.02);
  group.add(crossV);

  const wing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.085, 0.07, 14, 1, false, 0, Math.PI),
    white,
  );
  wing.position.set(-0.1, 0.055, 0.06);
  wing.rotation.y = -0.4;
  group.add(wing);

  for (let i = 0; i < 3; i += 1) {
    const pod = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 10), teal);
    pod.scale.set(1.25, 0.72, 1);
    pod.position.set(0.08 + i * 0.02, 0.04, 0.08 - i * 0.05);
    tag(pod, 'pulse');
    group.add(pod);
  }

  const scannerPivot = new THREE.Group();
  scannerPivot.position.set(0, 0.22, -0.02);
  tag(scannerPivot, 'spinY');
  const scanner = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.005, 5, 20), siliconTrim);
  scanner.rotation.x = Math.PI / 2.8;
  scannerPivot.add(scanner);
  group.add(scannerPivot);

  const entrance = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 0.018), emissiveMat(0xa8e0e0, 0.35));
  entrance.position.set(0, 0.05, 0.1);
  tag(entrance, 'pulse');
  group.add(entrance);

  return group;
}

const builders: Record<MonumentType, (accent: number) => THREE.Group> = {
  headquarters: buildHeadquarters,
  defenceDeterrence: buildDefenceDeterrence,
  logisticsManagement: buildLogisticsManagement,
  educationSkills: buildEducationSkills,
  floraFauna: buildFloraFauna,
  healthcareWellness: buildHealthcareWellness,
};

export type AnimPart = {
  object: THREE.Object3D;
  animType: string;
};

export function createMonumentMesh(type: MonumentType, accentColor: number): THREE.Group {
  const group = builders[type](accentColor);
  dressSite(group, type);
  if (type === 'headquarters') group.scale.setScalar(1.45);
  if (group.userData.calloutHeight == null) group.userData.calloutHeight = 0.35;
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

export function collectAnimParts(group: THREE.Group): AnimPart[] {
  const parts: AnimPart[] = [];
  group.traverse((child) => {
    if (child.userData.animType) {
      parts.push({ object: child, animType: child.userData.animType as string });
    }
  });
  return parts;
}
