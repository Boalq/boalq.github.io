// Home hero: low-poly "night-blue" scene — a retro computer on a cliff over a rolling sea.
// Everything is procedural flat-shaded geometry (no model file needed).
// To use a real model instead: drop a .glb into static/models/ and load it with GLTFLoader.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170/build/three.module.js';

const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));

const scene = new THREE.Scene();
const SKY = 0x1b2a4a; // deep navy from the moodboard
scene.background = new THREE.Color(SKY);
scene.fog = new THREE.Fog(SKY, 14, 42);

const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
camera.position.set(7, 4, 9);
const lookAt = new THREE.Vector3(0, 1.2, 0);

const flat = (color, extra = {}) =>
  new THREE.MeshStandardMaterial({ color, flatShading: true, ...extra });
const box = (w, h, d, color, extra) =>
  new THREE.Mesh(new THREE.BoxGeometry(w, h, d), flat(color, extra));

// ---- cliff + grass top ----
function jitter(geometry, amount, seed = 1) {
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (Math.abs(y) < geometry.parameters.height / 2 - 0.01) {
      pos.setX(i, pos.getX(i) + (Math.sin(i * seed * 12.9898) * amount));
      pos.setZ(i, pos.getZ(i) + (Math.cos(i * seed * 78.233) * amount));
    }
  }
  geometry.computeVertexNormals();
  return geometry;
}

const CLIFF_H = 6;
const cliff = new THREE.Mesh(
  jitter(new THREE.CylinderGeometry(3.2, 1.4, CLIFF_H, 7, 3), 0.28),
  flat(0x4a4741)
);
cliff.position.y = CLIFF_H / 2 - CLIFF_H; // top at y=0
scene.add(cliff);

const grass = new THREE.Mesh(
  jitter(new THREE.CylinderGeometry(3.3, 3.1, 0.3, 7, 1), 0.12, 2),
  flat(0x5d7a4a)
);
grass.position.y = 0.12;
scene.add(grass);

// ---- desk + retro computer (the beige 80s/90s setup) ----
const desk = new THREE.Group();
const top = box(2.6, 0.12, 1.2, 0x6b5236);
top.position.y = 0.75;
desk.add(top);
for (const [x, z] of [[-1.2, -0.5], [1.2, -0.5], [-1.2, 0.5], [1.2, 0.5]]) {
  const leg = box(0.1, 0.75, 0.1, 0x4a3a26);
  leg.position.set(x, 0.375, z);
  desk.add(leg);
}
const BEIGE = 0xd8d0bc;
const TOP = 0.81; // table surface
const place = (mesh, x, y, z) => (mesh.position.set(x, y, z), desk.add(mesh), mesh);
// monitor: base plate, neck, body on a stand, screen on the front face
place(box(0.46, 0.03, 0.34, BEIGE), -0.35, TOP + 0.015, -0.35);
place(box(0.16, 0.14, 0.12, BEIGE), -0.35, TOP + 0.1, -0.37);
place(box(0.8, 0.66, 0.66, BEIGE), -0.35, TOP + 0.5, -0.35);
const screenMat = new THREE.MeshBasicMaterial({ color: 0x4d7fff });
place(new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.44), screenMat), -0.35, TOP + 0.5, -0.015);
// keyboard in front of the monitor
place(box(0.9, 0.05, 0.3, BEIGE), -0.35, TOP + 0.025, 0.2);
// tower standing on the desk: drive bays and a power LED on the front
place(box(0.42, 0.86, 0.6, BEIGE), 0.9, TOP + 0.43, -0.2);
place(box(0.3, 0.05, 0.02, 0x3a3733), 0.9, TOP + 0.6, 0.11);
place(box(0.3, 0.05, 0.02, 0x3a3733), 0.9, TOP + 0.5, 0.11);
place(new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.02), screenMat), 0.72, TOP + 0.2, 0.11);
scene.add(desk);

// ---- chair + figure ----
// Local layout: the figure faces -z (arms reach toward the desk), chair back is at +z.
// Do NOT rotate this group by PI — that turns him away from the desk.
const figure = new THREE.Group();
const seat = box(0.6, 0.08, 0.6, 0x333333);
seat.position.y = 0.55;
figure.add(seat);
const back = box(0.6, 0.7, 0.08, 0x333333);
back.position.set(0, 0.95, 0.28);
figure.add(back);
const pole = box(0.08, 0.55, 0.08, 0x222222);
pole.position.y = 0.27;
figure.add(pole);
const torso = box(0.5, 0.55, 0.3, 0xe8e4dc);
torso.position.set(0, 1.0, 0.05);
figure.add(torso);
const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.17, 0), flat(0xd9b08c));
head.position.set(0, 1.42, 0.02);
figure.add(head);
for (const s of [-1, 1]) {
  const arm = box(0.11, 0.11, 0.5, 0xe8e4dc);
  arm.position.set(s * 0.3, 0.95, -0.15);
  figure.add(arm);
}
figure.position.set(-0.3, 0.27, 1.15);
figure.rotation.y = 0; // facing the desk; camera sees his back
scene.add(figure);

// ---- ocean: low-poly plane with animated vertices ----
const oceanGeo = new THREE.PlaneGeometry(80, 60, 48, 32);
oceanGeo.rotateX(-Math.PI / 2);
const ocean = new THREE.Mesh(oceanGeo, flat(0x2f5f8a, { side: THREE.DoubleSide }));
ocean.position.y = -3.5;
scene.add(ocean);
const oceanPos = oceanGeo.attributes.position;
const oceanBase = oceanPos.array.slice();

// ---- lights: moon + the CRT glow ----
scene.add(new THREE.AmbientLight(0x334466, 1.2));
const moon = new THREE.DirectionalLight(0x8fb0ff, 1.6);
moon.position.set(-6, 10, 4);
scene.add(moon);
const glow = new THREE.PointLight(0x4d7fff, 10, 7, 2);
glow.position.set(-0.35, 1.2, 0.4);
scene.add(glow);

// ---- interaction ----
let mx = 0, my = 0;
addEventListener('pointermove', e => {
  mx = e.clientX / innerWidth - 0.5;
  my = e.clientY / innerHeight - 0.5;
});

function resize() {
  const { clientWidth: w, clientHeight: h } = canvas.parentElement;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  // on desktop the text sits on the left: shift the view so the island lands on the right
  camera.setViewOffset(w, h, w > 900 ? -w * 0.25 : 0, 0, w, h);
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const t = clock.getElapsedTime();

  // waves
  for (let i = 0; i < oceanPos.count; i++) {
    const x = oceanBase[i * 3], z = oceanBase[i * 3 + 2];
    oceanPos.setY(i, Math.sin(x * 0.25 + t * 0.9) * 0.45 + Math.cos(z * 0.2 + t * 0.6) * 0.35);
  }
  oceanPos.needsUpdate = true;
  oceanGeo.computeVertexNormals();

  // CRT flicker + glow breathing
  const flicker = 0.85 + Math.sin(t * 17) * 0.05 + Math.sin(t * 2.3) * 0.1;
  screenMat.color.setHex(0x4d7fff).multiplyScalar(flicker);
  glow.intensity = 8 + Math.sin(t * 2.3) * 2;

  // slow camera drift + parallax
  camera.position.x = 7 + Math.sin(t * 0.12) * 0.8 + mx * 1.5;
  camera.position.y = 4 + Math.cos(t * 0.1) * 0.4 - my * 1.0;
  camera.lookAt(lookAt);

  renderer.render(scene, camera);
});
