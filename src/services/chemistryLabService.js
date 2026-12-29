import { supabase, supabaseAdmin } from '../lib/supabase';

const LOCAL_LESSONS_KEY = 'cbq_chem_lessons_cache';
const LOCAL_EXPERIMENTS_KEY = 'cbq_chem_experiments_cache';
const LOCAL_INTERACTIONS_KEY = 'cbq_chem_interactions_cache';

const getDb = () => supabaseAdmin || supabase;

// ========================
// 1. SUPABASE CRUD + CACHE
// ========================

export const fetchChemistryLessons = async () => {
  try {
    const { data, error } = await getDb()
      .from('cbq_chemistry_lessons')
      .select('*')
      .order('created_at', { ascending: true });
    if (!error && Array.isArray(data) && data.length > 0) {
      localStorage.setItem(LOCAL_LESSONS_KEY, JSON.stringify(data));
      return data;
    }
  } catch (e) {
    console.warn('Fallback local lessons:', e);
  }
  try {
    const cached = localStorage.getItem(LOCAL_LESSONS_KEY);
    return cached ? JSON.parse(cached) : [];
  } catch {
    return [];
  }
};

export const createChemistryLesson = async (lesson) => {
  const payload = {
    title: lesson.title,
    grade_level: lesson.grade_level || 'Lớp 11',
    topic: lesson.topic || 'Thực hành Hóa học',
    experiment_type: lesson.experiment_type || 'titration',
    objective: lesson.objective || '',
    theory_summary: lesson.theory_summary || '',
    steps: Array.isArray(lesson.steps) ? lesson.steps : [],
    quiz_questions: Array.isArray(lesson.quiz_questions) ? lesson.quiz_questions : [],
    default_config: lesson.default_config || {},
    created_by: lesson.created_by || 'Giáo viên Hóa học',
    is_published: true
  };

  const { data, error } = await getDb()
    .from('cbq_chemistry_lessons')
    .insert([payload])
    .select()
    .single();
  if (error) throw error;
  return data;
};

export const deleteChemistryLesson = async (lessonId) => {
  const { error } = await getDb()
    .from('cbq_chemistry_lessons')
    .delete()
    .eq('id', lessonId);
  if (error) throw error;
};

export const fetchChemistryExperiments = async () => {
  try {
    const { data, error } = await getDb()
      .from('cbq_chemistry_experiments')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200);
    if (!error && Array.isArray(data)) {
      localStorage.setItem(LOCAL_EXPERIMENTS_KEY, JSON.stringify(data));
      return data;
    }
  } catch (e) {
    console.warn('Fallback local experiments:', e);
  }
  try {
    const cached = localStorage.getItem(LOCAL_EXPERIMENTS_KEY);
    return cached ? JSON.parse(cached) : [];
  } catch {
    return [];
  }
};

export const submitChemistryExperiment = async (exp) => {
  const payload = {
    lesson_id: exp.lesson_id || null,
    lesson_title: exp.lesson_title || 'Thí nghiệm Hóa học tự do',
    student_name: String(exp.student_name || '').trim(),
    student_class: String(exp.student_class || '').trim().toUpperCase(),
    experiment_type: exp.experiment_type || 'titration',
    parameters: exp.parameters || {},
    measured_data: Array.isArray(exp.measured_data) ? exp.measured_data : [],
    student_conclusion: exp.student_conclusion || '',
    quiz_answers: exp.quiz_answers || {},
    quiz_score: exp.quiz_score ?? null,
    status: 'submitted'
  };

  const { data, error } = await getDb()
    .from('cbq_chemistry_experiments')
    .insert([payload])
    .select()
    .single();
  if (error) throw error;
  return data;
};

export const gradeChemistryExperiment = async (id, teacherScore, teacherComment) => {
  const { data, error } = await getDb()
    .from('cbq_chemistry_experiments')
    .update({
      teacher_score: teacherScore === '' || teacherScore === null ? null : Number(teacherScore),
      teacher_comment: teacherComment || '',
      status: 'graded'
    })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
};

export const logChemistryInteraction = async ({ sessionId, lessonId, studentName, studentClass, actionType, actionDetail }) => {
  const payload = {
    session_id: sessionId || 'anon-session',
    lesson_id: lessonId || null,
    student_name: studentName || 'Học sinh thực hành',
    student_class: studentClass || '',
    action_type: actionType,
    action_detail: actionDetail || {}
  };

  try {
    const cached = JSON.parse(localStorage.getItem(LOCAL_INTERACTIONS_KEY) || '[]');
    cached.unshift({ ...payload, created_at: new Date().toISOString() });
    localStorage.setItem(LOCAL_INTERACTIONS_KEY, JSON.stringify(cached.slice(0, 100)));
  } catch {}

  try {
    await getDb().from('cbq_chemistry_interactions').insert([payload]);
  } catch (e) {
    console.warn('Interaction log error:', e);
  }
};

