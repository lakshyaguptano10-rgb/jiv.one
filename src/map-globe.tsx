import { useEffect, useRef } from 'react';
import * as THREE from 'three';

type MapGlobeProps = {
  earthProgress?: number;
  flightProgress?: number;
  motionActive?: boolean;
};

export default function MapGlobe({ earthProgress = 0, flightProgress = 0, motionActive = false }: MapGlobeProps) {
  const mapContainer = useRef<HTMLDivElement | null>(null);
  const earthProgressRef = useRef(earthProgress);
  const flightProgressRef = useRef(flightProgress);
  const motionActiveRef = useRef(motionActive);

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

    const geometry = new THREE.SphereGeometry(5, 64, 64);
    const textureLoader = new THREE.TextureLoader();
    const earthTexture = textureLoader.load('https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg');
    const material = new THREE.MeshStandardMaterial({ map: earthTexture, roughness: 0.65, metalness: 0 });
    const globe = new THREE.Mesh(geometry, material);
    scene.add(globe);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.02);
    const sunLight = new THREE.DirectionalLight(0xffe7b3, 1.5);
    sunLight.position.set(20, 10, 20);
    sunLight.target.position.set(0, 0, 0);
    scene.add(ambientLight, sunLight, sunLight.target);

    const pointer = { x: 0, y: 0 };
    const currentLightPosition = new THREE.Vector3(20, 10, 20);
    const targetLightPosition = new THREE.Vector3(20, 10, 20);

    const handlePointerMove = (event: MouseEvent) => {
      if (!mapContainer.current) return;
      const rect = mapContainer.current.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      pointer.x = x;
      pointer.y = y;
      targetLightPosition.set(x * 4, y * 2.75, 12);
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
      motion = THREE.MathUtils.lerp(motion, motionActiveRef.current ? 1 : 0, 0.045);
      globe.rotation.y += 0.0011 * motion;
      globe.rotation.x += flight * 0.065 * motion;
      globe.position.y = THREE.MathUtils.lerp(globe.position.y, THREE.MathUtils.lerp(0, -7, approach), 0.045);
      const approachDistance = THREE.MathUtils.lerp(15, 6.8, approach);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, THREE.MathUtils.lerp(approachDistance, 2.8, flight), 0.045);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, THREE.MathUtils.lerp(0, 0.8, approach), 0.045);
      camera.lookAt(0, THREE.MathUtils.lerp(0, -1.8, approach), 0);
      stars.rotation.y -= 0.00012;
      stars.rotation.x += 0.000025;
      currentLightPosition.lerp(targetLightPosition, 0.08);
      sunLight.position.copy(currentLightPosition);
      sunLight.target.position.set(0, 0, 0);
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handlePointerMove);
    resize();
    animate();

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handlePointerMove);
      cancelAnimationFrame(frameId);
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={mapContainer} className="relative h-full w-full" />;
}
