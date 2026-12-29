import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Compass,
  Zap,
  Eye,
  Save,
  Play,
  Pause,
  Activity,
  Waves,
  Cpu,
  Magnet,
  Triangle,
  Sliders,
  Gauge,
  Sigma
} from 'lucide-react';
import LabStudioShell, { useLabPresentation } from '../components/LabStudioShell';
import UniversalThreeEngine from '../components/UniversalThreeEngine';
import TextbookLabEngine from '../components/TextbookLabEngine';
import { physicsSceneBuilder, computePhysicsMetrics } from '../lab3d/physicsSceneBuilder';
import {
  PHYSICS_TEXTBOOK_LABS,
  PHYSICS_SAFETY_RULES,
  PHYSICS_SAFETY_EMERGENCY,
  PHYSICS_SAFETY_QUIZ
} from '../data/physicsTextbookLabs';
import { playClickSound, playSuccessSound } from '../utils/labSoundEffects';

const PHYSICS_TOPICS = [
  { id: 'mechanics', label: '1. Cơ học', color: '#0369a1', icon: Sliders, formula: 'P = m·g  |  Px = P·sin(α)  |  N = P·cos(α)  |  Fms ≤ μ·N  |  a = (Px - Fms)/m' },
  { id: 'motion', label: '2. Chuyển động', color: '#0284c7', icon: Activity, formula: 'vx = v₀·cos(α)  |  vy = v₀·sin(α)  |  Hmax = h₀ + vy²/(2g)  |  L = vx·t_bay' },
  { id: 'oscillation', label: '3. Dao động', color: '#2563eb', icon: Compass, formula: 'Con lắc đơn: T = 2π√(l/g)  |  Con lắc lò xo: T = 2π√(m/k)  |  f = 1/T' },
  { id: 'waves', label: '4. Sóng', color: '#0891b2', icon: Waves, formula: 'λ = v / f = v·T  |  u(x,t) = A·sin(2π(x/λ - f·t))' },
  { id: 'circuit', label: '5. Mạch điện', color: '#7c3aed', icon: Cpu, formula: 'Nối tiếp: Rtd = R1 + R2  |  Song song: 1/Rtd = 1/R1 + 1/R2  |  P = U·I' },
  { id: 'ohm', label: '6. Định luật Ôm', color: '#6d28d9', icon: Zap, formula: 'I = U / R  |  U = I·R  |  P = U·I = I²·R = U²/R' },
  { id: 'optics_prism', label: '7. Quang học', color: '#0f766e', icon: Triangle, formula: 'Định luật khúc xạ: sin(i) = n·sin(r)  |  n_tím > n_đỏ ⇒ Tán sắc ánh sáng' },
  { id: 'lens', label: '8. Thấu kính', color: '#0d9488', icon: Eye, formula: '1/f = 1/d + 1/d′  |  k = -d′/d  |  D = 1/f (dp)' },
  { id: 'magnetic', label: '9. Từ trường', color: '#be123c', icon: Magnet, formula: 'Ống dây Solenoid: B = 4π·10⁻⁷ · (N / L) · I  (Tesla)' }
];

const GUIDED_BY_TOPIC = {
  mechanics: [
    'Đặt góc nghiêng α = 30°, hệ số ma sát μ = 0.2 và quan sát khối trượt.',
    'Tăng hệ số ma sát μ lên ≥ 0.6 để thấy lực ma sát nghỉ giữ vật đứng yên.',
    'Bấm "Ghi số liệu đo" và kiểm tra công thức gia tốc a trên bảng thiết bị đo.'
  ],
  motion: [
    'Chọn góc bắn α = 45°, vận tốc v₀ = 18 m/s để quan sát quỹ đạo Parabol.',
    'Thay đổi góc bắn sang 30° và 60° để so sánh tầm xa L trên đồ thị quỹ đạo.',
    'Bấm "Ghi số liệu đo" để lưu kết quả tầm xa L và độ cao cực đại Hmax.'
  ],
  oscillation: [
    'Chuyển qua lại giữa Con lắc đơn và Con lắc lò xo trên bảng điều khiển.',
    'Tăng chiều dài dây l từ 0.5 m lên 2.0 m và theo dõi chu kì T tăng theo √l.',
    'Bấm "Ghi số liệu đo" và quan sát đồ thị dao động điều hòa x(t).'
  ],
  waves: [
    'Quan sát sóng ngang truyền trên dây 3D và đọc bước sóng λ = v / f.',
    'Tăng tần số f từ 1 Hz lên 3 Hz để thấy bước sóng λ rút ngắn lại.',
    'Bấm "Ghi số liệu đo" để ghi nhận bộ thông số (A, f, v, λ).'
  ],
  circuit: [
    'Chuyển mạch giữa ghép Nối tiếp và ghép Song song để so sánh R_tđ và độ sáng đèn.',
    'Ngắt công tắc K để xác nhận cường độ dòng điện I giảm về 0 A.',
    'Bấm "Ghi số liệu đo" để lưu bảng điện áp U1, U2 và dòng điện nhánh.'
  ],
  ohm: [
    'Giữ nguyên R = 12 Ω, tăng hiệu điện thế U từ 6 V lên 24 V và quan sát đường đặc trưng I(U).',
    'Tăng điện trở R lên 30 Ω để quan sát độ sáng bóng đèn giảm do I tỉ lệ nghịch với R.',
    'Bấm "Ghi số liệu đo" để xác nhận hệ số góc 1/R trên đồ thị.'
  ],
  optics_prism: [
    'Chiếu tia sáng trắng vào lăng kính với góc tới i = 45° và quan sát dải quang phổ 7 màu.',
    'Tăng chiết suất n của thủy tinh để thấy góc tách tán sắc giữa tia Đỏ và tia Tím lớn hơn.',
    'Bấm "Ghi số liệu đo" để lưu góc khúc xạ r_đỏ và r_tím.'
  ],
  lens: [
    'Chọn Thấu kính Hội tụ, đặt vật ngoài tiêu cự (d > f) để thu ảnh thật ngược chiều trên màn.',
    'Đưa vật vào trong tiêu cự (d < f) hoặc đổi sang Thấu kính Phân kì để quan sát ảnh ảo.',
    'Bấm "Ghi số liệu đo" để ghi nhận bộ (f, d, d′, k).'
  ],
  magnetic: [
    'Bật dòng điện I > 0 chạy qua ống dây Solenoid để thấy các đường sức từ khép kín.',
    'Tăng số vòng dây N hoặc cường độ I và theo dõi cảm ứng từ B (mT) trên từ kế.',
    'Bấm "Ghi số liệu đo" để lưu số liệu từ trường trong lòng ống dây.'
  ]
};