export const fetchChemistryInteractions = async (limitCount = 120) => {
  try {
    const { data, error } = await getDb()
      .from('cbq_chemistry_interactions')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limitCount);
    if (!error && Array.isArray(data)) return data;
  } catch {}
  try {
    return JSON.parse(localStorage.getItem(LOCAL_INTERACTIONS_KEY) || '[]');
  } catch {
    return [];
  }
};

// ========================
// 2. TÍNH TOÁN CHUẨN ĐỘ pH
// ========================

export const calculateTitrationPH = ({ analyte, analyteConc, analyteVol, titrant, titrantConc, addedVol }) => {
  const Va = Number(analyteVol) || 20;
  const Ca = Number(analyteConc) || 0.1;
  const Vb = Number(addedVol) || 0;
  const Cb = Number(titrantConc) || 0.1;
  const totalV = Va + Vb;
  if (totalV <= 0) return 7.0;

  const isAnalyteBase = analyte === 'NaOH';
  const isTitrantAcid = titrant === 'HCl';

  // Chuẩn độ Bazơ mạnh (NaOH) bằng Axit mạnh (HCl)
  if (isAnalyteBase && isTitrantAcid) {
    const molesOH = Ca * Va;
    const molesH = Cb * Vb;
    const diff = molesOH - molesH;
    if (Math.abs(diff) < 1e-7) return 7.0;
    if (diff > 0) {
      const pOH = -Math.log10(diff / totalV);
      return Math.min(14, Math.max(0, Number((14 - pOH).toFixed(2))));
    }
    const pH = -Math.log10((-diff) / totalV);
    return Math.min(14, Math.max(0, Number(pH.toFixed(2))));
  }

  // Chuẩn độ Axit (HCl hoặc CH3COOH) bằng Bazơ mạnh (NaOH / KOH)
  const molesAcid = Ca * Va;
  const molesBase = Cb * Vb;

  if (analyte === 'HCl') {
    const diff = molesAcid - molesBase;
    if (Math.abs(diff) < 1e-7) return 7.0;
    if (diff > 0) {
      const pH = -Math.log10(diff / totalV);
      return Math.min(14, Math.max(0, Number(pH.toFixed(2))));
    }
    const pOH = -Math.log10((-diff) / totalV);
    return Math.min(14, Math.max(0, Number((14 - pOH).toFixed(2))));
  }

  // Axit yếu CH3COOH (Ka = 1.8e-5) + Bazơ mạnh
  const Ka = 1.8e-5;
  const Kw = 1e-14;
  if (Vb === 0) {
    const h = Math.sqrt(Ka * Ca);
    return Number((-Math.log10(h)).toFixed(2));
  }
  const diff = molesAcid - molesBase;
  if (diff > 1e-5) {
    // Vùng đệm: Henderson-Hasselbalch
    const pKa = -Math.log10(Ka);
    const pH = pKa + Math.log10(molesBase / diff);
    return Math.min(14, Math.max(0, Number(pH.toFixed(2))));
  }
  if (Math.abs(diff) <= 1e-5) {
    // Điểm tương đương: muối CH3COONa thủy phân
    const Csalt = molesAcid / totalV;
    const Kb = Kw / Ka;
    const oh = Math.sqrt(Kb * Csalt);
    const pOH = -Math.log10(oh);
    return Number((14 - pOH).toFixed(2));
  }
  // Dư bazơ mạnh
  const excessOH = (-diff) / totalV;
  const pOH = -Math.log10(excessOH);
  return Math.min(14, Math.max(0, Number((14 - pOH).toFixed(2))));
};

export const getIndicatorColor = (indicator, pH) => {
  if (indicator === 'phenolphthalein') {
    if (pH < 8.0) return { bg: 'rgba(224, 242, 254, 0.45)', label: 'Không màu', text: '#0369a1' };
    if (pH < 8.8) return { bg: 'rgba(251, 207, 232, 0.65)', label: 'Hồng nhạt (Gần ĐTĐ)', text: '#be185d' };
    return { bg: 'rgba(236, 72, 153, 0.72)', label: 'Hồng cánh sen đậm', text: '#9d174d' };
  }
  if (indicator === 'litmus') {
    if (pH < 5.5) return { bg: 'rgba(239, 68, 68, 0.62)', label: 'Đỏ (Môi trường Axit)', text: '#b91c1c' };
    if (pH <= 8.0) return { bg: 'rgba(139, 92, 246, 0.55)', label: 'Tím (Trung tính)', text: '#6d28d9' };
    return { bg: 'rgba(37, 99, 235, 0.65)', label: 'Xanh lam (Môi trường Kiềm)', text: '#1d4ed8' };
  }
  // methyl_orange
  if (pH < 3.1) return { bg: 'rgba(239, 68, 68, 0.68)', label: 'Đỏ', text: '#b91c1c' };
  if (pH <= 4.4) return { bg: 'rgba(249, 115, 22, 0.68)', label: 'Cam', text: '#c2410c' };
  return { bg: 'rgba(250, 204, 21, 0.72)', label: 'Vàng', text: '#a16207' };
};

