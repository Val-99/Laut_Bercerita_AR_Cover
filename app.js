const ASSET_VERSION = window.AR_CACHE_TOKEN || Date.now().toString();
const withCacheToken = (path) => `${path}?v=${ASSET_VERSION}`;

const targets = {
  "./target_image/HC_laut_bercerita.mind": {
    label: "Hard Cover",
    modelScale: "3.5 3.5 3.5",
  },
  "./target_image/SC_laut_bercerita.mind": {
    label: "Soft Cover",
    modelScale: "3.5 3.5 3.5",
  },
};

const sceneModels = [
  {
    label: "Alex",
    src: withCacheToken("./Assets/GLB_assets/Laut_Bercerita_Alex.glb"),
    position: "0 0 0",
    rotation: "0 0 0",
    scale: "3.5 3.5 3.5",
    modelRotation: "0 0 0",
  },
  {
    label: "Anjani",
    src: withCacheToken("./Assets/GLB_assets/Laut_Bercerita_Anjani.glb"),
    position: "0 0 0",
    rotation: "0 0 0",
    scale: "3.5 3.5 3.5",
    modelRotation: "0 0 0",
  },
  {
    label: "Asmarajati",
    src: withCacheToken("./Assets/GLB_assets/Laut_Bercerita_Asmarajati.glb"),
    position: "0 0 0",
    rotation: "0 0 0",
    scale: "3.5 3.5 3.5",
    modelRotation: "0 0 0",
  },
  {
    label: "Biru",
    src: withCacheToken("./Assets/GLB_assets/Laut_Bercerita_Biru.glb"),
    position: "0 0 0",
    rotation: "0 0 0",
    scale: "3.5 3.5 3.5",
    modelRotation: "0 0 0",
  },
  {
    label: "Bram",
    src: withCacheToken("./Assets/GLB_assets/Laut_Bercerita_Bram.glb"),
    position: "0 0 0",
    rotation: "0 0 0",
    scale: "3.5 3.5 3.5",
    modelRotation: "0 0 0",
  },
  {
    label: "Daniel",
    src: withCacheToken("./Assets/GLB_assets/Laut_Bercerita_Daniel.glb"),
    position: "0 0 0",
    rotation: "0 0 0",
    scale: "3.5 3.5 3.5",
    modelRotation: "0 0 0",
  },
  {
    label: "Kinanti",
    src: withCacheToken("./Assets/GLB_assets/Laut_Bercerita_Kinanti.glb"),
    position: "0 0 0",
    rotation: "0 0 0",
    scale: "3.5 3.5 3.5",
    modelRotation: "0 0 0",
  },
  {
    label: "Naratama",
    src: withCacheToken("./Assets/GLB_assets/Laut_Bercerita_Naratama.glb"),
    position: "0 0 0",
    rotation: "0 0 0",
    scale: "3.5 3.5 3.5",
    modelRotation: "0 0 0",
  },
  {
    label: "Penyair",
    src: withCacheToken("./Assets/GLB_assets/Laut_Bercerita_Penyair.glb"),
    position: "0 0 0",
    rotation: "0 0 0",
    scale: "3.5 3.5 3.5",
    modelRotation: "0 0 0",
  },
  {
    label: "Sunu",
    src: withCacheToken("./Assets/GLB_assets/Laut_Bercerita_Sunu.glb"),
    position: "0 0 0",
    rotation: "0 0 0",
    scale: "3.5 3.5 3.5",
    modelRotation: "0 0 0",
  },
];

const arRoot = document.querySelector("#ar-root");
const setupPanel = document.querySelector("#setup-panel");
const startButton = document.querySelector("#start-button");
const targetSelect = document.querySelector("#target-select");
const statusText = document.querySelector("#status");
const nextButton = document.querySelector("#next-button");

let currentScene = null;
let currentSceneIndex = 0;
let isTargetVisible = false;

AFRAME.registerComponent("scene-model", {
  init() {
    this.mixer = null;
    this.model = null;
    this.animations = [];
    this.hasPlayedOnce = false;

    this.el.addEventListener("model-loaded", (event) => {
      this.model = event.detail.model;
      this.animations = this.model.animations || [];

      this.model.traverse((child) => {
        if (!child.isMesh) return;

        const materials = Array.isArray(child.material) ? child.material : [child.material];
        materials.filter(Boolean).forEach((material) => {
          material.side = AFRAME.THREE.DoubleSide;
          material.needsUpdate = true;
        });
      });

      if (isTargetVisible) {
        this.playAnimationOnce();
      }
    });
  },

  resetForNewModel() {
    this.hasPlayedOnce = false;
    this.model = null;
    this.animations = [];

    if (this.mixer) {
      this.mixer.stopAllAction();
      this.mixer = null;
    }
  },

  playAnimationOnce() {
    if (!this.model || this.animations.length === 0 || this.hasPlayedOnce) {
      return 0;
    }

    if (this.mixer) {
      this.mixer.stopAllAction();
    }

    this.mixer = new AFRAME.THREE.AnimationMixer(this.model);
    this.animations.forEach((clip) => {
      const action = this.mixer.clipAction(clip);
      action.reset();
      action.setLoop(AFRAME.THREE.LoopOnce, 1);
      action.clampWhenFinished = true;
      action.play();
    });

    this.hasPlayedOnce = true;
    return this.animations.length;
  },

  tick(time, deltaTime) {
    if (this.mixer) {
      this.mixer.update(deltaTime / 1000);
    }
  },
});

