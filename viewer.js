import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

// One look for every model. Colours are shown as picked in CAD: no tone mapping,
// no saturation or exposure changes, and soft white lighting.
const LOOK = {
  skyLight: 0.55,     // even light from above (1.0 = full CAD colour)
  headLight: 0.55,    // light that follows the camera, so faces stay distinct
  roughness: 0.6,     // matte, to avoid glare washing out dark parts
  edgeOpacity: 1,
  edgeAngle: 25,
};

// Per-model changes: list only the values that differ from LOOK
const OVERRIDES = {
  'nasirmk1.glb': {
    followFasteners: true,   // screws and washers travel with the nearest part
    explode: {
      'Tank': [0, -0.3, 0], 'CuSO4': [0, -0.18, 0], 'Printhead': [0, 0, 0], 'Part': [0, 0, 0],
      '22.5mm Motor Mount': [0, 0.0, 0], 'Stepper': [0, -0.2, 0], 'coupling': [0, 0.0, 0],
      'Lead Screw': [0, 0.2, 0], 'T8 Nut': [0, -0.07, 0],
      'Extrusion': [0, 0, -0.3], 'Linear Rail': [0, 0, -0.22], 'Carriage mount': [0, 0, 0.0],
      'Loadcell': [0, -0.03, 0.0], 'Build Platform': [0, -0.06, 0.0]
    }
  },
  'hazbot.glb': {
    // Explode moves as [sideways, up, forward], in multiples of model size; sideways mirrors left and right
    explode: {
      'SHELL': [0, 0.58, 0], 'Environmental': [0, 0.36, 0], 'Breadboard Bracket': [0, 0.26, 0],
      'LED 5mm-1': [0, 0.31, 0], 'LED 5mm-4': [0, 0.31, 0], 'LED 5mm-5': [0, 0.31, 0],
      'Motor Driver': [0, 0.2, 0], 'arduino': [0, 0.14, 0], 'Half-Size': [0, 0.08, 0], 'BASE PRINT': [0, 0, 0],
      'HC-SR04': [0, 0.1, 0.25], 'Sensor Glasses': [0, 0.1, 0.4],
      'MotorWheelAssem': [0.35, 0, 0], 'Motor Mount': [0.18, 0, 0], 'LED 5mm-6': [0.15, 0, 0.15], 'LED 5mm-7': [0.15, 0, 0.15],
      'OMNIWHEEL': [0, 0, -0.3], 'NewBatteryBracket': [0, -0.4, 0], 'NewBattery-1': [0, -0.22, 0]
    } },
  'omniwheel.glb': {
    mirrorAxis: 'y',        // y is the main axle; positive values spread away from the middle
    flatten: ['SUBASS'],    // move the parts inside this subassembly individually
    explode: {
      'OmniTire q1': [0, 0.28, 0], 'OmniTire q2': [0, 0.06, 0], 'OmniTire q3': [0, 0.06, 0], 'OmniTire q4': [0, 0.28, 0],
      'Omniwheel Wheel': { radial: 0.25 }, 'Part2': { radial: 0.25 },   // miniwheels and their axles
      '92125A': [0, -0.6, 0], '91828A': [0, 0.45, 0], 'Warsher': [0, 0.38, 0], 'Dowel': [0, 0.65, 0]
    }
  },
};