// ========================
// 3. KHO HÓA CHẤT & PHẢN ỨNG
// ========================

export const CHEMICAL_REAGENTS = [
  { id: 'CuSO4', formula: 'CuSO₄', name: 'Đồng(II) sunfat', color: 'rgba(14, 165, 233, 0.55)', state: 'Dung dịch xanh lam' },
  { id: 'NaOH', formula: 'NaOH', name: 'Natri hiđroxit', color: 'rgba(226, 232, 240, 0.45)', state: 'Dung dịch không màu' },
  { id: 'FeCl3', formula: 'FeCl₃', name: 'Sắt(III) clorua', color: 'rgba(245, 158, 11, 0.62)', state: 'Dung dịch vàng nâu' },
  { id: 'BaCl2', formula: 'BaCl₂', name: 'Bari clorua', color: 'rgba(226, 232, 240, 0.45)', state: 'Dung dịch không màu' },
  { id: 'H2SO4', formula: 'H₂SO₄', name: 'Axit sunfuric loãng', color: 'rgba(226, 232, 240, 0.45)', state: 'Dung dịch không màu' },
  { id: 'AgNO3', formula: 'AgNO₃', name: 'Bạc nitrat', color: 'rgba(226, 232, 240, 0.45)', state: 'Dung dịch không màu' },
  { id: 'HCl', formula: 'HCl', name: 'Axit clohiđric', color: 'rgba(226, 232, 240, 0.45)', state: 'Dung dịch không màu' },
  { id: 'Zn', formula: 'Zn', name: 'Kẽm kim loại', color: 'rgba(148, 163, 184, 0.9)', state: 'Kim loại màu xám bạc' },
  { id: 'Fe', formula: 'Fe', name: 'Đinh sắt', color: 'rgba(100, 116, 139, 0.95)', state: 'Kim loại màu trắng xám' },
  { id: 'CaCO3', formula: 'CaCO₃', name: 'Đá vôi (Canxi cacbonat)', color: 'rgba(248, 250, 252, 0.95)', state: 'Chất rắn màu trắng' },
  { id: 'Phenolphthalein', formula: 'PP', name: 'Phenolphtalein', color: 'rgba(226, 232, 240, 0.4)', state: 'Chất chỉ thị không màu' }
];

