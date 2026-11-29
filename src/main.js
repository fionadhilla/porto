import * as THREE from 'three';
import { translate } from './language.js';

const stations = [
  { name: 'experience', label: 'studio', sections: ['pengalaman'], x: 20, z: -14, color: '#e879aa' },
  { name: 'about', label: 'observatory', sections: ['tentang', 'skill', 'organisasi'], x: -24, z: -25, color: '#9f83db' },
  { name: 'contact', label: 'tower', sections: ['kontak'], x: 29, z: 20, color: '#72b8a3' },
];

const exploration = document.querySelector('#exploration');
const world = document.querySelector('#world');
const reset = document.querySelector('#reset');
const interact = document.querySelector('#interact');
const dialog = document.querySelector('#station');
const map = document.querySelector('#map');
const mapContext = map.getContext('2d');
const visited = new Set();
const keys = new Set();
const vehicle = { x: 1, z: 6, heading: -0.8, speed: 0 };
const bounds = { x: 49, z: 38 };
const spawn = { ...vehicle };
const aliases = { arrowup: 'w', arrowdown: 's', arrowleft: 'a', arrowright: 'd' };
let nearby;

function updateProgress() {
  document.querySelector('#progress').textContent = translate('progress', { visited: visited.size, total: stations.length });
}

function openStation(station) {
  visited.add(station);
  updateProgress();
  document.querySelector('#station-label').textContent = translate(station.label);
  document.querySelector('#station-title').textContent = translate(station.name);
  const copy = document.querySelector('#station-copy');
  copy.replaceChildren();
  for (const [index, section] of station.sections.entries()) {
    const content = document.getElementById(section);
    if (index > 0) {
      const heading = document.createElement('h3');
      heading.textContent = content.querySelector('h2').textContent;
      copy.append(heading);
    }
    const details = content.querySelector('.section-content').cloneNode(true);
    if (section === 'tentang') {
      const portrait = content.querySelector('.photo-card').cloneNode();
      portrait.className = 'station-portrait';
      portrait.removeAttribute('data-depth');
      portrait.removeAttribute('aria-hidden');
      details.prepend(portrait);
    }
    copy.append(details);
  }
  keys.clear();
  dialog.showModal();
  exploration.dispatchEvent(new CustomEvent('stationopen', { detail: station.name }));
  drawMap();
}

dialog.querySelector('.close').addEventListener('click', () => dialog.close());

function isStationBackdrop(event) {
  if (event.target !== dialog) return false;
  const { left, right, top, bottom } = dialog.getBoundingClientRect();
  return event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom;
}

let pressedOnBackdrop = false;
dialog.addEventListener('pointerdown', event => {
  pressedOnBackdrop = isStationBackdrop(event);
});
dialog.addEventListener('click', event => {
  if (pressedOnBackdrop && isStationBackdrop(event)) dialog.close();
  pressedOnBackdrop = false;
});

