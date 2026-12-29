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
  { id: 'CuSO4', formula: 'CuSO₄', name: 'Đồng(II) sunfat', color: 'rgba(14, 165, 233, 0.55)', state: 'Dung dịch xanh lam', category: 'Vô cơ' },
  { id: 'NaOH', formula: 'NaOH', name: 'Natri hiđroxit', color: 'rgba(226, 232, 240, 0.45)', state: 'Dung dịch không màu', category: 'Vô cơ' },
  { id: 'FeCl3', formula: 'FeCl₃', name: 'Sắt(III) clorua', color: 'rgba(245, 158, 11, 0.62)', state: 'Dung dịch vàng nâu', category: 'Vô cơ' },
  { id: 'FeSO4', formula: 'FeSO₄', name: 'Sắt(II) sunfat', color: 'rgba(134, 239, 172, 0.45)', state: 'Dung dịch xanh lục nhạt', category: 'Vô cơ' },
  { id: 'BaCl2', formula: 'BaCl₂', name: 'Bari clorua', color: 'rgba(226, 232, 240, 0.45)', state: 'Dung dịch không màu', category: 'Vô cơ' },
  { id: 'H2SO4', formula: 'H₂SO₄', name: 'Axit sunfuric loãng', color: 'rgba(226, 232, 240, 0.45)', state: 'Dung dịch không màu', category: 'Vô cơ' },
  { id: 'HNO3', formula: 'HNO₃ đặc', name: 'Axit nitric đặc', color: 'rgba(254, 249, 195, 0.45)', state: 'Dung dịch axit oxi hóa mạnh', category: 'Vô cơ' },
  { id: 'AgNO3', formula: 'AgNO₃', name: 'Bạc nitrat', color: 'rgba(226, 232, 240, 0.45)', state: 'Dung dịch không màu', category: 'Vô cơ' },
  { id: 'HCl', formula: 'HCl', name: 'Axit clohiđric', color: 'rgba(226, 232, 240, 0.45)', state: 'Dung dịch không màu', category: 'Vô cơ' },
  { id: 'NH3', formula: 'NH₃', name: 'Dung dịch Amoniac', color: 'rgba(224, 242, 254, 0.42)', state: 'Dung dịch mùi khai', category: 'Vô cơ' },
  { id: 'AlCl3', formula: 'AlCl₃', name: 'Nhôm clorua', color: 'rgba(226, 232, 240, 0.45)', state: 'Dung dịch không màu', category: 'Vô cơ' },
  { id: 'KMnO4', formula: 'KMnO₄', name: 'Thuốc tím (Kali pemanganat)', color: 'rgba(147, 51, 234, 0.72)', state: 'Dung dịch màu tím đậm', category: 'Vô cơ' },
  { id: 'KI', formula: 'KI', name: 'Kali iotua', color: 'rgba(226, 232, 240, 0.45)', state: 'Dung dịch không màu', category: 'Vô cơ' },
  { id: 'I2', formula: 'I₂', name: 'Dung dịch Iot', color: 'rgba(180, 83, 9, 0.65)', state: 'Dung dịch màu vàng nâu', category: 'Vô cơ' },
  { id: 'Al', formula: 'Al', name: 'Nhôm kim loại', color: 'rgba(203, 213, 225, 0.95)', state: 'Kim loại màu trắng bạc', category: 'Vô cơ' },
  { id: 'Zn', formula: 'Zn', name: 'Kẽm kim loại', color: 'rgba(148, 163, 184, 0.9)', state: 'Kim loại màu xám bạc', category: 'Vô cơ' },
  { id: 'Fe', formula: 'Fe', name: 'Đinh sắt', color: 'rgba(100, 116, 139, 0.95)', state: 'Kim loại màu trắng xám', category: 'Vô cơ' },
  { id: 'Cu', formula: 'Cu', name: 'Dây đồng', color: 'rgba(194, 65, 12, 0.95)', state: 'Kim loại màu đỏ gạch', category: 'Vô cơ' },
  { id: 'CaCO3', formula: 'CaCO₃', name: 'Đá vôi (Canxi cacbonat)', color: 'rgba(248, 250, 252, 0.95)', state: 'Chất rắn màu trắng', category: 'Vô cơ' },
  { id: 'AgNO3_NH3', formula: 'AgNO₃/NH₃', name: 'Thuốc thử Tollens', color: 'rgba(224, 242, 254, 0.48)', state: 'Phức bạc amoniac', category: 'Hữu cơ' },
  { id: 'Glucose', formula: 'C₆H₁₂O₆', name: 'Glucôzơ', color: 'rgba(241, 245, 249, 0.5)', state: 'Dung dịch đường ngọt', category: 'Hữu cơ' },
  { id: 'Starch', formula: '(C₆H₁₀O₅)ₙ', name: 'Hồ tinh bột', color: 'rgba(248, 250, 252, 0.65)', state: 'Dung dịch keo trắng đục', category: 'Hữu cơ' },
  { id: 'CH3COOH', formula: 'CH₃COOH', name: 'Axit axetic', color: 'rgba(226, 232, 240, 0.45)', state: 'Dung dịch giấm ăn', category: 'Hữu cơ' },
  { id: 'Phenolphthalein', formula: 'PP', name: 'Phenolphtalein', color: 'rgba(226, 232, 240, 0.4)', state: 'Chất chỉ thị không màu', category: 'Chỉ thị' }
];