const REACTION_DB = [
  {
    pair: ['CuSO4', 'NaOH'],
    equation: 'CuSO₄ + 2NaOH → Cu(OH)₂↓ + Na₂SO₄',
    ionicEquation: 'Cu²⁺ + 2OH⁻ → Cu(OH)₂↓',
    liquidColor: 'rgba(224, 242, 254, 0.45)',
    precipitateColor: '#0284c7',
    gas: null,
    heat: false,
    phenomenon: 'Xuất hiện kết tủa keo màu xanh lam Cu(OH)₂ lắng xuống đáy ống nghiệm.',
    explanation: 'Ion Cu²⁺ kết hợp với ion OH⁻ tạo hiđroxit không tan màu xanh lam đặc trưng.'
  },
  {
    pair: ['FeCl3', 'NaOH'],
    equation: 'FeCl₃ + 3NaOH → Fe(OH)₃↓ + 3NaCl',
    ionicEquation: 'Fe³⁺ + 3OH⁻ → Fe(OH)₃↓',
    liquidColor: 'rgba(254, 243, 199, 0.45)',
    precipitateColor: '#9a3412',
    gas: null,
    heat: false,
    phenomenon: 'Xuất hiện kết tủa màu nâu đỏ Fe(OH)₃ rất rõ rệt.',
    explanation: 'Ion Fe³⁺ phản ứng với OH⁻ tạo kết tủa sắt(III) hiđroxit màu nâu đỏ.'
  },
  {
    pair: ['BaCl2', 'H2SO4'],
    equation: 'BaCl₂ + H₂SO₄ → BaSO₄↓ + 2HCl',
    ionicEquation: 'Ba²⁺ + SO₄²⁻ → BaSO₄↓',
    liquidColor: 'rgba(241, 245, 249, 0.55)',
    precipitateColor: '#ffffff',
    gas: null,
    heat: false,
    phenomenon: 'Xuất hiện ngay kết tủa trắng mịn BaSO₄ không tan trong axit.',
    explanation: 'Đây là phản ứng đặc trưng dùng để nhận biết gốc sunfat (SO₄²⁻) hoặc ion Ba²⁺.'
  },
  {
    pair: ['BaCl2', 'CuSO4'],
    equation: 'BaCl₂ + CuSO₄ → BaSO₄↓ + CuCl₂',
    ionicEquation: 'Ba²⁺ + SO₄²⁻ → BaSO₄↓',
    liquidColor: 'rgba(16, 185, 129, 0.45)',
    precipitateColor: '#ffffff',
    gas: null,
    heat: false,
    phenomenon: 'Xuất hiện kết tủa trắng BaSO₄, dung dịch chuyển sang màu xanh lục nhạt của CuCl₂.',
    explanation: 'Ion Ba²⁺ kết hợp SO₄²⁻ tạo kết tủa trắng bền.'
  },
  {
    pair: ['AgNO3', 'HCl'],
    equation: 'AgNO₃ + HCl → AgCl↓ + HNO₃',
    ionicEquation: 'Ag⁺ + Cl⁻ → AgCl↓',
    liquidColor: 'rgba(241, 245, 249, 0.5)',
    precipitateColor: '#f8fafc',
    gas: null,
    heat: false,
    phenomenon: 'Xuất hiện kết tủa trắng vón cục AgCl.',
    explanation: 'Phản ứng đặc trưng nhận biết ion Cl⁻ trong dung dịch axit và muối clorua.'
  },
  {
    pair: ['AgNO3', 'BaCl2'],
    equation: '2AgNO₃ + BaCl₂ → 2AgCl↓ + Ba(NO₃)₂',
    ionicEquation: 'Ag⁺ + Cl⁻ → AgCl↓',
    liquidColor: 'rgba(241, 245, 249, 0.5)',
    precipitateColor: '#f8fafc',
    gas: null,
    heat: false,
    phenomenon: 'Xuất hiện kết tủa trắng AgCl lắng xuống đáy.',
    explanation: 'Ion Ag⁺ kết hợp với ion Cl⁻ tạo muối bạc clorua không tan.'
  },
  {
    pair: ['AgNO3', 'FeCl3'],
    equation: '3AgNO₃ + FeCl₃ → 3AgCl↓ + Fe(NO₃)₃',
    ionicEquation: 'Ag⁺ + Cl⁻ → AgCl↓',
    liquidColor: 'rgba(254, 240, 138, 0.45)',
    precipitateColor: '#f8fafc',
    gas: null,
    heat: false,
    phenomenon: 'Xuất hiện kết tủa trắng AgCl, dung dịch nhạt màu dần.',
    explanation: 'Cl⁻ tách ra dưới dạng kết tủa AgCl trắng.'
  },
  {
    pair: ['Zn', 'HCl'],
    equation: 'Zn + 2HCl → ZnCl₂ + H₂↑',
    ionicEquation: 'Zn + 2H⁺ → Zn²⁺ + H₂↑',
    liquidColor: 'rgba(226, 232, 240, 0.45)',
    precipitateColor: null,
    gas: 'H₂',
    heat: true,
    phenomenon: 'Kẽm tan dần, bọt khí hiđro (H₂) không màu thoát ra mạnh mẽ, ống nghiệm hơi ấm.',
    explanation: 'Zn đứng trước H trong dãy hoạt động hóa học nên khử được H⁺ thành khí H₂.'
  },
  {
    pair: ['Zn', 'H2SO4'],
    equation: 'Zn + H₂SO₄ → ZnSO₄ + H₂↑',
    ionicEquation: 'Zn + 2H⁺ → Zn²⁺ + H₂↑',
    liquidColor: 'rgba(226, 232, 240, 0.45)',
    precipitateColor: null,
    gas: 'H₂',
    heat: true,
    phenomenon: 'Kẽm tan dần kèm bọt khí H₂ sủi lên liên tục.',
    explanation: 'Phản ứng oxi hóa - khử giải phóng khí hiđro.'
  },
  {
    pair: ['Fe', 'HCl'],
    equation: 'Fe + 2HCl → FeCl₂ + H₂↑',
    ionicEquation: 'Fe + 2H⁺ → Fe²⁺ + H₂↑',
    liquidColor: 'rgba(134, 239, 172, 0.42)',
    precipitateColor: null,
    gas: 'H₂',
    heat: false,
    phenomenon: 'Đinh sắt tan dần, bọt khí H₂ thoát ra, dung dịch chuyển sang màu xanh lục nhạt (Fe²⁺).',
    explanation: 'Sắt tác dụng với axit loãng chỉ tạo muối sắt(II).'
  },
  {
    pair: ['Fe', 'CuSO4'],
    equation: 'Fe + CuSO₄ → FeSO₄ + Cu↓',
    ionicEquation: 'Fe + Cu²⁺ → Fe²⁺ + Cu↓',
    liquidColor: 'rgba(134, 239, 172, 0.45)',
    precipitateColor: '#b45309',
    gas: null,
    heat: false,
    phenomenon: 'Có lớp kim loại đồng màu đỏ bám ngoài đinh sắt, màu xanh lam của dung dịch CuSO₄ nhạt dần chuyển xanh lục nhạt.',
    explanation: 'Fe hoạt động hóa học mạnh hơn Cu nên đẩy được Cu ra khỏi dung dịch muối.'
  },
  {
    pair: ['CaCO3', 'HCl'],
    equation: 'CaCO₃ + 2HCl → CaCl₂ + CO₂↑ + H₂O',
    ionicEquation: 'CaCO₃ + 2H⁺ → Ca²⁺ + CO₂↑ + H₂O',
    liquidColor: 'rgba(226, 232, 240, 0.45)',
    precipitateColor: null,
    gas: 'CO₂',
    heat: false,
    phenomenon: 'Đá vôi tan dần, sủi bọt khí CO₂ không màu rất mạnh.',
    explanation: 'Axit mạnh đẩy axit yếu H₂CO₃ (phân hủy thành CO₂ + H₂O) ra khỏi muối cacbonat.'
  },
  {
    pair: ['NaOH', 'Phenolphthalein'],
    equation: 'NaOH + Phenolphtalein → Dung dịch màu hồng cánh sen',
    ionicEquation: 'OH⁻ làm chất chỉ thị chuyển dạng bazơ màu hồng',
    liquidColor: 'rgba(236, 72, 153, 0.72)',
    precipitateColor: null,
    gas: null,
    heat: false,
    phenomenon: 'Dung dịch lập tức chuyển sang màu hồng cánh sen đậm đặc trưng của môi trường kiềm.',
    explanation: 'Phenolphtalein là chất chỉ thị nhận biết bazơ tan (pH ≥ 8.2).'
  }
];