function drawMap() {
  const ctx = mapContext;
  const x = value => map.width / 2 + value * 3.3;
  const y = value => map.height / 2 + value * 2.8;
  ctx.clearRect(0, 0, map.width, map.height);
  ctx.strokeStyle = '#e0c9e0';
  ctx.lineWidth = 2;
  for (let line = 20; line < map.width; line += 32) {
    ctx.beginPath();
    ctx.moveTo(line, 0);
    ctx.lineTo(line, map.height);
    ctx.stroke();
  }
  for (let line = 16; line < map.height; line += 26) {
    ctx.beginPath();
    ctx.moveTo(0, line);
    ctx.lineTo(map.width, line);
    ctx.stroke();
  }
  stations.forEach(station => {
    ctx.beginPath();
    ctx.arc(x(station.x), y(station.z), 8, 0, Math.PI * 2);
    ctx.fillStyle = ctx.strokeStyle = station.color;
    ctx.lineWidth = 3;
    if (visited.has(station)) ctx.fill();
    else ctx.stroke();
  });
  ctx.save();
  ctx.translate(x(vehicle.x), y(vehicle.z));
  ctx.rotate(vehicle.heading);
  ctx.fillStyle = '#9e326c';
  ctx.beginPath();
  ctx.moveTo(0, -13);
  ctx.lineTo(9, 9);
  ctx.lineTo(0, 5);
  ctx.lineTo(-9, 9);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function mountWorld(preview) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#efc9e4');
  scene.fog = new THREE.FogExp2('#efc9e4', 0.009);
  const camera = new THREE.PerspectiveCamera(43, 1, 0.2, 290);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  world.append(renderer.domElement);

  scene.add(new THREE.HemisphereLight('#fff3f9', '#8c6b9e', 2.1));
  const sun = new THREE.DirectionalLight('#fff2e1', 2.1);
  sun.position.set(-40, 46, -30);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -58, right: 58, top: 58, bottom: -58, far: 155 });
  sun.shadow.normalBias = 0.12;
  scene.add(sun);

  const materials = new Map();
  function material(color) {
    if (!materials.has(color)) materials.set(color, new THREE.MeshStandardMaterial({ color, flatShading: true }));
    return materials.get(color);
  }

  function mesh(parent, geometry, color, x, y, z) {
    const object = new THREE.Mesh(geometry, material(color));
    object.position.set(x, y, z);
    object.castShadow = true;
    object.receiveShadow = true;
    parent.add(object);
    return object;
  }

  const box = (parent, color, x, y, z, w, h, d) =>
    mesh(parent, new THREE.BoxGeometry(w, h, d), color, x, y, z);
  const cylinder = (parent, color, x, y, z, top, bottom, height, sides = 8) =>
    mesh(parent, new THREE.CylinderGeometry(top, bottom, height, sides), color, x, y, z);

  const ground = mesh(scene, new THREE.PlaneGeometry(450, 450), '#c4a9de', 0, -0.08, 0);
  ground.rotation.x = -Math.PI / 2;
  ground.castShadow = false;
  const plateau = box(scene, '#e6b6d2', 0, -0.56, 0, 103, 1.1, 81);
  plateau.castShadow = false;

  stations.forEach(station => {
    const route = new THREE.QuadraticBezierCurve(
      new THREE.Vector2(spawn.x, spawn.z),
      new THREE.Vector2(station.x * 0.7, spawn.z + (station.z - spawn.z) * 0.18),
      new THREE.Vector2(station.x, station.z),
    );
    const distance = route.getLength();
    for (let step = 3; step < distance - 7; step += 2.3) {
      const fraction = step / distance;
      const position = route.getPointAt(fraction);
      const tangent = route.getTangentAt(fraction);
      const mark = box(scene, station.color, position.x, 0.012, position.y, 0.21, 0.025, 1.2);
      mark.rotation.y = Math.atan2(tangent.x, tangent.y);
      mark.castShadow = false;
    }
  });

  let seed = 491;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  const rockColors = ['#b88cc6', '#d597bc', '#a992ce', '#edcade'];
  const rock = new THREE.DodecahedronGeometry(1, 0);
  for (let index = 0; index < 120; index++) {
    const angle = random() * Math.PI * 2;
    const radius = 1 + random() * 0.95;
    const x = Math.cos(angle) * 72 * radius;
    const z = Math.sin(angle) * 56 * radius;
    const stone = mesh(scene, rock, rockColors[index % rockColors.length], x, -0.3, z);
    stone.scale.set(2 + random() * 10, 1 + random() * 12, 2 + random() * 9);
    stone.rotation.y = random() * Math.PI;
    stone.castShadow = false;
  }

  for (let index = 0; index < 140; index++) {
    const x = (random() - 0.5) * 100;
    const z = (random() - 0.5) * 78;
    if (Math.hypot(x - spawn.x, z - spawn.z) < 9 ||
        stations.some(station => Math.hypot(x - station.x, z - station.z) < 10)) continue;
    const stone = mesh(scene, rock, rockColors[index % rockColors.length], x, 0, z);
    stone.scale.set(0.3 + random() * 1.4, 0.16 + random() * 0.4, 0.4 + random() * 0.9);
    stone.rotation.y = random() * Math.PI;
  }

  const solarDisc = new THREE.Mesh(new THREE.SphereGeometry(12, 24, 16), new THREE.MeshBasicMaterial({ color: '#fff0cc', fog: false }));
  solarDisc.position.set(-82, 30, -120);
  scene.add(solarDisc);

  const petalGeometry = new THREE.SphereGeometry(0.23, 8, 6);
  const stemGeometry = new THREE.CylinderGeometry(0.045, 0.065, 0.64, 5);
  const flowerColors = ['#f083b6', '#c499e5', '#fff2df'];
  function flower(parent, x, y, z, color) {
    for (let petal = 0; petal < 5; petal++) {
      const angle = petal * Math.PI * 2 / 5;
      const leaf = mesh(parent, petalGeometry, color, x + Math.cos(angle) * 0.22, y, z + Math.sin(angle) * 0.22);
      leaf.scale.set(1.15, 0.53, 1.15);
    }
    const center = mesh(parent, petalGeometry, '#ffcf97', x, y + 0.07, z);
    center.scale.set(0.65, 0.48, 0.65);
  }

  for (let cluster = 0; cluster < 18; cluster++) {
    const angle = cluster * 2.4;
    const radius = 7 + cluster * 2.1;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius * 0.8;
    if (stations.some(station => Math.hypot(x - station.x, z - station.z) < 8)) continue;
    for (let index = 0; index < 3; index++) {
      const flowerX = x + (random() - 0.5) * 2.2;
      const flowerZ = z + (random() - 0.5) * 2.2;
      const stem = mesh(scene, stemGeometry, '#79a58b', flowerX, 0.32, flowerZ);
      stem.castShadow = false;
      flower(scene, flowerX, 0.66, flowerZ, flowerColors[(cluster + index) % flowerColors.length]);
    }
  }

  const stationSigns = [];
  function stationSign(station, group) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.strokeStyle = station.color;
    ctx.lineWidth = 4;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 50px system-ui';
    const texture = new THREE.CanvasTexture(canvas);
    stationSigns.push(() => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#56335a';
      ctx.beginPath();
      ctx.roundRect(8, 12, 496, 104, 28);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = station.color;
      ctx.fillText(translate(station.name).toUpperCase(), 256, 64, 455);
      texture.needsUpdate = true;
    });
    texture.colorSpace = THREE.SRGBColorSpace;
    const sign = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture }));
    sign.position.y = 7;
    sign.scale.set(8.5, 2.125, 1);
    group.add(sign);
  }

  stations.forEach((station, index) => {
    const group = new THREE.Group();
    group.position.set(station.x, 0, station.z);
    scene.add(group);
    cylinder(group, '#a777ab', 0, 0.14, 0, 6.8, 7, 0.3);
    cylinder(group, station.color, 0, 0.31, 0, 6.3, 6.3, 0.09);
    cylinder(group, '#deb5d8', 0, 0.42, 0, 6, 6, 0.15);
    if (index === 0) {
      box(group, '#c76f9b', 0, 1.6, 0, 6, 2.4, 3.7);
      box(group, station.color, 0, 3, 0, 6.5, 0.5, 4.2);
      box(group, '#fff1e1', 0, 1.65, 1.88, 4.8, 1.1, 0.12);
    } else if (index === 1) {
      cylinder(group, '#ae93cf', 0, 1.45, 0, 3, 3, 2, 12);
      const dome = mesh(group, new THREE.SphereGeometry(3.1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), station.color, 0, 2.45, 0);
      dome.rotation.y = Math.PI / 8;
    } else {
      cylinder(group, '#7fa89a', 0, 2.8, 0, 0.45, 1.1, 4.7);
      mesh(group, new THREE.OctahedronGeometry(1.15), station.color, 0, 5.25, 0);
      const ring = mesh(group, new THREE.TorusGeometry(1.85, 0.12, 6, 20), station.color, 0, 4.2, 0);
      ring.rotation.x = Math.PI / 2;
    }
    stationSign(station, group);
  });

  const rover = new THREE.Group();
  scene.add(rover);
  box(rover, '#67425f', 0, 0.57, 0, 2.35, 0.5, 3.8);
  box(rover, '#e86ba8', 0, 0.95, 0, 2.4, 0.55, 3.6);
  box(rover, '#77618c', 0, 1.39, 0.31, 1.8, 0.72, 1.85);
  box(rover, '#ffe6ef', 0, 1.79, 0.35, 1.96, 0.16, 1.99);
  flower(rover, 0, 1.9, 0.35, '#e86ba8');
  for (const side of [-1, 1]) {
    box(rover, '#fff0cc', side * 0.76, 0.97, -1.81, 0.43, 0.19, 0.12);
    for (const z of [-1.2, 1.2]) {
      const tire = cylinder(rover, '#30263b', side * 1.21, 0.48, z, 0.49, 0.49, 0.49, 12);
      tire.rotation.z = Math.PI / 2;
      const hub = cylinder(rover, '#ffc5df', side * 1.47, 0.48, z, 0.23, 0.23, 0.05, 10);
      hub.rotation.z = Math.PI / 2;
    }
  }

  function resize(viewCamera, container) {
    viewCamera.aspect = container.clientWidth / container.clientHeight;
    viewCamera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight, false);
  }

  const previewCamera = new THREE.PerspectiveCamera(43, 1, 0.2, 290);
  const previewContext = preview.getContext('2d');
  function drawPreview() {
    if (exploration.open || !preview.clientWidth || !preview.clientHeight || !previewContext) return;
    resize(previewCamera, preview);
    const compact = matchMedia('(max-width:650px)').matches;
    previewCamera.position.set(compact ? 19 : 28, compact ? 29 : 31, compact ? 37 : 42);
    previewCamera.lookAt(compact ? 0 : -13, 1, -6);
    rover.position.set(spawn.x, 0, spawn.z);
    rover.rotation.y = -spawn.heading;
    stationSigns.forEach(update => update());
    renderer.render(scene, previewCamera);
    preview.width = renderer.domElement.width;
    preview.height = renderer.domElement.height;
    previewContext.drawImage(renderer.domElement, 0, 0);
  }

  new ResizeObserver(() => {
    if (world.clientHeight) resize(camera, world);
  }).observe(world);
  new ResizeObserver(drawPreview).observe(preview);

  function restart() {
    Object.assign(vehicle, spawn);
    keys.clear();
  }

  reset.addEventListener('click', restart);
  interact.addEventListener('click', () => {
    if (nearby) openStation(nearby);
  });
  window.addEventListener('keydown', event => {
    if (!exploration.open || !document.querySelector('#portal').hidden || dialog.open || event.ctrlKey || event.altKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    const direction = aliases[key] ?? key;
    if (['w', 'a', 's', 'd'].includes(direction)) {
      event.preventDefault();
      keys.add(direction);
    }
    if (key === 'r') restart();
    if (key === 'e' && !event.repeat && nearby) openStation(nearby);
  });
  window.addEventListener('keyup', event => {
    const key = event.key.toLowerCase();
    keys.delete(aliases[key] ?? key);
  });
  window.addEventListener('blur', () => keys.clear());
  document.addEventListener('visibilitychange', () => keys.clear());
  document.querySelectorAll('[data-key]').forEach(button => {
    button.addEventListener('pointerdown', event => {
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      keys.add(button.dataset.key);
    });
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      button.addEventListener(event, () => keys.delete(button.dataset.key));
    }
  });

  const target = new THREE.Vector3();
  const view = new THREE.Vector3();
  const aim = new THREE.Vector3();
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let last;
  function animate(now) {
    const dt = Math.min((now - (last ?? now)) / 1000, 0.04);
    last = now;
    if (!dialog.open) {
      const throttle = Number(keys.has('w')) - Number(keys.has('s'));
      const steer = Number(keys.has('d')) - Number(keys.has('a'));
      vehicle.speed = THREE.MathUtils.damp(vehicle.speed, throttle * (throttle < 0 ? 8 : 15), 4, dt);
      const direction = vehicle.speed < -0.25 ? -1 : 1;
      vehicle.heading += steer * direction * dt * 1.95;
      vehicle.x = THREE.MathUtils.clamp(vehicle.x + Math.sin(vehicle.heading) * vehicle.speed * dt, -bounds.x, bounds.x);
      vehicle.z = THREE.MathUtils.clamp(vehicle.z - Math.cos(vehicle.heading) * vehicle.speed * dt, -bounds.z, bounds.z);
    }
    rover.position.set(vehicle.x, 0, vehicle.z);
    rover.rotation.y = -vehicle.heading;

    const compact = camera.aspect < 0.9;
    target.set(vehicle.x, 0.25, vehicle.z - 3);
    view.set(vehicle.x + 16, compact ? 38 : 29, vehicle.z + 32);
    const blend = dt === 0 || reducedMotion.matches ? 1 : 1 - Math.exp(-4 * dt);
    camera.position.lerp(view, blend);
    aim.lerp(target, blend);
    camera.lookAt(aim);

    const station = stations.find(item => Math.hypot(vehicle.x - item.x, vehicle.z - item.z) < 9);
    if (station !== nearby) {
      nearby = station;
      interact.hidden = !nearby;
      if (nearby) interact.textContent = translate('prompt', { station: translate(nearby.name) });
    }
    drawMap();
    renderer.render(scene, camera);
  }

  return {
    preview: drawPreview,
    resume() {
      resize(camera, world);
      stationSigns.forEach(update => update());
      updateProgress();
      if (nearby) interact.textContent = translate('prompt', { station: translate(nearby.name) });
      last = undefined;
      renderer.setAnimationLoop(animate);
    },
    pause() {
      renderer.setAnimationLoop(null);
      vehicle.speed = 0;
      keys.clear();
      drawPreview();
    },
  };
}
