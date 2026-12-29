import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RotateCw, ZoomIn, ZoomOut, RefreshCw, Tag } from 'lucide-react';

export const disposeObject3D = (object) => {
  if (!object) return;
  object.traverse((child) => {
    if (child.geometry && typeof child.geometry.dispose === 'function') {
      child.geometry.dispose();
    }
    if (child.material) {
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      mats.forEach((m) => {
        if (!m) return;
        ['map', 'alphaMap', 'emissiveMap', 'roughnessMap', 'metalnessMap', 'normalMap'].forEach((k) => {
          if (m[k] && typeof m[k].dispose === 'function') m[k].dispose();
        });
        if (typeof m.dispose === 'function') m.dispose();
      });
    }
  });
};

export default function UniversalThreeEngine({
  sceneBuilder,
  sceneType,
  params = {},
  height = '440px',
  enableBloom = true,
  showCallouts: defaultShowCallouts = true,
  onObjectClick,
  onDropPayload,
  dropHint = 'Thả vật dụng / hóa chất vào đây'
}) {
  const mountRef = useRef(null);
  const calloutsDomRef = useRef(null);
  const ctxRef = useRef(null);
  const [autoSpin, setAutoSpin] = useState(false);
  const autoSpinRef = useRef(false);
  const [showCallouts, setShowCallouts] = useState(defaultShowCallouts);
  const showCalloutsRef = useRef(defaultShowCallouts);
  const [calloutMeta, setCalloutMeta] = useState([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [webglError, setWebglError] = useState(false);

  const liveRef = useRef({ sceneBuilder, sceneType, params, onObjectClick });
  liveRef.current = { sceneBuilder, sceneType, params, onObjectClick };

  useEffect(() => {
    autoSpinRef.current = autoSpin;
  }, [autoSpin]);

  useEffect(() => {
    showCalloutsRef.current = showCallouts;
  }, [showCallouts]);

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
    scene.background = new THREE.Color('#0f172a');

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmrem.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 120);
    const root = new THREE.Group();
    scene.add(root);

    scene.add(new THREE.HemisphereLight('#ffffff', '#334155', 0.85));
    const dirLight = new THREE.DirectionalLight('#ffffff', 1.3);
    dirLight.position.set(5, 9, 6);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.set(1024, 1024);
    scene.add(dirLight);

    const fillLight = new THREE.DirectionalLight('#bae6fd', 0.45);
    fillLight.position.set(-5, 4, -4);
    scene.add(fillLight);

    let composer = null;
    let bloomPass = null;
    if (enableBloom) {
      try {
        composer = new EffectComposer(renderer);
        composer.addPass(new RenderPass(scene, camera));
        bloomPass = new UnrealBloomPass(new THREE.Vector2(600, 440), 0.28, 0.4, 0.84);
        composer.addPass(bloomPass);
        composer.addPass(new OutputPass());
      } catch {
        composer = null;
      }
    }

    const runtime = {
      rx: 0.24,
      ry: -0.2,
      zoom: 1,
      fit: 8.2,
      centerRotate: false,
      lookAtY: -0.15,
      callouts: [],
      custom: {},
      lastKey: ''
    };

    ctxRef.current = { renderer, composer, bloomPass, scene, camera, root, runtime, pmrem, roomEnv, envTex };

    const dom = renderer.domElement;
    dom.style.width = '100%';
    dom.style.height = '100%';
    dom.style.display = 'block';
    dom.style.cursor = 'grab';

    const ptr = new Map();
    let prevPinch = 0;
    let downPos = null;
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    const onDown = (e) => {
      dom.setPointerCapture(e.pointerId);
      ptr.set(e.pointerId, [e.clientX, e.clientY]);
      if (ptr.size === 1) downPos = [e.clientX, e.clientY];
      prevPinch = 0;
    };

    const onMove = (e) => {
      const p = ptr.get(e.pointerId);
      if (!p) return;
      const n = [e.clientX, e.clientY];
      ptr.set(e.pointerId, n);
      if (ptr.size === 1) {
        runtime.ry += (n[0] - p[0]) * 0.0095;
        runtime.rx = Math.max(-1.05, Math.min(1.18, runtime.rx + (n[1] - p[1]) * 0.008));
      } else if (ptr.size >= 2) {
        const [a, b] = [...ptr.values()];
        const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (prevPinch > 0) {
          runtime.zoom = Math.max(0.5, Math.min(2.0, runtime.zoom * (prevPinch / d)));
        }
        prevPinch = d;
      }
    };

    const onUp = (e) => {
      const wasClick = downPos && ptr.size === 1 && Math.hypot(e.clientX - downPos[0], e.clientY - downPos[1]) < 6;
      ptr.delete(e.pointerId);
      prevPinch = 0;
      downPos = null;

      if (wasClick && typeof liveRef.current.onObjectClick === 'function') {
        const rect = dom.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
          raycaster.setFromCamera(ndc, camera);
          const hits = raycaster.intersectObjects(root.children, true);
          for (const h of hits) {
            let obj = h.object;
            while (obj && obj !== root) {
              if (obj.userData && obj.userData.interactiveId) {
                liveRef.current.onObjectClick(obj.userData);
                return;
              }
              obj = obj.parent;
            }
          }
        }
      }
    };

    const onWheel = (e) => {
      e.preventDefault();
      runtime.zoom = Math.max(0.5, Math.min(2.0, runtime.zoom * (e.deltaY > 0 ? 1.08 : 0.92)));
    };

    dom.addEventListener('pointerdown', onDown);
    dom.addEventListener('pointermove', onMove);
    dom.addEventListener('pointerup', onUp);
    dom.addEventListener('pointercancel', onUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    let animId = 0;
    let lastT = performance.now();
    const projVec = new THREE.Vector3();

    const animate = (now) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;

      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        const dpr = renderer.getPixelRatio();
        const targetW = Math.floor(w * dpr);
        const targetH = Math.floor(h * dpr);
        if (dom.width !== targetW || dom.height !== targetH) {
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          if (composer) composer.setSize(w, h);
          if (bloomPass) bloomPass.setSize(w, h);
        }
      }

      if (autoSpinRef.current) {
        runtime.ry += dt * 0.48;
      }

      root.rotation.set(runtime.centerRotate ? runtime.rx : 0, runtime.ry, 0);
      const d = runtime.fit * runtime.zoom * Math.max(1, 1.04 / Math.max(0.5, camera.aspect));
      const el = runtime.centerRotate ? 0.14 : Math.max(0.02, Math.min(1.12, runtime.rx));
      camera.position.set(0, Math.sin(el) * d, Math.cos(el) * d);
      camera.lookAt(0, runtime.lookAtY, 0);

      const { sceneBuilder: builder, sceneType: st, params: pr } = liveRef.current;
      if (builder && typeof builder.animate === 'function') {
        builder.animate(runtime, now, dt, st, pr);
      }

      if (composer) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }

      if (calloutsDomRef.current && showCalloutsRef.current && runtime.callouts.length > 0 && w > 0 && h > 0) {
        const els = calloutsDomRef.current.children;
        root.updateMatrixWorld();
        runtime.callouts.forEach((co, idx) => {
          const domEl = els[idx];
          if (!domEl) return;
          projVec.set(co.pos[0], co.pos[1], co.pos[2]);
          projVec.applyMatrix4(root.matrixWorld);
          projVec.project(camera);
          if (projVec.z > 1 || projVec.z < -1) {
            domEl.style.display = 'none';
          } else {
            const x = (projVec.x * 0.5 + 0.5) * w;
            const y = (-projVec.y * 0.5 + 0.5) * h;
            domEl.style.display = 'inline-block';
            domEl.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`;
          }
        });
      }
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener('pointerdown', onDown);
      dom.removeEventListener('pointermove', onMove);
      dom.removeEventListener('pointerup', onUp);
      dom.removeEventListener('pointercancel', onUp);
      dom.removeEventListener('wheel', onWheel);
      disposeObject3D(root);
      while (root.children.length > 0) root.remove(root.children[0]);
      if (composer && typeof composer.dispose === 'function') composer.dispose();
      envTex.dispose();
      roomEnv.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, [enableBloom]);

  // Rebuild Scene on sceneType / params change
  useEffect(() => {
    const ctx = ctxRef.current;
    if (!ctx || !sceneBuilder || typeof sceneBuilder.build !== 'function') return;
    const { scene, root, runtime } = ctx;

    const nextKey = JSON.stringify({ sceneType, params });
    if (nextKey === runtime.lastKey) return;
    runtime.lastKey = nextKey;

    disposeObject3D(root);
    while (root.children.length > 0) root.remove(root.children[0]);
    runtime.callouts = [];
    runtime.custom = {};
    runtime.centerRotate = false;
    runtime.lookAtY = -0.15;
    runtime.fit = 8.2;

    sceneBuilder.build({ THREE, scene, root, runtime, sceneType, params });
    setCalloutMeta(runtime.callouts.map((c, idx) => ({ id: `${idx}-${c.label}`, label: c.label, color: c.color || '#38bdf8' })));
  }, [sceneBuilder, sceneType, params]);

  const handleDragOver = (e) => {
    if (!onDropPayload) return;
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDrop = (e) => {
    if (!onDropPayload) return;
    e.preventDefault();
    setIsDragOver(false);
    const raw = e.dataTransfer.getData('text/plain');
    if (raw) {
      try {
        onDropPayload(JSON.parse(raw));
      } catch {
        onDropPayload(raw);
      }
    }
  };

  if (webglError) {
    return (
      <div style={{ padding: '24px', borderRadius: '14px', backgroundColor: '#0f172a', color: '#e2e8f0', textAlign: 'center', fontSize: '13px' }}>
        Trình duyệt hiện tại không hỗ trợ WebGL 3D. Vui lòng thử trên trình duyệt Chrome/Edge mới nhất.
      </div>
    );
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={handleDrop}
      style={{
        position: 'relative',
        borderRadius: '14px',
        overflow: 'hidden',
        border: isDragOver ? '2.5px dashed #38bdf8' : '1.5px solid #334155',
        backgroundColor: '#0f172a',
        boxShadow: isDragOver ? '0 0 24px rgba(56, 189, 248, 0.45)' : 'none',
        transition: 'border-color 0.15s, box-shadow 0.15s'
      }}
    >
      <div ref={mountRef} style={{ width: '100%', height, touchAction: 'none' }} />

      {/* 3D CALLOUT OVERLAYS */}
      {showCallouts && calloutMeta.length > 0 && (
        <div ref={calloutsDomRef} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
          {calloutMeta.map((co) => (
            <div
              key={co.id}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                display: 'none',
                padding: '3px 9px',
                borderRadius: '999px',
                backgroundColor: 'rgba(15, 23, 42, 0.84)',
                border: `1px solid ${co.color}`,
                color: '#f8fafc',
                fontSize: '11px',
                fontWeight: '700',
                whiteSpace: 'nowrap',
                backdropFilter: 'blur(4px)',
                boxShadow: '0 2px 8px rgba(0,0,0,0.35)'
              }}
            >
              {co.label}
            </div>
          ))}
        </div>
      )}

      {/* DROPZONE OVERLAY */}
      {isDragOver && (
        <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(14, 165, 233, 0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
          <div style={{ padding: '10px 20px', borderRadius: '999px', backgroundColor: 'rgba(15, 23, 42, 0.92)', color: '#38bdf8', fontWeight: '900', fontSize: '14px', border: '1.5px solid #38bdf8' }}>
            {dropHint}
          </div>
        </div>
      )}

      {/* TOOLBAR */}
      <div style={{ position: 'absolute', top: '10px', right: '10px', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
        {calloutMeta.length > 0 && (
          <button
            type="button"
            onClick={() => setShowCallouts(s => !s)}
            title="Bật/Tắt chú thích 3D"
            style={btnCss(showCallouts ? '#0f766e' : 'rgba(15,23,42,0.78)')}
          >
            <Tag size={13} /> Chú thích
          </button>
        )}
        <button
          type="button"
          onClick={() => setAutoSpin(s => !s)}
          title="Tự động xoay 360°"
          style={btnCss(autoSpin ? '#0284c7' : 'rgba(15,23,42,0.78)')}
        >
          <RotateCw size={13} /> {autoSpin ? 'Đang xoay' : 'Xoay 360°'}
        </button>
        <button
          type="button"
          onClick={() => { if (ctxRef.current) ctxRef.current.runtime.zoom = Math.max(0.5, ctxRef.current.runtime.zoom * 0.85); }}
          title="Phóng to"
          style={btnCss('rgba(15,23,42,0.78)')}
        >
          <ZoomIn size={13} />
        </button>
        <button
          type="button"
          onClick={() => { if (ctxRef.current) ctxRef.current.runtime.zoom = Math.min(2.0, ctxRef.current.runtime.zoom * 1.18); }}
          title="Thu nhỏ"
          style={btnCss('rgba(15,23,42,0.78)')}
        >
          <ZoomOut size={13} />
        </button>
        <button
          type="button"
          onClick={() => {
            if (ctxRef.current) {
              ctxRef.current.runtime.rx = 0.24;
              ctxRef.current.runtime.ry = -0.2;
              ctxRef.current.runtime.zoom = 1;
            }
          }}
          title="Góc nhìn mặc định"
          style={btnCss('rgba(15,23,42,0.78)')}
        >
          <RefreshCw size={13} />
        </button>
      </div>

      <div style={{ position: 'absolute', bottom: '8px', left: '10px', right: '10px', display: 'flex', justifyContent: 'space-between', pointerEvents: 'none', gap: '8px', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '11px', color: '#e2e8f0', backgroundColor: 'rgba(15,23,42,0.75)', padding: '3px 8px', borderRadius: '6px' }}>
          🖱️ Kéo để xoay 360° • Cuộn để phóng to{onObjectClick ? ' • Click vào chi tiết để xem thông tin' : ''}
        </span>
        <span style={{ fontSize: '11px', fontWeight: '800', color: '#38bdf8', backgroundColor: 'rgba(15,23,42,0.78)', padding: '3px 8px', borderRadius: '6px' }}>
          Universal 3D Engine
        </span>
      </div>
    </div>
  );
}

const btnCss = (bg) => ({
  display: 'inline-flex',
  alignItems: 'center',
  gap: '4px',
  padding: '5px 9px',
  borderRadius: '8px',
  border: '1px solid rgba(148,163,184,0.35)',
  backgroundColor: bg,
  color: '#ffffff',
  fontSize: '11.5px',
  fontWeight: '700',
  cursor: 'pointer',
  backdropFilter: 'blur(6px)'
});
