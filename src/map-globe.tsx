import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import 'maplibre-gl/dist/maplibre-gl.css';

export default function MapGlobe() {
  const mapContainer = useRef<HTMLDivElement | null>(null);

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
    const starMaterial = new THREE.PointsMaterial({ color: 0xffffff, size: 0.05 });
    const starVertices = [] as number[];
    for (let i = 0; i < 5000; i += 1) {
      starVertices.push((Math.random() - 0.5) * 100, (Math.random() - 0.5) * 100, -Math.random() * 100);
    }
    starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starVertices, 3));
    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);

    const geometry = new THREE.SphereGeometry(5, 64, 64);
    const textureLoader = new THREE.TextureLoader();
    const earthTexture = textureLoader.load('https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg');
    const material = new THREE.MeshStandardMaterial({ map: earthTexture, roughness: 0.6 });
    const globe = new THREE.Mesh(geometry, material);
    scene.add(globe);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
    const pointLight = new THREE.PointLight(0xffffff, 2.5);
    pointLight.position.set(20, 10, 20);
    scene.add(ambientLight, pointLight);

    const resize = () => {
      if (!mapContainer.current) return;
      const width = mapContainer.current.clientWidth;
      const height = mapContainer.current.clientHeight;
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    const animate = () => {
      globe.rotation.y += 0.0015;
      stars.rotation.y -= 0.0002;
      renderer.render(scene, camera);
      requestAnimationFrame(animate);
    };

    window.addEventListener('resize', resize);
    resize();
    animate();

    return () => {
      window.removeEventListener('resize', resize);
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={mapContainer} className="relative h-full w-full" />;
}
