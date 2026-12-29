import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Maximize2,
  Minimize2,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  Volume2,
  VolumeX,
  ClipboardList,
  Award,
  Copy,
  Check,
  Film,
  ShieldCheck,
  FlaskConical,
  Sliders,
  FastForward,
  Info
} from 'lucide-react';
import UniversalThreeEngine from './UniversalThreeEngine';
import {
  fetchVlabResults,
  submitVlabResult,
  gradeVlabResult
} from '../services/virtualLabService';
import {
  isLabSoundEnabled,
  setLabSoundEnabled,
  playClickSound,
  playDropSound,
  playSuccessSound
} from '../utils/labSoundEffects';

// Safety Gear Items (modeled directly on the school teacher's interactive SVG dress-up)
const SAFETY_GEAR = [
  { id: 'kinh', label: 'Kính bảo hộ', required: true },
  { id: 'ao', label: 'Áo blouse / Đồng phục gọn', required: true },
  { id: 'gang', label: 'Găng tay thực hành', required: true },
  { id: 'toc', label: 'Buộc gọn tóc', required: true },
  { id: 'giay', label: 'Giày kín mũi', required: true },
  { id: 'dep', label: 'Dép lê hở mũi', required: false, warn: 'Dụng cụ rơi hoặc hóa chất/nước đổ dễ gây chấn thương chân.' },
  { id: 'keo', label: 'Bánh kẹo / Nước uống', required: false, warn: 'Tuyệt đối không ăn uống trong phòng thí nghiệm.' }
];

const HAZARD_LABELS = {
  dien: { name: 'An toàn điện', color: '#eab308', bg: '#fef9c3' },
  quang: { name: 'Tia sáng / Laser', color: '#0284c7', bg: '#e0f2fe' },
  nhiet: { name: 'Nhiệt nóng', color: '#ea580c', bg: '#ffedd5' },
  co: { name: 'Vật chuyển động', color: '#7c3aed', bg: '#f3e8ff' },
  sinh: { name: 'Mẫu vật sinh học', color: '#15803d', bg: '#dcfce7' },
  sac: { name: 'Vật sắc nhọn', color: '#dc2626', bg: '#fee2e2' },
  tu: { name: 'Từ trường mạnh', color: '#be123c', bg: '#ffe4e6' },
  toan: { name: 'Chuẩn xác tọa độ', color: '#9a3412', bg: '#ffedd5' }
};

function HazardBadgeSVG({ type }) {
  const meta = HAZARD_LABELS[type] || { name: type, color: '#d8232a', bg: '#fee2e2' };
  const paths = {
    dien: <path d="M55 22L36 54h12l-5 26 22-34H52z" fill="#111" />,
    quang: <><circle cx="50" cy="50" r="10" fill="#0284c7" />{[0,45,90,135,180,225,270,315].map(a => <line key={a} x1="50" y1="50" x2={50 + Math.cos(a*Math.PI/180)*28} y2={50 + Math.sin(a*Math.PI/180)*28} stroke="#0284c7" strokeWidth="4" />)}</>,
    nhiet: <path d="M50 24c5 12 18 18 15 34-1 9-7 14-15 14s-15-6-15-14c0-7 4-10 6-16 2 5 4 6 5 6 1-8 0-15 4-24z" fill="#ea580c" />,
    co: <><circle cx="50" cy="50" r="20" fill="none" stroke="#7c3aed" strokeWidth="5" strokeDasharray="8 5" /><circle cx="50" cy="50" r="7" fill="#7c3aed" /></>,
    sinh: <><circle cx="50" cy="36" r="11" fill="none" stroke="#15803d" strokeWidth="4.5" /><circle cx="38" cy="58" r="11" fill="none" stroke="#15803d" strokeWidth="4.5" /><circle cx="62" cy="58" r="11" fill="none" stroke="#15803d" strokeWidth="4.5" /></>,
    sac: <path d="M30 70L68 28l4 4-24 38H30z" fill="#dc2626" />,
    tu: <path d="M32 32v24a18 18 0 0 0 36 0V32h-9v24a9 9 0 0 1-18 0V32h-9z" fill="#be123c" />,
    toan: <path d="M50 22L24 72h52L50 22zm0 16l14 26H36l14-26z" fill="#9a3412" />
  };
  return (
    <figure style={{ margin: 0, width: '92px', textAlign: 'center', fontSize: '12.5px', fontWeight: '700', color: '#0c2344' }}>
      <svg viewBox="0 0 100 100" style={{ width: '68px', height: '68px', display: 'block', margin: '0 auto 4px' }}>
        {type === 'dien' ? (
          <path d="M50 6L95 88H5z" fill="#ffd21f" stroke="#111" strokeWidth="5" strokeLinejoin="round" />
        ) : (
          <path d="M50 5L95 50 50 95 5 50z" fill="#fff" stroke={meta.color} strokeWidth="6" />
        )}
        {paths[type] || paths.co}
      </svg>
      <figcaption>{meta.name}</figcaption>
    </figure>
  );
}

function StudentSafetySVG({ worn }) {
  const has = (id) => worn.has(id);
  return (
    <svg viewBox="0 0 200 300" style={{ width: '100%', maxWidth: '175px', display: 'block', margin: '0 auto' }} role="img" aria-label="Học sinh mặc đồ bảo hộ">
      <g fill="#3a4a66"><path d="M72 210h24v72H72zM104 210h24v72h-24z" /></g>
      <path d="M66 128q34-16 68 0l6 92H60z" fill="#5f9be0" />
      <path d="M68 132l-24 70M132 132l24 70" stroke="#f0c39d" strokeWidth="17" strokeLinecap="round" />
      <path d="M90 104h20v24H90z" fill="#e5b28a" />
      <circle cx="100" cy="78" r="33" fill="#f3c9a5" />
      {!has('toc') ? (
        <path d="M64 84c-6-46 20-54 36-54s42 8 36 54l8 52h-16l-2-58q-26-4-34-20-8 18-20 20l-2 58H56z" fill="#2a1d18" />
      ) : (
        <g>
          <circle cx="100" cy="36" r="14" fill="#2a1d18" />
          <path d="M66 78c-4-34 16-42 34-42s38 8 34 42q-6-22-34-24-28 2-34 24z" fill="#2a1d18" />
        </g>
      )}
      <circle cx="88" cy="82" r="3.5" fill="#111" />
      <circle cx="112" cy="82" r="3.5" fill="#111" />
      <path d="M91 97q9 6 18 0" fill="none" stroke="#8a4a35" strokeWidth="3" />
      {has('ao') && (
        <g>
          <path d="M64 126q36-18 72 0l12 126H52z" fill="#fff" stroke="#9fb0c4" strokeWidth="2.5" />
          <path d="M66 134l-22 64M134 134l22 64" stroke="#fff" strokeWidth="23" strokeLinecap="round" />
          <path d="M57 138l-21 58M143 138l21 58M100 124v128M112 160h20v18h-20z" stroke="#9fb0c4" strokeWidth="2.5" fill="none" />
        </g>
      )}
      {has('gang') && (
        <g fill="#4fb4e6">
          <circle cx="43" cy="208" r="13" />
          <circle cx="157" cy="208" r="13" />
        </g>
      )}
      {has('kinh') && (
        <rect x="70" y="70" width="60" height="24" rx="11" fill="rgba(170,220,255,.68)" stroke="#0b57b8" strokeWidth="4" />
      )}
      {has('giay') ? (
        <g fill="#1d2738"><path d="M66 276h30v16H54q0-12 12-16zM104 276h30q12 4 12 16h-42z" /></g>
      ) : has('dep') ? (
        <g fill="#e2762c"><path d="M58 288h38v6H58zM104 288h38v6h-38z" /></g>
      ) : (
        <g fill="#f3c9a5"><path d="M68 278h26v10H60zM106 278h26l8 10h-34z" /></g>
      )}
      {has('keo') && (
        <g fill="#f0b91f">
          <rect x="140" y="222" width="34" height="24" rx="4" />
          <path d="M140 234l-8-8v16zM174 234l8-8v16z" />
        </g>
      )}
    </svg>
  );
}

