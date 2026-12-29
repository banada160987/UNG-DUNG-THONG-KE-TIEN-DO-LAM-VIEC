import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Trash2,
  Award,
  Sparkles,
  Compass,
  ListChecks,
  Trophy,
  FileQuestion,
  BarChart3,
  Volume2,
  VolumeX,
  Check,
  XCircle,
  Maximize2,
  Minimize2,
  X
} from 'lucide-react';
import {
  fetchVlabExperiments,
  fetchVlabResults,
  submitVlabResult,
  gradeVlabResult
} from '../services/virtualLabService';
import { isLabSoundEnabled, setLabSoundEnabled, playClickSound, playSuccessSound } from '../utils/labSoundEffects';

const LabPresentationContext = createContext({ isPresenting: false });
export const useLabPresentation = () => useContext(LabPresentationContext);

const LEARNING_MODES = [
  { id: 'free', label: 'Free Exploration', vi: 'Khám phá', icon: Compass },
  { id: 'guided', label: 'Guided', vi: 'Hướng dẫn', icon: ListChecks },
  { id: 'challenge', label: 'Challenge', vi: 'Thử thách', icon: Trophy },
  { id: 'assessment', label: 'Assessment', vi: 'Đánh giá', icon: FileQuestion },
  { id: 'results', label: 'Results', vi: 'Kết quả', icon: BarChart3 }
];

