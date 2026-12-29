// Physics 3D Scene Builder (9 Topics) + Scientific Formulas Engine
// 1. mechanics | 2. motion | 3. oscillation | 4. waves | 5. circuit
// 6. ohm | 7. optics_prism | 8. lens | 9. magnetic

export const computePhysicsMetrics = (topic, params = {}) => {
  const g = Number(params.gravity ?? 9.8);

  if (topic === 'mechanics') {
    const angleDeg = Number(params.angleDeg ?? 30);
    const mass = Number(params.mass ?? 2.0);
    const mu = Number(params.friction ?? 0.2);
    const rad = (angleDeg * Math.PI) / 180;
    const P = mass * g;
    const Px = P * Math.sin(rad);
    const N = P * Math.cos(rad);
    const FmsMax = mu * N;
    const netF = Math.max(0, Px - FmsMax);
    const accel = netF / mass;
    return {
      P: Number(P.toFixed(2)),
      Px: Number(Px.toFixed(2)),
      N: Number(N.toFixed(2)),
      Fms: Number(Math.min(Px, FmsMax).toFixed(2)),
      accel: Number(accel.toFixed(3)),
      sliding: Px > FmsMax
    };
  }

  if (topic === 'motion') {
    const v0 = Number(params.v0 ?? 15);
    const angleDeg = Number(params.launchAngle ?? 45);
    const h0 = Number(params.h0 ?? 0);
    const rad = (angleDeg * Math.PI) / 180;
    const vx = v0 * Math.cos(rad);
    const vy = v0 * Math.sin(rad);
    const tFlight = (vy + Math.sqrt(vy * vy + 2 * g * h0)) / g;
    const rangeL = vx * tFlight;
    const hMax = h0 + (vy * vy) / (2 * g);
    return {
      vx: Number(vx.toFixed(2)),
      vy: Number(vy.toFixed(2)),
      tFlight: Number(tFlight.toFixed(2)),
      rangeL: Number(rangeL.toFixed(2)),
      hMax: Number(hMax.toFixed(2))
    };
  }

  if (topic === 'oscillation' || topic === 'pendulum') {
    const oscType = params.oscType || 'pendulum';
    const l = Number(params.length ?? 1.0);
    const m = Number(params.mass ?? 0.5);
    const k = Number(params.springK ?? 20);
    const amp = Number(params.amplitude ?? 18);
    const T = oscType === 'spring'
      ? 2 * Math.PI * Math.sqrt(m / Math.max(0.1, k))
      : 2 * Math.PI * Math.sqrt(l / Math.max(0.1, g));
    const freq = 1 / T;
    const omega = (2 * Math.PI) / T;
    return {
      T: Number(T.toFixed(3)),
      freq: Number(freq.toFixed(3)),
      omega: Number(omega.toFixed(3)),
      amp
    };
  }

  if (topic === 'waves') {
    const amp = Number(params.waveAmp ?? 0.45);
    const freq = Number(params.waveFreq ?? 2.0);
    const speed = Number(params.waveSpeed ?? 4.0);
    const lambda = speed / Math.max(0.1, freq);
    const period = 1 / Math.max(0.1, freq);
    return {
      amp: Number(amp.toFixed(2)),
      freq: Number(freq.toFixed(2)),
      speed: Number(speed.toFixed(2)),
      lambda: Number(lambda.toFixed(2)),
      period: Number(period.toFixed(3))
    };
  }

  if (topic === 'circuit') {
    const U = Number(params.voltage ?? 12);
    const R1 = Number(params.r1 ?? 10);
    const R2 = Number(params.r2 ?? 20);
    const mode = params.circuitType || 'series';
    const switchOn = params.switchOn !== false;
    const Req = mode === 'parallel' ? (R1 * R2) / (R1 + R2) : (R1 + R2);
    const I = switchOn ? U / Math.max(0.1, Req) : 0;
    const U1 = !switchOn ? 0 : (mode === 'parallel' ? U : I * R1);
    const U2 = !switchOn ? 0 : (mode === 'parallel' ? U : I * R2);
    const I1 = !switchOn ? 0 : (mode === 'parallel' ? U / R1 : I);
    const I2 = !switchOn ? 0 : (mode === 'parallel' ? U / R2 : I);
    return {
      Req: Number(Req.toFixed(2)),
      I: Number(I.toFixed(3)),
      U1: Number(U1.toFixed(2)),
      U2: Number(U2.toFixed(2)),
      I1: Number(I1.toFixed(3)),
      I2: Number(I2.toFixed(3)),
      Ptotal: Number((U * I).toFixed(2))
    };
  }

  if (topic === 'ohm') {
    const U = Number(params.voltage ?? 12);
    const R = Number(params.resistance ?? 12);
    const I = U / Math.max(0.1, R);
    const P = U * I;
    return {
      U,
      R,
      I: Number(I.toFixed(3)),
      P: Number(P.toFixed(2))
    };
  }

  if (topic === 'optics_prism') {
    const iDeg = Number(params.incidentAngle ?? 42);
    const nRed = Number(params.refractiveIndex ?? 1.50);
    const nViolet = Number((nRed + 0.04).toFixed(2));
    const iRad = (iDeg * Math.PI) / 180;
    const sinR = Math.min(0.99, Math.sin(iRad) / nRed);
    const rDeg = (Math.asin(sinR) * 180) / Math.PI;
    const sinRV = Math.min(0.99, Math.sin(iRad) / nViolet);
    const rVioletDeg = (Math.asin(sinRV) * 180) / Math.PI;
    return {
      iDeg,
      nRed,
      nViolet,
      rDeg: Number(rDeg.toFixed(2)),
      rVioletDeg: Number(rVioletDeg.toFixed(2)),
      dispersionAngle: Number(Math.abs(rDeg - rVioletDeg).toFixed(2))
    };
  }

  if (topic === 'lens' || topic === 'optics') {
    const isConv = (params.lensType || 'converging') === 'converging';
    const fAbs = Number(params.focalLength ?? 1.2);
    const f = isConv ? fAbs : -fAbs;
    const d = Number(params.objectDist ?? 2.2);
    const denom = d - f;
    const dPrime = Math.abs(denom) < 0.05 ? Infinity : (d * f) / denom;
    const k = Number.isFinite(dPrime) ? -dPrime / d : Infinity;
    const imageNature = !Number.isFinite(dPrime)
      ? 'Ảnh ở vô cực'
      : dPrime > 0
        ? 'Ảnh thật, ngược chiều'
        : 'Ảnh ảo, cùng chiều';
    return {
      f: Number(f.toFixed(2)),
      d: Number(d.toFixed(2)),
      dPrime: Number.isFinite(dPrime) ? Number(dPrime.toFixed(2)) : '∞',
      k: Number.isFinite(k) ? Number(k.toFixed(2)) : '∞',
      imageNature
    };
  }

  if (topic === 'magnetic') {
    const I = Number(params.magCurrent ?? 2.5);
    const turns = Number(params.coilTurns ?? 500);
    const coilLen = Number(params.coilLen ?? 0.25);
    const mu0 = 4 * Math.PI * 1e-7;
    const B = mu0 * (turns / Math.max(0.05, coilLen)) * Math.abs(I);
    return {
      I,
      turns,
      coilLen,
      B_mT: Number((B * 1000).toFixed(3))
    };
  }

  return {};
};

