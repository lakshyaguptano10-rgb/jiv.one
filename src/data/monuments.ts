import * as THREE from 'three';

export type MonumentType =
  | 'headquarters'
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
  subtheme: string;
  description: string;
  enterCost: number;
  accentColor: number;
};

export const MONUMENTS: Monument[] = [
  {
    id: 'headquarters',
    name: 'Jivone Headquarters',
    lat: 25.2,
    lng: 55.27,
    subtheme: 'Carbon–Silicon Nexus',
    description:
      'The living nexus of carbon craft and silicon signal — the town center where every lattice converges.',
    enterCost: 2000,
    accentColor: 0xd8dee6,
  },
  {
    id: 'defenceDeterrence',
    name: 'Defence & Deterrence',
    // Colorado Springs / NORAD — far from HQ (Dubai) so campuses don’t overlap on the globe
    lat: 38.85,
    lng: -104.82,
    subtheme: 'Shield Lattice',
    description:
      'Balance carbon vigilance with silicon targeting — hold the lattice steady while threats probe the perimeter.',
    enterCost: 2500,
    accentColor: 0xc96a5a,
  },
  {
    id: 'logisticsManagement',
    name: 'Logistics & Management',
    lat: 51.92,
    lng: 4.48,
    subtheme: 'Flow Exchange',
    description:
      'Route carbon goods through silicon schedulers — keep the exchange flowing without snapping the chain.',
    enterCost: 3000,
    accentColor: 0xe8a84b,
  },
  {
    id: 'educationSkills',
    name: 'Education & Skill Development',
    lat: 1.35,
    lng: 103.82,
    subtheme: 'Signal School',
    description:
      'Teach carbon craft with silicon tutors — sync lessons before the signal drifts out of phase.',
    enterCost: 3000,
    accentColor: 0x5b9fd4,
  },
  {
    id: 'floraFauna',
    name: 'Flora & Fauna Care',
    lat: -3.4,
    lng: -62.0,
    subtheme: 'Living Circuit',
    description:
      'Grow carbon life inside silicon conservatories — feed the circuit without overdriving the canopy.',
    enterCost: 2500,
    accentColor: 0x5cb85c,
  },
  {
    id: 'healthcareWellness',
    name: 'Healthcare & Wellness',
    lat: 47.37,
    lng: 8.54,
    subtheme: 'Care Protocol',
    description:
      'Heal carbon bodies with silicon diagnostics — complete the protocol before vitals fall out of balance.',
    enterCost: 2000,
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