const ASSESSMENT_BY_TOPIC = {
  mechanics: [
    {
      question: 'Một vật khối lượng m trượt không ma sát trên mặt phẳng nghiêng góc α. Gia tốc của vật là:',
      options: ['a = g·sin(α)', 'a = g·cos(α)', 'a = g·tan(α)', 'a = m·g·sin(α)'],
      correctIndex: 0,
      explanation: 'Khi không có ma sát, lực kéo dọc mặt phẳng nghiêng là Px = m·g·sin(α) nên a = Px/m = g·sin(α).'
    },
    {
      question: 'Điều kiện để vật bắt đầu trượt xuống mặt phẳng nghiêng có hệ số ma sát μ là:',
      options: ['tan(α) > μ', 'cos(α) > μ', 'sin(α) < μ', 'μ = 1'],
      correctIndex: 0,
      explanation: 'Vật trượt khi Px > Fms_max ⇔ m·g·sin(α) > μ·m·g·cos(α) ⇔ tan(α) > μ.'
    }
  ],
  motion: [
    {
      question: 'Khi ném xiên một vật từ mặt đất (h₀ = 0, bỏ qua sức cản không khí), góc ném nào cho tầm xa L lớn nhất?',
      options: ['30°', '45°', '60°', '75°'],
      correctIndex: 1,
      explanation: 'Tầm xa L = (v₀²·sin(2α))/g đạt cực đại khi sin(2α) = 1 ⇒ α = 45°.'
    },
    {
      question: 'Trong chuyển động ném xiên không có lực cản, thành phần vận tốc theo phương ngang vx:',
      options: ['Tăng đều theo thời gian', 'Giảm dần về 0 ở đỉnh', 'Không đổi bằng v₀·cos(α)', 'Luôn bằng 0'],
      correctIndex: 2,
      explanation: 'Theo phương ngang không có lực tác dụng nên vật chuyển động thẳng đều với vx = v₀·cos(α).'
    }
  ],
  oscillation: [
    {
      question: 'Chu kì dao động nhỏ của con lắc đơn tỉ lệ thuận với:',
      options: ['Chiều dài dây l', 'Căn bậc hai chiều dài dây √l', 'Khối lượng quả nặng m', 'Biên độ góc α₀'],
      correctIndex: 1,
      explanation: 'Theo công thức T = 2π√(l/g), chu kì T tỉ lệ thuận với √l và không phụ thuộc vào khối lượng m.'
    },
    {
      question: 'Nếu tăng độ cứng k của con lắc lò xo lên 4 lần (giữ nguyên m) thì chu kì T sẽ:',
      options: ['Tăng 2 lần', 'Giảm 2 lần', 'Giảm 4 lần', 'Không đổi'],
      correctIndex: 1,
      explanation: 'T = 2π√(m/k), khi k tăng 4 lần thì √k tăng 2 lần nên T giảm 2 lần.'
    }
  ],
  waves: [
    {
      question: 'Mối liên hệ giữa bước sóng λ, tốc độ truyền sóng v và tần số f là:',
      options: ['λ = v · f', 'λ = v / f', 'λ = f / v', 'λ = 2π · v · f'],
      correctIndex: 1,
      explanation: 'Bước sóng là quãng đường sóng truyền đi trong 1 chu kì: λ = v·T = v/f.'
    },
    {
      question: 'Sóng cơ trên sợi dây có tốc độ 4 m/s và tần số 2 Hz thì bước sóng bằng:',
      options: ['0,5 m', '2,0 m', '6,0 m', '8,0 m'],
      correctIndex: 1,
      explanation: 'λ = v / f = 4 / 2 = 2,0 m.'
    }
  ],
  circuit: [
    {
      question: 'Hai điện trở R1 = 10 Ω và R2 = 10 Ω mắc song song có điện trở tương đương bằng:',
      options: ['20 Ω', '10 Ω', '5 Ω', '2 Ω'],
      correctIndex: 2,
      explanation: 'Rtd = (R1·R2)/(R1 + R2) = 100/20 = 5 Ω.'
    },
    {
      question: 'Trong mạch điện mắc nối tiếp hai điện trở, đại lượng nào như nhau qua cả hai điện trở?',
      options: ['Hiệu điện thế U', 'Cường độ dòng điện I', 'Công suất tiêu thụ P', 'Điện trở R'],
      correctIndex: 1,
      explanation: 'Mạch nối tiếp chỉ có một nhánh kín nên I = I1 = I2.'
    }
  ],
  ohm: [
    {
      question: 'Đặt hiệu điện thế U = 12 V vào hai đầu điện trở R = 6 Ω thì cường độ dòng điện là:',
      options: ['0,5 A', '2,0 A', '6,0 A', '72 A'],
      correctIndex: 1,
      explanation: 'Theo Định luật Ôm: I = U / R = 12 / 6 = 2,0 A.'
    },
    {
      question: 'Đồ thị biểu diễn sự phụ thuộc của cường độ dòng điện I theo hiệu điện thế U đối với vật dẫn tuân theo định luật Ôm là:',
      options: ['Đường parabol', 'Đường thẳng đi qua gốc tọa độ', 'Đường tròn', 'Đường hypebol'],
      correctIndex: 1,
      explanation: 'I = (1/R)·U là hàm bậc nhất đi qua gốc tọa độ (0,0) với hệ số góc 1/R.'
    }
  ],
  optics_prism: [
    {
      question: 'Khi ánh sáng trắng truyền qua lăng kính thủy tinh, tia nào bị lệch nhiều nhất về phía đáy lăng kính?',
      options: ['Tia Đỏ', 'Tia Vàng', 'Tia Lục', 'Tia Tím'],
      correctIndex: 3,
      explanation: 'Chiết suất thủy tinh đối với ánh sáng tím là lớn nhất (n_tím > n_đỏ) nên tia tím lệch nhiều nhất.'
    },
    {
      question: 'Nguyên nhân của hiện tượng tán sắc ánh sáng qua lăng kính là do:',
      options: ['Chiết suất môi trường phụ thuộc vào bước sóng ánh sáng', 'Ánh sáng bị hấp thụ hoàn toàn', 'Lăng kính tự phát quang', 'Góc tới luôn bằng 90°'],
      correctIndex: 0,
      explanation: 'Mỗi ánh sáng đơn sắc có bước sóng khác nhau nên có chiết suất khác nhau trong cùng một môi trường.'
    }
  ],
  lens: [
    {
      question: 'Vật sáng đặt trước thấu kính hội tụ (tiêu cự f) cách thấu kính một khoảng d = 2f sẽ cho ảnh:',
      options: ['Ảnh thật, ngược chiều, lớn bằng vật (d′ = 2f)', 'Ảnh ảo, cùng chiều, lớn hơn vật', 'Ảnh ở vô cực', 'Ảnh thật, nhỏ hơn vật'],
      correctIndex: 0,
      explanation: '1/d′ = 1/f - 1/(2f) = 1/(2f) ⇒ d′ = 2f và k = -d′/d = -1.'
    },
    {
      question: 'Thấu kính phân kì luôn tạo ra ảnh có tính chất nào đối với vật thật?',
      options: ['Ảnh thật, ngược chiều', 'Ảnh ảo, cùng chiều, nhỏ hơn vật', 'Ảnh ảo, lớn hơn vật', 'Ảnh thật, bằng vật'],
      correctIndex: 1,
      explanation: 'Với f < 0 và d > 0, luôn có d′ < 0 và 0 < k < 1: ảnh ảo, cùng chiều, nhỏ hơn vật.'
    }
  ],
  magnetic: [
    {
      question: 'Cảm ứng từ B bên trong lòng ống dây hình trụ dài (Solenoid) có dòng điện I chạy qua tỉ lệ thuận với:',
      options: ['Cường độ dòng điện I và mật độ vòng dây n = N/L', 'Điện trở dây dẫn R', 'Bình phương chiều dài ống dây L²', 'Khối lượng lõi dây'],
      correctIndex: 0,
      explanation: 'Theo công thức B = 4π·10⁻⁷ · (N/L) · I, B tỉ lệ thuận với I và mật độ vòng dây N/L.'
    },
    {
      question: 'Nếu tăng cường độ dòng điện qua ống dây Solenoid lên gấp đôi (giữ nguyên N, L) thì cảm ứng từ B sẽ:',
      options: ['Giảm một nửa', 'Không đổi', 'Tăng gấp đôi', 'Tăng gấp bốn'],
      correctIndex: 2,
      explanation: 'B tỉ lệ thuận bậc nhất với I nên I tăng 2 lần thì B tăng 2 lần.'
    }
  ]
};