startButton.addEventListener("click", async () => {
  const targetSrc = targetSelect.value;
  const target = targets[targetSrc];

  if (!target) {
    statusText.textContent = "Target config mismatch. Reload the page once.";
    return;
  }

  startButton.disabled = true;
  statusText.textContent = `Loading ${target.label} target...`;

  try {
    await startArScene(targetSrc, target);
    setupPanel.classList.add("is-hidden");
    nextButton.hidden = false;
    updateNextButtonLabel();
    statusText.textContent = "Scanning for target image...";
  } catch (error) {
    console.error(error);
    statusText.textContent = "Could not start AR. Use localhost/HTTPS and allow camera access.";
    startButton.disabled = false;
  }
});

nextButton.addEventListener("click", () => {
  if (!currentScene) return;

  currentSceneIndex = (currentSceneIndex + 1) % sceneModels.length;
  loadCurrentSceneModel();
});

async function startArScene(targetSrc, target) {
  await stopCurrentScene();

  currentSceneIndex = 0;
  isTargetVisible = false;
  arRoot.innerHTML = createSceneMarkup(targetSrc);
  currentScene = arRoot.querySelector("a-scene");

  await waitForSceneToLoad(currentScene);

  loadCurrentSceneModel();

  const targetEntity = currentScene.querySelector("[mindar-image-target]");
  const transformEntity = currentScene.querySelector("#scene-transform-entity");
  const modelEntity = currentScene.querySelector("#scene-model-entity");

  targetEntity.addEventListener("targetFound", () => {
    isTargetVisible = true;
    transformEntity.setAttribute("visible", "true");
    const animationCount = modelEntity.components["scene-model"].playAnimationOnce();
    statusText.textContent = animationCount > 0
      ? `${target.label} detected - showing ${sceneModels[currentSceneIndex].label}`
      : `${target.label} detected - showing ${sceneModels[currentSceneIndex].label}`;
  });

  targetEntity.addEventListener("targetLost", () => {
    isTargetVisible = false;
    transformEntity.setAttribute("visible", "false");
    statusText.textContent = "Scanning for target image...";
  });

  const arSystem = currentScene.systems["mindar-image-system"];
  if (!arSystem) {
    throw new Error("MindAR image system did not initialize.");
  }

  await arSystem.start();
}

function loadCurrentSceneModel() {
  if (!currentScene) return;

  const transformEntity = currentScene.querySelector("#scene-transform-entity");
  const modelEntity = currentScene.querySelector("#scene-model-entity");
  const modelComponent = modelEntity.components["scene-model"];
  const sceneModel = sceneModels[currentSceneIndex];

  modelComponent?.resetForNewModel();
  transformEntity.setAttribute("visible", isTargetVisible);
  transformEntity.setAttribute("position", sceneModel.position);
  transformEntity.setAttribute("rotation", sceneModel.rotation);
  transformEntity.setAttribute("scale", sceneModel.scale);
  modelEntity.setAttribute("rotation", sceneModel.modelRotation);
  updateNextButtonLabel();

  statusText.textContent = isTargetVisible
    ? `Showing ${sceneModel.label}`
    : `Ready scene: ${sceneModel.label}`;

  // Clear the existing mesh before attaching the next GLB so A-Frame
  // reliably fires `model-loaded` for scene changes on the same entity.
  modelEntity.removeAttribute("gltf-model");
  modelEntity.removeObject3D("mesh");

  requestAnimationFrame(() => {
    if (!currentScene || !modelEntity.isConnected) return;
    modelEntity.setAttribute("gltf-model", `url(${sceneModel.src})`);
  });
}

function updateNextButtonLabel() {
  const nextScene = sceneModels[(currentSceneIndex + 1) % sceneModels.length];
  nextButton.textContent = `Next: ${nextScene.label}`;
}

function waitForSceneToLoad(scene) {
  if (scene.hasLoaded) {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    scene.addEventListener("loaded", resolve, { once: true });
  });
}

async function stopCurrentScene() {
  if (!currentScene) return;

  const arSystem = currentScene.systems["mindar-image-system"];
  if (arSystem) {
    arSystem.stop();
  }

  currentScene.remove();
  currentScene = null;
  nextButton.hidden = true;
}

function createSceneMarkup(targetSrc) {
  const initialModel = sceneModels[currentSceneIndex];
  const targetSrcWithCache = withCacheToken(targetSrc);

  return `
    <a-scene
      mindar-image="imageTargetSrc: ${targetSrcWithCache}; autoStart: false; uiScanning: yes; uiLoading: yes;"
      color-space="sRGB"
      renderer="colorManagement: true; physicallyCorrectLights: true"
      vr-mode-ui="enabled: false"
      device-orientation-permission-ui="enabled: false"
      embedded
    >
      <a-camera position="0 0 0" look-controls="enabled: false"></a-camera>
      <a-light type="ambient" intensity="1.4"></a-light>
      <a-light type="directional" position="1 2 1" intensity="1.2"></a-light>

      <a-entity mindar-image-target="targetIndex: 0">
        <a-entity
          id="scene-transform-entity"
          visible="false"
          position="${initialModel.position}"
          rotation="${initialModel.rotation}"
          scale="${initialModel.scale}"
        >
          <a-entity
            id="scene-model-entity"
            scene-model
            position="0 0 0"
            rotation="${initialModel.modelRotation}"
            scale="3.5 3.5 3.5"
          ></a-entity>
        </a-entity>
      </a-entity>
    </a-scene>
  `;
}
