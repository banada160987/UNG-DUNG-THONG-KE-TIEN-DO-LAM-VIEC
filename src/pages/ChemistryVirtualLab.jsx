import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  FlaskConical, Atom, Beaker, Plus, Trash2, CheckCircle2,
  Droplets, Flame, RotateCcw, ClipboardList, Award, BookOpen,
  Play, Pause, Save, Eye, Sparkles, ArrowLeft, Activity, Box, Shapes,
  Volume2, VolumeX, Compass, ListChecks, Trophy, FileQuestion, BarChart3,
  Maximize2, Minimize2, X
} from 'lucide-react';
import Chemistry3DScene from '../components/Chemistry3DScene';
import {
  isLabSoundEnabled,
  setLabSoundEnabled,
  playDropSound,
  playFizzSound,
  playFlameSound,
  playClickSound,
  playSuccessSound
} from '../utils/labSoundEffects';
import {
  fetchChemistryLessons,
  createChemistryLesson,
  deleteChemistryLesson,
  fetchChemistryExperiments,
  submitChemistryExperiment,
  gradeChemistryExperiment,
  logChemistryInteraction,
  fetchChemistryInteractions,
  calculateTitrationPH,
  getIndicatorColor,
  CHEMICAL_REAGENTS,
  CLASSIC_REACTIONS_PRESETS,
  simulateChemicalReaction,
  PERIODIC_ELEMENTS,
  FLAME_METALS,
  MOLECULES_3D
} from '../services/chemistryLabService';

