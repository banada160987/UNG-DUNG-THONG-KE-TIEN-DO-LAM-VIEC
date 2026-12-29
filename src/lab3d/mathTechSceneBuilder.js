// Deep THPT Spatial Geometry (8 Specialized Modules) + Digital Logic 3D Scene Builder
// Used by UniversalThreeEngine

export const computeGeometryMetrics = (sceneType, params = {}) => {
  const a = Number(params.baseA ?? 2.4);
  const b = Number(params.baseB ?? 1.8);
  const c = Number(params.heightH ?? 2.6);
  const R = Number(params.radiusR ?? 1.4);
  const h = Number(params.heightH ?? 2.6);
  const k = Math.min(0.85, Math.max(0.15, Number(params.sectionRatio ?? 0.5)));
  const dPlane = Number(params.planeDist ?? 0.7);

  if (sceneType === 'pyramid_regular' || sceneType === 'geometry') {
    const sBase = a * a;
    const volume = (sBase * h) / 3;
    const halfDiag = (a * Math.SQRT2) / 2;
    const lateralEdge = Math.sqrt(h * h + halfDiag * halfDiag);
    const slantHeight = Math.sqrt(h * h + (a / 2) * (a / 2));
    const faceAngleDeg = (Math.atan(h / (a / 2)) * 180) / Math.PI;
    const edgeAngleDeg = (Math.atan(h / halfDiag) * 180) / Math.PI;
    const circumR = (lateralEdge * lateralEdge) / (2 * Math.max(0.1, h));
    const sectionArea = sBase * (1 - k) * (1 - k);
    return {
      sBase: Number(sBase.toFixed(2)),
      volume: Number(volume.toFixed(2)),
      lateralEdge: Number(lateralEdge.toFixed(2)),
      slantHeight: Number(slantHeight.toFixed(2)),
      faceAngleDeg: Number(faceAngleDeg.toFixed(1)),
      edgeAngleDeg: Number(edgeAngleDeg.toFixed(1)),
      circumR: Number(circumR.toFixed(2)),
      sectionArea: Number(sectionArea.toFixed(2))
    };
  }

  if (sceneType === 'pyramid_sa_perp') {
    const sBase = a * a;
    const volume = (sBase * h) / 3;
    const sb = Math.sqrt(h * h + a * a);
    const sc = Math.sqrt(h * h + 2 * a * a);
    const distAtoSBC = (h * a) / Math.sqrt(h * h + a * a);
    const angleSCBase = (Math.atan(h / (a * Math.SQRT2)) * 180) / Math.PI;
    return {
      sBase: Number(sBase.toFixed(2)),
      volume: Number(volume.toFixed(2)),
      sb: Number(sb.toFixed(2)),
      sc: Number(sc.toFixed(2)),
      distAtoSBC: Number(distAtoSBC.toFixed(2)),
      angleSCBase: Number(angleSCBase.toFixed(1))
    };
  }

  if (sceneType === 'prism_tri') {
    const sBase = (a * a * Math.sqrt(3)) / 4;
    const volume = sBase * h;
    const sTotal = 2 * sBase + 3 * a * h;
    const rBase = a / Math.sqrt(3);
    const circumR = Math.sqrt(rBase * rBase + (h / 2) * (h / 2));
    const triHeight = (a * Math.sqrt(3)) / 2;
    const sectionAngle = (Math.atan(h / triHeight) * 180) / Math.PI;
    return {
      sBase: Number(sBase.toFixed(2)),
      volume: Number(volume.toFixed(2)),
      sTotal: Number(sTotal.toFixed(2)),
      circumR: Number(circumR.toFixed(2)),
      sectionAngle: Number(sectionAngle.toFixed(1))
    };
  }

  if (sceneType === 'cube_box') {
    const volume = a * b * c;
    const sTotal = 2 * (a * b + b * c + c * a);
    const diag = Math.sqrt(a * a + b * b + c * c);
    const circumR = diag / 2;
    const baseDiag = Math.sqrt(a * a + b * b);
    const diagAngle = (Math.atan(c / baseDiag) * 180) / Math.PI;
    return {
      volume: Number(volume.toFixed(2)),
      sTotal: Number(sTotal.toFixed(2)),
      diag: Number(diag.toFixed(2)),
      circumR: Number(circumR.toFixed(2)),
      diagAngle: Number(diagAngle.toFixed(1))
    };
  }

  if (sceneType === 'cone_rot') {
    const slantL = Math.sqrt(R * R + h * h);
    const sLateral = Math.PI * R * slantL;
    const sTotal = sLateral + Math.PI * R * R;
    const volume = (Math.PI * R * R * h) / 3;
    const axialSectionArea = R * h;
    const apexAngle = (2 * Math.atan(R / h) * 180) / Math.PI;
    return {
      slantL: Number(slantL.toFixed(2)),
      sLateral: Number(sLateral.toFixed(2)),
      sTotal: Number(sTotal.toFixed(2)),
      volume: Number(volume.toFixed(2)),
      axialSectionArea: Number(axialSectionArea.toFixed(2)),
      apexAngle: Number(apexAngle.toFixed(1))
    };
  }

  if (sceneType === 'cylinder_rot') {
    const sLateral = 2 * Math.PI * R * h;
    const sTotal = sLateral + 2 * Math.PI * R * R;
    const volume = Math.PI * R * R * h;
    const dSafe = Math.min(R * 0.96, Math.max(0, dPlane));
    const secWidth = 2 * Math.sqrt(Math.max(0, R * R - dSafe * dSafe));
    const secArea = secWidth * h;
    return {
      sLateral: Number(sLateral.toFixed(2)),
      sTotal: Number(sTotal.toFixed(2)),
      volume: Number(volume.toFixed(2)),
      secWidth: Number(secWidth.toFixed(2)),
      secArea: Number(secArea.toFixed(2))
    };
  }

  if (sceneType === 'sphere_section') {
    const sArea = 4 * Math.PI * R * R;
    const volume = (4 * Math.PI * R * R * R) / 3;
    const status = dPlane < R - 0.03 ? 'Cắt theo đường tròn' : Math.abs(dPlane - R) <= 0.03 ? 'Tiếp xúc mặt cầu' : 'Không cắt mặt cầu';
    const rCircle = dPlane < R ? Math.sqrt(Math.max(0, R * R - dPlane * dPlane)) : 0;
    const sCircle = Math.PI * rCircle * rCircle;
    return {
      sArea: Number(sArea.toFixed(2)),
      volume: Number(volume.toFixed(2)),
      rCircle: Number(rCircle.toFixed(2)),
      sCircle: Number(sCircle.toFixed(2)),
      status
    };
  }

  if (sceneType === 'oxyz_vector') {
    const ux = Number(params.ux ?? 2);
    const uy = Number(params.uy ?? 1);
    const uz = Number(params.uz ?? 0);
    const vx = Number(params.vx ?? 0);
    const vy = Number(params.vy ?? 2);
    const vz = Number(params.vz ?? 1);
    const lenU = Math.hypot(ux, uy, uz);
    const lenV = Math.hypot(vx, vy, vz);
    const dot = ux * vx + uy * vy + uz * vz;
    const cosT = lenU > 0 && lenV > 0 ? Math.max(-1, Math.min(1, dot / (lenU * lenV))) : 0;
    const angleDeg = (Math.acos(cosT) * 180) / Math.PI;
    const nx = uy * vz - uz * vy;
    const ny = uz * vx - ux * vz;
    const nz = ux * vy - uy * vx;
    const areaPara = Math.hypot(nx, ny, nz);
    return {
      lenU: Number(lenU.toFixed(2)),
      lenV: Number(lenV.toFixed(2)),
      dot: Number(dot.toFixed(2)),
      angleDeg: Number(angleDeg.toFixed(1)),
      cross: [Number(nx.toFixed(2)), Number(ny.toFixed(2)), Number(nz.toFixed(2))],
      areaPara: Number(areaPara.toFixed(2))
    };
  }

  return {};
};