export const simulateChemicalReaction = (chemA, chemB, isHeated = false) => {
  if (!chemA || !chemB || chemA === chemB) {
    return {
      reacted: false,
      equation: 'Chưa trộn 2 chất khác nhau',
      ionicEquation: '',
      liquidColor: 'rgba(224, 242, 254, 0.4)',
      precipitateColor: null,
      gas: null,
      phenomenon: 'Vui lòng chọn 2 hóa chất khác nhau để tiến hành phản ứng.',
      explanation: ''
    };
  }
  const found = REACTION_DB.find(
    r => (r.pair[0] === chemA && r.pair[1] === chemB) || (r.pair[1] === chemA && r.pair[0] === chemB)
  );
  if (found) {
    return {
      reacted: true,
      ...found,
      phenomenon: isHeated ? `${found.phenomenon} (Đun nóng làm tốc độ phản ứng tăng nhanh hơn).` : found.phenomenon
    };
  }
  return {
    reacted: false,
    equation: `${chemA} + ${chemB} → Không xảy ra phản ứng ở điều kiện thường`,
    ionicEquation: 'Không tạo chất kết tủa, chất khí hay chất điện li yếu',
    liquidColor: 'rgba(226, 232, 240, 0.45)',
    precipitateColor: null,
    gas: null,
    phenomenon: 'Không quan sát thấy kết tủa, sủi bọt khí hay đổi màu rõ rệt.',
    explanation: 'Cặp chất này không thỏa mãn điều kiện xảy ra phản ứng trao đổi ion hoặc oxi hóa - khử.'
  };
};

// ========================
// 4. BẢNG TUẦN HOÀN (36 NGUYÊN TỐ ĐẦU)
// ========================

