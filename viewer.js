import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// ==========================================
// TWEAK THESE VALUES TO DIAL IN YOUR LOOK
// ==========================================
const DEFAULTS = {
  // Tone mapping options: THREE.AgXToneMapping, THREE.NeutralToneMapping, THREE.ACESFilmicToneMapping
  toneMapping: THREE.AgXToneMapping,
  exposure: 0.3,            // Overall brightness

  // Lighting
  ambientFill: 0.3,         // Soft all-around bounce light
  keyLightIntensity: 4,     // Main top-front light for 3D depth/shading
  backLightIntensity: 3,    // Subtle rim/back light so shadows aren't pitch black

  // Contrast: Cast Shadows & CAD Edge Lines
  shadowDarkness: 0.45,     // Cast shadow strength between parts (0.0 = off, 0.45 = crisp, 0.7 = dramatic)
  edgeOpacity: 1,        // Darkness of part edges (0.0 = off, 0.2 = subtle, 0.4 = bold CAD look)
  edgeAngleThreshold: 25,   // Degrees before drawing an edge line (higher = fewer lines on smooth curves)

  // Material Surface Finish
  roughness: 0.9,           // 0.2 = glossy plastic, 0.55 = satin/3D-print, 0.9 = chalky
  metalness: 0,             // Keep low (0.0 - 0.2) for plastics/painted parts

  // Color Adjustments
  saturationBoost: 3,       // 1.0 = original Onshape saturation
  brightnessScale: 1,       // 1.0 = original brightness
};
// ==========================================

// Per-model changes: list only the values that differ from DEFAULTS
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
    toneMapping: THREE.NeutralToneMapping,   // AgX washes out bright yellow
    recolor: { 'dark grey satin': 0x080808 },   // tyres: material name -> colour
    // Explode moves as [sideways, up, forward], in multiples of model size; sideways mirrors left and right
    explode: {
      'SHELL': [0, 0.58, 0], 'Environmental': [0, 0.36, 0], 'Breadboard Bracket': [0, 0.26, 0],
      'LED 5mm-1': [0, 0.31, 0], 'LED 5mm-4': [0, 0.31, 0], 'LED 5mm-5': [0, 0.31, 0],
      'Motor Driver': [0, 0.2, 0], 'arduino': [0, 0.14, 0], 'Half-Size': [0, 0.08, 0], 'BASE PRINT': [0, 0, 0],
      'HC-SR04': [0, 0.1, 0.25], 'Sensor Glasses': [0, 0.1, 0.4],
      'MotorWheelAssem': [0.35, 0, 0], 'Motor Mount': [0.18, 0, 0], 'LED 5mm-6': [0.15, 0, 0.15], 'LED 5mm-7': [0.15, 0, 0.15],
      'OMNIWHEEL': [0, 0, -0.3], 'NewBatteryBracket': [0, -0.4, 0], 'NewBattery-1': [0, -0.22, 0]
    }, exposure: 0.35, saturationBoost: 0.82, roughness: 0.4, edgeOpacity: 1 },
  'omniwheel.glb': {
    exposure: 0.3, saturationBoost: 1.2, roughness: 0.4, edgeOpacity: 1,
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
  const SETTINGS = { ...DEFAULTS, ...OVERRIDES[el.dataset.src.split('/').pop()] };
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = SETTINGS.toneMapping;
  renderer.toneMappingExposure = SETTINGS.exposure;
  renderer.shadowMap.enabled = SETTINGS.shadowDarkness > 0;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = SETTINGS.ambientFill;

  const keyLight = new THREE.DirectionalLight(0xffffff, SETTINGS.keyLightIntensity);
  keyLight.position.set(5, 10, 7);
  keyLight.castShadow = SETTINGS.shadowDarkness > 0;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.02;
  keyLight.shadow.intensity = SETTINGS.shadowDarkness;
  scene.add(keyLight);

  const backLight = new THREE.DirectionalLight(0xffffff, SETTINGS.backLightIntensity);
  backLight.position.set(-5, -2, -5);
  scene.add(backLight);

  const camera = new THREE.PerspectiveCamera(35, 1.6, 0.01, 1000);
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
      if (child.isMesh && child.material) {
        child.castShadow = true;
        child.receiveShadow = true;

        // Add subtle CAD edge outlines
        if (SETTINGS.edgeOpacity > 0 && child.geometry) {
          const edges = new THREE.EdgesGeometry(child.geometry, SETTINGS.edgeAngleThreshold);
          const line = new THREE.LineSegments(edges, edgeMaterial);
          child.add(line);
        }

        const materials = Array.isArray(child.material) ? child.material : [child.material];
        for (const mat of materials) {
          if (updatedMaterials.has(mat)) continue;
          updatedMaterials.add(mat);

          mat.roughness = SETTINGS.roughness;
          mat.metalness = SETTINGS.metalness;

          if (mat.color) {
            const hsl = {};
            mat.color.getHSL(hsl);
            mat.color.setHSL(
              hsl.h,
              Math.min(hsl.s * SETTINGS.saturationBoost, 1.0),
              Math.min(hsl.l * SETTINGS.brightnessScale, 1.0)
            );
            const swap = Object.entries(SETTINGS.recolor || {}).find(([name]) => mat.name.includes(name));
            if (swap) { mat.color.set(swap[1]); mat.roughness = 0.9; }
          }
        }
      }
    });

    scene.add(model);
    scene.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3()).length();

    // Fit shadow camera bounds tightly around the model so shadows are sharp at any CAD scale
    keyLight.position.copy(center).add(new THREE.Vector3(5, 10, 7).normalize().multiplyScalar(size * 2));
    keyLight.target.position.copy(center);
    scene.add(keyLight.target);

    const d = size * 0.8;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.camera.near = size * 0.1;
    keyLight.shadow.camera.far = size * 5;
    keyLight.shadow.camera.updateProjectionMatrix();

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
