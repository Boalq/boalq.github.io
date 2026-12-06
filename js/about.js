// About hero: a low-poly chess king. A hand-set profile is spun around the Y axis
// with LatheGeometry; a low segment count and flat shading make the facets.
// Colors match the home scene: navy rim light and blue accent.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170/build/three.module.js';

const canvas = document.getElementById('king');
const wrap = canvas.parentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
camera.position.set(0, 0.5, 5.4);
camera.lookAt(0, 0.0, 0);

const flat = (color, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.7, metalness: 0.1, ...extra });

// [radius, height] pairs, bottom to top: base, foot, waist, body, collar, neck, head
const PROFILE = [
  [0.00, 0.00], [0.36, 0.00], [0.36, 0.08], [0.28, 0.14], [0.20, 0.22], [0.15, 0.36],
  [0.20, 0.50], [0.14, 0.62], [0.17, 0.70], [0.22, 0.76], [0.18, 0.82], [0.12, 0.88],
  [0.12, 0.96], [0.16, 1.04], [0.14, 1.12], [0.08, 1.20], [0.00, 1.24],
].map(([r, h]) => new THREE.Vector2(r, h));

const king = new THREE.Group();
king.add(new THREE.Mesh(new THREE.LatheGeometry(PROFILE, 7), flat(0x2a2e38, { roughness: 0.5, metalness: 0.3 })));

const gem = new THREE.Mesh(
  new THREE.OctahedronGeometry(0.14, 0),
  flat(0x4d7fff, { emissive: 0x4d7fff, emissiveIntensity: 0.6 })
);
gem.position.set(0, 1.38, 0);
king.add(gem);
king.position.y = -0.75;
scene.add(king);

scene.add(new THREE.AmbientLight(0x334466, 1.2));
const key = new THREE.DirectionalLight(0xf2e9dc, 2.2);
key.position.set(-3, 5, 4);
scene.add(key);
const rim = new THREE.PointLight(0x4d7fff, 8, 8, 2);
rim.position.set(2, 1.5, -2);
scene.add(rim);

let mx = 0, my = 0;
if (!reduced) addEventListener('pointermove', e => {
  mx = e.clientX / innerWidth - 0.5;
  my = e.clientY / innerHeight - 0.5;
});

function resize() {
  const w = wrap.clientWidth, h = wrap.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const t = clock.getElapsedTime();
  king.rotation.y = reduced ? 0.5 : t * 0.4 + mx * 0.8;
  king.rotation.x = reduced ? 0 : my * 0.25;
  rim.intensity = 8 + Math.sin(t * 1.5) * 1.5;
  renderer.render(scene, camera);
});
