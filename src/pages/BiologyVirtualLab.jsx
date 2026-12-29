import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Dna,
  Microscope,
  Activity,
  Save,
  Sun,
  Flame,
  Heart,
  Layers,
  GitBranch,
  Play,
  Pause,
  Info
} from 'lucide-react';
import LabStudioShell, { useLabPresentation } from '../components/LabStudioShell';
import UniversalThreeEngine from '../components/UniversalThreeEngine';
import TextbookLabEngine from '../components/TextbookLabEngine';
import { biologySceneBuilder, computeBiologyMetrics, ORGANELLE_INFO } from '../lab3d/biologySceneBuilder';
import {
  BIOLOGY_TEXTBOOK_LABS,
  BIOLOGY_SAFETY_RULES,
  BIOLOGY_SAFETY_EMERGENCY,
  BIOLOGY_SAFETY_QUIZ
} from '../data/biologyTextbookLabs';
import { playClickSound, playSuccessSound } from '../utils/labSoundEffects';

const BIOLOGY_TOPICS = [
  { id: 'cell_structure', label: '1. Cấu trúc tế bào', color: '#15803d', icon: Microscope },
  { id: 'organelles', label: '2. Bào quan', color: '#0284c7', icon: Layers },
  { id: 'dna', label: '3. ADN', color: '#0f766e', icon: Dna },
  { id: 'rna', label: '4. ARN', color: '#0891b2', icon: GitBranch },
  { id: 'mitosis', label: '5. Nguyên phân', color: '#be123c', icon: Activity },
  { id: 'meiosis', label: '6. Giảm phân', color: '#9f1239', icon: Activity },
  { id: 'photosynthesis', label: '7. Quang hợp', color: '#16a34a', icon: Sun },
  { id: 'respiration', label: '8. Hô hấp tế bào', color: '#ea580c', icon: Flame },
  { id: 'physiology', label: '9. Sinh lí TV & ĐV', color: '#dc2626', icon: Heart }
];

const MITOSIS_PHASES = [
  { id: 'interphase', label: 'Kì trung gian' },
  { id: 'prophase', label: 'Kì đầu' },
  { id: 'metaphase', label: 'Kì giữa' },
  { id: 'anaphase', label: 'Kì sau' },
  { id: 'telophase', label: 'Kì cuối' }
];

const MEIOSIS_PHASES = [
  { id: 'meiosis1_prophase', label: 'Kì đầu I (Trao đổi chéo)' },
  { id: 'meiosis1_anaphase', label: 'Kì sau I (Phân li NST kép)' },
  { id: 'meiosis2_metaphase', label: 'Kì giữa II (2 tế bào)' },
  { id: 'meiosis2_telophase', label: 'Kì cuối II (4 giao tử n)' }
];

const GUIDED_BY_TOPIC = {
  cell_structure: [
    'Chuyển qua lại giữa Tế bào Thực vật và Tế bào Động vật để so sánh thành tế bào và lục lạp.',
    'Click trực tiếp lên Nhân tế bào, Ti thể hoặc Lục lạp trong không gian 3D để đọc chú thích chức năng.',
    'Bấm "Ghi nhận quan sát" và hoàn thành bài trắc nghiệm Assessment.'
  ],
  organelles: [
    'Chọn lần lượt 4 bào quan (Ti thể, Lục lạp, Nhân, Golgi) để xem cấu tạo siêu hiển vi 3D.',
    'Xoay mô hình 360° để quan sát màng trong gấp nếp (mào) của Ti thể và hạt Grana của Lục lạp.',
    'Bấm "Ghi nhận quan sát" để lưu thông tin bào quan vào báo cáo.'
  ],
  dna: [
    'Quan sát cấu trúc xoắn kép 2 mạch song song ngược chiều và cặp bazơ bổ sung A=T, G≡C.',
    'Thay đổi số cặp nuclêôtit để theo dõi chiều dài phân tử ADN theo công thức L = (N/2)·3,4 Å.',
    'Bấm "Ghi nhận quan sát" để lưu số liệu phân tử ADN.'
  ],
  rna: [
    'Quan sát mạch đơn mARN gồm 4 loại đơn phân A, U, G, X (không có Timin).',
    'So sánh cấu trúc mạch đơn của ARN với mạch xoắn kép của ADN.',
    'Bấm "Ghi nhận quan sát" và hoàn thành câu hỏi kiểm tra.'
  ],
  mitosis: [
    'Bấm nút "Chạy hoạt ảnh chu kì" hoặc chọn từng kì để theo dõi sự vận động của NST.',
    'Quan sát tại Kì giữa các NST kép xếp thành 1 hàng trên mặt phẳng xích đạo.',
    'Bấm "Ghi nhận quan sát" ở kì cuối tạo 2 tế bào con giống hệt nhau (2n).'
  ],
  meiosis: [
    'Quan sát 4 giai đoạn Giảm phân I và Giảm phân II tạo 4 tế bào con đơn bội (n).',
    'Chú ý sự khác biệt giữa Kì sau I (phân li NST kép) và Kì cuối II (4 giao tử n).',
    'Bấm "Ghi nhận quan sát" để lưu kết quả thực hành.'
  ],
  photosynthesis: [
    'Tăng cường độ ánh sáng và nồng độ CO₂ để quan sát tốc độ bọt khí O₂ thoát ra từ lục lạp.',
    'Tìm điểm bão hòa ánh sáng khi CO₂ ở mức thấp trên biểu đồ tốc độ quang hợp.',
    'Bấm "Ghi nhận quan sát" để lưu hiệu suất quang hợp.'
  ],
  respiration: [
    'So sánh Hô hấp hiếu khí (có O₂, tạo 32 ATP/Glucose) và Lên men kị khí (2 ATP/Glucose).',
    'Tăng số phân tử Glucose để theo dõi tổng năng lượng ATP và khí CO₂ tạo thành.',
    'Bấm "Ghi nhận quan sát" để lưu bảng so sánh năng lượng.'
  ],
  physiology: [
    'Chuyển qua lại giữa Sinh lí Động vật (Tim bơm máu tuần hoàn) và Sinh lí Thực vật (Mạch gỗ & Mạch rây).',
    'Điều chỉnh nhịp tim (BPM) để tính lưu lượng tim (L/phút) và quan sát tốc độ co bóp 3D.',
    'Bấm "Ghi nhận quan sát" để hoàn tất bài thực hành.'
  ]
};