function PhysicsGraph({ topic, params, metrics }) {
  const w = 360;
  const h = 155;
  const pad = 26;

  if (topic === 'motion') {
    const v0 = Number(params.v0 ?? 15);
    const rad = (Number(params.launchAngle ?? 45) * Math.PI) / 180;
    const h0 = Number(params.h0 ?? 0);
    const g = 9.8;
    const tFlight = Math.max(0.2, metrics.tFlight || 2);
    const maxX = Math.max(10, metrics.rangeL * 1.1);
    const maxY = Math.max(5, metrics.hMax * 1.2);
    const pts = [];
    for (let i = 0; i <= 32; i++) {
      const t = (i / 32) * tFlight;
      const x = v0 * Math.cos(rad) * t;
      const y = Math.max(0, h0 + v0 * Math.sin(rad) * t - 0.5 * g * t * t);
      const px = pad + (x / maxX) * (w - pad * 2);
      const py = h - pad - (y / maxY) * (h - pad * 2);
      pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
    }
    return (
      <svg viewBox={`0 0 ${w} ${h}`} style={svgBox}>
        <line x1={pad} y1={h - pad} x2={w - pad} y2={h - pad} stroke="#94a3b8" strokeWidth="1.2" />
        <line x1={pad} y1={pad} x2={pad} y2={h - pad} stroke="#94a3b8" strokeWidth="1.2" />
        <polyline fill="none" stroke="#38bdf8" strokeWidth="2.5" points={pts.join(' ')} />
        <text x={pad + 6} y={16} fill="#cbd5e1" fontSize="11" fontWeight="700">Đồ thị Quỹ đạo y(x) • L = {metrics.rangeL}m, Hmax = {metrics.hMax}m</text>
      </svg>
    );
  }

  if (topic === 'oscillation' || topic === 'waves') {
    const freq = topic === 'oscillation' ? (metrics.freq || 0.5) : Number(params.waveFreq ?? 2);
    const amp = topic === 'oscillation' ? Number(params.amplitude ?? 18) / 35 : Number(params.waveAmp ?? 0.45);
    const pts = [];
    for (let i = 0; i <= 60; i++) {
      const xRatio = i / 60;
      const px = pad + xRatio * (w - pad * 2);
      const py = h / 2 - Math.sin(xRatio * Math.PI * 2 * Math.max(1, freq)) * amp * (h * 0.36);
      pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
    }
    return (
      <svg viewBox={`0 0 ${w} ${h}`} style={svgBox}>
        <line x1={pad} y1={h / 2} x2={w - pad} y2={h / 2} stroke="#475569" strokeDasharray="4 4" />
        <polyline fill="none" stroke="#22d3ee" strokeWidth="2.5" points={pts.join(' ')} />
        <text x={pad} y={16} fill="#cbd5e1" fontSize="11" fontWeight="700">
          {topic === 'oscillation' ? `Dao động điều hòa x(t) • T = ${metrics.T}s` : `Biên dạng sóng u(x) • λ = ${metrics.lambda}m`}
        </text>
      </svg>
    );
  }

  if (topic === 'ohm' || topic === 'circuit') {
    const R = topic === 'ohm' ? Number(params.resistance ?? 12) : Number(metrics.Req ?? 15);
    const Ucur = Number(params.voltage ?? 12);
    const maxU = 24;
    const maxI = Math.max(2, maxU / Math.max(1, R));
    const x2 = pad + (w - pad * 2);
    const y2 = h - pad - ((maxU / Math.max(0.5, R)) / maxI) * (h - pad * 2);
    const curX = pad + (Ucur / maxU) * (w - pad * 2);
    const curY = h - pad - ((metrics.I || 0) / maxI) * (h - pad * 2);
    return (
      <svg viewBox={`0 0 ${w} ${h}`} style={svgBox}>
        <line x1={pad} y1={h - pad} x2={w - pad} y2={h - pad} stroke="#94a3b8" strokeWidth="1.2" />
        <line x1={pad} y1={pad} x2={pad} y2={h - pad} stroke="#94a3b8" strokeWidth="1.2" />
        <line x1={pad} y1={h - pad} x2={x2} y2={Math.max(pad, y2)} stroke="#a78bfa" strokeWidth="2.5" />
        <circle cx={curX} cy={Math.max(pad, curY)} r="5" fill="#facc15" />
        <text x={pad + 6} y={16} fill="#cbd5e1" fontSize="11" fontWeight="700">Đường đặc trưng I(U) • R = {R}Ω • I = {metrics.I}A</text>
      </svg>
    );
  }

  if (topic === 'magnetic') {
    const Icur = Number(params.magCurrent ?? 2.5);
    const maxI = 5;
    const x2 = pad + (w - pad * 2);
    const curX = pad + (Icur / maxI) * (w - pad * 2);
    const curY = h - pad - (Icur / maxI) * (h - pad * 2);
    return (
      <svg viewBox={`0 0 ${w} ${h}`} style={svgBox}>
        <line x1={pad} y1={h - pad} x2={w - pad} y2={h - pad} stroke="#94a3b8" strokeWidth="1.2" />
        <line x1={pad} y1={pad} x2={pad} y2={h - pad} stroke="#94a3b8" strokeWidth="1.2" />
        <line x1={pad} y1={h - pad} x2={x2} y2={pad} stroke="#f43f5e" strokeWidth="2.5" />
        <circle cx={curX} cy={curY} r="5" fill="#facc15" />
        <text x={pad + 6} y={16} fill="#cbd5e1" fontSize="11" fontWeight="700">Đồ thị B(I) tuyến tính • B = {metrics.B_mT} mT</text>
      </svg>
    );
  }

  // Bar/ratio visualization for mechanics, optics_prism, lens
  const bars =
    topic === 'mechanics'
      ? [
          { k: 'P', v: metrics.P || 0, c: '#38bdf8' },
          { k: 'Px', v: metrics.Px || 0, c: '#22c55e' },
          { k: 'N', v: metrics.N || 0, c: '#a78bfa' },
          { k: 'Fms', v: metrics.Fms || 0, c: '#f97316' }
        ]
      : topic === 'optics_prism'
        ? [
            { k: 'Góc i', v: metrics.iDeg || 0, c: '#f8fafc' },
            { k: 'r (Đỏ)', v: metrics.rDeg || 0, c: '#ef4444' },
            { k: 'r (Tím)', v: metrics.rVioletDeg || 0, c: '#a855f7' }
          ]
        : [
            { k: '|f|', v: Math.abs(Number(metrics.f) || 0), c: '#38bdf8' },
            { k: 'd', v: Number(metrics.d) || 0, c: '#f59e0b' },
            { k: '|d′|', v: Number.isFinite(Number(metrics.dPrime)) ? Math.min(5, Math.abs(Number(metrics.dPrime))) : 5, c: '#22c55e' }
          ];
  const maxVal = Math.max(1, ...bars.map((b) => b.v));

  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={svgBox}>
      <text x={pad} y={16} fill="#cbd5e1" fontSize="11" fontWeight="700">Biểu đồ So Sánh Đại Lượng Vật Lí</text>
      {bars.map((b, idx) => {
        const bw = (w - pad * 2) / bars.length - 14;
        const bx = pad + idx * ((w - pad * 2) / bars.length) + 7;
        const bh = (b.v / maxVal) * (h - 62);
        const by = h - 24 - bh;
        return (
          <g key={b.k}>
            <rect x={bx} y={by} width={bw} height={Math.max(4, bh)} rx="4" fill={b.c} />
            <text x={bx + bw / 2} y={by - 4} textAnchor="middle" fill="#f8fafc" fontSize="10.5" fontWeight="700">{b.v}</text>
            <text x={bx + bw / 2} y={h - 8} textAnchor="middle" fill="#94a3b8" fontSize="11">{b.k}</text>
          </g>
        );
      })}
    </svg>
  );
}