const createLcdTex = (THREE, line1, line2, accent = '#38bdf8') => {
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
  ctx.font = 'bold 19px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(line1, 128, 42);
  ctx.fillStyle = accent;
  ctx.font = 'bold 36px monospace';
  ctx.fillText(line2, 128, 94);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
};

const addSegmentRod = (THREE, parent, a, b, radius, mat) => {
  const pA = new THREE.Vector3(...a);
  const pB = new THREE.Vector3(...b);
  const diff = pB.clone().sub(pA);
  const len = diff.length();
  if (len < 1e-4) return null;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 10), mat);
  m.position.copy(pA.clone().add(pB).multiplyScalar(0.5));
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), diff.normalize());
  parent.add(m);
  return m;
};

export const physicsSceneBuilder = {
  build({ THREE, scene, root, runtime, sceneType, params }) {
    scene.background = new THREE.Color('#1a2333');
    const metalMat = new THREE.MeshStandardMaterial({ color: '#cbd5e1', metalness: 0.85, roughness: 0.2 });
    const darkMat = new THREE.MeshStandardMaterial({ color: '#0f172a', metalness: 0.55, roughness: 0.35 });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#dbeafe', transparent: true, opacity: 0.3, roughness: 0.05, clearcoat: 1, side: THREE.DoubleSide
    });

    const addBench = (w = 10.2) => {
      const bench = new THREE.Mesh(
        new THREE.BoxGeometry(w, 0.24, 4.6),
        new THREE.MeshStandardMaterial({ color: '#273244', roughness: 0.45 })
      );
      bench.position.set(0, -1.9, 0);
      bench.receiveShadow = true;
      root.add(bench);
    };

    const m = computePhysicsMetrics(sceneType, params);

    if (sceneType === 'mechanics') {
      runtime.fit = 8.2;
      addBench();
      const rad = ((Number(params.angleDeg ?? 30)) * Math.PI) / 180;
      const rampLen = 4.6;
      const rampGroup = new THREE.Group();
      rampGroup.position.set(-1.8, -1.75, 0);
      rampGroup.rotation.z = rad;
      root.add(rampGroup);

      const plank = new THREE.Mesh(new THREE.BoxGeometry(rampLen, 0.14, 1.5), new THREE.MeshStandardMaterial({ color: '#9a6b42', roughness: 0.6 }));
      plank.position.set(rampLen / 2, 0.07, 0);
      rampGroup.add(plank);

      const block = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.45, 0.65), new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.3 }));
      block.position.set(rampLen - 0.8, 0.37, 0);
      rampGroup.add(block);

      // Force Arrows attached to Block
      const fGravity = new THREE.ArrowHelper(new THREE.Vector3(Math.sin(rad), -Math.cos(rad), 0), new THREE.Vector3(0, 0, 0), 1.1, 0xef4444);
      const fNormal = new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 0), 0.9, 0x22c55e);
      const fFriction = new THREE.ArrowHelper(new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 0, 0), 0.75, 0xf59e0b);
      block.add(fGravity, fNormal, fFriction);

      runtime.custom = { block, rampLen, accel: m.accel, sliding: m.sliding, posS: 0 };
      runtime.callouts = [
        { label: `Góc nghiêng α = ${params.angleDeg ?? 30}°`, pos: [-1.4, -1.4, 0.6], color: '#f59e0b' },
        { label: `Gia tốc a = ${m.accel} m/s²`, pos: [0.6, 0.4, 0], color: '#38bdf8' }
      ];
      return;
    }

    if (sceneType === 'motion') {
      runtime.fit = 9.0;
      addBench(11.5);
      const v0 = Number(params.v0 ?? 15);
      const rad = ((Number(params.launchAngle ?? 45)) * Math.PI) / 180;
      const g = Number(params.gravity ?? 9.8);
      const scale = 0.22;
      const startX = -4.2;
      const startY = -1.65 + Number(params.h0 ?? 0) * scale;

      // Launcher Cannon
      const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.9, 18), darkMat);
      cannon.position.set(startX, startY, 0);
      cannon.rotation.z = rad - Math.PI / 2;
      root.add(cannon);

      // Parabolic Trajectory Curve
      const pts = [];
      const steps = 40;
      for (let i = 0; i <= steps; i++) {
        const t = (m.tFlight * i) / steps;
        const x = startX + v0 * Math.cos(rad) * t * scale;
        const y = startY + (v0 * Math.sin(rad) * t - 0.5 * g * t * t) * scale;
        pts.push(new THREE.Vector3(Math.min(5.2, x), Math.max(-1.75, y), 0));
      }
      const curve = new THREE.CatmullRomCurve3(pts);
      const trail = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 48, 0.03, 8, false),
        new THREE.MeshBasicMaterial({ color: '#38bdf8' })
      );
      root.add(trail);

      const ball = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 20, 16),
        new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#f59e0b', emissiveIntensity: 0.7 })
      );
      ball.position.copy(pts[0]);
      root.add(ball);

      runtime.custom = { curve, ball, tFlight: Math.max(0.4, m.tFlight), elapsed: 0 };
      runtime.callouts = [
        { label: `Tầm xa L = ${m.rangeL} m`, pos: [pts[pts.length - 1].x, -1.4, 0], color: '#38bdf8' },
        { label: `H_max = ${m.hMax} m`, pos: [pts[Math.floor(steps / 2)].x, pts[Math.floor(steps / 2)].y + 0.3, 0], color: '#facc15' }
      ];
      return;
    }

    if (sceneType === 'oscillation' || sceneType === 'pendulum') {
      runtime.fit = 7.8;
      addBench();
      const oscType = params.oscType || 'pendulum';
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 1.4), darkMat);
      base.position.set(0, -1.72, 0);
      root.add(base);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.7, 18), metalMat);
      pole.position.set(-0.9, 0.12, 0);
      root.add(pole);
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.2, 14), metalMat);
      arm.rotation.z = Math.PI / 2;
      arm.position.set(-0.35, 1.9, 0);
      root.add(arm);

      if (oscType === 'spring') {
        const springPts = [];
        for (let i = 0; i <= 70; i++) {
          const t = i / 70;
          const ang = t * Math.PI * 14;
          springPts.push(new THREE.Vector3(Math.cos(ang) * 0.16, -t * 1.6, Math.sin(ang) * 0.16));
        }
        const springCurve = new THREE.CatmullRomCurve3(springPts);
        const springMesh = new THREE.Mesh(new THREE.TubeGeometry(springCurve, 80, 0.025, 8, false), metalMat);
        springMesh.position.set(0.2, 1.9, 0);
        root.add(springMesh);

        const weight = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.42, 24), new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.8, roughness: 0.2 }));
        weight.position.set(0.2, 0.2, 0);
        root.add(weight);
        runtime.custom = { oscType: 'spring', springMesh, weight, omega: m.omega };
      } else {
        const wireLen = 1.1 + Number(params.length ?? 1.0) * 0.85;
        const pivot = new THREE.Group();
        pivot.position.set(0.2, 1.9, 0);
        root.add(pivot);
        const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, wireLen, 10), metalMat);
        wire.position.set(0, -wireLen / 2, 0);
        pivot.add(wire);
        const bob = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 18), new THREE.MeshStandardMaterial({ color: '#f59e0b', metalness: 0.85, roughness: 0.2 }));
        bob.position.set(0, -wireLen, 0);
        pivot.add(bob);
        runtime.custom = { oscType: 'pendulum', pivot, omega: m.omega };
      }

      runtime.callouts = [
        { label: `Chu kì T = ${m.T} s | f = ${m.freq} Hz`, pos: [0.2, 2.05, 0], color: '#38bdf8' }
      ];
      return;
    }

    if (sceneType === 'waves') {
      runtime.fit = 8.4;
      const count = 36;
      const balls = [];
      for (let i = 0; i < count; i++) {
        const x = -3.8 + (i / (count - 1)) * 7.6;
        const sp = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 16, 12),
          new THREE.MeshStandardMaterial({ color: i % 6 === 0 ? '#facc15' : '#38bdf8', emissive: '#0284c7', emissiveIntensity: 0.35 })
        );
        sp.position.set(x, 0, 0);
        root.add(sp);
        balls.push({ mesh: sp, x });
      }
      const axis = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 8.2, 8), new THREE.MeshBasicMaterial({ color: '#64748b' }));
      axis.rotation.z = Math.PI / 2;
      root.add(axis);
      runtime.custom = { balls, amp: m.amp, freq: m.freq, lambda: m.lambda };
      runtime.callouts = [
        { label: `Bước sóng λ = ${m.lambda} m | f = ${m.freq} Hz`, pos: [0, 1.35, 0], color: '#38bdf8' }
      ];
      return;
    }

    if (sceneType === 'circuit') {
      runtime.fit = 7.6;
      addBench();
      const mode = params.circuitType || 'series';
      const switchOn = params.switchOn !== false;

      const board = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.16, 3.0), new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.45 }));
      board.position.set(0, -1.7, 0);
      root.add(board);

      const lcd = new THREE.Mesh(
        new THREE.PlaneGeometry(1.75, 0.85),
        new THREE.MeshBasicMaterial({ map: createLcdTex(THREE, `${mode === 'parallel' ? 'SONG SONG' : 'NỐI TIẾP'} R=${m.Req}Ω`, `I = ${m.I} A`, '#22c55e') })
      );
      lcd.position.set(0, -0.35, -1.25);
      root.add(lcd);

      const p1 = m.U1 * m.I1;
      const p2 = m.U2 * m.I2;
      const b1Pos = mode === 'parallel' ? [0.6, -1.2, -0.45] : [-0.7, -1.2, 0.45];
      const b2Pos = mode === 'parallel' ? [0.6, -1.2, 0.55] : [1.1, -1.2, 0.45];

      [
        { pos: b1Pos, pow: p1, lbl: `Đèn 1 (${m.U1}V)` },
        { pos: b2Pos, pow: p2, lbl: `Đèn 2 (${m.U2}V)` }
      ].forEach(b => {
        const bulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.28, 22, 16),
          new THREE.MeshStandardMaterial({
            color: '#fef08a',
            emissive: '#facc15',
            emissiveIntensity: switchOn ? Math.min(2.4, b.pow * 0.18) : 0,
            transparent: true,
            opacity: 0.88
          })
        );
        bulb.position.set(...b.pos);
        root.add(bulb);
      });

      const wireMat = new THREE.MeshStandardMaterial({ color: switchOn ? '#ef4444' : '#64748b' });
      addSegmentRod(THREE, root, [-2.0, -1.58, 0.45], [2.0, -1.58, 0.45], 0.03, wireMat);
      addSegmentRod(THREE, root, [-2.0, -1.58, -0.45], [2.0, -1.58, -0.45], 0.03, wireMat);
      addSegmentRod(THREE, root, [-2.0, -1.58, -0.45], [-2.0, -1.58, 0.45], 0.03, wireMat);
      addSegmentRod(THREE, root, [2.0, -1.58, -0.45], [2.0, -1.58, 0.45], 0.03, wireMat);

      runtime.callouts = [
        { label: `Đèn 1: U₁=${m.U1}V`, pos: [b1Pos[0], b1Pos[1] + 0.45, b1Pos[2]], color: '#facc15' },
        { label: `Đèn 2: U₂=${m.U2}V`, pos: [b2Pos[0], b2Pos[1] + 0.45, b2Pos[2]], color: '#facc15' }
      ];
      return;
    }

    if (sceneType === 'ohm') {
      runtime.fit = 7.4;
      addBench();
      const board = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.16, 2.8), new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.5 }));
      board.position.set(0, -1.7, 0);
      root.add(board);

      const psu = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.9, 0.9), darkMat);
      psu.position.set(-1.5, -1.18, -0.5);
      root.add(psu);

      const lcd = new THREE.Mesh(
        new THREE.PlaneGeometry(1.5, 0.78),
        new THREE.MeshBasicMaterial({ map: createLcdTex(THREE, `U=${m.U}V | R=${m.R}Ω`, `${m.I} A`, '#38bdf8') })
      );
      lcd.position.set(0, -0.4, -1.2);
      root.add(lcd);

      const resBox = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.35, 0.45), new THREE.MeshStandardMaterial({ color: '#0284c7', roughness: 0.3 }));
      resBox.position.set(0, -1.45, 0.65);
      root.add(resBox);

      const bulbGlass = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 24, 18),
        new THREE.MeshStandardMaterial({ color: '#fef08a', emissive: '#facc15', emissiveIntensity: Math.min(2.5, m.I * 0.85), transparent: true, opacity: 0.88 })
      );
      bulbGlass.position.set(1.5, -1.12, 0.3);
      root.add(bulbGlass);

      const wireMat = new THREE.MeshStandardMaterial({ color: '#ef4444' });
      addSegmentRod(THREE, root, [-1.5, -1.58, -0.5], [-1.5, -1.58, 0.65], 0.03, wireMat);
      addSegmentRod(THREE, root, [-1.5, -1.58, 0.65], [1.5, -1.58, 0.65], 0.03, wireMat);
      addSegmentRod(THREE, root, [1.5, -1.58, 0.65], [1.5, -1.58, -0.5], 0.03, wireMat);
      addSegmentRod(THREE, root, [1.5, -1.58, -0.5], [-1.5, -1.58, -0.5], 0.03, wireMat);

      // Moving Current Charge Particles
      const charges = [];
      for (let i = 0; i < 12; i++) {
        const ch = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), new THREE.MeshBasicMaterial({ color: '#38bdf8' }));
        root.add(ch);
        charges.push({ mesh: ch, phase: i / 12 });
      }
      runtime.custom = { charges, currentI: m.I };
      runtime.callouts = [
        { label: `Biến trở R = ${m.R} Ω`, pos: [0, -1.1, 0.65], color: '#38bdf8' },
        { label: `P = ${m.P} W`, pos: [1.5, -0.65, 0.3], color: '#facc15' }
      ];
      return;
    }

    if (sceneType === 'optics_prism') {
      runtime.fit = 8.2;
      addBench();
      // Triangular Glass Prism
      const tri = new THREE.Shape();
      tri.moveTo(0, 0.95);
      tri.lineTo(-0.95, -0.7);
      tri.lineTo(0.95, -0.7);
      tri.closePath();
      const prismGeo = new THREE.ExtrudeGeometry(tri, { depth: 1.4, bevelEnabled: false });
      prismGeo.translate(0, 0, -0.7);
      const prism = new THREE.Mesh(prismGeo, glassMat);
      prism.position.set(0, -0.8, 0);
      root.add(prism);

      const iRad = ((m.iDeg - 30) * Math.PI) / 180;
      const srcPos = [-3.4, -0.8 - Math.sin(iRad) * 1.4, 0];
      const hitPos = [-0.45, -0.8, 0];

      const laser = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.6, 16), darkMat);
      laser.rotation.z = Math.PI / 2;
      laser.position.set(...srcPos);
      root.add(laser);

      addSegmentRod(THREE, root, srcPos, hitPos, 0.032, new THREE.MeshBasicMaterial({ color: '#ffffff' }));

      // 7 Rainbow Dispersed Rays
      const rainbow = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6'];
      rainbow.forEach((col, idx) => {
        const yEnd = -0.35 - idx * 0.18 - (m.nRed - 1.4) * 0.6;
        addSegmentRod(THREE, root, hitPos, [0.45, -0.82 - idx * 0.03, 0], 0.016, new THREE.MeshBasicMaterial({ color: col }));
        addSegmentRod(THREE, root, [0.45, -0.82 - idx * 0.03, 0], [3.3, yEnd, 0], 0.022, new THREE.MeshBasicMaterial({ color: col }));
      });

      const screen = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.2, 1.8), new THREE.MeshStandardMaterial({ color: '#f8fafc' }));
      screen.position.set(3.35, -0.85, 0);
      root.add(screen);

      runtime.callouts = [
        { label: `Lăng kính (n = ${m.nRed})`, pos: [0, 0.35, 0], color: '#38bdf8' },
        { label: `Quang phổ 7 màu (r = ${m.rDeg}°)`, pos: [3.2, 0.4, 0], color: '#facc15' }
      ];
      return;
    }

    if (sceneType === 'lens' || sceneType === 'optics') {
      runtime.fit = 8.4;
      addBench();
      const isConv = (params.lensType || 'converging') === 'converging';
      const dObj = Number(params.objectDist ?? 2.2);
      const f = Number(params.focalLength ?? 1.2);

      const rail = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.12, 0.4), metalMat);
      rail.position.set(0, -1.72, 0);
      root.add(rail);

      const lens = new THREE.Mesh(new THREE.SphereGeometry(0.9, 28, 20), glassMat);
      lens.scale.set(isConv ? 0.22 : 0.11, 1.0, 1.0);
      lens.position.set(0, -0.55, 0);
      root.add(lens);

      const obj = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 0.9, 16), new THREE.MeshStandardMaterial({ color: '#ef4444' }));
      obj.position.set(-dObj, -1.2, 0);
      root.add(obj);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.25, 14), new THREE.MeshStandardMaterial({ color: '#facc15', emissive: '#f59e0b', emissiveIntensity: 1.4 }));
      tip.position.set(-dObj, -0.62, 0);
      root.add(tip);

      const imgD = isConv && dObj > f ? Math.min(3.1, (dObj * f) / (dObj - f)) : 2.6;
      const screen = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.7, 1.4), new THREE.MeshStandardMaterial({ color: '#f8fafc' }));
      screen.position.set(imgD, -0.8, 0);
      root.add(screen);

      const rayMat = new THREE.MeshBasicMaterial({ color: '#facc15' });
      const objTop = [-dObj, -0.55, 0];
      const imgY = isConv && dObj > f ? -0.55 - (imgD / dObj) * 0.45 : -0.15;
      addSegmentRod(THREE, root, objTop, [0, -0.55, 0], 0.018, rayMat);
      addSegmentRod(THREE, root, [0, -0.55, 0], [imgD, imgY, 0], 0.018, rayMat);
      addSegmentRod(THREE, root, objTop, [0, -0.2, 0], 0.018, rayMat);
      addSegmentRod(THREE, root, [0, -0.2, 0], [imgD, isConv ? imgY : 0.15, 0], 0.018, rayMat);

      runtime.callouts = [
        { label: `Vật d = ${m.d} m`, pos: [-dObj, -0.2, 0], color: '#ef4444' },
        { label: `Ảnh d' = ${m.dPrime} m (${m.imageNature})`, pos: [imgD, 0.25, 0], color: '#facc15' }
      ];
      return;
    }

    // Magnetic Field ('magnetic')
    runtime.fit = 8.0;
    addBench();
    // Bar Magnet N (Red) - S (Blue)
    const nPole = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.55, 0.55), new THREE.MeshStandardMaterial({ color: '#dc2626', roughness: 0.3 }));
    nPole.position.set(-0.7, -0.9, 0);
    root.add(nPole);
    const sPole = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.55, 0.55), new THREE.MeshStandardMaterial({ color: '#2563eb', roughness: 0.3 }));
    sPole.position.set(0.7, -0.9, 0);
    root.add(sPole);

    // Copper Solenoid Coils around Magnet
    const coilPts = [];
    for (let i = 0; i <= 90; i++) {
      const t = i / 90;
      const ang = t * Math.PI * 16;
      coilPts.push(new THREE.Vector3(-1.3 + t * 2.6, -0.9 + Math.cos(ang) * 0.45, Math.sin(ang) * 0.45));
    }
    const coil = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coilPts), 120, 0.032, 8, false),
      new THREE.MeshStandardMaterial({ color: '#d97706', metalness: 0.85, roughness: 0.2 })
    );
    root.add(coil);

    // 3D Magnetic Field Lines
    const fieldMat = new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.65 });
    [0, Math.PI / 3, (2 * Math.PI) / 3, Math.PI, (4 * Math.PI) / 3, (5 * Math.PI) / 3].forEach((rotX) => {
      const loopCurve = new THREE.CubicBezierCurve3(
        new THREE.Vector3(-1.4, -0.9, 0),
        new THREE.Vector3(-2.6, -0.9 + Math.cos(rotX) * 1.9, Math.sin(rotX) * 1.9),
        new THREE.Vector3(2.6, -0.9 + Math.cos(rotX) * 1.9, Math.sin(rotX) * 1.9),
        new THREE.Vector3(1.4, -0.9, 0)
      );
      root.add(new THREE.Mesh(new THREE.TubeGeometry(loopCurve, 36, 0.016, 6, false), fieldMat));
    });

    // Small Compasses
    [[-2.2, -1.65, 0.9], [0, -1.65, 1.3], [2.2, -1.65, 0.9]].forEach(([cx, cy, cz]) => {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 20), darkMat);
      disc.position.set(cx, cy, cz);
      root.add(disc);
      const needle = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.04, 0.06), new THREE.MeshStandardMaterial({ color: '#ef4444' }));
      needle.position.set(cx, cy + 0.06, cz);
      root.add(needle);
    });

    runtime.callouts = [
      { label: 'Cực Bắc (N)', pos: [-0.9, -0.45, 0], color: '#ef4444' },
      { label: 'Cực Nam (S)', pos: [0.9, -0.45, 0], color: '#3b82f6' },
      { label: `Cảm ứng từ B = ${m.B_mT} mT`, pos: [0, 0.95, 0], color: '#38bdf8' }
    ];
  },

  animate(runtime, now, dt, sceneType, params) {
    const c = runtime.custom || {};
    const playing = params.isPlaying !== false;
    if (!playing) return;

    if (sceneType === 'mechanics' && c.block) {
      if (c.sliding && c.accel > 0) {
        c.posS = (c.posS + dt * (0.6 + c.accel * 0.22)) % (c.rampLen - 1.0);
        c.block.position.x = (c.rampLen - 0.8) - c.posS;
      }
    } else if (sceneType === 'motion' && c.curve && c.ball) {
      c.elapsed = (c.elapsed + dt) % c.tFlight;
      const u = Math.min(1, c.elapsed / c.tFlight);
      c.ball.position.copy(c.curve.getPointAt(u));
    } else if ((sceneType === 'oscillation' || sceneType === 'pendulum') && c.omega) {
      const t = now / 1000;
      if (c.oscType === 'spring' && c.springMesh && c.weight) {
        const stretch = 1 + 0.25 * Math.cos(c.omega * t);
        c.springMesh.scale.y = stretch;
        c.weight.position.y = 1.9 - 1.6 * stretch - 0.2;
      } else if (c.pivot) {
        const ampRad = ((Number(params.amplitude ?? 18)) * Math.PI) / 180;
        c.pivot.rotation.z = ampRad * Math.cos(c.omega * t);
      }
    } else if (sceneType === 'waves' && Array.isArray(c.balls)) {
      const t = now / 1000;
      const k = (2 * Math.PI) / Math.max(0.4, c.lambda);
      const w = 2 * Math.PI * c.freq;
      c.balls.forEach((b) => {
        b.mesh.position.y = c.amp * Math.cos(w * t - k * b.x);
      });
    } else if (sceneType === 'ohm' && Array.isArray(c.charges)) {
      const spd = Math.min(1.6, Math.max(0.05, (c.currentI || 0.5) * 0.25));
      c.charges.forEach((ch) => {
        ch.phase = (ch.phase + dt * spd) % 1;
        const p = ch.phase * 4;
        if (p < 1) ch.mesh.position.set(-1.5 + p * 3.0, -1.56, 0.65);
        else if (p < 2) ch.mesh.position.set(1.5, -1.56, 0.65 - (p - 1) * 1.15);
        else if (p < 3) ch.mesh.position.set(1.5 - (p - 2) * 3.0, -1.56, -0.5);
        else ch.mesh.position.set(-1.5, -1.56, -0.5 + (p - 3) * 1.15);
      });
    }
  }
};
