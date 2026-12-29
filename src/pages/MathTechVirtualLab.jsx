import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Calculator,
  Cpu,
  Save,
  Pyramid,
  Box,
  Cone,
  Cylinder,
  Globe,
  Compass,
  Layers,
  Sigma
} from 'lucide-react';
import LabStudioShell, { useLabPresentation } from '../components/LabStudioShell';
import UniversalThreeEngine from '../components/UniversalThreeEngine';
import TextbookLabEngine from '../components/TextbookLabEngine';
import { mathTechSceneBuilder, computeGeometryMetrics } from '../lab3d/mathTechSceneBuilder';
import {
  MATHTECH_TEXTBOOK_LABS,
  MATHTECH_SAFETY_RULES,
  MATHTECH_SAFETY_EMERGENCY,
  MATHTECH_SAFETY_QUIZ
} from '../data/mathTechTextbookLabs';
import { playClickSound, playSuccessSound } from '../utils/labSoundEffects';

const MATH_TECH_TOPICS = [
  { id: 'pyramid_regular', label: '1. Chóp tứ giác đều', color: '#c2410c', icon: Pyramid, formula: 'V = (1/3)·a²·h  |  SM = √(h² + (a/2)²)  |  R_ngoại tiếp = SA² / (2h)  |  S_td = a²(1 - k)²' },
  { id: 'pyramid_sa_perp', label: '2. Chóp SA ⊥ (ABCD)', color: '#ea580c', icon: Pyramid, formula: 'V = (1/3)·a²·h  |  1/d²(A,(SBC)) = 1/SA² + 1/AB²  ⇒  d = (a·h)/√(a² + h²)' },
  { id: 'prism_tri', label: '3. Lăng trụ đứng', color: '#d97706', icon: Layers, formula: 'S_đáy = (a²√3)/4  |  V = S_đáy·h  |  R_cầu = √((a/√3)² + (h/2)²)' },
  { id: 'cube_box', label: '4. Hình hộp & Đường chéo', color: '#0284c7', icon: Box, formula: 'V = a·b·h  |  Đường chéo D = √(a² + b² + h²)  |  R_ngoại tiếp = D / 2' },
  { id: 'cone_rot', label: '5. Khối Nón & Thiết diện', color: '#0891b2', icon: Cone, formula: 'l = √(R² + h²)  |  Sxq = πRl  |  V = (1/3)πR²h  |  S_thiết diện qua trục = R·h' },
  { id: 'cylinder_rot', label: '6. Khối Trụ & Cắt // trục', color: '#0f766e', icon: Cylinder, formula: 'Sxq = 2πRh  |  V = πR²h  |  Bề rộng thiết diện w = 2√(R² - d²)  |  S_td = w·h' },
  { id: 'sphere_section', label: '7. Mặt cầu & Mặt phẳng', color: '#6366f1', icon: Globe, formula: 'S = 4πR²  |  V = (4/3)πR³  |  Giao tuyến (d < R): r = √(R² - d²)' },
  { id: 'oxyz_vector', label: '8. Tọa độ Oxyz (Lớp 12)', color: '#7c3aed', icon: Compass, formula: 'u·v = uxvx + uyvy + uzvz  |  [u,v] ⊥ u, v  |  S_hình bình hành = |[u,v]|' },
  { id: 'logic', label: '9. Mạch Logic 3D (Công nghệ)', color: '#15803d', icon: Cpu, formula: 'AND: A·B  |  OR: A + B  |  XOR: A ⊕ B  |  NAND: ¬(A·B)' }
];

const GUIDED_BY_TOPIC = {
  pyramid_regular: [
    'Xoay khối chóp S.ABCD 360° để quan sát đường cao SO (đỏ) và trung đoạn SM (xanh lục).',
    'Bật nút "Mặt cầu ngoại tiếp" và kéo thanh tỉ lệ cắt thiết diện k để thấy hình vuông thiết diện thu nhỏ theo (1-k)².',
    'Bấm "Ghi số liệu đo" để lưu thể tích V, góc mặt bên α và bán kính R.'
  ],
  pyramid_sa_perp: [
    'Quan sát cạnh bên SA vuông góc đáy (ABCD) và đoạn AH màu vàng là khoảng cách d(A, (SBC)).',
    'Thay đổi chiều cao h = SA và cạnh đáy a để kiểm chứng công thức d = (a·h)/√(a² + h²).',
    'Bấm "Ghi số liệu đo" và trả lời câu hỏi Assessment.'
  ],
  prism_tri: [
    'Quan sát thiết diện chéo (A′BC) màu vàng cắt qua lăng trụ đứng tam giác đều.',
    'Bật "Mặt cầu ngoại tiếp" để xem hình cầu đi qua đủ 6 đỉnh lăng trụ.',
    'Bấm "Ghi số liệu đo" để lưu thể tích V và góc giữa (A′BC) với đáy.'
  ],
  cube_box: [
    'Quan sát đường chéo không gian AC′ màu vàng và mặt phẳng chéo (ACC′A′).',
    'Bật "Mặt cầu ngoại tiếp" để kiểm chứng bán kính R = D/2 = √(a² + b² + h²)/2.',
    'Bấm "Ghi số liệu đo" để hoàn tất bảng khảo sát.'
  ],
  cone_rot: [
    'Bật "Thiết diện qua trục" để quan sát tam giác cân cắt qua đỉnh S và đường kính đáy.',
    'Điều chỉnh bán kính R và chiều cao h để thấy đường sinh l = √(R² + h²) thay đổi trực tiếp.',
    'Bấm "Ghi số liệu đo" để ghi nhận Sxq, V và góc ở đỉnh 2α.'
  ],
  cylinder_rot: [
    'Kéo thanh khoảng cách d từ trục OO′ đến mặt phẳng thiết diện song song trục.',
    'Quan sát hình chữ nhật thiết diện thu hẹp bề rộng w = 2√(R² - d²) khi d tiến gần R.',
    'Bấm "Ghi số liệu đo" để lưu diện tích thiết diện.'
  ],
  sphere_section: [
    'Kéo khoảng cách d(O, (P)) từ 0 đến lớn hơn R để quan sát 3 vị trí tương đối giữa mặt phẳng và mặt cầu.',
    'Kiểm chứng bán kính đường tròn giao tuyến r = √(R² - d²) đạt cực đại (đường tròn lớn) khi d = 0.',
    'Bấm "Ghi số liệu đo" để lưu kết quả tương giao.'
  ],
  oxyz_vector: [
    'Điều chỉnh tọa độ vectơ u (xanh lam) và v (vàng) trong hệ trục Oxyz.',
    'Quan sát vectơ tích có hướng [u, v] màu tím luôn vuông góc với mặt phẳng chứa u và v.',
    'Bấm "Ghi số liệu đo" để lưu tích vô hướng, góc θ và diện tích hình bình hành.'
  ],
  logic: [
    'Chọn lần lượt các cổng logic AND, OR, XOR, NAND và bật/tắt 2 công tắc A, B.',
    'Đối chiếu trạng thái LED đầu ra với bảng chân trị chuẩn.',
    'Bấm "Ghi số liệu đo" để lưu kết quả thực hành mạch số.'
  ]
};

