import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const _dummyObj = new THREE.Object3D();
const _targetScale = new THREE.Vector3(1, 1, 1);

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

export function HeroCanvas3D() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fallbackActive, setFallbackActive] = useState(false);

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
    renderer.toneMappingExposure = 1.15;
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
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 50);
    camera.position.set(0, 0.18, 6.8);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 3-Point Pacific Architectural Lighting
    const hemiLight = new THREE.HemisphereLight(0x7dd3fc, 0x090b10, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xe0f2fe, 2.2);
    keyLight.position.set(4, 5, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x14b8a6, 2.6);
    rimLight.position.set(-4.5, -2.5, -3);
    scene.add(rimLight);

    // Composite 4-Part Procedural Beacon Group
    const beaconGroup = new THREE.Group();
    scene.add(beaconGroup);

    // Part 1: Refractive Glass Octahedron Core
    const coreGeo = new THREE.OctahedronGeometry(1.12, 0);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#1e3a8a'),
      emissive: new THREE.Color('#0c4a6e'),
      emissiveIntensity: 0.42,
      metalness: 0.18,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      ior: 1.56,
      transmission: isSoftwareGl ? 0 : 0.78,
      transparent: true,
      opacity: isSoftwareGl ? 0.88 : 1.0,
      thickness: 1.4,
      attenuationColor: new THREE.Color('#38bdf8'),
      attenuationDistance: 2.2,
      flatShading: true,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    beaconGroup.add(coreMesh);

    // Part 2: Architectural Geodesic Wireframe Cage
    const cageSource = new THREE.IcosahedronGeometry(1.52, 1);
    const cageGeo = new THREE.WireframeGeometry(cageSource);
    cageSource.dispose();
    const cageMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.34,
    });
    const cageMesh = new THREE.LineSegments(cageGeo, cageMat);
    beaconGroup.add(cageMesh);

    // Part 3: Brushed Titanium Gimbal Ring + Secondary Cyan Ring
    const outerRingGeo = new THREE.TorusGeometry(1.94, 0.028, 16, 88);
    const outerRingMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.94,
      roughness: 0.18,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.rotation.x = Math.PI * 0.34;
    outerRing.rotation.y = Math.PI * 0.15;
    beaconGroup.add(outerRing);

    const innerRingGeo = new THREE.TorusGeometry(2.26, 0.014, 12, 96);
    const innerRingMat = new THREE.MeshStandardMaterial({
      color: 0x2dd4bf,
      emissive: 0x0d9488,
      emissiveIntensity: 0.55,
      metalness: 0.65,
      roughness: 0.28,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.x = -Math.PI * 0.28;
    innerRing.rotation.z = Math.PI * 0.22;
    beaconGroup.add(innerRing);

    // Part 4: Instanced Orbital Telemetry Nodes (36 particles)
    const NODE_COUNT = 36;
    const nodeGeo = new THREE.SphereGeometry(0.032, 8, 8);
    const nodeMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });
    const instancedNodes = new THREE.InstancedMesh(nodeGeo, nodeMat, NODE_COUNT);
    const nodeAngles = new Float32Array(NODE_COUNT);
    const nodeRadii = new Float32Array(NODE_COUNT);
    const nodeYOffsets = new Float32Array(NODE_COUNT);
    const nodeSpeeds = new Float32Array(NODE_COUNT);

    for (let i = 0; i < NODE_COUNT; i++) {
      nodeAngles[i] = (i / NODE_COUNT) * Math.PI * 2;
      nodeRadii[i] = 1.78 + (i % 5) * 0.19;
      nodeYOffsets[i] = Math.sin(i * 1.4) * 0.72;
      nodeSpeeds[i] = 0.22 + (i % 4) * 0.08;
      _dummyObj.position.set(
        Math.cos(nodeAngles[i]) * nodeRadii[i],
        nodeYOffsets[i],
        Math.sin(nodeAngles[i]) * nodeRadii[i]
      );
      _dummyObj.scale.copy(_targetScale);
      _dummyObj.updateMatrix();
      instancedNodes.setMatrixAt(i, _dummyObj.matrix);
    }
    instancedNodes.instanceMatrix.needsUpdate = true;
    instancedNodes.computeBoundingSphere();
    beaconGroup.add(instancedNodes);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let pointerTargetX = 0;
    let pointerTargetY = 0;
    const onPointerMove = (e: PointerEvent) => {
      if (prefersReduced) return;
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      pointerTargetX = THREE.MathUtils.clamp(nx, -1, 1);
      pointerTargetY = THREE.MathUtils.clamp(ny, -1, 1);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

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
      coreMesh.rotation.y += dt * 0.28;
      coreMesh.rotation.x = Math.sin(elapsed * 0.45) * 0.14;

      cageMesh.rotation.y -= dt * 0.16;
      cageMesh.rotation.z += dt * 0.08;

      outerRing.rotation.z += dt * 0.22;
      innerRing.rotation.y -= dt * 0.18;

      beaconGroup.rotation.y = THREE.MathUtils.damp(
        beaconGroup.rotation.y,
        pointerTargetX * 0.42,
        4.2,
        dt
      );
      beaconGroup.rotation.x = THREE.MathUtils.damp(
        beaconGroup.rotation.x,
        pointerTargetY * 0.26,
        4.2,
        dt
      );

      for (let i = 0; i < NODE_COUNT; i++) {
        const angle = nodeAngles[i] + elapsed * nodeSpeeds[i];
        _dummyObj.position.set(
          Math.cos(angle) * nodeRadii[i],
          nodeYOffsets[i] + Math.sin(elapsed * 1.1 + i) * 0.08,
          Math.sin(angle) * nodeRadii[i]
        );
        _dummyObj.updateMatrix();
        instancedNodes.setMatrixAt(i, _dummyObj.matrix);
      }
      instancedNodes.instanceMatrix.needsUpdate = true;
      renderer.render(scene, camera);
    };

    const tick = () => {
      if (disposed || !isVisible) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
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
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (prefersReduced) {
        renderSingleFrame(0);
      }
    };
    window.addEventListener('resize', onResize);

    // Draw initial frame synchronously so first paint is never blank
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
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      observer?.disconnect();
      coreGeo.dispose();
      coreMat.dispose();
      cageGeo.dispose();
      cageMat.dispose();
      outerRingGeo.dispose();
      outerRingMat.dispose();
      innerRingGeo.dispose();
      innerRingMat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallbackActive) {
    return (
      <div className="flex h-full w-full items-center justify-center">
        <div className="h-56 w-56 rounded-full border border-sky-400/30 bg-gradient-to-br from-blue-600/20 via-sky-500/10 to-teal-500/20" />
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
