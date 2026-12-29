// Biology 3D Scene Builder (9 Topics) with Animations, Interactive Click & Callouts
// 1. cell_structure | 2. organelles | 3. dna | 4. rna | 5. mitosis
// 6. meiosis | 7. photosynthesis | 8. respiration | 9. physiology

export const ORGANELLE_INFO = {
  nucleus: {
    name: 'Nhân tế bào (Nucleus)',
    role: 'Trung tâm điều khiển mọi hoạt động sống của tế bào, chứa vật chất di truyền ADN và nhân con tổng hợp ribôxôm.'
  },
  mitochondria: {
    name: 'Ti thể (Mitochondria)',
    role: '"Nhà máy năng lượng" của tế bào — thực hiện hô hấp hiếu khí chuyển hóa Glucose thành 30–32 phân tử ATP.'
  },
  chloroplast: {
    name: 'Lục lạp (Chloroplast)',
    role: 'Chỉ có ở tế bào thực vật & tảo — chứa sắc tố diệp lục hấp thụ ánh sáng thực hiện quá trình quang hợp tạo chất hữu cơ.'
  },
  golgi: {
    name: 'Bộ máy Golgi',
    role: 'Thu gom, đóng gói, biến đổi và phân phối prôtêin, lipit tới các vị trí đích trong và ngoài tế bào.'
  },
  vacuole: {
    name: 'Không bào trung tâm (Vacuole)',
    role: 'Dự trữ nước, chất dinh dưỡng, ion khoáng và duy trì sức trương tế bào thực vật.'
  }
};

export const computeBiologyMetrics = (topic, params = {}) => {
  if (topic === 'dna') {
    const pairs = Number(params.basePairs ?? 18);
    const totalNu = pairs * 2;
    const lengthAngstrom = Number(((totalNu / 2) * 3.4).toFixed(1));
    return { pairs, totalNu, lengthAngstrom };
  }
  if (topic === 'photosynthesis') {
    const light = Number(params.lightIntensity ?? 70);
    const co2 = Number(params.co2Level ?? 60);
    const rate = Number(((Math.min(light, co2 * 1.15) / 100) * 100).toFixed(1));
    return { light, co2, o2Rate: rate };
  }
  if (topic === 'respiration') {
    const glucose = Number(params.glucoseCount ?? 1);
    const aerobic = params.aerobic !== false;
    const atpPerGlucose = aerobic ? 32 : 2;
    return {
      glucose,
      aerobic,
      totalATP: glucose * atpPerGlucose,
      co2Produced: aerobic ? glucose * 6 : glucose * 2
    };
  }
  if (topic === 'physiology') {
    const bpm = Number(params.heartRate ?? 75);
    const cardiacOutput = Number(((bpm * 70) / 1000).toFixed(2)); // L/min
    return { bpm, cardiacOutput };
  }
  return {};
};

const addRod = (THREE, parent, a, b, r, mat) => {
  const pA = new THREE.Vector3(...a), pB = new THREE.Vector3(...b);
  const diff = pB.clone().sub(pA);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, diff.length(), 10), mat);
  m.position.copy(pA.clone().add(pB).multiplyScalar(0.5));
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), diff.normalize());
  parent.add(m);
  return m;
};