const ASSESSMENT_BY_TOPIC = {
  pyramid_regular: [
    {
      question: 'Hình chóp tứ giác đều có cạnh đáy a = 2, chiều cao h = 3 có thể tích bằng:',
      options: ['4', '6', '12', '2'],
      correctIndex: 0,
      explanation: 'V = (1/3)·S_đáy·h = (1/3)·2²·3 = 4.'
    },
    {
      question: 'Mặt phẳng song song đáy cắt khối chóp theo tỉ số chiều cao k = 0,5 từ đáy lên sẽ cho diện tích thiết diện bằng bao nhiêu lần diện tích đáy?',
      options: ['1/2', '1/4', '1/3', '3/4'],
      correctIndex: 1,
      explanation: 'Tỉ số đồng dạng là (1 - k) = 0,5 nên tỉ số diện tích là 0,5² = 1/4.'
    }
  ],
  pyramid_sa_perp: [
    {
      question: 'Cho hình chóp S.ABCD có đáy hình vuông cạnh a, SA ⊥ (ABCD) và SA = a. Khoảng cách d(A, (SBC)) bằng:',
      options: ['a√2 / 2', 'a', 'a√3 / 2', 'a / 2'],
      correctIndex: 0,
      explanation: 'd(A,(SBC)) = (SA·AB)/√(SA²+AB²) = a²/(a√2) = a√2 / 2.'
    },
    {
      question: 'Trong hình chóp S.ABCD có SA ⊥ (ABCD), hình chiếu vuông góc của SC lên mặt phẳng (ABCD) là:',
      options: ['AC', 'AB', 'BC', 'BD'],
      correctIndex: 0,
      explanation: 'Vì SA ⊥ (ABCD) nên A là hình chiếu của S ⇒ AC là hình chiếu của SC.'
    }
  ],
  prism_tri: [
    {
      question: 'Thể tích khối lăng trụ đứng tam giác đều cạnh đáy a, chiều cao h là:',
      options: ['(a²h√3)/4', '(a²h√3)/12', 'a²h', '(a²h)/2'],
      correctIndex: 0,
      explanation: 'V = S_đáy · h = (a²√3 / 4) · h.'
    },
    {
      question: 'Bán kính mặt cầu ngoại tiếp lăng trụ đứng có bán kính đường tròn ngoại tiếp đáy R_đáy và chiều cao h là:',
      options: ['√(R_đáy² + h²/4)', 'R_đáy + h/2', '√(R_đáy² + h²)', 'h/2'],
      correctIndex: 0,
      explanation: 'Theo định lý Pytago trong không gian: R = √(R_đáy² + (h/2)²).'
    }
  ],
  cube_box: [
    {
      question: 'Đường chéo không gian của hình lập phương cạnh a có độ dài bằng:',
      options: ['a√2', 'a√3', '2a', '3a'],
      correctIndex: 1,
      explanation: 'D = √(a² + a² + a²) = a√3.'
    },
    {
      question: 'Bán kính mặt cầu ngoại tiếp hình hộp chữ nhật kích thước a, b, c là:',
      options: ['√(a² + b² + c²) / 2', '√(a² + b² + c²)', '(a + b + c)/3', 'abc/2'],
      correctIndex: 0,
      explanation: 'Tâm mặt cầu là trung điểm đường chéo nên R = D/2 = √(a² + b² + c²)/2.'
    }
  ],
  cone_rot: [
    {
      question: 'Diện tích xung quanh của hình nón có bán kính đáy R và đường sinh l là:',
      options: ['πRl', '2πRl', '(1/3)πR²h', 'πR²l'],
      correctIndex: 0,
      explanation: 'Công thức chuẩn SGK: Sxq = π·R·l.'
    },
    {
      question: 'Thiết diện qua trục của hình nón bán kính R, chiều cao h có diện tích bằng:',
      options: ['R·h', '2R·h', '(1/2)R·h', 'πRh'],
      correctIndex: 0,
      explanation: 'Thiết diện qua trục là tam giác cân có đáy 2R và chiều cao h ⇒ S = (1/2)·2R·h = R·h.'
    }
  ],
  cylinder_rot: [
    {
      question: 'Một mặt phẳng song song với trục hình trụ bán kính R = 5 và cách trục một khoảng d = 3 sẽ cắt hình trụ theo thiết diện hình chữ nhật có bề rộng là:',
      options: ['4', '6', '8', '10'],
      correctIndex: 2,
      explanation: 'w = 2√(R² - d²) = 2√(25 - 9) = 2·4 = 8.'
    },
    {
      question: 'Thể tích khối trụ có bán kính đáy R và chiều cao h là:',
      options: ['πR²h', '(1/3)πR²h', '2πRh', '4πR²'],
      correctIndex: 0,
      explanation: 'V = S_đáy · h = πR²h.'
    }
  ],
  sphere_section: [
    {
      question: 'Mặt cầu bán kính R = 5 bị mặt phẳng (P) cắt với khoảng cách từ tâm d(O, (P)) = 4. Bán kính đường tròn giao tuyến là:',
      options: ['1', '3', '4', '5'],
      correctIndex: 1,
      explanation: 'r = √(R² - d²) = √(25 - 16) = 3.'
    },
    {
      question: 'Khi khoảng cách d(O, (P)) = R thì mặt phẳng (P) và mặt cầu:',
      options: ['Cắt nhau theo đường tròn lớn', 'Tiếp xúc nhau tại 1 điểm duy nhất', 'Không có điểm chung', 'Trùng nhau'],
      correctIndex: 1,
      explanation: 'Khi d = R, mặt phẳng (P) là tiếp diện của mặt cầu.'
    }
  ],
  oxyz_vector: [
    {
      question: 'Trong không gian Oxyz, hai vectơ u và v khác 0 vuông góc với nhau khi và chỉ khi:',
      options: ['u · v = 0', '[u, v] = 0', '|u| = |v|', 'u + v = 0'],
      correctIndex: 0,
      explanation: 'u ⊥ v ⇔ cos(u, v) = 0 ⇔ tích vô hướng u · v = 0.'
    },
    {
      question: 'Độ dài của vectơ tích có hướng |[u, v]| trong không gian Oxyz bằng:',
      options: ['Diện tích hình bình hành dựng trên u và v', 'Thể tích hình hộp', 'Tổng độ dài |u| + |v|', 'Tích vô hướng u · v'],
      correctIndex: 0,
      explanation: '|[u, v]| = |u|·|v|·sin(u, v) chính là diện tích hình bình hành dựng trên u, v.'
    }
  ],
  logic: [
    {
      question: 'Cổng logic nào cho đầu ra OUT = 1 khi và chỉ khi cả hai đầu vào A = 1 và B = 1?',
      options: ['Cổng AND', 'Cổng OR', 'Cổng XOR', 'Cổng NAND'],
      correctIndex: 0,
      explanation: 'Cổng AND (phép nhân logic A·B) chỉ bằng 1 khi cả A và B đều bằng 1.'
    },
    {
      question: 'Với A = 1, B = 1 thì đầu ra của cổng XOR bằng:',
      options: ['1', '0', '2', 'Không xác định'],
      correctIndex: 1,
      explanation: 'Cổng XOR cho kết quả 1 khi hai đầu vào khác nhau, và bằng 0 khi giống nhau.'
    }
  ]
};

