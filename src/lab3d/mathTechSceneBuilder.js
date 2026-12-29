// Math & Technology 3D Scene Builder for UniversalThreeEngine

const createLcdTex = (THREE, line1, line2, accent = '#22c55e') => {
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

export const mathTechSceneBuilder = {
  build({ THREE, scene, root, runtime, sceneType, params }) {
    if (sceneType === 'geometry') {
      scene.background = new THREE.Color('#0b1528');
      runtime.fit = 6.8;
      runtime.centerRotate = true;
      runtime.lookAtY = 0;

      const shape = params.shape || 'cone';
      const sScale = Number(params.scale || 1);
      const mat = new THREE.MeshStandardMaterial({
        color: '#38bdf8',
        roughness: 0.25,
        metalness: 0.25,
        transparent: true,
        opacity: 0.86
      });

      let geo;
      if (shape === 'cone') geo = new THREE.ConeGeometry(1.3 * sScale, 2.5 * sScale, 36);
      else if (shape === 'cylinder') geo = new THREE.CylinderGeometry(1.1 * sScale, 1.1 * sScale, 2.3 * sScale, 36);
      else if (shape === 'pyramid') geo = new THREE.ConeGeometry(1.4 * sScale, 2.5 * sScale, 4);
      else geo = new THREE.SphereGeometry(1.35 * sScale, 32, 24);

      const m = new THREE.Mesh(geo, mat);
      root.add(m);
      const wire = new THREE.LineSegments(
        new THREE.WireframeGeometry(geo),
        new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.42 })
      );
      root.add(wire);

      runtime.callouts = [
        { label: `Khối ${shape} (k = ${sScale})`, pos: [0, 1.55 * sScale, 0], color: '#38bdf8' }
      ];
      return;
    }

    // Digital Logic Gate Board ('logic')
    scene.background = new THREE.Color('#1e293b');
    runtime.fit = 7.2;
    const inA = Boolean(params.inA);
    const inB = Boolean(params.inB);
    const gate = params.gate || 'AND';
    const out = gate === 'AND' ? (inA && inB) : gate === 'OR' ? (inA || inB) : gate === 'XOR' ? (inA !== inB) : !(inA && inB);

    const bench = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.24, 4.4), new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.4 }));
    bench.position.set(0, -1.9, 0);
    root.add(bench);

    const darkMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.5, roughness: 0.35 });
    const pcb = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.14, 2.8), new THREE.MeshStandardMaterial({ color: '#065f46', roughness: 0.45 }));
    pcb.position.set(0, -1.7, 0);
    root.add(pcb);

    [
      { z: -0.6, val: inA, x: -1.6, id: 'switchA', label: `Input A = ${inA ? 1 : 0}` },
      { z: 0.6, val: inB, x: -1.6, id: 'switchB', label: `Input B = ${inB ? 1 : 0}` }
    ].forEach(sw => {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.25, 0.5), darkMat);
      box.position.set(sw.x, -1.5, sw.z);
      box.userData = { interactiveId: sw.id, title: sw.label };
      root.add(box);
      const led = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 16, 12),
        new THREE.MeshStandardMaterial({
          color: sw.val ? '#22c55e' : '#ef4444',
          emissive: sw.val ? '#22c55e' : '#000000',
          emissiveIntensity: 1.4
        })
      );
      led.position.set(sw.x, -1.3, sw.z);
      led.userData = { interactiveId: sw.id, title: sw.label };
      root.add(led);
    });

    const chip = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.35, 1.1), darkMat);
    chip.position.set(0, -1.45, 0);
    root.add(chip);

    const chipLbl = new THREE.Mesh(
      new THREE.PlaneGeometry(1.1, 0.55),
      new THREE.MeshBasicMaterial({ map: createLcdTex(THREE, `CỔNG ${gate}`, out ? 'OUT = 1' : 'OUT = 0', out ? '#22c55e' : '#ef4444') })
    );
    chipLbl.position.set(0, -0.78, -0.9);
    root.add(chipLbl);

    const outLed = new THREE.Mesh(
      new THREE.SphereGeometry(0.32, 24, 18),
      new THREE.MeshStandardMaterial({
        color: out ? '#22c55e' : '#475569',
        emissive: out ? '#22c55e' : '#000000',
        emissiveIntensity: 1.9
      })
    );
    outLed.position.set(1.6, -1.3, 0);
    root.add(outLed);

    runtime.callouts = [
      { label: `Cổng ${gate}`, pos: [0, -1.15, 0], color: '#38bdf8' },
      { label: out ? 'LED: SÁNG (1)' : 'LED: TẮT (0)', pos: [1.6, -0.85, 0], color: out ? '#22c55e' : '#ef4444' }
    ];
  }
};
