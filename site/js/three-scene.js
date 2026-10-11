/**
 * CONVÉRTICA — 3D SCENE (Three.js r128 + GLTFLoader)
 * Carrega e renderiza o modelo 3D real da Noomo Agency (models/v20.glb)
 * Referência: Captura de tela 2026-10-11 154315.png
 */

(function () {
  'use strict';

  if (typeof THREE === 'undefined') {
    console.warn('[CONVÉRTICA 3D] Three.js não disponível.');
    return;
  }

  const canvas = document.getElementById('webgl-canvas');
  if (!canvas) return;

  // 1. RENDERER LUMINOSO
  const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance'
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  // 2. CENA & CÂMERA
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.set(0, 0.8, 14);

  // 3. ILUMINAÇÃO PASTEL IRIDESCENTE (LILÁS, ROSA E AZUL CELESTE)
  const ambientLight = new THREE.AmbientLight(0xffffff, 1.3);
  scene.add(ambientLight);

  const mainLight = new THREE.DirectionalLight(0xfff5ea, 1.8);
  mainLight.position.set(0, 15, 12);
  scene.add(mainLight);

  const lightCyan = new THREE.PointLight(0x7dd3fc, 3.0, 40);
  lightCyan.position.set(-10, 4, 10);
  scene.add(lightCyan);

  const lightRose = new THREE.PointLight(0xf472b6, 2.8, 40);
  lightRose.position.set(10, 6, 8);
  scene.add(lightRose);

  const lightViolet = new THREE.PointLight(0xc084fc, 2.5, 35);
  lightViolet.position.set(0, -6, 6);
  scene.add(lightViolet);

  // 4. CARREGAMENTO DO MODELO 3D REAL (v20.glb)
  const birdGroup = new THREE.Group();
  scene.add(birdGroup);

  let birdModel = null;
  let mixer = null;

  // Material iridescente opalescente para o pássaro/penas
  const iridescentMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.22,
    metalness: 0.55,
    transparent: true,
    opacity: 0.92,
    flatShading: true
  });

  if (typeof THREE.GLTFLoader !== 'undefined') {
    const loader = new THREE.GLTFLoader();

    if (typeof THREE.DRACOLoader !== 'undefined') {
      const dracoLoader = new THREE.DRACOLoader();
      dracoLoader.setDecoderPath('libs/draco/');
      loader.setDRACOLoader(dracoLoader);
    }

    loader.load(
      'models/v20.glb',
      function (gltf) {
        birdModel = gltf.scene;

        // Atribuir cores pastel iridescentes aos nós das asas
        birdModel.traverse(function (child) {
          if (child.isMesh) {
            // Variação de tons pastel iridescentes fiéis à referência Noomo
            let meshColor = 0xffffff;
            const name = child.name.toLowerCase();
            if (name.includes('top') || name.includes('pole')) {
              meshColor = 0xfbcfe8; // Rosa pálido / pêssego iridescente
            } else if (name.includes('center')) {
              meshColor = 0xd8b4fe; // Lilás / ametista suave
            } else if (name.includes('bottom')) {
              meshColor = 0x93c5fd; // Azul celeste cristalino
            } else {
              meshColor = 0xc4b5fd; // Lavanda translúcido
            }

            child.material = new THREE.MeshPhysicalMaterial({
              color: meshColor,
              roughness: 0.25,
              metalness: 0.15,
              transmission: 0.45,
              thickness: 1.2,
              transparent: true,
              opacity: 0.90,
              flatShading: true
            });
          }
        });

        // Enquadramento perfeito idêntico à Captura de tela Noomo (topo e centro arejado)
        birdModel.position.set(0.6, 2.7, -3.2);
        birdModel.rotation.set(0.55, -0.05, -0.02);
        birdModel.scale.set(42, 42, 42);

        birdGroup.add(birdModel);
        window.birdModel = birdModel;
        console.log('[CONVÉRTICA 3D] Modelo real v20.glb calibrado com perfeição!');
      },
      undefined,
      function (error) {
        console.warn('[CONVÉRTICA 3D] Falha ao carregar v20.glb, usando escultura alternativa:', error);
        createFallbackSculpture();
      }
    );
  } else {
    createFallbackSculpture();
  }

  // Escultura alternativa (fallback caso o loader não seja chamado)
  function createFallbackSculpture() {
    const plumeCount = 36;
    for (let i = 0; i < plumeCount; i++) {
      const t = i / plumeCount;
      const angle = (t - 0.5) * Math.PI * 0.9;
      const radius = 6.0 - Math.abs(t - 0.5) * 2.5;

      const x = Math.sin(angle) * radius * 1.5;
      const y = Math.cos(angle) * 1.8 + (1 - t) * 1.4 + Math.sin(t * Math.PI) * 2.0;
      const z = -Math.abs(t - 0.5) * 4.0;

      const geom = new THREE.CylinderGeometry(0.1, 0.85, 5.0, 6);
      const col = t < 0.4 ? 0x93c5fd : (t < 0.7 ? 0xd8b4fe : 0xfbcfe8);
      const mat = new THREE.MeshStandardMaterial({
        color: col,
        roughness: 0.2,
        metalness: 0.6,
        flatShading: true,
        transparent: true,
        opacity: 0.88
      });
      const mesh = new THREE.Mesh(geom, mat);
      mesh.position.set(x, y, z);
      mesh.rotation.z = angle - Math.PI / 2;
      mesh.rotation.x = 0.35;
      birdGroup.add(mesh);
    }
    birdGroup.position.set(0, 2.0, 0);
  }

  // 5. INTERAÇÃO DE SCROLL E PARALLAX DO MOUSE
  let scrollProgress = 0;
  let targetProgress = 0;
  let mouseX = 0;
  let mouseY = 0;
  let targetMouseX = 0;
  let targetMouseY = 0;

  window.addEventListener('mousemove', (e) => {
    targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  window.update3DCameraScroll = function (progress) {
    targetProgress = Math.max(0, Math.min(1, progress));
  };

  // 6. LOOP DE ANIMAÇÃO A 60–120 FPS
  let clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const delta = clock.getDelta();
    const elapsedTime = clock.getElapsedTime();

    if (mixer) mixer.update(delta);

    scrollProgress += (targetProgress - scrollProgress) * 0.08;
    mouseX += (targetMouseX - mouseX) * 0.05;
    mouseY += (targetMouseY - mouseY) * 0.05;

    // Movimento suave de flutuação e rotação
    const idleY = Math.sin(elapsedTime * 0.7) * 0.12;
    birdGroup.position.y = 1.8 + idleY - scrollProgress * 12;
    birdGroup.position.z = -scrollProgress * 20;
    birdGroup.rotation.y = -0.15 + mouseX * 0.15 + scrollProgress * 0.4;
    birdGroup.rotation.x = 0.25 - mouseY * 0.1 - scrollProgress * 0.2;

    renderer.render(scene, camera);
  }
  animate();

  // 7. REDIMENSIONAMENTO
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

})();
