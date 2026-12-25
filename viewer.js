import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function mount(el) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.35;

  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.5;

  const camera = new THREE.PerspectiveCamera(35, 1.6, 0.01, 1000);
  const controls = new OrbitControls(camera, renderer.domElement);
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

  new GLTFLoader().load(el.dataset.src, gltf => {
    const model = gltf.scene;
    model.traverse(child => {
      if (child.isMesh && child.material) {
        child.material.roughness = Math.max(child.material.roughness, 0.55);
        child.material.metalness = Math.min(child.material.metalness, 0.2);
        child.material.envMapIntensity = 0.5;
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

    let root = model;
    while (root.children.length === 1 && root.children[0].children.length) root = root.children[0];
    const parts = root.children.map(node => ({
      node,
      home: node.getWorldPosition(new THREE.Vector3()),
      dir: new THREE.Box3().setFromObject(node).getCenter(new THREE.Vector3()).sub(center)
    }));
    // A model with its own animation plays that; otherwise parts move out from the centre
    const clip = gltf.animations[0], mixer = new THREE.AnimationMixer(model);
    if (clip) mixer.clipAction(clip).play();
    label.querySelector('input').oninput = e => {
      const v = Number(e.target.value);
      if (clip) return mixer.setTime(v * clip.duration * 0.999);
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