function CardIllustration({ sceneType, accent }) {
  return (
    <div style={{ height: '132px', background: `linear-gradient(135deg, #0c2344 0%, ${accent} 100%)`, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <svg viewBox="0 0 240 120" style={{ width: '100%', height: '100%' }}>
        <rect x="0" y="102" width="240" height="18" fill="#091a34" />
        {sceneType === 'mechanics' && (
          <>
            <polygon points="35,102 205,102 205,36" fill="rgba(255,255,255,0.18)" stroke="#7dd3fc" strokeWidth="2.5" />
            <rect x="120" y="47" width="32" height="22" transform="rotate(-21 136 58)" fill="#facc15" stroke="#fff" strokeWidth="2" />
            <line x1="136" y1="58" x2="100" y2="72" stroke="#f43f5e" strokeWidth="3" />
          </>
        )}
        {sceneType === 'motion' && (
          <>
            <path d="M35,100 Q120,8 205,100" fill="none" stroke="#ffe27a" strokeWidth="3" strokeDasharray="6 4" />
            <circle cx="120" cy="54" r="9" fill="#38bdf8" stroke="#fff" strokeWidth="2" />
            <circle cx="35" cy="100" r="6" fill="#d3156b" />
          </>
        )}
        {(sceneType === 'oscillation' || sceneType === 'pendulum') && (
          <>
            <line x1="120" y1="16" x2="162" y2="82" stroke="#e2e8f0" strokeWidth="3" />
            <line x1="120" y1="16" x2="78" y2="82" stroke="rgba(255,255,255,0.3)" strokeWidth="2" strokeDasharray="4 4" />
            <circle cx="162" cy="82" r="14" fill="#facc15" stroke="#fff" strokeWidth="2" />
            <rect x="88" y="10" width="64" height="8" rx="3" fill="#94a3b8" />
          </>
        )}
        {sceneType === 'waves' && (
          <path d="M20,60 Q45,18 70,60 T120,60 T170,60 T220,60" fill="none" stroke="#38bdf8" strokeWidth="4" />
        )}
        {(sceneType === 'ohm' || sceneType === 'circuit') && (
          <>
            <rect x="44" y="34" width="152" height="52" rx="8" fill="none" stroke="#f87171" strokeWidth="3" />
            <rect x="96" y="24" width="48" height="20" rx="4" fill="#38bdf8" />
            <circle cx="120" cy="86" r="13" fill="#facc15" />
          </>
        )}
        {(sceneType === 'optics_prism' || sceneType === 'lens') && (
          <>
            <line x1="25" y1="60" x2="112" y2="60" stroke="#fff" strokeWidth="3" />
            <polygon points="118,22 150,94 86,94" fill="rgba(186,230,253,0.35)" stroke="#7dd3fc" strokeWidth="2.5" />
            <line x1="138" y1="54" x2="220" y2="38" stroke="#ef4444" strokeWidth="2.5" />
            <line x1="138" y1="60" x2="220" y2="62" stroke="#22c55e" strokeWidth="2.5" />
            <line x1="138" y1="66" x2="220" y2="86" stroke="#a855f7" strokeWidth="2.5" />
          </>
        )}
        {sceneType === 'magnetic' && (
          <>
            {[0,1,2,3,4,5].map(i => <ellipse key={i} cx={68 + i * 20} cy="56" rx="9" ry="26" fill="none" stroke="#fb923c" strokeWidth="3" />)}
            <ellipse cx="118" cy="56" rx="86" ry="42" fill="none" stroke="#38bdf8" strokeWidth="2" strokeDasharray="5 4" />
          </>
        )}
        {(sceneType === 'cell_structure' || sceneType === 'organelles') && (
          <>
            <ellipse cx="120" cy="54" rx="76" ry="38" fill="rgba(74,222,128,0.22)" stroke="#4ade80" strokeWidth="3" />
            <circle cx="108" cy="52" r="18" fill="#8b5cf6" />
            <ellipse cx="155" cy="60" rx="16" ry="9" fill="#f97316" />
            <ellipse cx="75" cy="64" rx="14" ry="8" fill="#22c55e" />
          </>
        )}
        {(sceneType === 'dna' || sceneType === 'rna') && (
          <>
            <path d="M40,36 Q80,82 120,36 T200,36" fill="none" stroke="#38bdf8" strokeWidth="3.5" />
            {sceneType === 'dna' && <path d="M40,76 Q80,30 120,76 T200,76" fill="none" stroke="#facc15" strokeWidth="3.5" />}
            {[55,80,105,130,155,180].map((x, i) => <line key={x} x1={x} y1="42" x2={x} y2="70" stroke={i % 2 ? '#4ade80' : '#f43f5e'} strokeWidth="2.5" />)}
          </>
        )}
        {(sceneType === 'mitosis' || sceneType === 'meiosis') && (
          <>
            <circle cx="88" cy="54" r="32" fill="rgba(255,255,255,0.12)" stroke="#7dd3fc" strokeWidth="2.5" />
            <circle cx="152" cy="54" r="32" fill="rgba(255,255,255,0.12)" stroke="#7dd3fc" strokeWidth="2.5" />
            <line x1="80" y1="42" x2="96" y2="66" stroke="#f43f5e" strokeWidth="4" />
            <line x1="144" y1="42" x2="160" y2="66" stroke="#38bdf8" strokeWidth="4" />
          </>
        )}
        {(sceneType === 'photosynthesis' || sceneType === 'respiration' || sceneType === 'physiology') && (
          <>
            <circle cx="120" cy="52" r="30" fill="rgba(250,204,21,0.2)" stroke={sceneType === 'physiology' ? '#f43f5e' : '#4ade80'} strokeWidth="3" />
            <circle cx="105" cy="46" r="6" fill="#facc15" />
            <circle cx="136" cy="58" r="6" fill="#38bdf8" />
            <circle cx="122" cy="36" r="5" fill="#4ade80" />
          </>
        )}
        {['pyramid_regular', 'pyramid_sa_perp', 'prism_tri', 'cube_box', 'cone_rot', 'cylinder_rot', 'sphere_section', 'oxyz_vector', 'logic'].includes(sceneType) && (
          <>
            <polygon points="120,16 64,90 176,90" fill="rgba(56,189,248,0.22)" stroke="#7dd3fc" strokeWidth="2.5" />
            <line x1="120" y1="16" x2="120" y2="90" stroke="#f43f5e" strokeWidth="2.5" strokeDasharray="4 3" />
            <line x1="92" y1="53" x2="148" y2="53" stroke="#facc15" strokeWidth="3.5" />
          </>
        )}
      </svg>
    </div>
  );
}

// Single MCQ component (o[0] is always the correct option; shuffled deterministically per question)
function QuizCard({ question, options, explanation, lockOnCorrect = true, onResult }) {
  const shuffled = useMemo(() => {
    const arr = options.map((text, origIdx) => ({ text, origIdx }));
    let seed = question.length * 31 + options.length * 17;
    for (let i = arr.length - 1; i > 0; i--) {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      const j = seed % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }, [question, options]);

  const [picked, setPicked] = useState(null);
  const [wrongSet, setWrongSet] = useState(() => new Set());
  const [attempts, setAttempts] = useState(0);
  const [solved, setSolved] = useState(false);

  const handleClick = (item) => {
    if (lockOnCorrect && solved) return;
    playClickSound();
    if (!lockOnCorrect) {
      setPicked(item.origIdx);
      onResult && onResult(item.origIdx, item.text);
      return;
    }
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    if (item.origIdx === 0) {
      setSolved(true);
      setPicked(0);
      playSuccessSound();
      onResult && onResult(true, nextAttempts);
    } else {
      setWrongSet((prev) => new Set(prev).add(item.origIdx));
      onResult && onResult(false, nextAttempts);
    }
  };

  return (
    <div style={{ marginBottom: '14px' }}>
      <div style={{ fontWeight: '800', fontSize: '15.5px', color: '#0c2344', marginBottom: '8px' }}>{question}</div>
      <div style={{ display: 'grid', gap: '8px' }}>
        {shuffled.map((item) => {
          const isSelected = picked === item.origIdx;
          const isCorrect = lockOnCorrect && solved && item.origIdx === 0;
          const isWrong = lockOnCorrect && wrongSet.has(item.origIdx);
          return (
            <button
              key={item.origIdx}
              type="button"
              disabled={isWrong}
              onClick={() => handleClick(item)}
              style={{
                minHeight: '46px',
                padding: '10px 14px',
                borderRadius: '8px',
                border: isCorrect ? '2px solid #0b6b41' : isWrong ? '2px solid #a8231f' : isSelected ? '2px solid #0b57b8' : '2px solid #d5dce4',
                backgroundColor: isCorrect ? '#dcf3e6' : isWrong ? '#fbe0de' : isSelected ? '#0b57b8' : '#ffffff',
                color: isSelected && !lockOnCorrect ? '#ffffff' : '#0c2344',
                fontWeight: isCorrect || isSelected ? '700' : '500',
                fontSize: '14.5px',
                textAlign: 'left',
                cursor: isWrong ? 'not-allowed' : 'pointer',
                opacity: isWrong ? 0.55 : 1
              }}
            >
              {item.text}
            </button>
          );
        })}
      </div>
      {lockOnCorrect && solved && (
        <div style={{ marginTop: '8px', fontSize: '14px', color: '#064c2d', backgroundColor: '#dcf3e6', padding: '8px 12px', borderRadius: '6px' }}>
          <b>Đúng!</b> {explanation}
        </div>
      )}
      {lockOnCorrect && !solved && wrongSet.size > 0 && (
        <div style={{ marginTop: '8px', fontSize: '14px', color: '#7c1714' }}>
          <b>Chưa đúng.</b> Hãy suy nghĩ lại và chọn đáp án khác nhé.
        </div>
      )}
    </div>
  );
}

export default function TextbookLabEngine({
  subjectName,
  subjectSubtitle,
  subjectCode,
  storageKey,
  accentColor = '#0b57b8',
  grades = [10, 11, 12],
  gradeLabels = {},
  experiments = [],
  safetyRules = [],
  safetyEmergency = [],
  safetyQuiz = [],
  sceneBuilder,
  computeMetrics,
  renderMetricsStrip,
  freeLabSlot
}) {
  // Navigation: 'home' | 'safety' | 'exp' | 'cinema' | 'free' | 'records'
  const [view, setView] = useState('home');
  const [selectedGrade, setSelectedGrade] = useState(grades[0]);
  const [activeExpId, setActiveExpId] = useState(experiments[0]?.id || '');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [soundOn, setSoundOn] = useState(() => isLabSoundEnabled());

  // Progress saved in localStorage
  const [progress, setProgress] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || '{}');
    } catch {
      return {};
    }
  });

  // 4-Stage Experiment State
  const [phase, setPhase] = useState(0); // 0: Chuẩn bị | 1: An toàn | 2: Thao tác | 3: Kết luận
  const [prediction, setPrediction] = useState(null);
  const [wornGear, setWornGear] = useState(() => new Set());
  const [safetyQuizOk, setSafetyQuizOk] = useState(false);
  const [teacherBypassSafety, setTeacherBypassSafety] = useState(false);

  const [labParams, setLabParams] = useState({});
  const [doneStepIds, setDoneStepIds] = useState([]);
  const [statusMsg, setStatusMsg] = useState('Bước đang làm được tô vàng. Dụng cụ / thao tác cần dùng có viền hồng.');
  const [clickedPart, setClickedPart] = useState(null);

  // Conclusion state
  const [obsDoneCount, setObsDoneCount] = useState(0);
  const [qDoneCount, setQDoneCount] = useState(0);
  const [firstTryCorrect, setFirstTryCorrect] = useState(0);
  const [copiedReport, setCopiedReport] = useState(false);

  // Supabase Submission & Results State
  const [results, setResults] = useState([]);
  const [studentName, setStudentName] = useState(() => localStorage.getItem('cbq_chem_student_name') || '');
  const [studentClass, setStudentClass] = useState(() => localStorage.getItem('cbq_chem_student_class') || '');
  const [submittingDb, setSubmittingDb] = useState(false);
  const [gradingRow, setGradingRow] = useState(null);
  const [gradeScore, setGradeScore] = useState('');
  const [gradeComment, setGradeComment] = useState('');

  // Auto-Play 3D Cinema ("Phim 3D") State
  const [cinemaPlaying, setCinemaPlaying] = useState(true);
  const [cinemaSpeed, setCinemaSpeed] = useState(1);
  const [cinemaStepIdx, setCinemaStepIdx] = useState(-1);
  const [cinemaSubtitle, setCinemaSubtitle] = useState('');
  const [cinemaParams, setCinemaParams] = useState({});
  const cinemaStageRef = useRef(null);

  // Safety page self-check
  const [safetyPageDone, setSafetyPageDone] = useState(0);
  const [safetyPageFirst, setSafetyPageFirst] = useState(0);

  const activeExp = useMemo(
    () => experiments.find((e) => e.id === activeExpId) || experiments[0],
    [experiments, activeExpId]
  );

  const saveProgress = (next) => {
    setProgress(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {}
  };

  const loadDbResults = async () => {
    const rows = await fetchVlabResults([subjectCode]);
    setResults(rows);
  };

  useEffect(() => {
    loadDbResults();
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const toggleFullscreen = async () => {
    playClickSound();
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {}
  };

  const startExperiment = (exp, startPhase = 0) => {
    playClickSound();
    setActiveExpId(exp.id);
    setSelectedGrade(exp.lop);
    setPhase(startPhase);
    setPrediction(null);
    setWornGear(new Set());
    setSafetyQuizOk(false);
    setTeacherBypassSafety(false);
    setLabParams({ ...(exp.initParams || {}) });
    setDoneStepIds([]);
    setClickedPart(null);
    setObsDoneCount(0);
    setQDoneCount(0);
    setFirstTryCorrect(0);
    setCopiedReport(false);
    setStatusMsg('Bước đang làm được tô vàng. Dụng cụ / thao tác cần dùng có viền hồng.');
    setView('exp');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startCinema = (exp) => {
    playClickSound();
    setActiveExpId(exp.id);
    setSelectedGrade(exp.lop);
    setCinemaParams({ ...(exp.initParams || {}) });
    setCinemaStepIdx(-1);
    setCinemaSubtitle(`${exp.ten} — ${exp.muc}`);
    setCinemaPlaying(true);
    setCinemaSpeed(1);
    setView('cinema');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Auto-Play Cinema Timer
  useEffect(() => {
    if (view !== 'cinema' || !activeExp || !cinemaPlaying) return undefined;
    const totalSteps = activeExp.steps.length;
    const delayMs = (cinemaStepIdx === -1 ? 2200 : 3200) / cinemaSpeed;

    const timer = setTimeout(() => {
      const nextIdx = cinemaStepIdx + 1;
      if (nextIdx < totalSteps) {
        const st = activeExp.steps[nextIdx];
        setCinemaStepIdx(nextIdx);
        setCinemaParams((prev) => ({ ...prev, ...(st.applyParams || {}) }));
        setCinemaSubtitle(`Bước ${nextIdx + 1}/${totalSteps}: ${st.subtitle || st.tx}`);
        playDropSound();
      } else if (nextIdx === totalSteps) {
        setCinemaStepIdx(totalSteps);
        setCinemaSubtitle(`Kết luận: ${activeExp.obs.map((o) => `${o[0]} — ${o[1][0]}`).join(' • ')}`);
        playSuccessSound();
      } else {
        setCinemaPlaying(false);
      }
    }, delayMs);

    return () => clearTimeout(timer);
  }, [view, activeExp, cinemaPlaying, cinemaStepIdx, cinemaSpeed]);

  // Safety dress-up validation
  const wrongGear = SAFETY_GEAR.filter((g) => !g.required && wornGear.has(g.id));
  const missingGear = SAFETY_GEAR.filter((g) => g.required && !wornGear.has(g.id));
  const safetyPassed = teacherBypassSafety || (wrongGear.length === 0 && missingGear.length === 0 && safetyQuizOk);

  const currentStepIdx = activeExp ? activeExp.steps.findIndex((s) => !doneStepIds.includes(s.id)) : -1;
  const allStepsDone = activeExp ? doneStepIds.length >= activeExp.steps.length : false;

  const executeStep = (step) => {
    if (!step) return;
    const expected = activeExp.steps[currentStepIdx];
    if (expected && step.id !== expected.id && !doneStepIds.includes(step.id)) {
      setStatusMsg(`Hãy thực hiện đúng thứ tự bước đang tô vàng: "${expected.tx}".`);
      playClickSound();
      return;
    }
    playDropSound();
    setLabParams((prev) => ({ ...prev, ...(step.applyParams || {}) }));
    setDoneStepIds((prev) => (prev.includes(step.id) ? prev : [...prev, step.id]));
    const nextRemaining = activeExp.steps.filter((s) => s.id !== step.id && !doneStepIds.includes(s.id));
    if (nextRemaining.length === 0) {
      playSuccessSound();
      setStatusMsg('Đã hoàn thành toàn bộ thao tác! Quan sát mô hình 3D rồi bấm "Ghi kết quả" để sang bước Kết luận.');
    } else {
      setStatusMsg(`Đã xong: ${step.tx}. Tiếp theo: ${nextRemaining[0].tx}`);
    }
  };

  const totalConclusionQs = activeExp ? activeExp.obs.length + activeExp.q.length : 0;
  const conclusionComplete = totalConclusionQs > 0 && obsDoneCount + qDoneCount >= totalConclusionQs;

  useEffect(() => {
    if (phase === 3 && conclusionComplete && activeExp) {
      const next = { ...progress, [activeExp.id]: { d: firstTryCorrect, t: totalConclusionQs } };
      saveProgress(next);
    }
  }, [conclusionComplete, phase]);

  const handleSubmitToDb = async (e) => {
    e.preventDefault();
    if (!studentName.trim() || !studentClass.trim()) {
      alert('Vui lòng nhập đầy đủ Họ tên và Lớp!');
      return;
    }
    localStorage.setItem('cbq_chem_student_name', studentName.trim());
    localStorage.setItem('cbq_chem_student_class', studentClass.trim().toUpperCase());
    setSubmittingDb(true);
    try {
      const metrics = computeMetrics ? computeMetrics(activeExp.sceneType, labParams) : {};
      const quizScore10 = totalConclusionQs > 0 ? Number(((firstTryCorrect / totalConclusionQs) * 10).toFixed(1)) : 10;
      await submitVlabResult({
        subject_code: subjectCode,
        experiment_title: `Lớp ${activeExp.lop} — ${activeExp.ten}`,
        student_name: studentName,
        student_class: studentClass,
        parameters: { ...labParams, metrics, quiz_score: quizScore10, prediction: prediction?.text || '' },
        measured_data: activeExp.obs.map((o, i) => ({ id: i + 1, label: `${o[0]}: ${o[1][0]}` })),
        student_conclusion: activeExp.pt.join(' | ')
      });
      await loadDbResults();
      playSuccessSound();
      alert(`Đã nộp báo cáo thí nghiệm lên Database thành công! (Đúng ngay lần đầu: ${firstTryCorrect}/${totalConclusionQs} câu)`);
    } catch (err) {
      alert('Lỗi khi nộp kết quả: ' + err.message);
    } finally {
      setSubmittingDb(false);
    }
  };

  const handleCopyReport = async () => {
    if (!activeExp) return;
    const text = [
      `BÁO CÁO THÍ NGHIỆM ẢO — ${subjectName.toUpperCase()}`,
      `Lớp ${activeExp.lop}, ${activeExp.bai} (SGK tr. ${activeExp.tr}): ${activeExp.ten}`,
      `Mục tiêu: ${activeExp.muc}`,
      `Dự đoán ban đầu: ${prediction?.text || '(Chưa chọn)'}`,
      `Hiện tượng quan sát:\n${activeExp.obs.map((o) => `- ${o[0]}: ${o[1][0]}`).join('\n')}`,
      `Công thức / Kiến thức chuẩn:\n${activeExp.pt.map((p) => `- ${p}`).join('\n')}`,
      `Kết quả trả lời đúng ngay lần đầu: ${firstTryCorrect}/${totalConclusionQs} câu`
    ].join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopiedReport(true);
      setTimeout(() => setCopiedReport(false), 2500);
    } catch {}
  };

  const handleSaveGrade = async (e) => {
    e.preventDefault();
    if (!gradingRow) return;
    try {
      await gradeVlabResult(gradingRow.id, gradeScore, gradeComment);
      setGradingRow(null);
      await loadDbResults();
      playSuccessSound();
      alert('Đã lưu điểm và nhận xét lên Database!');
    } catch (err) {
      alert('Lỗi lưu điểm: ' + err.message);
    }
  };

  const gradeExps = experiments.filter((e) => e.lop === selectedGrade);
  const completedInGrade = gradeExps.filter((e) => progress[e.id]).length;
  const chaptersInGrade = useMemo(() => {
    const map = new Map();
    gradeExps.forEach((e) => {
      if (!map.has(e.ch)) map.set(e.ch, { ch: e.ch, name: e.chName, items: [] });
      map.get(e.ch).items.push(e);
    });
    return [...map.values()];
  }, [gradeExps]);

  const liveMetrics = useMemo(
    () => (activeExp && computeMetrics ? computeMetrics(activeExp.sceneType, labParams) : {}),
    [activeExp, computeMetrics, labParams]
  );

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#ffffff', color: '#0c2344', fontFamily: '"Be Vietnam Pro", system-ui, -apple-system, sans-serif' }}>
      <style>{`
        .tb-lb { padding-inline: max(16px, calc((100vw - 1260px) / 2)); }
        .tb-nav a, .tb-nav button {
          min-height: 44px; padding: 6px 13px; border-radius: 8px; border: none;
          background: transparent; color: #fff; font-weight: 700; font-size: 14.5px;
          cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; gap: 6px;
        }
        .tb-nav button.act { background: ${accentColor}; }
        .tb-hero { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 5fr); gap: 24px; align-items: center; }
        .tb-grid-2 { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 24px 40px; align-items: start; }
        .tb-lab-stage { display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: 18px; align-items: start; }
        .tb-card-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 275px), 1fr)); gap: 16px; }
        @media (max-width: 960px) {
          .tb-hero, .tb-grid-2, .tb-lab-stage { grid-template-columns: 1fr; }
        }
      `}</style>

      {/* TOP NAVIGATION BAR (#0c2344 — School Teacher's Clean Projector Style) */}
      <nav className="tb-lb tb-nav" style={{ backgroundColor: '#0c2344', color: '#ffffff', display: 'flex', gap: '4px 8px', alignItems: 'center', flexWrap: 'wrap', paddingBlock: '6px', position: 'sticky', top: 0, zIndex: 50, boxShadow: '0 2px 12px rgba(12,35,68,0.22)' }}>
        <Link to="/phong-thi-nghiem-ao" style={{ fontWeight: 800, marginRight: 'auto', paddingLeft: 0 }}>
          <ArrowLeft size={16} /> {subjectName}
        </Link>
        <button type="button" className={view === 'home' || view === 'exp' ? 'act' : ''} onClick={() => { playClickSound(); setView('home'); }}>
          <FlaskConical size={15} /> Thí nghiệm
        </button>
        <button type="button" className={view === 'safety' ? 'act' : ''} onClick={() => { playClickSound(); setView('safety'); }}>
          <ShieldCheck size={15} /> An toàn
        </button>
        <button type="button" className={view === 'cinema' ? 'act' : ''} onClick={() => { playClickSound(); if (activeExp) startCinema(activeExp); else setView('cinema'); }}>
          <Film size={15} /> Phim 3D
        </button>
        {freeLabSlot && (
          <button type="button" className={view === 'free' ? 'act' : ''} onClick={() => { playClickSound(); setView('free'); }}>
            <Sliders size={15} /> Mô phỏng 3D tự do
          </button>
        )}
        <button type="button" className={view === 'records' ? 'act' : ''} onClick={() => { playClickSound(); setView('records'); }}>
          <ClipboardList size={15} /> Sổ Kết Quả ({results.length})
        </button>
        <button
          type="button"
          onClick={() => {
            const next = !soundOn;
            setSoundOn(next);
            setLabSoundEnabled(next);
            if (next) playClickSound();
          }}
          title={soundOn ? 'Tắt âm thanh' : 'Bật âm thanh'}
        >
          {soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>
        <button type="button" onClick={toggleFullscreen}>
          {isFullscreen ? <><Minimize2 size={15} /> Thoát</> : <><Maximize2 size={15} /> Toàn màn hình</>}
        </button>
      </nav>

      {/* ==================== VIEW 1: CATALOG HOME (SGK 10-11-12) ==================== */}
      {view === 'home' && (
        <main>
          <section className="tb-lb" style={{ backgroundColor: accentColor, color: '#ffffff', paddingBlock: '30px' }}>
            <div className="tb-hero">
              <div style={{ display: 'grid', gap: '14px' }}>
                <h1 style={{ margin: 0, fontSize: 'clamp(28px, 4vw, 44px)', fontWeight: 900, lineHeight: 1.15 }}>
                  {subjectName}
                </h1>
                <p style={{ margin: 0, fontSize: '17px', lineHeight: 1.55, opacity: 0.94 }}>
                  {subjectSubtitle}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '4px' }}>
                  <button
                    type="button"
                    onClick={() => startExperiment(gradeExps[0] || experiments[0])}
                    style={btnPrimary}
                  >
                    Vào thí nghiệm đầu tiên →
                  </button>
                  <button
                    type="button"
                    onClick={() => setView('safety')}
                    style={{ ...btnOutline, borderColor: '#ffffff', color: '#ffffff', backgroundColor: 'transparent' }}
                  >
                    Học an toàn trước
                  </button>
                </div>
              </div>
              <div style={{ borderRadius: '14px', overflow: 'hidden', border: '2px solid rgba(255,255,255,0.28)', boxShadow: '0 14px 36px rgba(0,0,0,0.28)' }}>
                <UniversalThreeEngine
                  sceneBuilder={sceneBuilder}
                  sceneType={(gradeExps[0] || experiments[0])?.sceneType}
                  params={(gradeExps[0] || experiments[0])?.initParams || {}}
                  height="270px"
                  enableBloom={true}
                  showCallouts={false}
                />
              </div>
            </div>
          </section>

          <section className="tb-lb" style={{ backgroundColor: '#eef0ea', paddingBlock: '12px', display: 'flex', flexWrap: 'wrap', gap: '8px 20px', fontSize: '14px' }}>
            <span><span style={srcTag('#d9e9ff', '#083f88')}>SGK</span> Chuẩn chương trình GDPT 2018 (Kết nối tri thức)</span>
            <span><span style={srcTag('#ffe27a', '#4c3a00')}>4 Giai đoạn</span> Chuẩn bị → An toàn → Thao tác 3D → Kết luận</span>
            <span><span style={srcTag('#ffdbe9', '#8a0c45')}>Phim 3D</span> Trình chiếu tự động có phụ đề lớp học</span>
          </section>

          <section className="tb-lb" style={{ paddingTop: '24px', display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
            {grades.map((g) => {
              const active = selectedGrade === g;
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => { playClickSound(); setSelectedGrade(g); }}
                  style={{
                    minWidth: '125px',
                    minHeight: '46px',
                    padding: '8px 18px',
                    borderRadius: '8px',
                    border: `2px solid ${accentColor}`,
                    backgroundColor: active ? accentColor : '#ffffff',
                    color: active ? '#ffffff' : accentColor,
                    fontSize: '16.5px',
                    fontWeight: 800,
                    cursor: 'pointer'
                  }}
                >
                  {gradeLabels[g] || `Lớp ${g}`}
                </button>
              );
            })}
            <b style={{ marginLeft: '6px', fontSize: '15.5px' }}>
              {gradeLabels[selectedGrade] || `Lớp ${selectedGrade}`}: {gradeExps.length} thí nghiệm
              {completedInGrade > 0 ? `, đã hoàn thành ${completedInGrade}` : ''}
            </b>
          </section>

          <section className="tb-lb" style={{ paddingBlock: '22px 54px', display: 'grid', gap: '32px' }}>
            {chaptersInGrade.map((ch) => (
              <div key={ch.ch}>
                <h2 style={{ margin: '0 0 14px 0', fontSize: '22px', fontWeight: 800, color: '#0c2344' }}>
                  {ch.name}
                </h2>
                <div className="tb-card-grid">
                  {ch.items.map((exp) => {
                    const done = progress[exp.id];
                    return (
                      <div key={exp.id} style={{ backgroundColor: '#eef0ea', borderRadius: '12px', overflow: 'hidden', display: 'grid', gridTemplateRows: '1fr auto', border: '1px solid #d5dce4' }}>
                        <div onClick={() => startExperiment(exp)} style={{ cursor: 'pointer' }}>
                          <CardIllustration sceneType={exp.sceneType} accent={accentColor} />
                          <div style={{ padding: '12px 14px 10px' }}>
                            <div style={{ fontSize: '16px', fontWeight: 800, lineHeight: 1.3, color: '#0c2344' }}>{exp.ten}</div>
                            <div style={{ fontSize: '13.5px', color: '#475569', marginTop: '4px' }}>{exp.bai}, SGK tr. {exp.tr}</div>
                            {done && (
                              <div style={{ fontSize: '13px', color: '#0b6b41', fontWeight: 800, marginTop: '4px' }}>
                                ✓ Đã làm, đúng {done.d}/{done.t} câu
                              </div>
                            )}
                          </div>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 14px 10px', gap: '8px' }}>
                          <button type="button" onClick={() => startExperiment(exp)} style={{ border: 'none', background: 'none', color: '#d3156b', fontWeight: 800, fontSize: '14px', cursor: 'pointer', padding: '4px 0' }}>
                            Thực hành →
                          </button>
                          <button type="button" onClick={() => startCinema(exp)} style={{ border: 'none', background: 'none', color: accentColor, fontWeight: 800, fontSize: '14px', cursor: 'pointer', padding: '4px 0', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <Film size={14} /> Xem phim 3D
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </section>
        </main>
      )}

      {/* ==================== VIEW 2: SAFETY MODULE ==================== */}
      {view === 'safety' && (
        <main>
          <div className="tb-lb" style={{ paddingBlock: '30px 36px', display: 'grid', gap: '32px' }}>
            <section>
              <h1 style={{ margin: '0 0 10px 0', fontSize: '30px', fontWeight: 900 }}>An toàn trong phòng thí nghiệm {subjectName}</h1>
              <p style={{ margin: 0, maxWidth: '48em', fontSize: '15.5px', color: '#334155' }}>
                Đọc kĩ nội quy trước khi thực hành. Mỗi thí nghiệm có cửa an toàn riêng: học sinh mặc đủ đồ bảo hộ và trả lời đúng tình huống mới vào bàn thí nghiệm.
              </p>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '12px 36px', marginTop: '18px' }}>
                {safetyRules.map(([head, body], i) => (
                  <div key={i} style={{ padding: '12px 0', borderBottom: '1px solid #d5dce4' }}>
                    <h3 style={{ margin: '0 0 4px 0', fontSize: '16.5px', color: accentColor }}>{i + 1}. {head}</h3>
                    <p style={{ margin: 0, fontSize: '14.5px', color: '#334155' }}>{body}</p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 style={{ margin: '0 0 14px 0', fontSize: '22px', fontWeight: 800 }}>Biển cảnh báo trong phòng thực hành</h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '18px' }}>
                {Object.keys(HAZARD_LABELS).map((k) => <HazardBadgeSVG key={k} type={k} />)}
              </div>
            </section>
          </div>

          <section className="tb-lb" style={{ backgroundColor: '#0c2344', color: '#ffffff', paddingBlock: '28px' }}>
            <h2 style={{ margin: '0 0 14px 0', fontSize: '22px' }}>Xử lí khi có sự cố</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px 32px' }}>
              {safetyEmergency.map(([title, desc], i) => (
                <div key={i}>
                  <div style={{ fontWeight: 800, color: '#ffe27a', marginBottom: '4px' }}>{title}</div>
                  <div style={{ fontSize: '14.5px', color: '#e2e8f0' }}>{desc}</div>
                </div>
              ))}
            </div>
          </section>

          <div className="tb-lb" style={{ paddingBlock: '30px 50px' }}>
            <h2 style={{ margin: '0 0 16px 0', fontSize: '22px', fontWeight: 800 }}>Tự kiểm tra {safetyQuiz.length} tình huống an toàn</h2>
            <div className="tb-grid-2">
              {safetyQuiz.map((q, idx) => (
                <QuizCard
                  key={idx}
                  question={q.q}
                  options={q.o}
                  explanation={q.w}
                  onResult={(ok, tries) => {
                    if (ok) {
                      setSafetyPageDone((n) => n + 1);
                      if (tries === 1) setSafetyPageFirst((n) => n + 1);
                    }
                  }}
                />
              ))}
            </div>
            {safetyPageDone >= safetyQuiz.length && safetyQuiz.length > 0 && (
              <div style={{ marginTop: '14px', padding: '14px', borderRadius: '10px', backgroundColor: '#dcf3e6', color: '#064c2d', fontWeight: 800 }}>
                ✓ Hoàn thành kiểm tra an toàn! Đúng ngay lần đầu {safetyPageFirst}/{safetyQuiz.length} tình huống.{' '}
                <button type="button" onClick={() => setView('home')} style={{ ...btnPrimary, marginLeft: '12px' }}>
                  Vào phòng thí nghiệm →
                </button>
              </div>
            )}
          </div>
        </main>
      )}

      {/* ==================== VIEW 3: 4-STAGE GUIDED EXPERIMENT ==================== */}
      {view === 'exp' && activeExp && (
        <main className="tb-lb" style={{ paddingBlock: '16px 46px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 14px', alignItems: 'center', marginBottom: '12px' }}>
            <h1 style={{ margin: '0 auto 0 0', fontSize: 'clamp(22px, 2.8vw, 30px)', fontWeight: 900 }}>{activeExp.ten}</h1>
            <span style={srcTag('#d9e9ff', '#083f88')}>SGK tr. {activeExp.tr}</span>
            <span style={{ fontWeight: 700, color: '#475569' }}>{gradeLabels[activeExp.lop] || `Lớp ${activeExp.lop}`} • {activeExp.bai}</span>
            <button type="button" onClick={() => startCinema(activeExp)} style={{ ...btnOutline, borderColor: accentColor, color: accentColor, minHeight: '40px', padding: '6px 12px' }}>
              <Film size={15} /> Xem phim 3D
            </button>
          </div>

          {/* 4-Stage Progress Bar */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '6px', marginBottom: '18px' }}>
            {['1. Chuẩn bị', '2. An toàn', '3. Thao tác', '4. Kết luận'].map((label, idx) => {
              const disabled = (idx === 2 && !safetyPassed) || (idx === 3 && !allStepsDone);
              const isCurrent = phase === idx;
              const isDone = idx < phase;
              return (
                <button
                  key={label}
                  type="button"
                  disabled={disabled}
                  onClick={() => { playClickSound(); setPhase(idx); }}
                  style={{
                    minHeight: '44px',
                    border: 'none',
                    borderBottom: `5px solid ${isCurrent ? '#d3156b' : isDone ? '#0b6b41' : '#d5dce4'}`,
                    backgroundColor: 'transparent',
                    color: isCurrent ? '#d3156b' : disabled ? '#94a3b8' : '#0c2344',
                    fontWeight: 800,
                    fontSize: '15px',
                    cursor: disabled ? 'not-allowed' : 'pointer'
                  }}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* STAGE 0: CHUẨN BỊ & DỰ ĐOÁN */}
          {phase === 0 && (
            <div className="tb-grid-2">
              <div style={{ display: 'grid', gap: '16px' }}>
                <div>
                  <h3 style={{ margin: '0 0 6px 0', color: accentColor }}>🎯 Mục tiêu thí nghiệm</h3>
                  <p style={{ margin: 0, fontSize: '15.5px' }}>{activeExp.muc}</p>
                </div>
                <div>
                  <h3 style={{ margin: '0 0 6px 0', color: accentColor }}>🧰 Dụng cụ & Thiết bị chuẩn bị</h3>
                  <p style={{ margin: 0, fontSize: '15.5px' }}>{activeExp.dc}</p>
                </div>
                <div style={{ backgroundColor: '#eef0ea', padding: '14px', borderRadius: '10px' }}>
                  <h3 style={{ margin: '0 0 6px 0', fontSize: '15.5px' }}>👆 Cách thao tác trên màn hình cảm ứng / máy chiếu</h3>
                  <p style={{ margin: 0, fontSize: '14.5px', color: '#334155' }}>
                    Ở bước Thao tác, bước đang cần làm sẽ được <b>tô màu vàng</b> bên phải và dụng cụ tương ứng ở khay dưới sẽ <b>phát sáng viền hồng</b>. Chạm hoặc kéo–thả vào khung 3D để thực hiện!
                  </p>
                </div>
              </div>

              <div style={{ display: 'grid', gap: '14px' }}>
                <QuizCard
                  question={`Dự đoán trước khi làm: ${activeExp.pre.q}`}
                  options={activeExp.pre.o}
                  lockOnCorrect={false}
                  onResult={(origIdx, text) => setPrediction({ origIdx, text })}
                />
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    disabled={!prediction}
                    onClick={() => { playClickSound(); setPhase(1); }}
                    style={{ ...btnPrimary, opacity: prediction ? 1 : 0.45, cursor: prediction ? 'pointer' : 'not-allowed' }}
                  >
                    Sang bước An toàn →
                  </button>
                  <button
                    type="button"
                    onClick={() => { playClickSound(); setTeacherBypassSafety(true); setPhase(2); }}
                    style={{ ...btnOutline, borderColor: accentColor, color: accentColor }}
                  >
                    ⚡ Chế độ Giáo viên: Vào thẳng Bàn 3D
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 1: AN TOÀN & MẶC ĐỒ BẢO HỘ SVG */}
          {phase === 1 && (
            <div className="tb-grid-2">
              <div style={{ display: 'grid', gap: '14px' }}>
                <h2 style={{ margin: 0, fontSize: '21px' }}>Mặc đồ bảo hộ trước khi vào phòng</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'minmax(130px, 185px) 1fr', gap: '14px', alignItems: 'center', backgroundColor: '#eef0ea', borderRadius: '12px', padding: '14px' }}>
                  <StudentSafetySVG worn={wornGear} />
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {SAFETY_GEAR.map((g) => {
                      const active = wornGear.has(g.id);
                      return (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => {
                            playClickSound();
                            setWornGear((prev) => {
                              const next = new Set(prev);
                              if (next.has(g.id)) next.delete(g.id);
                              else {
                                next.add(g.id);
                                if (g.id === 'dep') next.delete('giay');
                                if (g.id === 'giay') next.delete('dep');
                              }
                              return next;
                            });
                          }}
                          style={{
                            minHeight: '44px',
                            padding: '8px 13px',
                            borderRadius: '8px',
                            border: `2px solid ${active ? accentColor : '#94a3b8'}`,
                            backgroundColor: active ? accentColor : '#ffffff',
                            color: active ? '#ffffff' : '#0c2344',
                            fontWeight: 700,
                            fontSize: '14px',
                            cursor: 'pointer'
                          }}
                        >
                          {g.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div style={{ padding: '12px 14px', borderRadius: '8px', backgroundColor: wrongGear.length > 0 ? '#fbe0de' : missingGear.length === 0 ? '#dcf3e6' : '#eef0ea', color: wrongGear.length > 0 ? '#7c1714' : missingGear.length === 0 ? '#064c2d' : '#0c2344', fontWeight: 700, fontSize: '14.5px' }}>
                  {wrongGear.length > 0
                    ? `⚠️ Bỏ ra ngay: ${wrongGear.map((g) => g.label).join(', ')}. ${wrongGear[0].warn}`
                    : missingGear.length > 0
                      ? `Chạm vào các đồ bảo hộ cần mang (còn thiếu ${missingGear.length} món).`
                      : '✓ Đã mặc đầy đủ đồ bảo hộ tiêu chuẩn!'}
                </div>
              </div>

              <div style={{ display: 'grid', gap: '16px' }}>
                <h2 style={{ margin: 0, fontSize: '21px' }}>Lưu ý an toàn cho bài này</h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px' }}>
                  {(activeExp.hazards || ['co']).map((h) => <HazardBadgeSVG key={h} type={h} />)}
                </div>
                <div style={{ backgroundColor: '#eef0ea', padding: '12px 14px', borderRadius: '8px', fontWeight: 700, fontSize: '15px' }}>
                  {activeExp.safetyRule}
                </div>
                <QuizCard
                  question={activeExp.sq.q}
                  options={activeExp.sq.o}
                  explanation={activeExp.sq.w}
                  onResult={(ok) => { if (ok) setSafetyQuizOk(true); }}
                />
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    disabled={!safetyPassed}
                    onClick={() => { playClickSound(); setPhase(2); }}
                    style={{ ...btnPrimary, opacity: safetyPassed ? 1 : 0.45, cursor: safetyPassed ? 'pointer' : 'not-allowed' }}
                  >
                    Vào bàn thí nghiệm 3D →
                  </button>
                  <button
                    type="button"
                    onClick={() => { playClickSound(); setTeacherBypassSafety(true); setPhase(2); }}
                    style={{ ...btnOutline, borderColor: accentColor, color: accentColor }}
                  >
                    ⚡ Chế độ Giáo viên (Bỏ qua bước mặc đồ)
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 2: BÀN THÍ NGHIỆM 3D & KHAY DỤNG CỤ */}
          {phase === 2 && (
            <div className="tb-lab-stage">
              <div>
                <div style={{ borderRadius: '12px', overflow: 'hidden', border: '2px solid #0c2344', backgroundColor: '#0b1528' }}>
                  <UniversalThreeEngine
                    sceneBuilder={sceneBuilder}
                    sceneType={activeExp.sceneType}
                    params={labParams}
                    height="470px"
                    enableBloom={true}
                    showCallouts={true}
                    onObjectClick={(data) => {
                      if (data) {
                        playClickSound();
                        setClickedPart(data);
                      }
                    }}
                    onDropPayload={(stepId) => {
                      const st = activeExp.steps.find((s) => s.id === stepId);
                      if (st) executeStep(st);
                    }}
                    dropHint="Thả dụng cụ / thao tác vào bàn thí nghiệm 3D!"
                  />
                </div>

                {/* Live Clicked Object Info (for Biology organelles, etc.) */}
                {clickedPart && (
                  <div style={{ marginTop: '8px', padding: '10px 14px', borderRadius: '8px', backgroundColor: '#dcf3e6', border: '1.5px solid #0b6b41', color: '#064c2d', fontSize: '14px', display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <Info size={18} />
                    <span><b>{clickedPart.name || clickedPart.title}:</b> {clickedPart.role || 'Đã tương tác thành công.'}</span>
                  </div>
                )}

                {/* Status Bar */}
                <div style={{ marginTop: '8px', padding: '12px 14px', borderRadius: '8px', backgroundColor: allStepsDone ? '#dcf3e6' : '#eef0ea', color: allStepsDone ? '#064c2d' : '#0c2344', fontWeight: 700, fontSize: '15px' }}>
                  {statusMsg}
                </div>

                {/* Interactive Tool / Action Tray (khay) */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', padding: '12px', backgroundColor: '#123765', borderRadius: '12px', marginTop: '10px' }}>
                  {activeExp.steps.map((st, idx) => {
                    const isDone = doneStepIds.includes(st.id);
                    const isNeeded = idx === currentStepIdx;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        draggable={!isDone}
                        onDragStart={(e) => e.dataTransfer.setData('text/plain', st.id)}
                        onClick={() => executeStep(st)}
                        style={{
                          minHeight: '58px',
                          minWidth: '132px',
                          flex: '1 1 135px',
                          padding: '8px 10px',
                          borderRadius: '10px',
                          border: isNeeded ? '3px solid #d3156b' : isDone ? '2px solid #22c55e' : '2px solid transparent',
                          backgroundColor: isNeeded ? '#ffe27a' : isDone ? '#dcf3e6' : '#ffffff',
                          color: '#0c2344',
                          fontWeight: 800,
                          fontSize: '13.5px',
                          cursor: 'pointer',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '3px',
                          boxShadow: isNeeded ? '0 0 0 3px rgba(211,21,107,0.35)' : 'none'
                        }}
                      >
                        <span style={{ fontSize: '19px' }}>{isDone ? '✅' : st.toolIcon || '🔧'}</span>
                        <span>{st.toolLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Steps List + Live Metrics + Actions */}
              <div style={{ display: 'grid', gap: '12px' }}>
                <div style={{ backgroundColor: '#f8fafc', border: '1px solid #d5dce4', borderRadius: '12px', padding: '12px' }}>
                  <div style={{ fontWeight: 900, fontSize: '15px', marginBottom: '8px', color: '#0c2344' }}>
                    Các bước thực hành ({doneStepIds.length}/{activeExp.steps.length})
                  </div>
                  <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '4px' }}>
                    {activeExp.steps.map((st, idx) => {
                      const isDone = doneStepIds.includes(st.id);
                      const isCurr = idx === currentStepIdx;
                      return (
                        <li
                          key={st.id}
                          style={{
                            display: 'grid',
                            gridTemplateColumns: '22px 1fr',
                            gap: '8px',
                            padding: '8px 8px',
                            borderRadius: '8px',
                            backgroundColor: isCurr ? '#ffe27a' : 'transparent',
                            color: isCurr ? '#0c2344' : isDone ? '#0b6b41' : '#4a5a70',
                            fontWeight: isCurr ? 800 : 500,
                            fontSize: '14.5px',
                            lineHeight: 1.4
                          }}
                        >
                          <span style={{ width: '18px', height: '18px', borderRadius: '50%', marginTop: '2px', border: `2px solid ${isDone ? '#0b6b41' : isCurr ? '#d3156b' : '#8fa0b4'}`, backgroundColor: isDone ? '#0b6b41' : isCurr ? '#d3156b' : 'transparent' }} />
                          <span>{st.tx}</span>
                        </li>
                      );
                    })}
                  </ol>
                </div>

                {/* Live Subject Metrics Strip */}
                {renderMetricsStrip && (
                  <div style={{ backgroundColor: '#0c2344', color: '#ffffff', borderRadius: '12px', padding: '12px' }}>
                    <div style={{ fontSize: '12px', fontWeight: 800, color: '#ffe27a', marginBottom: '6px' }}>📊 SỐ LIỆU ĐO TRỰC TIẾP</div>
                    {renderMetricsStrip(activeExp.sceneType, liveMetrics, labParams)}
                  </div>
                )}

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => {
                      playClickSound();
                      setLabParams({ ...(activeExp.initParams || {}) });
                      setDoneStepIds([]);
                      setStatusMsg('Đã đặt lại bàn thí nghiệm. Thực hiện lại từ Bước 1.');
                    }}
                    style={{ ...btnOutline, borderColor: accentColor, color: accentColor }}
                  >
                    <RotateCcw size={15} /> Làm lại
                  </button>
                  <button type="button" onClick={() => startCinema(activeExp)} style={{ ...btnOutline, borderColor: accentColor, color: accentColor }}>
                    <Film size={15} /> Xem phim 3D
                  </button>
                  {allStepsDone && (
                    <button type="button" onClick={() => { playSuccessSound(); setPhase(3); }} style={{ ...btnPrimary, width: '100%' }}>
                      Ghi kết quả & Kết luận →
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* STAGE 3: KẾT LUẬN, ĐỐI CHIẾU DỰ ĐOÁN & NỘP DATABASE */}
          {phase === 3 && (
            <div style={{ display: 'grid', gap: '24px' }}>
              <div className="tb-grid-2">
                <div>
                  <h2 style={{ margin: '0 0 12px 0', fontSize: '21px' }}>1. Em quan sát được gì?</h2>
                  {activeExp.obs.map((o, idx) => (
                    <QuizCard
                      key={idx}
                      question={o[0]}
                      options={o[1]}
                      explanation="Chính xác — ghi nhận đúng hiện tượng mô phỏng."
                      onResult={(ok, tries) => {
                        if (ok) {
                          setObsDoneCount((n) => n + 1);
                          if (tries === 1) setFirstTryCorrect((n) => n + 1);
                        }
                      }}
                    />
                  ))}
                </div>

                <div>
                  <h2 style={{ margin: '0 0 12px 0', fontSize: '21px' }}>2. Giải thích & Công thức chuẩn SGK</h2>
                  {obsDoneCount >= activeExp.obs.length ? (
                    <div style={{ backgroundColor: '#eef0ea', padding: '14px 16px', borderRadius: '10px', fontWeight: 800, fontSize: '16px', color: accentColor, marginBottom: '16px', borderLeft: `5px solid ${accentColor}` }}>
                      {activeExp.pt.map((line, i) => <div key={i}>{line}</div>)}
                    </div>
                  ) : (
                    <p style={{ backgroundColor: '#fffbeb', border: '1px solid #fde68a', color: '#92400e', padding: '10px 14px', borderRadius: '8px', fontSize: '14.5px', marginBottom: '14px' }}>
                      Trả lời hết phần <b>Em quan sát được gì?</b> bên trái để mở Công thức / Kiến thức chuẩn SGK.
                    </p>
                  )}

                  {activeExp.q.map((qItem, idx) => (
                    <QuizCard
                      key={idx}
                      question={qItem.q}
                      options={qItem.o}
                      explanation={qItem.w}
                      onResult={(ok, tries) => {
                        if (ok) {
                          setQDoneCount((n) => n + 1);
                          if (tries === 1) setFirstTryCorrect((n) => n + 1);
                        }
                      }}
                    />
                  ))}
                </div>
              </div>

              {conclusionComplete && (
                <div style={{ display: 'grid', gap: '16px', padding: '20px', borderRadius: '12px', backgroundColor: '#eef0ea', border: '2px solid #0b6b41' }}>
                  <div style={{ fontSize: '16px', fontWeight: 800, color: '#064c2d' }}>
                    🎉 Hoàn thành thí nghiệm! Đúng ngay lần đầu {firstTryCorrect}/{totalConclusionQs} câu.
                    {prediction && (
                      <span style={{ display: 'block', marginTop: '4px', fontWeight: 600, color: '#0c2344' }}>
                        Dự đoán ban đầu của em: “{prediction.text}” — <b>{prediction.origIdx === 0 ? 'Khớp với kết quả thực nghiệm!' : 'Chưa khớp — thực nghiệm giúp em khám phá đúng bản chất.'}</b>
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: '14.5px', color: '#334155' }}>
                    <b>Dọn dẹp & Bảo quản:</b> {activeExp.don}
                  </div>

                  {/* Submit directly to Supabase Database */}
                  <form onSubmit={handleSubmitToDb} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px', backgroundColor: '#ffffff', padding: '14px', borderRadius: '10px', border: '1px solid #d5dce4' }}>
                    <input value={studentName} onChange={(e) => setStudentName(e.target.value)} placeholder="Họ và tên học sinh (*)" style={lightInp} required />
                    <input value={studentClass} onChange={(e) => setStudentClass(e.target.value)} placeholder="Lớp (*) VD: 11A01" style={lightInp} required />
                    <button type="submit" disabled={submittingDb} style={{ ...btnPrimary, backgroundColor: '#0b6b41', borderColor: '#0b6b41' }}>
                      <CheckCircle2 size={17} /> {submittingDb ? 'Đang lưu...' : 'Nộp báo cáo lên Database'}
                    </button>
                  </form>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                    <button type="button" onClick={handleCopyReport} style={{ ...btnOutline, borderColor: accentColor, color: accentColor }}>
                      {copiedReport ? <><Check size={15} /> Đã chép báo cáo</> : <><Copy size={15} /> Chép báo cáo</>}
                    </button>
                    <button type="button" onClick={() => startCinema(activeExp)} style={{ ...btnOutline, borderColor: accentColor, color: accentColor }}>
                      <Film size={15} /> Xem phim 3D
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const idx = gradeExps.findIndex((e) => e.id === activeExp.id);
                        const nextExp = gradeExps[idx + 1] || experiments[(experiments.findIndex((e) => e.id === activeExp.id) + 1) % experiments.length];
                        startExperiment(nextExp);
                      }}
                      style={btnPrimary}
                    >
                      Thí nghiệm tiếp theo →
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      )}

      {/* ==================== VIEW 4: PHIM 3D TỰ ĐỘNG CÓ PHỤ ĐỀ ==================== */}
      {view === 'cinema' && activeExp && (
        <main className="tb-lb" style={{ paddingBlock: '18px 46px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center', marginBottom: '14px' }}>
            <h1 style={{ margin: '0 auto 0 0', fontSize: 'clamp(22px, 2.8vw, 30px)', fontWeight: 900 }}>
              🎬 Phim 3D: {activeExp.ten}
            </h1>
            <button type="button" onClick={() => startExperiment(activeExp)} style={btnPrimary}>
              Tự làm thí nghiệm này
            </button>
            <select
              value={activeExp.id}
              onChange={(e) => {
                const found = experiments.find((x) => x.id === e.target.value);
                if (found) startCinema(found);
              }}
              style={{ ...lightInp, width: 'auto', minWidth: '240px', fontWeight: 700 }}
            >
              {experiments.map((e) => (
                <option key={e.id} value={e.id}>
                  {gradeLabels[e.lop] || `Lớp ${e.lop}`} — {e.ten}
                </option>
              ))}
            </select>
          </div>

          <div className="tb-lab-stage">
            <div>
              <div ref={cinemaStageRef} style={{ position: 'relative', borderRadius: '12px', overflow: 'hidden', backgroundColor: '#0c1b36', border: '2px solid #0c2344' }}>
                <UniversalThreeEngine
                  sceneBuilder={sceneBuilder}
                  sceneType={activeExp.sceneType}
                  params={cinemaParams}
                  height="500px"
                  enableBloom={true}
                  showCallouts={true}
                />
                {/* Large High-Contrast Classroom Subtitles */}
                <div style={{ position: 'absolute', left: '4%', right: '4%', bottom: '16px', padding: '12px 18px', borderRadius: '10px', backgroundColor: 'rgba(6, 16, 36, 0.84)', color: '#ffffff', fontWeight: 700, fontSize: 'clamp(15px, 1.6vw, 22px)', lineHeight: 1.38, textAlign: 'center', pointerEvents: 'none', border: '1px solid rgba(255,226,122,0.4)' }}>
                  {cinemaSubtitle}
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}>
                <button type="button" onClick={() => setCinemaPlaying((p) => !p)} style={btnPrimary}>
                  {cinemaPlaying ? <><Pause size={15} /> Tạm dừng</> : <><Play size={15} /> Xem tiếp</>}
                </button>
                <button type="button" onClick={() => startCinema(activeExp)} style={{ ...btnOutline, borderColor: accentColor, color: accentColor }}>
                  <RotateCcw size={15} /> Xem lại từ đầu
                </button>
                <button
                  type="button"
                  onClick={() => setCinemaSpeed((s) => (s === 1 ? 2 : 1))}
                  style={{ ...btnOutline, borderColor: accentColor, backgroundColor: cinemaSpeed === 2 ? accentColor : '#ffffff', color: cinemaSpeed === 2 ? '#ffffff' : accentColor }}
                >
                  <FastForward size={15} /> Nhanh gấp đôi ({cinemaSpeed}x)
                </button>
                <button
                  type="button"
                  onClick={() => cinemaStageRef.current?.requestFullscreen?.().catch(() => {})}
                  style={{ ...btnOutline, borderColor: accentColor, color: accentColor }}
                >
                  <Maximize2 size={15} /> Phóng toàn màn hình
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gap: '12px' }}>
              <div style={{ backgroundColor: '#f8fafc', border: '1px solid #d5dce4', borderRadius: '12px', padding: '12px' }}>
                <div style={{ fontWeight: 900, fontSize: '15px', marginBottom: '8px' }}>Kịch bản tự động</div>
                <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '4px' }}>
                  {activeExp.steps.map((st, idx) => (
                    <li
                      key={st.id}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '20px 1fr',
                        gap: '8px',
                        padding: '8px',
                        borderRadius: '8px',
                        backgroundColor: idx === cinemaStepIdx ? '#ffe27a' : 'transparent',
                        color: idx === cinemaStepIdx ? '#0c2344' : idx < cinemaStepIdx ? '#0b6b41' : '#64748b',
                        fontWeight: idx === cinemaStepIdx ? 800 : 500,
                        fontSize: '14px'
                      }}
                    >
                      <span>{idx < cinemaStepIdx ? '✓' : idx === cinemaStepIdx ? '▶' : `${idx + 1}.`}</span>
                      <span>{st.tx}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div style={{ backgroundColor: '#eef0ea', borderRadius: '12px', padding: '14px' }}>
                <h3 style={{ margin: '0 0 6px 0', fontSize: '15px', color: accentColor }}>Hiện tượng & Công thức chuẩn</h3>
                <ul style={{ margin: '0 0 8px 0', paddingLeft: '18px', fontSize: '14px' }}>
                  {activeExp.obs.map((o, i) => <li key={i}><b>{o[0]}:</b> {o[1][0]}</li>)}
                </ul>
                <div style={{ fontWeight: 800, color: '#0c2344', fontSize: '14.5px' }}>{activeExp.pt.join(' • ')}</div>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* ==================== VIEW 5: FREE 3D EXPLORATION (EXISTING FULL PLAYGROUND) ==================== */}
      {view === 'free' && freeLabSlot && (
        <div>{freeLabSlot}</div>
      )}

      {/* ==================== VIEW 6: SUPABASE DATABASE RECORDS & GRADING ==================== */}
      {view === 'records' && (
        <main className="tb-lb" style={{ paddingBlock: '24px 48px' }}>
          <h1 style={{ margin: '0 0 16px 0', fontSize: '26px', fontWeight: 900, display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Award size={26} color="#d97706" /> Sổ Kết Quả Thực Hành Database ({results.length} bài nộp)
          </h1>
          <div style={{ overflowX: 'auto', borderRadius: '12px', border: '1px solid #d5dce4' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
              <thead>
                <tr style={{ backgroundColor: '#eef0ea', textAlign: 'left' }}>
                  <th style={{ padding: '12px' }}>Học sinh</th>
                  <th style={{ padding: '12px' }}>Lớp</th>
                  <th style={{ padding: '12px' }}>Bài thí nghiệm</th>
                  <th style={{ padding: '12px' }}>Điểm trắc nghiệm</th>
                  <th style={{ padding: '12px' }}>Điểm GV</th>
                  <th style={{ padding: '12px', textAlign: 'right' }}>Chấm bài</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r) => (
                  <tr key={r.id} style={{ borderTop: '1px solid #e2e8f0' }}>
                    <td style={{ padding: '11px 12px', fontWeight: 700 }}>{r.student_name}</td>
                    <td style={{ padding: '11px 12px', fontWeight: 800, color: '#d3156b' }}>{r.student_class}</td>
                    <td style={{ padding: '11px 12px' }}>{r.experiment_title}</td>
                    <td style={{ padding: '11px 12px', fontWeight: 800, color: accentColor }}>
                      {r.parameters?.quiz_score != null ? `${r.parameters.quiz_score}/10` : '—'}
                    </td>
                    <td style={{ padding: '11px 12px', fontWeight: 800, color: '#0b6b41' }}>
                      {r.teacher_score ?? 'Chưa chấm'}
                    </td>
                    <td style={{ padding: '11px 12px', textAlign: 'right' }}>
                      <button
                        type="button"
                        onClick={() => {
                          setGradingRow(r);
                          setGradeScore(r.teacher_score ?? '');
                          setGradeComment(r.teacher_comment || '');
                        }}
                        style={{ ...btnOutline, borderColor: accentColor, color: accentColor, minHeight: '36px', padding: '4px 12px', fontSize: '13px' }}
                      >
                        Chấm điểm
                      </button>
                    </td>
                  </tr>
                ))}
                {results.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ padding: '20px', textAlign: 'center', color: '#64748b' }}>
                      Chưa có bài nộp nào. Hoàn thành thí nghiệm ở bước 4 (Kết luận) để nộp kết quả lên Database.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </main>
      )}

      {/* TEACHER GRADING MODAL */}
      {gradingRow && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(12,35,68,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '16px' }}>
          <div style={{ width: '100%', maxWidth: '460px', backgroundColor: '#ffffff', borderRadius: '14px', padding: '20px' }}>
            <h3 style={{ marginTop: 0 }}>Chấm điểm: {gradingRow.student_name} ({gradingRow.student_class})</h3>
            <p style={{ fontSize: '14px', color: '#334155' }}><b>Kết luận:</b> {gradingRow.student_conclusion || '(Không có)'}</p>
            <form onSubmit={handleSaveGrade} style={{ display: 'grid', gap: '10px' }}>
              <input type="number" step="0.5" min="0" max="10" value={gradeScore} onChange={(e) => setGradeScore(e.target.value)} placeholder="Điểm (0 - 10)" style={lightInp} />
              <textarea value={gradeComment} onChange={(e) => setGradeComment(e.target.value)} rows={2} placeholder="Nhận xét của Giáo viên..." style={lightInp} />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button type="button" onClick={() => setGradingRow(null)} style={{ ...btnOutline, borderColor: '#64748b', color: '#334155' }}>Đóng</button>
                <button type="submit" style={{ ...btnPrimary, backgroundColor: '#0b6b41', borderColor: '#0b6b41' }}>Lưu điểm</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const btnPrimary = {
  minHeight: '46px',
  padding: '10px 18px',
  borderRadius: '8px',
  border: '2px solid #d3156b',
  backgroundColor: '#d3156b',
  color: '#ffffff',
  fontWeight: 800,
  fontSize: '15px',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '7px'
};
const btnOutline = {
  minHeight: '46px',
  padding: '10px 16px',
  borderRadius: '8px',
  border: '2px solid #0b57b8',
  backgroundColor: '#ffffff',
  color: '#0b57b8',
  fontWeight: 800,
  fontSize: '14.5px',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '6px'
};
const srcTag = (bg, color) => ({
  display: 'inline-block',
  fontSize: '12.5px',
  fontWeight: 700,
  padding: '2px 8px',
  borderRadius: '4px',
  backgroundColor: bg,
  color,
  marginRight: '6px'
});
const lightInp = {
  width: '100%',
  minHeight: '44px',
  padding: '8px 12px',
  borderRadius: '8px',
  border: '2px solid #cbd5e1',
  fontSize: '14.5px',
  boxSizing: 'border-box',
  backgroundColor: '#ffffff',
  color: '#0c2344'
};
