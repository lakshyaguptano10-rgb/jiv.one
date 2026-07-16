import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { Monument } from './data/monuments';
import { latLngToSurfacePosition } from './data/monuments';
import {
  collectAnimParts,
  collectEmissiveMaterials,
  createMonumentMesh,
  type AnimPart,
} from './monuments/createMonumentMesh';

export type CalloutScreenPos = {
  x: number;
  y: number;
  visible: boolean;
};

type MapGlobeProps = {
  earthProgress?: number;
  flightProgress?: number;
  motionActive?: boolean;
  interactive?: boolean;
  monuments?: Monument[];
  activeMonumentIndex?: number;
  onMonumentChange?: (index: number) => void;
  onCalloutScreenPos?: (pos: CalloutScreenPos) => void;
};

type MonumentEntry = {
  group: THREE.Group;
  materials: THREE.MeshStandardMaterial[];
  animParts: AnimPart[];
};

const SWIPE_THRESHOLD = 40;

export default function MapGlobe({
  earthProgress = 0,
  flightProgress = 0,
  motionActive = false,
  interactive = false,
  monuments = [],
  activeMonumentIndex = 0,
  onMonumentChange,
  onCalloutScreenPos,
}: MapGlobeProps) {
  const mapContainer = useRef<HTMLDivElement | null>(null);
  const earthProgressRef = useRef(earthProgress);
  const flightProgressRef = useRef(flightProgress);
  const motionActiveRef = useRef(motionActive);
  const interactiveRef = useRef(interactive);
  const monumentsRef = useRef(monuments);
  const activeMonumentIndexRef = useRef(activeMonumentIndex);
  const onMonumentChangeRef = useRef(onMonumentChange);
  const onCalloutScreenPosRef = useRef(onCalloutScreenPos);
  const lastCalloutRef = useRef<CalloutScreenPos>({ x: 0, y: 0, visible: false });

  monumentsRef.current = monuments;
  activeMonumentIndexRef.current = activeMonumentIndex;
  onMonumentChangeRef.current = onMonumentChange;
  onCalloutScreenPosRef.current = onCalloutScreenPos;

  useEffect(() => {
    earthProgressRef.current = earthProgress;
  }, [earthProgress]);

  useEffect(() => {
    flightProgressRef.current = flightProgress;
  }, [flightProgress]);

  useEffect(() => {
    motionActiveRef.current = motionActive;
  }, [motionActive]);

  useEffect(() => {
    interactiveRef.current = interactive;
    const canvas = mapContainer.current?.querySelector('canvas');
    if (canvas instanceof HTMLCanvasElement) {
      canvas.style.cursor = interactive ? 'grab' : 'default';
    }
  }, [interactive]);

  useEffect(() => {
    if (!mapContainer.current) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 1000);
    camera.position.set(0, 0, 15);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
    renderer.setSize(mapContainer.current.clientWidth, mapContainer.current.clientHeight);
    renderer.setClearColor(0x000000, 0);
    mapContainer.current.appendChild(renderer.domElement);
    renderer.domElement.style.cursor = interactiveRef.current ? 'grab' : 'default';
    renderer.domElement.style.touchAction = 'none';

    const starGeometry = new THREE.BufferGeometry();
    const starMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.045,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
    });
    const starVertices = [] as number[];
    const starColors = [] as number[];
    const starCount = 3200;
    for (let i = 0; i < starCount; i += 1) {
      const radius = 40 + Math.random() * 40;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starVertices.push(radius * Math.sin(phi) * Math.cos(theta), radius * Math.sin(phi) * Math.sin(theta), radius * Math.cos(phi));

      const brightness = 0.7 + Math.random() * 0.3;
      const hueShift = 0.08 + Math.random() * 0.12;
      starColors.push(brightness, brightness * (0.9 + hueShift), brightness * (1.0 + hueShift * 0.6));
    }
    starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starVertices, 3));
    starGeometry.setAttribute('color', new THREE.Float32BufferAttribute(starColors, 3));
    starMaterial.vertexColors = true;
    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);

    const textureLoader = new THREE.TextureLoader();
    const earthTexture = textureLoader.load('https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg');
    const geometry = new THREE.SphereGeometry(5, 64, 64);
    const material = new THREE.MeshStandardMaterial({ map: earthTexture, roughness: 0.65, metalness: 0 });
    const globe = new THREE.Mesh(geometry, material);
    globe.rotation.order = 'YXZ';
    scene.add(globe);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.1);
    const sunLight = new THREE.DirectionalLight(0xffe7b3, 1.0);
    scene.add(ambientLight, sunLight);

    const shadowTexture = textureLoader.load('./src/assets/jivone_logo.svg');
    const decalMaterial = new THREE.MeshBasicMaterial({
      color: 0x000000,
      alphaMap: shadowTexture,
      transparent: true,
      opacity: 0.4,
    });
    const decalGeometry = new THREE.PlaneGeometry(5, 2.5);
    const decalMesh = new THREE.Mesh(decalGeometry, decalMaterial);
    decalMesh.visible = false;
    scene.add(decalMesh);

    const monumentEntries: MonumentEntry[] = [];
    const up = new THREE.Vector3(0, 1, 0);

    for (const monument of monumentsRef.current) {
      const mesh = createMonumentMesh(monument.id, monument.accentColor);
      const position = latLngToSurfacePosition(monument.lat, monument.lng, 5.02);
      const normal = position.clone().normalize();
      mesh.quaternion.setFromUnitVectors(up, normal);
      mesh.position.copy(position);
      globe.add(mesh);
      monumentEntries.push({
        group: mesh,
        materials: collectEmissiveMaterials(mesh),
        animParts: collectAnimParts(mesh),
      });
    }

    const raycaster = new THREE.Raycaster();
    const pointer = { x: 0, y: 0 };
    const currentLightPosition = new THREE.Vector3(20, 10, 20);
    const targetLightPosition = new THREE.Vector3(20, 10, 20);
    const dragRotation = { x: 0, y: 0 };
    let autoRotationY = 0;
    let isDragging = false;
    let lastPointer = { x: 0, y: 0 };
    let dragStartPointer = { x: 0, y: 0 };
    let carouselDragDelta = 0;
    let time = 0;
    const lookAtTarget = new THREE.Vector3(0, 0, 0);
    const monumentWorldPos = new THREE.Vector3();
    const defaultLookAt = new THREE.Vector3(0, 0, 0);
    const cameraTargetPos = new THREE.Vector3();
    const frontDir = new THREE.Vector3();
    const upDir = new THREE.Vector3();
    const lookFocus = new THREE.Vector3();
    const calloutWorld = new THREE.Vector3();
    const cameraUpTarget = new THREE.Vector3(0, 1, 0);
    const worldUp = new THREE.Vector3(0, 1, 0);

    const emitCallout = (x: number, y: number, visible: boolean) => {
      const cb = onCalloutScreenPosRef.current;
      if (!cb) return;
      const prev = lastCalloutRef.current;
      if (
        prev.visible === visible &&
        Math.abs(prev.x - x) < 0.4 &&
        Math.abs(prev.y - y) < 0.4
      ) {
        return;
      }
      const next = { x, y, visible };
      lastCalloutRef.current = next;
      cb(next);
    };
    const orbitFrom = new THREE.Vector3();
    const orbitTo = new THREE.Vector3();
    const orbitDir = new THREE.Vector3();
    const LOOK_HEIGHT = 0.12;
    const GLOBE_RADIUS = 5;
    const MIN_CAMERA_CLEARANCE = 1.15;
    // Stand in front of the facade; slight elevation for a readable front view.
    const FRONT_STANDOFF = 1.15;
    const FRONT_ELEVATION = 0.42;
    const ORBIT_LERP = 0.065;

    const flyByAboveGlobe = (target: THREE.Vector3, t: number) => {
      orbitFrom.subVectors(camera.position, globe.position);
      orbitTo.subVectors(target, globe.position);
      const fromLen = orbitFrom.length();
      const toLen = orbitTo.length();
      const minOrbit = GLOBE_RADIUS + MIN_CAMERA_CLEARANCE;

      if (fromLen < 1e-4 || toLen < 1e-4) {
        camera.position.lerp(target, t);
        orbitFrom.subVectors(camera.position, globe.position);
        const len = orbitFrom.length();
        if (len > 1e-6 && len < minOrbit) {
          camera.position.copy(globe.position).addScaledVector(orbitFrom, minOrbit / len);
        }
        return;
      }

      orbitFrom.multiplyScalar(1 / fromLen);
      orbitTo.multiplyScalar(1 / toLen);
      const angle = Math.acos(THREE.MathUtils.clamp(orbitFrom.dot(orbitTo), -1, 1));

      if (angle < 1e-4) {
        orbitDir.copy(orbitTo);
      } else {
        const sinAngle = Math.sin(angle);
        const a = Math.sin((1 - t) * angle) / sinAngle;
        const b = Math.sin(t * angle) / sinAngle;
        orbitDir.copy(orbitFrom).multiplyScalar(a).addScaledVector(orbitTo, b).normalize();
      }

      // Steady radius between matching front-view poses — no pull-out / dive-in.
      const nextRadius = Math.max(
        minOrbit,
        THREE.MathUtils.lerp(Math.max(fromLen, minOrbit), Math.max(toLen, minOrbit), t),
      );
      camera.position.copy(globe.position).addScaledVector(orbitDir, nextRadius);
    };

    const isCarouselMode = () =>
      interactiveRef.current && monumentsRef.current.length > 0;

    const applyCarouselSwipe = (totalDeltaX: number) => {
      const list = monumentsRef.current;
      const cb = onMonumentChangeRef.current;
      if (!isCarouselMode() || list.length === 0 || !cb || Math.abs(totalDeltaX) <= SWIPE_THRESHOLD) return;
      const current = activeMonumentIndexRef.current;
      const next =
        totalDeltaX > 0
          ? (current - 1 + list.length) % list.length
          : (current + 1) % list.length;
      cb(next);
    };

    const updatePointerLight = (clientX: number, clientY: number) => {
      if (!mapContainer.current) return;
      const rect = mapContainer.current.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * 2 - 1;
      const y = -((clientY - rect.top) / rect.height) * 2 + 1;
      pointer.x = x;
      pointer.y = y;
      targetLightPosition.set(x * 4, y * 2.75, 12);
    };

    const handlePointerMoveWhileDrag = (event: PointerEvent) => {
      if (!isDragging || !interactiveRef.current) return;
      const dx = event.clientX - lastPointer.x;

      if (isCarouselMode()) {
        carouselDragDelta += dx;
      } else {
        const dy = event.clientY - lastPointer.y;
        dragRotation.y += dx * 0.005;
        dragRotation.x += dy * 0.004;
        dragRotation.x = THREE.MathUtils.clamp(dragRotation.x, -1.1, 1.1);
      }

      lastPointer = { x: event.clientX, y: event.clientY };
    };

    const handlePointerMove = (event: MouseEvent) => {
      if (isDragging && interactiveRef.current) return;
      updatePointerLight(event.clientX, event.clientY);
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (!interactiveRef.current) return;
      event.preventDefault();
      event.stopPropagation();
      isDragging = true;
      lastPointer = { x: event.clientX, y: event.clientY };
      dragStartPointer = { x: event.clientX, y: event.clientY };
      carouselDragDelta = 0;
      renderer.domElement.setPointerCapture(event.pointerId);
      renderer.domElement.style.cursor = 'grabbing';
      window.addEventListener('pointermove', handlePointerMoveWhileDrag);
    };

    const handlePointerUp = (event: PointerEvent) => {
      if (!isDragging) return;
      const totalDeltaX = event.clientX - dragStartPointer.x;
      applyCarouselSwipe(totalDeltaX);
      isDragging = false;
      carouselDragDelta = 0;
      window.removeEventListener('pointermove', handlePointerMoveWhileDrag);
      if (renderer.domElement.hasPointerCapture(event.pointerId)) {
        renderer.domElement.releasePointerCapture(event.pointerId);
      }
      renderer.domElement.style.cursor = interactiveRef.current ? 'grab' : 'default';
    };

    const handleTouchStart = (event: TouchEvent) => {
      if (!interactiveRef.current || event.touches.length !== 1) return;
      event.stopPropagation();
      isDragging = true;
      const touch = event.touches[0];
      lastPointer = { x: touch.clientX, y: touch.clientY };
      dragStartPointer = { x: touch.clientX, y: touch.clientY };
      carouselDragDelta = 0;
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (!isDragging || !interactiveRef.current || event.touches.length !== 1) return;
      event.preventDefault();
      event.stopPropagation();
      const touch = event.touches[0];
      const dx = touch.clientX - lastPointer.x;
      const dy = touch.clientY - lastPointer.y;

      if (isCarouselMode()) {
        carouselDragDelta += dx;
      } else {
        dragRotation.y += dx * 0.005;
        dragRotation.x += dy * 0.004;
        dragRotation.x = THREE.MathUtils.clamp(dragRotation.x, -1.1, 1.1);
      }

      lastPointer = { x: touch.clientX, y: touch.clientY };
    };

    const handleTouchEnd = (event: TouchEvent) => {
      if (!isDragging) return;
      const touch = event.changedTouches[0];
      if (touch) {
        const totalDeltaX = touch.clientX - dragStartPointer.x;
        applyCarouselSwipe(totalDeltaX);
      }
      isDragging = false;
      carouselDragDelta = 0;
    };

    const resize = () => {
      if (!mapContainer.current) return;
      const width = mapContainer.current.clientWidth;
      const height = mapContainer.current.clientHeight;
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    let frameId = 0;
    let motion = 0;
    const animate = () => {
      const approach = earthProgressRef.current;
      const flight = flightProgressRef.current;
      const isInteractive = interactiveRef.current;
      const carouselMode = isCarouselMode();
      motion = THREE.MathUtils.lerp(motion, motionActiveRef.current ? 1 : 0, 0.045);
      time += 0.016;

      if (!isInteractive) {
        dragRotation.x = THREE.MathUtils.lerp(dragRotation.x, 0, 0.06);
        dragRotation.y = THREE.MathUtils.lerp(dragRotation.y, 0, 0.06);
      }

      if (carouselMode) {
        // Hold globe still while the camera flies to each monument facade.
        dragRotation.x = THREE.MathUtils.lerp(dragRotation.x, 0, 0.08);
        dragRotation.y = THREE.MathUtils.lerp(dragRotation.y, 0, 0.08);
      } else if (isInteractive && !isDragging) {
        autoRotationY += 0.00035;
      } else if (!isInteractive) {
        autoRotationY += 0.0011 + 0.0007 * motion;
      }

      globe.rotation.y = autoRotationY + dragRotation.y;
      globe.rotation.x = dragRotation.x + flight * 0.065 * motion;
      globe.position.y = THREE.MathUtils.lerp(globe.position.y, THREE.MathUtils.lerp(0, -7, approach), 0.045);

      const activeIndex = activeMonumentIndexRef.current;
      monumentEntries.forEach((entry, index) => {
        const isActive = carouselMode && index === activeIndex;
        const boost = isActive ? 1.85 + Math.sin(time * 2.5) * 0.25 : 0.55;
        entry.materials.forEach((mat) => {
          if (mat.userData.steadyGlow) return;
          const baseEmissive = (mat.userData.baseEmissive as number | undefined) ?? 0.12;
          mat.emissiveIntensity = baseEmissive * boost;
        });
        const activeScale = (entry.group.userData.activeScale as number | undefined) ?? 1.35;
        entry.group.scale.setScalar(isActive ? activeScale : 0.88);

        const speed = isActive ? 1 : 0.35;
        entry.animParts.forEach(({ object, animType }) => {
          if (animType === 'spinY') object.rotation.y += 0.012 * speed;
          if (animType === 'spinZ') object.rotation.z += 0.02 * speed;
          if (animType === 'spinZRev') object.rotation.z -= 0.02 * speed;
          if (animType === 'rotor') object.rotation.y += 0.45 * speed;
          if (animType === 'hover') {
            const baseX = (object.userData.baseX as number | undefined) ?? object.position.x;
            const baseY = (object.userData.baseY as number | undefined) ?? object.position.y;
            const baseZ = (object.userData.baseZ as number | undefined) ?? object.position.z;
            const amp = (object.userData.hoverAmp as number | undefined) ?? 0.01;
            const orbitR = (object.userData.orbitR as number | undefined) ?? 0.03;
            const orbitSpeed = ((object.userData.orbitSpeed as number | undefined) ?? 0.5) * speed;
            const t = time * orbitSpeed;
            object.position.x = baseX + Math.cos(t) * orbitR;
            object.position.z = baseZ + Math.sin(t) * orbitR;
            object.position.y = baseY + Math.sin(time * 2.8) * amp;
            object.rotation.y = t + Math.PI / 2;
          }
          if (animType === 'patrol' || animType === 'vehiclePatrol') {
            const path = object.userData.path as [number, number][] | undefined;
            if (path && path.length >= 2) {
              const patrolSpeed = ((object.userData.speed as number | undefined) ?? 0.12) * speed;
              const phase = (object.userData.phase as number | undefined) ?? 0;
              const t = time * patrolSpeed + phase;
              const segCount = path.length;
              const segFloat = ((t % segCount) + segCount) % segCount;
              const segIndex = Math.floor(segFloat);
              const segT = segFloat - segIndex;
              const a = path[segIndex];
              const b = path[(segIndex + 1) % segCount];
              // Linear along edges only — never cut corners through buildings
              const u = segT;
              const dx = b[0] - a[0];
              const dz = b[1] - a[1];
              let targetYaw = Math.abs(dx) + Math.abs(dz) > 1e-5 ? Math.atan2(dx, dz) : object.rotation.y;

              // Vehicles: ease into next heading near corners (turn, don't crab)
              if (animType === 'vehiclePatrol' && object.userData.turnInPlace) {
                const turnStart = 0.72;
                if (segT > turnStart) {
                  const c = path[(segIndex + 1) % segCount];
                  const d = path[(segIndex + 2) % segCount];
                  const ndx = d[0] - c[0];
                  const ndz = d[1] - c[1];
                  if (Math.abs(ndx) + Math.abs(ndz) > 1e-5) {
                    const nextYaw = Math.atan2(ndx, ndz);
                    const turnT = (segT - turnStart) / (1 - turnStart);
                    let delta = nextYaw - targetYaw;
                    while (delta > Math.PI) delta -= Math.PI * 2;
                    while (delta < -Math.PI) delta += Math.PI * 2;
                    targetYaw += delta * turnT * turnT;
                  }
                }
                let yaw = (object.userData.yaw as number | undefined) ?? targetYaw;
                let delta = targetYaw - yaw;
                while (delta > Math.PI) delta -= Math.PI * 2;
                while (delta < -Math.PI) delta += Math.PI * 2;
                yaw += delta * Math.min(1, 0.18 * (isActive ? 1.2 : 0.7));
                object.userData.yaw = yaw;
                object.rotation.y = yaw;
              } else {
                object.rotation.y = targetYaw;
              }

              const x = a[0] + (b[0] - a[0]) * u;
              const z = a[1] + (b[1] - a[1]) * u;
              const baseY = (object.userData.baseY as number | undefined) ?? 0;
              object.position.x = x;
              object.position.z = z;
              object.position.y =
                baseY +
                (animType === 'patrol' ? Math.abs(Math.sin(t * Math.PI * 2)) * 0.004 * speed : 0);

              if (animType === 'patrol') {
                object.children.forEach((child) => {
                  const leg = child.userData.legSide as string | undefined;
                  const arm = child.userData.armSide as string | undefined;
                  if (leg === 'L') child.rotation.x = Math.sin(t * Math.PI * 2) * 0.45;
                  if (leg === 'R') child.rotation.x = -Math.sin(t * Math.PI * 2) * 0.45;
                  if (arm === 'L') child.rotation.x = -Math.sin(t * Math.PI * 2) * 0.35;
                  if (arm === 'R') child.rotation.x = Math.sin(t * Math.PI * 2) * 0.35;
                });
              }
            }
          }
          if (animType === 'pulse' && object instanceof THREE.Mesh) {
            const mat = object.material;
            if (mat instanceof THREE.MeshStandardMaterial) {
              const baseEmissive = (mat.userData.baseEmissive as number | undefined) ?? 0.2;
              mat.emissiveIntensity = baseEmissive * boost * (0.75 + Math.sin(time * 3 + index) * 0.35);
            }
          }
          if (animType === 'beacon' && object instanceof THREE.Mesh) {
            const mat = object.material;
            if (mat instanceof THREE.MeshStandardMaterial) {
              const baseEmissive = (mat.userData.baseEmissive as number | undefined) ?? 0.5;
              const blink = Math.sin(time * 5) > 0.2 ? 1.3 : 0.25;
              mat.emissiveIntensity = baseEmissive * boost * blink;
            }
          }
        });
      });

      if (carouselMode && monumentEntries[activeIndex]) {
        globe.updateMatrixWorld(true);
        const group = monumentEntries[activeIndex].group;
        group.getWorldPosition(monumentWorldPos);
        // Local +Z is the building front (doors / entrances); +Y is surface normal.
        frontDir.set(0, 0, 1).transformDirection(group.matrixWorld).normalize();
        upDir.set(0, 1, 0).transformDirection(group.matrixWorld).normalize();
        const lookH = (group.userData.lookHeight as number | undefined) ?? LOOK_HEIGHT;
        const standoff = (group.userData.frontStandoff as number | undefined) ?? FRONT_STANDOFF;
        const elev = (group.userData.frontElevation as number | undefined) ?? FRONT_ELEVATION;
        lookFocus.copy(monumentWorldPos).addScaledVector(upDir, lookH);
        // Front view: stand ahead of the facade, slightly above building mid-height.
        cameraTargetPos
          .copy(lookFocus)
          .addScaledVector(frontDir, standoff)
          .addScaledVector(upDir, elev);
        flyByAboveGlobe(cameraTargetPos, ORBIT_LERP);
        lookAtTarget.lerp(lookFocus, ORBIT_LERP);
        // Align camera up with the building so it reads upright on screen.
        cameraUpTarget.lerp(upDir, ORBIT_LERP);
      } else {
        const approachDistance = THREE.MathUtils.lerp(15, 6.8, approach);
        cameraTargetPos.set(
          0,
          THREE.MathUtils.lerp(0, 0.8, approach),
          THREE.MathUtils.lerp(approachDistance, 2.8, flight),
        );
        camera.position.lerp(cameraTargetPos, 0.045);
        defaultLookAt.set(0, THREE.MathUtils.lerp(0, -1.8, approach), 0);
        lookAtTarget.lerp(defaultLookAt, 0.08);
        cameraUpTarget.lerp(worldUp, 0.08);
        emitCallout(0, 0, false);
      }
      camera.up.copy(cameraUpTarget).normalize();
      camera.lookAt(lookAtTarget);

      if (carouselMode && monumentEntries[activeIndex] && mapContainer.current) {
        const group = monumentEntries[activeIndex].group;
        group.getWorldPosition(monumentWorldPos);
        upDir.set(0, 1, 0).transformDirection(group.matrixWorld).normalize();
        const calloutH = (group.userData.calloutHeight as number | undefined) ?? 0.35;
        calloutWorld.copy(monumentWorldPos).addScaledVector(upDir, calloutH);
        calloutWorld.project(camera);
        const rect = mapContainer.current.getBoundingClientRect();
        const sx = (calloutWorld.x * 0.5 + 0.5) * rect.width + rect.left;
        const sy = (-calloutWorld.y * 0.5 + 0.5) * rect.height + rect.top;
        const visible =
          calloutWorld.z >= -1 &&
          calloutWorld.z <= 1 &&
          sx > rect.left - 40 &&
          sx < rect.right + 40 &&
          sy > rect.top - 40 &&
          sy < rect.bottom + 40;
        emitCallout(sx, sy, visible);
      }

      stars.rotation.y -= 0.00012;
      stars.rotation.x += 0.000025;

      currentLightPosition.lerp(targetLightPosition, 0.08);
      sunLight.position.copy(currentLightPosition);
      sunLight.target.position.copy(globe.position);

      const rayDirection = new THREE.Vector3().subVectors(globe.position, sunLight.position).normalize();
      raycaster.set(sunLight.position, rayDirection);
      const intersects = raycaster.intersectObject(globe);

      if (intersects.length > 0) {
        const intersection = intersects[0];
        if (intersection.face) {
          const normal = intersection.face.normal.clone();
          normal.transformDirection(globe.matrixWorld);

          decalMesh.position.copy(intersection.point).add(normal.multiplyScalar(0.01));
          decalMesh.lookAt(intersection.point.clone().add(normal));
          decalMesh.visible = true;
        } else {
          decalMesh.visible = false;
        }
      } else {
        decalMesh.visible = false;
      }

      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handlePointerMove);
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);
    renderer.domElement.addEventListener('pointercancel', handlePointerUp);
    renderer.domElement.addEventListener('touchstart', handleTouchStart, { passive: true });
    renderer.domElement.addEventListener('touchmove', handleTouchMove, { passive: false });
    renderer.domElement.addEventListener('touchend', handleTouchEnd);
    resize();
    animate();

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handlePointerMove);
      window.removeEventListener('pointermove', handlePointerMoveWhileDrag);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('pointercancel', handlePointerUp);
      renderer.domElement.removeEventListener('touchstart', handleTouchStart);
      renderer.domElement.removeEventListener('touchmove', handleTouchMove);
      renderer.domElement.removeEventListener('touchend', handleTouchEnd);
      cancelAnimationFrame(frameId);
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return (
    <div
      ref={mapContainer}
      className="relative h-full w-full"
      style={{ cursor: interactive ? 'grab' : 'default' }}
    />
  );
}
