import * as THREE from 'three';

export type MonumentType =
  | 'defenceDeterrence'
  | 'logisticsManagement'
  | 'educationSkills'
  | 'floraFauna'
  | 'healthcareWellness';

export type Monument = {
  id: MonumentType;
  name: string;
  lat: number;
  lng: number;
  description: string;
  accentColor: number;
};

export const MONUMENTS: Monument[] = [
  {
    id: 'defenceDeterrence',
    name: 'Defence & Deterrence',
    lat: 35.2,
    lng: 33.4,
    description:
      'Defence and deterrence rest on fortified command structures and watch towers — readiness woven into every layer of the landscape, where vigilance shapes the ground itself.',
    accentColor: 0xc96a5a,
  },
  {
    id: 'logisticsManagement',
    name: 'Logistics & Management',
    lat: 51.92,
    lng: 4.48,
    description:
      'Logistics and management move through distribution hubs, loading bays, and coordinated supply lines — a network that keeps every route precise, timed, and accountable.',
    accentColor: 0xe8a84b,
  },
  {
    id: 'educationSkills',
    name: 'Education & Skill Building',
    lat: 1.35,
    lng: 103.82,
    description:
      'Education and skill building unfold across campus blocks and learning towers — architecture devoted to growing knowledge, craft, and the capability to shape what comes next.',
    accentColor: 0x5b9fd4,
  },
  {
    id: 'floraFauna',
    name: 'Flora & Fauna',
    lat: -3.4,
    lng: -62.0,
    description:
      'Flora and fauna thrive inside biodome conservatories and canopy structures — sheltered ecosystems where life is cultivated, protected, and allowed to flourish.',
    accentColor: 0x5cb85c,
  },
  {
    id: 'healthcareWellness',
    name: 'Healthcare & Wellness',
    lat: 47.37,
    lng: 8.54,
    description:
      'Healthcare and wellness gather in clinical wings and care pavilions — spaces shaped around healing, recovery, and the quiet work of restoring wellbeing.',
    accentColor: 0x6ecfc9,
  },
];

export function latLngToSurfacePosition(lat: number, lng: number, radius = 5): THREE.Vector3 {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lng + 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

export function monumentTargetRotation(
  lat: number,
  lng: number,
  viewDirection: THREE.Vector3,
): { y: number; x: number } {
  const localDir = latLngToSurfacePosition(lat, lng, 1).normalize();
  const quaternion = new THREE.Quaternion().setFromUnitVectors(localDir, viewDirection.clone().normalize());
  const euler = new THREE.Euler(0, 0, 0, 'YXZ');
  euler.setFromQuaternion(quaternion);
  return {
    y: euler.y,
    x: THREE.MathUtils.clamp(euler.x, -1.0, 1.0),
  };
}
