import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RotateCw, ZoomIn, ZoomOut, RefreshCw } from 'lucide-react';
import { disposeObject3D } from './UniversalThreeEngine';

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
    opacity: match[4] !== undefined ? Math.min(0.92, Math.max(0.28, Number(match[4]) + 0.14)) : fallbackOp
  };
};

// Procedural Lab Granite Bench Texture
const createGraniteTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#242933';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4500; i++) {
    const x = (i * 73) % 512;
    const y = (i * 137 + Math.floor(i / 7) * 19) % 512;
    const shade = (i % 5 === 0) ? '#3b4252' : (i % 3 === 0) ? '#1a1e26' : '#4c566a';
    ctx.fillStyle = shade;
    ctx.globalAlpha = 0.35;
    ctx.fillRect(x, y, (i % 3) + 1, (i % 2) + 1);
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

// Procedural Lab Ceramic Tile Wall Texture
const createTileWallTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#e8eef5';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 3;
  for (let x = 0; x <= 512; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 0; y <= 512; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

// Procedural Bottle Label Texture
const createLabelTexture = (title, sub, accent = '#0284c7') => {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 256, 22);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 252, 124);
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 42px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 128, 76);
  ctx.fillStyle = '#475569';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(sub, 128, 108);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

// Procedural Burette Graduation Scale Texture
const createBuretteScaleTexture = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 128, 512);
  ctx.strokeStyle = '#0f172a';
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 18px monospace';
  for (let i = 0; i <= 50; i++) {
    const y = 26 + (i / 50) * 460;
    const isMajor = i % 10 === 0;
    const isMid = i % 5 === 0;
    ctx.lineWidth = isMajor ? 2.5 : 1.2;
    ctx.beginPath();
    ctx.moveTo(28, y);
    ctx.lineTo(isMajor ? 58 : isMid ? 48 : 38, y);
    ctx.stroke();
    if (isMajor) {
      ctx.fillText(String(i), 64, y + 6);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

// Procedural LCD Display Texture for pH Meter
const createPHMeterDisplayTexture = (phVal) => {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 256, 160);
  // LCD Screen
  ctx.fillStyle = '#a7f3d0';
  ctx.fillRect(18, 20, 220, 88);
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 20, 220, 88);
  ctx.fillStyle = '#064e3b';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('DIGITAL pH METER', 30, 44);
  ctx.font = 'bold 48px monospace';
  ctx.fillText(`${Number(phVal).toFixed(2)}`, 54, 94);
  // Buttons
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(32, 122, 56, 20);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(102, 122, 56, 20);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(172, 122, 56, 20);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

export default function Chemistry3DScene({
  mode = 'titration',
  titrationState = {},
  reactionState = {},
  periodicState = {},
  alkaliState = {},
  moleculeState = {},
  height = '500px',
  showCallouts = true,
  onDropChemical
}) {
  const mountRef = useRef(null);
  const calloutsContainerRef = useRef(null);
  const sceneRef = useRef(null);
  const [autoSpin, setAutoSpin] = useState(false);
  const autoSpinRef = useRef(false);
  const [isDragOver, setIsDragOver] = useState(false);
  const [webglError, setWebglError] = useState(false);

  const stateRef = useRef({ mode, titrationState, reactionState, periodicState, alkaliState, moleculeState, showCallouts });
  stateRef.current = { mode, titrationState, reactionState, periodicState, alkaliState, moleculeState, showCallouts };

  useEffect(() => {
    autoSpinRef.current = autoSpin;
  }, [autoSpin]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      setWebglError(true);
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#dbe4ee');

    // Realistic Room HDR Reflection Environment
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmrem.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    const root = new THREE.Group();
    scene.add(root);

    // Realistic Overhead Lab Fluorescent + Natural Window Lighting
    const hemiLight = new THREE.HemisphereLight('#ffffff', '#64748b', 0.65);
    scene.add(hemiLight);

    const mainLight = new THREE.DirectionalLight('#fffbeb', 1.4);
    mainLight.position.set(4.5, 9, 6);
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.set(1024, 1024);
    mainLight.shadow.camera.near = 1;
    mainLight.shadow.camera.far = 25;
    mainLight.shadow.camera.left = -6;
    mainLight.shadow.camera.right = 6;
    mainLight.shadow.camera.top = 6;
    mainLight.shadow.camera.bottom = -6;
    mainLight.shadow.bias = -0.0005;
    scene.add(mainLight);

    const fillLight = new THREE.DirectionalLight('#e0f2fe', 0.45);
    fillLight.position.set(-5, 5, 4);
    scene.add(fillLight);

    const textures = {
      granite: createGraniteTexture(),
      tileWall: createTileWallTexture(),
      buretteScale: createBuretteScaleTexture(),
      lblHCl: createLabelTexture('HCl', '0.1M • Axit', '#dc2626'),
      lblNaOH: createLabelTexture('NaOH', '0.1M • Bazơ', '#0284c7'),
      lblCuSO4: createLabelTexture('CuSO₄', 'Dung dịch', '#0ea5e9'),
      lblPP: createLabelTexture('PP', 'Chỉ thị pH', '#db2777')
    };

    const camState = {
      rx: 0.22,
      ry: -0.18,
      zoom: 1,
      fit: 8.6,
      bubbles: [],
      sparks: [],
      drops: [],
      flames: [],
      electrons: [],
      callouts: [],
      lastKey: ''
    };

    sceneRef.current = { renderer, scene, camera, root, camState, textures, pmrem, roomEnv, envTex };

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
        camState.ry += (curr[0] - prev[0]) * 0.009;
        camState.rx = Math.max(-0.2, Math.min(1.15, camState.rx + (curr[1] - prev[1]) * 0.007));
      } else if (pointers.size >= 2) {
        const [p1, p2] = [...pointers.values()];
        const dist = Math.hypot(p1[0] - p2[0], p1[1] - p2[1]);
        if (prevPinch > 0) {
          camState.zoom = Math.max(0.55, Math.min(1.9, camState.zoom * (prevPinch / dist)));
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
      camState.zoom = Math.max(0.55, Math.min(1.9, camState.zoom * (e.deltaY > 0 ? 1.08 : 0.92)));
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
        camState.ry += dt * 0.45;
      }

      const isCenterRotate = stateRef.current.mode === 'periodic' || stateRef.current.mode === 'molecule';
      root.rotation.set(isCenterRotate ? camState.rx : 0, camState.ry, 0);

      const d = camState.fit * camState.zoom * Math.max(1, 1.02 / Math.max(0.5, camera.aspect));
      const el = isCenterRotate ? 0.15 : Math.max(0.02, Math.min(1.1, camState.rx));
      camera.position.set(0, Math.sin(el) * d, Math.cos(el) * d);
      camera.lookAt(0, isCenterRotate ? 0 : -0.25, 0);

      camState.bubbles.forEach(b => {
        b.phase = (b.phase + dt * b.speed) % 1;
        b.mesh.position.y = b.minY + b.phase * (b.maxY - b.minY);
      });

      camState.sparks.forEach(sp => {
        sp.phase = (sp.phase + dt * sp.speed) % 1;
        sp.mesh.position.set(
          sp.origin[0] + sp.vx * sp.phase,
          sp.origin[1] + sp.vy * sp.phase - 0.55 * sp.phase * sp.phase * (sp.gravity ? 1 : 0),
          sp.origin[2] + sp.vz * sp.phase
        );
        const s = sp.isSmoke ? 0.6 + sp.phase * 1.4 : Math.max(0.15, 1 - sp.phase);
        sp.mesh.scale.setScalar(s);
        if (sp.mesh.material && 'opacity' in sp.mesh.material) {
          sp.mesh.material.opacity = sp.isSmoke ? (1 - sp.phase) * 0.42 : (1 - sp.phase) * 0.95;
        }
      });

      camState.drops.forEach(dr => {
        dr.phase = (dr.phase + dt * 2.1) % 1;
        dr.mesh.position.y = dr.startY - dr.phase * (dr.startY - dr.endY);
      });

      camState.flames.forEach((fl, idx) => {
        const pulse = 1 + Math.sin(now * 0.016 + idx) * 0.12;
        fl.mesh.scale.set(fl.baseScale[0], fl.baseScale[1] * pulse, fl.baseScale[2]);
      });

      camState.electrons.forEach(elObj => {
        elObj.angle += dt * elObj.speed;
        elObj.mesh.position.set(Math.cos(elObj.angle) * elObj.radius, 0, Math.sin(elObj.angle) * elObj.radius);
      });

      renderer.render(scene, camera);

      // Update 3D -> 2D Callout Positions
      if (calloutsContainerRef.current && stateRef.current.showCallouts && camState.callouts.length > 0 && w > 0 && h > 0) {
        const children = calloutsContainerRef.current.children;
        const vec = new THREE.Vector3();
        root.updateMatrixWorld();
        camState.callouts.forEach((co, idx) => {
          const elDom = children[idx];
          if (!elDom) return;
          vec.set(co.pos[0], co.pos[1], co.pos[2]);
          vec.applyMatrix4(root.matrixWorld);
          vec.project(camera);
          if (vec.z > 1 || vec.z < -1) {
            elDom.style.display = 'none';
          } else {
            const x = (vec.x * 0.5 + 0.5) * w;
            const y = (-vec.y * 0.5 + 0.5) * h;
            elDom.style.display = 'inline-block';
            elDom.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
          }
        });
      }
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('pointercancel', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      disposeObject3D(root);
      Object.values(textures).forEach(t => t.dispose());
      envTex.dispose();
      roomEnv.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, []);

  useEffect(() => {
    const ctx = sceneRef.current;
    if (!ctx) return;
    const { scene, root, camState, textures } = ctx;

    const stateKey = JSON.stringify({ mode, titrationState, reactionState, periodicState, alkaliState, moleculeState });
    if (stateKey === camState.lastKey) return;
    camState.lastKey = stateKey;

    while (root.children.length > 0) {
      const child = root.children[0];
      root.remove(child);
      disposeObject3D(child);
    }
    camState.bubbles = [];
    camState.sparks = [];
    camState.drops = [];
    camState.flames = [];
    camState.electrons = [];
    camState.callouts = [];

    scene.background = new THREE.Color(
      mode === 'periodic' || mode === 'molecule' ? '#0f172a' : mode === 'alkali_flame' ? '#2c3340' : '#dbe4ee'
    );

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#f0f9ff',
      transparent: true,
      opacity: 0.22,
      roughness: 0.05,
      metalness: 0.0,
      ior: 1.5,
      reflectivity: 0.95,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.8,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    const amberGlassMat = new THREE.MeshPhysicalMaterial({
      color: '#92400e',
      transparent: true,
      opacity: 0.85,
      roughness: 0.12,
      clearcoat: 1.0,
      envMapIntensity: 1.4
    });

    const stainlessMat = new THREE.MeshStandardMaterial({
      color: '#e2e8f0',
      metalness: 0.92,
      roughness: 0.16,
      envMapIntensity: 1.4
    });

    const woodMat = new THREE.MeshStandardMaterial({
      color: '#9a6b42',
      roughness: 0.65,
      metalness: 0.05
    });

    const darkIronMat = new THREE.MeshStandardMaterial({
      color: '#1e293b',
      metalness: 0.7,
      roughness: 0.35
    });

    // Helper: Build Realistic Lab Environment (Granite Table, Tile Wall, Reagent Shelf & Rack)
    const buildRealLabRoom = () => {
      // Epoxy Granite Benchtop
      const bench = new THREE.Mesh(
        new THREE.BoxGeometry(11.5, 0.28, 5.4),
        new THREE.MeshStandardMaterial({
          map: textures.granite,
          roughness: 0.28,
          metalness: 0.1,
          envMapIntensity: 0.9
        })
      );
      bench.position.set(0, -2.05, -0.3);
      bench.receiveShadow = true;
      root.add(bench);

      // Front Aluminum Bench Edge
      const edge = new THREE.Mesh(new THREE.BoxGeometry(11.52, 0.12, 0.08), stainlessMat);
      edge.position.set(0, -2.05, 2.4);
      root.add(edge);

      // Ceramic Tile Back Wall
      const wall = new THREE.Mesh(
        new THREE.PlaneGeometry(14, 7.5),
        new THREE.MeshStandardMaterial({ map: textures.tileWall, roughness: 0.55, metalness: 0.02 })
      );
      wall.position.set(0, 1.5, -2.9);
      wall.receiveShadow = true;
      root.add(wall);

      // Wooden Reagent Shelf on Back Wall
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.12, 0.85), woodMat);
      shelf.position.set(0, 0.65, -2.42);
      shelf.castShadow = true;
      shelf.receiveShadow = true;
      root.add(shelf);

      // 4 Realistic Reagent Bottles on Shelf
      const bottles = [
        { x: -2.4, lbl: textures.lblHCl, mat: glassMat, liq: '#e0f2fe' },
        { x: -1.4, lbl: textures.lblNaOH, mat: glassMat, liq: '#f1f5f9' },
        { x: 1.4, lbl: textures.lblCuSO4, mat: glassMat, liq: '#0284c7' },
        { x: 2.4, lbl: textures.lblPP, mat: amberGlassMat, liq: null }
      ];
      bottles.forEach(b => {
        const bg = new THREE.Group();
        bg.position.set(b.x, 0.71, -2.4);
        root.add(bg);

        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.68, 24), b.mat);
        body.position.y = 0.34;
        body.castShadow = true;
        bg.add(body);

        if (b.liq) {
          const bl = new THREE.Mesh(
            new THREE.CylinderGeometry(0.23, 0.23, 0.45, 20),
            new THREE.MeshStandardMaterial({ color: b.liq, transparent: true, opacity: 0.65, roughness: 0.15 })
          );
          bl.position.y = 0.24;
          bg.add(bl);
        }

        const label = new THREE.Mesh(
          new THREE.CylinderGeometry(0.265, 0.265, 0.32, 24, 1, true, -0.8, 1.6),
          new THREE.MeshStandardMaterial({ map: b.lbl, roughness: 0.5 })
        );
        label.position.y = 0.34;
        bg.add(label);

        const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.18, 20), b.mat);
        neck.position.y = 0.76;
        bg.add(neck);

        const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.14, 20), darkIronMat);
        cap.position.y = 0.9;
        bg.add(cap);
      });

      // Side Wooden Test Tube Rack with 3 Sample Tubes
      const rack = new THREE.Group();
      rack.position.set(-2.95, -1.91, -0.5);
      rack.rotation.y = 0.35;
      root.add(rack);

      const rackBase = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.45), woodMat);
      rackBase.castShadow = true;
      rack.add(rackBase);
      const rackTop = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.06, 0.42), woodMat);
      rackTop.position.y = 0.72;
      rack.add(rackTop);
      [-0.62, 0.62].forEach(px => {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.72, 12), woodMat);
        p.position.set(px, 0.36, 0);
        rack.add(p);
      });

      ['#0ea5e9', '#f59e0b', '#ec4899'].forEach((col, i) => {
        const tx = -0.35 + i * 0.35;
        const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.15, 20), glassMat);
        tb.position.set(tx, 0.64, 0);
        rack.add(tb);
        const tl = new THREE.Mesh(
          new THREE.CylinderGeometry(0.075, 0.075, 0.62, 16),
          new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: 0.72, roughness: 0.15 })
        );
        tl.position.set(tx, 0.38, 0);
        rack.add(tl);
      });
    };

    if (mode === 'titration') {
      camState.fit = 8.4;
      buildRealLabRoom();

      const { addedVol = 0, isDripping = false, indicatorBg = 'rgba(224, 242, 254, 0.45)', currentPH = 7 } = titrationState;
      const liqParsed = parseRgbaToHexAndOpacity(indicatorBg, '#bae6fd', 0.72);

      // Stand Base + White Porcelain Plate
      const standBase = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 1.7), darkIronMat);
      standBase.position.set(-0.2, -1.85, 0);
      standBase.castShadow = true;
      standBase.receiveShadow = true;
      root.add(standBase);

      const whitePlate = new THREE.Mesh(
        new THREE.CylinderGeometry(0.88, 0.9, 0.04, 40),
        new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.2 })
      );
      whitePlate.position.set(0.15, -1.77, 0);
      whitePlate.receiveShadow = true;
      root.add(whitePlate);

      // Stainless Stand Rod + Double Clamp
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 4.9, 20), stainlessMat);
      pole.position.set(-1.1, 0.6, 0);
      pole.castShadow = true;
      root.add(pole);

      [-0.1, 1.85].forEach(y => {
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.25, 16), stainlessMat);
        arm.rotation.z = Math.PI / 2;
        arm.position.set(-0.48, y, 0);
        root.add(arm);
        const bosshead = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 0.16), darkIronMat);
        bosshead.position.set(-1.1, y, 0);
        root.add(bosshead);
      });

      // Burette Tube + Printed Graduation Scale
      const buretteGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 2.95, 32, 1, true), glassMat);
      buretteGlass.position.set(0.15, 1.15, 0);
      buretteGlass.castShadow = true;
      root.add(buretteGlass);

      const scaleOverlay = new THREE.Mesh(
        new THREE.CylinderGeometry(0.138, 0.138, 2.85, 32, 1, true),
        new THREE.MeshBasicMaterial({ map: textures.buretteScale, transparent: true, depthWrite: false, side: THREE.DoubleSide })
      );
      scaleOverlay.position.set(0.15, 1.15, 0);
      root.add(scaleOverlay);

      const fillRatio = Math.max(0.05, 1 - addedVol / 55);
      const bLiqH = 2.65 * fillRatio;
      const bLiq = new THREE.Mesh(
        new THREE.CylinderGeometry(0.11, 0.11, bLiqH, 24),
        new THREE.MeshPhysicalMaterial({ color: '#bae6fd', transparent: true, opacity: 0.65, roughness: 0.1, ior: 1.33 })
      );
      bLiq.position.set(0.15, -0.22 + bLiqH / 2, 0);
      root.add(bLiq);

      const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.028, 0.45, 20), glassMat);
      tip.position.set(0.15, -0.52, 0);
      root.add(tip);

      // PTFE Stopcock
      const valveBody = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.24, 16), new THREE.MeshStandardMaterial({ color: '#f8fafc', roughness: 0.3 }));
      valveBody.rotation.z = Math.PI / 2;
      valveBody.position.set(0.15, -0.35, 0);
      root.add(valveBody);

      const valveHandle = new THREE.Mesh(
        new THREE.BoxGeometry(0.42, 0.075, 0.075),
        new THREE.MeshStandardMaterial({ color: isDripping ? '#16a34a' : '#dc2626', roughness: 0.3 })
      );
      valveHandle.position.set(0.15, -0.35, 0.12);
      if (isDripping) valveHandle.rotation.z = Math.PI / 2.1;
      root.add(valveHandle);

      if (isDripping) {
        const drop = new THREE.Mesh(
          new THREE.SphereGeometry(0.05, 16, 12),
          new THREE.MeshPhysicalMaterial({ color: '#7dd3fc', transparent: true, opacity: 0.9, roughness: 0.05 })
        );
        drop.position.set(0.15, -0.78, 0);
        root.add(drop);
        camState.drops.push({ mesh: drop, startY: -0.78, endY: -1.42, phase: 0 });
      }

      // Erlenmeyer Flask
      const flaskPts = [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.72, 0),
        new THREE.Vector2(0.82, 0.12),
        new THREE.Vector2(0.28, 1.32),
        new THREE.Vector2(0.28, 1.72),
        new THREE.Vector2(0.35, 1.8)
      ];
      const flaskMesh = new THREE.Mesh(new THREE.LatheGeometry(flaskPts, 48), glassMat);
      flaskMesh.position.set(0.15, -1.75, 0);
      flaskMesh.castShadow = true;
      root.add(flaskMesh);

      const flaskRim = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.024, 14, 40), glassMat);
      flaskRim.rotation.x = Math.PI / 2;
      flaskRim.position.set(0.15, 0.05, 0);
      root.add(flaskRim);

      const liqHeight = 0.44 + (addedVol / 50) * 0.42;
      const topRadius = 0.76 - (liqHeight / 1.32) * 0.48;
      const liqPts = [
        new THREE.Vector2(0, 0.03),
        new THREE.Vector2(0.7, 0.03),
        new THREE.Vector2(0.77, 0.12),
        new THREE.Vector2(topRadius, liqHeight),
        new THREE.Vector2(0, liqHeight)
      ];
      const liqMesh = new THREE.Mesh(
        new THREE.LatheGeometry(liqPts, 44),
        new THREE.MeshPhysicalMaterial({
          color: liqParsed.hex,
          transparent: true,
          opacity: liqParsed.opacity,
          roughness: 0.08,
          ior: 1.33,
          clearcoat: 0.8
        })
      );
      liqMesh.position.set(0.15, -1.75, 0);
      root.add(liqMesh);

      // Realistic Digital pH Meter with Live LCD CanvasTexture
      const lcdTex = createPHMeterDisplayTexture(currentPH);
      const meterBody = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 0.78, 0.42),
        new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.35 })
      );
      meterBody.position.set(1.85, -1.5, 0.25);
      meterBody.rotation.y = -0.25;
      meterBody.castShadow = true;
      root.add(meterBody);

      const meterFace = new THREE.Mesh(
        new THREE.PlaneGeometry(1.06, 0.68),
        new THREE.MeshBasicMaterial({ map: lcdTex })
      );
      meterFace.position.set(1.8, -1.5, 0.465);
      meterFace.rotation.y = -0.25;
      root.add(meterFace);

      // Electrode Probe Arm
      const pA = new THREE.Vector3(1.5, -1.2, 0.2);
      const pB = new THREE.Vector3(0.28, -1.52, 0);
      const pDiff = pB.clone().sub(pA);
      const probeRod = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, pDiff.length(), 14), darkIronMat);
      probeRod.position.copy(pA.clone().add(pB).multiplyScalar(0.5));
      probeRod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), pDiff.normalize());
      root.add(probeRod);
    } else if (mode === 'reaction') {
      camState.fit = 7.6;
      buildRealLabRoom();

      const { mixed = false, isHeated = false, liquidColor = 'rgba(224, 242, 254, 0.45)', precipitateColor = null, gas = null } = reactionState;
      const liqParsed = parseRgbaToHexAndOpacity(liquidColor, '#bae6fd', 0.68);
      const tubeLift = isHeated ? 0.5 : -0.35;

      const base = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 1.6), darkIronMat);
      base.position.set(-0.2, -1.85, 0);
      base.castShadow = true;
      root.add(base);

      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 3.9, 20), stainlessMat);
      pole.position.set(-1.0, 0.05, 0);
      pole.castShadow = true;
      root.add(pole);

      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.0, 16), stainlessMat);
      arm.rotation.z = Math.PI / 2;
      arm.position.set(-0.5, tubeLift + 1.4, 0);
      root.add(arm);

      const tubePts = [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.22, 0.05),
        new THREE.Vector2(0.36, 0.22),
        new THREE.Vector2(0.38, 2.6),
        new THREE.Vector2(0.44, 2.7)
      ];
      const tubeMesh = new THREE.Mesh(new THREE.LatheGeometry(tubePts, 44), glassMat);
      tubeMesh.position.set(0, tubeLift, 0);
      tubeMesh.castShadow = true;
      root.add(tubeMesh);

      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.024, 14, 36), glassMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(0, tubeLift + 2.7, 0);
      root.add(rim);

      const liqPts = [
        new THREE.Vector2(0, 0.04),
        new THREE.Vector2(0.2, 0.08),
        new THREE.Vector2(0.34, 0.24),
        new THREE.Vector2(0.35, 1.55),
        new THREE.Vector2(0, 1.55)
      ];
      const liqMesh = new THREE.Mesh(
        new THREE.LatheGeometry(liqPts, 40),
        new THREE.MeshPhysicalMaterial({
          color: mixed ? liqParsed.hex : '#bae6fd',
          transparent: true,
          opacity: mixed ? liqParsed.opacity : 0.45,
          roughness: 0.1,
          ior: 1.33
        })
      );
      liqMesh.position.set(0, tubeLift, 0);
      root.add(liqMesh);

      if (mixed && precipitateColor) {
        const pptPts = [
          new THREE.Vector2(0, 0.04),
          new THREE.Vector2(0.2, 0.08),
          new THREE.Vector2(0.34, 0.26),
          new THREE.Vector2(0, 0.28)
        ];
        const pptMesh = new THREE.Mesh(
          new THREE.LatheGeometry(pptPts, 32),
          new THREE.MeshStandardMaterial({ color: precipitateColor, roughness: 0.75 })
        );
        pptMesh.position.set(0, tubeLift, 0);
        root.add(pptMesh);

        for (let i = 0; i < 24; i++) {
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

      if (mixed && gas) {
        for (let i = 0; i < 22; i++) {
          const bub = new THREE.Mesh(
            new THREE.SphereGeometry(0.03 + (i % 3) * 0.01, 12, 10),
            new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.85, roughness: 0.05 })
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

      if (isHeated) {
        const burnerBody = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.52, 0.55, 28), glassMat);
        burnerBody.position.set(0, -1.62, 0);
        burnerBody.castShadow = true;
        root.add(burnerBody);

        const alcoholLiq = new THREE.Mesh(
          new THREE.CylinderGeometry(0.34, 0.48, 0.35, 24),
          new THREE.MeshStandardMaterial({ color: '#bae6fd', transparent: true, opacity: 0.6 })
        );
        alcoholLiq.position.set(0, -1.7, 0);
        root.add(alcoholLiq);

        const wickHolder = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.18, 16), stainlessMat);
        wickHolder.position.set(0, -1.28, 0);
        root.add(wickHolder);

        const outerFlame = new THREE.Mesh(
          new THREE.SphereGeometry(1, 18, 14),
          new THREE.MeshStandardMaterial({ color: '#f97316', emissive: '#ea580c', emissiveIntensity: 1.6, transparent: true, opacity: 0.88 })
        );
        outerFlame.position.set(0, -0.94, 0);
        outerFlame.scale.set(0.16, 0.34, 0.16);
        root.add(outerFlame);
        camState.flames.push({ mesh: outerFlame, baseScale: [0.16, 0.34, 0.16] });

        const innerFlame = new THREE.Mesh(
          new THREE.SphereGeometry(1, 14, 10),
          new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 1.8 })
        );
        innerFlame.position.set(0, -1.06, 0);
        innerFlame.scale.set(0.09, 0.18, 0.09);
        root.add(innerFlame);
        camState.flames.push({ mesh: innerFlame, baseScale: [0.09, 0.18, 0.09] });

        const fireLight = new THREE.PointLight('#fb923c', 2.8, 6);
        fireLight.position.set(0, -0.75, 0.45);
        root.add(fireLight);
      }
    } else if (mode === 'alkali_flame') {
      camState.fit = 8.4;
      const {
        metal = { symbol: 'Na', flameColor: '#facc15', waterReacts: true },
        dropped = false,
        burnerOn = false,
        burnerIntensity = 60,
        flameTestOn = false,
        tempC = 20
      } = alkaliState;

      // Dark Studio Bench & Subtle Wall (Astra AI Aesthetic)
      const bench = new THREE.Mesh(
        new THREE.BoxGeometry(12.5, 0.28, 5.8),
        new THREE.MeshStandardMaterial({ map: textures.granite, roughness: 0.3, metalness: 0.12 })
      );
      bench.position.set(0, -2.05, -0.2);
      bench.receiveShadow = true;
      root.add(bench);

      const studioWall = new THREE.Mesh(
        new THREE.PlaneGeometry(16, 8),
        new THREE.MeshStandardMaterial({ color: '#333b4a', roughness: 0.75 })
      );
      studioWall.position.set(0, 1.8, -3.1);
      root.add(studioWall);

      // 1. Wash Bottle (Left)
      const wbBody = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.3, 28), new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.35, transparent: true, opacity: 0.9 }));
      wbBody.position.set(-3.3, -1.26, -0.4);
      wbBody.castShadow = true;
      root.add(wbBody);
      const wbCap = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.22, 20), stainlessMat);
      wbCap.position.set(-3.3, -0.5, -0.4);
      root.add(wbCap);
      const wbNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 12), new THREE.MeshStandardMaterial({ color: '#f8fafc' }));
      wbNozzle.position.set(-3.12, -0.35, -0.4);
      wbNozzle.rotation.z = -0.65;
      root.add(wbNozzle);

      // 2. Jar with Metal Chunks in Oil
      const jarGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.95, 28), glassMat);
      jarGlass.position.set(-2.2, -1.43, 0.1);
      root.add(jarGlass);
      const jarCap = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.16, 28), darkIronMat);
      jarCap.position.set(-2.2, -0.92, 0.1);
      root.add(jarCap);
      for (let i = 0; i < 4; i++) {
        const chunk = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), stainlessMat);
        chunk.position.set(-2.32 + (i % 2) * 0.24, -1.72 + Math.floor(i / 2) * 0.16, 0.08 + (i % 2) * 0.08);
        root.add(chunk);
      }

      // 3. Stand + Clamp + Test Tube (10 mL water) + Thermometer
      const standBase = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 1.5), darkIronMat);
      standBase.position.set(-0.6, -1.86, 0);
      standBase.castShadow = true;
      root.add(standBase);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 4.1, 20), stainlessMat);
      pole.position.set(-1.35, 0.18, 0);
      pole.castShadow = true;
      root.add(pole);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.35, 16), stainlessMat);
      arm.rotation.z = Math.PI / 2;
      arm.position.set(-0.65, 1.1, 0);
      root.add(arm);

      const tubeLift = -0.35;
      const tubePts = [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.18, 0.05),
        new THREE.Vector2(0.28, 0.2),
        new THREE.Vector2(0.3, 2.35),
        new THREE.Vector2(0.35, 2.42)
      ];
      const tubeMesh = new THREE.Mesh(new THREE.LatheGeometry(tubePts, 40), glassMat);
      tubeMesh.position.set(0, tubeLift, 0);
      root.add(tubeMesh);

      const liqPts = [
        new THREE.Vector2(0, 0.04),
        new THREE.Vector2(0.16, 0.08),
        new THREE.Vector2(0.26, 0.22),
        new THREE.Vector2(0.27, 0.95),
        new THREE.Vector2(0, 0.95)
      ];
      const liqMesh = new THREE.Mesh(
        new THREE.LatheGeometry(liqPts, 36),
        new THREE.MeshPhysicalMaterial({
          color: dropped && metal.symbol === 'Ca' ? '#e2e8f0' : '#60a5fa',
          transparent: true,
          opacity: dropped && metal.symbol === 'Ca' ? 0.78 : 0.45,
          roughness: 0.1
        })
      );
      liqMesh.position.set(0, tubeLift, 0);
      root.add(liqMesh);

      // Metal Piece & H2 Bubbles inside Test Tube
      if (dropped) {
        const piece = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), stainlessMat);
        piece.position.set(0, metal.waterReacts ? tubeLift + 0.92 : tubeLift + 0.14, 0);
        root.add(piece);

        if (metal.waterReacts || (metal.symbol === 'Mg' && burnerOn)) {
          for (let i = 0; i < 18; i++) {
            const bub = new THREE.Mesh(
              new THREE.SphereGeometry(0.025 + (i % 3) * 0.008, 10, 8),
              new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.85 })
            );
            bub.position.set(Math.sin(i * 9.1) * 0.15, tubeLift + 0.2, Math.cos(i * 5.3) * 0.15);
            root.add(bub);
            camState.bubbles.push({
              mesh: bub,
              minY: tubeLift + 0.2,
              maxY: tubeLift + 0.95,
              phase: (i * 0.15) % 1,
              speed: 0.75 + (i % 3) * 0.25
            });
          }

          // 3D Sparks & Rising Vapor/Smoke Particles for vigorous alkali reaction
          const sparkCount = ['K', 'Rb', 'Cs', 'Na'].includes(metal.symbol) ? 14 : 6;
          for (let i = 0; i < sparkCount; i++) {
            const ang = (i / sparkCount) * Math.PI * 2;
            const spark = new THREE.Mesh(
              new THREE.SphereGeometry(0.022, 8, 6),
              new THREE.MeshBasicMaterial({ color: metal.flameColor || '#facc15', transparent: true, opacity: 0.95 })
            );
            root.add(spark);
            camState.sparks.push({
              mesh: spark,
              origin: [0, tubeLift + 0.95, 0],
              vx: Math.cos(ang) * (0.28 + (i % 3) * 0.12),
              vy: 0.65 + (i % 4) * 0.18,
              vz: Math.sin(ang) * (0.28 + (i % 3) * 0.12),
              phase: (i * 0.17) % 1,
              speed: 1.45,
              gravity: true,
              isSmoke: false
            });
          }
          for (let i = 0; i < 8; i++) {
            const puff = new THREE.Mesh(
              new THREE.SphereGeometry(0.09, 10, 8),
              new THREE.MeshBasicMaterial({ color: '#e2e8f0', transparent: true, opacity: 0.35 })
            );
            root.add(puff);
            camState.sparks.push({
              mesh: puff,
              origin: [0, tubeLift + 1.1, 0],
              vx: Math.sin(i * 2.1) * 0.18,
              vy: 1.35 + (i % 3) * 0.2,
              vz: Math.cos(i * 1.7) * 0.18,
              phase: (i * 0.13) % 1,
              speed: 0.65,
              gravity: false,
              isSmoke: true
            });
          }
        }
      }

      // Thermometer in Tube
      const thermo = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.7, 14), glassMat);
      thermo.position.set(0.1, tubeLift + 1.4, 0);
      root.add(thermo);
      const mercuryH = Math.min(1.6, 0.4 + ((tempC - 20) / 60) * 1.1);
      const mercury = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, mercuryH, 12), new THREE.MeshStandardMaterial({ color: '#ef4444' }));
      mercury.position.set(0.1, tubeLift + 0.15 + mercuryH / 2, 0);
      root.add(mercury);

      // 4. Alcohol Lamp under Test Tube
      const lampBody = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.5, 0.52, 24), glassMat);
      lampBody.position.set(0, -1.65, 0);
      root.add(lampBody);
      const lampWick = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.16, 14), stainlessMat);
      lampWick.position.set(0, -1.32, 0);
      root.add(lampWick);

      if (burnerOn && burnerIntensity > 0) {
        const scaleF = 0.6 + (burnerIntensity / 100) * 0.8;
        const flOuter = new THREE.Mesh(
          new THREE.SphereGeometry(1, 16, 12),
          new THREE.MeshStandardMaterial({ color: '#f97316', emissive: '#ea580c', emissiveIntensity: 1.6, transparent: true, opacity: 0.88 })
        );
        flOuter.position.set(0, -1.02, 0);
        flOuter.scale.set(0.13 * scaleF, 0.28 * scaleF, 0.13 * scaleF);
        root.add(flOuter);
        camState.flames.push({ mesh: flOuter, baseScale: [0.13 * scaleF, 0.28 * scaleF, 0.13 * scaleF] });

        const fireLight = new THREE.PointLight('#fb923c', 2.2, 5);
        fireLight.position.set(0, -0.9, 0.3);
        root.add(fireLight);
      }

      // 5. Bunsen Burner (Right) for Flame Color Test
      const bunsenBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.48, 0.24, 24), darkIronMat);
      bunsenBase.position.set(2.1, -1.79, 0);
      root.add(bunsenBase);
      const bunsenTube = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 1.35, 20), stainlessMat);
      bunsenTube.position.set(2.1, -1.0, 0);
      root.add(bunsenTube);

      if (flameTestOn) {
        const fCol = metal.flameColor || '#38bdf8';
        const bFlame = new THREE.Mesh(
          new THREE.SphereGeometry(1, 18, 14),
          new THREE.MeshStandardMaterial({ color: fCol, emissive: fCol, emissiveIntensity: 1.9, transparent: true, opacity: 0.9 })
        );
        bFlame.position.set(2.1, -0.05, 0);
        bFlame.scale.set(0.15, 0.42, 0.15);
        root.add(bFlame);
        camState.flames.push({ mesh: bFlame, baseScale: [0.15, 0.42, 0.15] });

        const bLight = new THREE.PointLight(fCol, 3.0, 6);
        bLight.position.set(2.1, 0.0, 0.35);
        root.add(bLight);

        // Inoculating Loop Wire holding Metal
        const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.2, 10), stainlessMat);
        wire.position.set(2.7, -0.1, 0);
        wire.rotation.z = Math.PI / 2.2;
        root.add(wire);
      }

      // 6. Safety Goggles (Front Right)
      [-0.22, 0.22].forEach(gx => {
        const lens = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.22, 0.08), glassMat);
        lens.position.set(3.25 + gx, -1.8, 0.65);
        lens.rotation.x = -0.3;
        root.add(lens);
      });

      // Callout Annotations
      camState.callouts = [
        { label: `Ống nghiệm • 10 mL nước`, pos: [-0.25, 0.35, 0.2] },
        { label: `Nhiệt kế (${tempC.toFixed(1)}°C)`, pos: [0.22, 1.85, 0] },
        { label: `Kim loại ngâm trong dầu`, pos: [-2.2, -0.78, 0.1] },
        { label: `Đèn cồn`, pos: [0, -1.2, 0.35] },
        { label: `Đèn đốt thử màu ngọn lửa`, pos: [2.1, -0.25, 0.2] }
      ];
    } else if (mode === 'molecule') {
      camState.fit = 7.2;
      const { atoms = [], bonds = [] } = moleculeState;

      atoms.forEach(at => {
        const sphere = new THREE.Mesh(
          new THREE.SphereGeometry(at.r || 0.38, 28, 20),
          new THREE.MeshStandardMaterial({ color: at.color || '#38bdf8', roughness: 0.22, metalness: 0.15 })
        );
        sphere.position.set(at.pos[0], at.pos[1], at.pos[2]);
        root.add(sphere);
      });

      const bondMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.4, roughness: 0.3 });
      bonds.forEach(([i, j, order = 1]) => {
        const a = atoms[i]?.pos;
        const b = atoms[j]?.pos;
        if (!a || !b) return;
        const pA = new THREE.Vector3(...a);
        const pB = new THREE.Vector3(...b);
        const dir = pB.clone().sub(pA);
        const len = dir.length();
        const mid = pA.clone().add(pB).multiplyScalar(0.5);
        for (let k = 0; k < order; k++) {
          const offset = (k - (order - 1) / 2) * 0.14;
          const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, len, 14), bondMat);
          cyl.position.set(mid.x, mid.y + offset, mid.z + offset * 0.5);
          cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
          root.add(cyl);
        }
      });
    } else if (mode === 'periodic') {
      camState.fit = 9.2;
      const { shells = [2, 8, 1], color = '#38bdf8', z = 11 } = periodicState;

      const nucleonCount = Math.min(26, Math.max(2, z));
      const protonMat = new THREE.MeshStandardMaterial({ color: '#ef4444', emissive: '#991b1b', emissiveIntensity: 0.45, roughness: 0.25 });
      const neutronMat = new THREE.MeshStandardMaterial({ color: '#94a3b8', roughness: 0.35 });
      for (let i = 0; i < nucleonCount; i++) {
        const phi = Math.acos(1 - (2 * (i + 0.5)) / nucleonCount);
        const theta = Math.PI * (1 + Math.sqrt(5)) * i;
        const r = nucleonCount <= 4 ? 0.14 : 0.28;
        const nuc = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), i % 2 === 0 ? protonMat : neutronMat);
        nuc.position.set(r * Math.sin(phi) * Math.cos(theta), r * Math.sin(phi) * Math.sin(theta), r * Math.cos(phi));
        root.add(nuc);
      }

      const electronMat = new THREE.MeshStandardMaterial({
        color: color || '#38bdf8',
        emissive: color || '#38bdf8',
        emissiveIntensity: 1.15,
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
  }, [mode, titrationState, reactionState, periodicState, alkaliState, moleculeState]);

  const handleZoom = (factor) => {
    if (!sceneRef.current) return;
    const cs = sceneRef.current.camState;
    cs.zoom = Math.max(0.55, Math.min(1.9, cs.zoom * factor));
  };

  const handleResetView = () => {
    if (!sceneRef.current) return;
    const cs = sceneRef.current.camState;
    cs.rx = 0.22;
    cs.ry = -0.18;
    cs.zoom = 1;
  };

  if (webglError) {
    return (
      <div style={{ padding: '24px', borderRadius: '14px', backgroundColor: '#0f172a', color: '#e2e8f0', textAlign: 'center', fontSize: '13px' }}>
        Trình duyệt hiện tại không hỗ trợ WebGL 3D. Vui lòng chuyển sang chế độ 2D.
      </div>
    );
  }

  const handleDragOver = (e) => {
    if (!onDropChemical) return;
    e.preventDefault();
    if (!isDragOver) setIsDragOver(true);
  };

  const handleDragLeave = () => {
    if (isDragOver) setIsDragOver(false);
  };

  const handleDrop = (e) => {
    if (!onDropChemical) return;
    e.preventDefault();
    setIsDragOver(false);
    const payload = e.dataTransfer?.getData('text/plain');
    if (payload) onDropChemical(payload);
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      style={{
        position: 'relative',
        borderRadius: '14px',
        overflow: 'hidden',
        border: isDragOver ? '2.5px dashed #38bdf8' : '1.5px solid #cbd5e1',
        backgroundColor: '#1e293b'
      }}
    >
      <div ref={mountRef} style={{ width: '100%', height, touchAction: 'none' }} />

      {isDragOver && (
        <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(2, 132, 199, 0.22)', display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none', zIndex: 20 }}>
          <div style={{ padding: '10px 18px', borderRadius: '12px', backgroundColor: 'rgba(15,23,42,0.9)', color: '#38bdf8', fontWeight: '900', fontSize: '14px', border: '1.5px solid #38bdf8' }}>
            🧪 Thả hóa chất vào ống nghiệm 3D!
          </div>
        </div>
      )}

      {/* 3D CALLOUT LABELS (ASTRA AI STYLE) */}
      {showCallouts && mode === 'alkali_flame' && (
        <div ref={calloutsContainerRef} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
          {[0, 1, 2, 3, 4].map(idx => (
            <div
              key={idx}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                display: 'none',
                padding: '3px 9px',
                borderRadius: '999px',
                backgroundColor: 'rgba(15, 23, 42, 0.82)',
                border: '1px solid rgba(255, 255, 255, 0.25)',
                color: '#f8fafc',
                fontSize: '11px',
                fontWeight: '700',
                whiteSpace: 'nowrap',
                backdropFilter: 'blur(4px)',
                boxShadow: '0 2px 8px rgba(0,0,0,0.35)'
              }}
            >
              {idx === 0 ? 'Ống nghiệm • 10 mL nước' : idx === 1 ? `Nhiệt kế (${(alkaliState.tempC ?? 20).toFixed(1)}°C)` : idx === 2 ? 'Kim loại ngâm trong dầu' : idx === 3 ? 'Đèn cồn' : 'Đèn đốt thử màu ngọn lửa'}
            </div>
          ))}
        </div>
      )}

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
        <span style={{ fontSize: '11px', color: '#ffffff', backgroundColor: 'rgba(15,23,42,0.72)', padding: '3px 8px', borderRadius: '6px' }}>
          🖱️ Kéo chuột / Vuốt để xoay quanh bàn thí nghiệm • Cuộn để phóng to/thu nhỏ
        </span>
        <span style={{ fontSize: '11px', fontWeight: '800', color: '#38bdf8', backgroundColor: 'rgba(15,23,42,0.78)', padding: '3px 8px', borderRadius: '6px' }}>
          Phòng Lab Thực Tế 3D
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
