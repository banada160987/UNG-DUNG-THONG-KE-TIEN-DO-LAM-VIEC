import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RotateCw, ZoomIn, ZoomOut, RefreshCw } from 'lucide-react';

const parseRgbaToHexAndOpacity = (rgbaStr, fallbackHex = '#38bdf8', fallbackOp = 0.72) => {
  if (!rgbaStr) return { hex: fallbackHex, opacity: fallbackOp };
  if (rgbaStr.startsWith('#')) return { hex: rgbaStr, opacity: fallbackOp };
  const match = rgbaStr.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/i);
  if (!match) return { hex: fallbackHex, opacity: fallbackOp };
  const r = Number(match[1]).toString(16).padStart(2, '0');
  const g = Number(match[2]).toString(16).padStart(2, '0');
  const b = Number(match[3]).toString(16).padStart(2, '0');
  return {
    hex: `#${r}${g}${b}`,
    opacity: match[4] !== undefined ? Math.min(0.95, Math.max(0.25, Number(match[4]) + 0.15)) : fallbackOp
  };
};

export default function Chemistry3DScene({
  mode = 'titration', // 'titration' | 'reaction' | 'periodic'
  titrationState = {},
  reactionState = {},
  periodicState = {}
}) {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const [autoSpin, setAutoSpin] = useState(false);
  const autoSpinRef = useRef(false);
  const [webglError, setWebglError] = useState(false);

  const stateRef = useRef({ mode, titrationState, reactionState, periodicState });
  stateRef.current = { mode, titrationState, reactionState, periodicState };

  useEffect(() => {
    autoSpinRef.current = autoSpin;
  }, [autoSpin]);

  // Initialize Three.js Renderer, Scene, Camera, Lights, Pointer Controls
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch {
      setWebglError(true);
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0b192c');
    scene.fog = new THREE.Fog('#0b192c', 16, 36);

    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    const root = new THREE.Group();
    scene.add(root);

    // Studio Lighting
    const hemiLight = new THREE.HemisphereLight('#e0f2fe', '#1e293b', 1.1);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight('#ffffff', 1.35);
    dirLight.position.set(5, 9, 7);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(1024, 1024);
    scene.add(dirLight);

    const rimLight = new THREE.DirectionalLight('#38bdf8', 0.55);
    rimLight.position.set(-6, 4, -5);
    scene.add(rimLight);

    // Subtle 3D Grid Floor for Depth
    const grid = new THREE.GridHelper(18, 24, '#1e3a8a', '#172554');
    grid.position.y = -2.2;
    scene.add(grid);

    const camState = {
      rx: 0.28,
      ry: -0.25,
      zoom: 1,
      fit: 9.2,
      bubbles: [],
      drops: [],
      flames: [],
      electrons: [],
      lastKey: ''
    };

    sceneRef.current = { renderer, scene, camera, root, camState };

    // Pointer / Touch Drag + Wheel Zoom
    const pointers = new Map();
    let prevPinch = 0;

    const onPointerDown = (e) => {
      renderer.domElement.setPointerCapture(e.pointerId);
      pointers.set(e.pointerId, [e.clientX, e.clientY]);
      prevPinch = 0;
    };

    const onPointerMove = (e) => {
      const prev = pointers.get(e.pointerId);
      if (!prev) return;
      const curr = [e.clientX, e.clientY];
      pointers.set(e.pointerId, curr);
      if (pointers.size === 1) {
        camState.ry += (curr[0] - prev[0]) * 0.01;
        camState.rx = Math.max(-1.1, Math.min(1.25, camState.rx + (curr[1] - prev[1]) * 0.008));
      } else if (pointers.size >= 2) {
        const [p1, p2] = [...pointers.values()];
        const dist = Math.hypot(p1[0] - p2[0], p1[1] - p2[1]);
        if (prevPinch > 0) {
          camState.zoom = Math.max(0.5, Math.min(2.0, camState.zoom * (prevPinch / dist)));
        }
        prevPinch = dist;
      }
    };

    const onPointerUp = (e) => {
      pointers.delete(e.pointerId);
      prevPinch = 0;
    };

    const onWheel = (e) => {
      e.preventDefault();
      camState.zoom = Math.max(0.5, Math.min(2.0, camState.zoom * (e.deltaY > 0 ? 1.08 : 0.92)));
    };

    const dom = renderer.domElement;
    dom.style.width = '100%';
    dom.style.height = '100%';
    dom.style.display = 'block';
    dom.style.cursor = 'grab';
    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('pointercancel', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    let animId = 0;
    let lastTime = performance.now();

    const animate = (now) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0 && (dom.width !== Math.floor(w * renderer.getPixelRatio()) || dom.height !== Math.floor(h * renderer.getPixelRatio()))) {
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }

      if (autoSpinRef.current) {
        camState.ry += dt * 0.55;
      }

      const isPeriodic = stateRef.current.mode === 'periodic';
      root.rotation.set(isPeriodic ? camState.rx : 0, camState.ry, 0);

      const d = camState.fit * camState.zoom * Math.max(1, 1.05 / Math.max(0.5, camera.aspect));
      const el = isPeriodic ? 0.15 : Math.max(-0.05, Math.min(1.15, camState.rx));
      camera.position.set(0, Math.sin(el) * d, Math.cos(el) * d);
      camera.lookAt(0, 0, 0);

      // Animate Bubbles
      camState.bubbles.forEach(b => {
        b.phase = (b.phase + dt * b.speed) % 1;
        b.mesh.position.y = b.minY + b.phase * (b.maxY - b.minY);
      });

      // Animate Falling Drops
      camState.drops.forEach(dr => {
        dr.phase = (dr.phase + dt * 1.9) % 1;
        dr.mesh.position.y = dr.startY - dr.phase * (dr.startY - dr.endY);
      });

      // Animate Burner Flames
      camState.flames.forEach((fl, idx) => {
        const pulse = 1 + Math.sin(now * 0.015 + idx) * 0.12;
        fl.mesh.scale.set(fl.baseScale[0], fl.baseScale[1] * pulse, fl.baseScale[2]);
      });

      // Animate Bohr Electrons
      camState.electrons.forEach(elObj => {
        elObj.angle += dt * elObj.speed;
        const x = Math.cos(elObj.angle) * elObj.radius;
        const z = Math.sin(elObj.angle) * elObj.radius;
        elObj.mesh.position.set(x, 0, z);
      });

      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('pointercancel', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, []);

  // Rebuild 3D Objects Whenever Lab State Changes
  useEffect(() => {
    const ctx = sceneRef.current;
    if (!ctx) return;
    const { root, camState } = ctx;

    const stateKey = JSON.stringify({ mode, titrationState, reactionState, periodicState });
    if (stateKey === camState.lastKey) return;
    camState.lastKey = stateKey;

    while (root.children.length > 0) {
      root.remove(root.children[0]);
    }
    camState.bubbles = [];
    camState.drops = [];
    camState.flames = [];
    camState.electrons = [];

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#dbeafe',
      transparent: true,
      opacity: 0.24,
      roughness: 0.06,
      metalness: 0.05,
      clearcoat: 1.0,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    const metalMat = new THREE.MeshStandardMaterial({
      color: '#cbd5e1',
      metalness: 0.8,
      roughness: 0.22
    });

    const darkMetalMat = new THREE.MeshStandardMaterial({
      color: '#334155',
      metalness: 0.65,
      roughness: 0.35
    });

    const addLabBench = (width = 7.5) => {
      const bench = new THREE.Mesh(
        new THREE.BoxGeometry(width, 0.24, 3.6),
        new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.45, metalness: 0.15 })
      );
      bench.position.set(0, -2.08, 0);
      bench.receiveShadow = true;
      root.add(bench);

      const trim = new THREE.Mesh(
        new THREE.BoxGeometry(width, 0.04, 3.64),
        new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.3 })
      );
      trim.position.set(0, -1.96, 0);
      root.add(trim);
    };

    if (mode === 'titration') {
      camState.fit = 8.8;
      addLabBench(7.0);

      const { addedVol = 0, isDripping = false, indicatorBg = 'rgba(224, 242, 254, 0.45)', currentPH = 7 } = titrationState;
      const liqParsed = parseRgbaToHexAndOpacity(indicatorBg, '#bae6fd', 0.72);

      // Stand Base (White ceramic titration pad + dark base)
      const standBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 2.0), darkMetalMat);
      standBase.position.set(-0.2, -1.89, 0);
      root.add(standBase);

      const whitePad = new THREE.Mesh(
        new THREE.CylinderGeometry(0.95, 0.95, 0.04, 36),
        new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.35 })
      );
      whitePad.position.set(0.15, -1.8, 0);
      root.add(whitePad);

      // Stand Pole + Clamps
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.9, 20), metalMat);
      pole.position.set(-1.15, 0.6, 0);
      root.add(pole);

      [-0.2, 1.8].forEach(y => {
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.35, 16), metalMat);
        arm.rotation.z = Math.PI / 2;
        arm.position.set(-0.48, y, 0);
        root.add(arm);
      });

      // Burette Tube (3D Glass Cylinder)
      const buretteGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 2.9, 28, 1, true), glassMat);
      buretteGlass.position.set(0.15, 1.15, 0);
      root.add(buretteGlass);

      // Burette Liquid Level
      const fillRatio = Math.max(0.06, 1 - addedVol / 55);
      const bLiqH = 2.6 * fillRatio;
      const bLiq = new THREE.Mesh(
        new THREE.CylinderGeometry(0.105, 0.105, bLiqH, 24),
        new THREE.MeshStandardMaterial({ color: '#38bdf8', transparent: true, opacity: 0.65, roughness: 0.15 })
      );
      bLiq.position.set(0.15, -0.22 + bLiqH / 2, 0);
      root.add(bLiq);

      // Burette Tip + Stopcock Valve
      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.03, 0.45, 20), glassMat);
      tip.position.set(0.15, -0.5, 0);
      root.add(tip);

      const valve = new THREE.Mesh(
        new THREE.BoxGeometry(0.45, 0.09, 0.09),
        new THREE.MeshStandardMaterial({ color: isDripping ? '#22c55e' : '#ef4444', roughness: 0.3 })
      );
      valve.position.set(0.15, -0.35, 0);
      if (isDripping) valve.rotation.z = Math.PI / 2.2;
      root.add(valve);

      // Falling Drop Animation
      if (isDripping) {
        const drop = new THREE.Mesh(
          new THREE.SphereGeometry(0.055, 16, 12),
          new THREE.MeshStandardMaterial({ color: '#38bdf8', transparent: true, opacity: 0.9 })
        );
        drop.position.set(0.15, -0.75, 0);
        root.add(drop);
        camState.drops.push({ mesh: drop, startY: -0.75, endY: -1.42, phase: 0 });
      }

      // Erlenmeyer Flask (LatheGeometry)
      const flaskPts = [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.75, 0),
        new THREE.Vector2(0.84, 0.12),
        new THREE.Vector2(0.28, 1.35),
        new THREE.Vector2(0.28, 1.75),
        new THREE.Vector2(0.34, 1.82)
      ];
      const flaskGeo = new THREE.LatheGeometry(flaskPts, 48);
      const flaskMesh = new THREE.Mesh(flaskGeo, glassMat);
      flaskMesh.position.set(0.15, -1.78, 0);
      root.add(flaskMesh);

      const flaskRim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.025, 12, 40), glassMat);
      flaskRim.rotation.x = Math.PI / 2;
      flaskRim.position.set(0.15, 0.04, 0);
      root.add(flaskRim);

      // Solution Inside Flask (rises with addedVol)
      const liqHeight = 0.42 + (addedVol / 50) * 0.45;
      const topRadius = 0.78 - (liqHeight / 1.35) * 0.5;
      const liqPts = [
        new THREE.Vector2(0, 0.03),
        new THREE.Vector2(0.72, 0.03),
        new THREE.Vector2(0.78, 0.12),
        new THREE.Vector2(topRadius, liqHeight),
        new THREE.Vector2(0, liqHeight)
      ];
      const liqMesh = new THREE.Mesh(
        new THREE.LatheGeometry(liqPts, 40),
        new THREE.MeshStandardMaterial({
          color: liqParsed.hex,
          transparent: true,
          opacity: liqParsed.opacity,
          roughness: 0.12
        })
      );
      liqMesh.position.set(0.15, -1.78, 0);
      root.add(liqMesh);

      // Digital pH Meter Probe
      const meterBox = new THREE.Mesh(
        new THREE.BoxGeometry(0.85, 0.55, 0.28),
        new THREE.MeshStandardMaterial({ color: '#0f172a', roughness: 0.35 })
      );
      meterBox.position.set(1.65, -0.7, 0);
      root.add(meterBox);

      const led = new THREE.Mesh(
        new THREE.SphereGeometry(0.06, 16, 12),
        new THREE.MeshStandardMaterial({
          color: currentPH >= 8 ? '#ec4899' : '#38bdf8',
          emissive: currentPH >= 8 ? '#ec4899' : '#38bdf8',
          emissiveIntensity: 0.9
        })
      );
      led.position.set(1.65, -0.4, 0.1);
      root.add(led);

      // Probe Rod into Flask
      const pA = new THREE.Vector3(1.4, -0.65, 0);
      const pB = new THREE.Vector3(0.26, -1.55, 0);
      const pDiff = pB.clone().sub(pA);
      const probeRod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, pDiff.length(), 14), metalMat);
      probeRod.position.copy(pA.clone().add(pB).multiplyScalar(0.5));
      probeRod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), pDiff.normalize());
      root.add(probeRod);
    } else if (mode === 'reaction') {
      camState.fit = 7.4;
      addLabBench(6.2);

      const { mixed = false, isHeated = false, liquidColor = 'rgba(224, 242, 254, 0.45)', precipitateColor = null, gas = null } = reactionState;
      const liqParsed = parseRgbaToHexAndOpacity(liquidColor, '#bae6fd', 0.68);
      const tubeLift = isHeated ? 0.55 : -0.35;

      // Stand + Clamp
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 1.8), darkMetalMat);
      base.position.set(-0.2, -1.89, 0);
      root.add(base);

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 3.9, 20), metalMat);
      pole.position.set(-1.0, 0.05, 0);
      root.add(pole);

      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.0, 16), metalMat);
      arm.rotation.z = Math.PI / 2;
      arm.position.set(-0.5, tubeLift + 1.4, 0);
      root.add(arm);

      // Test Tube (Lathe)
      const tubePts = [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.22, 0.05),
        new THREE.Vector2(0.36, 0.22),
        new THREE.Vector2(0.38, 2.6),
        new THREE.Vector2(0.44, 2.7)
      ];
      const tubeMesh = new THREE.Mesh(new THREE.LatheGeometry(tubePts, 40), glassMat);
      tubeMesh.position.set(0, tubeLift, 0);
      root.add(tubeMesh);

      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.024, 12, 36), glassMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(0, tubeLift + 2.7, 0);
      root.add(rim);

      // Liquid Inside Test Tube
      const liqPts = [
        new THREE.Vector2(0, 0.04),
        new THREE.Vector2(0.2, 0.08),
        new THREE.Vector2(0.34, 0.24),
        new THREE.Vector2(0.35, 1.55),
        new THREE.Vector2(0, 1.55)
      ];
      const liqMesh = new THREE.Mesh(
        new THREE.LatheGeometry(liqPts, 36),
        new THREE.MeshStandardMaterial({
          color: mixed ? liqParsed.hex : '#bae6fd',
          transparent: true,
          opacity: mixed ? liqParsed.opacity : 0.45,
          roughness: 0.14
        })
      );
      liqMesh.position.set(0, tubeLift, 0);
      root.add(liqMesh);

      // Precipitate Layer & Particles
      if (mixed && precipitateColor) {
        const pptPts = [
          new THREE.Vector2(0, 0.04),
          new THREE.Vector2(0.2, 0.08),
          new THREE.Vector2(0.34, 0.26),
          new THREE.Vector2(0, 0.28)
        ];
        const pptMesh = new THREE.Mesh(
          new THREE.LatheGeometry(pptPts, 32),
          new THREE.MeshStandardMaterial({ color: precipitateColor, roughness: 0.7 })
        );
        pptMesh.position.set(0, tubeLift, 0);
        root.add(pptMesh);

        for (let i = 0; i < 22; i++) {
          const dot = new THREE.Mesh(
            new THREE.SphereGeometry(0.032, 10, 8),
            new THREE.MeshStandardMaterial({ color: precipitateColor, roughness: 0.7 })
          );
          dot.position.set(
            Math.sin(i * 7.3) * 0.22,
            tubeLift + 0.28 + Math.abs(Math.cos(i * 11.1)) * 0.75,
            Math.cos(i * 5.7) * 0.22
          );
          root.add(dot);
        }
      }

      // Gas Bubbles
      if (mixed && gas) {
        for (let i = 0; i < 20; i++) {
          const bub = new THREE.Mesh(
            new THREE.SphereGeometry(0.03 + (i % 3) * 0.01, 12, 10),
            new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.85, roughness: 0.1 })
          );
          bub.position.set(Math.sin(i * 12.1) * 0.2, tubeLift + 0.2, Math.cos(i * 4.3) * 0.2);
          root.add(bub);
          camState.bubbles.push({
            mesh: bub,
            minY: tubeLift + 0.18,
            maxY: tubeLift + 1.5,
            phase: (i * 0.13) % 1,
            speed: 0.55 + (i % 4) * 0.15
          });
        }
      }

      // Alcohol Burner + Flame Glow
      if (isHeated) {
        const burnerBody = new THREE.Mesh(
          new THREE.CylinderGeometry(0.32, 0.52, 0.55, 28),
          new THREE.MeshStandardMaterial({ color: '#bae6fd', transparent: true, opacity: 0.75, roughness: 0.2 })
        );
        burnerBody.position.set(0, -1.68, 0);
        root.add(burnerBody);

        const wickHolder = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.18, 16), metalMat);
        wickHolder.position.set(0, -1.32, 0);
        root.add(wickHolder);

        const outerFlame = new THREE.Mesh(
          new THREE.SphereGeometry(1, 18, 14),
          new THREE.MeshStandardMaterial({ color: '#f97316', emissive: '#ea580c', emissiveIntensity: 1.4, transparent: true, opacity: 0.88 })
        );
        outerFlame.position.set(0, -0.96, 0);
        outerFlame.scale.set(0.16, 0.34, 0.16);
        root.add(outerFlame);
        camState.flames.push({ mesh: outerFlame, baseScale: [0.16, 0.34, 0.16] });

        const innerFlame = new THREE.Mesh(
          new THREE.SphereGeometry(1, 14, 10),
          new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 1.6 })
        );
        innerFlame.position.set(0, -1.08, 0);
        innerFlame.scale.set(0.09, 0.18, 0.09);
        root.add(innerFlame);
        camState.flames.push({ mesh: innerFlame, baseScale: [0.09, 0.18, 0.09] });

        const fireLight = new THREE.PointLight('#fb923c', 2.2, 6);
        fireLight.position.set(0, -0.8, 0.4);
        root.add(fireLight);
      }
    } else if (mode === 'periodic') {
      camState.fit = 9.5;
      const { shells = [2, 8, 1], color = '#38bdf8', z = 11 } = periodicState;

      // 3D Nucleus Cluster (Protons + Neutrons)
      const nucleonCount = Math.min(26, Math.max(2, z));
      const protonMat = new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#991b1b', emissiveIntensity: 0.4, roughness: 0.3 });
      const neutronMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.4 });
      for (let i = 0; i < nucleonCount; i++) {
        const phi = Math.acos(1 - (2 * (i + 0.5)) / nucleonCount);
        const theta = Math.PI * (1 + Math.sqrt(5)) * i;
        const r = nucleonCount <= 4 ? 0.14 : 0.28;
        const nuc = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), i % 2 === 0 ? protonMat : neutronMat);
        nuc.position.set(r * Math.sin(phi) * Math.cos(theta), r * Math.sin(phi) * Math.sin(theta), r * Math.cos(phi));
        root.add(nuc);
      }

      // 3D Tilted Electron Shells & Glowing Electrons
      const electronMat = new THREE.MeshStandardMaterial({
        color: color || '#38bdf8',
        emissive: color || '#38bdf8',
        emissiveIntensity: 1.1,
        roughness: 0.15
      });

      shells.forEach((eCount, sIdx) => {
        const radius = 1.05 + sIdx * 0.72;
        const orbitGroup = new THREE.Group();
        orbitGroup.rotation.set(
          (sIdx % 3 === 0 ? 0.35 : sIdx % 3 === 1 ? -0.55 : 0.85),
          (sIdx * 0.6),
          (sIdx % 2 === 0 ? 0.25 : -0.3)
        );
        root.add(orbitGroup);

        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(radius, 0.016, 10, 64),
          new THREE.MeshBasicMaterial({ color: '#64748b', transparent: true, opacity: 0.55 })
        );
        ring.rotation.x = Math.PI / 2;
        orbitGroup.add(ring);

        for (let eIdx = 0; eIdx < eCount; eIdx++) {
          const elMesh = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12), electronMat);
          orbitGroup.add(elMesh);
          camState.electrons.push({
            mesh: elMesh,
            radius,
            angle: (2 * Math.PI * eIdx) / eCount,
            speed: 1.35 / (1 + sIdx * 0.35)
          });
        }
      });
    }
  }, [mode, titrationState, reactionState, periodicState]);

  const handleZoom = (factor) => {
    if (!sceneRef.current) return;
    const cs = sceneRef.current.camState;
    cs.zoom = Math.max(0.5, Math.min(2.0, cs.zoom * factor));
  };

  const handleResetView = () => {
    if (!sceneRef.current) return;
    const cs = sceneRef.current.camState;
    cs.rx = 0.28;
    cs.ry = -0.25;
    cs.zoom = 1;
  };

  if (webglError) {
    return (
      <div style={{ padding: '24px', borderRadius: '14px', backgroundColor: '#0f172a', color: '#e2e8f0', textAlign: 'center', fontSize: '13px' }}>
        Trình duyệt hiện tại không hỗ trợ WebGL 3D. Vui lòng chuyển sang chế độ 2D.
      </div>
    );
  }

  return (
    <div style={{ position: 'relative', borderRadius: '14px', overflow: 'hidden', border: '1.5px solid #1e3a8a', backgroundColor: '#0b192c' }}>
      <div ref={mountRef} style={{ width: '100%', height: '330px', touchAction: 'none' }} />

      {/* 3D TOOLBAR OVERLAY */}
      <div style={{ position: 'absolute', top: '10px', right: '10px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={() => setAutoSpin(s => !s)}
          title="Tự động xoay 360°"
          style={overlayBtn(autoSpin ? '#0284c7' : 'rgba(15, 23, 42, 0.78)')}
        >
          <RotateCw size={14} /> {autoSpin ? 'Đang xoay' : 'Xoay 360°'}
        </button>
        <button type="button" onClick={() => handleZoom(0.85)} title="Phóng to" style={overlayBtn('rgba(15, 23, 42, 0.78)')}>
          <ZoomIn size={14} />
        </button>
        <button type="button" onClick={() => handleZoom(1.18)} title="Thu nhỏ" style={overlayBtn('rgba(15, 23, 42, 0.78)')}>
          <ZoomOut size={14} />
        </button>
        <button type="button" onClick={handleResetView} title="Góc nhìn mặc định" style={overlayBtn('rgba(15, 23, 42, 0.78)')}>
          <RefreshCw size={14} />
        </button>
      </div>

      <div style={{ position: 'absolute', bottom: '8px', left: '10px', right: '10px', display: 'flex', justifyContent: 'space-between', pointerEvents: 'none' }}>
        <span style={{ fontSize: '11px', color: '#94a3b8', backgroundColor: 'rgba(15,23,42,0.72)', padding: '3px 8px', borderRadius: '6px' }}>
          🖱️ Kéo chuột / Vuốt để xoay 3D • Cuộn để phóng to/thu nhỏ
        </span>
        <span style={{ fontSize: '11px', fontWeight: '800', color: '#38bdf8', backgroundColor: 'rgba(15,23,42,0.72)', padding: '3px 8px', borderRadius: '6px' }}>
          WebGL 3D Studio
        </span>
      </div>
    </div>
  );
}

const overlayBtn = (bg) => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '4px',
  padding: '5px 9px',
  borderRadius: '8px',
  border: '1px solid rgba(148, 163, 184, 0.35)',
  backgroundColor: bg,
  color: '#ffffff',
  fontSize: '11.5px',
  fontWeight: '700',
  cursor: 'pointer',
  backdropFilter: 'blur(6px)'
});
