import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { Monument } from './data/monuments';
import { latLngToSurfacePosition, monumentTargetRotation } from './data/monuments';
import { collectEmissiveMaterials, createMonumentMesh } from './monuments/createMonumentMesh';

type MapGlobeProps = {
  earthProgress?: number;
  flightProgress?: number;
  motionActive?: boolean;
  interactive?: boolean;
  monuments?: Monument[];
  activeMonumentIndex?: number;
  onMonumentChange?: (index: number) => void;
};

type MonumentEntry = {
  group: THREE.Group;
  materials: THREE.MeshStandardMaterial[];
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
}: MapGlobeProps) {
  const mapContainer = useRef<HTMLDivElement | null>(null);
  const earthProgressRef = useRef(earthProgress);
  const flightProgressRef = useRef(flightProgress);
  const motionActiveRef = useRef(motionActive);
  const interactiveRef = useRef(interactive);
  const monumentsRef = useRef(monuments);
  const activeMonumentIndexRef = useRef(activeMonumentIndex);
  const onMonumentChangeRef = useRef(onMonumentChange);

  monumentsRef.current = monuments;
  activeMonumentIndexRef.current = activeMonumentIndex;
  onMonumentChangeRef.current = onMonumentChange;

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
    const viewDirection = new THREE.Vector3();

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
        const activeMonument = monumentsRef.current[activeMonumentIndexRef.current];
        if (activeMonument) {
          viewDirection.subVectors(camera.position, globe.position).normalize();
          const target = monumentTargetRotation(activeMonument.lat, activeMonument.lng, viewDirection);
          autoRotationY = THREE.MathUtils.lerp(autoRotationY, target.y, 0.075);
          dragRotation.x = THREE.MathUtils.lerp(dragRotation.x, target.x, 0.075);
          dragRotation.y = THREE.MathUtils.lerp(dragRotation.y, 0, 0.1);
        }
      } else if (isInteractive && !isDragging) {
        autoRotationY += 0.00035;
      } else if (!isInteractive) {
        autoRotationY += 0.0011 + 0.0007 * motion;
      }

      globe.rotation.y = autoRotationY + dragRotation.y;
      globe.rotation.x = dragRotation.x + flight * 0.065 * motion;
      globe.position.y = THREE.MathUtils.lerp(globe.position.y, THREE.MathUtils.lerp(0, -7, approach), 0.045);
      const approachDistance = THREE.MathUtils.lerp(15, 6.8, approach);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, THREE.MathUtils.lerp(approachDistance, 2.8, flight), 0.045);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, THREE.MathUtils.lerp(0, 0.8, approach), 0.045);
      camera.lookAt(0, THREE.MathUtils.lerp(0, -1.8, approach), 0);
      stars.rotation.y -= 0.00012;
      stars.rotation.x += 0.000025;

      currentLightPosition.lerp(targetLightPosition, 0.08);
      sunLight.position.copy(currentLightPosition);
      sunLight.target.position.copy(globe.position);

      const activeIndex = activeMonumentIndexRef.current;
      monumentEntries.forEach((entry, index) => {
        const isActive = carouselMode && index === activeIndex;
        const pulse = isActive ? 0.15 + Math.sin(time * 2.5) * 0.08 : 0;
        const base = isActive ? 0.28 : 0.04;
        entry.materials.forEach((mat) => {
          mat.emissiveIntensity = base + pulse;
        });
        entry.group.scale.setScalar(isActive ? 1.25 : 0.88);
      });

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