function RadialGauge({ label, value, pct = 65, color = '#38bdf8' }) {
  const safePct = Math.min(100, Math.max(6, pct));
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: 'rgba(2, 6, 23, 0.72)', border: '1px solid rgba(148,163,184,0.2)', borderRadius: '12px', padding: '9px 12px' }}>
      <svg width="40" height="40" viewBox="0 0 40 40" style={{ flexShrink: 0 }}>
        <circle cx="20" cy="20" r="15" fill="none" stroke="rgba(148,163,184,0.18)" strokeWidth="3.5" />
        <circle
          cx="20"
          cy="20"
          r="15"
          fill="none"
          stroke={color}
          strokeWidth="3.5"
          strokeDasharray={`${(safePct / 100) * 94.2} 94.2`}
          strokeLinecap="round"
          transform="rotate(-90 20 20)"
        />
      </svg>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: '700' }}>{label}</div>
        <div style={{ fontSize: '14.5px', fontWeight: '900', color }}>{value}</div>
      </div>
    </div>
  );
}

function MathTechStage({
  topic,
  setTopic,
  sceneParams,
  metrics,
  currentMeta,
  logicOut,
  handleRecord,
  markStep,
  controls
}) {
  const { isPresenting } = useLabPresentation();
  const {
    baseA, setBaseA, baseB, setBaseB, heightH, setHeightH, radiusR, setRadiusR,
    sectionRatio, setSectionRatio, planeDist, setPlaneDist,
    showSection, setShowSection, showCircumSphere, setShowCircumSphere, showWireframe, setShowWireframe,
    ux, setUx, uy, setUy, uz, setUz, vx, setVx, vy, setVy, vz, setVz,
    gate, setGate, inA, setInA, inB, setInB
  } = controls;

  const renderTelemetry = () => {
    if (topic === 'pyramid_regular') {
      return [
        { label: 'Thể tích V', value: `${metrics.volume}`, pct: (metrics.volume / 15) * 100, color: '#38bdf8' },
        { label: 'Góc mặt bên α', value: `${metrics.faceAngleDeg}°`, pct: (metrics.faceAngleDeg / 90) * 100, color: '#4ade80' },
        { label: 'R cầu ngoại tiếp', value: `${metrics.circumR}`, pct: (metrics.circumR / 4) * 100, color: '#c084fc' },
        { label: 'Diện tích thiết diện', value: `${metrics.sectionArea}`, pct: (metrics.sectionArea / Math.max(1, metrics.sBase)) * 100, color: '#facc15' }
      ];
    }
    if (topic === 'pyramid_sa_perp') {
      return [
        { label: 'Thể tích V', value: `${metrics.volume}`, pct: (metrics.volume / 15) * 100, color: '#38bdf8' },
        { label: 'd(A, (SBC)) = AH', value: `${metrics.distAtoSBC}`, pct: (metrics.distAtoSBC / 3) * 100, color: '#facc15' },
        { label: 'Góc (SC, đáy)', value: `${metrics.angleSCBase}°`, pct: (metrics.angleSCBase / 90) * 100, color: '#4ade80' },
        { label: 'Cạnh bên SC', value: `${metrics.sc}`, pct: (metrics.sc / 6) * 100, color: '#fb7185' }
      ];
    }
    if (topic === 'prism_tri') {
      return [
        { label: 'Thể tích V', value: `${metrics.volume}`, pct: (metrics.volume / 20) * 100, color: '#38bdf8' },
        { label: 'Diện tích TP', value: `${metrics.sTotal}`, pct: (metrics.sTotal / 45) * 100, color: '#4ade80' },
        { label: 'R cầu ngoại tiếp', value: `${metrics.circumR}`, pct: (metrics.circumR / 4) * 100, color: '#c084fc' },
        { label: 'Góc ((A′BC), đáy)', value: `${metrics.sectionAngle}°`, pct: (metrics.sectionAngle / 90) * 100, color: '#facc15' }
      ];
    }
    if (topic === 'cube_box') {
      return [
        { label: 'Thể tích V', value: `${metrics.volume}`, pct: (metrics.volume / 30) * 100, color: '#38bdf8' },
        { label: 'Đường chéo D', value: `${metrics.diag}`, pct: (metrics.diag / 6) * 100, color: '#facc15' },
        { label: 'R cầu ngoại tiếp', value: `${metrics.circumR}`, pct: (metrics.circumR / 3) * 100, color: '#c084fc' },
        { label: 'Góc (D, đáy)', value: `${metrics.diagAngle}°`, pct: (metrics.diagAngle / 90) * 100, color: '#4ade80' }
      ];
    }
    if (topic === 'cone_rot') {
      return [
        { label: 'Đường sinh l', value: `${metrics.slantL}`, pct: (metrics.slantL / 5) * 100, color: '#facc15' },
        { label: 'Sxq = πRl', value: `${metrics.sLateral}`, pct: (metrics.sLateral / 35) * 100, color: '#38bdf8' },
        { label: 'Thể tích V', value: `${metrics.volume}`, pct: (metrics.volume / 20) * 100, color: '#4ade80' },
        { label: 'S thiết diện trục', value: `${metrics.axialSectionArea}`, pct: (metrics.axialSectionArea / 10) * 100, color: '#fb7185' }
      ];
    }
    if (topic === 'cylinder_rot') {
      return [
        { label: 'Thể tích V', value: `${metrics.volume}`, pct: (metrics.volume / 40) * 100, color: '#38bdf8' },
        { label: 'Sxq = 2πRh', value: `${metrics.sLateral}`, pct: (metrics.sLateral / 50) * 100, color: '#4ade80' },
        { label: 'Bề rộng cắt w', value: `${metrics.secWidth}`, pct: (metrics.secWidth / (2 * radiusR)) * 100, color: '#facc15' },
        { label: 'S thiết diện', value: `${metrics.secArea}`, pct: (metrics.secArea / 15) * 100, color: '#c084fc' }
      ];
    }
    if (topic === 'sphere_section') {
      return [
        { label: 'Vị trí tương đối', value: metrics.status, pct: metrics.rCircle > 0 ? 85 : 25, color: metrics.rCircle > 0 ? '#4ade80' : '#fb7185' },
        { label: 'Bán kính giao r', value: `${metrics.rCircle}`, pct: (metrics.rCircle / Math.max(0.5, radiusR)) * 100, color: '#facc15' },
        { label: 'Diện tích mặt cầu', value: `${metrics.sArea}`, pct: (metrics.sArea / 60) * 100, color: '#38bdf8' },
        { label: 'Thể tích cầu V', value: `${metrics.volume}`, pct: (metrics.volume / 50) * 100, color: '#c084fc' }
      ];
    }
    if (topic === 'oxyz_vector') {
      return [
        { label: 'Tích vô hướng u·v', value: `${metrics.dot}`, pct: 70, color: '#38bdf8' },
        { label: 'Góc (u, v)', value: `${metrics.angleDeg}°`, pct: (metrics.angleDeg / 180) * 100, color: '#facc15' },
        { label: 'Tích có hướng [u,v]', value: `(${(metrics.cross || []).join(', ')})`, pct: 85, color: '#e879f9' },
        { label: 'S hình bình hành', value: `${metrics.areaPara}`, pct: (metrics.areaPara / 12) * 100, color: '#4ade80' }
      ];
    }
    return [
      { label: 'Cổng Logic', value: gate, pct: 100, color: '#38bdf8' },
      { label: 'Ngõ vào A / B', value: `${inA ? 1 : 0} / ${inB ? 1 : 0}`, pct: 75, color: '#facc15' },
      { label: 'Ngõ ra OUT', value: logicOut ? '1 (SÁNG)' : '0 (TẮT)', pct: logicOut ? 100 : 15, color: logicOut ? '#4ade80' : '#f87171' }
    ];
  };

  return (
    <>
      {/* 9 Topic Selector Tabs */}
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', backgroundColor: 'rgba(15, 23, 42, 0.78)', backdropFilter: 'blur(12px)', padding: '10px 12px', borderRadius: '14px', border: '1px solid rgba(148, 163, 184, 0.18)' }}>
        {MATH_TECH_TOPICS.map((t) => {
          const IconComp = t.icon;
          const active = topic === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                playClickSound();
                setTopic(t.id);
              }}
              style={tabBtn(active, t.color)}
            >
              <IconComp size={14} /> {t.label}
            </button>
          );
        })}
      </div>

      {/* Main 3D Stage + Sci-Fi Radial HUD + Controls */}
      <div style={{ backgroundColor: 'rgba(15, 23, 42, 0.78)', backdropFilter: 'blur(12px)', borderRadius: '16px', padding: isPresenting ? '12px' : '16px', border: '1px solid rgba(148, 163, 184, 0.18)', display: 'flex', flexDirection: 'column', gap: '14px', boxShadow: '0 10px 30px rgba(0,0,0,0.32)' }}>
        <UniversalThreeEngine
          sceneBuilder={mathTechSceneBuilder}
          sceneType={topic}
          params={sceneParams}
          height={isPresenting ? '66vh' : '500px'}
          enableBloom={true}
          showCallouts={true}
        />

        {/* Sci-Fi Radial Telemetry Gauges */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '9px' }}>
          {renderTelemetry().map((item) => (
            <RadialGauge key={item.label} {...item} />
          ))}
        </div>

        {/* Formula Banner */}
        <div style={{ backgroundColor: 'rgba(2, 6, 23, 0.68)', borderRadius: '12px', padding: '10px 14px', border: '1px solid rgba(56, 189, 248, 0.22)', display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '12px', fontWeight: '900', color: '#38bdf8', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
            <Sigma size={15} /> Công thức trọng tâm THPT:
          </span>
          <span style={{ fontFamily: 'ui-monospace, Consolas, monospace', fontSize: '13px', fontWeight: '800', color: '#f8fafc' }}>
            {currentMeta.formula}
          </span>
        </div>

        {/* Interactive Controls */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', alignItems: 'end', paddingTop: '8px', borderTop: '1px dashed rgba(148,163,184,0.2)' }}>
          {['pyramid_regular', 'pyramid_sa_perp', 'prism_tri', 'cube_box'].includes(topic) && (
            <>
              <div>
                <label style={lbl}>Cạnh đáy a: <b style={{ color: '#38bdf8' }}>{baseA}</b></label>
                <input type="range" min="1.2" max="3.6" step="0.2" value={baseA} onChange={(e) => { setBaseA(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#38bdf8' }} />
              </div>
              {topic === 'cube_box' && (
                <div>
                  <label style={lbl}>Chiều rộng b: <b style={{ color: '#38bdf8' }}>{baseB}</b></label>
                  <input type="range" min="1.0" max="3.4" step="0.2" value={baseB} onChange={(e) => { setBaseB(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#38bdf8' }} />
                </div>
              )}
              <div>
                <label style={lbl}>Chiều cao h: <b style={{ color: '#38bdf8' }}>{heightH}</b></label>
                <input type="range" min="1.2" max="3.8" step="0.2" value={heightH} onChange={(e) => { setHeightH(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#38bdf8' }} />
              </div>
              {topic === 'pyramid_regular' && (
                <div>
                  <label style={lbl}>Vị trí thiết diện k: <b style={{ color: '#facc15' }}>{sectionRatio}</b></label>
                  <input type="range" min="0.15" max="0.85" step="0.05" value={sectionRatio} onChange={(e) => { setSectionRatio(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#facc15' }} />
                </div>
              )}
            </>
          )}

          {['cone_rot', 'cylinder_rot', 'sphere_section'].includes(topic) && (
            <>
              <div>
                <label style={lbl}>Bán kính R: <b style={{ color: '#38bdf8' }}>{radiusR}</b></label>
                <input type="range" min="0.8" max="2.2" step="0.1" value={radiusR} onChange={(e) => { setRadiusR(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#38bdf8' }} />
              </div>
              {topic !== 'sphere_section' && (
                <div>
                  <label style={lbl}>Chiều cao h: <b style={{ color: '#38bdf8' }}>{heightH}</b></label>
                  <input type="range" min="1.2" max="3.8" step="0.2" value={heightH} onChange={(e) => { setHeightH(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#38bdf8' }} />
                </div>
              )}
              {(topic === 'cylinder_rot' || topic === 'sphere_section') && (
                <div>
                  <label style={lbl}>Khoảng cách d đến mặt cắt: <b style={{ color: '#facc15' }}>{planeDist.toFixed(2)}</b></label>
                  <input type="range" min="0" max={topic === 'sphere_section' ? '2.4' : String(Number((radiusR - 0.1).toFixed(1)))} step="0.1" value={planeDist} onChange={(e) => { setPlaneDist(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#facc15' }} />
                </div>
              )}
            </>
          )}

          {topic === 'oxyz_vector' && (
            <>
              <div>
                <label style={lbl}>Vectơ u = (<b style={{ color: '#38bdf8' }}>{ux}, {uy}, {uz}</b>)</label>
                <div style={{ display: 'flex', gap: '5px' }}>
                  <input type="range" min="-3" max="3" step="1" value={ux} onChange={(e) => { setUx(Number(e.target.value)); markStep(1); }} style={{ width: '33%' }} />
                  <input type="range" min="-3" max="3" step="1" value={uy} onChange={(e) => { setUy(Number(e.target.value)); markStep(1); }} style={{ width: '33%' }} />
                  <input type="range" min="-3" max="3" step="1" value={uz} onChange={(e) => { setUz(Number(e.target.value)); markStep(1); }} style={{ width: '33%' }} />
                </div>
              </div>
              <div>
                <label style={lbl}>Vectơ v = (<b style={{ color: '#facc15' }}>{vx}, {vy}, {vz}</b>)</label>
                <div style={{ display: 'flex', gap: '5px' }}>
                  <input type="range" min="-3" max="3" step="1" value={vx} onChange={(e) => { setVx(Number(e.target.value)); markStep(1); }} style={{ width: '33%' }} />
                  <input type="range" min="-3" max="3" step="1" value={vy} onChange={(e) => { setVy(Number(e.target.value)); markStep(1); }} style={{ width: '33%' }} />
                  <input type="range" min="-3" max="3" step="1" value={vz} onChange={(e) => { setVz(Number(e.target.value)); markStep(1); }} style={{ width: '33%' }} />
                </div>
              </div>
            </>
          )}

          {topic === 'logic' && (
            <>
              <div>
                <label style={lbl}>Chọn cổng Logic</label>
                <select value={gate} onChange={(e) => { setGate(e.target.value); markStep(1); }} style={selStyle}>
                  <option value="AND">Cổng AND</option>
                  <option value="OR">Cổng OR</option>
                  <option value="XOR">Cổng XOR</option>
                  <option value="NAND">Cổng NAND</option>
                </select>
              </div>
              <button type="button" onClick={() => { playClickSound(); setInA((x) => !x); markStep(1); }} style={tabBtn(inA, '#16a34a')}>Công tắc A = {inA ? '1 (ON)' : '0 (OFF)'}</button>
              <button type="button" onClick={() => { playClickSound(); setInB((x) => !x); markStep(1); }} style={tabBtn(inB, '#16a34a')}>Công tắc B = {inB ? '1 (ON)' : '0 (OFF)'}</button>
            </>
          )}

          {/* Geometry Visual Toggles */}
          {topic !== 'logic' && topic !== 'oxyz_vector' && (
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              <button type="button" onClick={() => { playClickSound(); setShowSection((s) => !s); markStep(1); }} style={tabBtn(showSection, '#d97706')}>
                ✂️ Thiết diện
              </button>
              {['pyramid_regular', 'prism_tri', 'cube_box'].includes(topic) && (
                <button type="button" onClick={() => { playClickSound(); setShowCircumSphere((s) => !s); markStep(1); }} style={tabBtn(showCircumSphere, '#7c3aed')}>
                  🔮 Cầu ngoại tiếp
                </button>
              )}
              <button type="button" onClick={() => { playClickSound(); setShowWireframe((w) => !w); }} style={tabBtn(showWireframe, '#0284c7')}>
                Khung dây
              </button>
            </div>
          )}

          <button type="button" onClick={handleRecord} style={{ padding: '9px 14px', borderRadius: '9px', border: 'none', backgroundColor: '#16a34a', color: '#ffffff', fontWeight: '800', fontSize: '13px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
            <Save size={14} /> Ghi số liệu đo
          </button>
        </div>
      </div>
    </>
  );
}

function MathTechFreePlayground() {
  const [searchParams] = useSearchParams();
  const initialTopic = searchParams.get('topic');
  const validIds = MATH_TECH_TOPICS.map((t) => t.id);

  const [topic, setTopic] = useState(validIds.includes(initialTopic) ? initialTopic : 'pyramid_regular');
  const [learningMode, setLearningMode] = useState('free');
  const [measuredPoints, setMeasuredPoints] = useState([]);
  const [completedSteps, setCompletedSteps] = useState([0]);

  // Spatial Geometry parameters
  const [baseA, setBaseA] = useState(2.4);
  const [baseB, setBaseB] = useState(1.8);
  const [heightH, setHeightH] = useState(2.6);
  const [radiusR, setRadiusR] = useState(1.5);
  const [sectionRatio, setSectionRatio] = useState(0.5);
  const [planeDist, setPlaneDist] = useState(0.7);
  const [showSection, setShowSection] = useState(true);
  const [showCircumSphere, setShowCircumSphere] = useState(false);
  const [showWireframe, setShowWireframe] = useState(true);

  // Oxyz Vectors
  const [ux, setUx] = useState(2);
  const [uy, setUy] = useState(1);
  const [uz, setUz] = useState(0);
  const [vx, setVx] = useState(0);
  const [vy, setVy] = useState(2);
  const [vz, setVz] = useState(1);

  // Logic Gate
  const [gate, setGate] = useState('AND');
  const [inA, setInA] = useState(true);
  const [inB, setInB] = useState(false);

  useEffect(() => {
    setCompletedSteps([0]);
  }, [topic]);

  const markStep = (idx) => {
    setCompletedSteps((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
  };

  const logicOut = gate === 'AND' ? (inA && inB) : gate === 'OR' ? (inA || inB) : gate === 'XOR' ? (inA !== inB) : !(inA && inB);

  const sceneParams = useMemo(
    () => ({
      baseA, baseB, heightH, radiusR, sectionRatio, planeDist,
      showSection, showCircumSphere, showWireframe,
      ux, uy, uz, vx, vy, vz,
      gate, inA, inB
    }),
    [baseA, baseB, heightH, radiusR, sectionRatio, planeDist, showSection, showCircumSphere, showWireframe, ux, uy, uz, vx, vy, vz, gate, inA, inB]
  );

  const metrics = useMemo(() => computeGeometryMetrics(topic, sceneParams), [topic, sceneParams]);
  const currentMeta = MATH_TECH_TOPICS.find((t) => t.id === topic) || MATH_TECH_TOPICS[0];

  const challengeConfig = useMemo(() => {
    const map = {
      pyramid_regular: {
        title: 'Khảo sát Mặt cầu ngoại tiếp Chóp đều',
        goal: 'Bật "Cầu ngoại tiếp" và điều chỉnh thông số sao cho góc mặt bên α ≥ 65°.',
        hint: 'Tăng chiều cao h và bật nút 🔮 Cầu ngoại tiếp.',
        check: () => showCircumSphere && Number(metrics.faceAngleDeg) >= 65
      },
      pyramid_sa_perp: {
        title: 'Tối ưu khoảng cách d(A, (SBC)) ≥ 2.0',
        goal: 'Điều chỉnh a và h sao cho khoảng cách d(A, (SBC)) đạt tối thiểu 2.0.',
        hint: 'Tăng cả cạnh đáy a ≥ 3.0 và chiều cao h ≥ 3.0.',
        check: () => Number(metrics.distAtoSBC) >= 2.0
      },
      prism_tri: {
        title: 'Khối Lăng trụ có thể tích V ≥ 12',
        goal: 'Điều chỉnh cạnh đáy a và chiều cao h để thể tích V ≥ 12.',
        hint: 'Tăng a ≥ 3.0 và h ≥ 3.2.',
        check: () => Number(metrics.volume) >= 12
      },
      cube_box: {
        title: 'Tìm đường chéo không gian D ≥ 5.0',
        goal: 'Điều chỉnh kích thước (a, b, h) sao cho đường chéo không gian D ≥ 5.0.',
        hint: 'Tăng a, b, h lên khoảng 3.0 mỗi cạnh.',
        check: () => Number(metrics.diag) >= 5.0
      },
      cone_rot: {
        title: 'Thiết diện qua trục là tam giác vuông cân',
        goal: 'Điều chỉnh R và h sao cho góc ở đỉnh 2α nằm trong khoảng 85° – 95° (R ≈ h).',
        hint: 'Đặt R ≈ 1.8 và h ≈ 1.8.',
        check: () => Number(metrics.apexAngle) >= 85 && Number(metrics.apexAngle) <= 95
      },
      cylinder_rot: {
        title: 'Cắt thiết diện song song trục đi qua tâm (d = 0)',
        goal: 'Đưa khoảng cách cắt d về 0 để thu được thiết diện lớn nhất.',
        hint: 'Kéo thanh khoảng cách d về 0.00.',
        check: () => planeDist === 0 && showSection
      },
      sphere_section: {
        title: 'Tìm vị trí Tiếp xúc giữa Mặt phẳng & Mặt cầu',
        goal: 'Điều chỉnh khoảng cách d(O, (P)) bằng đúng bán kính R.',
        hint: 'Kéo thanh d bằng chính xác giá trị bán kính R hiện tại.',
        check: () => Math.abs(planeDist - radiusR) <= 0.05
      },
      oxyz_vector: {
        title: 'Thiết lập hai vectơ vuông góc (u ⊥ v)',
        goal: 'Điều chỉnh tọa độ u và v sao cho tích vô hướng u · v = 0 (góc 90°).',
        hint: 'Ví dụ đặt u = (2, 0, 0) và v = (0, 2, 1).',
        check: () => metrics.dot === 0 && Number(metrics.lenU) > 0 && Number(metrics.lenV) > 0
      },
      logic: {
        title: 'Kích hoạt đầu ra LED = 1 bằng cổng XOR',
        goal: 'Chọn cổng XOR và thiết lập A, B khác nhau để đèn LED phát sáng.',
        hint: 'Chọn Cổng XOR và đặt A = 1, B = 0 (hoặc A = 0, B = 1).',
        check: () => gate === 'XOR' && logicOut
      }
    };
    return map[topic];
  }, [topic, showCircumSphere, metrics, planeDist, showSection, radiusR, gate, logicOut]);

  const handleSelectLesson = (lesson) => {
    const key = lesson?.module_key;
    if (!key) return;
    if (key === 'geometry') setTopic('pyramid_regular');
    else if (validIds.includes(key)) setTopic(key);
  };

  const handleRecord = () => {
    playSuccessSound();
    markStep(2);
    const label = topic === 'logic'
      ? `Cổng ${gate}: A=${inA ? 1 : 0}, B=${inB ? 1 : 0} → OUT = ${logicOut ? 1 : 0}`
      : topic === 'oxyz_vector'
        ? `Oxyz: u(${ux},${uy},${uz}), v(${vx},${vy},${vz}) → u·v=${metrics.dot}, θ=${metrics.angleDeg}°, [u,v]=(${(metrics.cross || []).join(',')})`
        : `${currentMeta.label}: V=${metrics.volume ?? '—'}, ${metrics.distAtoSBC ? `d(A,(SBC))=${metrics.distAtoSBC}` : metrics.rCircle !== undefined ? `r_giao=${metrics.rCircle} (${metrics.status})` : `R_cầu=${metrics.circumR ?? radiusR}`}`;
    setMeasuredPoints((prev) => [...prev, { id: Date.now(), label }]);
  };

  return (
    <LabStudioShell
      title="TOÁN HÌNH KHÔNG GIAN THPT & CÔNG NGHỆ 3D"
      subtitle="8 Chuyên đề Hình Không Gian 11–12 (Thiết diện, Khoảng cách, Mặt cầu, Oxyz) • Mạch Logic 3D"
      accentColor={currentMeta.color}
      subjectCodes={['math', 'tech']}
      primarySubjectCode={topic === 'logic' ? 'tech' : 'math'}
      onSelectLesson={handleSelectLesson}
      measuredPoints={measuredPoints}
      onRemoveMeasuredPoint={(id) => setMeasuredPoints((prev) => prev.filter((p) => p.id !== id))}
      buildParameters={() => ({ topic, ...sceneParams, metrics })}
      learningMode={learningMode}
      onLearningModeChange={setLearningMode}
      guidedSteps={GUIDED_BY_TOPIC[topic]}
      completedSteps={completedSteps}
      challengeConfig={challengeConfig}
      assessmentQuestions={ASSESSMENT_BY_TOPIC[topic]}
      topicKey={topic}
      topicTitle={currentMeta.label}
    >
      <MathTechStage
        topic={topic}
        setTopic={setTopic}
        sceneParams={sceneParams}
        metrics={metrics}
        currentMeta={currentMeta}
        logicOut={logicOut}
        handleRecord={handleRecord}
        markStep={markStep}
        controls={{
          baseA, setBaseA, baseB, setBaseB, heightH, setHeightH, radiusR, setRadiusR,
          sectionRatio, setSectionRatio, planeDist, setPlaneDist,
          showSection, setShowSection, showCircumSphere, setShowCircumSphere, showWireframe, setShowWireframe,
          ux, setUx, uy, setUy, uz, setUz, vx, setVx, vy, setVy, vz, setVz,
          gate, setGate, inA, setInA, inB, setInB
        }}
      />
    </LabStudioShell>
  );
}

const tabBtn = (active, bg) => ({
  padding: '7px 12px',
  borderRadius: '999px',
  border: active ? '1px solid rgba(255,255,255,0.28)' : '1px solid rgba(148,163,184,0.22)',
  backgroundColor: active ? bg : 'rgba(30, 41, 59, 0.65)',
  color: active ? '#ffffff' : '#cbd5e1',
  fontWeight: '800',
  fontSize: '12.5px',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '5px'
});
const lbl = { display: 'block', fontSize: '12.5px', color: '#cbd5e1', marginBottom: '4px' };
const selStyle = { width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.3)', backgroundColor: 'rgba(2,6,23,0.75)', color: '#f8fafc', fontWeight: 'bold' };

function renderMathTechMetricsStrip(sceneType, m, params) {
  if (!m && sceneType !== 'logic') return null;
  const chips = [];
  if (sceneType === 'pyramid_regular') {
    chips.push(['Thể tích V', `${m.volume}`], ['Trung đoạn SM', `${m.slant}`], ['S_thiết diện', `${m.sectionArea}`], ['R_ngoại tiếp', `${m.circumR}`]);
  } else if (sceneType === 'pyramid_sa_perp') {
    chips.push(['Thể tích V', `${m.volume}`], ['d(A, (SBC))', `${m.distAtoSBC}`], ['Cạnh SC', `${m.scLen}`], ['R_ngoại tiếp', `${m.circumR}`]);
  } else if (sceneType === 'prism_tri') {
    chips.push(['S_đáy', `${m.baseArea}`], ['Thể tích V', `${m.volume}`], ['R_ngoại tiếp', `${m.circumR}`]);
  } else if (sceneType === 'cube_box') {
    chips.push(['Thể tích V', `${m.volume}`], ['Đường chéo D', `${m.diagonal}`], ['R_ngoại tiếp', `${m.circumR}`]);
  } else if (sceneType === 'cone_rot') {
    chips.push(['Đường sinh l', `${m.slant}`], ['S_xq', `${m.lateralArea}`], ['Thể tích V', `${m.volume}`], ['S_td qua trục', `${m.axialSectionArea}`]);
  } else if (sceneType === 'cylinder_rot') {
    chips.push(['S_xq', `${m.lateralArea}`], ['Thể tích V', `${m.volume}`], ['Bề rộng w', `${m.sectionWidth}`], ['S_td // trục', `${m.sectionArea}`]);
  } else if (sceneType === 'sphere_section') {
    chips.push(['Diện tích S', `${m.surfaceArea}`], ['Thể tích V', `${m.volume}`], ['r giao tuyến', `${m.rCircle}`], ['Vị trí', m.status]);
  } else if (sceneType === 'oxyz_vector') {
    chips.push(['Tích vô hướng u·v', `${m.dot}`], ['Góc θ', `${m.angleDeg}°`], ['Tích có hướng [u,v]', `(${(m.cross || []).join(', ')})`], ['S_hình bình hành', `${m.parallelogramArea}`]);
  } else if (sceneType === 'logic') {
    const g = params?.gate || 'AND';
    const a = !!params?.inA;
    const b = !!params?.inB;
    const out = g === 'AND' ? a && b : g === 'OR' ? a || b : g === 'XOR' ? a !== b : !(a && b);
    chips.push(['Cổng Logic', g], ['Đầu vào (A, B)', `(${a ? 1 : 0}, ${b ? 1 : 0})`], ['Đầu ra LED', out ? '1 (SÁNG)' : '0 (TẮT)']);
  }
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '8px' }}>
      {chips.map(([k, v]) => (
        <div key={k} style={{ backgroundColor: '#fff7ed', border: '1px solid #fed7aa', borderRadius: '8px', padding: '7px 10px' }}>
          <div style={{ fontSize: '11.5px', color: '#7c2d12', fontWeight: '700' }}>{k}</div>
          <div style={{ fontSize: '14.5px', color: '#9a3412', fontWeight: '900' }}>{v}</div>
        </div>
      ))}
    </div>
  );
}

export default function MathTechVirtualLab() {
  return (
    <TextbookLabEngine
      subjectName="Hình Học Không Gian 11–12 & Công Nghệ 12"
      subjectSubtitle="12 Bài Thực Hành 3D Chuyên Sâu • Thiết diện, Khoảng cách, Mặt cầu, Hệ tọa độ Oxyz & Mạch Logic"
      subjectCode="math"
      storageKey="cbq_tb_mathtech"
      accentColor="#9a3412"
      grades={[11, 12, 13]}
      gradeLabels={{
        11: 'Toán 11 (Hình KG)',
        12: 'Toán 12 (Tròn xoay & Oxyz)',
        13: 'Công nghệ 12 (Mạch Logic)'
      }}
      experiments={MATHTECH_TEXTBOOK_LABS}
      safetyRules={MATHTECH_SAFETY_RULES}
      safetyEmergency={MATHTECH_SAFETY_EMERGENCY}
      safetyQuiz={MATHTECH_SAFETY_QUIZ}
      sceneBuilder={mathTechSceneBuilder}
      computeMetrics={computeGeometryMetrics}
      renderMetricsStrip={renderMathTechMetricsStrip}
      freeLabSlot={<MathTechFreePlayground />}
    />
  );
}
