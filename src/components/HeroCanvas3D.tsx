import { MutableRefObject, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  evaluateShardTransform,
  generateDualSculpturePairs,
  SculptureMode,
  SHARD_COUNT,
} from '../utils/sculptureTargets';

export interface HeroInteractionState {
  nx: number;
  ny: number;
  targetMorph: number;
  targetLeftReveal: number;
  targetRightReveal: number;
  pullEnergy: number;
  dragRotY: number;
  dragRotX: number;
  portalProgress: number;
}

interface HeroCanvas3DProps {
  focusSide: SculptureMode | null;
  interactionRef: MutableRefObject<HeroInteractionState>;
}

const _dummyObj = new THREE.Object3D();
const _tempColor = new THREE.Color();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function HeroCanvas3D({ focusSide, interactionRef }: HeroCanvas3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fallbackActive, setFallbackActive] = useState(false);

  // Sync hover/active focusSide into smooth independent left/right reveal targets
  useEffect(() => {
    const st = interactionRef.current;
    if (focusSide === 'sites') {
      st.targetMorph = 0;
      st.targetLeftReveal = 1;
      st.targetRightReveal = 0;
    } else if (focusSide === 'marketing') {
      st.targetMorph = 1;
      st.targetLeftReveal = 0;
      st.targetRightReveal = 1;
    } else {
      st.targetLeftReveal = 0;
      st.targetRightReveal = 0;
    }
  }, [focusSide, interactionRef]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        preserveDrawingBuffer: isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallbackActive(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const getBaseFov = (w: number) => (w < 640 ? 55 : 45);
    let currentBaseFov = getBaseFov(width);
    const camera = new THREE.PerspectiveCamera(currentBaseFov, width / height, 0.1, 60);
    camera.position.set(0, 0.14, 9.5);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.75;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Sculptural three-point studio lighting: bright key, clean rim, subtle cobalt bounce
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.8);
    keyLight.position.set(3.8, 5.2, 5.8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe2e8f0, 2.2);
    rimLight.position.set(-5.4, 3.0, -4.0);
    scene.add(rimLight);

    const underBounceLight = new THREE.DirectionalLight(0x2563eb, 0.65);
    underBounceLight.position.set(0.5, -5.5, 2.6);
    scene.add(underBounceLight);

    const sculptureGroup = new THREE.Group();
    scene.add(sculptureGroup);

    // Faceted sculptural plates forming white/black Yin-Yang mosaic and dragon armor
    const shardGeo = new THREE.TetrahedronGeometry(1.0, 0);
    shardGeo.scale(1.26, 0.42, 0.16);
    shardGeo.computeVertexNormals();

    const shardMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.45,
      roughness: 0.34,
      clearcoat: 0.85,
      clearcoatRoughness: 0.18,
      flatShading: true,
    });

    const shardMesh = new THREE.InstancedMesh(shardGeo, shardMat, SHARD_COUNT);
    shardMesh.frustumCulled = false;
    shardMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    shardMesh.instanceColor = new THREE.InstancedBufferAttribute(
      new Float32Array(SHARD_COUNT * 3),
      3
    );

    const shardPairs = generateDualSculpturePairs(SHARD_COUNT);
    sculptureGroup.add(shardMesh);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let scrollProgress = Math.min(1.2, Math.max(0, window.scrollY / Math.max(window.innerHeight, 600)));
    const onScroll = () => {
      scrollProgress = Math.min(1.2, Math.max(0, window.scrollY / Math.max(window.innerHeight, 600)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    let currentMorph = interactionRef.current.targetMorph;
    let currentLeftReveal = interactionRef.current.targetLeftReveal;
    let currentRightReveal = interactionRef.current.targetRightReveal;
    let currentPull = 0;
    let currentPortal = interactionRef.current.portalProgress || 0;
    let isVisible = true;
    let disposed = false;
    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0.6;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const st = interactionRef.current;
      const isAnimating =
        st.portalProgress > 0.001 ||
        Math.abs(currentLeftReveal - st.targetLeftReveal) > 0.015 ||
        Math.abs(currentRightReveal - st.targetRightReveal) > 0.015;
      const delayMs = isAnimating ? 20 : 85;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, delayMs);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 4);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, delayMs);
        }
      };
      frameId = window.setTimeout(poll, 4);
    }

    const renderSingleFrame = (dt: number) => {
      elapsed += dt;
      const st = interactionRef.current;

      // Deliberately slower, majestic assembly and union damping (~1.2s smooth crystallization)
      currentMorph = THREE.MathUtils.damp(currentMorph, st.targetMorph, 3.2, dt);
      currentLeftReveal = THREE.MathUtils.damp(
        currentLeftReveal,
        st.targetLeftReveal,
        st.targetLeftReveal > currentLeftReveal ? 2.1 : 2.8,
        dt
      );
      currentRightReveal = THREE.MathUtils.damp(
        currentRightReveal,
        st.targetRightReveal,
        st.targetRightReveal > currentRightReveal ? 2.1 : 2.8,
        dt
      );
      currentPull = THREE.MathUtils.damp(currentPull, st.pullEnergy, 6.0, dt);
      st.pullEnergy = THREE.MathUtils.damp(st.pullEnergy, 0, 3.5, dt);

      // Direct sync during active portal timeline so Stage 2 360-orbit finishes cleanly right at p=0.68
      if (st.portalProgress > 0) {
        currentPortal = st.portalProgress;
      } else {
        currentPortal = THREE.MathUtils.damp(currentPortal, 0, 8, dt);
      }

      // Stage 3 Camera Fly-Through: open gate & enter only after dragon completes full circle (0.68..1.0)
      const flyT = THREE.MathUtils.clamp((currentPortal - 0.68) / 0.32, 0, 1);
      const easeInCubic = flyT * flyT * flyT;
      const restingCamZ = 9.5 + scrollProgress * 4.4;
      const targetCamZ = THREE.MathUtils.lerp(restingCamZ, 1.8, easeInCubic);

      camera.position.z =
        flyT > 0.001
          ? targetCamZ
          : THREE.MathUtils.damp(camera.position.z, restingCamZ, 6.0, dt);

      const targetFov = THREE.MathUtils.lerp(currentBaseFov, currentBaseFov + 16, easeInCubic);
      if (Math.abs(camera.fov - targetFov) > 0.04) {
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
      }

      sculptureGroup.position.y = THREE.MathUtils.damp(
        sculptureGroup.position.y,
        scrollProgress * 0.65 * (1 - currentPortal),
        6.0,
        dt
      );
      sculptureGroup.rotation.z = THREE.MathUtils.damp(
        sculptureGroup.rotation.z,
        -scrollProgress * 0.14 * (1 - currentPortal),
        6.0,
        dt
      );

      const isPortrait = camera.aspect < 1;
      const portraitScale = isPortrait ? THREE.MathUtils.lerp(0.68, 0.9, currentPortal) : 1;
      sculptureGroup.scale.setScalar(
        THREE.MathUtils.damp(sculptureGroup.scale.x, portraitScale, 6, dt)
      );

      // Cursor tilt + 3D banking during Dragon Ouroboros 360-degree sweep (0.28..0.68)
      const pointerDamp = 1 - Math.min(1, currentPortal * 1.4);
      const orbitPhase = THREE.MathUtils.clamp((currentPortal - 0.28) / 0.4, 0, 1);
      const orbitBankY = Math.sin(orbitPhase * Math.PI * 2) * 0.22;
      const orbitBankX = Math.sin(orbitPhase * Math.PI) * 0.14;

      sculptureGroup.rotation.y = THREE.MathUtils.damp(
        sculptureGroup.rotation.y,
        (st.nx * 0.22 + st.dragRotY) * pointerDamp + scrollProgress * 0.24 + orbitBankY,
        4.8,
        dt
      );
      sculptureGroup.rotation.x = THREE.MathUtils.damp(
        sculptureGroup.rotation.x,
        (-st.ny * 0.15 + st.dragRotX) * pointerDamp + orbitBankX,
        4.8,
        dt
      );

      for (let i = 0; i < SHARD_COUNT; i++) {
        const res = evaluateShardTransform(
          shardPairs[i],
          currentMorph,
          elapsed,
          st.nx,
          st.ny,
          currentPull,
          currentPortal,
          currentLeftReveal,
          currentRightReveal
        );

        _dummyObj.position.set(res.pos[0], res.pos[1], res.pos[2]);
        _dummyObj.quaternion.set(res.quat[0], res.quat[1], res.quat[2], res.quat[3]);
        _dummyObj.scale.set(res.scale[0], res.scale[1], res.scale[2]);
        _dummyObj.updateMatrix();
        shardMesh.setMatrixAt(i, _dummyObj.matrix);

        const boost = 1.05;
        _tempColor.setRGB(
          res.color[0] * boost,
          res.color[1] * boost,
          res.color[2] * boost
        );
        shardMesh.setColorAt(i, _tempColor);
      }

      shardMesh.instanceMatrix.needsUpdate = true;
      if (shardMesh.instanceColor) {
        shardMesh.instanceColor.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };

    const tick = () => {
      if (disposed || !isVisible) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, isSoftwareGl ? 0.22 : 0.05);
      lastTime = now;

      renderSingleFrame(dt);

      if (prefersReduced) {
        return;
      }
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    const observer =
      'IntersectionObserver' in window
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (!entry) return;
              isVisible = entry.isIntersecting;
              if (isVisible && !prefersReduced && !frameId) {
                lastTime = performance.now();
                tick();
              } else if (!isVisible && frameId) {
                window.cancelAnimationFrame(frameId);
                window.clearTimeout(frameId);
                frameId = 0;
              }
            },
            { threshold: 0.05 }
          )
        : null;

    if (observer) {
      observer.observe(container);
    }

    const onResize = () => {
      if (!container || disposed) return;
      const w = Math.max(container.clientWidth, 280);
      const h = Math.max(container.clientHeight, 280);
      currentBaseFov = getBaseFov(w);
      camera.aspect = w / h;
      camera.fov = currentBaseFov;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderSingleFrame(0);
    };
    window.addEventListener('resize', onResize);

    // Draw initial clean blank canvas synchronously (scales = 0 while hoverSide === null)
    renderSingleFrame(0.016);
    if (!prefersReduced) {
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    }

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      observer?.disconnect();
      shardGeo.dispose();
      shardMat.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [interactionRef]);

  if (fallbackActive) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        {focusSide && (
          <div
            className={`h-64 w-64 rounded-full bg-white/10 blur-3xl transition-transform duration-700 ${
              focusSide === 'sites' ? '-translate-x-24' : 'translate-x-24'
            }`}
          />
        )}
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      data-testid="hero-3d-canvas"
      className="h-full w-full"
      aria-hidden="true"
    />
  );
}