export default function LabStudioShell({
  title,
  subtitle,
  accentColor = '#0284c7',
  subjectCodes = ['physics'],
  primarySubjectCode = 'physics',
  onSelectLesson,
  measuredPoints = [],
  onRemoveMeasuredPoint,
  buildParameters,
  learningMode: controlledMode,
  onLearningModeChange,
  guidedSteps = [],
  completedSteps = [],
  challengeConfig = null,
  assessmentQuestions = [],
  topicKey = 'default',
  topicTitle = '',
  children
}) {
  const [internalMode, setInternalMode] = useState('free');
  const activeMode = controlledMode || internalMode;
  const setActiveMode = (m) => {
    playClickSound();
    if (onLearningModeChange) onLearningModeChange(m);
    else setInternalMode(m);
  };

  const [drawerOpen, setDrawerOpen] = useState(() => (typeof window !== 'undefined' ? window.innerWidth >= 1200 : false));
  const [isPresenting, setIsPresenting] = useState(false);
  const [showSubmitInPresent, setShowSubmitInPresent] = useState(false);
  const [soundOn, setSoundOn] = useState(() => isLabSoundEnabled());
  const [lessons, setLessons] = useState([]);
  const [selectedLessonId, setSelectedLessonId] = useState('');
  const [results, setResults] = useState([]);
  const [studentName, setStudentName] = useState(() => localStorage.getItem('cbq_chem_student_name') || '');
  const [studentClass, setStudentClass] = useState(() => localStorage.getItem('cbq_chem_student_class') || '');
  const [conclusion, setConclusion] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [gradingRow, setGradingRow] = useState(null);
  const [gradeScore, setGradeScore] = useState('');
  const [gradeComment, setGradeComment] = useState('');

  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(null);

  const stageRef = useRef(null);

  useEffect(() => {
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizScore(null);
  }, [topicKey]);

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setIsPresenting(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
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
          // Fallback to cinema layout without native fullscreen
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

  const loadData = async () => {
    const [ls, rs] = await Promise.all([
      fetchVlabExperiments(subjectCodes),
      fetchVlabResults(subjectCodes)
    ]);
    setLessons(ls);
    setResults(rs);
    if (ls.length > 0 && !selectedLessonId) {
      setSelectedLessonId(ls[0].id);
      if (onSelectLesson) onSelectLesson(ls[0]);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (stageRef.current) {
      gsap.fromTo(stageRef.current, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' });
    }
  }, [activeMode]);

  const currentLesson = lessons.find((l) => l.id === selectedLessonId) || lessons[0] || null;
  const challengePassed = challengeConfig && typeof challengeConfig.check === 'function' ? challengeConfig.check() : false;

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setLabSoundEnabled(next);
    if (next) playClickSound();
  };

  const handleGradeQuiz = () => {
    if (!assessmentQuestions.length) return;
    let correct = 0;
    assessmentQuestions.forEach((q, idx) => {
      if (quizAnswers[idx] === q.correctIndex) correct += 1;
    });
    const score10 = Number(((correct / assessmentQuestions.length) * 10).toFixed(1));
    setQuizScore(score10);
    setQuizSubmitted(true);
    if (score10 >= 5) playSuccessSound();
    else playClickSound();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!studentName.trim() || !studentClass.trim()) {
      alert('Vui lòng nhập đầy đủ Họ tên và Lớp!');
      return;
    }
    localStorage.setItem('cbq_chem_student_name', studentName.trim());
    localStorage.setItem('cbq_chem_student_class', studentClass.trim().toUpperCase());
    setSubmitting(true);
    try {
      const baseParams = buildParameters ? buildParameters() : {};
      await submitVlabResult({
        experiment_id: currentLesson?.id || null,
        subject_code: primarySubjectCode,
        experiment_title: topicTitle || currentLesson?.title || title,
        student_name: studentName,
        student_class: studentClass,
        parameters: {
          ...baseParams,
          learning_mode: activeMode,
          challenge_passed: challengePassed,
          quiz_score: quizScore
        },
        measured_data: measuredPoints,
        student_conclusion: conclusion
      });
      await loadData();
      playSuccessSound();
      alert('Đã nộp kết quả thí nghiệm lên Database thành công!');
    } catch (err) {
      alert('Lỗi khi nộp kết quả: ' + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveGrade = async (e) => {
    e.preventDefault();
    if (!gradingRow) return;
    try {
      await gradeVlabResult(gradingRow.id, gradeScore, gradeComment);
      setGradingRow(null);
      await loadData();
      playSuccessSound();
      alert('Đã lưu điểm và nhận xét lên Database!');
    } catch (err) {
      alert('Lỗi lưu điểm: ' + err.message);
    }
  };

  return (
    <LabPresentationContext.Provider value={{ isPresenting }}>
      <div
        style={{
          minHeight: '100vh',
          background: 'radial-gradient(circle at 18% 0%, #13213c 0%, #070d19 52%, #050912 100%)',
          fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
          color: '#f8fafc'
        }}
      >
        <style>{`
          .cbq-studio-scroll::-webkit-scrollbar { height: 6px; width: 6px; }
          .cbq-studio-scroll::-webkit-scrollbar-thumb { background: rgba(148,163,184,0.3); border-radius: 999px; }
          .cbq-studio-scroll::-webkit-scrollbar-track { background: transparent; }
          .cbq-studio-layout {
            display: grid;
            grid-template-columns: 1fr;
            gap: 16px;
            align-items: start;
          }
          .cbq-studio-desktop-rail {
            display: none;
          }
          .cbq-studio-mobile-drawer {
            display: flex;
          }
          @media (min-width: 1180px) {
            .cbq-studio-layout.with-rail {
              grid-template-columns: 260px 1fr;
            }
            .cbq-studio-desktop-rail {
              display: block;
            }
            .cbq-studio-mobile-drawer {
              display: none !important;
            }
          }
        `}</style>

        {/* SLEEK GLASS TOP BAR */}
        <header
          style={{
            backgroundColor: 'rgba(9, 14, 28, 0.88)',
            backdropFilter: 'blur(14px)',
            borderBottom: '1px solid rgba(148, 163, 184, 0.16)',
            padding: isPresenting ? '8px 18px' : '10px 20px',
            position: 'sticky',
            top: 0,
            zIndex: 50
          }}
        >
          <div style={{ maxWidth: '1600px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Link
                to="/phong-thi-nghiem-ao"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '6px 11px',
                  borderRadius: '9px',
                  backgroundColor: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(148,163,184,0.2)',
                  color: '#e2e8f0',
                  textDecoration: 'none',
                  fontSize: '12.5px',
                  fontWeight: '700'
                }}
              >
                <ArrowLeft size={15} /> Cổng Lab
              </Link>
              <button
                type="button"
                onClick={() => {
                  playClickSound();
                  setDrawerOpen((d) => !d);
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '6px 12px',
                  borderRadius: '9px',
                  backgroundColor: drawerOpen ? accentColor : 'rgba(56, 189, 248, 0.14)',
                  border: `1px solid ${drawerOpen ? accentColor : 'rgba(56, 189, 248, 0.35)'}`,
                  color: '#ffffff',
                  fontSize: '12.5px',
                  fontWeight: '800',
                  cursor: 'pointer'
                }}
              >
                <BookOpen size={15} /> Giáo án ({lessons.length})
              </button>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: isPresenting ? '15px' : '16.5px', fontWeight: '900', letterSpacing: '0.2px', color: '#f8fafc' }}>
                  {title}
                </div>
                {!isPresenting && (
                  <div style={{ fontSize: '11.5px', color: '#94a3b8' }}>{subtitle}</div>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '7px', flexWrap: 'wrap' }}>
              {/* Learning Engine 5 Modes Compact Segmented Pill */}
              <div
                style={{
                  display: 'inline-flex',
                  gap: '3px',
                  padding: '3px',
                  borderRadius: '999px',
                  backgroundColor: 'rgba(15, 23, 42, 0.9)',
                  border: '1px solid rgba(148, 163, 184, 0.2)',
                  flexWrap: 'wrap'
                }}
              >
                {LEARNING_MODES.map((m) => {
                  const IconComp = m.icon;
                  const isActive = activeMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setActiveMode(m.id)}
                      title={`${m.label} (${m.vi})`}
                      style={{
                        padding: '5px 10px',
                        borderRadius: '999px',
                        border: 'none',
                        backgroundColor: isActive ? accentColor : 'transparent',
                        color: isActive ? '#ffffff' : '#94a3b8',
                        fontSize: '11.5px',
                        fontWeight: '800',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      <IconComp size={13} />
                      <span>{m.vi}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={toggleSound}
                title={soundOn ? 'Tắt âm thanh' : 'Bật âm thanh'}
                style={topIconBtn(soundOn ? 'rgba(34,197,94,0.2)' : 'rgba(255,255,255,0.07)', soundOn ? '#4ade80' : '#94a3b8')}
              >
                {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
              </button>

              <button
                type="button"
                onClick={togglePresentation}
                style={{
                  padding: '6px 13px',
                  borderRadius: '9px',
                  border: isPresenting ? '1px solid #f59e0b' : '1px solid rgba(56, 189, 248, 0.45)',
                  backgroundColor: isPresenting ? '#f59e0b' : 'rgba(2, 132, 199, 0.25)',
                  color: isPresenting ? '#0f172a' : '#38bdf8',
                  fontWeight: '900',
                  fontSize: '12.5px',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px'
                }}
              >
                {isPresenting ? <><Minimize2 size={14} /> Thoát Trình chiếu</> : <><Maximize2 size={14} /> Trình chiếu</>}
              </button>

              <button
                type="button"
                onClick={() => setActiveMode('results')}
                style={{
                  padding: '6px 11px',
                  borderRadius: '9px',
                  border: '1px solid rgba(148,163,184,0.22)',
                  backgroundColor: activeMode === 'results' ? '#f59e0b' : 'rgba(255,255,255,0.07)',
                  color: activeMode === 'results' ? '#0f172a' : '#e2e8f0',
                  fontWeight: '800',
                  fontSize: '12px',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px'
                }}
              >
                <ClipboardList size={14} /> ({results.length})
              </button>
            </div>
          </div>
        </header>

        {/* MOBILE / TABLET SLIDE-OVER LESSON DRAWER */}
        {drawerOpen && !isPresenting && (
          <div
            onClick={() => setDrawerOpen(false)}
            className="cbq-studio-mobile-drawer"
            style={{
              position: 'fixed',
              inset: 0,
              backgroundColor: 'rgba(2, 6, 23, 0.65)',
              backdropFilter: 'blur(4px)',
              zIndex: 80
            }}
          >
            <aside
              onClick={(e) => e.stopPropagation()}
              className="cbq-studio-scroll"
              style={{
                width: '340px',
                maxWidth: '90vw',
                height: '100%',
                backgroundColor: '#0f172a',
                borderRight: '1px solid rgba(148, 163, 184, 0.22)',
                padding: '18px',
                overflowY: 'auto',
                boxShadow: '12px 0 40px rgba(0,0,0,0.5)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <h3 style={{ margin: 0, fontSize: '15.5px', fontWeight: '900', color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '7px' }}>
                  <BookOpen size={17} color="#38bdf8" /> Giáo Án Thực Hành ({lessons.length})
                </h3>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  style={{ width: '30px', height: '30px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.25)', backgroundColor: 'rgba(255,255,255,0.06)', color: '#e2e8f0', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                >
                  <X size={16} />
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {lessons.map((l) => {
                  const active = currentLesson?.id === l.id;
                  return (
                    <div
                      key={l.id}
                      onClick={() => {
                        playClickSound();
                        setSelectedLessonId(l.id);
                        if (onSelectLesson) onSelectLesson(l);
                        setDrawerOpen(false);
                      }}
                      style={{
                        padding: '10px 12px',
                        borderRadius: '11px',
                        border: active ? `1.5px solid ${accentColor}` : '1px solid rgba(148,163,184,0.18)',
                        backgroundColor: active ? 'rgba(56, 189, 248, 0.14)' : 'rgba(30, 41, 59, 0.55)',
                        cursor: 'pointer'
                      }}
                    >
                      <span style={{ fontSize: '10.5px', fontWeight: '800', color: '#38bdf8' }}>{l.grade_level}</span>
                      <div style={{ fontSize: '13px', fontWeight: '700', marginTop: '2px', color: '#f8fafc' }}>{l.title}</div>
                    </div>
                  );
                })}
              </div>

              {currentLesson && (
                <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px dashed rgba(148,163,184,0.25)', fontSize: '12.5px', lineHeight: '1.55' }}>
                  <div style={{ fontWeight: '800', marginBottom: '6px', color: '#38bdf8' }}>🎯 Mục tiêu & Lý thuyết</div>
                  <p style={{ margin: '0 0 8px 0', color: '#cbd5e1' }}>{currentLesson.objective}</p>
                  <div style={{ padding: '10px', borderRadius: '9px', backgroundColor: 'rgba(245, 158, 11, 0.12)', border: '1px solid rgba(245, 158, 11, 0.3)', color: '#fde68a', marginBottom: '10px' }}>
                    {currentLesson.theory_summary}
                  </div>
                  <ol style={{ margin: 0, paddingLeft: '18px', color: '#cbd5e1' }}>
                    {(currentLesson.steps || []).map((s, idx) => (
                      <li key={idx} style={{ marginBottom: '4px' }}>{s}</li>
                    ))}
                  </ol>
                </div>
              )}
            </aside>
          </div>
        )}

        {/* MAIN FULL-WIDTH STAGE */}
        <main
          ref={stageRef}
          style={{
            maxWidth: isPresenting ? '100%' : '1560px',
            margin: '0 auto',
            padding: isPresenting ? '10px 16px 20px' : '16px 20px 28px'
          }}
        >
          {activeMode === 'results' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                <div style={statCard}>
                  <div style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '700' }}>Tổng bài nộp Database</div>
                  <div style={{ fontSize: '26px', fontWeight: '900', color: '#38bdf8' }}>{results.length}</div>
                </div>
                <div style={statCard}>
                  <div style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '700' }}>Số mẫu đo phiên hiện tại</div>
                  <div style={{ fontSize: '26px', fontWeight: '900', color: '#a78bfa' }}>{measuredPoints.length}</div>
                </div>
                <div style={statCard}>
                  <div style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '700' }}>Điểm trắc nghiệm Assessment</div>
                  <div style={{ fontSize: '26px', fontWeight: '900', color: '#4ade80' }}>
                    {quizScore !== null ? `${quizScore}/10` : 'Chưa làm'}
                  </div>
                </div>
                <div style={statCard}>
                  <div style={{ fontSize: '12px', color: '#94a3b8', fontWeight: '700' }}>Trạng thái Challenge Mode</div>
                  <div style={{ fontSize: '17px', fontWeight: '900', color: challengePassed ? '#4ade80' : '#fbbf24', marginTop: '4px' }}>
                    {challengePassed ? '✅ Đã hoàn thành' : '⏳ Chưa đạt mục tiêu'}
                  </div>
                </div>
              </div>

              <div style={glassCard}>
                <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '8px', color: '#f8fafc' }}>
                  <Award size={20} color="#fbbf24" /> Danh Sách Kết Quả Thực Hành Đã Nộp ({results.length})
                </h3>
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', color: '#e2e8f0' }}>
                    <thead>
                      <tr style={{ backgroundColor: 'rgba(30,41,59,0.85)', borderBottom: '1px solid rgba(148,163,184,0.22)', textAlign: 'left' }}>
                        <th style={{ padding: '10px' }}>Học sinh</th>
                        <th style={{ padding: '10px' }}>Lớp</th>
                        <th style={{ padding: '10px' }}>Bài thí nghiệm</th>
                        <th style={{ padding: '10px' }}>Mẫu đo</th>
                        <th style={{ padding: '10px' }}>Điểm Assessment</th>
                        <th style={{ padding: '10px' }}>Điểm GV</th>
                        <th style={{ padding: '10px', textAlign: 'right' }}>Chấm bài</th>
                      </tr>
                    </thead>
                    <tbody>
                      {results.map((r) => (
                        <tr key={r.id} style={{ borderBottom: '1px solid rgba(148,163,184,0.12)' }}>
                          <td style={{ padding: '10px', fontWeight: 'bold' }}>{r.student_name}</td>
                          <td style={{ padding: '10px', fontWeight: 'bold', color: '#fb7185' }}>{r.student_class}</td>
                          <td style={{ padding: '10px' }}>{r.experiment_title}</td>
                          <td style={{ padding: '10px' }}>{(r.measured_data || []).length} mẫu</td>
                          <td style={{ padding: '10px', fontWeight: 'bold', color: '#38bdf8' }}>
                            {r.parameters?.quiz_score != null ? `${r.parameters.quiz_score}/10` : '—'}
                          </td>
                          <td style={{ padding: '10px', fontWeight: 'bold', color: '#4ade80' }}>
                            {r.teacher_score ?? 'Chưa chấm'}
                          </td>
                          <td style={{ padding: '10px', textAlign: 'right' }}>
                            <button
                              type="button"
                              onClick={() => {
                                setGradingRow(r);
                                setGradeScore(r.teacher_score ?? '');
                                setGradeComment(r.teacher_comment || '');
                              }}
                              style={{
                                padding: '5px 10px',
                                borderRadius: '7px',
                                border: '1px solid rgba(56,189,248,0.45)',
                                backgroundColor: 'rgba(2,132,199,0.2)',
                                color: '#38bdf8',
                                fontWeight: 'bold',
                                cursor: 'pointer'
                              }}
                            >
                              Chấm điểm
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            <div className={`cbq-studio-layout ${drawerOpen && !isPresenting ? 'with-rail' : ''}`}>
              {/* DOCKED DESKTOP LEFT LESSON RAIL */}
              {drawerOpen && !isPresenting && (
                <aside
                  className="cbq-studio-desktop-rail cbq-studio-scroll"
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
                      <BookOpen size={15} color="#38bdf8" /> Bài học ({lessons.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() => setDrawerOpen(false)}
                      title="Thu gọn cột bài học"
                      style={{ width: '26px', height: '26px', borderRadius: '7px', border: '1px solid rgba(148,163,184,0.22)', backgroundColor: 'rgba(255,255,255,0.05)', color: '#94a3b8', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
                    >
                      <X size={14} />
                    </button>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
                    {lessons.map((l) => {
                      const active = currentLesson?.id === l.id;
                      return (
                        <div
                          key={l.id}
                          onClick={() => {
                            playClickSound();
                            setSelectedLessonId(l.id);
                            if (onSelectLesson) onSelectLesson(l);
                          }}
                          style={{
                            padding: '9px 10px',
                            borderRadius: '10px',
                            border: active ? `1.5px solid ${accentColor}` : '1px solid rgba(148,163,184,0.16)',
                            backgroundColor: active ? 'rgba(56, 189, 248, 0.14)' : 'rgba(30, 41, 59, 0.5)',
                            cursor: 'pointer'
                          }}
                        >
                          <span style={{ fontSize: '10px', fontWeight: '800', color: '#38bdf8' }}>{l.grade_level}</span>
                          <div style={{ fontSize: '12.5px', fontWeight: '700', marginTop: '2px', color: '#f8fafc', lineHeight: '1.35' }}>{l.title}</div>
                        </div>
                      );
                    })}
                  </div>
                  {currentLesson && (
                    <div style={{ marginTop: '12px', paddingTop: '10px', borderTop: '1px dashed rgba(148,163,184,0.22)', fontSize: '12px', lineHeight: '1.5' }}>
                      <div style={{ fontWeight: '800', marginBottom: '4px', color: '#38bdf8' }}>🎯 Mục tiêu</div>
                      <p style={{ margin: '0 0 6px 0', color: '#cbd5e1' }}>{currentLesson.objective}</p>
                      {currentLesson.theory_summary && (
                        <div style={{ padding: '7px 9px', borderRadius: '8px', backgroundColor: 'rgba(245, 158, 11, 0.12)', border: '1px solid rgba(245, 158, 11, 0.28)', color: '#fde68a' }}>
                          {currentLesson.theory_summary}
                        </div>
                      )}
                    </div>
                  )}
                </aside>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', minWidth: 0 }}>
              {/* Guided Experiment Mode Panel */}
              {activeMode === 'guided' && (
                <div style={{ backgroundColor: 'rgba(30, 58, 138, 0.28)', border: '1px solid rgba(96, 165, 250, 0.35)', borderRadius: '14px', padding: '12px 15px', backdropFilter: 'blur(10px)' }}>
                  <div style={{ fontSize: '13.5px', fontWeight: '900', color: '#93c5fd', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <ListChecks size={16} /> Guided Experiment — Quy trình từng bước ({completedSteps.length}/{guidedSteps.length || 3})
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '8px' }}>
                    {(guidedSteps.length > 0
                      ? guidedSteps
                      : [
                          'Bước 1: Quan sát mô hình 3D và xoay góc nhìn để nhận diện các bộ phận.',
                          'Bước 2: Điều chỉnh ít nhất 2 thông số trên bảng điều khiển và theo dõi đồ thị.',
                          'Bước 3: Bấm "Ghi số liệu đo" và chuyển sang tab Assessment để tự kiểm tra.'
                        ]
                    ).map((step, idx) => {
                      const done = completedSteps.includes(idx);
                      return (
                        <div
                          key={idx}
                          style={{
                            padding: '8px 11px',
                            borderRadius: '10px',
                            backgroundColor: done ? 'rgba(22, 163, 74, 0.2)' : 'rgba(15, 23, 42, 0.72)',
                            border: done ? '1px solid rgba(74, 222, 128, 0.5)' : '1px solid rgba(148, 163, 184, 0.2)',
                            fontSize: '12.5px',
                            color: '#e2e8f0',
                            display: 'flex',
                            gap: '7px',
                            alignItems: 'flex-start'
                          }}
                        >
                          <span
                            style={{
                              width: '18px',
                              height: '18px',
                              borderRadius: '999px',
                              backgroundColor: done ? '#16a34a' : '#2563eb',
                              color: '#ffffff',
                              fontSize: '11px',
                              fontWeight: '800',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              flexShrink: 0,
                              marginTop: '1px'
                            }}
                          >
                            {done ? <Check size={12} /> : idx + 1}
                          </span>
                          <span>{step}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Challenge Mode Panel */}
              {activeMode === 'challenge' && (
                <div
                  style={{
                    backgroundColor: challengePassed ? 'rgba(22, 163, 74, 0.18)' : 'rgba(245, 158, 11, 0.14)',
                    border: `1px solid ${challengePassed ? 'rgba(74, 222, 128, 0.45)' : 'rgba(251, 191, 36, 0.45)'}`,
                    borderRadius: '14px',
                    padding: '12px 16px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '10px'
                  }}
                >
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: '900', color: challengePassed ? '#4ade80' : '#fbbf24', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Trophy size={16} /> Challenge Mode — {challengeConfig?.title || 'Nhiệm vụ Thực hành'}
                    </div>
                    <div style={{ fontSize: '13px', color: '#e2e8f0', marginTop: '3px' }}>
                      {challengeConfig?.goal || 'Điều chỉnh các thông số mô phỏng để đạt đúng yêu cầu khoa học đề ra.'}
                    </div>
                    {challengeConfig?.hint && !challengePassed && (
                      <div style={{ fontSize: '12px', color: '#fde68a', marginTop: '3px' }}>
                        💡 Gợi ý: {challengeConfig.hint}
                      </div>
                    )}
                  </div>
                  <div
                    style={{
                      padding: '7px 14px',
                      borderRadius: '999px',
                      backgroundColor: challengePassed ? '#16a34a' : '#d97706',
                      color: '#ffffff',
                      fontWeight: '900',
                      fontSize: '12.5px'
                    }}
                  >
                    {challengePassed ? '🏆 HOÀN THÀNH THỬ THÁCH!' : '🎯 Đang thực hiện...'}
                  </div>
                </div>
              )}

              {/* Assessment Mode OR 3D Stage Children */}
              {activeMode === 'assessment' ? (
                <div style={glassCard}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '900', color: '#38bdf8', display: 'flex', alignItems: 'center', gap: '7px' }}>
                      <FileQuestion size={19} /> Assessment — Kiểm Tra Kiến Thức ({topicTitle || title})
                    </h3>
                    {quizSubmitted && quizScore !== null && (
                      <span style={{ padding: '6px 14px', borderRadius: '999px', backgroundColor: quizScore >= 5 ? 'rgba(22,163,74,0.25)' : 'rgba(220,38,38,0.25)', color: quizScore >= 5 ? '#4ade80' : '#f87171', fontWeight: '900', fontSize: '13.5px', border: `1px solid ${quizScore >= 5 ? '#22c55e' : '#ef4444'}` }}>
                        Kết quả: {quizScore} / 10 điểm
                      </span>
                    )}
                  </div>

                  {assessmentQuestions.length === 0 ? (
                    <div style={{ padding: '14px', borderRadius: '10px', backgroundColor: 'rgba(30,41,59,0.6)', color: '#cbd5e1', fontSize: '13px' }}>
                      Chủ đề này chưa có bộ câu hỏi trắc nghiệm riêng. Bạn có thể ghi nhận số liệu thực hành và nộp kết luận ở phần dưới.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      {assessmentQuestions.map((q, qIdx) => {
                        const chosen = quizAnswers[qIdx];
                        return (
                          <div key={qIdx} style={{ padding: '14px', borderRadius: '12px', border: '1px solid rgba(148,163,184,0.2)', backgroundColor: 'rgba(15,23,42,0.75)' }}>
                            <div style={{ fontWeight: '800', fontSize: '13.5px', marginBottom: '10px', color: '#f8fafc' }}>
                              Câu {qIdx + 1}: {q.question}
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '8px' }}>
                              {q.options.map((opt, oIdx) => {
                                const isSelected = chosen === oIdx;
                                const isRight = quizSubmitted && oIdx === q.correctIndex;
                                const isWrong = quizSubmitted && isSelected && oIdx !== q.correctIndex;
                                return (
                                  <button
                                    key={oIdx}
                                    type="button"
                                    onClick={() => {
                                      if (!quizSubmitted) {
                                        playClickSound();
                                        setQuizAnswers((prev) => ({ ...prev, [qIdx]: oIdx }));
                                      }
                                    }}
                                    style={{
                                      textAlign: 'left',
                                      padding: '9px 12px',
                                      borderRadius: '9px',
                                      border: isRight
                                        ? '1.5px solid #22c55e'
                                        : isWrong
                                          ? '1.5px solid #ef4444'
                                          : isSelected
                                            ? `1.5px solid ${accentColor}`
                                            : '1px solid rgba(148,163,184,0.24)',
                                      backgroundColor: isRight ? 'rgba(22,163,74,0.24)' : isWrong ? 'rgba(220,38,38,0.22)' : isSelected ? 'rgba(56,189,248,0.18)' : 'rgba(30,41,59,0.65)',
                                      color: '#f8fafc',
                                      fontSize: '13px',
                                      fontWeight: isSelected || isRight ? '700' : '500',
                                      cursor: quizSubmitted ? 'default' : 'pointer',
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '6px'
                                    }}
                                  >
                                    {isRight && <Check size={14} color="#4ade80" />}
                                    {isWrong && <XCircle size={14} color="#f87171" />}
                                    <span>{opt}</span>
                                  </button>
                                );
                              })}
                            </div>
                            {quizSubmitted && q.explanation && (
                              <div style={{ marginTop: '8px', fontSize: '12.5px', color: '#cbd5e1', backgroundColor: 'rgba(2,132,199,0.14)', padding: '8px 10px', borderRadius: '8px', borderLeft: '3px solid #38bdf8' }}>
                                <b>Giải thích:</b> {q.explanation}
                              </div>
                            )}
                          </div>
                        );
                      })}

                      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          onClick={handleGradeQuiz}
                          style={{ padding: '9px 18px', borderRadius: '10px', border: 'none', backgroundColor: accentColor, color: '#ffffff', fontWeight: '800', fontSize: '13.5px', cursor: 'pointer' }}
                        >
                          Chấm điểm Assessment
                        </button>
                        {quizSubmitted && (
                          <button
                            type="button"
                            onClick={() => {
                              setQuizAnswers({});
                              setQuizSubmitted(false);
                              setQuizScore(null);
                            }}
                            style={{ padding: '9px 16px', borderRadius: '10px', border: '1px solid rgba(148,163,184,0.3)', backgroundColor: 'rgba(255,255,255,0.06)', color: '#e2e8f0', fontWeight: '700', fontSize: '13px', cursor: 'pointer' }}
                          >
                            Làm lại
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setActiveMode('free')}
                          style={{ padding: '9px 16px', borderRadius: '10px', border: '1px solid rgba(148,163,184,0.3)', backgroundColor: 'rgba(56,189,248,0.15)', color: '#38bdf8', fontWeight: '700', fontSize: '13px', cursor: 'pointer' }}
                        >
                          Quay lại Mô phỏng 3D
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                children
              )}

              {/* PRESENTATION MODE COMPACT FOOTER OR FULL DATA SUBMISSION */}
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
                <div style={glassCard}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <h3 style={{ margin: 0, fontSize: '15px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '6px', color: '#f8fafc' }}>
                      <Sparkles size={17} color="#38bdf8" /> Bảng Số Liệu Đo & Nộp Kết Quả Lên Database
                    </h3>
                    {isPresenting && (
                      <button
                        type="button"
                        onClick={() => setShowSubmitInPresent(false)}
                        style={{ padding: '4px 10px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.25)', backgroundColor: 'transparent', color: '#94a3b8', fontSize: '12px', cursor: 'pointer' }}
                      >
                        Thu gọn
                      </button>
                    )}
                  </div>

                  {measuredPoints.length > 0 ? (
                    <div style={{ overflowX: 'auto', marginBottom: '12px' }}>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px', color: '#e2e8f0' }}>
                        <thead>
                          <tr style={{ backgroundColor: 'rgba(30,41,59,0.75)', borderBottom: '1px solid rgba(148,163,184,0.2)', textAlign: 'left' }}>
                            <th style={{ padding: '8px' }}>Lần đo</th>
                            <th style={{ padding: '8px' }}>Kết quả ghi nhận</th>
                            <th style={{ padding: '8px', textAlign: 'right' }}>Xóa</th>
                          </tr>
                        </thead>
                        <tbody>
                          {measuredPoints.map((pt, i) => (
                            <tr key={pt.id || i} style={{ borderBottom: '1px solid rgba(148,163,184,0.12)' }}>
                              <td style={{ padding: '8px', fontWeight: 'bold', color: '#38bdf8' }}>#{i + 1}</td>
                              <td style={{ padding: '8px' }}>{pt.label}</td>
                              <td style={{ padding: '8px', textAlign: 'right' }}>
                                <button
                                  type="button"
                                  onClick={() => onRemoveMeasuredPoint && onRemoveMeasuredPoint(pt.id)}
                                  style={{ border: 'none', background: 'transparent', color: '#f87171', cursor: 'pointer' }}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div style={{ padding: '10px 12px', borderRadius: '9px', backgroundColor: 'rgba(30,41,59,0.55)', border: '1px dashed rgba(148,163,184,0.28)', fontSize: '12.5px', color: '#94a3b8', marginBottom: '12px' }}>
                      Bấm nút <b style={{ color: '#e2e8f0' }}>Ghi số liệu đo</b> khi đang chạy mô phỏng 3D để lưu kết quả vào bảng này.
                    </div>
                  )}

                  <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '10px' }}>
                    <input value={studentName} onChange={(e) => setStudentName(e.target.value)} placeholder="Họ và tên học sinh (*)" style={inpStyle} required />
                    <input value={studentClass} onChange={(e) => setStudentClass(e.target.value)} placeholder="Lớp (*) VD: 11A01" style={inpStyle} required />
                    <textarea value={conclusion} onChange={(e) => setConclusion(e.target.value)} rows={2} placeholder="Nhận xét / Kết luận rút ra từ thí nghiệm..." style={{ ...inpStyle, gridColumn: '1 / -1' }} />
                    <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                      <span style={{ fontSize: '12px', color: '#94a3b8' }}>
                        {quizScore !== null ? `✅ Kèm điểm Assessment: ${quizScore}/10` : 'Mẹo: Hoàn thành tab Đánh giá (Assessment) để tự động lưu điểm trắc nghiệm.'}
                      </span>
                      <button
                        type="submit"
                        disabled={submitting}
                        style={{
                          padding: '9px 20px',
                          borderRadius: '10px',
                          border: 'none',
                          backgroundColor: '#16a34a',
                          color: '#ffffff',
                          fontWeight: '800',
                          fontSize: '13.5px',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}
                      >
                        <CheckCircle2 size={17} /> {submitting ? 'Đang lưu...' : 'Nộp Kết Quả Lên Database'}
                      </button>
                    </div>
                  </form>
                </div>
              )}
              </div>
            </div>
          )}
        </main>

        {gradingRow && (
          <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(2,6,23,0.72)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '16px' }}>
            <div style={{ width: '100%', maxWidth: '480px', backgroundColor: '#0f172a', border: '1px solid rgba(148,163,184,0.28)', borderRadius: '16px', padding: '20px', color: '#f8fafc' }}>
              <h3 style={{ marginTop: 0 }}>
                Chấm điểm: {gradingRow.student_name} ({gradingRow.student_class})
              </h3>
              <p style={{ fontSize: '13px', color: '#cbd5e1' }}>
                <b>Kết luận:</b> {gradingRow.student_conclusion || '(Không có)'}
              </p>
              <form onSubmit={handleSaveGrade} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <input type="number" step="0.5" min="0" max="10" value={gradeScore} onChange={(e) => setGradeScore(e.target.value)} placeholder="Điểm (0-10)" style={inpStyle} />
                <textarea value={gradeComment} onChange={(e) => setGradeComment(e.target.value)} rows={2} placeholder="Nhận xét của Giáo viên..." style={inpStyle} />
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                  <button type="button" onClick={() => setGradingRow(null)} style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.3)', backgroundColor: 'transparent', color: '#cbd5e1', cursor: 'pointer' }}>
                    Đóng
                  </button>
                  <button type="submit" style={{ padding: '8px 14px', borderRadius: '8px', border: 'none', backgroundColor: '#16a34a', color: '#ffffff', fontWeight: 'bold', cursor: 'pointer' }}>
                    Lưu điểm
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </LabPresentationContext.Provider>
  );
}

const glassCard = {
  backgroundColor: 'rgba(15, 23, 42, 0.78)',
  backdropFilter: 'blur(12px)',
  borderRadius: '16px',
  padding: '18px',
  border: '1px solid rgba(148, 163, 184, 0.18)',
  boxShadow: '0 8px 28px rgba(0, 0, 0, 0.28)'
};
const statCard = {
  backgroundColor: 'rgba(15, 23, 42, 0.78)',
  backdropFilter: 'blur(12px)',
  borderRadius: '14px',
  padding: '14px 16px',
  border: '1px solid rgba(148, 163, 184, 0.18)'
};
const inpStyle = {
  width: '100%',
  padding: '9px 11px',
  borderRadius: '9px',
  border: '1px solid rgba(148, 163, 184, 0.25)',
  backgroundColor: 'rgba(2, 6, 23, 0.65)',
  color: '#f8fafc',
  fontSize: '13px',
  boxSizing: 'border-box'
};
const topIconBtn = (bg, color) => ({
  width: '34px',
  height: '32px',
  borderRadius: '9px',
  border: '1px solid rgba(148,163,184,0.22)',
  backgroundColor: bg,
  color,
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center'
});
