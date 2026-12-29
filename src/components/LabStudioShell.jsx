import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ArrowLeft, BookOpen, CheckCircle2, ClipboardList, Trash2, Award, Sparkles } from 'lucide-react';
import { fetchVlabExperiments, fetchVlabResults, submitVlabResult, gradeVlabResult } from '../services/virtualLabService';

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
  children
}) {
  const [workspace, setWorkspace] = useState('lab'); // 'lab' | 'records'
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
  const stageRef = useRef(null);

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
      gsap.fromTo(stageRef.current, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' });
    }
  }, [workspace]);

  const currentLesson = lessons.find(l => l.id === selectedLessonId) || lessons[0] || null;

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
      await submitVlabResult({
        experiment_id: currentLesson?.id || null,
        subject_code: primarySubjectCode,
        experiment_title: currentLesson?.title || title,
        student_name: studentName,
        student_class: studentClass,
        parameters: buildParameters ? buildParameters() : {},
        measured_data: measuredPoints,
        student_conclusion: conclusion
      });
      await loadData();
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
      alert('Đã lưu điểm và nhận xét lên Database!');
    } catch (err) {
      alert('Lỗi lưu điểm: ' + err.message);
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f1f5f9', fontFamily: 'system-ui, -apple-system, sans-serif', color: '#0f172a' }}>
      <header style={{
        background: `linear-gradient(135deg, #0f172a 0%, ${accentColor} 100%)`,
        color: '#ffffff',
        padding: '14px 24px',
        boxShadow: '0 4px 20px rgba(15,23,42,0.16)',
        position: 'sticky',
        top: 0,
        zIndex: 50
      }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Link to="/phong-thi-nghiem-ao" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '7px 12px', borderRadius: '8px', backgroundColor: 'rgba(255,255,255,0.14)', color: '#ffffff', textDecoration: 'none', fontSize: '13px', fontWeight: '700' }}>
              <ArrowLeft size={16} /> Cổng Lab Ảo
            </Link>
            <div>
              <div style={{ fontSize: '18.5px', fontWeight: '900' }}>{title}</div>
              <div style={{ fontSize: '12px', color: '#e2e8f0' }}>{subtitle}</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              onClick={() => setWorkspace('lab')}
              style={{
                padding: '8px 14px',
                borderRadius: '10px',
                border: 'none',
                backgroundColor: workspace === 'lab' ? '#ffffff' : 'rgba(255,255,255,0.15)',
                color: workspace === 'lab' ? '#0f172a' : '#ffffff',
                fontWeight: '800',
                fontSize: '13px',
                cursor: 'pointer'
              }}
            >
              🔬 Khu Vực Thực Hành 3D
            </button>
            <button
              type="button"
              onClick={() => setWorkspace('records')}
              style={{
                padding: '8px 14px',
                borderRadius: '10px',
                border: 'none',
                backgroundColor: workspace === 'records' ? '#f59e0b' : 'rgba(255,255,255,0.15)',
                color: workspace === 'records' ? '#0f172a' : '#ffffff',
                fontWeight: '800',
                fontSize: '13px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <ClipboardList size={15} /> Sổ Kết Quả ({results.length})
            </button>
          </div>
        </div>
      </header>

      <main ref={stageRef} style={{ maxWidth: '1400px', margin: '0 auto', padding: '20px' }}>
        {workspace === 'lab' ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(270px, 315px) 1fr', gap: '20px', alignItems: 'start' }}>
            <aside style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '16px', border: '1px solid #e2e8f0', boxShadow: '0 4px 16px rgba(15,23,42,0.05)' }}>
              <h3 style={{ margin: '0 0 10px 0', fontSize: '15px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <BookOpen size={17} color={accentColor} /> Bài Thí Nghiệm ({lessons.length})
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {lessons.map(l => {
                  const active = currentLesson?.id === l.id;
                  return (
                    <div
                      key={l.id}
                      onClick={() => {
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
                    {(currentLesson.steps || []).map((s, idx) => <li key={idx}>{s}</li>)}
                  </ol>
                </div>
              )}
            </aside>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', minWidth: 0 }}>
              {children}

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
                              <button type="button" onClick={() => onRemoveMeasuredPoint && onRemoveMeasuredPoint(pt.id)} style={{ border: 'none', background: 'transparent', color: '#ef4444', cursor: 'pointer' }}>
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
                  <input value={studentName} onChange={e => setStudentName(e.target.value)} placeholder="Họ và tên học sinh (*)" style={inpStyle} required />
                  <input value={studentClass} onChange={e => setStudentClass(e.target.value)} placeholder="Lớp (*) VD: 11A01" style={inpStyle} required />
                  <textarea value={conclusion} onChange={e => setConclusion(e.target.value)} rows={2} placeholder="Nhận xét / Kết luận rút ra từ thí nghiệm..." style={{ ...inpStyle, gridColumn: '1 / -1' }} />
                  <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end' }}>
                    <button type="submit" disabled={submitting} style={{ padding: '9px 20px', borderRadius: '10px', border: 'none', backgroundColor: '#16a34a', color: '#ffffff', fontWeight: '800', fontSize: '13.5px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <CheckCircle2 size={17} /> {submitting ? 'Đang lưu...' : 'Nộp Kết Quả Lên Database'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        ) : (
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
                    <th style={{ padding: '10px' }}>Điểm GV</th>
                    <th style={{ padding: '10px', textAlign: 'right' }}>Chấm bài</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map(r => (
                    <tr key={r.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '10px', fontWeight: 'bold' }}>{r.student_name}</td>
                      <td style={{ padding: '10px', fontWeight: 'bold', color: '#be123c' }}>{r.student_class}</td>
                      <td style={{ padding: '10px' }}>{r.experiment_title}</td>
                      <td style={{ padding: '10px' }}>{(r.measured_data || []).length} mẫu</td>
                      <td style={{ padding: '10px', fontWeight: 'bold', color: '#16a34a' }}>{r.teacher_score ?? 'Chưa chấm'}</td>
                      <td style={{ padding: '10px', textAlign: 'right' }}>
                        <button type="button" onClick={() => { setGradingRow(r); setGradeScore(r.teacher_score ?? ''); setGradeComment(r.teacher_comment || ''); }} style={{ padding: '5px 10px', borderRadius: '6px', border: '1px solid #0284c7', backgroundColor: '#e0f2fe', color: '#0369a1', fontWeight: 'bold', cursor: 'pointer' }}>
                          Chấm điểm
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {gradingRow && (
        <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15,23,42,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: '16px' }}>
          <div style={{ width: '100%', maxWidth: '480px', backgroundColor: '#ffffff', borderRadius: '16px', padding: '20px' }}>
            <h3 style={{ marginTop: 0 }}>Chấm điểm: {gradingRow.student_name} ({gradingRow.student_class})</h3>
            <p style={{ fontSize: '13px', color: '#334155' }}><b>Kết luận:</b> {gradingRow.student_conclusion || '(Không có)'}</p>
            <form onSubmit={handleSaveGrade} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <input type="number" step="0.5" min="0" max="10" value={gradeScore} onChange={e => setGradeScore(e.target.value)} placeholder="Điểm (0-10)" style={inpStyle} />
              <textarea value={gradeComment} onChange={e => setGradeComment(e.target.value)} rows={2} placeholder="Nhận xét của Giáo viên..." style={inpStyle} />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                <button type="button" onClick={() => setGradingRow(null)} style={{ padding: '8px 14px', borderRadius: '8px', border: 'none', backgroundColor: '#64748b', color: '#ffffff', cursor: 'pointer' }}>Đóng</button>
                <button type="submit" style={{ padding: '8px 14px', borderRadius: '8px', border: 'none', backgroundColor: '#16a34a', color: '#ffffff', fontWeight: 'bold', cursor: 'pointer' }}>Lưu điểm</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const inpStyle = { width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' };