export const biologySceneBuilder = {
  build({ THREE, scene, root, runtime, sceneType, params }) {
    scene.background = new THREE.Color('#091426');
    runtime.centerRotate = true;
    runtime.lookAtY = 0;

    const glassMem = (color, op = 0.2) => new THREE.MeshPhysicalMaterial({
      color, transparent: true, opacity: op, roughness: 0.08, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false
    });

    if (sceneType === 'cell_structure' || sceneType === 'cell') {
      runtime.fit = 6.8;
      const isPlant = (params.cellType || 'plant') === 'plant';

      const outer = new THREE.Mesh(
        isPlant ? new THREE.BoxGeometry(3.4, 2.5, 2.5) : new THREE.SphereGeometry(1.8, 32, 24),
        glassMem(isPlant ? '#22c55e' : '#38bdf8', 0.2)
      );
      root.add(outer);

      // Nucleus (clickable)
      const nuc = new THREE.Mesh(new THREE.SphereGeometry(0.58, 28, 20), new THREE.MeshStandardMaterial({ color: '#7c3aed', roughness: 0.3 }));
      nuc.position.set(-0.15, 0.15, 0);
      nuc.userData = { interactiveId: 'nucleus', ...ORGANELLE_INFO.nucleus };
      root.add(nuc);

      // Mitochondria
      [[-0.95, -0.5, 0.45], [0.95, 0.55, -0.4]].forEach(([x, y, z]) => {
        const mito = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.38, 8, 16), new THREE.MeshStandardMaterial({ color: '#f97316', roughness: 0.35 }));
        mito.position.set(x, y, z);
        mito.rotation.z = 0.8;
        mito.userData = { interactiveId: 'mitochondria', ...ORGANELLE_INFO.mitochondria };
        root.add(mito);
      });

      // Golgi Apparatus
      for (let i = 0; i < 4; i++) {
        const sac = new THREE.Mesh(new THREE.TorusGeometry(0.24 + i * 0.04, 0.04, 10, 24, Math.PI), new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.35 }));
        sac.position.set(0.65, -0.25 + i * 0.1, 0.55);
        sac.userData = { interactiveId: 'golgi', ...ORGANELLE_INFO.golgi };
        root.add(sac);
      }

      const callouts = [
        { label: 'Nhân tế bào', pos: [-0.15, 0.82, 0], color: '#a855f7' },
        { label: 'Ti thể (ATP)', pos: [-0.95, -0.1, 0.45], color: '#f97316' },
        { label: 'Bộ máy Golgi', pos: [0.65, 0.25, 0.55], color: '#eab308' }
      ];

      if (isPlant) {
        [[0.95, -0.62, 0.35], [-0.95, 0.62, -0.4]].forEach(([x, y, z]) => {
          const chl = new THREE.Mesh(new THREE.SphereGeometry(0.26, 18, 14), new THREE.MeshStandardMaterial({ color: '#16a34a', roughness: 0.3 }));
          chl.scale.set(1.4, 0.7, 0.9);
          chl.position.set(x, y, z);
          chl.userData = { interactiveId: 'chloroplast', ...ORGANELLE_INFO.chloroplast };
          root.add(chl);
        });
        const vac = new THREE.Mesh(new THREE.SphereGeometry(0.55, 22, 16), glassMem('#0ea5e9', 0.35));
        vac.position.set(0.55, -0.45, -0.45);
        vac.userData = { interactiveId: 'vacuole', ...ORGANELLE_INFO.vacuole };
        root.add(vac);
        callouts.push({ label: 'Lục lạp (Quang hợp)', pos: [0.95, -0.25, 0.35], color: '#22c55e' });
        callouts.push({ label: 'Không bào trung tâm', pos: [0.55, 0.15, -0.45], color: '#38bdf8' });
      }
      runtime.callouts = callouts;
      return;
    }

    if (sceneType === 'organelles') {
      runtime.fit = 6.0;
      const focus = params.organelle || 'mitochondria';
      const g = new THREE.Group();
      root.add(g);
      runtime.custom = { spinGroup: g };

      if (focus === 'mitochondria') {
        const shell = new THREE.Mesh(new THREE.CapsuleGeometry(0.75, 1.5, 16, 28), glassMem('#f97316', 0.35));
        shell.rotation.z = Math.PI / 2;
        g.add(shell);
        for (let i = -3; i <= 3; i++) {
          const crista = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.08, 12, 24), new THREE.MeshStandardMaterial({ color: '#ea580c', roughness: 0.3 }));
          crista.rotation.y = Math.PI / 2;
          crista.position.x = i * 0.28;
          g.add(crista);
        }
        runtime.callouts = [
          { label: 'Màng ngoài Ti thể', pos: [0, 0.9, 0], color: '#f97316' },
          { label: 'Mào Cristae (Tổng hợp ATP)', pos: [0.6, 0, 0.6], color: '#facc15' }
        ];
      } else if (focus === 'chloroplast') {
        const shell = new THREE.Mesh(new THREE.SphereGeometry(1.25, 28, 22), glassMem('#16a34a', 0.32));
        shell.scale.set(1.4, 0.72, 0.95);
        g.add(shell);
        [-0.75, 0, 0.75].forEach(gx => {
          for (let d = 0; d < 5; d++) {
            const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 20), new THREE.MeshStandardMaterial({ color: '#22c55e', emissive: '#15803d', emissiveIntensity: 0.35 }));
            disc.position.set(gx, -0.25 + d * 0.13, 0);
            g.add(disc);
          }
        });
        runtime.callouts = [
          { label: 'Hạt Grana (Chồng đĩa Tilacoit)', pos: [0, 0.65, 0], color: '#22c55e' },
          { label: 'Chất nền Stroma', pos: [0.95, -0.3, 0.4], color: '#38bdf8' }
        ];
      } else if (focus === 'nucleus') {
        const mem = new THREE.Mesh(new THREE.SphereGeometry(1.25, 32, 24), glassMem('#7c3aed', 0.35));
        g.add(mem);
        const nucleolus = new THREE.Mesh(new THREE.SphereGeometry(0.46, 24, 18), new THREE.MeshStandardMaterial({ color: '#c084fc', emissive: '#7c3aed', emissiveIntensity: 0.5 }));
        g.add(nucleolus);
        runtime.callouts = [
          { label: 'Màng nhân kép', pos: [0, 1.35, 0], color: '#a855f7' },
          { label: 'Nhân con (Tổng hợp rARN)', pos: [0, 0.2, 0.55], color: '#f472b6' }
        ];
      } else {
        for (let i = 0; i < 6; i++) {
          const sac = new THREE.Mesh(new THREE.TorusGeometry(0.65 + i * 0.08, 0.1, 14, 32, Math.PI * 1.1), new THREE.MeshStandardMaterial({ color: '#eab308', roughness: 0.3 }));
          sac.position.y = -0.6 + i * 0.24;
          g.add(sac);
        }
        runtime.callouts = [{ label: 'Các túi dẹt Bộ máy Golgi', pos: [0, 0.9, 0], color: '#facc15' }];
      }
      return;
    }

    if (sceneType === 'dna') {
      runtime.fit = 8.0;
      const g = new THREE.Group();
      root.add(g);
      runtime.custom = { spinGroup: g };
      const pairCols = [['#ef4444', '#38bdf8'], ['#22c55e', '#facc15']];
      for (let i = -8; i <= 8; i++) {
        const y = i * 0.28, ang = i * 0.48, r = 1.05;
        const x1 = Math.cos(ang) * r, z1 = Math.sin(ang) * r;
        const x2 = -x1, z2 = -z1;
        const bMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.45 });
        const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), bMat); s1.position.set(x1, y, z1); g.add(s1);
        const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), bMat); s2.position.set(x2, y, z2); g.add(s2);
        const [c1, c2] = pairCols[Math.abs(i) % 2];
        addRod(THREE, g, [x1, y, z1], [0, y, 0], 0.055, new THREE.MeshStandardMaterial({ color: c1, emissive: c1, emissiveIntensity: 0.35 }));
        addRod(THREE, g, [0, y, 0], [x2, y, z2], 0.055, new THREE.MeshStandardMaterial({ color: c2, emissive: c2, emissiveIntensity: 0.35 }));
      }
      runtime.callouts = [
        { label: 'Liên kết A = T (Đỏ - Xanh)', pos: [1.1, 0.85, 0], color: '#ef4444' },
        { label: 'Liên kết G ≡ C (Lục - Vàng)', pos: [-1.1, -0.55, 0], color: '#22c55e' }
      ];
      return;
    }

    if (sceneType === 'rna') {
      runtime.fit = 7.8;
      // Transcription: DNA Template Strand + Growing Single-Strand mRNA + RNA Polymerase
      const bases = ['A', 'U', 'G', 'C', 'A', 'G', 'U', 'C', 'G', 'A', 'U', 'C'];
      const colMap = { A: '#ef4444', U: '#ec4899', G: '#22c55e', C: '#facc15' };
      bases.forEach((b, i) => {
        const x = -2.8 + i * 0.5;
        // DNA template backbone
        const dnaNode = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), new THREE.MeshStandardMaterial({ color: '#94a3b8' }));
        dnaNode.position.set(x, 0.65, 0);
        root.add(dnaNode);
        // mRNA single strand curving downwards
        const mrnaY = -0.35 - Math.sin(i * 0.45) * 0.35;
        const mrnaNode = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), new THREE.MeshStandardMaterial({ color: colMap[b], emissive: colMap[b], emissiveIntensity: 0.45 }));
        mrnaNode.position.set(x, mrnaY, 0.25);
        root.add(mrnaNode);
        if (i < 7) {
          addRod(THREE, root, [x, 0.65, 0], [x, mrnaY, 0.25], 0.03, new THREE.MeshBasicMaterial({ color: '#38bdf8' }));
        }
      });
      const poly = new THREE.Mesh(new THREE.SphereGeometry(0.65, 24, 18), glassMem('#a855f7', 0.42));
      poly.position.set(0.3, 0.1, 0.1);
      root.add(poly);
      runtime.custom = { poly };
      runtime.callouts = [
        { label: 'Mạch khuôn ADN (3′ → 5′)', pos: [-1.5, 1.0, 0], color: '#94a3b8' },
        { label: 'Enzyme ARN Polimeraza', pos: [0.3, 0.85, 0.1], color: '#a855f7' },
        { label: 'Mạch đơn mARN (A, U, G, C)', pos: [1.5, -0.85, 0.25], color: '#ec4899' }
      ];
      return;
    }

    if (sceneType === 'mitosis' || sceneType === 'meiosis') {
      runtime.fit = 7.4;
      const phase = params.phase || 'metaphase';
      const isMeiosis = sceneType === 'meiosis';

      if (isMeiosis && phase === 'telophase2') {
        [[-1.3, 0.9, 0], [1.3, 0.9, 0], [-1.3, -0.9, 0], [1.3, -0.9, 0]].forEach(([x, y, z]) => {
          const c = new THREE.Mesh(new THREE.SphereGeometry(0.78, 22, 16), glassMem('#22c55e', 0.26));
          c.position.set(x, y, z);
          root.add(c);
          const chr = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.3, 6, 10), new THREE.MeshStandardMaterial({ color: '#38bdf8' }));
          chr.position.set(x, y, z);
          root.add(chr);
        });
        runtime.callouts = [{ label: '4 Giao tử đơn bội (n)', pos: [0, 1.85, 0], color: '#22c55e' }];
        return;
      }

      const sep = (phase === 'anaphase' || phase === 'anaphase1') ? 0.95 : (phase === 'telophase' || phase === 'telophase1') ? 1.25 : 0;
      if (phase === 'telophase' || phase === 'telophase1') {
        [-1.05, 1.05].forEach(x => {
          const c = new THREE.Mesh(new THREE.SphereGeometry(1.12, 24, 18), glassMem('#38bdf8', 0.24));
          c.position.set(x, 0, 0);
          root.add(c);
        });
      } else {
        const cell = new THREE.Mesh(new THREE.SphereGeometry(1.65, 28, 20), glassMem('#38bdf8', 0.24));
        if (phase === 'anaphase' || phase === 'anaphase1') cell.scale.set(1.35, 0.92, 0.92);
        root.add(cell);
      }

      [-0.55, 0, 0.55].forEach((yOff) => {
        if (phase === 'interphase') {
          const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.28, 0.045, 32, 8), new THREE.MeshStandardMaterial({ color: '#ec4899' }));
          knot.position.set(0, yOff * 0.4, 0);
          root.add(knot);
        } else {
          [-1, 1].forEach(dirSide => {
            const chr = new THREE.Mesh(
              new THREE.CapsuleGeometry(0.085, 0.38, 6, 12),
              new THREE.MeshStandardMaterial({ color: dirSide > 0 ? '#ef4444' : '#38bdf8' })
            );
            chr.position.set(dirSide * (0.12 + sep), yOff, 0);
            if (phase === 'prophase' || phase === 'prophase1') chr.rotation.z = yOff + 0.55;
            root.add(chr);
          });
        }
      });

      runtime.callouts = [
        { label: `${isMeiosis ? 'Giảm phân' : 'Nguyên phân'} — ${phase}`, pos: [0, 1.85, 0], color: '#facc15' }
      ];
      return;
    }

    if (sceneType === 'photosynthesis') {
      runtime.fit = 7.4;
      const chl = new THREE.Mesh(new THREE.SphereGeometry(1.35, 28, 20), glassMem('#16a34a', 0.3));
      chl.scale.set(1.45, 0.78, 0.95);
      root.add(chl);
      [-0.75, 0, 0.75].forEach(gx => {
        for (let d = 0; d < 4; d++) {
          const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 18), new THREE.MeshStandardMaterial({ color: '#22c55e' }));
          disc.position.set(gx, -0.22 + d * 0.14, 0);
          root.add(disc);
        }
      });

      // Photons coming in (Yellow) & O2 Bubbles going out (Cyan)
      const photons = [];
      const o2List = [];
      for (let i = 0; i < 10; i++) {
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: '#facc15' }));
        root.add(p);
        photons.push({ mesh: p, phase: i / 10, xOff: -1.4 + (i % 5) * 0.65 });
      }
      for (let i = 0; i < 10; i++) {
        const o = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), new THREE.MeshStandardMaterial({ color: '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.9 }));
        root.add(o);
        o2List.push({ mesh: o, phase: i / 10, xOff: -0.9 + (i % 5) * 0.45 });
      }
      const m = computeBiologyMetrics('photosynthesis', params);
      runtime.custom = { photons, o2List, rate: Math.max(0.1, m.o2Rate / 100) };
      runtime.callouts = [
        { label: `Ánh sáng (${m.light}%) → Tilacoit`, pos: [-1.4, 1.5, 0], color: '#facc15' },
        { label: `Giải phóng O₂ (${m.o2Rate}%)`, pos: [1.3, 1.4, 0], color: '#38bdf8' }
      ];
      return;
    }

    if (sceneType === 'respiration') {
      runtime.fit = 7.0;
      const m = computeBiologyMetrics('respiration', params);
      const mito = new THREE.Mesh(new THREE.CapsuleGeometry(0.75, 1.6, 16, 28), glassMem('#f97316', 0.32));
      mito.rotation.z = Math.PI / 2;
      root.add(mito);

      const atpCount = m.aerobic ? 18 : 4;
      const atps = [];
      for (let i = 0; i < atpCount; i++) {
        const sp = new THREE.Mesh(
          new THREE.SphereGeometry(0.09, 12, 10),
          new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#eab308', emissiveIntensity: 1.5 })
        );
        root.add(sp);
        atps.push({ mesh: sp, angle: (i / atpCount) * Math.PI * 2, phase: (i * 0.17) % 1 });
      }
      runtime.custom = { atps };
      runtime.callouts = [
        { label: m.aerobic ? 'Hô hấp hiếu khí (Có O₂)' : 'Lên men kị khí (Không O₂)', pos: [0, 1.15, 0], color: '#f97316' },
        { label: `Sản lượng: ${m.totalATP} ATP`, pos: [1.4, 0.75, 0], color: '#facc15' }
      ];
      return;
    }

    // Physiology ('physiology'): Plant Vascular (Xylem/Phloem) vs Animal Heart Circulation
    runtime.fit = 7.4;
    const physMode = params.physMode || 'plant';
    if (physMode === 'plant') {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 3.4, 28, 1, true), glassMem('#16a34a', 0.25));
      root.add(stem);
      const xylemTube = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 3.3, 18), glassMem('#38bdf8', 0.38));
      xylemTube.position.set(-0.35, 0, 0);
      root.add(xylemTube);
      const phloemTube = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 3.3, 18), glassMem('#facc15', 0.38));
      phloemTube.position.set(0.35, 0, 0);
      root.add(phloemTube);

      const flowUp = [];
      const flowDown = [];
      for (let i = 0; i < 8; i++) {
        const w = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), new THREE.MeshBasicMaterial({ color: '#38bdf8' }));
        w.position.set(-0.35, 0, 0);
        root.add(w);
        flowUp.push({ mesh: w, phase: i / 8 });

        const s = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), new THREE.MeshBasicMaterial({ color: '#facc15' }));
        s.position.set(0.35, 0, 0);
        root.add(s);
        flowDown.push({ mesh: s, phase: i / 8 });
      }
      runtime.custom = { flowUp, flowDown };
      runtime.callouts = [
        { label: 'Mạch gỗ (Xylem): Nước đi lên ↑', pos: [-0.95, 0.9, 0], color: '#38bdf8' },
        { label: 'Mạch rây (Phloem): Hữu cơ đi xuống ↓', pos: [0.95, -0.5, 0], color: '#facc15' }
      ];
    } else {
      // Animal 4-chamber Heart + Double Circulation
      const heartGroup = new THREE.Group();
      root.add(heartGroup);
      const leftHeart = new THREE.Mesh(new THREE.SphereGeometry(0.75, 24, 18), new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.35 }));
      leftHeart.position.set(0.32, 0, 0);
      heartGroup.add(leftHeart);
      const rightHeart = new THREE.Mesh(new THREE.SphereGeometry(0.72, 24, 18), new THREE.MeshStandardMaterial({ color: '#2563eb', roughness: 0.35 }));
      rightHeart.position.set(-0.32, 0, 0);
      heartGroup.add(rightHeart);

      const sysLoop = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.055, 10, 48), new THREE.MeshBasicMaterial({ color: '#ef4444' }));
      sysLoop.position.set(0.55, -0.25, 0);
      root.add(sysLoop);
      const pulLoop = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.055, 10, 48), new THREE.MeshBasicMaterial({ color: '#3b82f6' }));
      pulLoop.position.set(-0.45, 0.85, 0);
      root.add(pulLoop);

      const m = computeBiologyMetrics('physiology', params);
      runtime.custom = { heartGroup, bpm: m.bpm };
      runtime.callouts = [
        { label: `Tim 4 ngăn (${m.bpm} bpm)`, pos: [0, 0.05, 0.85], color: '#ef4444' },
        { label: 'Vòng tiểu tuần hoàn (Lên phổi)', pos: [-0.85, 2.0, 0], color: '#3b82f6' },
        { label: 'Vòng đại tuần hoàn (Nuôi cơ thể)', pos: [1.5, -1.65, 0], color: '#ef4444' }
      ];
    }
  },

  animate(runtime, now, dt, sceneType) {
    const c = runtime.custom || {};
    if (c.spinGroup) {
      c.spinGroup.rotation.y += dt * 0.42;
    }
    if (sceneType === 'rna' && c.poly) {
      c.poly.position.x = -0.8 + Math.sin(now * 0.0014) * 1.4;
    }
    if (sceneType === 'photosynthesis' && c.photons && c.o2List) {
      c.photons.forEach((p) => {
        p.phase = (p.phase + dt * 0.65 * c.rate) % 1;
        p.mesh.position.set(p.xOff, 2.1 - p.phase * 1.8, 0.25);
      });
      c.o2List.forEach((o) => {
        o.phase = (o.phase + dt * 0.55 * c.rate) % 1;
        o.mesh.position.set(o.xOff, 0.25 + o.phase * 1.9, -0.2);
      });
    }
    if (sceneType === 'respiration' && c.atps) {
      c.atps.forEach((a) => {
        a.phase = (a.phase + dt * 0.48) % 1;
        const rad = 0.55 + a.phase * 1.45;
        a.mesh.position.set(Math.cos(a.angle) * rad, Math.sin(a.angle) * rad * 0.75, Math.sin(a.angle * 2) * 0.45);
      });
    }
    if (sceneType === 'physiology') {
      if (c.flowUp && c.flowDown) {
        c.flowUp.forEach(w => {
          w.phase = (w.phase + dt * 0.45) % 1;
          w.mesh.position.y = -1.55 + w.phase * 3.1;
        });
        c.flowDown.forEach(s => {
          s.phase = (s.phase + dt * 0.35) % 1;
          s.mesh.position.y = 1.55 - s.phase * 3.1;
        });
      }
      if (c.heartGroup) {
        const freq = (c.bpm || 75) / 60;
        const beat = 1 + 0.1 * Math.pow(Math.max(0, Math.sin(now * 0.001 * Math.PI * 2 * freq)), 4);
        c.heartGroup.scale.setScalar(beat);
      }
    }
  }
};