const ASSESSMENT_BY_TOPIC = {
  cell_structure: [
    {
      question: 'Bào quan nào chỉ có ở tế bào thực vật mà không có ở tế bào động vật?',
      options: ['Ti thể', 'Lục lạp và thành xenlulôzơ', 'Nhân tế bào', 'Bộ máy Golgi'],
      correctIndex: 1,
      explanation: 'Tế bào thực vật có thành tế bào xenlulôzơ, lục lạp quang hợp và không bào trung tâm lớn.'
    },
    {
      question: 'Bào quan giữ vai trò điều khiển mọi hoạt động sống của tế bào nhân thực là:',
      options: ['Nhân tế bào', 'Ribôxôm', 'Không bào', 'Lưới nội chất trơn'],
      correctIndex: 0,
      explanation: 'Nhân chứa ADN mang thông tin di truyền điều khiển mọi hoạt động sống của tế bào.'
    }
  ],
  organelles: [
    {
      question: 'Màng trong của Ti thể gấp nếp tạo thành các mào (cristae) có tác dụng gì?',
      options: ['Tăng diện tích bề mặt chứa enzim hô hấp tổng hợp ATP', 'Chứa sắc tố diệp lục', 'Dự trữ nước', 'Đóng gói prôtêin'],
      correctIndex: 0,
      explanation: 'Các mào làm tăng mạnh diện tích màng trong nơi gắn chuỗi truyền electron và ATP synthase.'
    },
    {
      question: 'Trong Lục lạp, pha sáng quang hợp diễn ra ở cấu trúc nào?',
      options: ['Màng tilacôit (các hạt Grana)', 'Chất nền Stroma', 'Màng ngoài lục lạp', 'Nhân con'],
      correctIndex: 0,
      explanation: 'Hệ sắc tố diệp lục nằm trên màng tilacôit thực hiện hấp thụ ánh sáng ở pha sáng.'
    }
  ],
  dna: [
    {
      question: 'Theo nguyên tắc bổ sung trong phân tử ADN mạch kép, các cặp bazơ liên kết với nhau là:',
      options: ['A–U và G–X', 'A–T và G–C (G–X)', 'A–G và T–C', 'A–C và T–G'],
      correctIndex: 1,
      explanation: 'Trong ADN: A liên kết với T bằng 2 liên kết hiđrô, G liên kết với C bằng 3 liên kết hiđrô.'
    },
    {
      question: 'Một đoạn ADN có 20 cặp nuclêôtit (40 nuclêôtit) có chiều dài bằng bao nhiêu Å?',
      options: ['34 Å', '68 Å', '136 Å', '20 Å'],
      correctIndex: 1,
      explanation: 'L = (N / 2) × 3,4 Å = 20 × 3,4 = 68 Å.'
    }
  ],
  rna: [
    {
      question: 'Loại đơn phân nào có trong ARN nhưng KHÔNG có trong ADN?',
      options: ['Ađênin (A)', 'Timin (T)', 'Uraxin (U)', 'Guanin (G)'],
      correctIndex: 2,
      explanation: 'ARN gồm 4 loại ribônuclêôtit A, U, G, X; Uraxin thay thế cho Timin ở ADN.'
    },
    {
      question: 'Chức năng chính của mARN (ARN thông tin) là:',
      options: ['Truyền đạt thông tin di truyền từ ADN tới ribôxôm để dịch mã', 'Cấu tạo nên màng tế bào', 'Vận chuyển nước trong cây', 'Dự trữ năng lượng ATP'],
      correctIndex: 0,
      explanation: 'mARN làm khuôn mẫu trực tiếp cho quá trình tổng hợp chuỗi pôlipeptit tại ribôxôm.'
    }
  ],
  mitosis: [
    {
      question: 'Trong quá trình Nguyên phân, các NST kép đóng xoắn cực đại và xếp thành 1 hàng trên mặt phẳng xích đạo ở:',
      options: ['Kì đầu', 'Kì giữa', 'Kì sau', 'Kì cuối'],
      correctIndex: 1,
      explanation: 'Ở Kì giữa nguyên phân, NST kép xếp 1 hàng giúp dễ quan sát hình thái và số lượng NST nhất.'
    },
    {
      question: 'Từ 1 tế bào mẹ có bộ NST 2n trải qua 1 lần nguyên phân sẽ tạo ra:',
      options: ['2 tế bào con có bộ NST 2n giống hệt mẹ', '4 tế bào con có bộ NST n', '2 tế bào con có bộ NST n', '1 tế bào có bộ NST 4n'],
      correctIndex: 0,
      explanation: 'Nguyên phân giữ nguyên bộ NST 2n từ tế bào mẹ sang 2 tế bào con.'
    }
  ],
  meiosis: [
    {
      question: 'Kết quả của quá trình Giảm phân từ 1 tế bào sinh dục chín (2n) là tạo ra:',
      options: ['2 tế bào con (2n)', '4 tế bào con đơn bội (n)', '4 tế bào con lưỡng bội (2n)', '8 tế bào con (n)'],
      correctIndex: 1,
      explanation: 'Giảm phân gồm 2 lần phân bào liên tiếp nhưng ADN chỉ nhân đôi 1 lần, tạo 4 tế bào con mang bộ NST n.'
    },
    {
      question: 'Hiện tượng trao đổi chéo giữa các crômatit khác nguồn xảy ra ở kì nào của giảm phân?',
      options: ['Kì đầu I', 'Kì giữa II', 'Kì sau II', 'Kì cuối II'],
      correctIndex: 0,
      explanation: 'Ở Kì đầu I, các cặp NST kép tương đồng tiếp hợp và có thể trao đổi chéo tạo biến dị tổ hợp.'
    }
  ],
  photosynthesis: [
    {
      question: 'Khí O₂ giải phóng trong quá trình quang hợp có nguồn gốc từ phân tử nào?',
      options: ['CO₂', 'H₂O (quang phân li nước)', 'C₆H₁₂O₆', 'ATP'],
      correctIndex: 1,
      explanation: 'O₂ được sinh ra từ quá trình quang phân li nước ở pha sáng tại màng tilacôit.'
    },
    {
      question: 'Phương trình tổng quát của quang hợp tạo 1 phân tử Glucôzơ là:',
      options: [
        '6CO₂ + 6H₂O + Ánh sáng → C₆H₁₂O₆ + 6O₂',
        'C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + ATP',
        'CO₂ + O₂ → H₂O',
        '6H₂O → 6O₂ + ATP'
      ],
      correctIndex: 0,
      explanation: 'Quang hợp sử dụng năng lượng ánh sáng cố định CO₂ và H₂O thành chất hữu cơ C₆H₁₂O₆ và giải phóng O₂.'
    }
  ],
  respiration: [
    {
      question: 'Oxi hóa hoàn toàn 1 phân tử Glucôzơ qua hô hấp hiếu khí ở tế bào nhân thực tạo ra khoảng:',
      options: ['2 ATP', '8 ATP', '30–32 ATP', '100 ATP'],
      correctIndex: 2,
      explanation: 'Hô hấp hiếu khí qua đường phân, chu trình Crep và chuỗi truyền electron tạo khoảng 30–32 ATP.'
    },
    {
      question: 'Khi thiếu O₂ (lên men kị khí), 1 phân tử Glucôzơ chỉ thu được bao nhiêu ATP?',
      options: ['2 ATP', '16 ATP', '32 ATP', '38 ATP'],
      correctIndex: 0,
      explanation: 'Lên men chỉ trải qua đường phân nên chỉ tạo 2 ATP/phân tử Glucôzơ.'
    }
  ],
  physiology: [
    {
      question: 'Trong cơ thể thực vật, mạch gỗ (Xylem) vận chuyển chủ yếu dòng vật chất nào?',
      options: ['Nước và ion khoáng từ rễ lên lá', 'Chất hữu cơ (saccarôzơ) từ lá xuống rễ', 'Khí O₂ từ lá xuống rễ', 'Chỉ vận chuyển prôtêin'],
      correctIndex: 0,
      explanation: 'Mạch gỗ dẫn dòng nước và muối khoáng một chiều từ rễ lên thân và lá nhờ lực hút thoát hơi nước.'
    },
    {
      question: 'Nếu nhịp tim là 75 nhịp/phút và thể tích tâm thu 70 mL/nhịp thì lưu lượng tim bằng:',
      options: ['2,50 L/phút', '5,25 L/phút', '7,50 L/phút', '10,5 L/phút'],
      correctIndex: 1,
      explanation: 'Lưu lượng tim = 75 × 70 = 5250 mL/phút = 5,25 L/phút.'
    }
  ]
};