export const PERIODIC_ELEMENTS = [
  { z: 1, symbol: 'H', name: 'Hiđro', mass: '1.008', group: 'Phi kim', period: 1, config: '1s¹', shells: [1], en: '2.20', ox: '+1, -1', color: '#38bdf8' },
  { z: 2, symbol: 'He', name: 'Heli', mass: '4.003', group: 'Khí hiếm', period: 1, config: '1s²', shells: [2], en: '—', ox: '0', color: '#a855f7' },
  { z: 3, symbol: 'Li', name: 'Liti', mass: '6.94', group: 'Kim loại kiềm', period: 2, config: '[He] 2s¹', shells: [2, 1], en: '0.98', ox: '+1', color: '#ef4444' },
  { z: 4, symbol: 'Be', name: 'Beri', mass: '9.012', group: 'Kim loại kiềm thổ', period: 2, config: '[He] 2s²', shells: [2, 2], en: '1.57', ox: '+2', color: '#f97316' },
  { z: 5, symbol: 'B', name: 'Bo', mass: '10.81', group: 'Á kim', period: 2, config: '[He] 2s² 2p¹', shells: [2, 3], en: '2.04', ox: '+3', color: '#14b8a6' },
  { z: 6, symbol: 'C', name: 'Cacbon', mass: '12.01', group: 'Phi kim', period: 2, config: '[He] 2s² 2p²', shells: [2, 4], en: '2.55', ox: '-4..+4', color: '#38bdf8' },
  { z: 7, symbol: 'N', name: 'Nitơ', mass: '14.01', group: 'Phi kim', period: 2, config: '[He] 2s² 2p³', shells: [2, 5], en: '3.04', ox: '-3..+5', color: '#38bdf8' },
  { z: 8, symbol: 'O', name: 'Oxi', mass: '16.00', group: 'Phi kim', period: 2, config: '[He] 2s² 2p⁴', shells: [2, 6], en: '3.44', ox: '-2', color: '#38bdf8' },
  { z: 9, symbol: 'F', name: 'Flo', mass: '19.00', group: 'Halogen', period: 2, config: '[He] 2s² 2p⁵', shells: [2, 7], en: '3.98', ox: '-1', color: '#eab308' },
  { z: 10, symbol: 'Ne', name: 'Neon', mass: '20.18', group: 'Khí hiếm', period: 2, config: '[He] 2s² 2p⁶', shells: [2, 8], en: '—', ox: '0', color: '#a855f7' },
  { z: 11, symbol: 'Na', name: 'Natri', mass: '22.99', group: 'Kim loại kiềm', period: 3, config: '[Ne] 3s¹', shells: [2, 8, 1], en: '0.93', ox: '+1', color: '#ef4444' },
  { z: 12, symbol: 'Mg', name: 'Magie', mass: '24.31', group: 'Kim loại kiềm thổ', period: 3, config: '[Ne] 3s²', shells: [2, 8, 2], en: '1.31', ox: '+2', color: '#f97316' },
  { z: 13, symbol: 'Al', name: 'Nhôm', mass: '26.98', group: 'Kim loại yếu', period: 3, config: '[Ne] 3s² 3p¹', shells: [2, 8, 3], en: '1.61', ox: '+3', color: '#22c55e' },
  { z: 14, symbol: 'Si', name: 'Silic', mass: '28.09', group: 'Á kim', period: 3, config: '[Ne] 3s² 3p²', shells: [2, 8, 4], en: '1.90', ox: '+4, -4', color: '#14b8a6' },
  { z: 15, symbol: 'P', name: 'Photpho', mass: '30.97', group: 'Phi kim', period: 3, config: '[Ne] 3s² 3p³', shells: [2, 8, 5], en: '2.19', ox: '-3, +3, +5', color: '#38bdf8' },
  { z: 16, symbol: 'S', name: 'Lưu huỳnh', mass: '32.06', group: 'Phi kim', period: 3, config: '[Ne] 3s² 3p⁴', shells: [2, 8, 6], en: '2.58', ox: '-2, +4, +6', color: '#38bdf8' },
  { z: 17, symbol: 'Cl', name: 'Clo', mass: '35.45', group: 'Halogen', period: 3, config: '[Ne] 3s² 3p⁵', shells: [2, 8, 7], en: '3.16', ox: '-1..+7', color: '#eab308' },
  { z: 18, symbol: 'Ar', name: 'Argon', mass: '39.95', group: 'Khí hiếm', period: 3, config: '[Ne] 3s² 3p⁶', shells: [2, 8, 8], en: '—', ox: '0', color: '#a855f7' },
  { z: 19, symbol: 'K', name: 'Kali', mass: '39.10', group: 'Kim loại kiềm', period: 4, config: '[Ar] 4s¹', shells: [2, 8, 8, 1], en: '0.82', ox: '+1', color: '#ef4444' },
  { z: 20, symbol: 'Ca', name: 'Canxi', mass: '40.08', group: 'Kim loại kiềm thổ', period: 4, config: '[Ar] 4s²', shells: [2, 8, 8, 2], en: '1.00', ox: '+2', color: '#f97316' },
  { z: 24, symbol: 'Cr', name: 'Crom', mass: '52.00', group: 'Kim loại chuyển tiếp', period: 4, config: '[Ar] 3d⁵ 4s¹', shells: [2, 8, 13, 1], en: '1.66', ox: '+2, +3, +6', color: '#6366f1' },
  { z: 25, symbol: 'Mn', name: 'Mangan', mass: '54.94', group: 'Kim loại chuyển tiếp', period: 4, config: '[Ar] 3d⁵ 4s²', shells: [2, 8, 13, 2], en: '1.55', ox: '+2, +4, +7', color: '#6366f1' },
  { z: 26, symbol: 'Fe', name: 'Sắt', mass: '55.85', group: 'Kim loại chuyển tiếp', period: 4, config: '[Ar] 3d⁶ 4s²', shells: [2, 8, 14, 2], en: '1.83', ox: '+2, +3', color: '#6366f1' },
  { z: 29, symbol: 'Cu', name: 'Đồng', mass: '63.55', group: 'Kim loại chuyển tiếp', period: 4, config: '[Ar] 3d¹⁰ 4s¹', shells: [2, 8, 18, 1], en: '1.90', ox: '+1, +2', color: '#6366f1' },
  { z: 30, symbol: 'Zn', name: 'Kẽm', mass: '65.38', group: 'Kim loại chuyển tiếp', period: 4, config: '[Ar] 3d¹⁰ 4s²', shells: [2, 8, 18, 2], en: '1.65', ox: '+2', color: '#6366f1' },
  { z: 35, symbol: 'Br', name: 'Brom', mass: '79.90', group: 'Halogen', period: 4, config: '[Ar] 3d¹⁰ 4s² 4p⁵', shells: [2, 8, 18, 7], en: '2.96', ox: '-1..+5', color: '#eab308' },
  { z: 36, symbol: 'Kr', name: 'Kripton', mass: '83.80', group: 'Khí hiếm', period: 4, config: '[Ar] 3d¹⁰ 4s² 4p⁶', shells: [2, 8, 18, 8], en: '3.00', ox: '0', color: '#a855f7' }
];

