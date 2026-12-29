import { useEffect, useRef, useState } from 'react';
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
  XCircle
} from 'lucide-react';
import {
  fetchVlabExperiments,
  fetchVlabResults,
  submitVlabResult,
  gradeVlabResult
} from '../services/virtualLabService';
import { isLabSoundEnabled, setLabSoundEnabled, playClickSound, playSuccessSound } from '../utils/labSoundEffects';

const LEARNING_MODES = [
  { id: 'free', label: 'Free Exploration', vi: 'Khám phá tự do', icon: Compass },
  { id: 'guided', label: 'Guided Experiment', vi: 'Thực hành hướng dẫn', icon: ListChecks },
  { id: 'challenge', label: 'Challenge Mode', vi: 'Thử thách', icon: Trophy },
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
  // Learning Engine 5-mode optional props (backward-compatible)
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

  // Assessment state per topic
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(null);

  const stageRef = useRef(null);

  useEffect(() => {
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizScore(null);
  }, [topicKey]);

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
      gsap.fromTo(stageRef.current, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' });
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
    <div style={{ minHeight: '100vh', backgroundColor: '#f1f5f9', fontFamily: 'system-ui, -apple-system, sans-serif', color: '#0f172a' }}>
      <style>{`
        .cbq-vlab-grid {
          display: grid;
          grid-template-columns: minmax(260px, 310px) 1fr;
          gap: 18px;
          align-items: start;
        }
        @media (max-width: 960px) {
          .cbq-vlab-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <header
        style={{
          background: `linear-gradient(135deg, #0f172a 0%, ${accentColor} 100%)`,
          color: '#ffffff',
          padding: '12px 20px',
          boxShadow: '0 4px 20px rgba(15,23,42,0.16)',
          position: 'sticky',
          top: 0,
          zIndex: 50
        }}
      >
        <div style={{ maxWidth: '1440px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Link
              to="/phong-thi-nghiem-ao"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '7px 12px',
                borderRadius: '8px',
                backgroundColor: 'rgba(255,255,255,0.14)',
                color: '#ffffff',
                textDecoration: 'none',
                fontSize: '13px',
                fontWeight: '700'
              }}
            >
              <ArrowLeft size={16} /> Cổng Lab Ảo
            </Link>
            <div>
              <div style={{ fontSize: '17.5px', fontWeight: '900' }}>{title}</div>
              <div style={{ fontSize: '12px', color: '#e2e8f0' }}>{subtitle}</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={toggleSound}
              title={soundOn ? 'Tắt âm thanh phòng thí nghiệm' : 'Bật âm thanh phòng thí nghiệm'}
              style={{
                padding: '7px 11px',
                borderRadius: '9px',
                border: '1px solid rgba(255,255,255,0.28)',
                backgroundColor: soundOn ? 'rgba(34,197,94,0.24)' : 'rgba(15,23,42,0.35)',
                color: '#ffffff',
                fontWeight: '700',
                fontSize: '12px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
              {soundOn ? 'Âm thanh: Bật' : 'Âm thanh: Tắt'}
            </button>

            <button
              type="button"
              onClick={() => setActiveMode('results')}
              style={{
                padding: '7px 13px',
                borderRadius: '9px',
                border: 'none',
                backgroundColor: activeMode === 'results' ? '#f59e0b' : 'rgba(255,255,255,0.15)',
                color: activeMode === 'results' ? '#0f172a' : '#ffffff',
                fontWeight: '800',
                fontSize: '12.5px',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <ClipboardList size={15} /> Sổ Kết Quả ({results.length})
            </button>
          </div>
        </div>

        {/* Learning Engine 5 Modes Bar */}
        <div style={{ maxWidth: '1440px', margin: '10px auto 0', display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {LEARNING_MODES.map((m) => {
            const IconComp = m.icon;
            const isActive = activeMode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setActiveMode(m.id)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '999px',
                  border: isActive ? '1.5px solid #ffffff' : '1px solid rgba(255,255,255,0.22)',
                  backgroundColor: isActive ? '#ffffff' : 'rgba(15,23,42,0.32)',
                  color: isActive ? '#0f172a' : '#e2e8f0',
                  fontSize: '12px',
                  fontWeight: '800',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px'
                }}
              >
                <IconComp size={14} />
                <span>{m.label}</span>
                <span style={{ opacity: 0.78, fontWeight: '600', fontSize: '11px' }}>({m.vi})</span>
              </button>
            );
          })}
        </div>
      </header>

      <main ref={stageRef} style={{ maxWidth: '1440px', margin: '0 auto', padding: '18px' }}>
        {activeMode === 'results' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
              <div style={statCard}>
                <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '700' }}>Tổng bài nộp Database</div>
                <div style={{ fontSize: '26px', fontWeight: '900', color: accentColor }}>{results.length}</div>
              </div>
              <div style={statCard}>
                <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '700' }}>Số mẫu đo phiên hiện tại</div>
                <div style={{ fontSize: '26px', fontWeight: '900', color: '#0284c7' }}>{measuredPoints.length}</div>
              </div>
              <div style={statCard}>
                <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '700' }}>Điểm trắc nghiệm Assessment</div>
                <div style={{ fontSize: '26px', fontWeight: '900', color: '#16a34a' }}>
                  {quizScore !== null ? `${quizScore}/10` : 'Chưa làm'}
                </div>
              </div>
              <div style={statCard}>
                <div style={{ fontSize: '12px', color: '#64748b', fontWeight: '700' }}>Trạng thái Challenge Mode</div>
                <div style={{ fontSize: '18px', fontWeight: '900', color: challengePassed ? '#16a34a' : '#f59e0b', marginTop: '4px' }}>
                  {challengePassed ? '✅ Đã hoàn thành' : '⏳ Chưa đạt mục tiêu'}
                </div>
              </div>
            </div>

            <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '20px', border: '1px solid #e2e8f0' }}>
              <h3 style={{ marginTop: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Award size={20} color="#f59e0b" /> Danh Sách Kết Quả Thực Hành Đã Nộp ({results.length})
              </h3>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                  <thead>
                    <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0', textAlign: 'left' }}>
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
                      <tr key={r.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '10px', fontWeight: 'bold' }}>{r.student_name}</td>
                        <td style={{ padding: '10px', fontWeight: 'bold', color: '#be123c' }}>{r.student_class}</td>
                        <td style={{ padding: '10px' }}>{r.experiment_title}</td>
                        <td style={{ padding: '10px' }}>{(r.measured_data || []).length} mẫu</td>
                        <td style={{ padding: '10px', fontWeight: 'bold', color: '#0284c7' }}>
                          {r.parameters?.quiz_score != null ? `${r.parameters.quiz_score}/10` : '—'}
                        </td>
                        <td style={{ padding: '10px', fontWeight: 'bold', color: '#16a34a' }}>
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
                              borderRadius: '6px',
                              border: '1px solid #0284c7',
                              backgroundColor: '#e0f2fe',
                              color: '#0369a1',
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
          <div className="cbq-vlab-grid">
            <aside
              style={{
                backgroundColor: '#ffffff',
                borderRadius: '16px',
                padding: '16px',
                border: '1px solid #e2e8f0',
                boxShadow: '0 4px 16px rgba(15,23,42,0.05)'
              }}
            >
              <h3 style={{ margin: '0 0 10px 0', fontSize: '15px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <BookOpen size={17} color={accentColor} /> Giáo Án Database ({lessons.length})
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '260px', overflowY: 'auto' }}>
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
                        padding: '10px 12px',
                        borderRadius: '10px',
                        border: active ? `2px solid ${accentColor}` : '1px solid #e2e8f0',
                        backgroundColor: active ? '#f8fafc' : '#ffffff',
                        cursor: 'pointer'
                      }}
                    >
                      <span style={{ fontSize: '10.5px', fontWeight: '800', color: accentColor }}>{l.grade_level}</span>
                      <div style={{ fontSize: '13px', fontWeight: '700', marginTop: '2px' }}>{l.title}</div>
                    </div>
                  );
                })}
              </div>

              {currentLesson && (
                <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px dashed #cbd5e1', fontSize: '12.5px', lineHeight: '1.5' }}>
                  <div style={{ fontWeight: '800', marginBottom: '4px' }}>🎯 Mục tiêu & Lý thuyết</div>
                  <p style={{ margin: '0 0 6px 0', color: '#334155' }}>{currentLesson.objective}</p>
                  <div style={{ padding: '8px', borderRadius: '8px', backgroundColor: '#fffbeb', border: '1px solid #fde68a', color: '#92400e', marginBottom: '8px' }}>
                    {currentLesson.theory_summary}
                  </div>
                  <ol style={{ margin: 0, paddingLeft: '18px', color: '#475569' }}>
                    {(currentLesson.steps || []).map((s, idx) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ol>
                </div>
              )}
            </aside>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0 }}>
              {/* Guided Experiment Mode Panel */}
              {activeMode === 'guided' && (
                <div style={{ backgroundColor: '#eff6ff', border: '1.5px solid #93c5fd', borderRadius: '14px', padding: '14px 16px' }}>
                  <div style={{ fontSize: '14px', fontWeight: '900', color: '#1d4ed8', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <ListChecks size={17} /> Guided Experiment — Quy trình từng bước ({completedSteps.length}/{guidedSteps.length || 3})
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '8px' }}>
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
                            padding: '9px 11px',
                            borderRadius: '10px',
                            backgroundColor: done ? '#dcfce7' : '#ffffff',
                            border: done ? '1px solid #22c55e' : '1px solid #bfdbfe',
                            fontSize: '12.5px',
                            color: '#1e293b',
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
                    backgroundColor: challengePassed ? '#f0fdf4' : '#fffbeb',
                    border: `1.5px solid ${challengePassed ? '#22c55e' : '#f59e0b'}`,
                    borderRadius: '14px',
                    padding: '14px 16px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '10px'
                  }}
                >
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: '900', color: challengePassed ? '#15803d' : '#b45309', display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <Trophy size={17} /> Challenge Mode — {challengeConfig?.title || 'Nhiệm vụ Thực hành'}
                    </div>
                    <div style={{ fontSize: '13px', color: '#334155', marginTop: '4px' }}>
                      {challengeConfig?.goal || 'Điều chỉnh các thông số mô phỏng để đạt đúng yêu cầu khoa học đề ra.'}
                    </div>
                    {challengeConfig?.hint && !challengePassed && (
                      <div style={{ fontSize: '12px', color: '#92400e', marginTop: '3px' }}>
                        💡 Gợi ý: {challengeConfig.hint}
                      </div>
                    )}
                  </div>
                  <div
                    style={{
                      padding: '8px 14px',
                      borderRadius: '10px',
                      backgroundColor: challengePassed ? '#16a34a' : '#f59e0b',
                      color: '#ffffff',
                      fontWeight: '900',
                      fontSize: '13px'
                    }}
                  >
                    {challengePassed ? '🏆 HOÀN THÀNH THỬ THÁCH!' : '🎯 Đang thực hiện...'}
                  </div>
                </div>
              )}

              {/* Assessment Mode Panel */}
              {activeMode === 'assessment' ? (
                <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '20px', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' }}>
                    <h3 style={{ margin: 0, fontSize: '16px', fontWeight: '900', color: accentColor, display: 'flex', alignItems: 'center', gap: '7px' }}>
                      <FileQuestion size={19} /> Assessment — Kiểm Tra Kiến Thức ({topicTitle || title})
                    </h3>
                    {quizSubmitted && quizScore !== null && (
                      <span style={{ padding: '6px 14px', borderRadius: '999px', backgroundColor: quizScore >= 5 ? '#dcfce7' : '#fee2e2', color: quizScore >= 5 ? '#15803d' : '#b91c1c', fontWeight: '900', fontSize: '13.5px' }}>
                        Kết quả: {quizScore} / 10 điểm
                      </span>
                    )}
                  </div>

                  {assessmentQuestions.length === 0 ? (
                    <div style={{ padding: '14px', borderRadius: '10px', backgroundColor: '#f8fafc', color: '#475569', fontSize: '13px' }}>
                      Chủ đề này chưa có bộ câu hỏi trắc nghiệm riêng. Bạn có thể ghi nhận số liệu thực hành và nộp kết luận ở phần dưới.
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      {assessmentQuestions.map((q, qIdx) => {
                        const chosen = quizAnswers[qIdx];
                        return (
                          <div key={qIdx} style={{ padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}>
                            <div style={{ fontWeight: '800', fontSize: '13.5px', marginBottom: '8px', color: '#0f172a' }}>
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
                                        ? '2px solid #16a34a'
                                        : isWrong
                                          ? '2px solid #dc2626'
                                          : isSelected
                                            ? `2px solid ${accentColor}`
                                            : '1px solid #cbd5e1',
                                      backgroundColor: isRight ? '#dcfce7' : isWrong ? '#fee2e2' : isSelected ? '#eff6ff' : '#ffffff',
                                      color: '#0f172a',
                                      fontSize: '13px',
                                      fontWeight: isSelected || isRight ? '700' : '500',
                                      cursor: quizSubmitted ? 'default' : 'pointer',
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '6px'
                                    }}
                                  >
                                    {isRight && <Check size={14} color="#16a34a" />}
                                    {isWrong && <XCircle size={14} color="#dc2626" />}
                                    <span>{opt}</span>
                                  </button>
                                );
                              })}
                            </div>
                            {quizSubmitted && q.explanation && (
                              <div style={{ marginTop: '8px', fontSize: '12.5px', color: '#334155', backgroundColor: '#ffffff', padding: '8px 10px', borderRadius: '8px', borderLeft: '3px solid #0284c7' }}>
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
                            style={{ padding: '9px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', color: '#334155', fontWeight: '700', fontSize: '13px', cursor: 'pointer' }}
                          >
                            Làm lại
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setActiveMode('free')}
                          style={{ padding: '9px 16px', borderRadius: '10px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc', color: '#0f172a', fontWeight: '700', fontSize: '13px', cursor: 'pointer' }}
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

              {/* DATA TABLE & SUBMISSION */}
              <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '18px', border: '1px solid #e2e8f0', boxShadow: '0 4px 16px rgba(15,23,42,0.05)' }}>
                <h3 style={{ margin: '0 0 10px 0', fontSize: '15px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Sparkles size={17} color={accentColor} /> Bảng Số Liệu Đo & Nộp Kết Quả Lên Database
                </h3>

                {measuredPoints.length > 0 ? (
                  <div style={{ overflowX: 'auto', marginBottom: '12px' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                      <thead>
                        <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #e2e8f0', textAlign: 'left' }}>
                          <th style={{ padding: '8px' }}>Lần đo</th>
                          <th style={{ padding: '8px' }}>Kết quả ghi nhận</th>
                          <th style={{ padding: '8px', textAlign: 'right' }}>Xóa</th>
                        </tr>
                      </thead>
                      <tbody>
                        {measuredPoints.map((pt, i) => (
                          <tr key={pt.id || i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '8px', fontWeight: 'bold' }}>#{i + 1}</td>
                            <td style={{ padding: '8px' }}>{pt.label}</td>
                            <td style={{ padding: '8px', textAlign: 'right' }}>
                              <button
                                type="button"
                                onClick={() => onRemoveMeasuredPoint && onRemoveMeasuredPoint(pt.id)}
                                style={{ border: 'none', background: 'transparent', color: '#ef4444', cursor: 'pointer' }}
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
                  <div style={{ padding: '10px', borderRadius: '8px', backgroundColor: '#f8fafc', border: '1px dashed #cbd5e1', fontSize: '12.5px', color: '#64748b', marginBottom: '12px' }}>
                    Bấm nút <b>Ghi số liệu đo</b> khi đang chạy mô phỏng 3D để lưu kết quả vào bảng này.
                  </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '10px' }}>
                  <input value={studentName} onChange={(e) => setStudentName(e.target.value)} placeholder="Họ và tên học sinh (*)" style={inpStyle} required />
                  <input value={studentClass} onChange={(e) => setStudentClass(e.target.value)} placeholder="Lớp (*) VD: 11A01" style={inpStyle} required />
                  <textarea value={conclusion} onChange={(e) => setConclusion(e.target.value)} rows={2} placeholder="Nhận xét / Kết luận rút ra từ thí nghiệm..." style={{ ...inpStyle, gridColumn: '1 / -1' }} />
                  <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <span style={{ fontSize: '12px', color: '#64748b' }}>
                      {quizScore !== null ? `✅ Kèm điểm Assessment: ${quizScore}/10` : 'Mẹo: Hoàn thành tab Assessment để tự động lưu điểm trắc nghiệm.'}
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
            </div>
          </div>
        )}
      </main>

      {gradingRow && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '16px' }}>
          <div style={{ width: '100%', maxWidth: '480px', backgroundColor: '#ffffff', borderRadius: '16px', padding: '20px' }}>
            <h3 style={{ marginTop: 0 }}>
              Chấm điểm: {gradingRow.student_name} ({gradingRow.student_class})
            </h3>
            <p style={{ fontSize: '13px', color: '#334155' }}>
              <b>Kết luận:</b> {gradingRow.student_conclusion || '(Không có)'}
            </p>
            <form onSubmit={handleSaveGrade} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <input type="number" step="0.5" min="0" max="10" value={gradeScore} onChange={(e) => setGradeScore(e.target.value)} placeholder="Điểm (0-10)" style={inpStyle} />
              <textarea value={gradeComment} onChange={(e) => setGradeComment(e.target.value)} rows={2} placeholder="Nhận xét của Giáo viên..." style={inpStyle} />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button type="button" onClick={() => setGradingRow(null)} style={{ padding: '8px 14px', borderRadius: '8px', border: 'none', backgroundColor: '#64748b', color: '#ffffff', cursor: 'pointer' }}>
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
  );
}

const inpStyle = { width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' };
const statCard = { backgroundColor: '#ffffff', borderRadius: '14px', padding: '14px 16px', border: '1px solid #e2e8f0' };