function BiologyStageContent({
  topic,
  setTopic,
  sceneParams,
  metrics,
  selectedPart,
  handleObjectClick,
  handleRecord,
  markStep,
  controlsProps
}) {
  const { isPresenting } = useLabPresentation();
  const {
    cellType, setCellType, organelle, setOrganelle, basePairs, setBasePairs,
    phase, setPhase, meiosisPhase, setMeiosisPhase, autoCycle, setAutoCycle,
    lightIntensity, setLightIntensity, co2Level, setCo2Level,
    glucoseCount, setGlucoseCount, aerobic, setAerobic,
    physioMode, setPhysioMode, heartRate, setHeartRate
  } = controlsProps;

  return (
    <>
      {/* 9 Biology Topic Selector Tabs */}
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', backgroundColor: 'rgba(15, 23, 42, 0.78)', backdropFilter: 'blur(12px)', padding: '10px 12px', borderRadius: '14px', border: '1px solid rgba(148, 163, 184, 0.18)' }}>
        {BIOLOGY_TOPICS.map((t) => {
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

      {/* Main 3D Stage + Interactive Info */}
      <div style={{ backgroundColor: 'rgba(15, 23, 42, 0.78)', backdropFilter: 'blur(12px)', borderRadius: '16px', padding: isPresenting ? '12px' : '16px', border: '1px solid rgba(148, 163, 184, 0.18)', display: 'flex', flexDirection: 'column', gap: '14px', boxShadow: '0 10px 30px rgba(0,0,0,0.32)' }}>
        <UniversalThreeEngine
          sceneBuilder={biologySceneBuilder}
          sceneType={topic}
          params={sceneParams}
          height={isPresenting ? '68vh' : '500px'}
          enableBloom={true}
          showCallouts={true}
          onObjectClick={handleObjectClick}
        />

        {/* Interactive Click Annotation Banner */}
        {selectedPart && (
          <div style={{ backgroundColor: 'rgba(22, 163, 74, 0.16)', border: '1px solid rgba(74, 222, 128, 0.45)', borderRadius: '12px', padding: '12px 14px', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
            <Info size={18} color="#4ade80" style={{ flexShrink: 0, marginTop: '2px' }} />
            <div>
              <div style={{ fontWeight: '900', fontSize: '14px', color: '#86efac' }}>{selectedPart.name}</div>
              <div style={{ fontSize: '13px', color: '#e2e8f0', marginTop: '2px', lineHeight: '1.45' }}>{selectedPart.role}</div>
            </div>
          </div>
        )}

        {/* Topic-Specific Controls & Live Metrics */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', paddingTop: '8px', borderTop: '1px dashed rgba(148, 163, 184, 0.2)' }}>
          {topic === 'cell_structure' && (
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              <button type="button" onClick={() => { playClickSound(); setCellType('plant'); markStep(1); }} style={tabBtn(cellType === 'plant', '#16a34a')}>Tế bào Thực vật</button>
              <button type="button" onClick={() => { playClickSound(); setCellType('animal'); markStep(1); }} style={tabBtn(cellType === 'animal', '#0284c7')}>Tế bào Động vật</button>
              <span style={{ fontSize: '12.5px', color: '#94a3b8' }}>💡 Click trực tiếp lên bào quan 3D để xem chú thích chức năng</span>
            </div>
          )}

          {topic === 'organelles' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
              <div style={{ display: 'flex', gap: '7px', flexWrap: 'wrap' }}>
                {[
                  { id: 'mitochondria', label: 'Ti thể (ATP)' },
                  { id: 'chloroplast', label: 'Lục lạp (Quang hợp)' },
                  { id: 'nucleus', label: 'Nhân tế bào' },
                  { id: 'golgi', label: 'Bộ máy Golgi' }
                ].map((o) => (
                  <button key={o.id} type="button" onClick={() => { playClickSound(); setOrganelle(o.id); markStep(1); }} style={tabBtn(organelle === o.id, '#0284c7')}>
                    {o.label}
                  </button>
                ))}
              </div>
              <div style={{ fontSize: '12.5px', color: '#cbd5e1', backgroundColor: 'rgba(2, 6, 23, 0.65)', padding: '9px 12px', borderRadius: '9px', border: '1px solid rgba(148,163,184,0.2)' }}>
                <b style={{ color: '#38bdf8' }}>{ORGANELLE_INFO[organelle]?.name}:</b> {ORGANELLE_INFO[organelle]?.role}
              </div>
            </div>
          )}

          {topic === 'dna' && (
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center', flexWrap: 'wrap', flex: 1 }}>
              <div style={{ minWidth: '210px' }}>
                <label style={lbl}>Số cặp nuclêôtit: <b style={{ color: '#4ade80' }}>{basePairs} cặp</b> ({metrics.totalNu} Nu)</label>
                <input type="range" min="10" max="28" step="1" value={basePairs} onChange={(e) => { setBasePairs(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#4ade80' }} />
              </div>
              <div style={metricChip}>Chiều dài L = <b>{metrics.lengthAngstrom} Å</b></div>
              <span style={{ fontSize: '12.5px', color: '#cbd5e1' }}>
                <b style={{ color: '#f87171' }}>A</b>=<b style={{ color: '#38bdf8' }}>T</b> • <b style={{ color: '#4ade80' }}>G</b>≡<b style={{ color: '#facc15' }}>C</b>
              </span>
            </div>
          )}

          {topic === 'rna' && (
            <div style={{ fontSize: '13px', color: '#cbd5e1', flex: 1 }}>
              <b style={{ color: '#38bdf8' }}>Cấu trúc mARN mạch đơn:</b> Khung đường Ribôzơ – Photphat gắn 4 loại đơn phân <b style={{ color: '#f87171' }}>A</b>, <b style={{ color: '#c084fc' }}>U (Uraxin)</b>, <b style={{ color: '#4ade80' }}>G</b>, <b style={{ color: '#facc15' }}>X</b>.
            </div>
          )}

          {topic === 'mitosis' && (
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center', flex: 1 }}>
              {MITOSIS_PHASES.map((p) => (
                <button key={p.id} type="button" onClick={() => { playClickSound(); setAutoCycle(false); setPhase(p.id); markStep(1); }} style={tabBtn(phase === p.id, '#be123c')}>
                  {p.label}
                </button>
              ))}
              <button type="button" onClick={() => { playClickSound(); setAutoCycle((a) => !a); markStep(1); }} style={tabBtn(autoCycle, '#0284c7')}>
                {autoCycle ? <><Pause size={13} /> Dừng hoạt ảnh</> : <><Play size={13} /> Chạy hoạt ảnh chu kì</>}
              </button>
            </div>
          )}

          {topic === 'meiosis' && (
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center', flex: 1 }}>
              {MEIOSIS_PHASES.map((p) => (
                <button key={p.id} type="button" onClick={() => { playClickSound(); setAutoCycle(false); setMeiosisPhase(p.id); markStep(1); }} style={tabBtn(meiosisPhase === p.id, '#9f1239')}>
                  {p.label}
                </button>
              ))}
              <button type="button" onClick={() => { playClickSound(); setAutoCycle((a) => !a); markStep(1); }} style={tabBtn(autoCycle, '#0284c7')}>
                {autoCycle ? <><Pause size={13} /> Dừng hoạt ảnh</> : <><Play size={13} /> Tự động chạy</>}
              </button>
            </div>
          )}

          {topic === 'photosynthesis' && (
            <div style={{ display: 'flex', gap: '14px', alignItems: 'center', flexWrap: 'wrap', flex: 1 }}>
              <div style={{ minWidth: '170px' }}>
                <label style={lbl}>Cường độ ánh sáng: <b style={{ color: '#4ade80' }}>{lightIntensity}%</b></label>
                <input type="range" min="10" max="100" step="5" value={lightIntensity} onChange={(e) => { setLightIntensity(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#4ade80' }} />
              </div>
              <div style={{ minWidth: '170px' }}>
                <label style={lbl}>Nồng độ CO₂: <b style={{ color: '#4ade80' }}>{co2Level}%</b></label>
                <input type="range" min="10" max="100" step="5" value={co2Level} onChange={(e) => { setCo2Level(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#4ade80' }} />
              </div>
              <div style={metricChip}>Tốc độ sinh khí O₂: <b>{metrics.o2Rate}%</b></div>
            </div>
          )}

          {topic === 'respiration' && (
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap', flex: 1 }}>
              <button type="button" onClick={() => { playClickSound(); setAerobic(true); markStep(1); }} style={tabBtn(aerobic, '#ea580c')}>Hiếu khí (Có O₂ • 32 ATP)</button>
              <button type="button" onClick={() => { playClickSound(); setAerobic(false); markStep(1); }} style={tabBtn(!aerobic, '#64748b')}>Kị khí (Lên men • 2 ATP)</button>
              <div style={{ minWidth: '150px' }}>
                <label style={lbl}>Số phân tử Glucose: <b style={{ color: '#fb923c' }}>{glucoseCount}</b></label>
                <input type="range" min="1" max="5" step="1" value={glucoseCount} onChange={(e) => { setGlucoseCount(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#fb923c' }} />
              </div>
              <div style={metricChip}>Tổng năng lượng: <b>{metrics.totalATP} ATP</b> • <b>{metrics.co2Produced} CO₂</b></div>
            </div>
          )}

          {topic === 'physiology' && (
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap', flex: 1 }}>
              <button type="button" onClick={() => { playClickSound(); setPhysioMode('animal_heart'); markStep(1); }} style={tabBtn(physioMode === 'animal_heart', '#dc2626')}>Động vật: Tuần hoàn Tim</button>
              <button type="button" onClick={() => { playClickSound(); setPhysioMode('plant_transport'); markStep(1); }} style={tabBtn(physioMode === 'plant_transport', '#16a34a')}>Thực vật: Mạch gỗ & Mạch rây</button>
              {physioMode === 'animal_heart' && (
                <>
                  <div style={{ minWidth: '170px' }}>
                    <label style={lbl}>Nhịp tim: <b style={{ color: '#f87171' }}>{heartRate} BPM</b></label>
                    <input type="range" min="50" max="150" step="5" value={heartRate} onChange={(e) => { setHeartRate(Number(e.target.value)); markStep(1); }} style={{ width: '100%', accentColor: '#f87171' }} />
                  </div>
                  <div style={metricChip}>Lưu lượng tim: <b>{metrics.cardiacOutput} L/phút</b></div>
                </>
              )}
            </div>
          )}

          <button type="button" onClick={handleRecord} style={{ padding: '9px 15px', borderRadius: '9px', border: 'none', backgroundColor: '#16a34a', color: '#ffffff', fontWeight: '800', fontSize: '13px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Save size={14} /> Ghi nhận quan sát
          </button>
        </div>
      </div>
    </>
  );
}

function BiologyFreePlayground() {
  const [searchParams] = useSearchParams();
  const initialTopic = searchParams.get('topic');
  const validIds = BIOLOGY_TOPICS.map((t) => t.id);

  const [topic, setTopic] = useState(validIds.includes(initialTopic) ? initialTopic : 'cell_structure');
  const [learningMode, setLearningMode] = useState('free');
  const [measuredPoints, setMeasuredPoints] = useState([]);
  const [completedSteps, setCompletedSteps] = useState([0]);
  const [selectedPart, setSelectedPart] = useState(null);

  // Biology parameters across 9 topics
  const [cellType, setCellType] = useState('plant');
  const [organelle, setOrganelle] = useState('mitochondria');
  const [basePairs, setBasePairs] = useState(18);
  const [phase, setPhase] = useState('metaphase');
  const [meiosisPhase, setMeiosisPhase] = useState('meiosis1_prophase');
  const [autoCycle, setAutoCycle] = useState(false);

  const [lightIntensity, setLightIntensity] = useState(75);
  const [co2Level, setCo2Level] = useState(65);

  const [glucoseCount, setGlucoseCount] = useState(1);
  const [aerobic, setAerobic] = useState(true);

  const [physioMode, setPhysioMode] = useState('animal_heart');
  const [heartRate, setHeartRate] = useState(75);

  useEffect(() => {
    setCompletedSteps([0]);
    setSelectedPart(null);
    setAutoCycle(false);
  }, [topic]);

  // Auto-play animation for Mitosis / Meiosis phases
  useEffect(() => {
    if (!autoCycle) return undefined;
    const timer = setInterval(() => {
      if (topic === 'mitosis') {
        setPhase((prev) => {
          const idx = MITOSIS_PHASES.findIndex((p) => p.id === prev);
          return MITOSIS_PHASES[(idx + 1) % MITOSIS_PHASES.length].id;
        });
      } else if (topic === 'meiosis') {
        setMeiosisPhase((prev) => {
          const idx = MEIOSIS_PHASES.findIndex((p) => p.id === prev);
          return MEIOSIS_PHASES[(idx + 1) % MEIOSIS_PHASES.length].id;
        });
      }
    }, 2200);
    return () => clearInterval(timer);
  }, [autoCycle, topic]);

  const markStep = (idx) => {
    setCompletedSteps((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
  };

  const sceneParams = useMemo(
    () => ({
      cellType,
      organelle,
      basePairs,
      phase,
      meiosisPhase,
      lightIntensity,
      co2Level,
      glucoseCount,
      aerobic,
      physioMode,
      heartRate
    }),
    [cellType, organelle, basePairs, phase, meiosisPhase, lightIntensity, co2Level, glucoseCount, aerobic, physioMode, heartRate]
  );

  const metrics = useMemo(() => computeBiologyMetrics(topic, sceneParams), [topic, sceneParams]);
  const currentTopicMeta = BIOLOGY_TOPICS.find((t) => t.id === topic) || BIOLOGY_TOPICS[0];

  const challengeConfig = useMemo(() => {
    const map = {
      cell_structure: {
        title: 'Khám phá bào quan bằng tương tác 3D',
        goal: 'Click trực tiếp vào một bào quan (Nhân, Ti thể hoặc Lục lạp) trên mô hình 3D để đọc thông tin.',
        hint: 'Click chuột trái lên khối cầu màu tím (Nhân) hoặc viên màu cam (Ti thể).',
        check: () => Boolean(selectedPart)
      },
      organelles: {
        title: 'Khảo sát nhà máy quang hợp Lục lạp',
        goal: 'Chuyển sang mô hình Lục lạp (Chloroplast) và ghi nhận 1 mẫu quan sát.',
        hint: 'Chọn "Lục lạp" ở thanh chọn bào quan và bấm Ghi nhận quan sát.',
        check: () => organelle === 'chloroplast' && measuredPoints.length > 0
      },
      dna: {
        title: 'Xây dựng đoạn gen dài ≥ 70 Å',
        goal: 'Điều chỉnh số cặp bazơ của ADN sao cho chiều dài phân tử L ≥ 70 Å.',
        hint: 'Kéo thanh số cặp bazơ lên ≥ 21 cặp (21 × 3,4 = 71,4 Å).',
        check: () => Number(metrics.lengthAngstrom) >= 70
      },
      rna: {
        title: 'Phân biệt mạch đơn mARN',
        goal: 'Quan sát đủ 4 loại đơn phân A, U, G, X trên mạch mARN và ghi nhận kết quả.',
        hint: 'Bấm Ghi nhận quan sát sau khi xoay xem mạch đơn mARN.',
        check: () => measuredPoints.length > 0
      },
      mitosis: {
        title: 'Bắt trọn khoảnh khắc Kì sau Nguyên phân',
        goal: 'Chuyển mô hình sang Kì sau (Anaphase) — khi hai bộ NST đơn phân li về 2 cực.',
        hint: 'Chọn nút "Kì sau" ở thanh điều khiển bên dưới.',
        check: () => phase === 'anaphase'
      },
      meiosis: {
        title: 'Hoàn tất tạo 4 giao tử đơn bội (n)',
        goal: 'Đưa quá trình Giảm phân tới Kì cuối II tạo 4 tế bào con đơn bội.',
        hint: 'Chọn "Kì cuối II (4 giao tử n)".',
        check: () => meiosisPhase === 'meiosis2_telophase'
      },
      photosynthesis: {
        title: 'Đạt hiệu suất quang hợp ≥ 85%',
        goal: 'Điều chỉnh cường độ ánh sáng và nồng độ CO₂ sao cho tốc độ sinh khí O₂ ≥ 85%.',
        hint: 'Tăng Ánh sáng ≥ 85% và CO₂ ≥ 75%.',
        check: () => Number(metrics.o2Rate) >= 85
      },
      respiration: {
        title: 'Sản xuất tối thiểu 64 phân tử ATP',
        goal: 'Chọn chế độ hô hấp và số phân tử Glucose để thu được ≥ 64 ATP.',
        hint: 'Bật Hô hấp hiếu khí (32 ATP/Glucose) và tăng lên ≥ 2 phân tử Glucose.',
        check: () => Number(metrics.totalATP) >= 64
      },
      physiology: {
        title: 'Mô phỏng nhịp tim vận động mạnh',
        goal: 'Chuyển sang mô hình Tim động vật và tăng nhịp tim sao cho lưu lượng tim ≥ 7.0 L/phút.',
        hint: 'Kéo nhịp tim lên ≥ 100 nhịp/phút (BPM).',
        check: () => physioMode === 'animal_heart' && Number(metrics.cardiacOutput) >= 7.0
      }
    };
    return map[topic];
  }, [topic, selectedPart, organelle, measuredPoints.length, metrics, phase, meiosisPhase, physioMode]);

  const handleSelectLesson = (lesson) => {
    const key = lesson?.module_key;
    if (!key) return;
    if (key === 'cell') setTopic('cell_structure');
    else if (validIds.includes(key)) setTopic(key);
  };

  const handleObjectClick = (userData) => {
    if (!userData) return;
    playClickSound();
    setSelectedPart(userData);
    markStep(1);
  };

  const handleRecord = () => {
    playSuccessSound();
    markStep(2);
    let label = '';
    if (topic === 'cell_structure') label = `Cấu trúc tế bào ${cellType === 'plant' ? 'Thực vật' : 'Động vật'}${selectedPart ? ` — Đã khảo sát: ${selectedPart.name}` : ''}`;
    else if (topic === 'organelles') label = `Bào quan 3D: ${ORGANELLE_INFO[organelle]?.name || organelle}`;
    else if (topic === 'dna') label = `ADN xoắn kép: ${metrics.pairs} cặp bazơ (${metrics.totalNu} Nu), L = ${metrics.lengthAngstrom} Å`;
    else if (topic === 'rna') label = 'ARN mạch đơn (mARN): 4 loại đơn phân A, U, G, X';
    else if (topic === 'mitosis') label = `Nguyên phân — ${MITOSIS_PHASES.find((p) => p.id === phase)?.label || phase}`;
    else if (topic === 'meiosis') label = `Giảm phân — ${MEIOSIS_PHASES.find((p) => p.id === meiosisPhase)?.label || meiosisPhase}`;
    else if (topic === 'photosynthesis') label = `Quang hợp: Ánh sáng ${lightIntensity}%, CO₂ ${co2Level}% → Tốc độ O₂ = ${metrics.o2Rate}%`;
    else if (topic === 'respiration') label = `Hô hấp ${aerobic ? 'hiếu khí' : 'kị khí'}: ${glucoseCount} Glucose → ${metrics.totalATP} ATP + ${metrics.co2Produced} CO₂`;
    else label = physioMode === 'animal_heart' ? `Sinh lí Động vật: Nhịp tim ${heartRate} BPM → Lưu lượng ${metrics.cardiacOutput} L/phút` : 'Sinh lí Thực vật: Vận chuyển mạch gỗ (H₂O lên) & mạch rây (Hữu cơ xuống)';
    setMeasuredPoints((prev) => [...prev, { id: Date.now(), label }]);
  };

  return (
    <LabStudioShell
      title="PHÒNG THÍ NGHIỆM SINH HỌC 3D — THPT CAO BÁ QUÁT"
      subtitle="9 Chuyên đề Sinh học THPT • Mô hình 3D, Hoạt ảnh, Tương tác Click & Chú thích"
      accentColor={currentTopicMeta.color}
      subjectCodes={['biology']}
      primarySubjectCode="biology"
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
      topicTitle={`Sinh học — ${currentTopicMeta.label}`}
    >
      <BiologyStageContent
        topic={topic}
        setTopic={setTopic}
        sceneParams={sceneParams}
        metrics={metrics}
        selectedPart={selectedPart}
        handleObjectClick={handleObjectClick}
        handleRecord={handleRecord}
        markStep={markStep}
        controlsProps={{
          cellType, setCellType, organelle, setOrganelle, basePairs, setBasePairs,
          phase, setPhase, meiosisPhase, setMeiosisPhase, autoCycle, setAutoCycle,
          lightIntensity, setLightIntensity, co2Level, setCo2Level,
          glucoseCount, setGlucoseCount, aerobic, setAerobic,
          physioMode, setPhysioMode, heartRate, setHeartRate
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
const metricChip = {
  padding: '7px 12px',
  borderRadius: '9px',
  backgroundColor: 'rgba(22, 163, 74, 0.16)',
  border: '1px solid rgba(74, 222, 128, 0.4)',
  color: '#86efac',
  fontSize: '13px'
};

function renderBiologyMetricsStrip(sceneType, m) {
  if (!m) return null;
  const chips = [];
  if (sceneType === 'dna') {
    chips.push(['Số cặp bazơ', `${m.pairs} cặp`], ['Tổng Nuclêôtit', `${m.totalNu} Nu`], ['Chiều dài L', `${m.lengthAngstrom} Å`], ['Chu kì xoắn', `${m.turns} vòng`]);
  } else if (sceneType === 'rna') {
    chips.push(['Đơn phân mARN', 'A, U, G, X'], ['Cấu trúc', '1 mạch đơn'], ['Số bộ ba (codon)', `${Math.round((m.pairs || 18) / 3)} codon`]);
  } else if (sceneType === 'photosynthesis') {
    chips.push(['Tốc độ thải O₂', `${m.o2Rate}%`], ['Hiệu suất ATP/NADPH', `${m.atpRate || m.o2Rate}%`], ['Yếu tố giới hạn', m.limitingFactor || 'Ánh sáng / CO₂']);
  } else if (sceneType === 'respiration') {
    chips.push(['Tổng ATP', `${m.totalATP} ATP`], ['Khí CO₂ tạo ra', `${m.co2Produced} phân tử`], ['Hiệu suất', m.efficiency || (m.totalATP >= 30 ? 'Hiếu khí (~32 ATP/Glu)' : 'Kị khí (2 ATP/Glu)')]);
  } else if (sceneType === 'physiology') {
    chips.push(['Lưu lượng tim', `${m.cardiacOutput} L/phút`], ['Thể tích tâm thu', '70 mL/nhịp']);
  } else if (sceneType === 'mitosis') {
    chips.push(['Kết quả phân bào', '2 tế bào con (2n)'], ['Bản chất', 'Giữ nguyên bộ NST 2n']);
  } else if (sceneType === 'meiosis') {
    chips.push(['Kết quả phân bào', '4 giao tử đơn bội (n)'], ['Bản chất', 'Giảm một nửa bộ NST']);
  } else {
    chips.push(['Chế độ quan sát', 'Mô hình 3D xoay 360°'], ['Tương tác', 'Chạm bào quan để xem chú thích']);
  }
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: '8px' }}>
      {chips.map(([k, v]) => (
        <div key={k} style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', padding: '7px 10px' }}>
          <div style={{ fontSize: '11.5px', color: '#166534', fontWeight: '700' }}>{k}</div>
          <div style={{ fontSize: '14.5px', color: '#0b6b41', fontWeight: '900' }}>{v}</div>
        </div>
      ))}
    </div>
  );
}

export default function BiologyVirtualLab() {
  return (
    <TextbookLabEngine
      subjectName="Phòng Thí Nghiệm Sinh Học 10 · 11 · 12"
      subjectSubtitle="15 Thí nghiệm SGK Sinh học 3D • Mô hình tế bào, ADN/ARN, Nguyên–Giảm phân, Quang hợp & Sinh lí"
      subjectCode="biology"
      storageKey="cbq_tb_biology"
      accentColor="#0b6b41"
      grades={[10, 11, 12]}
      experiments={BIOLOGY_TEXTBOOK_LABS}
      safetyRules={BIOLOGY_SAFETY_RULES}
      safetyEmergency={BIOLOGY_SAFETY_EMERGENCY}
      safetyQuiz={BIOLOGY_SAFETY_QUIZ}
      sceneBuilder={biologySceneBuilder}
      computeMetrics={computeBiologyMetrics}
      renderMetricsStrip={renderBiologyMetricsStrip}
      freeLabSlot={<BiologyFreePlayground />}
    />
  );
}
