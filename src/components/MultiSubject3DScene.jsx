import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RotateCw, ZoomIn, ZoomOut, RefreshCw } from 'lucide-react';

const createLcdCanvas = (line1, line2, accent = '#38bdf8') => {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 248, 120);
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(line1, 128, 42);
  ctx.fillStyle = accent;
  ctx.font = 'bold 38px monospace';
  ctx.fillText(line2, 128, 94);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

export default function MultiSubject3DScene({ sceneType, params = {}, height = '440px' }) {
  const mountRef = useRef(null);
  const ctxRef = useRef(null);
  const [autoSpin, setAutoSpin] = useState(false);
  const autoSpinRef = useRef(false);
  const [webglError, setWebglError] = useState(false);
  const paramsRef = useRef({ sceneType, params });
  paramsRef.current = { sceneType, params };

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
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0f172a');
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmrem.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    const root = new THREE.Group();
    scene.add(root);

    scene.add(new THREE.HemisphereLight('#ffffff', '#334155', 0.8));
    const dir = new THREE.DirectionalLight('#ffffff', 1.3);
    dir.position.set(5, 8, 6);
    dir.castShadow = true;
    scene.add(dir);

    const camState = {
      rx: 0.25,
      ry: -0.2,
      zoom: 1,
      fit: 8.5,
      pendulumPivot: null,
      dnaGroup: null,
      lastKey: ''
    };
    ctxRef.current = { renderer, scene, camera, root, camState };

    const ptr = new Map();
    let prevPinch = 0;
    const dom = renderer.domElement;
    dom.style.width = '100%';
    dom.style.height = '100%';
    dom.style.display = 'block';
    dom.style.cursor = 'grab';

    const onDown = (e) => {
      dom.setPointerCapture(e.pointerId);
      ptr.set(e.pointerId, [e.clientX, e.clientY]);
      prevPinch = 0;
    };
    const onMove = (e) => {
      const p = ptr.get(e.pointerId);
      if (!p) return;
      const n = [e.clientX, e.clientY];
      ptr.set(e.pointerId, n);
      if (ptr.size === 1) {
        camState.ry += (n[0] - p[0]) * 0.01;
        camState.rx = Math.max(-0.9, Math.min(1.15, camState.rx + (n[1] - p[1]) * 0.008));
      } else if (ptr.size >= 2) {
        const [a, b] = [...ptr.values()];
        const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (prevPinch > 0) camState.zoom = Math.max(0.55, Math.min(1.9, camState.zoom * (prevPinch / d)));
        prevPinch = d;
      }
    };
    const onUp = (e) => { ptr.delete(e.pointerId); prevPinch = 0; };
    const onWheel = (e) => {
      e.preventDefault();
      camState.zoom = Math.max(0.55, Math.min(1.9, camState.zoom * (e.deltaY > 0 ? 1.08 : 0.92)));
    };

    dom.addEventListener('pointerdown', onDown);
    dom.addEventListener('pointermove', onMove);
    dom.addEventListener('pointerup', onUp);
    dom.addEventListener('pointercancel', onUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    let animId = 0;
    let lastT = performance.now();
    const animate = (now) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;

      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0 && (dom.width !== Math.floor(w * renderer.getPixelRatio()) || dom.height !== Math.floor(h * renderer.getPixelRatio()))) {
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      }

      if (autoSpinRef.current) camState.ry += dt * 0.5;
      const st = paramsRef.current;
      const isCenter = ['dna', 'cell', 'mitosis', 'geometry'].includes(st.sceneType);
      root.rotation.set(isCenter ? camState.rx : 0, camState.ry, 0);

      const d = camState.fit * camState.zoom * Math.max(1, 1.05 / Math.max(0.5, camera.aspect));
      const el = isCenter ? 0.15 : Math.max(0.02, Math.min(1.1, camState.rx));
      camera.position.set(0, Math.sin(el) * d, Math.cos(el) * d);
      camera.lookAt(0, isCenter ? 0 : -0.15, 0);

      if (st.sceneType === 'pendulum' && camState.pendulumPivot) {
        const l = Number(st.params.length || 1.0);
        const g = Number(st.params.gravity || 9.8);
        const amp = ((Number(st.params.amplitude || 15) * Math.PI) / 180);
        const omega = Math.sqrt(g / l);
        const playing = st.params.isPlaying !== false;
        if (playing) {
          camState.pendulumPivot.rotation.z = amp * Math.cos(omega * (now / 1000));
        }
      }

      if (st.sceneType === 'dna' && camState.dnaGroup) {
        camState.dnaGroup.rotation.y += dt * 0.45;
      }

      renderer.render(scene, camera);
    };
    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener('pointerdown', onDown);
      dom.removeEventListener('pointermove', onMove);
      dom.removeEventListener('pointerup', onUp);
      dom.removeEventListener('pointercancel', onUp);
      dom.removeEventListener('wheel', onWheel);
      envTex.dispose();
      roomEnv.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, []);

  useEffect(() => {
    const ctx = ctxRef.current;
    if (!ctx) return;
    const { scene, root, camState } = ctx;
    const key = JSON.stringify({ sceneType, params });
    if (key === camState.lastKey) return;
    camState.lastKey = key;

    while (root.children.length > 0) root.remove(root.children[0]);
    camState.pendulumPivot = null;
    camState.dnaGroup = null;

    const metalMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.85, roughness: 0.2 });
    const darkMat = new THREE.MeshStandardMaterial({ color: '#1e293b', metalness: 0.5, roughness: 0.4 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: '#dbeafe', transparent: true, opacity: 0.28, roughness: 0.06, clearcoat: 1, side: THREE.DoubleSide });

    scene.background = new THREE.Color(['pendulum', 'ohm', 'optics', 'logic'].includes(sceneType) ? '#1e293b' : '#0b1528');

    const addBench = () => {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.24, 4.4), new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.4 }));
      bench.position.set(0, -1.9, 0);
      root.add(bench);
    };

    if (sceneType === 'pendulum') {
      camState.fit = 7.8;
      addBench();
      const l = Number(params.length || 1.0);
      const wireLen = 1.1 + l * 0.9;

      const base = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 1.4), darkMat);
      base.position.set(0, -1.72, 0);
      root.add(base);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.6, 18), metalMat);
      pole.position.set(-0.9, 0.08, 0);
      root.add(pole);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.1, 14), metalMat);
      arm.rotation.z = Math.PI / 2;
      arm.position.set(-0.35, 1.85, 0);
      root.add(arm);

      const pivot = new THREE.Group();
      pivot.position.set(0.15, 1.85, 0);
      root.add(pivot);
      camState.pendulumPivot = pivot;

      const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, wireLen, 10), metalMat);
      wire.position.set(0, -wireLen / 2, 0);
      pivot.add(wire);

      const bob = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 18), new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.85, roughness: 0.2 }));
      bob.position.set(0, -wireLen, 0);
      pivot.add(bob);
    } else if (sceneType === 'ohm') {
      camState.fit = 7.4;
      addBench();
      const U = Number(params.voltage || 12);
      const R = Number(params.resistance || 12);
      const I = U / Math.max(0.1, R);

      // Breadboard
      const board = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.16, 2.8), new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.5 }));
      board.position.set(0, -1.7, 0);
      root.add(board);

      // Power Supply + LCD Display
      const psu = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.9, 0.9), darkMat);
      psu.position.set(-1.5, -1.18, -0.5);
      root.add(psu);
      const lcd = new THREE.Mesh(
        new THREE.PlaneGeometry(1.4, 0.72),
        new THREE.MeshBasicMaterial({ map: createLcdCanvas(`U=${U}V | R=${R}Ω`, `${I.toFixed(2)} A`, '#38bdf8') })
      );
      lcd.position.set(0, -0.45, -1.2);
      root.add(lcd);

      // Resistor Block
      const resBox = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.35, 0.45), new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.3 }));
      resBox.position.set(0, -1.45, 0.65);
      root.add(resBox);

      // Glowing Light Bulb (Brightness proportional to I)
      const bulbBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.25, 20), metalMat);
      bulbBase.position.set(1.5, -1.5, 0.3);
      root.add(bulbBase);
      const intensity = Math.min(2.5, I * 0.8);
      const bulbGlass = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 24, 18),
        new THREE.MeshStandardMaterial({ color: '#fef08a', emissive: '#facc15', emissiveIntensity: intensity, transparent: true, opacity: 0.85 })
      );
      bulbGlass.position.set(1.5, -1.12, 0.3);
      root.add(bulbGlass);

      // Circuit Wires
      const wireMat = new THREE.MeshStandardMaterial({ color: '#ef4444', roughness: 0.4 });
      [
        [[-1.5, -1.58, 0], [-1.5, -1.58, 0.65]],
        [[-1.5, -1.58, 0.65], [1.5, -1.58, 0.65]],
        [[1.5, -1.58, 0.65], [1.5, -1.58, -0.5]],
        [[1.5, -1.58, -0.5], [-1.5, -1.58, -0.5]]
      ].forEach(([a, b]) => {
        const pA = new THREE.Vector3(...a), pB = new THREE.Vector3(...b);
        const diff = pB.clone().sub(pA);
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, diff.length(), 10), wireMat);
        w.position.copy(pA.clone().add(pB).multiplyScalar(0.5));
        w.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), diff.normalize());
        root.add(w);
      });
    } else if (sceneType === 'optics') {
      camState.fit = 8.4;
      addBench();
      const isConverging = params.lensType !== 'diverging';
      const dObj = Number(params.objectDist || 2.2);
      const f = Number(params.focalLength || 1.2);

      // Optical Rail
      const rail = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.12, 0.4), metalMat);
      rail.position.set(0, -1.72, 0);
      root.add(rail);

      // Lens at x = 0
      const lens = new THREE.Mesh(
        new THREE.SphereGeometry(0.9, 28, 20),
        glassMat
      );
      lens.scale.set(isConverging ? 0.22 : 0.12, 1.0, 1.0);
      lens.position.set(0, -0.55, 0);
      root.add(lens);

      // Light Source (Candle/Lamp) at -dObj
      const obj = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.9, 16), new THREE.MeshStandardMaterial({ color: '#ef4444' }));
      obj.position.set(-dObj, -1.2, 0);
      root.add(obj);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.25, 14), new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#f59e0b', emissiveIntensity: 1.4 }));
      tip.position.set(-dObj, -0.62, 0);
      root.add(tip);

      // Image Screen
      const imgD = isConverging && dObj > f ? Math.min(3.1, (dObj * f) / (dObj - f)) : 2.6;
      const screen = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.7, 1.4), new THREE.MeshStandardMaterial({ color: '#f8fafc' }));
      screen.position.set(imgD, -0.8, 0);
      root.add(screen);

      // 3 Light Rays
      const rayMat = new THREE.MeshBasicMaterial({ color: '#facc15' });
      const drawRay = (a, b) => {
        const pA = new THREE.Vector3(...a), pB = new THREE.Vector3(...b);
        const diff = pB.clone().sub(pA);
        const r = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, diff.length(), 8), rayMat);
        r.position.copy(pA.clone().add(pB).multiplyScalar(0.5));
        r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), diff.normalize());
        root.add(r);
      };
      const objTop = [-dObj, -0.55, 0];
      const imgY = isConverging && dObj > f ? -0.55 - (imgD / dObj) * 0.45 : -0.15;
      drawRay(objTop, [0, -0.55, 0]);
      drawRay([0, -0.55, 0], [imgD, imgY, 0]);
      drawRay(objTop, [0, -0.2, 0]);
      drawRay([0, -0.2, 0], [imgD, isConverging ? imgY : 0.15, 0]);
    } else if (sceneType === 'dna') {
      camState.fit = 8.2;
      const g = new THREE.Group();
      root.add(g);
      camState.dnaGroup = g;

      const pairColors = [
        ['#ef4444', '#38bdf8'], // A - T
        ['#22c55e', '#facc15']  // G - C
      ];
      for (let i = -8; i <= 8; i++) {
        const y = i * 0.28;
        const ang = i * 0.48;
        const r = 1.05;
        const x1 = Math.cos(ang) * r, z1 = Math.sin(ang) * r;
        const x2 = -x1, z2 = -z1;

        const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.4 }));
        b1.position.set(x1, y, z1);
        g.add(b1);

        const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.4 }));
        b2.position.set(x2, y, z2);
        g.add(b2);

        const [c1, c2] = pairColors[Math.abs(i) % 2];
        const pA = new THREE.Vector3(x1, y, z1), pB = new THREE.Vector3(x2, y, z2);
        const mid = new THREE.Vector3(0, y, 0);
        const addHalf = (start, end, col) => {
          const d = end.clone().sub(start);
          const m = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, d.length(), 10), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.25 }));
          m.position.copy(start.clone().add(end).multiplyScalar(0.5));
          m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
          g.add(m);
        };
        addHalf(pA, mid, c1);
        addHalf(mid, pB, c2);
      }
    } else if (sceneType === 'cell') {
      camState.fit = 6.8;
      const isPlant = params.cellType === 'plant';
      const mem = new THREE.Mesh(
        isPlant ? new THREE.BoxGeometry(3.2, 2.4, 2.4) : new THREE.SphereGeometry(1.75, 32, 24),
        new THREE.MeshPhysicalMaterial({ color: isPlant ? '#22c55e' : '#38bdf8', transparent: true, opacity: 0.22, roughness: 0.1, side: THREE.DoubleSide })
      );
      root.add(mem);

      // Nucleus
      const nuc = new THREE.Mesh(new THREE.SphereGeometry(0.58, 24, 18), new THREE.MeshStandardMaterial({ color: '#7c3aed', roughness: 0.3 }));
      nuc.position.set(0, 0.1, 0);
      root.add(nuc);

      // Mitochondria
      [[-0.85, -0.45, 0.5], [0.9, 0.55, -0.4]].forEach(([x, y, z]) => {
        const mito = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.35, 8, 14), new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.35 }));
        mito.position.set(x, y, z);
        mito.rotation.z = 0.8;
        root.add(mito);
      });

      // Chloroplasts for Plant Cell
      if (isPlant) {
        [[0.9, -0.6, 0.5], [-0.95, 0.55, -0.45], [0.2, -0.75, -0.5]].forEach(([x, y, z]) => {
          const chl = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), new THREE.MeshStandardMaterial({ color: '#16a34a', roughness: 0.3 }));
          chl.scale.set(1.4, 0.7, 0.9);
          chl.position.set(x, y, z);
          root.add(chl);
        });
      }
    } else if (sceneType === 'mitosis') {
      camState.fit = 6.8;
      const phase = params.phase || 'metaphase';
      const sep = phase === 'anaphase' ? 0.95 : phase === 'telophase' ? 1.25 : 0;

      if (phase === 'telophase') {
        [-1.0, 1.0].forEach(x => {
          const c = new THREE.Mesh(new THREE.SphereGeometry(1.15, 24, 18), glassMat);
          c.position.set(x, 0, 0);
          root.add(c);
        });
      } else {
        const cell = new THREE.Mesh(new THREE.SphereGeometry(1.65, 28, 20), glassMat);
        if (phase === 'anaphase') cell.scale.set(1.35, 0.9, 0.9);
        root.add(cell);
      }

      [-0.5, 0, 0.5].forEach((yOff) => {
        if (phase === 'interphase') {
          const chr = new THREE.Mesh(new THREE.TorusKnotGeometry(0.28, 0.05, 32, 8), new THREE.MeshStandardMaterial({ color: '#ec4899' }));
          chr.position.set(0, yOff * 0.4, 0);
          root.add(chr);
        } else {
          [-1, 1].forEach(dirSide => {
            const chr = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.38, 6, 12), new THREE.MeshStandardMaterial({ color: dirSide > 0 ? '#ef4444' : '#38bdf8' }));
            chr.position.set(dirSide * (0.1 + sep), yOff, 0);
            if (phase === 'prophase') chr.rotation.z = yOff + 0.5;
            root.add(chr);
          });
        }
      });
    } else if (sceneType === 'geometry') {
      camState.fit = 6.8;
      const shape = params.shape || 'cone';
      const sScale = Number(params.scale || 1);
      const mat = new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.25, metalness: 0.25, transparent: true, opacity: 0.86 });

      let geo;
      if (shape === 'cone') geo = new THREE.ConeGeometry(1.3 * sScale, 2.5 * sScale, 36);
      else if (shape === 'cylinder') geo = new THREE.CylinderGeometry(1.1 * sScale, 1.1 * sScale, 2.3 * sScale, 36);
      else if (shape === 'pyramid') geo = new THREE.ConeGeometry(1.4 * sScale, 2.5 * sScale, 4);
      else geo = new THREE.SphereGeometry(1.35 * sScale, 32, 24);

      const m = new THREE.Mesh(geo, mat);
      root.add(m);
      const wire = new THREE.LineSegments(new THREE.WireframeGeometry(geo), new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.4 }));
      root.add(wire);
    } else if (sceneType === 'logic') {
      camState.fit = 7.2;
      addBench();
      const inA = Boolean(params.inA);
      const inB = Boolean(params.inB);
      const gate = params.gate || 'AND';
      const out = gate === 'AND' ? (inA && inB) : gate === 'OR' ? (inA || inB) : gate === 'XOR' ? (inA !== inB) : !(inA && inB);

      const pcb = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.14, 2.8), new THREE.MeshStandardMaterial({ color: '#065f46', roughness: 0.45 }));
      pcb.position.set(0, -1.7, 0);
      root.add(pcb);

      [
        { z: -0.6, val: inA, x: -1.6 },
        { z: 0.6, val: inB, x: -1.6 }
      ].forEach(sw => {
        const box = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.25, 0.5), darkMat);
        box.position.set(sw.x, -1.5, sw.z);
        root.add(box);
        const led = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), new THREE.MeshStandardMaterial({ color: sw.val ? '#22c55e' : '#ef4444', emissive: sw.val ? '#22c55e' : '#000000', emissiveIntensity: 1.2 }));
        led.position.set(sw.x, -1.3, sw.z);
        root.add(led);
      });

      const chip = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.35, 1.1), darkMat);
      chip.position.set(0, -1.45, 0);
      root.add(chip);
      const chipLbl = new THREE.Mesh(
        new THREE.PlaneGeometry(1.0, 0.5),
        new THREE.MeshBasicMaterial({ map: createLcdCanvas(`CỔNG ${gate}`, out ? 'OUT = 1' : 'OUT = 0', out ? '#22c55e' : '#ef4444') })
      );
      chipLbl.position.set(0, -0.8, -0.9);
      root.add(chipLbl);

      const outLed = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 24, 18),
        new THREE.MeshStandardMaterial({ color: out ? '#22c55e' : '#475569', emissive: out ? '#22c55e' : '#000000', emissiveIntensity: 1.8 })
      );
      outLed.position.set(1.6, -1.3, 0);
      root.add(outLed);
    }
  }, [sceneType, params]);

  if (webglError) {
    return <div style={{ padding: '24px', backgroundColor: '#0f172a', color: '#ffffff', borderRadius: '14px' }}>Trình duyệt không hỗ trợ WebGL 3D.</div>;
  }

  return (
    <div style={{ position: 'relative', borderRadius: '14px', overflow: 'hidden', border: '1.5px solid #334155', backgroundColor: '#0f172a' }}>
      <div ref={mountRef} style={{ width: '100%', height, touchAction: 'none' }} />
      <div style={{ position: 'absolute', top: '10px', right: '10px', display: 'flex', gap: '6px' }}>
        <button type="button" onClick={() => setAutoSpin(s => !s)} style={btnCss(autoSpin ? '#0284c7' : 'rgba(15,23,42,0.78)')}>
          <RotateCw size={14} /> {autoSpin ? 'Đang xoay' : 'Xoay 360°'}
        </button>
        <button type="button" onClick={() => { if (ctxRef.current) ctxRef.current.camState.zoom = Math.max(0.55, ctxRef.current.camState.zoom * 0.85); }} style={btnCss('rgba(15,23,42,0.78)')}><ZoomIn size={14} /></button>
        <button type="button" onClick={() => { if (ctxRef.current) ctxRef.current.camState.zoom = Math.min(1.9, ctxRef.current.camState.zoom * 1.18); }} style={btnCss('rgba(15,23,42,0.78)')}><ZoomOut size={14} /></button>
        <button type="button" onClick={() => { if (ctxRef.current) { ctxRef.current.camState.rx = 0.25; ctxRef.current.camState.ry = -0.2; ctxRef.current.camState.zoom = 1; } }} style={btnCss('rgba(15,23,42,0.78)')}><RefreshCw size={14} /></button>
      </div>
    </div>
  );
}

const btnCss = (bg) => ({
  display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '5px 9px', borderRadius: '8px',
  border: '1px solid rgba(148,163,184,0.35)', backgroundColor: bg, color: '#ffffff', fontSize: '11.5px', fontWeight: '700', cursor: 'pointer'
});