// ========================
// 5. THÍ NGHIỆM KIM LOẠI KIỀM & THỬ MÀU NGỌN LỬA (ASTRA-STYLE)
// ========================

export const FLAME_METALS = [
  {
    id: 'Li', symbol: 'Li', name: 'Liti', group: 'Kim loại kiềm',
    flameColor: '#e11d48', flameName: 'Đỏ son',
    waterReacts: true, speed: 'Chậm vừa', gasVol: 18, deltaTemp: 14.5,
    equation: '2Li + 2H₂O → 2LiOH + H₂↑',
    about: 'Kim loại kiềm nhẹ nhất, nổi trên mặt nước, phản ứng êm dịu giải phóng khí H₂ và tạo dung dịch kiềm LiOH.',
    happened: 'Mẩu Liti nổi trên mặt nước, di chuyển chậm và sủi bọt khí H₂; nhiệt độ nước tăng lên. Đốt trên ngọn lửa Bunsen cho màu đỏ son rực rỡ.'
  },
  {
    id: 'Na', symbol: 'Na', name: 'Natri', group: 'Kim loại kiềm',
    flameColor: '#facc15', flameName: 'Vàng rực',
    waterReacts: true, speed: 'Nhanh mạnh', gasVol: 32, deltaTemp: 28.0,
    equation: '2Na + 2H₂O → 2NaOH + H₂↑',
    about: 'Kim loại kiềm mềm, cắt được bằng dao, bảo quản ngâm trong dầu hỏa. Phản ứng tỏa nhiệt mạnh với nước.',
    happened: 'Mẩu Natri nóng chảy thành giọt tròn màu trắng bạc, chạy nhanh trên mặt nước, sủi bọt khí H₂ mạnh mẽ và tỏa nhiệt làm nước nóng lên rõ rệt. Ngọn lửa cháy màu vàng rực đặc trưng.'
  },
  {
    id: 'K', symbol: 'K', name: 'Kali', group: 'Kim loại kiềm',
    flameColor: '#c084fc', flameName: 'Tím hoa cà',
    waterReacts: true, speed: 'Rất mãnh liệt', gasVol: 45, deltaTemp: 41.5,
    equation: '2K + 2H₂O → 2KOH + H₂↑',
    about: 'Hoạt động hóa học mạnh hơn Natri, phản ứng với nước tỏa nhiệt đủ làm khí H₂ tự bốc cháy.',
    happened: 'Kali phản ứng mãnh liệt ngay khi chạm nước, giải phóng lượng lớn khí H₂ và tự bốc cháy kèm ngọn lửa màu tím hoa cà đặc trưng!'
  },
  {
    id: 'Ca', symbol: 'Ca', name: 'Canxi', group: 'Kiềm thổ',
    flameColor: '#fb923c', flameName: 'Đỏ cam',
    waterReacts: true, speed: 'Trung bình', gasVol: 24, deltaTemp: 18.0,
    equation: 'Ca + 2H₂O → Ca(OH)₂↓ + H₂↑',
    about: 'Kim loại kiềm thổ, phản ứng với nước ở nhiệt độ thường tạo vẩn đục trắng Ca(OH)₂ ít tan.',
    happened: 'Mẩu Canxi chìm xuống rồi nổi theo bọt khí H₂, dung dịch dần hóa đục trắng do tạo thành Ca(OH)₂ ít tan. Thử màu ngọn lửa cho màu đỏ cam.'
  },
  {
    id: 'Mg', symbol: 'Mg', name: 'Magie', group: 'Kiềm thổ',
    flameColor: '#f8fafc', flameName: 'Trắng chói',
    waterReacts: false, speed: 'Rất chậm (cần đun nóng)', gasVol: 6, deltaTemp: 4.0,
    equation: 'Mg + 2H₂O (nóng) → Mg(OH)₂ + H₂↑',
    about: 'Ở nhiệt độ thường hầu như không tác dụng với nước lạnh; phản ứng rõ hơn khi đun nóng.',
    happened: 'Khi chưa đun nóng hầu như không thấy bọt khí. Khi bật đèn đốt đun nóng ống nghiệm, xuất hiện bọt khí H₂ nhỏ bám quanh dải Magie.'
  },
  {
    id: 'Cu', symbol: 'Cu', name: 'Đồng', group: 'Khác',
    flameColor: '#10b981', flameName: 'Xanh lục',
    waterReacts: false, speed: 'Không phản ứng', gasVol: 0, deltaTemp: 0,
    equation: 'Cu + H₂O → Không xảy ra phản ứng',
    about: 'Kim loại đứng sau Hiđro trong dãy hoạt động hóa học, không phản ứng với nước kể cả khi đun nóng.',
    happened: 'Mẩu Đồng chìm xuống đáy ống nghiệm, không có khí thoát ra. Khi đưa vào ngọn lửa đèn đốt Bunsen cho ánh lửa màu xanh lục.'
  }
];