export function mount(el) {
  const SETTINGS = { ...LOOK, ...OVERRIDES[el.dataset.src.split('/').pop()] };
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffffff, 0x999999, SETTINGS.skyLight * Math.PI));

  const camera = new THREE.PerspectiveCamera(35, 1.6, 0.01, 1000);
  const headLight = new THREE.DirectionalLight(0xffffff, SETTINGS.headLight * Math.PI);
  headLight.position.set(0.35, 0.5, 1);
  camera.add(headLight, headLight.target);   // direction stays fixed relative to the view
  scene.add(camera);
  const controls = new OrbitControls(camera, renderer.domElement);
  // The wheel scrolls the page until the visitor clicks inside the model
  controls.enableZoom = false;
  renderer.domElement.addEventListener('pointerdown', () => { controls.enableZoom = true; });
  renderer.domElement.addEventListener('pointerleave', () => { controls.enableZoom = false; });
  const label = document.createElement('label');
  label.innerHTML = 'Explode <input type="range" min="0" max="1" step="0.01" value="0">';
  el.append(renderer.domElement, label);
  new ResizeObserver(() => {
    const w = renderer.domElement.clientWidth, h = renderer.domElement.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }).observe(el);

  const draco = new DRACOLoader().setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/libs/draco/gltf/');
  new GLTFLoader().setDRACOLoader(draco).load(el.dataset.src, gltf => {
    const model = gltf.scene;
    const updatedMaterials = new Set();
    const edgeMaterial = new THREE.LineBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: SETTINGS.edgeOpacity
    });

    model.traverse(child => {
      if (!child.isMesh) return;
      const edges = new THREE.EdgesGeometry(child.geometry, SETTINGS.edgeAngle);
      child.add(new THREE.LineSegments(edges, edgeMaterial));
      for (const mat of [].concat(child.material)) {
        if (updatedMaterials.has(mat)) continue;
        updatedMaterials.add(mat);
        // SolidWorks keeps the colour of tinted clear plastic (LEDs) separately
        const tint = mat.transmission > 0 && mat.attenuationColor;
        const tinted = tint && Math.min(tint.r, tint.g, tint.b) < 0.9;
        if (tinted) mat.color.copy(tint);
        // These Onshape and SolidWorks exports store screen (sRGB) values where glTF expects linear ones
        mat.color.convertSRGBToLinear();
        mat.roughness = SETTINGS.roughness;
        mat.metalness = 0;
        if (mat.transmission > 0) {   // clear plastics: plain transparency is more predictable
          mat.opacity = tinted ? 0.9 : 1 - 0.6 * mat.transmission;
          mat.transparent = true;
          mat.transmission = 0;
        }
      }
    });

    scene.add(model);
    scene.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3()).length();

    camera.position.set(1, 0.7, 1).normalize().multiplyScalar(size * 1.8).add(center);
    camera.near = size / 100;
    camera.far = size * 100;
    camera.updateProjectionMatrix();
    controls.target.copy(center);
    controls.update();

    // Only children that contain geometry count (SolidWorks also exports a camera)
    const solid = node => node.children.filter(child => {
      let found = false;
      child.traverse(o => { if (o.isMesh) found = true; });
      return found;
    });
    let root = model;
    while (solid(root).length === 1 && solid(solid(root)[0]).length) root = solid(root)[0];
    const clean = text => text.toLowerCase().replace(/[^a-z0-9]/g, '');
    const flat = solid(root).flatMap(node =>
      (SETTINGS.flatten || []).some(name => clean(node.name).includes(clean(name))) ? solid(node) : [node]);
    const parts = flat.map(node => {
      const middle = new THREE.Box3().setFromObject(node).getCenter(new THREE.Vector3());
      const dir = middle.clone().sub(center);
      const custom = Object.entries(SETTINGS.explode || {}).find(([name]) => clean(node.name).includes(clean(name)));
      if (custom && custom[1].radial !== undefined) {
        dir[SETTINGS.mirrorAxis || 'x'] = 0;   // straight out from the axle
        dir.normalize().multiplyScalar(custom[1].radial * size / 1.5);
      } else if (custom) {
        const [x, y, z] = custom[1];
        dir.set(x, y, z).multiplyScalar(size / 1.5);
        const side = SETTINGS.mirrorAxis || 'x';
        if (middle[side] < center[side]) dir[side] *= -1;
      }
      const fastener = /hexsocket|washer/.test(clean(node.name));
      return { node, middle, fastener, home: node.getWorldPosition(new THREE.Vector3()), dir };
    });
    if (SETTINGS.followFasteners) {
      const solids = parts.filter(p => !p.fastener).map(p => ({ ...p, box: new THREE.Box3().setFromObject(p.node) }));
      const volume = box => { const d = box.getSize(new THREE.Vector3()); return d.x * d.y * d.z; };
      for (const p of parts.filter(p => p.fastener)) {
        // The axis is the one whose two cross-section sizes match best
        const d = new THREE.Box3().setFromObject(p.node).getSize(new THREE.Vector3());
        const gap = { x: Math.abs(d.y - d.z), y: Math.abs(d.x - d.z), z: Math.abs(d.x - d.y) };
        const axis = ['x', 'y', 'z'].reduce((a, b) => gap[b] < gap[a] ? b : a);
        // The head is the wider end
        const wide = [0, 0], v = new THREE.Vector3();
        p.node.traverse(o => {
          if (!o.isMesh) return;
          const pos = o.geometry.attributes.position;
          for (let i = 0; i < pos.count; i++) {
            v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld).sub(p.middle);
            const end = v[axis] > 0 ? 1 : 0;
            v[axis] = 0;
            wide[end] = Math.max(wide[end], v.length());
          }
        });
        const score = q => q.box.distanceToPoint(p.middle);
        const near = solids.reduce((a, b) =>
          score(b) < score(a) || (score(b) === score(a) && volume(b.box) < volume(a.box)) ? b : a);
        let head = Math.sign(wide[1] - wide[0]);
        if (Math.abs(wide[1] - wide[0]) < 0.05 * Math.max(...wide)) head = Math.sign(p.middle[axis] - near.middle[axis]) || 1;
        p.dir.set(0, 0, 0)[axis] = near.dir[axis] + head * size * 0.09;
      }
    }
    // A model with its own animation plays that; otherwise parts move out from the centre
    const clips = gltf.animations, mixer = new THREE.AnimationMixer(model);
    clips.forEach(c => mixer.clipAction(c).play());
    const duration = Math.max(0, ...clips.map(c => c.duration));
    label.querySelector('input').oninput = e => {
      const v = Number(e.target.value);
      if (duration) return mixer.setTime(v * duration * 0.999);
      for (const p of parts)
        p.node.position.copy(p.node.parent.worldToLocal(p.home.clone().addScaledVector(p.dir, v * 1.5)));
    };
  }, undefined, () => el.textContent = 'Could not load ' + el.dataset.src);

  renderer.setAnimationLoop(() => {
    if (!el.isConnected) {
      renderer.setAnimationLoop(null);
      renderer.dispose();
      renderer.forceContextLoss();
      return;
    }
    renderer.render(scene, camera);
  });
}
