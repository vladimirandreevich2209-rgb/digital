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
  pullEnergy: number;
  dragRotY: number;
  dragRotX: number;
}

interface HeroCanvas3DProps {
  focusSide: SculptureMode;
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

  // Sync focusSide prop cleanly into mutable ref without tearing down WebGL context
  useEffect(() => {
    interactionRef.current.targetMorph = focusSide === 'marketing' ? 1 : 0;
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
        powerPreference: 'high-performance',
      });
    } catch {
      setFallbackActive(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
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
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
    camera.position.set(0, 0.05, 8.2);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 0.24;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // High-contrast 3-Point Obsidian Studio Lighting so every low-poly triangle has distinct light/shadow planes
    const hemiLight = new THREE.HemisphereLight(0x60a5fa, 0x020305, 0.48);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xe0f2fe, 2.35);
    keyLight.position.set(3.2, 5.4, 5.5);
    scene.add(keyLight);

    const rimCobalt = new THREE.DirectionalLight(0x2563eb, 3.1);
    rimCobalt.position.set(-6.2, 2.8, -3.5);
    scene.add(rimCobalt);

    const rimTeal = new THREE.DirectionalLight(0x14b8a6, 2.9);
    rimTeal.position.set(6.0, -2.5, -3.0);
    scene.add(rimTeal);

    const sculptureGroup = new THREE.Group();
    scene.add(sculptureGroup);

    // Sharp beveled low-poly triangular origami shard geometry
    const shardGeo = new THREE.TetrahedronGeometry(1.0, 0);
    shardGeo.scale(1.15, 0.68, 0.42);
    shardGeo.computeVertexNormals();

    const shardMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      metalness: 0.44,
      roughness: 0.22,
      clearcoat: 0.88,
      clearcoatRoughness: 0.14,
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

    // Subtle deep atmospheric star/dust field behind shards
    const DUST_COUNT = 120;
    const dustPositions = new Float32Array(DUST_COUNT * 3);
    for (let i = 0; i < DUST_COUNT; i++) {
      dustPositions[i * 3] = (((i * 37) % 100) / 100 - 0.5) * 14;
      dustPositions[i * 3 + 1] = (((i * 73) % 100) / 100 - 0.5) * 8;
      dustPositions[i * 3 + 2] = -2 - ((i * 19) % 40) * 0.1;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.032,
      transparent: true,
      opacity: 0.42,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let currentMorph = interactionRef.current.targetMorph;
    let currentPull = 0;
    let isVisible = true;
    let disposed = false;
    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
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
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const renderSingleFrame = (dt: number) => {
      elapsed += dt;
      const st = interactionRef.current;

      currentMorph = THREE.MathUtils.damp(currentMorph, st.targetMorph, 7.2, dt);
      currentPull = THREE.MathUtils.damp(currentPull, st.pullEnergy, 7.5, dt);
      st.pullEnergy = THREE.MathUtils.damp(st.pullEnergy, 0, 4.0, dt);

      // Keep active sculpture centered inside portrait mobile viewports (aspect < 1)
      const isPortrait = camera.aspect < 1;
      const portraitScale = isPortrait ? 0.68 : 1;
      const portraitOffset = isPortrait
        ? -(THREE.MathUtils.lerp(-1.75, 1.75, currentMorph) * portraitScale)
        : 0;

      sculptureGroup.scale.setScalar(
        THREE.MathUtils.damp(sculptureGroup.scale.x, portraitScale, 6, dt)
      );
      sculptureGroup.position.x = THREE.MathUtils.damp(
        sculptureGroup.position.x,
        portraitOffset,
        7.2,
        dt
      );

      // Gentle camera/sculpture response to pointer & drag
      sculptureGroup.rotation.y = THREE.MathUtils.damp(
        sculptureGroup.rotation.y,
        st.nx * 0.24 + st.dragRotY,
        4.5,
        dt
      );
      sculptureGroup.rotation.x = THREE.MathUtils.damp(
        sculptureGroup.rotation.x,
        -st.ny * 0.16 + st.dragRotX,
        4.5,
        dt
      );

      for (let i = 0; i < SHARD_COUNT; i++) {
        const res = evaluateShardTransform(
          shardPairs[i],
          currentMorph,
          elapsed,
          st.nx,
          st.ny,
          currentPull
        );

        _dummyObj.position.set(res.pos[0], res.pos[1], res.pos[2]);
        _dummyObj.rotation.set(res.rot[0], res.rot[1], res.rot[2]);
        _dummyObj.scale.set(res.scale[0], res.scale[1], res.scale[2]);
        _dummyObj.updateMatrix();
        shardMesh.setMatrixAt(i, _dummyObj.matrix);

        _tempColor.setRGB(res.color[0], res.color[1], res.color[2]);
        shardMesh.setColorAt(i, _tempColor);
      }

      shardMesh.instanceMatrix.needsUpdate = true;
      if (shardMesh.instanceColor) {
        shardMesh.instanceColor.needsUpdate = true;
      }

      dustPoints.rotation.y = st.nx * 0.05;
      dustPoints.rotation.x = -st.ny * 0.03;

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
      camera.aspect = w / h;
      camera.fov = w < 640 ? 52 : 42;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (prefersReduced) {
        renderSingleFrame(0);
      }
    };
    window.addEventListener('resize', onResize);

    // Draw initial assembled frame synchronously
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
      window.removeEventListener('resize', onResize);
      observer?.disconnect();
      shardGeo.dispose();
      shardMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();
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
        <div
          className={`h-64 w-64 rounded-full blur-2xl transition-transform duration-700 ${
            focusSide === 'sites'
              ? '-translate-x-24 bg-sky-500/25'
              : 'translate-x-24 bg-teal-500/25'
          }`}
        />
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