// ========================
// 6. MÔ HÌNH PHÂN TỬ 3D
// ========================

export const MOLECULES_3D = {
  'H₂O': {
    name: 'Nước (H₂O)',
    geometry: 'Gấp khúc (104.5°)',
    atoms: [
      { el: 'O', color: '#ef4444', r: 0.44, pos: [0, 0.25, 0] },
      { el: 'H', color: '#f8fafc', r: 0.28, pos: [-0.82, -0.35, 0] },
      { el: 'H', color: '#f8fafc', r: 0.28, pos: [0.82, -0.35, 0] }
    ],
    bonds: [[0, 1, 1], [0, 2, 1]]
  },
  'CO₂': {
    name: 'Cacbon đioxit (CO₂)',
    geometry: 'Thẳng hàng (180°)',
    atoms: [
      { el: 'C', color: '#334155', r: 0.44, pos: [0, 0, 0] },
      { el: 'O', color: '#ef4444', r: 0.42, pos: [-1.25, 0, 0] },
      { el: 'O', color: '#ef4444', r: 0.42, pos: [1.25, 0, 0] }
    ],
    bonds: [[0, 1, 2], [0, 2, 2]]
  },
  'CH₄': {
    name: 'Metan (CH₄)',
    geometry: 'Tứ diện đều (109.5°)',
    atoms: [
      { el: 'C', color: '#334155', r: 0.46, pos: [0, 0, 0] },
      { el: 'H', color: '#f8fafc', r: 0.28, pos: [0, 1.05, 0] },
      { el: 'H', color: '#f8fafc', r: 0.28, pos: [0.99, -0.35, 0] },
      { el: 'H', color: '#f8fafc', r: 0.28, pos: [-0.5, -0.35, 0.86] },
      { el: 'H', color: '#f8fafc', r: 0.28, pos: [-0.5, -0.35, -0.86] }
    ],
    bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]]
  },
  'NH₃': {
    name: 'Amoniac (NH₃)',
    geometry: 'Chóp tam giác (107°)',
    atoms: [
      { el: 'N', color: '#2563eb', r: 0.44, pos: [0, 0.35, 0] },
      { el: 'H', color: '#f8fafc', r: 0.28, pos: [0.92, -0.28, 0] },
      { el: 'H', color: '#f8fafc', r: 0.28, pos: [-0.46, -0.28, 0.8] },
      { el: 'H', color: '#f8fafc', r: 0.28, pos: [-0.46, -0.28, -0.8] }
    ],
    bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1]]
  },
  'H₂SO₄': {
    name: 'Axit sunfuric (H₂SO₄)',
    geometry: 'Tứ diện quanh tâm S',
    atoms: [
      { el: 'S', color: '#eab308', r: 0.52, pos: [0, 0, 0] },
      { el: 'O', color: '#ef4444', r: 0.40, pos: [0, 1.18, 0.55] },
      { el: 'O', color: '#ef4444', r: 0.40, pos: [0, -1.18, 0.55] },
      { el: 'O', color: '#ef4444', r: 0.40, pos: [-1.1, 0, -0.65] },
      { el: 'O', color: '#ef4444', r: 0.40, pos: [1.1, 0, -0.65] },
      { el: 'H', color: '#f8fafc', r: 0.26, pos: [-1.78, 0.45, -0.9] },
      { el: 'H', color: '#f8fafc', r: 0.26, pos: [1.78, -0.45, -0.9] }
    ],
    bonds: [[0, 1, 2], [0, 2, 2], [0, 3, 1], [0, 4, 1], [3, 5, 1], [4, 6, 1]]
  }
};