const addSegment = (THREE, parent, p1, p2, r, color) => {
  const v1 = new THREE.Vector3(...p1);
  const v2 = new THREE.Vector3(...p2);
  const diff = v2.clone().sub(v1);
  const len = diff.length();
  if (len < 0.001) return null;
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(r, r, len, 10),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.35, roughness: 0.25 })
  );
  mesh.position.copy(v1.clone().add(v2).multiplyScalar(0.5));
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), diff.normalize());
  parent.add(mesh);
  return mesh;
};

const addVectorArrow = (THREE, parent, from, to, color) => {
  const v1 = new THREE.Vector3(...from);
  const v2 = new THREE.Vector3(...to);
  const diff = v2.clone().sub(v1);
  const len = diff.length();
  if (len < 0.05) return;
  const dir = diff.clone().normalize();
  const shaftLen = Math.max(0.05, len - 0.22);
  const mat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.45 });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, shaftLen, 10), mat);
  shaft.position.copy(v1.clone().add(dir.clone().multiplyScalar(shaftLen / 2)));
  shaft.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  parent.add(shaft);

  const head = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.24, 14), mat);
  head.position.copy(v1.clone().add(dir.clone().multiplyScalar(shaftLen + 0.11)));
  head.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  parent.add(head);
};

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
    if (sceneType === 'logic') {
      scene.background = new THREE.Color('#0f172a');
      runtime.fit = 7.2;
      runtime.centerRotate = false;
      runtime.lookAtY = -0.3;

      const inA = Boolean(params.inA);
      const inB = Boolean(params.inB);
      const gate = params.gate || 'AND';
      const out = gate === 'AND' ? (inA && inB) : gate === 'OR' ? (inA || inB) : gate === 'XOR' ? (inA !== inB) : !(inA && inB);

      const bench = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.24, 4.4), new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.4 }));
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
      return;
    }

    // ================= SPATIAL GEOMETRY STUDIO =================
    scene.background = new THREE.Color('#071022');
    runtime.fit = 6.9;
    runtime.centerRotate = true;
    runtime.lookAtY = 0;

    const a = Number(params.baseA ?? 2.4);
    const b = Number(params.baseB ?? 1.8);
    const h = Number(params.heightH ?? 2.6);
    const R = Number(params.radiusR ?? 1.4);
    const k = Math.min(0.85, Math.max(0.15, Number(params.sectionRatio ?? 0.5)));
    const dPlane = Number(params.planeDist ?? 0.7);
    const showSection = params.showSection !== false;
    const showCircumSphere = Boolean(params.showCircumSphere);
    const showWireframe = params.showWireframe !== false;

    const gridHelper = new THREE.GridHelper(6.5, 13, '#1e3a8a', '#0f172a');
    gridHelper.position.y = -h / 2 - 0.02;
    if (sceneType !== 'sphere_section' && sceneType !== 'oxyz_vector') {
      root.add(gridHelper);
    }

    const solidMat = new THREE.MeshPhysicalMaterial({
      color: '#38bdf8',
      roughness: 0.16,
      metalness: 0.08,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const sectionMat = new THREE.MeshStandardMaterial({
      color: '#facc15',
      emissive: '#f59e0b',
      emissiveIntensity: 0.55,
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide
    });
    const circumMat = new THREE.MeshPhysicalMaterial({
      color: '#a855f7',
      transparent: true,
      opacity: 0.14,
      roughness: 0.1,
      wireframe: false,
      side: THREE.DoubleSide,
      depthWrite: false
    });

    const addPolyMesh = (vertices, faces) => {
      const pos = [];
      faces.forEach(([i0, i1, i2]) => {
        pos.push(...vertices[i0], ...vertices[i1], ...vertices[i2]);
      });
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.computeVertexNormals();
      root.add(new THREE.Mesh(geo, solidMat));
      if (showWireframe) {
        root.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: '#7dd3fc' })));
      }
    };

    if (sceneType === 'pyramid_regular' || sceneType === 'geometry') {
      const ha = a / 2;
      const yB = -h / 2;
      const yT = h / 2;
      const verts = [
        [0, yT, 0],       // 0: S
        [-ha, yB, ha],    // 1: A
        [ha, yB, ha],     // 2: B
        [ha, yB, -ha],    // 3: C
        [-ha, yB, -ha]    // 4: D
      ];
      addPolyMesh(verts, [
        [0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1],
        [1, 3, 2], [1, 4, 3]
      ]);

      // Altitude SO + Slant height SM + Base diagonals
      addSegment(THREE, root, [0, yT, 0], [0, yB, 0], 0.025, '#f43f5e');
      addSegment(THREE, root, [0, yT, 0], [ha, yB, 0], 0.022, '#22c55e');
      addSegment(THREE, root, [0, yB, 0], [ha, yB, 0], 0.018, '#22c55e');
      addSegment(THREE, root, [-ha, yB, ha], [ha, yB, -ha], 0.012, '#64748b');
      addSegment(THREE, root, [ha, yB, ha], [-ha, yB, -ha], 0.012, '#64748b');

      if (showSection) {
        const ySec = yB + k * h;
        const sSize = a * (1 - k);
        const sec = new THREE.Mesh(new THREE.PlaneGeometry(sSize, sSize), sectionMat);
        sec.rotation.x = -Math.PI / 2;
        sec.position.y = ySec;
        root.add(sec);
      }

      if (showCircumSphere) {
        const m = computeGeometryMetrics('pyramid_regular', params);
        const sph = new THREE.Mesh(new THREE.SphereGeometry(m.circumR, 28, 20), circumMat);
        sph.position.y = yT - m.circumR;
        root.add(sph);
      }

      runtime.callouts = [
        { label: 'S (Đỉnh)', pos: [0, yT + 0.15, 0], color: '#facc15' },
        { label: 'O (Tâm đáy)', pos: [0, yB - 0.12, 0], color: '#f43f5e' },
        { label: 'h = SO', pos: [0.18, 0, 0], color: '#f43f5e' },
        { label: 'M (Trung đoạn)', pos: [ha + 0.15, yB, 0], color: '#22c55e' }
      ];
      return;
    }

    if (sceneType === 'pyramid_sa_perp') {
      const ha = a / 2;
      const yB = -h / 2;
      const yT = h / 2;
      const verts = [
        [-ha, yT, ha],    // 0: S (directly above A)
        [-ha, yB, ha],    // 1: A
        [ha, yB, ha],     // 2: B
        [ha, yB, -ha],    // 3: C
        [-ha, yB, -ha]    // 4: D
      ];
      addPolyMesh(verts, [
        [0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 1],
        [1, 3, 2], [1, 4, 3]
      ]);

      // SA perpendicular to base
      addSegment(THREE, root, verts[0], verts[1], 0.032, '#f43f5e');
      // Foot H of perpendicular from A to SB (d(A, (SBC)) = AH)
      const t = (h * h) / (h * h + a * a);
      const H = [
        verts[0][0] + t * (verts[2][0] - verts[0][0]),
        verts[0][1] + t * (verts[2][1] - verts[0][1]),
        verts[0][2] + t * (verts[2][2] - verts[0][2])
      ];
      addSegment(THREE, root, verts[1], H, 0.026, '#facc15');
      addSegment(THREE, root, verts[0], verts[3], 0.02, '#38bdf8');
      addSegment(THREE, root, verts[1], verts[3], 0.015, '#94a3b8');

      if (showSection) {
        const sGeo = new THREE.BufferGeometry();
        sGeo.setAttribute('position', new THREE.Float32BufferAttribute([...verts[0], ...verts[2], ...verts[3]], 3));
        sGeo.computeVertexNormals();
        root.add(new THREE.Mesh(sGeo, sectionMat));
      }

      runtime.callouts = [
        { label: 'S (SA ⊥ đáy)', pos: [verts[0][0], yT + 0.15, verts[0][2]], color: '#f43f5e' },
        { label: 'A', pos: [verts[1][0] - 0.15, yB, verts[1][2] + 0.15], color: '#38bdf8' },
        { label: 'H • d(A,(SBC))', pos: [H[0], H[1] + 0.18, H[2]], color: '#facc15' },
        { label: 'C', pos: [verts[3][0] + 0.15, yB, verts[3][2] - 0.15], color: '#38bdf8' }
      ];
      return;
    }

    if (sceneType === 'prism_tri') {
      const rB = a / Math.sqrt(3);
      const yB = -h / 2;
      const yT = h / 2;
      const pts = [0, 1, 2].map(i => {
        const ang = (i * 2 * Math.PI) / 3 - Math.PI / 6;
        return [Math.cos(ang) * rB, Math.sin(ang) * rB];
      });
      const verts = [
        [pts[0][0], yB, pts[0][1]], // 0: A
        [pts[1][0], yB, pts[1][1]], // 1: B
        [pts[2][0], yB, pts[2][1]], // 2: C
        [pts[0][0], yT, pts[0][1]], // 3: A'
        [pts[1][0], yT, pts[1][1]], // 4: B'
        [pts[2][0], yT, pts[2][1]]  // 5: C'
      ];
      addPolyMesh(verts, [
        [0, 1, 2], [3, 5, 4],
        [0, 3, 4], [0, 4, 1],
        [1, 4, 5], [1, 5, 2],
        [2, 5, 3], [2, 3, 0]
      ]);

      addSegment(THREE, root, verts[0], verts[3], 0.025, '#f43f5e');
      if (showSection) {
        const sGeo = new THREE.BufferGeometry();
        sGeo.setAttribute('position', new THREE.Float32BufferAttribute([...verts[3], ...verts[1], ...verts[2]], 3));
        sGeo.computeVertexNormals();
        root.add(new THREE.Mesh(sGeo, sectionMat));
      }
      if (showCircumSphere) {
        const m = computeGeometryMetrics('prism_tri', params);
        root.add(new THREE.Mesh(new THREE.SphereGeometry(m.circumR, 28, 20), circumMat));
      }

      runtime.callouts = [
        { label: "A'", pos: [verts[3][0], yT + 0.16, verts[3][2]], color: '#facc15' },
        { label: 'A', pos: [verts[0][0], yB - 0.14, verts[0][2]], color: '#38bdf8' },
        { label: 'Thiết diện (A′BC)', pos: [0, 0, 0], color: '#facc15' }
      ];
      return;
    }

    if (sceneType === 'cube_box') {
      const geo = new THREE.BoxGeometry(a, h, b);
      root.add(new THREE.Mesh(geo, solidMat));
      if (showWireframe) {
        root.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: '#7dd3fc' })));
      }
      // Space diagonal AC'
      const pA = [-a / 2, -h / 2, b / 2];
      const pCPrime = [a / 2, h / 2, -b / 2];
      addSegment(THREE, root, pA, pCPrime, 0.03, '#facc15');
      addSegment(THREE, root, pA, [a / 2, -h / 2, -b / 2], 0.02, '#22c55e');

      if (showSection) {
        const diagLen = Math.hypot(a, b);
        const plane = new THREE.Mesh(new THREE.PlaneGeometry(diagLen, h), sectionMat);
        plane.rotation.y = Math.atan2(b, a);
        root.add(plane);
      }
      if (showCircumSphere) {
        const m = computeGeometryMetrics('cube_box', params);
        root.add(new THREE.Mesh(new THREE.SphereGeometry(m.circumR, 28, 20), circumMat));
      }
      runtime.callouts = [
        { label: 'A', pos: [pA[0] - 0.15, pA[1], pA[2] + 0.15], color: '#38bdf8' },
        { label: "C' (Đường chéo D)", pos: [pCPrime[0] + 0.15, pCPrime[1] + 0.12, pCPrime[2] - 0.15], color: '#facc15' }
      ];
      return;
    }

    if (sceneType === 'cone_rot') {
      const geo = new THREE.ConeGeometry(R, h, 44);
      root.add(new THREE.Mesh(geo, solidMat));
      if (showWireframe) {
        root.add(new THREE.LineSegments(new THREE.WireframeGeometry(geo), new THREE.LineBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.25 })));
      }
      // Axis h & Radius R & Slant l
      addSegment(THREE, root, [0, h / 2, 0], [0, -h / 2, 0], 0.025, '#f43f5e');
      addSegment(THREE, root, [0, -h / 2, 0], [R, -h / 2, 0], 0.025, '#22c55e');
      addSegment(THREE, root, [0, h / 2, 0], [R, -h / 2, 0], 0.025, '#facc15');

      if (showSection) {
        const triGeo = new THREE.BufferGeometry();
        triGeo.setAttribute('position', new THREE.Float32BufferAttribute([
          0, h / 2, 0,
          -R, -h / 2, 0,
          R, -h / 2, 0
        ], 3));
        triGeo.computeVertexNormals();
        root.add(new THREE.Mesh(triGeo, sectionMat));
      }
      runtime.callouts = [
        { label: 'Đỉnh S', pos: [0, h / 2 + 0.15, 0], color: '#facc15' },
        { label: `h = ${h}`, pos: [-0.25, 0, 0], color: '#f43f5e' },
        { label: `R = ${R}`, pos: [R / 2, -h / 2 - 0.16, 0], color: '#22c55e' },
        { label: 'Đường sinh l', pos: [R * 0.65, 0.1, 0], color: '#facc15' }
      ];
      return;
    }

    if (sceneType === 'cylinder_rot') {
      const geo = new THREE.CylinderGeometry(R, R, h, 44);
      root.add(new THREE.Mesh(geo, solidMat));
      if (showWireframe) {
        root.add(new THREE.LineSegments(new THREE.WireframeGeometry(geo), new THREE.LineBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.25 })));
      }
      addSegment(THREE, root, [0, h / 2, 0], [0, -h / 2, 0], 0.025, '#f43f5e');

      if (showSection) {
        const dSafe = Math.min(R * 0.96, Math.max(0, dPlane));
        const w = 2 * Math.sqrt(Math.max(0.001, R * R - dSafe * dSafe));
        const sec = new THREE.Mesh(new THREE.PlaneGeometry(w, h), sectionMat);
        sec.position.set(0, 0, dSafe);
        root.add(sec);
        addSegment(THREE, root, [0, 0, 0], [0, 0, dSafe], 0.022, '#22c55e');
      }
      runtime.callouts = [
        { label: `Trục OO' (h=${h})`, pos: [0, h / 2 + 0.15, 0], color: '#f43f5e' },
        { label: `Thiết diện // trục (d=${dPlane.toFixed(1)})`, pos: [0, 0, Math.min(R, dPlane) + 0.15], color: '#facc15' }
      ];
      return;
    }

    if (sceneType === 'sphere_section') {
      const geo = new THREE.SphereGeometry(R, 36, 26);
      root.add(new THREE.Mesh(geo, solidMat));
      if (showWireframe) {
        root.add(new THREE.LineSegments(new THREE.WireframeGeometry(geo), new THREE.LineBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.22 })));
      }
      // Center O
      root.add(new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 12), new THREE.MeshStandardMaterial({ color: '#f43f5e', emissive: '#f43f5e', emissiveIntensity: 0.8 })));

      // Cutting Plane (P) at y = dPlane
      const plane = new THREE.Mesh(
        new THREE.PlaneGeometry(4.2, 4.2),
        new THREE.MeshStandardMaterial({ color: '#6366f1', transparent: true, opacity: 0.28, side: THREE.DoubleSide })
      );
      plane.rotation.x = -Math.PI / 2;
      plane.position.y = dPlane;
      root.add(plane);

      addSegment(THREE, root, [0, 0, 0], [0, dPlane, 0], 0.024, '#f43f5e');
      if (dPlane < R) {
        const rC = Math.sqrt(Math.max(0.001, R * R - dPlane * dPlane));
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(rC, 0.032, 12, 48),
          new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#facc15', emissiveIntensity: 0.9 })
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.y = dPlane;
        root.add(ring);
        const disc = new THREE.Mesh(new THREE.CircleGeometry(rC, 40), sectionMat);
        disc.rotation.x = -Math.PI / 2;
        disc.position.y = dPlane;
        root.add(disc);
      }
      runtime.callouts = [
        { label: `Tâm O (R=${R})`, pos: [0.18, 0, 0], color: '#f43f5e' },
        { label: `Mặt phẳng (P): d = ${dPlane.toFixed(2)}`, pos: [1.4, dPlane + 0.14, 0], color: '#facc15' }
      ];
      return;
    }

    if (sceneType === 'oxyz_vector') {
      runtime.fit = 7.8;
      const ux = Number(params.ux ?? 2);
      const uy = Number(params.uy ?? 1);
      const uz = Number(params.uz ?? 0);
      const vx = Number(params.vx ?? 0);
      const vy = Number(params.vy ?? 2);
      const vz = Number(params.vz ?? 1);

      const grid = new THREE.GridHelper(6, 12, '#334155', '#1e293b');
      root.add(grid);

      // Axes Ox (Red), Oy (Green), Oz (Blue) — mapped to Three.js (x, z, y) so Oz points Up like Vietnamese textbook!
      const to3D = (x, y, z) => [x * 0.75, z * 0.75, y * 0.75];
      addVectorArrow(THREE, root, [0, 0, 0], to3D(3.6, 0, 0), '#ef4444');
      addVectorArrow(THREE, root, [0, 0, 0], to3D(0, 3.6, 0), '#22c55e');
      addVectorArrow(THREE, root, [0, 0, 0], to3D(0, 0, 3.6), '#3b82f6');

      const uEnd = to3D(ux, uy, uz);
      const vEnd = to3D(vx, vy, vz);
      addVectorArrow(THREE, root, [0, 0, 0], uEnd, '#38bdf8');
      addVectorArrow(THREE, root, [0, 0, 0], vEnd, '#facc15');

      const m = computeGeometryMetrics('oxyz_vector', params);
      const [nx, ny, nz] = m.cross;
      const scaleN = m.areaPara > 3.2 ? 3.2 / m.areaPara : 1;
      const nEnd = to3D(nx * scaleN, ny * scaleN, nz * scaleN);
      if (m.areaPara > 0.05) {
        addVectorArrow(THREE, root, [0, 0, 0], nEnd, '#d946ef');
        // Parallelogram spanned by u and v
        const uvSum = [uEnd[0] + vEnd[0], uEnd[1] + vEnd[1], uEnd[2] + vEnd[2]];
        const pGeo = new THREE.BufferGeometry();
        pGeo.setAttribute('position', new THREE.Float32BufferAttribute([
          0, 0, 0, ...uEnd, ...uvSum,
          0, 0, 0, ...uvSum, ...vEnd
        ], 3));
        pGeo.computeVertexNormals();
        root.add(new THREE.Mesh(pGeo, new THREE.MeshStandardMaterial({ color: '#38bdf8', transparent: true, opacity: 0.25, side: THREE.DoubleSide })));
      }

      runtime.callouts = [
        { label: 'Ox', pos: to3D(3.8, 0, 0), color: '#ef4444' },
        { label: 'Oy', pos: to3D(0, 3.8, 0), color: '#22c55e' },
        { label: 'Oz', pos: to3D(0, 0, 3.8), color: '#3b82f6' },
        { label: `u(${ux},${uy},${uz})`, pos: uEnd, color: '#38bdf8' },
        { label: `v(${vx},${vy},${vz})`, pos: vEnd, color: '#facc15' },
        ...(m.areaPara > 0.05 ? [{ label: `[u,v]=(${nx},${ny},${nz})`, pos: nEnd, color: '#e879f9' }] : [])
      ];
    }
  }
};