export const CLASSIC_REACTIONS_PRESETS = [
  { label: '🪞 Tráng bạc Glucôzơ', chemA: 'Glucose', chemB: 'AgNO3_NH3', heat: true },
  { label: '🟣 Hồ tinh bột + I₂', chemA: 'Starch', chemB: 'I2', heat: false },
  { label: '🟤 Đồng + HNO₃ đặc', chemA: 'Cu', chemB: 'HNO3', heat: false },
  { label: '🔵 Phức CuSO₄ + NH₃', chemA: 'CuSO4', chemB: 'NH3', heat: false },
  { label: '🧪 KMnO₄ + FeSO₄', chemA: 'KMnO4', chemB: 'FeSO4', heat: false },
  { label: '⚡ Nhôm + NaOH', chemA: 'Al', chemB: 'NaOH', heat: false },
  { label: '🟡 AgNO₃ + KI', chemA: 'AgNO3', chemB: 'KI', heat: false },
  { label: '🟫 FeCl₃ + NaOH', chemA: 'FeCl3', chemB: 'NaOH', heat: false }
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
  },
  {
    pair: ['Cu', 'HNO3'],
    equation: 'Cu + 4HNO₃(đặc) → Cu(NO₃)₂ + 2NO₂↑ + 2H₂O',
    ionicEquation: 'Cu + 4H⁺ + 2NO₃⁻ → Cu²⁺ + 2NO₂↑ + 2H₂O',
    liquidColor: 'rgba(14, 165, 233, 0.65)',
    precipitateColor: null,
    gas: 'NO₂ (nâu đỏ)',
    heat: true,
    phenomenon: 'Đồng tan nhanh, khí NO₂ màu nâu đỏ thoát ra mạnh mẽ, dung dịch chuyển màu xanh lam đậm.',
    explanation: 'HNO₃ đặc có tính oxi hóa rất mạnh, oxi hóa được kim loại đứng sau H như Cu.'
  },
  {
    pair: ['Cu', 'AgNO3'],
    equation: 'Cu + 2AgNO₃ → Cu(NO₃)₂ + 2Ag↓',
    ionicEquation: 'Cu + 2Ag⁺ → Cu²⁺ + 2Ag↓',
    liquidColor: 'rgba(56, 189, 248, 0.58)',
    precipitateColor: '#e2e8f0',
    gas: null,
    heat: false,
    phenomenon: 'Tinh thể bạc trắng sáng bám dày quanh dây đồng, dung dịch không màu chuyển dần sang xanh lam.',
    explanation: 'Cu có tính khử mạnh hơn Ag nên đẩy Ag⁺ ra khỏi dung dịch muối.'
  },
  {
    pair: ['Al', 'NaOH'],
    equation: '2Al + 2NaOH + 2H₂O → 2NaAlO₂ + 3H₂↑',
    ionicEquation: '2Al + 2OH⁻ + 2H₂O → 2AlO₂⁻ + 3H₂↑',
    liquidColor: 'rgba(226, 232, 240, 0.48)',
    precipitateColor: null,
    gas: 'H₂',
    heat: true,
    phenomenon: 'Nhôm tan dần trong dung dịch kiềm, sủi bọt khí H₂ mạnh mẽ và tỏa nhiệt.',
    explanation: 'Lớp oxit Al₂O₃ bị NaOH hòa tan, sau đó Al tác dụng với H₂O và OH⁻ tạo muối aluminat tan.'
  },
  {
    pair: ['Al', 'HCl'],
    equation: '2Al + 6HCl → 2AlCl₃ + 3H₂↑',
    ionicEquation: '2Al + 6H⁺ → 2Al³⁺ + 3H₂↑',
    liquidColor: 'rgba(226, 232, 240, 0.45)',
    precipitateColor: null,
    gas: 'H₂',
    heat: true,
    phenomenon: 'Nhôm tan nhanh, bọt khí H₂ thoát ra dữ dội.',
    explanation: 'Al là kim loại hoạt động mạnh tác dụng dễ dàng với axit loãng.'
  },
  {
    pair: ['AlCl3', 'NaOH'],
    equation: 'AlCl₃ + 3NaOH → Al(OH)₃↓ + 3NaCl (tan khi NaOH dư)',
    ionicEquation: 'Al³⁺ + 3OH⁻ → Al(OH)₃↓',
    liquidColor: 'rgba(241, 245, 249, 0.55)',
    precipitateColor: '#f8fafc',
    gas: null,
    heat: false,
    phenomenon: 'Xuất hiện kết tủa keo trắng Al(OH)₃; nếu nhỏ dư NaOH thì kết tủa tan tạo dung dịch trong suốt.',
    explanation: 'Al(OH)₃ là hiđroxit lưỡng tính.'
  },
  {
    pair: ['AlCl3', 'NH3'],
    equation: 'AlCl₃ + 3NH₃ + 3H₂O → Al(OH)₃↓ + 3NH₄Cl',
    ionicEquation: 'Al³⁺ + 3NH₃ + 3H₂O → Al(OH)₃↓ + 3NH₄⁺',
    liquidColor: 'rgba(241, 245, 249, 0.55)',
    precipitateColor: '#f8fafc',
    gas: null,
    heat: false,
    phenomenon: 'Xuất hiện kết tủa keo trắng Al(OH)₃ bền, không tan trong NH₃ dư.',
    explanation: 'NH₃ là bazơ yếu nên không hòa tan được kết tủa Al(OH)₃.'
  },
  {
    pair: ['CuSO4', 'NH3'],
    equation: 'CuSO₄ + 4NH₃ → [Cu(NH₃)₄]SO₄ (Phức xanh lam thẫm)',
    ionicEquation: 'Cu²⁺ + 4NH₃ → [Cu(NH₃)₄]²⁺',
    liquidColor: 'rgba(37, 99, 235, 0.85)',
    precipitateColor: null,
    gas: null,
    heat: false,
    phenomenon: 'Ban đầu có kết tủa xanh nhạt, sau đó tan ngay tạo dung dịch phức chất màu xanh lam thẫm rực rỡ.',
    explanation: 'Ion Cu²⁺ tạo phức chất bền với phối tử NH₃ (Hóa học 12 GDPT 2018).'
  },
  {
    pair: ['FeSO4', 'NaOH'],
    equation: 'FeSO₄ + 2NaOH → Fe(OH)₂↓ + Na₂SO₄',
    ionicEquation: 'Fe²⁺ + 2OH⁻ → Fe(OH)₂↓',
    liquidColor: 'rgba(220, 252, 231, 0.5)',
    precipitateColor: '#4ade80',
    gas: null,
    heat: false,
    phenomenon: 'Xuất hiện kết tủa màu trắng xanh Fe(OH)₂ (để lâu ngoài không khí hóa nâu đỏ thành Fe(OH)₃).',
    explanation: 'Phản ứng đặc trưng nhận biết ion Fe²⁺.'
  },
  {
    pair: ['KMnO4', 'FeSO4'],
    equation: '10FeSO₄ + 2KMnO₄ + 8H₂SO₄ → 5Fe₂(SO₄)₃ + K₂SO₄ + 2MnSO₄ + 8H₂O',
    ionicEquation: '5Fe²⁺ + MnO₄⁻ + 8H⁺ → 5Fe³⁺ + Mn²⁺ + 4H₂O',
    liquidColor: 'rgba(253, 224, 71, 0.45)',
    precipitateColor: null,
    gas: null,
    heat: false,
    phenomenon: 'Màu tím đậm của thuốc tím KMnO₄ mất màu nhanh chóng, dung dịch chuyển sang vàng nhạt của Fe³⁺.',
    explanation: 'Phản ứng oxi hóa – khử kinh điển dùng chuẩn độ định lượng ion Fe²⁺.'
  },
  {
    pair: ['AgNO3', 'KI'],
    equation: 'AgNO₃ + KI → AgI↓ + KNO₃',
    ionicEquation: 'Ag⁺ + I⁻ → AgI↓',
    liquidColor: 'rgba(254, 249, 195, 0.45)',
    precipitateColor: '#facc15',
    gas: null,
    heat: false,
    phenomenon: 'Xuất hiện ngay kết tủa màu vàng đậm AgI lắng xuống đáy ống nghiệm.',
    explanation: 'Phản ứng nhận biết ion I⁻ (AgCl trắng, AgBr vàng nhạt, AgI vàng đậm).'
  },
  {
    pair: ['Glucose', 'AgNO3_NH3'],
    equation: 'C₆H₁₂O₆ + 2[Ag(NH₃)₂]OH → C₅H₁₁O₅COONH₄ + 2Ag↓ + 3NH₃ + H₂O',
    ionicEquation: 'R-CHO + 2Ag⁺ + 3OH⁻ → R-COO⁻ + 2Ag↓ + 2H₂O',
    liquidColor: 'rgba(203, 213, 225, 0.72)',
    precipitateColor: '#f1f5f9',
    gas: null,
    heat: true,
    phenomenon: 'Xuất hiện lớp bạc kim loại (Ag) sáng bóng như gương bám đều trên thành ống nghiệm!',
    explanation: 'Glucôzơ có nhóm chức anđehit (-CHO) nên tham gia phản ứng tráng bạc với thuốc thử Tollens.'
  },
  {
    pair: ['Glucose', 'CuSO4'],
    equation: '2C₆H₁₂O₆ + Cu(OH)₂ → (C₆H₁₁O₆)₂Cu + 2H₂O (trong môi trường kiềm)',
    ionicEquation: 'Glucôzơ hòa tan Cu(OH)₂ tạo phức đồng màu xanh lam thẫm',
    liquidColor: 'rgba(29, 78, 216, 0.82)',
    precipitateColor: null,
    gas: null,
    heat: false,
    phenomenon: 'Tạo thành dung dịch phức chất màu xanh lam thẫm trong suốt đặc trưng của ancol đa chức.',
    explanation: 'Glucôzơ có nhiều nhóm -OH liền kề nên hòa tan Cu(OH)₂ ở nhiệt độ thường.'
  },
  {
    pair: ['Starch', 'I2'],
    equation: 'Hồ tinh bột + I₂ → Phức chất màu xanh tím đặc trưng',
    ionicEquation: 'Phân tử I₂ len lỏi vào cấu trúc xoắn lò xo của amilozơ',
    liquidColor: 'rgba(67, 56, 202, 0.88)',
    precipitateColor: null,
    gas: null,
    heat: false,
    phenomenon: 'Dung dịch lập tức chuyển sang màu xanh tím đậm đặc trưng (khi đun nóng mất màu, để nguội màu xanh tím xuất hiện lại).',
    explanation: 'Phản ứng đặc trưng nhất để nhận biết hồ tinh bột hoặc dung dịch Iot.'
  },
  {
    pair: ['CaCO3', 'CH3COOH'],
    equation: 'CaCO₃ + 2CH₃COOH → (CH₃COO)₂Ca + CO₂↑ + H₂O',
    ionicEquation: 'CaCO₃ + 2CH₃COOH → Ca²⁺ + 2CH₃COO⁻ + CO₂↑ + H₂O',
    liquidColor: 'rgba(226, 232, 240, 0.45)',
    precipitateColor: null,
    gas: 'CO₂',
    heat: false,
    phenomenon: 'Đá vôi tan dần, sủi bọt khí CO₂ không màu chứng tỏ CH₃COOH mạnh hơn axit cacbonic.',
    explanation: 'Thí nghiệm chứng minh tính axit của axit cacboxylic.'
  },
  {
    pair: ['FeCl3', 'KI'],
    equation: '2FeCl₃ + 2KI → 2FeCl₂ + I₂↓ + 2KCl',
    ionicEquation: '2Fe³⁺ + 2I⁻ → 2Fe²⁺ + I₂',
    liquidColor: 'rgba(154, 52, 18, 0.72)',
    precipitateColor: '#78350f',
    gas: null,
    heat: false,
    phenomenon: 'Dung dịch chuyển sang màu nâu sẫm đặc trưng của I₂ tự do sinh ra.',
    explanation: 'Cặp oxi hóa – khử Fe³⁺/Fe²⁺ đứng sau cặp I₂/2I⁻ nên Fe³⁺ oxi hóa được I⁻.'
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
    id: 'Rb', symbol: 'Rb', name: 'Rubiđi', group: 'Kim loại kiềm',
    flameColor: '#d946ef', flameName: 'Tím đỏ',
    waterReacts: true, speed: 'Cực kì mãnh liệt', gasVol: 58, deltaTemp: 52.0,
    equation: '2Rb + 2H₂O → 2RbOH + H₂↑',
    about: 'Kim loại kiềm nhóm IA chu kì 5, hoạt động mạnh hơn Kali, phản ứng nổ nhẹ với nước lạnh.',
    happened: 'Rubiđi bốc cháy ngay lập tức khi tiếp xúc nước, giải phóng lượng lớn khí H₂ kèm ánh lửa màu tím đỏ rực.'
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
    id: 'Sr', symbol: 'Sr', name: 'Stronti', group: 'Kiềm thổ',
    flameColor: '#f43f5e', flameName: 'Đỏ thẫm',
    waterReacts: true, speed: 'Khá nhanh', gasVol: 30, deltaTemp: 22.0,
    equation: 'Sr + 2H₂O → Sr(OH)₂ + H₂↑',
    about: 'Kim loại kiềm thổ nhóm IIA, thường dùng tạo màu đỏ thẫm rực rỡ trong pháo hoa.',
    happened: 'Stronti phản ứng nhanh hơn Canxi với nước tạo nhiều bọt khí H₂. Đốt trên ngọn lửa cho màu đỏ thẫm đặc trưng.'
  },
  {
    id: 'Ba', symbol: 'Ba', name: 'Bari', group: 'Kiềm thổ',
    flameColor: '#84cc16', flameName: 'Lục vàng',
    waterReacts: true, speed: 'Nhanh mạnh', gasVol: 36, deltaTemp: 27.0,
    equation: 'Ba + 2H₂O → Ba(OH)₂ + H₂↑',
    about: 'Kim loại kiềm thổ hoạt động mạnh nhất trong nhóm IIA (trừ Ra), tạo dung dịch kiềm mạnh Ba(OH)₂.',
    happened: 'Bari tan nhanh trong nước, sủi bọt khí H₂ mạnh. Thử màu ngọn lửa cho ánh xanh lục vàng rất đẹp.'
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
  },
  'HNO₃': {
    name: 'Axit nitric (HNO₃)',
    geometry: 'Phẳng tam giác quanh N (sp², 120°)',
    atoms: [
      { el: 'N', color: '#2563eb', r: 0.44, pos: [0, 0, 0] },
      { el: 'O', color: '#ef4444', r: 0.38, pos: [0, 1.15, 0] },
      { el: 'O', color: '#ef4444', r: 0.38, pos: [1.0, -0.58, 0] },
      { el: 'O', color: '#ef4444', r: 0.38, pos: [-1.0, -0.58, 0] },
      { el: 'H', color: '#f8fafc', r: 0.25, pos: [-1.68, -0.15, 0] }
    ],
    bonds: [[0, 1, 2], [0, 2, 1], [0, 3, 1], [3, 4, 1]]
  },
  'C₂H₄': {
    name: 'Etilen (C₂H₄ — Anken)',
    geometry: 'Phẳng sp² • Liên kết đôi C=C • Góc 120°',
    atoms: [
      { el: 'C', color: '#334155', r: 0.42, pos: [-0.66, 0, 0] },
      { el: 'C', color: '#334155', r: 0.42, pos: [0.66, 0, 0] },
      { el: 'H', color: '#f8fafc', r: 0.26, pos: [-1.24, 0.85, 0] },
      { el: 'H', color: '#f8fafc', r: 0.26, pos: [-1.24, -0.85, 0] },
      { el: 'H', color: '#f8fafc', r: 0.26, pos: [1.24, 0.85, 0] },
      { el: 'H', color: '#f8fafc', r: 0.26, pos: [1.24, -0.85, 0] }
    ],
    bonds: [[0, 1, 2], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1]]
  },
  'C₂H₂': {
    name: 'Axetilen (C₂H₂ — Ankin)',
    geometry: 'Thẳng hàng sp • Liên kết ba C≡C • Góc 180°',
    atoms: [
      { el: 'C', color: '#334155', r: 0.42, pos: [-0.6, 0, 0] },
      { el: 'C', color: '#334155', r: 0.42, pos: [0.6, 0, 0] },
      { el: 'H', color: '#f8fafc', r: 0.26, pos: [-1.55, 0, 0] },
      { el: 'H', color: '#f8fafc', r: 0.26, pos: [1.55, 0, 0] }
    ],
    bonds: [[0, 1, 3], [0, 2, 1], [1, 3, 1]]
  },
  'C₆H₆': {
    name: 'Benzen (C₆H₆ — Hiđrocacbon thơm)',
    geometry: 'Vòng lục giác đều phẳng • Hệ liên hợp π (120°)',
    atoms: [
      ...[0, 1, 2, 3, 4, 5].map(i => {
        const a = (i * Math.PI) / 3;
        return { el: 'C', color: '#334155', r: 0.36, pos: [Number((Math.cos(a) * 1.15).toFixed(2)), Number((Math.sin(a) * 1.15).toFixed(2)), 0] };
      }),
      ...[0, 1, 2, 3, 4, 5].map(i => {
        const a = (i * Math.PI) / 3;
        return { el: 'H', color: '#f8fafc', r: 0.23, pos: [Number((Math.cos(a) * 1.95).toFixed(2)), Number((Math.sin(a) * 1.95).toFixed(2)), 0] };
      })
    ],
    bonds: [
      [0, 1, 2], [1, 2, 1], [2, 3, 2], [3, 4, 1], [4, 5, 2], [5, 0, 1],
      [0, 6, 1], [1, 7, 1], [2, 8, 1], [3, 9, 1], [4, 10, 1], [5, 11, 1]
    ]
  },
  'C₂H₅OH': {
    name: 'Etanol (C₂H₅OH — Ancol etylic)',
    geometry: 'Tứ diện quanh C (sp³) • Nhóm chức hiđroxyl -OH',
    atoms: [
      { el: 'C', color: '#334155', r: 0.40, pos: [-1.05, -0.15, 0] },
      { el: 'C', color: '#334155', r: 0.40, pos: [0.22, 0.32, 0] },
      { el: 'O', color: '#ef4444', r: 0.38, pos: [1.28, -0.38, 0] },
      { el: 'H', color: '#f8fafc', r: 0.24, pos: [2.0, 0.12, 0] },
      { el: 'H', color: '#f8fafc', r: 0.24, pos: [-1.8, 0.45, 0] },
      { el: 'H', color: '#f8fafc', r: 0.24, pos: [-1.15, -0.75, 0.72] },
      { el: 'H', color: '#f8fafc', r: 0.24, pos: [-1.15, -0.75, -0.72] },
      { el: 'H', color: '#f8fafc', r: 0.24, pos: [0.3, 0.95, 0.72] },
      { el: 'H', color: '#f8fafc', r: 0.24, pos: [0.3, 0.95, -0.72] }
    ],
    bonds: [[0, 1, 1], [1, 2, 1], [2, 3, 1], [0, 4, 1], [0, 5, 1], [0, 6, 1], [1, 7, 1], [1, 8, 1]]
  },
  'CH₃COOH': {
    name: 'Axit axetic (CH₃COOH)',
    geometry: 'Nhóm chức cacboxyl -COOH phẳng sp² + gốc -CH₃',
    atoms: [
      { el: 'C', color: '#334155', r: 0.40, pos: [-0.95, 0, 0] },
      { el: 'C', color: '#334155', r: 0.40, pos: [0.42, 0.05, 0] },
      { el: 'O', color: '#ef4444', r: 0.37, pos: [1.05, 1.08, 0] },
      { el: 'O', color: '#ef4444', r: 0.37, pos: [1.08, -1.02, 0] },
      { el: 'H', color: '#f8fafc', r: 0.24, pos: [1.95, -0.82, 0] },
      { el: 'H', color: '#f8fafc', r: 0.24, pos: [-1.4, 0.92, 0] },
      { el: 'H', color: '#f8fafc', r: 0.24, pos: [-1.35, -0.5, 0.78] },
      { el: 'H', color: '#f8fafc', r: 0.24, pos: [-1.35, -0.5, -0.78] }
    ],
    bonds: [[0, 1, 1], [1, 2, 2], [1, 3, 1], [3, 4, 1], [0, 5, 1], [0, 6, 1], [0, 7, 1]]
  },
  'C₆H₁₂O₆': {
    name: 'α-Glucôzơ (Vòng 6 cạnh piranôzơ)',
    geometry: 'Vòng ghế 6 cạnh (5C + 1O) • Cacbohiđrat Lớp 12',
    atoms: [
      { el: 'O', color: '#ef4444', r: 0.36, pos: [0.85, 0.65, 0.25] },
      { el: 'C', color: '#334155', r: 0.36, pos: [1.25, -0.45, -0.2] },
      { el: 'C', color: '#334155', r: 0.36, pos: [0.2, -1.05, 0.25] },
      { el: 'C', color: '#334155', r: 0.36, pos: [-0.95, -0.4, -0.2] },
      { el: 'C', color: '#334155', r: 0.36, pos: [-0.85, 0.75, 0.25] },
      { el: 'C', color: '#334155', r: 0.36, pos: [0.2, 1.15, -0.2] },
      { el: 'O', color: '#ef4444', r: 0.32, pos: [2.15, -0.85, -0.15] },
      { el: 'O', color: '#ef4444', r: 0.32, pos: [0.25, -2.0, 0.45] },
      { el: 'O', color: '#ef4444', r: 0.32, pos: [-1.95, -0.75, -0.35] },
      { el: 'O', color: '#ef4444', r: 0.32, pos: [-1.8, 1.25, 0.45] }
    ],
    bonds: [[0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 4, 1], [4, 5, 1], [5, 0, 1], [1, 6, 1], [2, 7, 1], [3, 8, 1], [4, 9, 1]]
  }
};