const getOrCreateSessionId = () => {
  try {
    let sid = sessionStorage.getItem('cbq_chem_session_id');
    if (!sid) {
      sid = `CHEM-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
      sessionStorage.setItem('cbq_chem_session_id', sid);
    }
    return sid;
  } catch {
    return `CHEM-${Date.now()}`;
  }
};

export default function ChemistryVirtualLab() {
  const sessionId = useRef(getOrCreateSessionId()).current;
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab');

  // Main Navigation & Data
  const [activeWorkspace, setActiveWorkspace] = useState('lab'); // 'lab' | 'records'
  const [learningMode, setLearningMode] = useState('free'); // 'free' | 'guided' | 'challenge' | 'assessment' | 'results'
  const [soundOn, setSoundOn] = useState(() => isLabSoundEnabled());
  const [drawerOpen, setDrawerOpen] = useState(() => (typeof window !== 'undefined' ? window.innerWidth >= 1200 : false));
  const [isPresenting, setIsPresenting] = useState(false);
  const [showSubmitInPresent, setShowSubmitInPresent] = useState(false);
  const [labMode, setLabMode] = useState(() => {
    if (initialTab === 'alkali') return 'alkali_flame';
    if (['titration', 'reaction', 'periodic', 'molecule', 'alkali_flame'].includes(initialTab)) return initialTab;
    return 'alkali_flame';
  });
  const [viewDimension, setViewDimension] = useState('3d'); // '3d' | '2d'
  const [lessons, setLessons] = useState([]);
  const [selectedLessonId, setSelectedLessonId] = useState('');
  const [gradeFilter, setGradeFilter] = useState('ALL');
  const [experiments, setExperiments] = useState([]);
  const [interactions, setInteractions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Student Info & Submission
  const [studentName, setStudentName] = useState(() => localStorage.getItem('cbq_chem_student_name') || '');
  const [studentClass, setStudentClass] = useState(() => localStorage.getItem('cbq_chem_student_class') || '');
  const [studentConclusion, setStudentConclusion] = useState('');
  const [quizAnswers, setQuizAnswers] = useState({});
  const [submittingExp, setSubmittingExp] = useState(false);

  // Titration Lab State
  const [analyte, setAnalyte] = useState('HCl');
  const [analyteConc, setAnalyteConc] = useState(0.10);
  const [analyteVol, setAnalyteVol] = useState(20);
  const [titrant, setTitrant] = useState('NaOH');
  const [titrantConc, setTitrantConc] = useState(0.10);
  const [indicator, setIndicator] = useState('phenolphthalein');
  const [addedVol, setAddedVol] = useState(0);
  const [isAutoDripping, setIsAutoDripping] = useState(false);
  const [isSwirling, setIsSwirling] = useState(false);
  const [measuredPoints, setMeasuredPoints] = useState([]);

  // Reaction Tube Lab State
  const [chemA, setChemA] = useState('CuSO4');
  const [chemB, setChemB] = useState('NaOH');
  const [isHeated, setIsHeated] = useState(false);
  const [reactionMixed, setReactionMixed] = useState(false);

  // Periodic Table State
  const [selectedElementZ, setSelectedElementZ] = useState(11);

  // Astra-style Alkali Metal & Flame Color Lab State
  const [selectedMetalId, setSelectedMetalId] = useState('Na');
  const [metalGroupFilter, setMetalGroupFilter] = useState('Kim loại kiềm');
  const [inspectorTab, setInspectorTab] = useState('substance'); // 'substance' | 'about' | 'happened'
  const [metalDropped, setMetalDropped] = useState(false);
  const [alkaliBurnerOn, setAlkaliBurnerOn] = useState(false);
  const [burnerIntensity, setBurnerIntensity] = useState(60);
  const [flameTestOn, setFlameTestOn] = useState(false);

  // Molecule 3D State
  const [selectedMoleculeKey, setSelectedMoleculeKey] = useState('H₂SO₄');

  // Modals: Create Lesson & Grade Experiment
  const [showLessonModal, setShowLessonModal] = useState(false);
  const [newLesson, setNewLesson] = useState({
    title: '',
    grade_level: 'Lớp 11',
    topic: 'Phân tích & Phản ứng',
    experiment_type: 'titration',
    objective: '',
    theory_summary: '',
    stepsText: 'Chuẩn bị dụng cụ và hóa chất.\nTiến hành thí nghiệm và quan sát hiện tượng.\nGhi số liệu và rút ra kết luận.',
    created_by: 'Giáo viên Hóa học'
  });

  const [gradingExp, setGradingExp] = useState(null);
  const [gradeScore, setGradeScore] = useState('');
  const [gradeComment, setGradeComment] = useState('');
  const [recordClassFilter, setRecordClassFilter] = useState('ALL');

  const currentLesson = useMemo(
    () => lessons.find(l => l.id === selectedLessonId) || lessons[0] || null,
    [lessons, selectedLessonId]
  );

  const loadAllData = async () => {
    setLoading(true);
    const [ls, exps, ints] = await Promise.all([
      fetchChemistryLessons(),
      fetchChemistryExperiments(),
      fetchChemistryInteractions(100)
    ]);
    setLessons(ls);
    setExperiments(exps);
    setInteractions(ints);
    if (ls.length > 0 && !selectedLessonId) {
      applyLessonToLab(ls[0]);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadAllData();
  }, []);

  useEffect(() => {
    const onFs = () => {
      if (!document.fullscreenElement) setIsPresenting(false);
    };
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const togglePresentation = () => {
    playClickSound();
    setIsPresenting((prev) => {
      const next = !prev;
      if (next) {
        setDrawerOpen(false);
        setShowSubmitInPresent(false);
        try {
          if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
            document.documentElement.requestFullscreen().catch(() => {});
          }
        } catch {
          // Fallback to cinema layout
        }
      } else {
        try {
          if (document.fullscreenElement && document.exitFullscreen) {
            document.exitFullscreen().catch(() => {});
          }
        } catch {
          // Ignore
        }
      }
      return next;
    });
  };

  useEffect(() => {
    if (!isAutoDripping) return undefined;
    const timer = setInterval(() => {
      setAddedVol(prev => {
        if (prev >= 50) {
          setIsAutoDripping(false);
          return 50;
        }
        return Number((prev + 0.25).toFixed(2));
      });
    }, 220);
    return () => clearInterval(timer);
  }, [isAutoDripping]);

  const recordInteraction = (actionType, actionDetail) => {
    logChemistryInteraction({
      sessionId,
      lessonId: currentLesson?.id || null,
      studentName: studentName || 'Học sinh thực hành',
      studentClass: studentClass || '',
      actionType,
      actionDetail
    });
  };

  const applyLessonToLab = (lesson) => {
    if (!lesson) return;
    setSelectedLessonId(lesson.id);
    setQuizAnswers({});
    setStudentConclusion('');
    setMeasuredPoints([]);
    const cfg = lesson.default_config || {};

    if (lesson.experiment_type === 'reaction') {
      setLabMode('reaction');
      setChemA(cfg.chemA || 'CuSO4');
      setChemB(cfg.chemB || 'NaOH');
      setReactionMixed(false);
    } else if (lesson.experiment_type === 'periodic') {
      setLabMode('periodic');
      setSelectedElementZ(cfg.selectedZ || 11);
    } else {
      setLabMode('titration');
      setAnalyte(cfg.analyte || 'HCl');
      setAnalyteConc(cfg.analyteConc ?? 0.10);
      setAnalyteVol(cfg.analyteVol ?? 20);
      setTitrant(cfg.titrant || 'NaOH');
      setTitrantConc(cfg.titrantConc ?? 0.10);
      setIndicator(cfg.indicator || 'phenolphthalein');
      setAddedVol(0);
      setIsAutoDripping(false);
    }
  };

  // Calculated Titration Values
  const currentPH = useMemo(() => calculateTitrationPH({
    analyte, analyteConc, analyteVol, titrant, titrantConc, addedVol
  }), [analyte, analyteConc, analyteVol, titrant, titrantConc, addedVol]);

  const indicatorStyle = useMemo(() => getIndicatorColor(indicator, currentPH), [indicator, currentPH]);

  const handleAddDrop = (volStep) => {
    const nextVol = Math.min(50, Number((addedVol + volStep).toFixed(2)));
    setAddedVol(nextVol);
    setIsSwirling(true);
    setTimeout(() => setIsSwirling(false), 350);
    recordInteraction('TITRATION_DROP', { analyte, titrant, addedVol: nextVol });
  };

  const handleRecordTitrationPoint = () => {
    const newPoint = {
      id: Date.now(),
      type: 'titration',
      volume: addedVol,
      pH: currentPH,
      colorLabel: indicatorStyle.label,
      note: `${titrant} ${addedVol} mL → pH = ${currentPH}`
    };
    setMeasuredPoints(prev => [...prev, newPoint]);
    recordInteraction('RECORD_DATA', newPoint);
  };

  const handleResetTitration = () => {
    setAddedVol(0);
    setIsAutoDripping(false);
    setMeasuredPoints([]);
  };

  // Reaction Result
  const reactionResult = useMemo(
    () => (reactionMixed ? simulateChemicalReaction(chemA, chemB, isHeated) : null),
    [reactionMixed, chemA, chemB, isHeated]
  );

  const handleMixChemicals = () => {
    setReactionMixed(true);
    const res = simulateChemicalReaction(chemA, chemB, isHeated);
    recordInteraction('MIX_CHEMICALS', { chemA, chemB, isHeated, reacted: res.reacted, equation: res.equation });
  };

  const handleRecordReaction = () => {
    if (!reactionResult) return;
    const point = {
      id: Date.now(),
      type: 'reaction',
      pair: `${chemA} + ${chemB}`,
      equation: reactionResult.equation,
      phenomenon: reactionResult.phenomenon
    };
    setMeasuredPoints(prev => [...prev, point]);
    recordInteraction('RECORD_REACTION', point);
  };

  const selectedElement = useMemo(
    () => PERIODIC_ELEMENTS.find(e => e.z === selectedElementZ) || PERIODIC_ELEMENTS[0],
    [selectedElementZ]
  );

  const selectedMetal = useMemo(
    () => FLAME_METALS.find(m => m.id === selectedMetalId) || FLAME_METALS[1],
    [selectedMetalId]
  );

  const alkaliGasVol = useMemo(() => {
    if (!metalDropped) return 0;
    if (!selectedMetal.waterReacts && !(selectedMetal.id === 'Mg' && alkaliBurnerOn)) return 0;
    return selectedMetal.gasVol;
  }, [metalDropped, selectedMetal, alkaliBurnerOn]);

  const alkaliTempC = useMemo(() => {
    let t = 20.0;
    if (metalDropped) t += selectedMetal.deltaTemp;
    if (alkaliBurnerOn) t += (burnerIntensity / 100) * 35;
    return Number(t.toFixed(1));
  }, [metalDropped, selectedMetal, alkaliBurnerOn, burnerIntensity]);

  const handleDropMetal = (metalOverrideId) => {
    const targetMetal = metalOverrideId
      ? (FLAME_METALS.find(m => m.id === metalOverrideId) || selectedMetal)
      : selectedMetal;
    if (metalOverrideId && targetMetal.id !== selectedMetalId) {
      setSelectedMetalId(targetMetal.id);
    }
    setMetalDropped(true);
    setInspectorTab('happened');
    playDropSound();
    if (targetMetal.waterReacts) {
      setTimeout(() => playFizzSound(), 180);
    }
    recordInteraction('DROP_METAL', { metal: targetMetal.id, equation: targetMetal.equation });
  };

  const handleToggleFlameTest = () => {
    setFlameTestOn(f => {
      const next = !f;
      if (next) {
        playFlameSound();
        setInspectorTab('happened');
        recordInteraction('FLAME_TEST', { metal: selectedMetal.id, flameColor: selectedMetal.flameName });
      }
      return next;
    });
  };

  const handleResetAlkali = () => {
    setMetalDropped(false);
    setAlkaliBurnerOn(false);
    setFlameTestOn(false);
  };

  const handleRecordAlkali = () => {
    const pt = {
      id: Date.now(),
      type: 'reaction',
      pair: `${selectedMetal.symbol} + H₂O (Ngọn lửa: ${selectedMetal.flameName})`,
      equation: selectedMetal.equation,
      phenomenon: `Khí H₂: ${alkaliGasVol} mL • Nhiệt độ: ${alkaliTempC}°C • ${selectedMetal.happened}`
    };
    setMeasuredPoints(prev => [...prev, pt]);
    recordInteraction('RECORD_ALKALI', pt);
  };

  const handleSelectElement = (el) => {
    setSelectedElementZ(el.z);
    recordInteraction('VIEW_ELEMENT', { z: el.z, symbol: el.symbol, name: el.name });
  };

  const handleSubmitExperiment = async (e) => {
    e.preventDefault();
    if (!studentName.trim() || !studentClass.trim()) {
      alert('Vui lòng nhập đầy đủ Họ và tên học sinh và Lớp trước khi nộp kết quả!');
      return;
    }

    localStorage.setItem('cbq_chem_student_name', studentName.trim());
    localStorage.setItem('cbq_chem_student_class', studentClass.trim().toUpperCase());

    const quizList = Array.isArray(currentLesson?.quiz_questions) ? currentLesson.quiz_questions : [];
    let quizScore = null;
    if (quizList.length > 0) {
      let correctCount = 0;
      quizList.forEach(q => {
        if (quizAnswers[q.id] === q.correct) correctCount++;
      });
      quizScore = Number(((correctCount / quizList.length) * 10).toFixed(2));
    }

    setSubmittingExp(true);
    try {
      const params = labMode === 'titration'
        ? { analyte, analyteConc, analyteVol, titrant, titrantConc, indicator, finalAddedVol: addedVol, finalPH: currentPH }
        : labMode === 'reaction'
          ? { chemA, chemB, isHeated, equation: reactionResult?.equation || '' }
          : { selectedZ: selectedElement.z, symbol: selectedElement.symbol };

      await submitChemistryExperiment({
        lesson_id: currentLesson?.id || null,
        lesson_title: currentLesson?.title || 'Thực hành Hóa học tự do',
        student_name: studentName,
        student_class: studentClass,
        experiment_type: labMode,
        parameters: params,
        measured_data: measuredPoints,
        student_conclusion: studentConclusion,
        quiz_answers: quizAnswers,
        quiz_score: quizScore
      });

      await recordInteraction('SUBMIT_EXPERIMENT', { lesson: currentLesson?.title, points: measuredPoints.length, quizScore });
      alert(`Đã nộp kết quả thí nghiệm thành công lên Database!${quizScore !== null ? ` Điểm trắc nghiệm tự động: ${quizScore}/10` : ''}`);
      await loadAllData();
    } catch (err) {
      alert('Lỗi khi lưu kết quả: ' + err.message);
    } finally {
      setSubmittingExp(false);
    }
  };

  const handleCreateLesson = async (e) => {
    e.preventDefault();
    if (!newLesson.title.trim()) {
      alert('Vui lòng nhập tên bài học thực hành!');
      return;
    }
    try {
      const stepsArr = newLesson.stepsText.split('\n').map(s => s.trim()).filter(Boolean);
      const created = await createChemistryLesson({
        title: newLesson.title.trim(),
        grade_level: newLesson.grade_level,
        topic: newLesson.topic.trim(),
        experiment_type: newLesson.experiment_type,
        objective: newLesson.objective.trim(),
        theory_summary: newLesson.theory_summary.trim(),
        steps: stepsArr,
        created_by: newLesson.created_by.trim() || 'Giáo viên Hóa học'
      });
      setShowLessonModal(false);
      setNewLesson({
        title: '',
        grade_level: 'Lớp 11',
        topic: 'Phân tích & Phản ứng',
        experiment_type: 'titration',
        objective: '',
        theory_summary: '',
        stepsText: 'Chuẩn bị dụng cụ và hóa chất.\nTiến hành thí nghiệm và quan sát hiện tượng.\nGhi số liệu và rút ra kết luận.',
        created_by: 'Giáo viên Hóa học'
      });
      await loadAllData();
      if (created) applyLessonToLab(created);
      alert('Đã lưu bài học mới lên Database!');
    } catch (err) {
      alert('Không thể tạo bài học: ' + err.message);
    }
  };

  const handleDeleteLesson = async (lesson) => {
    if (!window.confirm(`Xóa bài học "${lesson.title}"?`)) return;
    try {
      await deleteChemistryLesson(lesson.id);
      await loadAllData();
    } catch (err) {
      alert('Lỗi khi xóa bài học: ' + err.message);
    }
  };

  const handleSaveGrade = async (e) => {
    e.preventDefault();
    if (!gradingExp) return;
    try {
      await gradeChemistryExperiment(gradingExp.id, gradeScore, gradeComment);
      setGradingExp(null);
      await loadAllData();
      alert('Đã lưu điểm và nhận xét lên Database!');
    } catch (err) {
      alert('Lỗi lưu điểm: ' + err.message);
    }
  };

  const filteredLessons = useMemo(
    () => lessons.filter(l => gradeFilter === 'ALL' || l.grade_level.includes(gradeFilter)),
    [lessons, gradeFilter]
  );

  const uniqueRecordClasses = useMemo(
    () => Array.from(new Set(experiments.map(e => e.student_class).filter(Boolean))).sort(),
    [experiments]
  );

  const filteredExperiments = useMemo(
    () => experiments.filter(e => recordClassFilter === 'ALL' || e.student_class === recordClassFilter),
    [experiments, recordClassFilter]
  );

  // Build SVG Titration Curve Path
  const titrationCurvePoints = useMemo(() => {
    const pts = [];
    for (let v = 0; v <= 50; v += 1) {
      const ph = calculateTitrationPH({ analyte, analyteConc, analyteVol, titrant, titrantConc, addedVol: v });
      const x = 32 + (v / 50) * 248;
      const y = 145 - (ph / 14) * 125;
      pts.push(`${x},${y}`);
    }
    return pts.join(' ');
  }, [analyte, analyteConc, analyteVol, titrant, titrantConc]);

  const currentDotX = 32 + (addedVol / 50) * 248;
  const currentDotY = 145 - (currentPH / 14) * 125;

  const chemChallengePassed = useMemo(() => {
    if (labMode === 'alkali_flame') return metalDropped && alkaliGasVol > 0;
    if (labMode === 'titration') return Math.abs(currentPH - 7) <= 0.6;
    if (labMode === 'reaction') return Boolean(reactionMixed && reactionResult?.reacted);
    if (labMode === 'periodic') return selectedElement.z >= 11;
    return true;
  }, [labMode, metalDropped, alkaliGasVol, currentPH, reactionMixed, reactionResult, selectedElement.z]);

  const handleSwitchLearningMode = (m) => {
    playClickSound();
    setLearningMode(m);
    if (m === 'results') setActiveWorkspace('records');
    else setActiveWorkspace('lab');
  };

  return (
    <div style={{ minHeight: '100vh', background: 'radial-gradient(circle at 18% 0%, #13213c 0%, #070d19 52%, #050912 100%)', fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', color: '#f8fafc' }}>
      <style>{`
        .cbq-chem-layout {
          display: grid;
          grid-template-columns: 1fr;
          gap: 16px;
          align-items: start;
        }
        .cbq-chem-desktop-rail { display: none; }
        .cbq-chem-mobile-drawer { display: flex; }
        @media (min-width: 1180px) {
          .cbq-chem-layout.with-rail {
            grid-template-columns: 260px 1fr;
          }
          .cbq-chem-desktop-rail { display: block; }
          .cbq-chem-mobile-drawer { display: none !important; }
        }
        @media (max-width: 960px) {
          .cbq-periodic-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
      {/* TOP NAVIGATION HEADER */}
      <header style={{
        backgroundColor: 'rgba(9, 14, 28, 0.9)',
        backdropFilter: 'blur(14px)',
        borderBottom: '1px solid rgba(148, 163, 184, 0.16)',
        color: '#ffffff',
        padding: isPresenting ? '8px 18px' : '10px 20px',
        position: 'sticky',
        top: 0,
        zIndex: 50
      }}>
        <div style={{ maxWidth: '1600px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Link to="/phong-thi-nghiem-ao" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '6px 11px', borderRadius: '9px', backgroundColor: 'rgba(255,255,255,0.08)', border: '1px solid rgba(148,163,184,0.2)', color: '#e2e8f0', textDecoration: 'none', fontSize: '12.5px', fontWeight: '700' }}>
              <ArrowLeft size={15} /> Cổng Lab
            </Link>
            <button
              type="button"
              onClick={() => { playClickSound(); setDrawerOpen(d => !d); }}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', borderRadius: '9px',
                backgroundColor: drawerOpen ? '#0284c7' : 'rgba(56, 189, 248, 0.14)',
                border: `1px solid ${drawerOpen ? '#0284c7' : 'rgba(56, 189, 248, 0.35)'}`,
                color: '#ffffff', fontSize: '12.5px', fontWeight: '800', cursor: 'pointer'
              }}
            >
              <BookOpen size={15} /> Giáo án ({lessons.length})
            </button>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: isPresenting ? '15.5px' : '17px', fontWeight: '900', letterSpacing: '0.2px' }}>
                <FlaskConical size={20} color="#38bdf8" />
                PHÒNG THÍ NGHIỆM HÓA HỌC 3D — THPT CAO BÁ QUÁT
              </div>
              {!isPresenting && (
                <div style={{ fontSize: '11.5px', color: '#94a3b8' }}>
                  Studio 3D Tương tác Kéo–Thả • Chuẩn GDPT 2018 • Đồng bộ Database
                </div>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '7px', alignItems: 'center', flexWrap: 'wrap' }}>
            <a
              href="/labs/hoa-10-11-12.html"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                padding: '6px 13px', borderRadius: '9px',
                border: '1px solid #d3156b',
                backgroundColor: '#d3156b',
                color: '#ffffff',
                fontWeight: '900', fontSize: '12.5px', textDecoration: 'none',
                display: 'inline-flex', alignItems: 'center', gap: '5px'
              }}
            >
              📚 79 Thí Nghiệm SGK Hóa 10–11–12
            </a>
            <button
              type="button"
              onClick={() => {
                const next = !soundOn;
                setSoundOn(next);
                setLabSoundEnabled(next);
                if (next) playClickSound();
              }}
              title={soundOn ? 'Tắt âm thanh' : 'Bật âm thanh'}
              style={{
                width: '34px', height: '32px', borderRadius: '9px',
                border: '1px solid rgba(148,163,184,0.22)',
                backgroundColor: soundOn ? 'rgba(34,197,94,0.2)' : 'rgba(255,255,255,0.07)',
                color: soundOn ? '#4ade80' : '#94a3b8',
                cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center'
              }}
            >
              {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
            </button>
            <button
              type="button"
              onClick={togglePresentation}
              style={{
                padding: '6px 13px', borderRadius: '9px',
                border: isPresenting ? '1px solid #f59e0b' : '1px solid rgba(56, 189, 248, 0.45)',
                backgroundColor: isPresenting ? '#f59e0b' : 'rgba(2, 132, 199, 0.25)',
                color: isPresenting ? '#0f172a' : '#38bdf8',
                fontWeight: '900', fontSize: '12.5px', cursor: 'pointer',
                display: 'inline-flex', alignItems: 'center', gap: '5px'
              }}
            >
              {isPresenting ? <><Minimize2 size={14} /> Thoát Trình chiếu</> : <><Maximize2 size={14} /> Trình chiếu</>}
            </button>
            <button
              type="button"
              onClick={() => handleSwitchLearningMode('free')}
              style={{
                padding: '7px 13px',
                borderRadius: '9px',
                border: '1px solid rgba(148,163,184,0.22)',
                backgroundColor: activeWorkspace === 'lab' ? '#38bdf8' : 'rgba(255,255,255,0.07)',
                color: activeWorkspace === 'lab' ? '#0f172a' : '#e2e8f0',
                fontWeight: '800',
                fontSize: '12.5px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <Beaker size={15} /> Thực Hành
            </button>
            <button
              type="button"
              onClick={() => handleSwitchLearningMode('results')}
              style={{
                padding: '7px 13px',
                borderRadius: '9px',
                border: '1px solid rgba(148,163,184,0.22)',
                backgroundColor: activeWorkspace === 'records' ? '#f59e0b' : 'rgba(255,255,255,0.07)',
                color: activeWorkspace === 'records' ? '#0f172a' : '#e2e8f0',
                fontWeight: '800',
                fontSize: '12.5px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <ClipboardList size={15} /> Sổ Kết Quả ({experiments.length})
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE / TABLET SLIDE-OVER LESSON DRAWER */}
      {drawerOpen && !isPresenting && (
        <div
          onClick={() => setDrawerOpen(false)}
          className="cbq-chem-mobile-drawer"
          style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(2, 6, 23, 0.65)', backdropFilter: 'blur(4px)', zIndex: 80 }}
        >
          <aside
            onClick={e => e.stopPropagation()}
            style={{ width: '350px', maxWidth: '90vw', height: '100%', backgroundColor: '#0f172a', borderRight: '1px solid rgba(148, 163, 184, 0.22)', padding: '18px', overflowY: 'auto', boxShadow: '12px 0 40px rgba(0,0,0,0.5)' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '15.5px', fontWeight: '900', color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <BookOpen size={18} color="#38bdf8" /> Bài Học Thực Hành ({filteredLessons.length})
              </h3>
              <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={() => setShowLessonModal(true)}
                  style={{ padding: '5px 9px', borderRadius: '8px', border: 'none', backgroundColor: '#0284c7', color: '#ffffff', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  <Plus size={14} /> Thêm bài
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  style={{ width: '30px', height: '30px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.25)', backgroundColor: 'rgba(255,255,255,0.06)', color: '#e2e8f0', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '6px', marginBottom: '12px', flexWrap: 'wrap' }}>
              {['ALL', 'Lớp 10', 'Lớp 11', 'Lớp 12'].map(g => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGradeFilter(g)}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '999px',
                    border: gradeFilter === g ? '1px solid #38bdf8' : '1px solid rgba(148,163,184,0.22)',
                    backgroundColor: gradeFilter === g ? 'rgba(56,189,248,0.2)' : 'rgba(30,41,59,0.6)',
                    color: gradeFilter === g ? '#38bdf8' : '#cbd5e1',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    cursor: 'pointer'
                  }}
                >
                  {g === 'ALL' ? 'Tất cả' : g}
                </button>
              ))}
            </div>

            {loading ? (
              <p style={{ fontSize: '13px', color: '#94a3b8' }}>Đang tải bài học từ Database...</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {filteredLessons.map(lesson => {
                  const isSelected = currentLesson?.id === lesson.id;
                  return (
                    <div
                      key={lesson.id}
                      onClick={() => { applyLessonToLab(lesson); setDrawerOpen(false); }}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '11px',
                        border: isSelected ? '1.5px solid #38bdf8' : '1px solid rgba(148,163,184,0.18)',
                        backgroundColor: isSelected ? 'rgba(56,189,248,0.14)' : 'rgba(30,41,59,0.55)',
                        cursor: 'pointer'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                        <span style={{ fontSize: '10.5px', fontWeight: '800', color: '#38bdf8', backgroundColor: 'rgba(56,189,248,0.15)', padding: '2px 7px', borderRadius: '999px' }}>
                          {lesson.grade_level}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); handleDeleteLesson(lesson); }}
                          title="Xóa bài học"
                          style={{ border: 'none', background: 'transparent', color: '#94a3b8', cursor: 'pointer', padding: '2px' }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                      <div style={{ fontSize: '13px', fontWeight: '700', color: '#f8fafc', lineHeight: '1.35' }}>
                        {lesson.title}
                      </div>
                      <div style={{ fontSize: '11.5px', color: '#94a3b8', marginTop: '3px' }}>
                        {lesson.topic}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {currentLesson && (
              <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px dashed rgba(148,163,184,0.25)' }}>
                <div style={{ fontSize: '13px', fontWeight: '800', color: '#38bdf8', marginBottom: '6px' }}>
                  🎯 Mục tiêu & Hướng dẫn
                </div>
                {currentLesson.objective && (
                  <p style={{ fontSize: '12.5px', color: '#cbd5e1', margin: '0 0 8px 0', lineHeight: '1.45' }}>
                    {currentLesson.objective}
                  </p>
                )}
                {currentLesson.theory_summary && (
                  <div style={{ padding: '8px 10px', borderRadius: '8px', backgroundColor: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.3)', fontSize: '12px', color: '#fde68a', marginBottom: '8px', lineHeight: '1.45' }}>
                    <strong>Lý thuyết:</strong> {currentLesson.theory_summary}
                  </div>
                )}
                {Array.isArray(currentLesson.steps) && currentLesson.steps.length > 0 && (
                  <ol style={{ margin: 0, paddingLeft: '18px', fontSize: '12px', color: '#cbd5e1', lineHeight: '1.5' }}>
                    {currentLesson.steps.map((st, i) => (
                      <li key={i} style={{ marginBottom: '3px' }}>{st}</li>
                    ))}
                  </ol>
                )}
              </div>
            )}
          </aside>
        </div>
      )}

      <main style={{ maxWidth: isPresenting ? '100%' : '1560px', margin: '0 auto', padding: isPresenting ? '10px 16px 20px' : '16px 20px 28px' }}>
        {activeWorkspace === 'lab' ? (
          <div className={`cbq-chem-layout ${drawerOpen && !isPresenting ? 'with-rail' : ''}`}>
            {/* DOCKED DESKTOP LEFT LESSON RAIL */}
            {drawerOpen && !isPresenting && (
              <aside
                className="cbq-chem-desktop-rail"
                style={{
                  backgroundColor: 'rgba(15, 23, 42, 0.8)',
                  backdropFilter: 'blur(12px)',
                  borderRadius: '16px',
                  padding: '14px',
                  border: '1px solid rgba(148, 163, 184, 0.18)',
                  maxHeight: 'calc(100vh - 96px)',
                  overflowY: 'auto',
                  position: 'sticky',
                  top: '72px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <h3 style={{ margin: 0, fontSize: '14px', fontWeight: '900', color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <BookOpen size={15} color="#38bdf8" /> Bài học ({filteredLessons.length})
                  </h3>
                  <div style={{ display: 'flex', gap: '5px' }}>
                    <button
                      type="button"
                      onClick={() => setShowLessonModal(true)}
                      title="Thêm bài học mới"
                      style={{ padding: '4px 7px', borderRadius: '7px', border: 'none', backgroundColor: '#0284c7', color: '#ffffff', fontSize: '11px', fontWeight: '800', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '3px' }}
                    >
                      <Plus size={12} /> Thêm
                    </button>
                    <button
                      type="button"
                      onClick={() => setDrawerOpen(false)}
                      title="Thu gọn cột bài học"
                      style={{ width: '24px', height: '24px', borderRadius: '7px', border: '1px solid rgba(148,163,184,0.22)', backgroundColor: 'rgba(255,255,255,0.05)', color: '#94a3b8', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <X size={13} />
                    </button>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '4px', marginBottom: '10px', flexWrap: 'wrap' }}>
                  {['ALL', 'Lớp 10', 'Lớp 11', 'Lớp 12'].map(g => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGradeFilter(g)}
                      style={{
                        padding: '3px 8px', borderRadius: '999px',
                        border: gradeFilter === g ? '1px solid #38bdf8' : '1px solid rgba(148,163,184,0.2)',
                        backgroundColor: gradeFilter === g ? 'rgba(56,189,248,0.2)' : 'rgba(30,41,59,0.55)',
                        color: gradeFilter === g ? '#38bdf8' : '#94a3b8',
                        fontSize: '11px', fontWeight: '700', cursor: 'pointer'
                      }}
                    >
                      {g === 'ALL' ? 'Tất cả' : g}
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
                  {filteredLessons.map(lesson => {
                    const isSelected = currentLesson?.id === lesson.id;
                    return (
                      <div
                        key={lesson.id}
                        onClick={() => applyLessonToLab(lesson)}
                        style={{
                          padding: '9px 10px',
                          borderRadius: '10px',
                          border: isSelected ? '1.5px solid #38bdf8' : '1px solid rgba(148,163,184,0.16)',
                          backgroundColor: isSelected ? 'rgba(56,189,248,0.14)' : 'rgba(30,41,59,0.5)',
                          cursor: 'pointer'
                        }}
                      >
                        <span style={{ fontSize: '10px', fontWeight: '800', color: '#38bdf8' }}>{lesson.grade_level}</span>
                        <div style={{ fontSize: '12.5px', fontWeight: '700', color: '#f8fafc', marginTop: '2px', lineHeight: '1.35' }}>{lesson.title}</div>
                      </div>
                    );
                  })}
                </div>
              </aside>
            )}

            {/* MAIN FULL-WIDTH LAB CANVAS + SUBMISSION */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', minWidth: 0 }}>
              {/* LAB MODULE SWITCHER */}
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', backgroundColor: '#0f172a', padding: '10px 14px', borderRadius: '12px', alignItems: 'center' }}>
                {[
                  { id: 'free', label: 'Free Exploration', icon: Compass },
                  { id: 'guided', label: 'Guided Experiment', icon: ListChecks },
                  { id: 'challenge', label: 'Challenge Mode', icon: Trophy },
                  { id: 'assessment', label: 'Assessment', icon: FileQuestion },
                  { id: 'results', label: 'Results', icon: BarChart3 }
                ].map((m) => {
                  const IconC = m.icon;
                  const act = learningMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleSwitchLearningMode(m.id)}
                      style={{
                        padding: '6px 11px',
                        borderRadius: '999px',
                        border: act ? '1.5px solid #38bdf8' : '1px solid rgba(255,255,255,0.2)',
                        backgroundColor: act ? '#38bdf8' : 'rgba(255,255,255,0.06)',
                        color: act ? '#0f172a' : '#e2e8f0',
                        fontSize: '12px',
                        fontWeight: '800',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px'
                      }}
                    >
                      <IconC size={13} /> {m.label}
                    </button>
                  );
                })}
              </div>

              {learningMode === 'guided' && (
                <div style={{ backgroundColor: '#eff6ff', border: '1.5px solid #93c5fd', borderRadius: '12px', padding: '12px 14px', fontSize: '12.5px', color: '#1e3a8a' }}>
                  <b>📋 Guided Experiment:</b> Bước 1: Kéo thả thẻ kim loại từ bảng bên phải vào ống nghiệm 3D (hoặc bấm nút Thả) → Bước 2: Quan sát khí H₂, nhiệt kế & bật Đèn đốt thử màu ngọn lửa → Bước 3: Bấm Ghi số liệu & Nộp kết quả lên Database.
                </div>
              )}

              {learningMode === 'challenge' && (
                <div style={{ backgroundColor: chemChallengePassed ? '#f0fdf4' : '#fffbeb', border: `1.5px solid ${chemChallengePassed ? '#22c55e' : '#f59e0b'}`, borderRadius: '12px', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                  <div style={{ fontSize: '13px', color: '#1e293b' }}>
                    <b>🏆 Challenge Mode:</b>{' '}
                    {labMode === 'alkali_flame'
                      ? 'Kéo thả một kim loại kiềm vào nước tạo ra khí Hiđro (H₂ > 0 mL).'
                      : labMode === 'titration'
                        ? 'Chuẩn độ đến điểm tương đương trung hòa (pH trong khoảng 6.4 – 7.6).'
                        : 'Thực hiện trộn hóa chất tạo thành phản ứng có hiện tượng rõ rệt.'}
                  </div>
                  <span style={{ padding: '5px 12px', borderRadius: '999px', backgroundColor: chemChallengePassed ? '#16a34a' : '#f59e0b', color: '#ffffff', fontWeight: '800', fontSize: '12px' }}>
                    {chemChallengePassed ? '✅ ĐÃ HOÀN THÀNH' : '🎯 Đang thử thách...'}
                  </span>
                </div>
              )}

              {learningMode === 'assessment' && (
                <div style={{ backgroundColor: '#f0f9ff', border: '1.5px solid #38bdf8', borderRadius: '12px', padding: '12px 14px', fontSize: '12.5px', color: '#0c4a6e' }}>
                  <b>📝 Assessment Mode:</b> Trả lời các câu hỏi trắc nghiệm và điền nhận xét ở khung <b>Bảng Số Liệu & Nộp Kết Quả</b> bên dưới để hệ thống tự chấm điểm thang 10 và lưu lên Database!
                </div>
              )}

              <div style={{ display: 'flex', gap: '7px', flexWrap: 'wrap', backgroundColor: 'rgba(15, 23, 42, 0.78)', backdropFilter: 'blur(12px)', padding: '10px 14px', borderRadius: '14px', border: '1px solid rgba(148, 163, 184, 0.18)', alignItems: 'center' }}>
                <button
                  type="button"
                  onClick={() => setLabMode('alkali_flame')}
                  style={chemTabBtn(labMode === 'alkali_flame', '#4f46e5')}
                >
                  <Flame size={15} /> 1. Kim Loại & Đèn Đốt 3D
                </button>
                <button
                  type="button"
                  onClick={() => setLabMode('titration')}
                  style={chemTabBtn(labMode === 'titration', '#0284c7')}
                >
                  <Droplets size={15} /> 2. Chuẩn Độ pH
                </button>
                <button
                  type="button"
                  onClick={() => setLabMode('reaction')}
                  style={chemTabBtn(labMode === 'reaction', '#be123c')}
                >
                  <FlaskConical size={15} /> 3. Ống Nghiệm Phản Ứng
                </button>
                <button
                  type="button"
                  onClick={() => setLabMode('periodic')}
                  style={chemTabBtn(labMode === 'periodic', '#7c3aed')}
                >
                  <Atom size={15} /> 4. Bảng Tuần Hoàn & Bohr
                </button>
                <button
                  type="button"
                  onClick={() => setLabMode('molecule')}
                  style={chemTabBtn(labMode === 'molecule', '#0f766e')}
                >
                  <Shapes size={15} /> 5. Phân Tử 3D
                </button>
                <div style={{ marginLeft: 'auto', display: 'flex', gap: '6px', alignItems: 'center' }}>
                  <button
                    type="button"
                    onClick={() => setViewDimension(d => (d === '3d' ? '2d' : '3d'))}
                    style={{
                      padding: '7px 13px',
                      borderRadius: '999px',
                      border: '1px solid rgba(56,189,248,0.45)',
                      backgroundColor: viewDimension === '3d' ? 'rgba(2,132,199,0.22)' : 'rgba(255,255,255,0.08)',
                      color: viewDimension === '3d' ? '#38bdf8' : '#e2e8f0',
                      fontWeight: '900',
                      fontSize: '12.5px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px'
                    }}
                  >
                    <Box size={15} /> {viewDimension === '3d' ? '3D Studio' : '2D SVG'}
                  </button>
                </div>
              </div>

              {/* ==================== LAB 0: ASTRA AI STUDIO (ALKALI METALS & FLAME TEST) ==================== */}
              {labMode === 'alkali_flame' && (
                <div style={{ position: 'relative', borderRadius: '18px', overflow: 'hidden', boxShadow: '0 14px 36px rgba(0,0,0,0.42)', border: '1px solid rgba(148,163,184,0.22)', backgroundColor: '#1e293b' }}>
                  <Chemistry3DScene
                    mode="alkali_flame"
                    height={isPresenting ? '72vh' : '560px'}
                    showCallouts={true}
                    onDropChemical={(metalId) => handleDropMetal(metalId)}
                    alkaliState={{
                      metal: selectedMetal,
                      dropped: metalDropped,
                      burnerOn: alkaliBurnerOn,
                      burnerIntensity,
                      flameTestOn,
                      tempC: alkaliTempC
                    }}
                  />

                  {/* TOP-LEFT FLOATING SCI-FI TELEMETRY HUD */}
                  <div style={{ position: 'absolute', top: '14px', left: '14px', display: 'flex', gap: '10px', flexWrap: 'wrap', zIndex: 10 }}>
                    {[
                      { label: 'Khí Hiđro (H₂)', val: `${alkaliGasVol} mL`, pct: Math.min(100, (alkaliGasVol / 60) * 100), color: '#38bdf8' },
                      { label: 'Nhiệt độ nước', val: `${alkaliTempC.toFixed(1)}°C`, pct: Math.min(100, ((alkaliTempC - 15) / 85) * 100), color: alkaliTempC > 35 ? '#fb923c' : '#4ade80' }
                    ].map((g) => (
                      <div key={g.label} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '7px 13px', borderRadius: '14px', backgroundColor: 'rgba(9, 14, 28, 0.84)', border: '1px solid rgba(148,163,184,0.25)', color: '#ffffff', backdropFilter: 'blur(10px)' }}>
                        <svg width="36" height="36" viewBox="0 0 36 36">
                          <circle cx="18" cy="18" r="14" fill="none" stroke="rgba(148,163,184,0.22)" strokeWidth="3.5" />
                          <circle
                            cx="18"
                            cy="18"
                            r="14"
                            fill="none"
                            stroke={g.color}
                            strokeWidth="3.5"
                            strokeDasharray={`${(g.pct / 100) * 88} 88`}
                            strokeLinecap="round"
                            transform="rotate(-90 18 18)"
                          />
                        </svg>
                        <div>
                          <div style={{ fontSize: '10.5px', color: '#94a3b8', fontWeight: '700' }}>{g.label}</div>
                          <div style={{ fontSize: '15px', fontWeight: '900', color: g.color }}>{g.val}</div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* RIGHT FLOATING INSPECTOR CARD (ASTRA AI STYLE) */}
                  <div style={{ position: 'absolute', top: '54px', right: '14px', width: '275px', maxWidth: 'calc(100% - 28px)', borderRadius: '14px', backgroundColor: 'rgba(15, 23, 42, 0.88)', border: '1px solid rgba(255,255,255,0.16)', color: '#f8fafc', padding: '12px', backdropFilter: 'blur(12px)', zIndex: 10 }}>
                    <div style={{ display: 'flex', gap: '4px', borderBottom: '1px solid rgba(255,255,255,0.12)', paddingBottom: '8px', marginBottom: '10px' }}>
                      {[
                        { id: 'substance', label: 'Chất' },
                        { id: 'about', label: 'Về chất này' },
                        { id: 'happened', label: 'Hiện tượng' }
                      ].map(t => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setInspectorTab(t.id)}
                          style={{
                            flex: 1,
                            padding: '5px 6px',
                            borderRadius: '7px',
                            border: 'none',
                            backgroundColor: inspectorTab === t.id ? '#334155' : 'transparent',
                            color: inspectorTab === t.id ? '#ffffff' : '#94a3b8',
                            fontSize: '11.5px',
                            fontWeight: '800',
                            cursor: 'pointer'
                          }}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>

                    {inspectorTab === 'substance' && (
                      <div>
                        <div style={{ display: 'flex', gap: '4px', marginBottom: '8px', flexWrap: 'wrap' }}>
                          {['Kim loại kiềm', 'Kiềm thổ', 'Khác'].map(grp => (
                            <button
                              key={grp}
                              type="button"
                              onClick={() => setMetalGroupFilter(grp)}
                              style={{
                                padding: '3px 8px',
                                borderRadius: '999px',
                                border: 'none',
                                backgroundColor: metalGroupFilter === grp ? '#4f46e5' : 'rgba(255,255,255,0.08)',
                                color: '#ffffff',
                                fontSize: '11px',
                                fontWeight: '700',
                                cursor: 'pointer'
                              }}
                            >
                              {grp}
                            </button>
                          ))}
                        </div>
                        <div style={{ fontSize: '10.5px', color: '#94a3b8', marginBottom: '6px' }}>
                          🖱️ Kéo thả thẻ kim loại trực tiếp vào ống nghiệm 3D hoặc click chọn:
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '6px' }}>
                          {FLAME_METALS.filter(m => m.group === metalGroupFilter).map(m => (
                            <button
                              key={m.id}
                              type="button"
                              draggable={true}
                              onDragStart={(e) => {
                                e.dataTransfer.setData('text/plain', m.id);
                                setSelectedMetalId(m.id);
                              }}
                              onClick={() => { playClickSound(); setSelectedMetalId(m.id); setMetalDropped(false); setFlameTestOn(false); }}
                              style={{
                                padding: '8px 6px',
                                borderRadius: '8px',
                                border: selectedMetalId === m.id ? '1.5px solid #38bdf8' : '1px solid rgba(255,255,255,0.14)',
                                backgroundColor: selectedMetalId === m.id ? 'rgba(56, 189, 248, 0.16)' : 'rgba(255,255,255,0.04)',
                                color: '#ffffff',
                                textAlign: 'left',
                                cursor: 'grab'
                              }}
                            >
                              <div style={{ fontSize: '13px', fontWeight: '900', color: m.flameColor }}>{m.symbol}</div>
                              <div style={{ fontSize: '11px', color: '#cbd5e1' }}>{m.name}</div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {inspectorTab === 'about' && (
                      <div style={{ fontSize: '12px', lineHeight: '1.5', color: '#cbd5e1' }}>
                        <div style={{ fontWeight: '900', fontSize: '14px', color: '#38bdf8', marginBottom: '4px' }}>
                          {selectedMetal.name} ({selectedMetal.symbol})
                        </div>
                        <div><strong>Màu ngọn lửa:</strong> <span style={{ color: selectedMetal.flameColor, fontWeight: '800' }}>{selectedMetal.flameName}</span></div>
                        <div><strong>Tốc độ PƯ với nước:</strong> {selectedMetal.speed}</div>
                        <p style={{ margin: '6px 0 0 0' }}>{selectedMetal.about}</p>
                      </div>
                    )}

                    {inspectorTab === 'happened' && (
                      <div style={{ fontSize: '12px', lineHeight: '1.5', color: '#e2e8f0' }}>
                        <div style={{ padding: '6px 8px', borderRadius: '6px', backgroundColor: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', fontWeight: '800', marginBottom: '6px' }}>
                          {selectedMetal.equation}
                        </div>
                        <p style={{ margin: 0 }}>{metalDropped || flameTestOn ? selectedMetal.happened : `Bấm "Thả ${selectedMetal.symbol}" hoặc "Thử màu ngọn lửa" ở thanh công cụ bên dưới để quan sát.`}</p>
                      </div>
                    )}
                  </div>

                  {/* BOTTOM FLOATING ACTION DOCK */}
                  <div style={{ position: 'absolute', bottom: '36px', left: '50%', transform: 'translateX(-50%)', display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 14px', borderRadius: '999px', backgroundColor: 'rgba(15, 23, 42, 0.88)', border: '1px solid rgba(255,255,255,0.18)', backdropFilter: 'blur(12px)', flexWrap: 'wrap', justifyContent: 'center', maxWidth: '94%', zIndex: 10 }}>
                    <button type="button" onClick={handleResetAlkali} title="Làm lại" style={{ width: '32px', height: '32px', borderRadius: '50%', border: '1px solid rgba(255,255,255,0.2)', backgroundColor: 'transparent', color: '#ffffff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <RotateCcw size={14} />
                    </button>
                    <button type="button" onClick={() => handleDropMetal()} style={{ padding: '7px 16px', borderRadius: '999px', border: 'none', background: 'linear-gradient(135deg, #4f46e5, #6366f1)', color: '#ffffff', fontWeight: '800', fontSize: '12.5px', cursor: 'pointer' }}>
                      Thả {selectedMetal.symbol}
                    </button>
                    <button type="button" onClick={() => setAlkaliBurnerOn(b => !b)} style={{ padding: '7px 12px', borderRadius: '999px', border: '1px solid rgba(255,255,255,0.2)', backgroundColor: alkaliBurnerOn ? '#ea580c' : 'rgba(255,255,255,0.08)', color: '#ffffff', fontWeight: '700', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Flame size={14} /> Đèn đốt
                    </button>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', fontSize: '11px', fontWeight: '700' }}>
                      <span>Cường độ {burnerIntensity}%</span>
                      <input type="range" min="10" max="100" value={burnerIntensity} onChange={e => setBurnerIntensity(Number(e.target.value))} style={{ width: '75px', accentColor: '#38bdf8' }} />
                    </div>
                    <button type="button" onClick={handleToggleFlameTest} style={{ padding: '7px 12px', borderRadius: '999px', border: '1px solid rgba(255,255,255,0.2)', backgroundColor: flameTestOn ? '#7c3aed' : 'rgba(255,255,255,0.08)', color: '#ffffff', fontWeight: '700', fontSize: '12px', cursor: 'pointer' }}>
                      🔥 Thử màu ngọn lửa
                    </button>
                    <button type="button" onClick={handleRecordAlkali} style={{ padding: '7px 12px', borderRadius: '999px', border: 'none', backgroundColor: '#16a34a', color: '#ffffff', fontWeight: '800', fontSize: '12px', cursor: 'pointer' }}>
                      💾 Ghi số liệu
                    </button>
                  </div>
                </div>
              )}

              {/* ==================== LAB 1: TITRATION ==================== */}
              {labMode === 'titration' && (
                <div style={chemGlassCard}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '18px', alignItems: 'start' }}>
                    {/* INTERACTIVE BURETTE & FLASK (3D WebGL OR 2D SVG) */}
                    <div style={{ backgroundColor: 'rgba(2, 6, 23, 0.55)', borderRadius: '14px', padding: '14px', border: '1px solid rgba(148,163,184,0.2)', textAlign: 'center' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                        <span style={{ fontSize: '12.5px', fontWeight: '800', color: '#38bdf8' }}>BURET: {titrant} {titrantConc}M</span>
                        <div style={{ padding: '4px 12px', borderRadius: '8px', backgroundColor: '#020617', color: '#38bdf8', fontFamily: 'monospace', fontSize: '15px', fontWeight: '900', border: '1px solid rgba(56,189,248,0.35)' }}>
                          pH = {currentPH.toFixed(2)}
                        </div>
                      </div>

                      {viewDimension === '3d' ? (
                        <Chemistry3DScene
                          mode="titration"
                          height={isPresenting ? '64vh' : '480px'}
                          titrationState={{
                            addedVol,
                            isDripping: isAutoDripping || isSwirling,
                            indicatorBg: indicatorStyle.bg,
                            currentPH
                          }}
                        />
                      ) : (
                        <svg viewBox="0 0 260 310" style={{ width: '100%', maxWidth: '270px', height: 'auto', margin: '0 auto', display: 'block' }}>
                          {/* Stand */}
                          <rect x="35" y="285" width="190" height="10" rx="4" fill="#334155" />
                          <rect x="52" y="18" width="8" height="270" rx="3" fill="#475569" />
                          <rect x="56" y="48" width="66" height="6" rx="2" fill="#64748b" />
                          <rect x="56" y="130" width="66" height="6" rx="2" fill="#64748b" />

                          {/* Burette Tube */}
                          <rect x="122" y="14" width="16" height="145" rx="3" fill="#ffffff" stroke="#0f172a" strokeWidth="2" />
                          {/* Burette Liquid Level */}
                          <rect
                            x="124"
                            y={20 + (addedVol / 50) * 130}
                            width="12"
                            height={Math.max(4, 137 - (addedVol / 50) * 130)}
                            fill="rgba(56, 189, 248, 0.45)"
                          />
                          {/* Graduation Marks */}
                          {[0, 10, 20, 30, 40, 50].map((v, i) => (
                            <g key={v}>
                              <line x1="122" y1={22 + i * 25} x2="129" y2={22 + i * 25} stroke="#334155" strokeWidth="1" />
                              <text x="142" y={25 + i * 25} fontSize="8" fill="#475569" fontWeight="bold">{v}</text>
                            </g>
                          ))}
                          {/* Stopcock Valve */}
                          <rect x="126" y="159" width="8" height="16" fill="#e2e8f0" stroke="#0f172a" strokeWidth="1.5" />
                          <rect x="114" y="164" width="32" height="6" rx="2" fill={isAutoDripping ? '#16a34a' : '#be123c'} />
                          <polygon points="127,175 133,175 131,188 129,188" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1" />

                          {/* Falling Drop Animation */}
                          {(isAutoDripping || isSwirling) && (
                            <circle cx="130" cy="198" r="3.5" fill="#0284c7">
                              <animate attributeName="cy" values="190;238" dur="0.45s" repeatCount="indefinite" />
                            </circle>
                          )}

                          {/* Erlenmeyer Flask */}
                          <g transform={isSwirling ? 'rotate(4 130 250)' : ''}>
                            <path
                              d="M116 205 L144 205 L144 225 L178 275 Q182 284 172 284 L88 284 Q78 284 82 275 L116 225 Z"
                              fill="#ffffff"
                              stroke="#0f172a"
                              strokeWidth="2.5"
                            />
                            {/* Solution Inside Flask */}
                            <path
                              d="M102 246 L158 246 L176 274 Q179 282 170 282 L90 282 Q81 282 84 274 Z"
                              fill={indicatorStyle.bg}
                            />
                          </g>

                          {/* Digital pH Probe */}
                          <line x1="196" y1="190" x2="145" y2="262" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
                          <rect x="184" y="166" width="56" height="28" rx="5" fill="#0f172a" />
                          <text x="212" y="184" textAnchor="middle" fill="#38bdf8" fontSize="11" fontWeight="bold" fontFamily="monospace">
                            {currentPH.toFixed(2)}
                          </text>
                        </svg>
                      )}

                      <div style={{ marginTop: '8px', display: 'flex', justifyContent: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '12px', fontWeight: '800', color: indicatorStyle.text, backgroundColor: '#ffffff', padding: '4px 10px', borderRadius: '999px', border: '1px solid #cbd5e1' }}>
                          Màu chỉ thị: {indicatorStyle.label}
                        </span>
                        <span style={{ fontSize: '12px', fontWeight: '800', color: '#0f172a', backgroundColor: '#e2e8f0', padding: '4px 10px', borderRadius: '999px' }}>
                          Đã nhỏ: {addedVol.toFixed(2)} mL
                        </span>
                      </div>
                    </div>

                    {/* CONTROLS & CURVE */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        <div>
                          <label style={labelStyle}>Dung dịch cần chuẩn độ (Bình)</label>
                          <select value={analyte} onChange={e => { setAnalyte(e.target.value); handleResetTitration(); }} style={inputStyle}>
                            <option value="HCl">HCl (Axit mạnh)</option>
                            <option value="CH3COOH">CH₃COOH (Axit yếu)</option>
                            <option value="NaOH">NaOH (Bazơ mạnh)</option>
                          </select>
                        </div>
                        <div>
                          <label style={labelStyle}>Chất chuẩn trên Buret</label>
                          <select value={titrant} onChange={e => { setTitrant(e.target.value); handleResetTitration(); }} style={inputStyle}>
                            <option value="NaOH">NaOH (Bazơ mạnh)</option>
                            <option value="KOH">KOH (Bazơ mạnh)</option>
                            <option value="HCl">HCl (Axit mạnh)</option>
                          </select>
                        </div>
                        <div>
                          <label style={labelStyle}>Nồng độ bình ({analyteConc}M)</label>
                          <input type="number" step="0.05" min="0.05" max="0.5" value={analyteConc} onChange={e => { setAnalyteConc(Number(e.target.value)); handleResetTitration(); }} style={inputStyle} />
                        </div>
                        <div>
                          <label style={labelStyle}>Chất chỉ thị màu</label>
                          <select value={indicator} onChange={e => setIndicator(e.target.value)} style={inputStyle}>
                            <option value="phenolphthalein">Phenolphtalein (pH ≥ 8.2)</option>
                            <option value="litmus">Quỳ tím</option>
                            <option value="methyl_orange">Metyl da cam (3.1–4.4)</option>
                          </select>
                        </div>
                      </div>

                      {/* DRIP BUTTONS */}
                      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                        <button type="button" onClick={() => handleAddDrop(0.05)} style={actionBtn('#0284c7')}>+1 giọt (0.05 mL)</button>
                        <button type="button" onClick={() => handleAddDrop(0.5)} style={actionBtn('#0369a1')}>+0.5 mL</button>
                        <button type="button" onClick={() => handleAddDrop(2)} style={actionBtn('#1e40af')}>+2.0 mL</button>
                        <button type="button" onClick={() => setIsAutoDripping(p => !p)} style={actionBtn(isAutoDripping ? '#dc2626' : '#16a34a')}>
                          {isAutoDripping ? <><Pause size={14} /> Khóa van</> : <><Play size={14} /> Mở van nhỏ giọt</>}
                        </button>
                        <button type="button" onClick={handleRecordTitrationPoint} style={actionBtn('#7c3aed')}>
                          <Save size={14} /> Ghi điểm đo
                        </button>
                        <button type="button" onClick={handleResetTitration} style={actionBtn('#475569')}>
                          <RotateCcw size={14} /> Làm lại
                        </button>
                      </div>

                      {/* REALTIME pH TITRATION CURVE */}
                      <div style={{ backgroundColor: '#f8fafc', borderRadius: '12px', padding: '12px', border: '1px solid #e2e8f0' }}>
                        <div style={{ fontSize: '12.5px', fontWeight: '800', color: '#0f172a', marginBottom: '6px' }}>
                          📈 Đường cong chuẩn độ pH theo Thể tích {titrant} (0 → 50 mL)
                        </div>
                        <svg viewBox="0 0 300 165" style={{ width: '100%', height: 'auto' }}>
                          {/* Grid */}
                          <line x1="32" y1="20" x2="32" y2="145" stroke="#334155" strokeWidth="1.5" />
                          <line x1="32" y1="145" x2="285" y2="145" stroke="#334155" strokeWidth="1.5" />
                          <line x1="32" y1="82.5" x2="285" y2="82.5" stroke="#cbd5e1" strokeDasharray="3,3" />
                          <text x="10" y="24" fontSize="8" fill="#475569">14</text>
                          <text x="14" y="85" fontSize="8" fill="#475569">7</text>
                          <text x="14" y="147" fontSize="8" fill="#475569">0</text>
                          <text x="150" y="160" textAnchor="middle" fontSize="8" fill="#475569">Thể tích dung dịch chuẩn (mL)</text>

                          {/* Curve */}
                          <polyline fill="none" stroke="#0284c7" strokeWidth="2.5" points={titrationCurvePoints} />
                          {/* Recorded Points */}
                          {measuredPoints.filter(p => p.type === 'titration').map((pt, i) => (
                            <circle key={i} cx={32 + (pt.volume / 50) * 248} cy={145 - (pt.pH / 14) * 125} r="3.5" fill="#7c3aed" stroke="#ffffff" strokeWidth="1" />
                          ))}
                          {/* Current Position */}
                          <circle cx={currentDotX} cy={currentDotY} r="5" fill="#be123c" stroke="#ffffff" strokeWidth="1.5" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ==================== LAB 2: CHEMICAL REACTIONS ==================== */}
              {labMode === 'reaction' && (
                <div style={chemGlassCard}>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '18px', alignItems: 'start' }}>
                    {/* TEST TUBE SIMULATION (3D WebGL OR 2D SVG) */}
                    <div style={{ backgroundColor: 'rgba(2, 6, 23, 0.55)', borderRadius: '14px', padding: '14px', border: '1px solid rgba(148,163,184,0.2)', textAlign: 'center' }}>
                      <div style={{ fontSize: '13px', fontWeight: '800', color: '#fb7185', marginBottom: '8px' }}>
                        ỐNG NGHIỆM THÍ NGHIỆM: {chemA} + {chemB}
                      </div>
                      {viewDimension === '3d' ? (
                        <Chemistry3DScene
                          mode="reaction"
                          height={isPresenting ? '64vh' : '480px'}
                          reactionState={{
                            mixed: reactionMixed,
                            isHeated,
                            liquidColor: reactionResult?.liquidColor,
                            precipitateColor: reactionResult?.precipitateColor,
                            gas: reactionResult?.gas
                          }}
                        />
                      ) : (
                        <svg viewBox="0 0 220 260" style={{ width: '100%', maxWidth: '220px', height: 'auto', margin: '0 auto', display: 'block' }}>
                          {/* Clamp & Stand */}
                          <rect x="30" y="238" width="160" height="8" rx="3" fill="#334155" />
                          <rect x="44" y="20" width="7" height="220" rx="2" fill="#475569" />
                          <rect x="48" y="65" width="44" height="6" fill="#64748b" />

                          {/* Test Tube */}
                          <path
                            d="M90 35 L90 165 A20 20 0 0 0 130 165 L130 35"
                            fill="#ffffff"
                            stroke="#0f172a"
                            strokeWidth="2.5"
                          />
                          <ellipse cx="110" cy="35" rx="21" ry="5" fill="#f1f5f9" stroke="#0f172a" strokeWidth="2" />

                          {/* Liquid */}
                          <path
                            d="M92 105 L92 164 A18 18 0 0 0 128 164 L128 105 Z"
                            fill={reactionMixed && reactionResult ? reactionResult.liquidColor : 'rgba(224, 242, 254, 0.4)'}
                          />

                          {/* Precipitate */}
                          {reactionMixed && reactionResult?.precipitateColor && (
                            <path
                              d="M94 163 A17 17 0 0 0 126 163 Z"
                              fill={reactionResult.precipitateColor}
                              stroke="#94a3b8"
                              strokeWidth="0.8"
                            />
                          )}

                          {/* Gas Bubbles */}
                          {reactionMixed && reactionResult?.gas && (
                            <g fill="#ffffff" stroke="#0284c7" strokeWidth="1">
                              <circle cx="103" cy="150" r="3"><animate attributeName="cy" values="160;105" dur="1.1s" repeatCount="indefinite" /></circle>
                              <circle cx="114" cy="140" r="4"><animate attributeName="cy" values="162;102" dur="0.9s" repeatCount="indefinite" /></circle>
                              <circle cx="109" cy="125" r="2.5"><animate attributeName="cy" values="155;105" dur="1.3s" repeatCount="indefinite" /></circle>
                            </g>
                          )}

                          {/* Alcohol Burner Heat */}
                          {isHeated && (
                            <g>
                              <path d="M110 190 Q120 205 110 218 Q100 205 110 190 Z" fill="#f97316">
                                <animate attributeName="opacity" values="0.8;1;0.8" dur="0.4s" repeatCount="indefinite" />
                              </path>
                              <rect x="94" y="218" width="32" height="20" rx="4" fill="#cbd5e1" stroke="#334155" strokeWidth="1.5" />
                            </g>
                          )}
                        </svg>
                      )}

                      <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '10px', flexWrap: 'wrap' }}>
                        <button type="button" onClick={handleMixChemicals} style={actionBtn('#be123c')}>
                          <FlaskConical size={14} /> Trộn hóa chất
                        </button>
                        <button type="button" onClick={() => setIsHeated(h => !h)} style={actionBtn(isHeated ? '#ea580c' : '#64748b')}>
                          <Flame size={14} /> {isHeated ? 'Tắt đèn cồn' : 'Đun nhẹ'}
                        </button>
                        {reactionMixed && (
                          <button type="button" onClick={handleRecordReaction} style={actionBtn('#7c3aed')}>
                            <Save size={14} /> Ghi hiện tượng
                          </button>
                        )}
                      </div>
                    </div>

                    {/* CHEMICAL CABINET & PHENOMENON */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      {/* 1-CLICK CLASSIC THPT EXPERIMENTS */}
                      <div style={{ backgroundColor: 'rgba(2, 6, 23, 0.55)', padding: '10px 12px', borderRadius: '12px', border: '1px solid rgba(148,163,184,0.2)' }}>
                        <div style={{ fontSize: '11.5px', fontWeight: '800', color: '#38bdf8', marginBottom: '7px' }}>
                          ⚡ Chọn nhanh Thí nghiệm Kinh điển THPT ({CHEMICAL_REAGENTS.length} hoạt chất):
                        </div>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          {CLASSIC_REACTIONS_PRESETS.map((pr) => (
                            <button
                              key={pr.label}
                              type="button"
                              onClick={() => {
                                playDropSound();
                                setChemA(pr.chemA);
                                setChemB(pr.chemB);
                                setIsHeated(Boolean(pr.heat));
                                setReactionMixed(true);
                                const res = simulateChemicalReaction(pr.chemA, pr.chemB, Boolean(pr.heat));
                                if (res.gas) setTimeout(() => playFizzSound(), 160);
                                recordInteraction('PRESET_REACTION', { label: pr.label, chemA: pr.chemA, chemB: pr.chemB });
                              }}
                              style={{
                                padding: '5px 10px',
                                borderRadius: '999px',
                                border: '1px solid rgba(56,189,248,0.32)',
                                backgroundColor: 'rgba(30,41,59,0.75)',
                                color: '#e2e8f0',
                                fontSize: '11.5px',
                                fontWeight: '700',
                                cursor: 'pointer'
                              }}
                            >
                              {pr.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        <div>
                          <label style={labelStyle}>Hóa chất 1 (Trong ống)</label>
                          <select value={chemA} onChange={e => { setChemA(e.target.value); setReactionMixed(false); }} style={inputStyle}>
                            {CHEMICAL_REAGENTS.map(c => (
                              <option key={c.id} value={c.id}>{c.formula} — {c.name}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label style={labelStyle}>Hóa chất 2 (Nhỏ thêm vào)</label>
                          <select value={chemB} onChange={e => { setChemB(e.target.value); setReactionMixed(false); }} style={inputStyle}>
                            {CHEMICAL_REAGENTS.map(c => (
                              <option key={c.id} value={c.id}>{c.formula} — {c.name}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {reactionMixed && reactionResult ? (
                        <div style={{ padding: '14px', borderRadius: '12px', backgroundColor: reactionResult.reacted ? '#f0fdf4' : '#f8fafc', border: reactionResult.reacted ? '1.5px solid #86efac' : '1px solid #cbd5e1' }}>
                          <div style={{ fontSize: '14px', fontWeight: '900', color: reactionResult.reacted ? '#166534' : '#475569', marginBottom: '6px' }}>
                            {reactionResult.equation}
                          </div>
                          {reactionResult.ionicEquation && (
                            <div style={{ fontSize: '12.5px', fontWeight: '700', color: '#0369a1', marginBottom: '6px' }}>
                              PT ion rút gọn: {reactionResult.ionicEquation}
                            </div>
                          )}
                          <div style={{ fontSize: '13px', color: '#0f172a', marginBottom: '4px' }}>
                            <strong>Hiện tượng:</strong> {reactionResult.phenomenon}
                          </div>
                          {reactionResult.explanation && (
                            <div style={{ fontSize: '12.5px', color: '#475569' }}>
                              <strong>Giải thích:</strong> {reactionResult.explanation}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div style={{ padding: '16px', borderRadius: '12px', backgroundColor: '#f8fafc', border: '1px dashed #cbd5e1', fontSize: '13px', color: '#475569' }}>
                          Chọn 2 hóa chất (ví dụ: <b>CuSO₄ + NaOH</b>, <b>BaCl₂ + H₂SO₄</b>, <b>Fe + CuSO₄</b>, <b>CaCO₃ + HCl</b>) rồi bấm <b>Trộn hóa chất</b> để quan sát hiện tượng thực tế.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* ==================== LAB 3: PERIODIC TABLE & BOHR ==================== */}
              {labMode === 'periodic' && (
                <div style={chemGlassCard}>
                  <div className="cbq-periodic-grid" style={{ display: 'grid', gridTemplateColumns: 'minmax(320px, 1fr) minmax(380px, 1.35fr)', gap: '18px', alignItems: 'start' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      <div style={{ fontSize: '14px', fontWeight: '900', color: '#c084fc', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span>⚛️ Bảng Tuần Hoàn (27 nguyên tố trọng tâm THPT)</span>
                        <span style={{ fontSize: '11.5px', color: '#94a3b8', fontWeight: '600' }}>Click để chiếu mô hình Bohr 3D</span>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(62px, 1fr))', gap: '7px' }}>
                        {PERIODIC_ELEMENTS.map(el => {
                          const active = selectedElement.z === el.z;
                          return (
                            <button
                              key={el.z}
                              type="button"
                              onClick={() => { playClickSound(); handleSelectElement(el); }}
                              style={{
                                padding: '8px 4px',
                                borderRadius: '10px',
                                border: active ? '2px solid #ffffff' : `1px solid ${el.color}66`,
                                backgroundColor: active ? el.color : 'rgba(15, 23, 42, 0.85)',
                                color: '#ffffff',
                                cursor: 'pointer',
                                textAlign: 'center',
                                boxShadow: active ? `0 0 16px ${el.color}88` : 'none',
                                transition: 'transform 0.12s'
                              }}
                            >
                              <div style={{ fontSize: '10px', fontWeight: '700', opacity: 0.85 }}>{el.z}</div>
                              <div style={{ fontSize: '16px', fontWeight: '900' }}>{el.symbol}</div>
                            </button>
                          );
                        })}
                      </div>

                      {/* ELEMENT PROPERTIES SUMMARY RIGHT BELOW GRID (NO DEAD WHITESPACE) */}
                      <div style={{ fontSize: '13px', backgroundColor: 'rgba(2, 6, 23, 0.65)', padding: '14px 16px', borderRadius: '12px', border: '1px solid rgba(56, 189, 248, 0.25)', lineHeight: '1.7', color: '#e2e8f0' }}>
                        <div style={{ fontSize: '16px', fontWeight: '900', color: '#38bdf8', marginBottom: '6px' }}>
                          {selectedElement.name} ({selectedElement.symbol}) — Z = {selectedElement.z}
                        </div>
                        <div><strong style={{ color: '#94a3b8' }}>Cấu hình electron:</strong> <span style={{ fontFamily: 'monospace', color: '#f8fafc' }}>{selectedElement.config}</span></div>
                        <div><strong style={{ color: '#94a3b8' }}>Phân lớp vỏ:</strong> {selectedElement.shells.join(' / ')} ({selectedElement.shells[selectedElement.shells.length - 1]}e lớp ngoài cùng)</div>
                        <div><strong style={{ color: '#94a3b8' }}>Nhóm:</strong> {selectedElement.group} • <strong style={{ color: '#94a3b8' }}>Nguyên tử khối:</strong> {selectedElement.mass}</div>
                        <div><strong style={{ color: '#94a3b8' }}>Độ âm điện:</strong> {selectedElement.en} • <strong style={{ color: '#94a3b8' }}>Số oxi hóa:</strong> {selectedElement.ox}</div>
                      </div>
                    </div>

                    {/* BOHR ATOM MODEL (3D WebGL OR 2D SVG) */}
                    <div style={{ backgroundColor: '#020617', borderRadius: '14px', padding: '14px', color: '#ffffff', textAlign: 'center', border: '1px solid rgba(148,163,184,0.22)' }}>
                      <div style={{ fontSize: '16px', fontWeight: '900', color: '#38bdf8', marginBottom: '8px' }}>
                        Mô hình nguyên tử Bohr 3D — {selectedElement.name} ({selectedElement.symbol})
                      </div>
                      {viewDimension === '3d' ? (
                        <Chemistry3DScene
                          mode="periodic"
                          height={isPresenting ? '66vh' : '500px'}
                          periodicState={{
                            shells: selectedElement.shells,
                            color: selectedElement.color,
                            z: selectedElement.z
                          }}
                        />
                      ) : (
                        <svg viewBox="0 0 220 220" style={{ width: '100%', maxWidth: '240px', height: 'auto', margin: '8px auto', display: 'block' }}>
                          <circle cx="110" cy="110" r="14" fill="#ef4444" />
                          <text x="110" y="114" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="bold">+{selectedElement.z}</text>
                          {selectedElement.shells.map((eCount, sIdx) => {
                            const radius = 30 + sIdx * 20;
                            return (
                              <g key={sIdx}>
                                <circle cx="110" cy="110" r={radius} fill="none" stroke="rgba(148, 163, 184, 0.45)" strokeWidth="1.2" strokeDasharray="3,2" />
                                {Array.from({ length: eCount }).map((_, eIdx) => {
                                  const angle = (2 * Math.PI * eIdx) / eCount;
                                  const cx = 110 + radius * Math.cos(angle);
                                  const cy = 110 + radius * Math.sin(angle);
                                  return <circle key={eIdx} cx={cx} cy={cy} r="3.5" fill="#38bdf8" />;
                                })}
                              </g>
                            );
                          })}
                        </svg>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* ==================== LAB 5: 3D MOLECULE BUILDER / VIEWER ==================== */}
              {labMode === 'molecule' && (
                <div style={chemGlassCard}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '10px' }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '900', color: '#2dd4bf' }}>
                        Mô Hình Phân Tử 3D (Ball & Stick) — {MOLECULES_3D[selectedMoleculeKey]?.name}
                      </h3>
                      <div style={{ fontSize: '12.5px', color: '#94a3b8' }}>
                        Hình học không gian: <b style={{ color: '#f8fafc' }}>{MOLECULES_3D[selectedMoleculeKey]?.geometry}</b>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {Object.keys(MOLECULES_3D).map(mk => (
                        <button
                          key={mk}
                          type="button"
                          onClick={() => { playClickSound(); setSelectedMoleculeKey(mk); recordInteraction('VIEW_MOLECULE', { molecule: mk }); }}
                          style={chemTabBtn(selectedMoleculeKey === mk, '#0f766e')}
                        >
                          {mk}
                        </button>
                      ))}
                    </div>
                  </div>
                  <Chemistry3DScene
                    mode="molecule"
                    height={isPresenting ? '68vh' : '500px'}
                    moleculeState={MOLECULES_3D[selectedMoleculeKey]}
                  />
                </div>
              )}

              {/* ==================== DATA TABLE & STUDENT SUBMISSION ==================== */}
              {isPresenting && !showSubmitInPresent ? (
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <button
                    type="button"
                    onClick={() => setShowSubmitInPresent(true)}
                    style={{
                      padding: '7px 16px',
                      borderRadius: '999px',
                      border: '1px solid rgba(148,163,184,0.25)',
                      backgroundColor: 'rgba(15,23,42,0.75)',
                      color: '#cbd5e1',
                      fontSize: '12px',
                      fontWeight: '700',
                      cursor: 'pointer'
                    }}
                  >
                    📝 Mở bảng số liệu & nộp kết quả ({measuredPoints.length} mẫu đo)
                  </button>
                </div>
              ) : (
              <div style={chemGlassCard}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <h3 style={{ margin: 0, fontSize: '15.5px', fontWeight: '800', color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Sparkles size={18} color="#a78bfa" /> Bảng Số Liệu Thí Nghiệm & Nộp Kết Quả Lên Database
                  </h3>
                  {isPresenting && (
                    <button type="button" onClick={() => setShowSubmitInPresent(false)} style={{ padding: '4px 10px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.25)', backgroundColor: 'transparent', color: '#94a3b8', fontSize: '12px', cursor: 'pointer' }}>
                      Thu gọn
                    </button>
                  )}
                </div>

                {/* MEASURED POINTS */}
                {measuredPoints.length > 0 ? (
                  <div style={{ overflowX: 'auto', marginBottom: '14px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                      <thead>
                        <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0', textAlign: 'left' }}>
                          <th style={{ padding: '8px' }}>Lần đo</th>
                          <th style={{ padding: '8px' }}>Nội dung ghi nhận</th>
                          <th style={{ padding: '8px', textAlign: 'right' }}>Xóa</th>
                        </tr>
                      </thead>
                      <tbody>
                        {measuredPoints.map((pt, i) => (
                          <tr key={pt.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '8px', fontWeight: 'bold' }}>#{i + 1}</td>
                            <td style={{ padding: '8px' }}>
                              {pt.type === 'titration'
                                ? `V(${titrant}) = ${pt.volume} mL → pH = ${pt.pH} (${pt.colorLabel})`
                                : `${pt.pair}: ${pt.equation} — ${pt.phenomenon}`}
                            </td>
                            <td style={{ padding: '8px', textAlign: 'right' }}>
                              <button type="button" onClick={() => setMeasuredPoints(prev => prev.filter(x => x.id !== pt.id))} style={{ border: 'none', background: 'transparent', color: '#ef4444', cursor: 'pointer' }}>
                                <Trash2 size={14} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div style={{ padding: '10px 12px', borderRadius: '8px', backgroundColor: '#f8fafc', border: '1px dashed #cbd5e1', fontSize: '12.5px', color: '#64748b', marginBottom: '14px' }}>
                    Chưa có số liệu nào được ghi. Học sinh bấm <b>Ghi điểm đo</b> hoặc <b>Ghi hiện tượng</b> khi làm thí nghiệm để lưu vào bảng này.
                  </div>
                )}

                {/* QUIZ QUESTIONS FROM LESSON */}
                {Array.isArray(currentLesson?.quiz_questions) && currentLesson.quiz_questions.length > 0 && (
                  <div style={{ marginBottom: '16px', padding: '12px 14px', borderRadius: '10px', backgroundColor: '#faf5ff', border: '1px solid #e9d5ff' }}>
                    <div style={{ fontSize: '13.5px', fontWeight: '800', color: '#6b21a8', marginBottom: '8px' }}>
                      📝 Câu hỏi củng cố sau thí nghiệm:
                    </div>
                    {currentLesson.quiz_questions.map((q, qIdx) => (
                      <div key={q.id} style={{ marginBottom: '10px' }}>
                        <div style={{ fontSize: '13px', fontWeight: '700', color: '#1e293b', marginBottom: '4px' }}>
                          Câu {qIdx + 1}: {q.question}
                        </div>
                        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                          {(q.options || []).map((opt, optIdx) => (
                            <label key={optIdx} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '12.5px', cursor: 'pointer', backgroundColor: '#ffffff', padding: '4px 10px', borderRadius: '6px', border: quizAnswers[q.id] === optIdx ? '1.5px solid #7c3aed' : '1px solid #cbd5e1' }}>
                              <input
                                type="radio"
                                name={`quiz_${q.id}`}
                                checked={quizAnswers[q.id] === optIdx}
                                onChange={() => setQuizAnswers(prev => ({ ...prev, [q.id]: optIdx }))}
                              />
                              {opt}
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* SUBMISSION FORM */}
                <form onSubmit={handleSubmitExperiment} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
                  <div>
                    <label style={labelStyle}>Họ và tên học sinh (*)</label>
                    <input value={studentName} onChange={e => setStudentName(e.target.value)} placeholder="VD: Nguyễn Văn An" style={inputStyle} required />
                  </div>
                  <div>
                    <label style={labelStyle}>Lớp (*)</label>
                    <input value={studentClass} onChange={e => setStudentClass(e.target.value)} placeholder="VD: 11A01" style={inputStyle} required />
                  </div>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={labelStyle}>Kết luận / Phương trình hóa học thu được</label>
                    <textarea value={studentConclusion} onChange={e => setStudentConclusion(e.target.value)} rows={2} placeholder="Nhập nhận xét hiện tượng, nồng độ xác định được hoặc phương trình ion rút gọn..." style={{ ...inputStyle, resize: 'vertical' }} />
                  </div>
                  <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end' }}>
                    <button type="submit" disabled={submittingExp} style={{ padding: '10px 22px', borderRadius: '10px', border: 'none', backgroundColor: '#16a34a', color: '#ffffff', fontWeight: '800', fontSize: '14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <CheckCircle2 size={18} /> {submittingExp ? 'Đang lưu...' : 'Nộp Kết Quả Thí Nghiệm Lên Database'}
                    </button>
                  </div>
                </form>
              </div>
              )}
            </div>
          </div>
        ) : (
          /* ==================== WORKSPACE 2: TEACHER RECORDS & INTERACTIONS ==================== */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* SUMMARY KPI CARDS */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '14px' }}>
              <div style={kpiCard('#0284c7')}>
                <div style={{ fontSize: '12px', fontWeight: '800', color: '#64748b' }}>BÀI HỌC TRONG DATABASE</div>
                <div style={{ fontSize: '28px', fontWeight: '900', color: '#0284c7', marginTop: '4px' }}>{lessons.length} bài</div>
              </div>
              <div style={kpiCard('#16a34a')}>
                <div style={{ fontSize: '12px', fontWeight: '800', color: '#64748b' }}>KẾT QUẢ THÍ NGHIỆM ĐÃ NỘP</div>
                <div style={{ fontSize: '28px', fontWeight: '900', color: '#16a34a', marginTop: '4px' }}>{experiments.length} bài</div>
              </div>
              <div style={kpiCard('#7c3aed')}>
                <div style={{ fontSize: '12px', fontWeight: '800', color: '#64748b' }}>LƯỢT TƯƠNG TÁC HỌC SINH</div>
                <div style={{ fontSize: '28px', fontWeight: '900', color: '#7c3aed', marginTop: '4px' }}>{interactions.length}+ lượt</div>
              </div>
            </div>

            {/* SUBMITTED EXPERIMENTS TABLE */}
            <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '20px', boxShadow: '0 4px 16px rgba(15,23,42,0.06)', border: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '10px' }}>
                <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '800', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Award size={19} color="#f59e0b" /> Kết Quả Thí Nghiệm Học Sinh Đã Nộp ({filteredExperiments.length})
                </h3>
                <select value={recordClassFilter} onChange={e => setRecordClassFilter(e.target.value)} style={{ ...inputStyle, width: 'auto' }}>
                  <option value="ALL">Tất cả các lớp</option>
                  {uniqueRecordClasses.map(c => (
                    <option key={c} value={c}>Lớp {c}</option>
                  ))}
                </select>
              </div>

              {filteredExperiments.length === 0 ? (
                <p style={{ color: '#64748b', fontSize: '13.5px' }}>Chưa có bài nộp kết quả thí nghiệm nào.</p>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0', textAlign: 'left' }}>
                        <th style={{ padding: '10px' }}>Học sinh</th>
                        <th style={{ padding: '10px' }}>Lớp</th>
                        <th style={{ padding: '10px' }}>Bài thực hành</th>
                        <th style={{ padding: '10px' }}>Số liệu / Điểm TN</th>
                        <th style={{ padding: '10px' }}>Điểm GV</th>
                        <th style={{ padding: '10px' }}>Thời gian</th>
                        <th style={{ padding: '10px', textAlign: 'right' }}>Chấm bài</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredExperiments.map(exp => (
                        <tr key={exp.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                          <td style={{ padding: '10px', fontWeight: 'bold' }}>{exp.student_name}</td>
                          <td style={{ padding: '10px', fontWeight: 'bold', color: '#be123c' }}>{exp.student_class}</td>
                          <td style={{ padding: '10px' }}>{exp.lesson_title}</td>
                          <td style={{ padding: '10px' }}>
                            <span>{(exp.measured_data || []).length} mẫu đo</span>
                            {exp.quiz_score !== null && exp.quiz_score !== undefined && (
                              <span style={{ marginLeft: '6px', padding: '2px 6px', borderRadius: '6px', backgroundColor: '#e0f2fe', color: '#0369a1', fontWeight: 'bold', fontSize: '11.5px' }}>
                                Quiz: {exp.quiz_score}/10
                              </span>
                            )}
                          </td>
                          <td style={{ padding: '10px', fontWeight: 'bold', color: '#16a34a' }}>
                            {exp.teacher_score !== null && exp.teacher_score !== undefined ? `${exp.teacher_score}/10` : 'Chưa chấm'}
                          </td>
                          <td style={{ padding: '10px', color: '#64748b', fontSize: '12px' }}>
                            {exp.created_at ? new Date(exp.created_at).toLocaleString('vi-VN') : '-'}
                          </td>
                          <td style={{ padding: '10px', textAlign: 'right' }}>
                            <button
                              type="button"
                              onClick={() => {
                                setGradingExp(exp);
                                setGradeScore(exp.teacher_score ?? '');
                                setGradeComment(exp.teacher_comment || '');
                              }}
                              style={{ padding: '5px 10px', borderRadius: '6px', border: '1px solid #0284c7', backgroundColor: '#e0f2fe', color: '#0369a1', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                            >
                              <Eye size={13} /> Xem & Chấm
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* RECENT STUDENT INTERACTIONS */}
            <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '20px', boxShadow: '0 4px 16px rgba(15,23,42,0.06)', border: '1px solid #e2e8f0' }}>
              <h3 style={{ margin: '0 0 12px 0', fontSize: '15.5px', fontWeight: '800', color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Activity size={18} color="#7c3aed" /> Nhật Ký Tương Tác Thí Nghiệm Gần Nhất
              </h3>
              <div style={{ maxHeight: '260px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {interactions.slice(0, 40).map((it, i) => (
                  <div key={it.id || i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', borderRadius: '8px', backgroundColor: '#f8fafc', fontSize: '12.5px', gap: '10px' }}>
                    <div>
                      <strong style={{ color: '#0369a1' }}>{it.student_name || 'Học sinh'}</strong>
                      {it.student_class ? ` (${it.student_class})` : ''} —{' '}
                      <span style={{ fontWeight: 'bold', color: '#7c3aed' }}>{it.action_type}</span>:{' '}
                      <span style={{ color: '#475569' }}>{JSON.stringify(it.action_detail || {})}</span>
                    </div>
                    <span style={{ fontSize: '11px', color: '#94a3b8', whiteSpace: 'nowrap' }}>
                      {it.created_at ? new Date(it.created_at).toLocaleString('vi-VN') : ''}
                    </span>
                  </div>
                ))}
                {interactions.length === 0 && <p style={{ fontSize: '13px', color: '#64748b' }}>Chưa ghi nhận tương tác nào.</p>}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* MODAL: CREATE LESSON */}
      {showLessonModal && (
        <div style={modalOverlay}>
          <div style={modalBox}>
            <h3 style={{ marginTop: 0, color: '#0f172a' }}>➕ Tạo Bài Học Thí Nghiệm Hóa Học Mới</h3>
            <form onSubmit={handleCreateLesson} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div>
                <label style={labelStyle}>Tên bài học (*)</label>
                <input value={newLesson.title} onChange={e => setNewLesson({ ...newLesson, title: e.target.value })} placeholder="VD: Bài 5: Nhận biết gốc Cl⁻ và SO₄²⁻" style={inputStyle} required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label style={labelStyle}>Khối lớp</label>
                  <select value={newLesson.grade_level} onChange={e => setNewLesson({ ...newLesson, grade_level: e.target.value })} style={inputStyle}>
                    <option value="Lớp 10">Lớp 10</option>
                    <option value="Lớp 11">Lớp 11</option>
                    <option value="Lớp 12">Lớp 12</option>
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Loại mô phỏng</label>
                  <select value={newLesson.experiment_type} onChange={e => setNewLesson({ ...newLesson, experiment_type: e.target.value })} style={inputStyle}>
                    <option value="titration">Chuẩn độ Axit – Bazơ</option>
                    <option value="reaction">Ống nghiệm Phản ứng</option>
                    <option value="periodic">Bảng tuần hoàn & Bohr</option>
                  </select>
                </div>
              </div>
              <div>
                <label style={labelStyle}>Mục tiêu bài học</label>
                <textarea value={newLesson.objective} onChange={e => setNewLesson({ ...newLesson, objective: e.target.value })} rows={2} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Tóm tắt lý thuyết</label>
                <textarea value={newLesson.theory_summary} onChange={e => setNewLesson({ ...newLesson, theory_summary: e.target.value })} rows={2} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Các bước thực hành (mỗi dòng 1 bước)</label>
                <textarea value={newLesson.stepsText} onChange={e => setNewLesson({ ...newLesson, stepsText: e.target.value })} rows={3} style={inputStyle} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '6px' }}>
                <button type="button" onClick={() => setShowLessonModal(false)} style={actionBtn('#64748b')}>Hủy</button>
                <button type="submit" style={actionBtn('#0284c7')}>Lưu bài học lên Database</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: GRADE EXPERIMENT */}
      {gradingExp && (
        <div style={modalOverlay}>
          <div style={modalBox}>
            <h3 style={{ marginTop: 0, color: '#0f172a' }}>📋 Chi Tiết & Chấm Điểm Thực Hành</h3>
            <div style={{ fontSize: '13px', lineHeight: '1.6', marginBottom: '12px', backgroundColor: '#f8fafc', padding: '10px 12px', borderRadius: '8px' }}>
              <div><strong>Học sinh:</strong> {gradingExp.student_name} — <strong>Lớp:</strong> {gradingExp.student_class}</div>
              <div><strong>Bài học:</strong> {gradingExp.lesson_title}</div>
              <div><strong>Kết luận của HS:</strong> {gradingExp.student_conclusion || '(Không có)'}</div>
              <div><strong>Số liệu đã ghi ({(gradingExp.measured_data || []).length} mẫu):</strong></div>
              <ul style={{ margin: '4px 0 0 0', paddingLeft: '18px', fontSize: '12px' }}>
                {(gradingExp.measured_data || []).map((m, idx) => (
                  <li key={idx}>{m.note || `${m.pair}: ${m.equation}`}</li>
                ))}
              </ul>
            </div>
            <form onSubmit={handleSaveGrade} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div>
                <label style={labelStyle}>Điểm thực hành của Giáo viên (0 – 10)</label>
                <input type="number" step="0.5" min="0" max="10" value={gradeScore} onChange={e => setGradeScore(e.target.value)} style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Nhận xét của Giáo viên</label>
                <textarea value={gradeComment} onChange={e => setGradeComment(e.target.value)} rows={2} placeholder="Nhận xét về thao tác, số liệu đo và kết luận..." style={inputStyle} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button type="button" onClick={() => setGradingExp(null)} style={actionBtn('#64748b')}>Đóng</button>
                <button type="submit" style={actionBtn('#16a34a')}>Lưu điểm lên Database</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const chemGlassCard = {
  backgroundColor: 'rgba(15, 23, 42, 0.78)',
  backdropFilter: 'blur(12px)',
  borderRadius: '16px',
  padding: '18px',
  border: '1px solid rgba(148, 163, 184, 0.18)',
  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)'
};
const chemTabBtn = (active, bg) => ({
  padding: '7px 13px',
  borderRadius: '999px',
  border: active ? '1px solid rgba(255,255,255,0.28)' : '1px solid rgba(148,163,184,0.22)',
  backgroundColor: active ? bg : 'rgba(30, 41, 59, 0.65)',
  color: active ? '#ffffff' : '#cbd5e1',
  fontWeight: '800',
  fontSize: '12.5px',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px'
});
const labelStyle = { display: 'block', fontSize: '12px', fontWeight: '700', color: '#cbd5e1', marginBottom: '4px' };
const inputStyle = { width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.28)', fontSize: '13px', boxSizing: 'border-box', backgroundColor: 'rgba(2, 6, 23, 0.72)', color: '#f8fafc' };
const actionBtn = (bg) => ({
  padding: '8px 12px',
  borderRadius: '8px',
  border: 'none',
  backgroundColor: bg,
  color: '#ffffff',
  fontWeight: '700',
  fontSize: '12.5px',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '5px'
});
const kpiCard = (accent) => ({
  backgroundColor: 'rgba(15, 23, 42, 0.8)',
  borderRadius: '14px',
  padding: '16px',
  border: '1px solid rgba(148,163,184,0.18)',
  borderLeft: `4px solid ${accent}`
});
const modalOverlay = {
  position: 'fixed', inset: 0, backgroundColor: 'rgba(2, 6, 23, 0.75)', backdropFilter: 'blur(4px)',
  display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '16px'
};
const modalBox = {
  width: '100%', maxWidth: '520px', backgroundColor: '#0f172a', color: '#f8fafc',
  border: '1px solid rgba(148,163,184,0.25)',
  borderRadius: '16px', padding: '20px', boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
  maxHeight: '90vh', overflowY: 'auto'
};