function PhysicsStageContent({
  topic,
  setTopic,
  sceneParams,
  metrics,
  currentTopicMeta,
  renderGauges,
  isPlaying,
  setIsPlaying,
  handleRecord,
  markStep,
  controlsProps
}) {
  const { isPresenting } = useLabPresentation();
  const {
    angleDeg, setAngleDeg, mass, setMass, friction, setFriction,
    v0, setV0, launchAngle, setLaunchAngle, h0, setH0,
    oscType, setOscType, length, setLength, springK, setSpringK, amplitude, setAmplitude,
    waveAmp, setWaveAmp, waveFreq, setWaveFreq, waveSpeed, setWaveSpeed,
    voltage, setVoltage, resistance, setResistance, r1, setR1, r2, setR2,
    circuitType, setCircuitType, switchOn, setSwitchOn,
    incidentAngle, setIncidentAngle, refractiveIndex, setRefractiveIndex,
    lensType, setLensType, objectDist, setObjectDist, focalLength, setFocalLength,
    magCurrent, setMagCurrent, coilTurns, setCoilTurns, coilLen, setCoilLen
  } = controlsProps;

  return (
    <>
      {/* 9 Topic Selector Tabs */}
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', backgroundColor: 'rgba(15, 23, 42, 0.78)', backdropFilter: 'blur(12px)', padding: '10px 12px', borderRadius: '14px', border: '1px solid rgba(148, 163, 184, 0.18)' }}>
        {PHYSICS_TOPICS.map((t) => {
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

      {/* Main 3D Stage + Controls */}
      <div style={{ backgroundColor: 'rgba(15, 23, 42, 0.78)', backdropFilter: 'blur(12px)', borderRadius: '16px', padding: isPresenting ? '12px' : '16px', border: '1px solid rgba(148, 163, 184, 0.18)', display: 'flex', flexDirection: 'column', gap: '14px', boxShadow: '0 10px 30px rgba(0,0,0,0.32)' }}>
        <UniversalThreeEngine
          sceneBuilder={physicsSceneBuilder}
          sceneType={topic}
          params={sceneParams}
          height={isPresenting ? '66vh' : '500px'}
          enableBloom={true}
          showCallouts={true}
        />

        {/* Digital Measuring Instruments */}
        <div>
          <div style={{ fontSize: '12px', fontWeight: '800', color: '#94a3b8', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Gauge size={15} color="#38bdf8" /> Thiết bị đo trực tiếp (Digital Instruments)
          </div>
          {renderGauges()}
        </div>

        {/* Formula + Live Graph Split */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px', alignItems: 'stretch' }}>
          <div style={{ backgroundColor: 'rgba(2, 6, 23, 0.65)', borderRadius: '12px', padding: '12px 14px', border: '1px solid rgba(148, 163, 184, 0.2)', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div style={{ fontSize: '12.5px', fontWeight: '900', color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
              <Sigma size={15} /> Công thức Vật lí chuẩn SGK
            </div>
            <div style={{ fontFamily: 'ui-monospace, Consolas, monospace', fontSize: '13.5px', fontWeight: '800', color: '#f8fafc', lineHeight: '1.6', backgroundColor: 'rgba(15, 23, 42, 0.85)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(56, 189, 248, 0.2)' }}>
              {currentTopicMeta.formula}
            </div>
          </div>
          <PhysicsGraph topic={topic} params={sceneParams} metrics={metrics} />
        </div>

        {/* Controls per Topic */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '12px', alignItems: 'end', paddingTop: '8px', borderTop: '1px dashed rgba(148, 163, 184, 0.2)' }}>
          {topic === 'mechanics' && (
            <>
              <div>
                <label style={lbl}>Góc nghiêng α: <b style={{ color: '#38bdf8' }}>{angleDeg}°</b></label>
                <input type="range" min="10" max="55" step="1" value={angleDeg} onChange={(e) => { setAngleDeg(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#38bdf8' }} />
              </div>
              <div>
                <label style={lbl}>Khối lượng m: <b style={{ color: '#38bdf8' }}>{mass} kg</b></label>
                <input type="range" min="0.5" max="10" step="0.5" value={mass} onChange={(e) => { setMass(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#38bdf8' }} />
              </div>
              <div>
                <label style={lbl}>Hệ số ma sát μ: <b style={{ color: '#38bdf8' }}>{friction}</b></label>
                <input type="range" min="0" max="1.0" step="0.05" value={friction} onChange={(e) => { setFriction(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#38bdf8' }} />
              </div>
            </>
          )}

          {topic === 'motion' && (
            <>
              <div>
                <label style={lbl}>Vận tốc ban đầu v₀: <b style={{ color: '#38bdf8' }}>{v0} m/s</b></label>
                <input type="range" min="5" max="30" step="1" value={v0} onChange={(e) => { setV0(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#38bdf8' }} />
              </div>
              <div>
                <label style={lbl}>Góc ném α: <b style={{ color: '#38bdf8' }}>{launchAngle}°</b></label>
                <input type="range" min="15" max="75" step="1" value={launchAngle} onChange={(e) => { setLaunchAngle(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#38bdf8' }} />
              </div>
              <div>
                <label style={lbl}>Độ cao ban đầu h₀: <b style={{ color: '#38bdf8' }}>{h0} m</b></label>
                <input type="range" min="0" max="10" step="0.5" value={h0} onChange={(e) => { setH0(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#38bdf8' }} />
              </div>
            </>
          )}

          {topic === 'oscillation' && (
            <>
              <div>
                <label style={lbl}>Hệ dao động</label>
                <select value={oscType} onChange={(e) => { setOscType(e.target.value); markStep(1); }} style={selStyle}>
                  <option value="pendulum">Con lắc đơn</option>
                  <option value="spring">Con lắc lò xo</option>
                </select>
              </div>
              {oscType === 'pendulum' ? (
                <div>
                  <label style={lbl}>Chiều dài dây l: <b style={{ color: '#38bdf8' }}>{length} m</b></label>
                  <input type="range" min="0.4" max="2.0" step="0.1" value={length} onChange={(e) => { setLength(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#38bdf8' }} />
                </div>
              ) : (
                <>
                  <div>
                    <label style={lbl}>Độ cứng k: <b style={{ color: '#38bdf8' }}>{springK} N/m</b></label>
                    <input type="range" min="5" max="60" step="1" value={springK} onChange={(e) => { setSpringK(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#38bdf8' }} />
                  </div>
                  <div>
                    <label style={lbl}>Khối lượng m: <b style={{ color: '#38bdf8' }}>{mass} kg</b></label>
                    <input type="range" min="0.2" max="3.0" step="0.1" value={mass} onChange={(e) => { setMass(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#38bdf8' }} />
                  </div>
                </>
              )}
              <div>
                <label style={lbl}>Biên độ: <b style={{ color: '#38bdf8' }}>{amplitude}°</b></label>
                <input type="range" min="5" max="35" step="1" value={amplitude} onChange={(e) => { setAmplitude(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#38bdf8' }} />
              </div>
            </>
          )}

          {topic === 'waves' && (
            <>
              <div>
                <label style={lbl}>Biên độ sóng A: <b style={{ color: '#38bdf8' }}>{waveAmp} m</b></label>
                <input type="range" min="0.15" max="0.8" step="0.05" value={waveAmp} onChange={(e) => { setWaveAmp(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#38bdf8' }} />
              </div>
              <div>
                <label style={lbl}>Tần số f: <b style={{ color: '#38bdf8' }}>{waveFreq} Hz</b></label>
                <input type="range" min="0.5" max="5.0" step="0.25" value={waveFreq} onChange={(e) => { setWaveFreq(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#38bdf8' }} />
              </div>
              <div>
                <label style={lbl}>Tốc độ truyền v: <b style={{ color: '#38bdf8' }}>{waveSpeed} m/s</b></label>
                <input type="range" min="1.0" max="10.0" step="0.5" value={waveSpeed} onChange={(e) => { setWaveSpeed(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#38bdf8' }} />
              </div>
            </>
          )}

          {topic === 'circuit' && (
            <>
              <div>
                <label style={lbl}>Kiểu mắc mạch</label>
                <select value={circuitType} onChange={(e) => { setCircuitType(e.target.value); markStep(1); }} style={selStyle}>
                  <option value="series">Mắc Nối Tiếp</option>
                  <option value="parallel">Mắc Song Song</option>
                </select>
              </div>
              <div>
                <label style={lbl}>Nguồn U: <b style={{ color: '#38bdf8' }}>{voltage} V</b></label>
                <input type="range" min="3" max="24" step="1" value={voltage} onChange={(e) => { setVoltage(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#38bdf8' }} />
              </div>
              <div>
                <label style={lbl}>R1: <b style={{ color: '#38bdf8' }}>{r1} Ω</b> | R2: <b style={{ color: '#38bdf8' }}>{r2} Ω</b></label>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <input type="range" min="2" max="40" step="1" value={r1} onChange={(e) => { setR1(Number(e.target.value)); markStep(1); }} style={{ width: '50%', accentColor: '#38bdf8' }} />
                  <input type="range" min="2" max="40" step="1" value={r2} onChange={(e) => { setR2(Number(e.target.value)); markStep(1); }} style={{ width: '50%', accentColor: '#38bdf8' }} />
                </div>
              </div>
              <button type="button" onClick={() => { playClickSound(); setSwitchOn((s) => !s); markStep(1); }} style={actBtn(switchOn ? '#16a34a' : '#dc2626')}>
                Công tắc K: {switchOn ? 'ĐÓNG' : 'NGẮT'}
              </button>
            </>
          )}

          {topic === 'ohm' && (
            <>
              <div>
                <label style={lbl}>Hiệu điện thế U: <b style={{ color: '#38bdf8' }}>{voltage} V</b></label>
                <input type="range" min="1" max="24" step="1" value={voltage} onChange={(e) => { setVoltage(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#38bdf8' }} />
              </div>
              <div>
                <label style={lbl}>Điện trở R: <b style={{ color: '#38bdf8' }}>{resistance} Ω</b></label>
                <input type="range" min="2" max="50" step="1" value={resistance} onChange={(e) => { setResistance(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#38bdf8' }} />
              </div>
            </>
          )}

          {topic === 'optics_prism' && (
            <>
              <div>
                <label style={lbl}>Góc tới i: <b style={{ color: '#38bdf8' }}>{incidentAngle}°</b></label>
                <input type="range" min="15" max="75" step="1" value={incidentAngle} onChange={(e) => { setIncidentAngle(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#38bdf8' }} />
              </div>
              <div>
                <label style={lbl}>Chiết suất n (Đỏ): <b style={{ color: '#38bdf8' }}>{refractiveIndex}</b></label>
                <input type="range" min="1.33" max="1.75" step="0.01" value={refractiveIndex} onChange={(e) => { setRefractiveIndex(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#38bdf8' }} />
              </div>
            </>
          )}

          {topic === 'lens' && (
            <>
              <div>
                <label style={lbl}>Loại thấu kính</label>
                <select value={lensType} onChange={(e) => { setLensType(e.target.value); markStep(1); }} style={selStyle}>
                  <option value="converging">Thấu kính Hội tụ</option>
                  <option value="diverging">Thấu kính Phân kì</option>
                </select>
              </div>
              <div>
                <label style={lbl}>Khoảng cách vật d: <b style={{ color: '#38bdf8' }}>{objectDist} m</b></label>
                <input type="range" min="0.5" max="3.0" step="0.1" value={objectDist} onChange={(e) => { setObjectDist(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#38bdf8' }} />
              </div>
              <div>
                <label style={lbl}>Tiêu cự |f|: <b style={{ color: '#38bdf8' }}>{focalLength} m</b></label>
                <input type="range" min="0.6" max="2.0" step="0.1" value={focalLength} onChange={(e) => { setFocalLength(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#38bdf8' }} />
              </div>
            </>
          )}

          {topic === 'magnetic' && (
            <>
              <div>
                <label style={lbl}>Dòng điện I: <b style={{ color: '#38bdf8' }}>{magCurrent} A</b></label>
                <input type="range" min="0.5" max="5.0" step="0.25" value={magCurrent} onChange={(e) => { setMagCurrent(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#38bdf8' }} />
              </div>
              <div>
                <label style={lbl}>Số vòng dây N: <b style={{ color: '#38bdf8' }}>{coilTurns}</b></label>
                <input type="range" min="100" max="1200" step="50" value={coilTurns} onChange={(e) => { setCoilTurns(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#38bdf8' }} />
              </div>
              <div>
                <label style={lbl}>Chiều dài ống dây L: <b style={{ color: '#38bdf8' }}>{coilLen} m</b></label>
                <input type="range" min="0.1" max="0.5" step="0.05" value={coilLen} onChange={(e) => { setCoilLen(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#38bdf8' }} />
              </div>
            </>
          )}

          <div style={{ display: 'flex', gap: '8px' }}>
            {['mechanics', 'motion', 'oscillation', 'waves'].includes(topic) && (
              <button type="button" onClick={() => { playClickSound(); setIsPlaying((p) => !p); }} style={actBtn('#0284c7')}>
                {isPlaying ? <><Pause size={14} /> Dừng</> : <><Play size={14} /> Chạy</>}
              </button>
            )}
            <button type="button" onClick={handleRecord} style={{ ...actBtn('#16a34a'), flex: 1 }}>
              <Save size={14} /> Ghi số liệu đo
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

function PhysicsFreePlayground() {
  const [searchParams] = useSearchParams();
  const initialTopic = searchParams.get('topic');
  const validIds = PHYSICS_TOPICS.map((t) => t.id);

  const [topic, setTopic] = useState(validIds.includes(initialTopic) ? initialTopic : 'mechanics');
  const [learningMode, setLearningMode] = useState('free');
  const [measuredPoints, setMeasuredPoints] = useState([]);
  const [completedSteps, setCompletedSteps] = useState([0]);
  const [isPlaying, setIsPlaying] = useState(true);

  // Parameters across 9 Physics topics
  const [angleDeg, setAngleDeg] = useState(30);
  const [mass, setMass] = useState(2.0);
  const [friction, setFriction] = useState(0.2);

  const [v0, setV0] = useState(16);
  const [launchAngle, setLaunchAngle] = useState(45);
  const [h0, setH0] = useState(0);

  const [oscType, setOscType] = useState('pendulum');
  const [length, setLength] = useState(1.0);
  const [springK, setSpringK] = useState(20);
  const [amplitude, setAmplitude] = useState(18);

  const [waveAmp, setWaveAmp] = useState(0.45);
  const [waveFreq, setWaveFreq] = useState(2.0);
  const [waveSpeed, setWaveSpeed] = useState(4.0);

  const [voltage, setVoltage] = useState(12);
  const [resistance, setResistance] = useState(12);
  const [r1, setR1] = useState(10);
  const [r2, setR2] = useState(20);
  const [circuitType, setCircuitType] = useState('series');
  const [switchOn, setSwitchOn] = useState(true);

  const [incidentAngle, setIncidentAngle] = useState(45);
  const [refractiveIndex, setRefractiveIndex] = useState(1.52);

  const [lensType, setLensType] = useState('converging');
  const [objectDist, setObjectDist] = useState(2.2);
  const [focalLength, setFocalLength] = useState(1.1);

  const [magCurrent, setMagCurrent] = useState(2.5);
  const [coilTurns, setCoilTurns] = useState(500);
  const [coilLen, setCoilLen] = useState(0.25);

  useEffect(() => {
    setCompletedSteps([0]);
  }, [topic]);

  const markStep = (idx) => {
    setCompletedSteps((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
  };

  const sceneParams = useMemo(
    () => ({
      isPlaying,
      angleDeg,
      mass,
      friction,
      v0,
      launchAngle,
      h0,
      oscType,
      length,
      springK,
      amplitude,
      waveAmp,
      waveFreq,
      waveSpeed,
      voltage,
      resistance,
      r1,
      r2,
      circuitType,
      switchOn,
      incidentAngle,
      refractiveIndex,
      lensType,
      objectDist,
      focalLength,
      magCurrent,
      coilTurns,
      coilLen
    }),
    [
      isPlaying, angleDeg, mass, friction, v0, launchAngle, h0, oscType, length, springK, amplitude,
      waveAmp, waveFreq, waveSpeed, voltage, resistance, r1, r2, circuitType, switchOn,
      incidentAngle, refractiveIndex, lensType, objectDist, focalLength, magCurrent, coilTurns, coilLen
    ]
  );

  const metrics = useMemo(() => computePhysicsMetrics(topic, sceneParams), [topic, sceneParams]);
  const currentTopicMeta = PHYSICS_TOPICS.find((t) => t.id === topic) || PHYSICS_TOPICS[0];

  const challengeConfig = useMemo(() => {
    const map = {
      mechanics: {
        title: 'Cân bằng lực trên mặt phẳng nghiêng',
        goal: 'Điều chỉnh góc nghiêng α và hệ số ma sát μ sao cho khối vật ĐỨNG YÊN (gia tốc a = 0 m/s²).',
        hint: 'Tăng μ hoặc giảm α sao cho tan(α) ≤ μ.',
        check: () => metrics.accel === 0
      },
      motion: {
        title: 'Xạ thủ Parabol đạt tầm xa ≥ 30 m',
        goal: 'Điều chỉnh vận tốc ban đầu v₀ và góc bắn α sao cho tầm xa L ≥ 30 m.',
        hint: 'Đặt góc bắn gần 45° và tăng v₀ ≥ 18 m/s.',
        check: () => Number(metrics.rangeL) >= 30
      },
      oscillation: {
        title: 'Thiết kế đồng hồ con lắc chu kì 2 giây',
        goal: 'Điều chỉnh thông số con lắc để chu kì dao động T nằm trong khoảng 1.95 s – 2.05 s.',
        hint: 'Với con lắc đơn, chọn l ≈ 1.0 m (T ≈ 2.007 s).',
        check: () => Number(metrics.T) >= 1.95 && Number(metrics.T) <= 2.05
      },
      waves: {
        title: 'Tạo sóng có bước sóng đúng λ = 2.0 m',
        goal: 'Điều chỉnh tốc độ v và tần số f để bước sóng λ nằm trong khoảng 1.95 m – 2.05 m.',
        hint: 'Chọn tỉ số v / f = 2 (ví dụ v = 4 m/s, f = 2 Hz).',
        check: () => Number(metrics.lambda) >= 1.95 && Number(metrics.lambda) <= 2.05
      },
      circuit: {
        title: 'Đạt dòng điện mạch chính I ≥ 1.5 A',
        goal: 'Bật công tắc và chọn kiểu mắc / điện áp U để cường độ dòng điện tổng I ≥ 1.5 A.',
        hint: 'Chuyển sang mạch Song song để giảm R_tđ hoặc tăng điện áp U.',
        check: () => Number(metrics.I) >= 1.5
      },
      ohm: {
        title: 'Thiết lập dòng điện chuẩn I = 2.0 A',
        goal: 'Điều chỉnh U và R sao cho cường độ dòng điện I đạt từ 1.95 A đến 2.05 A.',
        hint: 'Chọn U = 20 V và R = 10 Ω (hoặc U = 12 V, R = 6 Ω).',
        check: () => Number(metrics.I) >= 1.95 && Number(metrics.I) <= 2.05
      },
      optics_prism: {
        title: 'Tách rõ chùm quang phổ tán sắc',
        goal: 'Điều chỉnh góc tới i và chiết suất n sao cho góc tách tán sắc Δr ≥ 0.8°.',
        hint: 'Tăng góc tới i ≥ 55° để hai tia Đỏ – Tím tách rộng hơn.',
        check: () => Number(metrics.dispersionAngle) >= 0.8
      },
      lens: {
        title: 'Tạo ảnh thật bằng vật (|k| = 1)',
        goal: 'Chọn Thấu kính Hội tụ và đặt vật sao cho d ≈ 2f (độ phóng đại k từ -1.1 đến -0.9).',
        hint: 'Đặt f = 1.0 m và d = 2.0 m.',
        check: () => lensType === 'converging' && Number.isFinite(Number(metrics.k)) && Number(metrics.k) <= -0.9 && Number(metrics.k) >= -1.1
      },
      magnetic: {
        title: 'Tạo từ trường mạnh B ≥ 10 mT',
        goal: 'Điều chỉnh dòng điện I và số vòng dây N để cảm ứng từ B ≥ 10 mT.',
        hint: 'Tăng N ≥ 800 vòng và I ≥ 3 A.',
        check: () => Number(metrics.B_mT) >= 10
      }
    };
    return map[topic];
  }, [topic, metrics, lensType]);

  const handleSelectLesson = (lesson) => {
    const key = lesson?.module_key;
    if (!key) return;
    if (key === 'pendulum') setTopic('oscillation');
    else if (key === 'optics') setTopic('lens');
    else if (validIds.includes(key)) setTopic(key);
  };

  const handleRecord = () => {
    playSuccessSound();
    markStep(2);
    let label = '';
    if (topic === 'mechanics') label = `Cơ học: α=${angleDeg}°, m=${mass}kg, μ=${friction} → a=${metrics.accel} m/s²`;
    else if (topic === 'motion') label = `Ném xiên: v₀=${v0}m/s, α=${launchAngle}° → L=${metrics.rangeL}m, Hmax=${metrics.hMax}m`;
    else if (topic === 'oscillation') label = `Dao động (${oscType === 'spring' ? 'Lò xo' : 'Con lắc đơn'}): T=${metrics.T}s, f=${metrics.freq}Hz`;
    else if (topic === 'waves') label = `Sóng cơ: f=${waveFreq}Hz, v=${waveSpeed}m/s → λ=${metrics.lambda}m`;
    else if (topic === 'circuit') label = `Mạch ${circuitType === 'series' ? 'nối tiếp' : 'song song'}: Rtd=${metrics.Req}Ω, I=${metrics.I}A, P=${metrics.Ptotal}W`;
    else if (topic === 'ohm') label = `Định luật Ôm: U=${voltage}V, R=${resistance}Ω → I=${metrics.I}A, P=${metrics.P}W`;
    else if (topic === 'optics_prism') label = `Lăng kính: i=${incidentAngle}°, n=${refractiveIndex} → rĐỏ=${metrics.rDeg}°, rTím=${metrics.rVioletDeg}°`;
    else if (topic === 'lens') label = `Thấu kính ${lensType === 'converging' ? 'hội tụ' : 'phân kì'}: f=${metrics.f}m, d=${dFormat(objectDist)}m → d′=${metrics.dPrime}m (${metrics.imageNature})`;
    else label = `Từ trường Solenoid: N=${coilTurns}, I=${magCurrent}A → B=${metrics.B_mT} mT`;
    setMeasuredPoints((prev) => [...prev, { id: Date.now(), label }]);
  };

  const renderGauges = () => {
    const items =
      topic === 'mechanics'
        ? [
            ['Trọng lực P', `${metrics.P} N`],
            ['Lực kéo Px', `${metrics.Px} N`],
            ['Ma sát Fms', `${metrics.Fms} N`],
            ['Gia tốc a', `${metrics.accel} m/s²`]
          ]
        : topic === 'motion'
          ? [
              ['Vận tốc ngang vx', `${metrics.vx} m/s`],
              ['Vận tốc đứng vy', `${metrics.vy} m/s`],
              ['Độ cao Hmax', `${metrics.hMax} m`],
              ['Tầm xa L', `${metrics.rangeL} m`]
            ]
          : topic === 'oscillation'
            ? [
                ['Chu kì T', `${metrics.T} s`],
                ['Tần số f', `${metrics.freq} Hz`],
                ['Tần số góc ω', `${metrics.omega} rad/s`],
                ['Biên độ', `${metrics.amp}°`]
              ]
            : topic === 'waves'
              ? [
                  ['Bước sóng λ', `${metrics.lambda} m`],
                  ['Tần số f', `${metrics.freq} Hz`],
                  ['Chu kì T', `${metrics.period} s`],
                  ['Tốc độ v', `${metrics.speed} m/s`]
                ]
              : topic === 'circuit'
                ? [
                    ['Điện trở R_tđ', `${metrics.Req} Ω`],
                    ['Dòng chính I', `${metrics.I} A`],
                    ['U1 / U2', `${metrics.U1}V / ${metrics.U2}V`],
                    ['Công suất P', `${metrics.Ptotal} W`]
                  ]
                : topic === 'ohm'
                  ? [
                      ['Vôn kế U', `${metrics.U} V`],
                      ['Điện trở R', `${metrics.R} Ω`],
                      ['Ampe kế I', `${metrics.I} A`],
                      ['Công suất P', `${metrics.P} W`]
                    ]
                  : topic === 'optics_prism'
                    ? [
                        ['Góc tới i', `${metrics.iDeg}°`],
                        ['Khúc xạ Đỏ r', `${metrics.rDeg}°`],
                        ['Khúc xạ Tím r', `${metrics.rVioletDeg}°`],
                        ['Độ tách Δr', `${metrics.dispersionAngle}°`]
                      ]
                    : topic === 'lens'
                      ? [
                          ['Tiêu cự f', `${metrics.f} m`],
                          ['Vị trí ảnh d′', `${metrics.dPrime} m`],
                          ['Phóng đại k', `${metrics.k}`],
                          ['Tính chất ảnh', metrics.imageNature]
                        ]
                      : [
                          ['Cảm ứng từ B', `${metrics.B_mT} mT`],
                          ['Dòng điện I', `${metrics.I} A`],
                          ['Số vòng N', `${metrics.turns} vòng`],
                          ['Chiều dài L', `${metrics.coilLen} m`]
                        ];

    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '8px' }}>
        {items.map(([k, v]) => (
          <div key={k} style={{ backgroundColor: '#0f172a', color: '#f8fafc', borderRadius: '10px', padding: '10px 12px', border: '1px solid #334155' }}>
            <div style={{ fontSize: '11px', color: '#94a3b8', fontWeight: '700' }}>{k}</div>
            <div style={{ fontSize: '15px', fontWeight: '900', color: '#38bdf8', marginTop: '2px' }}>{v}</div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <LabStudioShell
      title="PHÒNG THÍ NGHIỆM VẬT LÍ 3D — THPT CAO BÁ QUÁT"
      subtitle="9 Chuyên đề Vật lí THPT • Universal Three.js Engine • Thiết bị đo, Đồ thị & Công thức"
      accentColor={currentTopicMeta.color}
      subjectCodes={['physics']}
      primarySubjectCode="physics"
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
      topicTitle={`Vật lí — ${currentTopicMeta.label}`}
    >
      {/* 9 Topic Selector Tabs & 3D Stage */}
      <PhysicsStageContent
        topic={topic}
        setTopic={setTopic}
        sceneParams={sceneParams}
        metrics={metrics}
        currentTopicMeta={currentTopicMeta}
        renderGauges={renderGauges}
        isPlaying={isPlaying}
        setIsPlaying={setIsPlaying}
        handleRecord={handleRecord}
        markStep={markStep}
        controlsProps={{
          angleDeg, setAngleDeg, mass, setMass, friction, setFriction,
          v0, setV0, launchAngle, setLaunchAngle, h0, setH0,
          oscType, setOscType, length, setLength, springK, setSpringK, amplitude, setAmplitude,
          waveAmp, setWaveAmp, waveFreq, setWaveFreq, waveSpeed, setWaveSpeed,
          voltage, setVoltage, resistance, setResistance, r1, setR1, r2, setR2,
          circuitType, setCircuitType, switchOn, setSwitchOn,
          incidentAngle, setIncidentAngle, refractiveIndex, setRefractiveIndex,
          lensType, setLensType, objectDist, setObjectDist, focalLength, setFocalLength,
          magCurrent, setMagCurrent, coilTurns, setCoilTurns, coilLen, setCoilLen
        }}
      />
    </LabStudioShell>
  );
}

const dFormat = (v) => Number(v).toFixed(1);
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
const selStyle = { width: '100%', padding: '7px 9px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.28)', backgroundColor: 'rgba(2,6,23,0.75)', color: '#f8fafc', fontSize: '13px' };
const actBtn = (bg) => ({
  padding: '9px 14px',
  borderRadius: '9px',
  border: 'none',
  backgroundColor: bg,
  color: '#ffffff',
  fontWeight: '800',
  fontSize: '13px',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '6px'
});
const svgBox = {
  width: '100%',
  height: '155px',
  backgroundColor: 'rgba(2, 6, 23, 0.72)',
  borderRadius: '12px',
  border: '1px solid rgba(148, 163, 184, 0.2)'
};

function renderPhysicsMetricsStrip(sceneType, m) {
  if (!m) return null;
  const chips = [];
  if (sceneType === 'mechanics') {
    chips.push(['Trọng lực P', `${m.P} N`], ['Lực kéo Px', `${m.Px} N`], ['Ma sát Fms', `${m.Fms} N`], ['Gia tốc a', `${m.a} m/s²`]);
  } else if (sceneType === 'motion') {
    chips.push(['vx', `${m.vx} m/s`], ['vy', `${m.vy} m/s`], ['Độ cao Hmax', `${m.Hmax} m`], ['Tầm xa L', `${m.L} m`]);
  } else if (sceneType === 'oscillation') {
    chips.push(['Chu kì T', `${m.T} s`], ['Tần số f', `${m.f} Hz`], ['ω', `${m.omega} rad/s`]);
  } else if (sceneType === 'waves') {
    chips.push(['Bước sóng λ', `${m.lambda} m`], ['Chu kì T', `${m.T} s`], ['v_max', `${m.vMax} m/s`]);
  } else if (sceneType === 'circuit') {
    chips.push(['R_tđ', `${m.Rtd} Ω`], ['Dòng chính I', `${m.I} A`], ['U₁ / U₂', `${m.U1}V / ${m.U2}V`], ['Công suất P', `${m.P} W`]);
  } else if (sceneType === 'ohm') {
    chips.push(['Dòng điện I', `${m.I} A`], ['Công suất P', `${m.P} W`], ['Độ dẫn 1/R', `${m.conductance} S`]);
  } else if (sceneType === 'optics_prism') {
    chips.push(['r_đỏ', `${m.rRed}°`], ['r_tím', `${m.rViolet}°`], ['Góc tách Δr', `${m.spreadDeg}°`]);
  } else if (sceneType === 'lens') {
    chips.push(['Vị trí ảnh d′', m.dPrime === '∞' ? '∞' : `${m.dPrime} cm`], ['Độ phóng đại k', `${m.k}`], ['Độ tụ D', `${m.D} dp`], ['Tính chất', m.nature]);
  } else if (sceneType === 'magnetic') {
    chips.push(['Cảm ứng từ B', `${m.BmT} mT`], ['Mật độ n', `${m.nDensity} v/m`]);
  }
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: '8px' }}>
      {chips.map(([k, v]) => (
        <div key={k} style={{ backgroundColor: '#f8fafc', border: '1px solid #d5dce4', borderRadius: '8px', padding: '7px 10px' }}>
          <div style={{ fontSize: '11.5px', color: '#42526a', fontWeight: '700' }}>{k}</div>
          <div style={{ fontSize: '15px', color: '#0b57b8', fontWeight: '900' }}>{v}</div>
        </div>
      ))}
    </div>
  );
}

export default function PhysicsVirtualLab() {
  return (
    <TextbookLabEngine
      subjectName="Phòng Thí Nghiệm Vật Lí 10 · 11 · 12"
      subjectSubtitle="18 Thí nghiệm SGK Vật lí 3D • Quy trình 4 bước, Phim 3D có phụ đề & Bàn thao tác trực quan"
      subjectCode="physics"
      storageKey="cbq_tb_physics"
      accentColor="#0b57b8"
      grades={[10, 11, 12]}
      experiments={PHYSICS_TEXTBOOK_LABS}
      safetyRules={PHYSICS_SAFETY_RULES}
      safetyEmergency={PHYSICS_SAFETY_EMERGENCY}
      safetyQuiz={PHYSICS_SAFETY_QUIZ}
      sceneBuilder={physicsSceneBuilder}
      computeMetrics={computePhysicsMetrics}
      renderMetricsStrip={renderPhysicsMetricsStrip}
      freeLabSlot={<PhysicsFreePlayground />}
    />
  );
}
