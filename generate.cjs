const fs = require('fs');

const html = `\x3C!DOCTYPE html\x3E
\x3Chtml lang="en"\x3E
\x3Chead\x3E
  \x3Cmeta charset="UTF-8" /\x3E
  \x3Cmeta name="viewport" content="width=device-width, initial-scale=1.0" /\x3E
  \x3Ctitle\x3EJIV.ONE\x3C/title\x3E
  \x3Cstyle\x3E
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body { width: 100%; height: 100%; overflow: hidden; background-color: #000; }
    canvas { position: absolute; top: 0; left: 0; z-index: 1; }
    .title { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); color: white; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; font-size: 6rem; font-weight: 700; letter-spacing: 12px; z-index: 10; margin: 0; text-shadow: 0 0 30px rgba(255, 255, 255, 0.4); pointer-events: none; text-align: center; width: 100%; }
    @media (max-width: 768px) { .title { font-size: 3rem; letter-spacing: 6px; } }
  \x3C/style\x3E
\x3C/head\x3E
\x3Cbody\x3E
  \x3Ch1 class="title"\x3EJIV.ONE\x3C/h1\x3E
  \x3Ccanvas id="bg"\x3E\x3C/canvas\x3E
  \x3Cscript type="module" src="./main.js"\x3E\x3C/script\x3E
\x3C/body\x3E
\x3C/html\x3E`;

const js = `import * as THREE from 'three';
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ canvas: document.querySelector('#bg'), antialias: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(window.innerWidth, window.innerHeight);
camera.position.set(0, 0, 15);

const starGeometry = new THREE.BufferGeometry();
const starMaterial = new THREE.PointsMaterial({ color: 0xffffff, size: 0.05 });
const starVertices = [];
for(let i = 0; i \x3C 5000; i++) {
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

function animate() {
    requestAnimationFrame(animate);
    globe.rotation.y += 0.0015;
    stars.rotation.y -= 0.0002;
    renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () =\x3E {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});`;

fs.writeFileSync('index.html', html);
fs.writeFileSync('main.js', js);
