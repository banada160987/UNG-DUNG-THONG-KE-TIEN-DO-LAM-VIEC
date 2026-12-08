import * as XLSX from 'xlsx';

/**
 * Nghiệp vụ & Xuất hồ sơ Công tác Thi đua, Khen thưởng Trường THPT Cao Bá Quát
 * Căn cứ pháp lý hiện hành từ 01/10/2026 (Zero-Deprecated Law):
 * - Luật Thi đua, khen thưởng số 06/2022/QH15 (sửa đổi bởi Luật số 06/2026/QH16)
 * - Nghị định số 368/2026/NĐ-CP ngày 25/09/2026 (thay thế NĐ 152/2025/NĐ-CP)
 * - Quyết định số 45/2026/QĐ-TTg ngày 16/09/2026
 * - Thông tư số 25/2026/TT-BNV ngày 01/10/2026 & Thông tư số 67/2026/TT-BGDĐT ngày 17/08/2026
 * - Nghị định số 161/2026/NĐ-CP ngày 15/05/2026 (Lương cơ sở: 2.530.000đ/tháng từ 01/07/2026)
 * - Hướng dẫn số 3492/HD-SGDĐT ngày 13/10/2026 của Sở GD&ĐT Đắk Lắk
 */

export const BASE_SALARY_2026 = 2530000;
export const SCHOOL_NAME = 'TRƯỜNG THPT CAO BÁ QUÁT';
export const GOVERNING_BODY = 'SỞ GIÁO DỤC VÀ ĐÀO TẠO ĐẮK LẮK';
export const PRINCIPAL_NAME = 'Lê Thị Thảo';
export const SCHOOL_LOCATION = 'Đắk Lắk';

export const LEGAL_BASIS_LIST = [
  'Luật Thi đua, khen thưởng số 06/2022/QH15 ngày 15/6/2022; Luật sửa đổi, bổ sung một số điều của Luật Thi đua, khen thưởng số 06/2026/QH16 ngày 23/4/2026 (hiệu lực từ 01/10/2026);',
  'Nghị định số 368/2026/NĐ-CP ngày 25/9/2026 của Chính phủ quy định chi tiết thi hành một số điều của Luật Thi đua, khen thưởng;',
  'Quyết định số 45/2026/QĐ-TTg ngày 16/9/2026 của Thủ tướng Chính phủ;',
  'Thông tư số 25/2026/TT-BNV ngày 01/10/2026 của Bộ Nội vụ và Thông tư số 67/2026/TT-BGDĐT ngày 17/8/2026 của Bộ Giáo dục và Đào tạo;',
  'Nghị định số 161/2026/NĐ-CP ngày 15/5/2026 của Chính phủ quy định mức lương cơ sở (2.530.000 đồng/tháng);',
  'Hướng dẫn số 3492/HD-SGDĐT ngày 13/10/2026 của Sở Giáo dục và Đào tạo Đắk Lắk về công tác thi đua, khen thưởng năm học 2026 – 2027.'
];

export const QUALITY_RATINGS = [
  { key: 'HTXSNV', label: 'Hoàn thành xuất sắc nhiệm vụ' },
  { key: 'HTTNV', label: 'Hoàn thành tốt nhiệm vụ' },
  { key: 'HTNV', label: 'Hoàn thành nhiệm vụ' },
  { key: 'KHTNV', label: 'Không hoàn thành nhiệm vụ' }
];

export const BASE_TITLE_TIERS = [
  { key: 'NONE', label: 'Không đề xuất danh hiệu cơ sở', shortLabel: 'Không xét', coef: 0, countsAsLdtt: false, countsAsCstd: false },
  { key: 'LDTT', label: 'Lao động tiên tiến', shortLabel: 'LĐTT', coef: 0.3, countsAsLdtt: true, countsAsCstd: false },
  { key: 'CSTDCS', label: 'Chiến sĩ thi đua cơ sở', shortLabel: 'CSTĐCS', coef: 1.0, countsAsLdtt: true, countsAsCstd: true }
];

export const HIGHER_AWARD_TIERS = [
  { key: 'NONE', label: 'Không đề xuất cấp trên', shortLabel: 'Không', coef: 0 },
  { key: 'GK_SO', label: 'Giấy khen Giám đốc Sở GD&ĐT', shortLabel: 'GK Sở GD', coef: 0.3 },
  { key: 'BK_TINH', label: 'Bằng khen Chủ tịch UBND Tỉnh / Bộ GD&ĐT', shortLabel: 'Bằng khen Tỉnh/Bộ', coef: 1.5 },
  { key: 'CSTD_TINH', label: 'Chiến sĩ thi đua cấp Tỉnh', shortLabel: 'CSTĐ Tỉnh', coef: 3.0 },
  { key: 'BK_THU_TUONG', label: 'Bằng khen của Thủ tướng Chính phủ', shortLabel: 'BK Thủ tướng', coef: 3.5 },
  { key: 'CSTD_TQ', label: 'Chiến sĩ thi đua toàn quốc', shortLabel: 'CSTĐ TQ', coef: 4.5 }
];

export const INDIVIDUAL_AWARD_TIERS = [
  ...BASE_TITLE_TIERS,
  { key: 'BK_SO', label: 'Giấy khen Giám đốc Sở GD&ĐT', shortLabel: 'GK Sở GD', coef: 0.3, countsAsLdtt: true, countsAsCstd: false },
  { key: 'BK_TINH', label: 'Bằng khen Chủ tịch UBND Tỉnh / Bộ GD&ĐT', shortLabel: 'Bằng khen Tỉnh/Bộ', coef: 1.5, countsAsLdtt: true, countsAsCstd: false },
  { key: 'CSTD_TINH', label: 'Chiến sĩ thi đua cấp Tỉnh', shortLabel: 'CSTĐ Tỉnh', coef: 3.0, countsAsLdtt: true, countsAsCstd: false },
  { key: 'BK_THU_TUONG', label: 'Bằng khen của Thủ tướng Chính phủ', shortLabel: 'BK Thủ tướng', coef: 3.5, countsAsLdtt: true, countsAsCstd: false },
  { key: 'CSTD_TQ', label: 'Chiến sĩ thi đua toàn quốc', shortLabel: 'CSTĐ TQ', coef: 4.5, countsAsLdtt: true, countsAsCstd: false }
];

export const COLLECTIVE_AWARD_TIERS = [
  { key: 'NONE', label: 'Không đề xuất danh hiệu', shortLabel: 'Không xét', coef: 0 },
  { key: 'TTLĐTT', label: 'Tập thể lao động tiên tiến', shortLabel: 'TTLĐTT', coef: 0.8 },
  { key: 'TTLĐXS', label: 'Tập thể lao động xuất sắc', shortLabel: 'TTLĐXS', coef: 1.5 },
  { key: 'GK_SO', label: 'Giấy khen Giám đốc Sở GD&ĐT (Tập thể)', shortLabel: 'GK Sở GD', coef: 0.6 },
  { key: 'BK_TINH', label: 'Bằng khen UBND Tỉnh / Bộ GD&ĐT (Tập thể)', shortLabel: 'Bằng khen Tỉnh/Bộ', coef: 3.0 },
  { key: 'CO_CP', label: 'Cờ thi đua của Chính phủ', shortLabel: 'Cờ Chính phủ', coef: 12.0 }
];

export const DEFAULT_COUNCIL_MEMBERS = [
  { id: 'c1', name: 'Lê Thị Thảo', title: 'Hiệu trưởng', role: 'Chủ tịch Hội đồng', department: 'Lãnh đạo trường' },
  { id: 'c2', name: 'Nguyễn Hữu Lam', title: 'Phó Hiệu trưởng', role: 'Phó Chủ tịch Hội đồng', department: 'Lãnh đạo trường' },
  { id: 'c3', name: 'Phạm Thị Nguyệt Thơ', title: 'Phó Hiệu trưởng', role: 'Ủy viên', department: 'Lãnh đạo trường' },
  { id: 'c4', name: 'Đại diện Tổ chuyên môn & Văn phòng', title: 'Tổ trưởng các Tổ', role: 'Ủy viên (Theo QĐ kiện toàn)', department: 'Các Tổ chuyên môn' }
];

export const DAK_LAK_TIMELINE_STEPS = [
  { id: 's1', step: 'Bước 1', title: 'Kiện toàn Hội đồng TĐKT (không có Công đoàn) & Đăng ký giao ước thi đua', deadline: 'Trước 25/10/2026', note: 'Báo cáo rà soát quy chế & đăng ký thi đua năm học gửi Sở GD&ĐT Đắk Lắk.' },
  { id: 's2', step: 'Bước 2', title: 'Báo cáo Sơ kết công tác Thi đua, Khen thưởng Học kỳ I', deadline: 'Trước 15/01/2027', note: 'Tổng hợp kết quả phong trào thi đua HK I và đề xuất khen thưởng chuyên đề/đột xuất (nếu có).' },
  { id: 's3', step: 'Bước 3', title: 'Đánh giá chất lượng viên chức & Công nhận sáng kiến bằng văn bản', deadline: 'Tháng 05/2027', note: 'Phải có văn bản công nhận sáng kiến trước khi họp bình xét cuối năm.' },
  { id: 's4', step: 'Bước 4', title: 'Tổ chuyên môn/Văn phòng bình xét & Hội đồng TĐKT tổng hợp danh sách', deadline: 'Cuối tháng 05/2027', note: 'Kiểm soát nghiêm trần 10% CSTĐCS và chính sách ưu tiên nữ giới.' },
  { id: 's5', step: 'Bước 5', title: 'Niêm yết công khai danh sách đề nghị khen thưởng cấp cao', deadline: '05 – 10 ngày làm việc', note: '05 ngày làm việc (Bằng khen Bộ GD&ĐT); 10 ngày làm việc (Huân chương, CSTĐ toàn quốc).' },
  { id: 's6', step: 'Bước 6', title: 'Họp Hội đồng TĐKT bỏ phiếu kín & Nộp hồ sơ tổng kết Sở GD&ĐT', deadline: 'Trước 15/06/2027', note: 'Nộp Tờ trình, Báo cáo thành tích, Biên bản bình xét kèm file .doc/.docx và .pdf.' }
];

export const HISTORY_SCHOOL_YEARS = ['2021-2022', '2022-2023', '2023-2024', '2024-2025', '2025-2026'];

export const HISTORY_YEAR_OPTIONS = [
  { key: 'NONE', label: '- Chưa có -', short: '-' },
  { key: 'HTNV', label: 'HTNV (Hoàn thành NV)', short: 'HTNV' },
  { key: 'LDTT', label: 'LĐTT (Lao động tiên tiến)', short: 'LĐTT' },
  { key: 'CSTDCS', label: 'CSTĐCS (Chiến sĩ TĐCS)', short: 'CSTĐCS' },
  { key: 'CSTD_TINH', label: 'CSTĐ cấp Tỉnh', short: 'CSTĐ Tỉnh' }
];

function normalizeHistoryToken(val) {
  const s = String(val || '').trim().toLowerCase();
  if (!s || s === '-' || s === 'none' || s === 'chưa có' || s === 'không') return 'NONE';
  if (s.includes('tỉnh') || s === 'cstd_tinh' || s === 'cstđ tỉnh') return 'CSTD_TINH';
  if (s.includes('cstdcs') || s.includes('cstđcs') || s.includes('cơ sở') || s.includes('chiến sĩ thi đua')) return 'CSTDCS';
  if (s.includes('ldtt') || s.includes('lđtt') || s.includes('tiên tiến') || s.includes('httnv') || s.includes('xuất sắc')) return 'LDTT';
  if (s.includes('htnv') || s.includes('hoàn thành')) return 'HTNV';
  return 'NONE';
}

function normalizeBoolToken(val) {
  const s = String(val || '').trim().toLowerCase();
  return s === 'có' || s === 'co' || s === 'x' || s === '1' || s === 'true' || s === 'đã có';
}

/**
 * Dự báo điều kiện khen thưởng & Lộ trình tích lũy theo Luật 06/2026, NĐ 368/2026 & HD 3492/HD-SGDĐT
 */
export function computeAwardForecast(ind, referenceEndYear = 2027) {
  const history = ind.history_years || {};
  const { baseTitle, higherAward } = normalizeIndividualAwardFields(ind);
  let currentToken = 'NONE';
  if (higherAward === 'CSTD_TINH' || higherAward === 'CSTD_TQ') currentToken = 'CSTD_TINH';
  else if (baseTitle === 'CSTDCS') currentToken = 'CSTDCS';
  else if (baseTitle === 'LDTT' || higherAward === 'GK_SO' || higherAward === 'BK_TINH' || higherAward === 'BK_THU_TUONG') currentToken = 'LDTT';
  else if (ind.quality_rating === 'HTXSNV' || ind.quality_rating === 'HTTNV') currentToken = 'LDTT';
  else if (ind.quality_rating === 'HTNV') currentToken = 'HTNV';

  const timelineTokens = [...HISTORY_SCHOOL_YEARS.map(y => history[y] || 'NONE'), currentToken];

  const isLdttOrHigher = t => t === 'LDTT' || t === 'CSTDCS' || t === 'CSTD_TINH';
  const isCstdcsOrHigher = t => t === 'CSTDCS' || t === 'CSTD_TINH';
  const isCstdTinh = t => t === 'CSTD_TINH';

  let ldttStreak = 0;
  for (let i = timelineTokens.length - 1; i >= 0; i--) {
    if (isLdttOrHigher(timelineTokens[i])) ldttStreak += 1;
    else break;
  }

  let cstdStreak = 0;
  for (let i = timelineTokens.length - 1; i >= 0; i--) {
    if (isCstdcsOrHigher(timelineTokens[i])) cstdStreak += 1;
    else break;
  }

  let cstdTinhStreak = 0;
  for (let i = timelineTokens.length - 1; i >= 0; i--) {
    if (isCstdTinh(timelineTokens[i])) cstdTinhStreak += 1;
    else break;
  }

  const totalCstdcs = timelineTokens.filter(isCstdcsOrHigher).length;
  const startEduYear = Number(ind.start_edu_year) || 0;
  const dbkkYears = Number(ind.dbkk_years) || 0;
  const baseYearsInEdu = startEduYear > 1960 && startEduYear <= referenceEndYear ? (referenceEndYear - startEduYear) : 0;
  const yearsInEdu = baseYearsInEdu > 0 ? baseYearsInEdu + dbkkYears : 0;

  const eligibleNow = [];
  const nextRoadmap = [];

  if (ind.is_under_discipline_or_probe) {
    return {
      ldttStreak,
      cstdStreak,
      totalCstdcs,
      cstdTinhStreak,
      yearsInEdu,
      eligibleNow: [],
      nextRoadmap: ['Đang tạm dừng xét do xem xét kỷ luật / đơn thư chưa làm rõ.']
    };
  }

  // 1. Bằng khen UBND Tỉnh / Bộ GD&ĐT (2 năm liên tục CSTĐCS)
  if (cstdStreak >= 2) {
    eligibleNow.push('Bằng khen UBND Tỉnh / Bộ GD&ĐT (đạt >= 2 năm liên tục CSTĐCS)');
  } else if (cstdStreak === 1) {
    nextRoadmap.push('Bằng khen Tỉnh/Bộ: Đang có 1/2 năm CSTĐCS liên tục → cần thêm 1 năm CSTĐCS liên tục.');
  }

  // 2. Chiến sĩ thi đua cấp Tỉnh (3 năm liên tục CSTĐCS + SK cấp tỉnh)
  if (cstdStreak >= 3) {
    eligibleNow.push('Chiến sĩ thi đua cấp Tỉnh (đạt 3 năm liên tục CSTĐCS + cần SK cấp tỉnh)');
  } else if (cstdStreak >= 1) {
    nextRoadmap.push(`CSTĐ cấp Tỉnh: Đang có ${cstdStreak}/3 năm liên tục CSTĐCS → cần tích lũy thêm ${3 - cstdStreak} năm CSTĐCS liên tục.`);
  } else {
    nextRoadmap.push('CSTĐ cấp Tỉnh / BK Tỉnh: Cần bắt đầu đạt CSTĐCS liên tục (mốc 2 năm → BK Tỉnh; 3 năm → CSTĐ Tỉnh).');
  }

  // 3. Bằng khen Thủ tướng Chính phủ (Đã có BK Bộ/Tỉnh + 5 năm liên tục HTTNV trở lên + 3 lần CSTĐCS)
  if (!ind.has_bk_thu_tuong) {
    if (ind.has_bk_tinh_bo && ldttStreak >= 5 && totalCstdcs >= 3) {
      eligibleNow.push('Bằng khen Thủ tướng Chính phủ (Đã có BK Tỉnh/Bộ + 5 năm HTTNV+ + 3 lần CSTĐCS)');
    } else if (ind.has_bk_tinh_bo || totalCstdcs >= 2) {
      const missing = [];
      if (!ind.has_bk_tinh_bo) missing.push('cần Bằng khen Tỉnh/Bộ');
      if (ldttStreak < 5) missing.push(`thiếu ${5 - ldttStreak} năm HTTNV/LĐTT liên tục`);
      if (totalCstdcs < 3) missing.push(`thiếu ${3 - totalCstdcs} lần CSTĐCS`);
      nextRoadmap.push(`BK Thủ tướng: ${missing.join(', ')}.`);
    }
  }

  // 4. Chiến sĩ thi đua Toàn quốc (2 lần liên tục CSTĐ Tỉnh + 6 lần CSTĐCS)
  if (cstdTinhStreak >= 2 && totalCstdcs >= 6) {
    eligibleNow.push('Chiến sĩ thi đua Toàn quốc (>= 2 lần liên tục CSTĐ Tỉnh + >= 6 lần CSTĐCS)');
  } else if (cstdTinhStreak >= 1 || totalCstdcs >= 4) {
    nextRoadmap.push(`CSTĐ Toàn quốc: Hiện có ${totalCstdcs}/6 CSTĐCS và ${cstdTinhStreak}/2 CSTĐ Tỉnh liên tục.`);
  }

  // 5. Kỷ niệm chương "Vì sự nghiệp giáo dục" (>= 20 năm)
  if (!ind.has_knc_vsngd && yearsInEdu > 0) {
    if (yearsInEdu >= 20) {
      eligibleNow.push(`Kỷ niệm chương "Vì sự nghiệp giáo dục" (${yearsInEdu} năm công tác)`);
    } else if (yearsInEdu >= 17) {
      nextRoadmap.push(`Kỷ niệm chương VSNGD: Đã công tác ${yearsInEdu} năm → còn ${20 - yearsInEdu} năm nữa đủ 20 năm.`);
    }
  }

  return {
    ldttStreak,
    cstdStreak,
    totalCstdcs,
    cstdTinhStreak,
    yearsInEdu,
    eligibleNow,
    nextRoadmap
  };
}

/**
 * Xuất File Excel Mẫu Lịch Sử Nhiều Năm Kèm Sẵn Danh Sách Viên Chức Hiện Có
 */
export function exportHistoryTemplateExcel({ individuals = [] }) {
  const wb = XLSX.utils.book_new();

  const header = [
    'STT',
    'ID_HeThong',
    'Họ và tên',
    'Chức vụ',
    'Tổ / Đơn vị',
    'Năm vào ngành GD',
    ...HISTORY_SCHOOL_YEARS,
    'Đã có Bằng khen Tỉnh/Bộ (Có/Không)',
    'Đã có Bằng khen Thủ tướng (Có/Không)',
    'Đã có Kỷ niệm chương VSNGD (Có/Không)'
  ];

  const rows = [header];
  individuals.forEach((ind, idx) => {
    const h = ind.history_years || {};
    rows.push([
      idx + 1,
      String(ind.id || ''),
      ind.name || '',
      ind.title || '',
      ind.department || '',
      ind.start_edu_year || '',
      ...HISTORY_SCHOOL_YEARS.map(y => HISTORY_YEAR_OPTIONS.find(o => o.key === (h[y] || 'NONE'))?.short || '-'),
      ind.has_bk_tinh_bo ? 'Có' : 'Không',
      ind.has_bk_thu_tuong ? 'Có' : 'Không',
      ind.has_knc_vsngd ? 'Có' : 'Không'
    ]);
  });

  const wsMain = XLSX.utils.aoa_to_sheet(rows);
  wsMain['!cols'] = [
    { wch: 5 }, { wch: 16 }, { wch: 24 }, { wch: 14 }, { wch: 22 }, { wch: 16 },
    { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 12 },
    { wch: 24 }, { wch: 24 }, { wch: 24 }
  ];
  XLSX.utils.book_append_sheet(wb, wsMain, 'LichSuThiDuaNhieuNam');

  const guideRows = [
    ['HƯỚNG DẪN NHẬP LIỆU LỊCH SỬ THI ĐUA NHIỀU NĂM (TRƯỜNG THPT CAO BÁ QUÁT)'],
    ['1. Giữ nguyên cột ID_HeThong và Họ và tên để hệ thống tự khớp dữ liệu chính xác 100%.'],
    ['2. Cột "Năm vào ngành GD": Nhập năm (VD: 2006) để hệ thống tự dự báo Kỷ niệm chương "Vì sự nghiệp giáo dục" (đủ 20 năm).'],
    ['3. Các cột năm học (2021-2022 đến 2025-2026) chỉ cần nhập 1 trong các mã sau:'],
    ['   - LĐTT (hoặc LDTT): Đạt Lao động tiên tiến / Hoàn thành tốt nhiệm vụ'],
    ['   - CSTĐCS (hoặc CSTDCS): Đạt Chiến sĩ thi đua cơ sở'],
    ['   - CSTĐ Tỉnh (hoặc CSTD_TINH): Đạt Chiến sĩ thi đua cấp Tỉnh'],
    ['   - HTNV: Hoàn thành nhiệm vụ'],
    ['   - - (hoặc để trống): Chưa có / Không xét'],
    ['4. Các cột "Đã có Bằng khen... / Kỷ niệm chương": Nhập "Có" hoặc "Không".']
  ];
  const wsGuide = XLSX.utils.aoa_to_sheet(guideRows);
  wsGuide['!cols'] = [{ wch: 90 }];
  XLSX.utils.book_append_sheet(wb, wsGuide, 'HuongDanNhapLieu');

  XLSX.writeFile(wb, '1-Mau_Du_Lieu_Lich_Su_Thi_Dua_CBQ.xlsx');
}

/**
 * Đọc & Import File Excel Lịch Sử Nhiều Năm vào danh sách Viên chức
 */
export async function parseHistoryImportExcel(file, currentIndividuals = []) {
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { type: 'array' });
  const firstSheet = wb.Sheets[wb.SheetNames[0]];
  const jsonRows = XLSX.utils.sheet_to_json(firstSheet, { defval: '' });

  const normName = s => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
  const byId = new Map();
  const byName = new Map();
  currentIndividuals.forEach(ind => {
    byId.set(String(ind.id), ind);
    byName.set(normName(ind.name), ind);
  });

  const patchById = new Map();
  const unmatchedNames = [];

  jsonRows.forEach(row => {
    const idVal = String(row['ID_HeThong'] || '').trim();
    const nameVal = String(row['Họ và tên'] || row['Họ tên'] || '').trim();
    if (!idVal && !nameVal) return;

    const matched = (idVal && byId.get(idVal)) || (nameVal && byName.get(normName(nameVal)));
    if (!matched) {
      if (nameVal) unmatchedNames.push(nameVal);
      return;
    }

    const nextHistory = { ...(matched.history_years || {}) };
    HISTORY_SCHOOL_YEARS.forEach(y => {
      if (row[y] !== undefined) {
        nextHistory[y] = normalizeHistoryToken(row[y]);
      }
    });

    const startEduRaw = row['Năm vào ngành GD'];
    const parsedStartYear = Number(startEduRaw);

    patchById.set(String(matched.id), {
      start_edu_year: parsedStartYear > 1960 ? parsedStartYear : (matched.start_edu_year || ''),
      history_years: nextHistory,
      has_bk_tinh_bo: row['Đã có Bằng khen Tỉnh/Bộ (Có/Không)'] !== undefined
        ? normalizeBoolToken(row['Đã có Bằng khen Tỉnh/Bộ (Có/Không)'])
        : !!matched.has_bk_tinh_bo,
      has_bk_thu_tuong: row['Đã có Bằng khen Thủ tướng (Có/Không)'] !== undefined
        ? normalizeBoolToken(row['Đã có Bằng khen Thủ tướng (Có/Không)'])
        : !!matched.has_bk_thu_tuong,
      has_knc_vsngd: row['Đã có Kỷ niệm chương VSNGD (Có/Không)'] !== undefined
        ? normalizeBoolToken(row['Đã có Kỷ niệm chương VSNGD (Có/Không)'])
        : !!matched.has_knc_vsngd
    });
  });

  const updatedIndividuals = currentIndividuals.map(ind => {
    const patch = patchById.get(String(ind.id));
    return patch ? { ...ind, ...patch } : ind;
  });

  return {
    matchedCount: patchById.size,
    unmatchedNames,
    updatedIndividuals
  };
}

/**
 * Xuất Báo cáo Dự báo & Lộ trình Khen thưởng (NĐ 368/2026)
 */
export function exportForecastExcel({ individuals = [] }) {
  const rows = [
    ['DỰ BÁO KHEN THƯỞNG & LỘ TRÌNH TÍCH LŨY DANH HIỆU (NGHỊ ĐỊNH 368/2026/NĐ-CP & HD 3492/HD-SGDĐT)'],
    ['STT', 'Họ và tên', 'Tổ / Đơn vị', 'Năm vào ngành', 'Thâm niên (năm)', 'Chuỗi LĐTT liên tục', 'Chuỗi CSTĐCS liên tục', 'Tổng lần CSTĐCS', 'Đủ điều kiện khen thưởng năm nay', 'Lộ trình cần tích lũy tiếp theo']
  ];

  individuals.forEach((ind, idx) => {
    const fc = computeAwardForecast(ind);
    rows.push([
      idx + 1,
      ind.name,
      ind.department,
      ind.start_edu_year || '',
      fc.yearsInEdu || '',
      fc.ldttStreak,
      fc.cstdStreak,
      fc.totalCstdcs,
      fc.eligibleNow.length > 0 ? fc.eligibleNow.join(' | ') : 'Chưa đủ mốc cấp cao',
      fc.nextRoadmap.join(' | ')
    ]);
  });

  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [
    { wch: 5 }, { wch: 24 }, { wch: 22 }, { wch: 14 }, { wch: 14 },
    { wch: 16 }, { wch: 18 }, { wch: 15 }, { wch: 42 }, { wch: 48 }
  ];
  XLSX.utils.book_append_sheet(wb, ws, 'DuBaoKhenThuongND368');
  XLSX.writeFile(wb, '1-Du_Bao_Lo_Trinh_Khen_Thuong_ND368.xlsx');
}

/**
 * Làm tròn tiền thưởng lên hàng chục nghìn đồng theo NĐ 368/2026/NĐ-CP
 * Tương ứng công thức Excel: =ROUNDUP(Hệ_số * Lương_cơ_sở, -4)
 */
export function calcRoundedBonus(coef, baseSalary = BASE_SALARY_2026) {
  const raw = (Number(coef) || 0) * (Number(baseSalary) || BASE_SALARY_2026);
  if (raw <= 0) return 0;
  return Math.ceil(raw / 10000) * 10000;
}

export function getAwardTierMeta(tierKey, isCollective = false) {
  const list = isCollective ? COLLECTIVE_AWARD_TIERS : INDIVIDUAL_AWARD_TIERS;
  return list.find(t => t.key === tierKey) || list[0];
}

export function getBaseTitleMeta(tierKey) {
  return BASE_TITLE_TIERS.find(t => t.key === tierKey) || BASE_TITLE_TIERS[0];
}

export function getHigherAwardMeta(tierKey) {
  return HIGHER_AWARD_TIERS.find(t => t.key === tierKey) || HIGHER_AWARD_TIERS[0];
}

/**
 * Chuẩn hóa bản ghi cũ (nếu từng lưu hình thức cấp trên vào proposed_award)
 */
export function normalizeIndividualAwardFields(ind) {
  const rawBase = ind.proposed_award || 'NONE';
  let baseTitle = rawBase;
  let higherAward = ind.higher_award || 'NONE';

  if (['BK_SO', 'BK_TINH', 'CSTD_TINH', 'BK_THU_TUONG', 'CSTD_TQ'].includes(rawBase)) {
    higherAward = rawBase;
    baseTitle = (ind.quality_rating === 'HTXSNV' || ind.has_initiative) ? 'CSTDCS' : 'LDTT';
  }
  return { baseTitle, higherAward };
}

/**
 * Nguyên tắc Mục VI HD 3492: Cùng thời điểm đạt nhiều danh hiệu chỉ nhận tiền thưởng của danh hiệu cao nhất
 */
export function calcEffectiveIndividualBonus(ind, baseSalary = BASE_SALARY_2026) {
  const { baseTitle, higherAward } = normalizeIndividualAwardFields(ind);
  const baseMeta = getBaseTitleMeta(baseTitle);
  const higherMeta = getHigherAwardMeta(higherAward);
  const maxCoef = Math.max(baseMeta.coef, higherMeta.coef);
  const appliedLabel = (higherMeta.coef >= baseMeta.coef && higherMeta.coef > 0)
    ? higherMeta.label
    : baseMeta.label;
  return {
    baseMeta,
    higherMeta,
    effectiveCoef: maxCoef,
    appliedLabel,
    bonusAmount: calcRoundedBonus(maxCoef, baseSalary)
  };
}

/**
 * Chấm điểm ưu tiên gợi ý chọn CSTĐCS trong trần 10% theo Luật 06/2026 & NĐ 368/2026
 */
export function rankCstdcsCandidates(individuals = []) {
  return individuals
    .filter(ind => {
      if (ind.is_under_discipline_or_probe || ind.is_probation_under_6_months) return false;
      if (ind.quality_rating !== 'HTXSNV' && ind.quality_rating !== 'HTTNV') return false;
      return ind.quality_rating === 'HTXSNV' || !!ind.has_initiative;
    })
    .map(ind => {
      let score = 0;
      const reasons = [];
      const titleLower = String(ind.title || '').toLowerCase();
      const isDirectTeaching = ind.is_direct_teaching ?? (titleLower.includes('giáo viên') || titleLower.includes('tổ trưởng') || titleLower.includes('tổ phó'));
      if (isDirectTeaching) {
        score += 30;
        reasons.push('Trực tiếp giảng dạy (+30)');
      }
      if (ind.has_initiative) {
        score += 25;
        reasons.push('Có sáng kiến/Đề tài KHCN (+25)');
      }
      if (ind.quality_rating === 'HTXSNV') {
        score += 20;
        reasons.push('HTXSNV (+20)');
      }
      if (ind.gender === 'F') {
        score += 10;
        reasons.push('Ưu tiên nữ giới theo NĐ 368 (+10)');
      }
      if (ind.is_maternity_leave) {
        reasons.push('Nghỉ thai sản vẫn tính công tác');
      }
      return { ...ind, priorityScore: score, priorityReasons: reasons };
    })
    .sort((a, b) => b.priorityScore - a.priorityScore);
}

/**
 * Kiểm tra tính hợp lệ của đề xuất khen thưởng cá nhân theo Luật 06/2026, NĐ 368/2026 và HD 3492/HD-SGDĐT
 */
export function validateIndividualAward(rec) {
  const warnings = [];
  const { baseTitle, higherAward } = normalizeIndividualAwardFields(rec);
  if (baseTitle === 'NONE' && higherAward === 'NONE') return { valid: true, warnings };

  if (rec.is_under_discipline_or_probe) {
    warnings.push('Đang xem xét kỷ luật / thanh tra / đơn thư chưa làm rõ: Tạm dừng xét khen thưởng.');
  }

  if (rec.is_probation_under_6_months) {
    warnings.push('Mới tuyển dụng dưới 06 tháng: Không xét danh hiệu Lao động tiên tiến (HD 3492).');
  }

  if (rec.quality_rating === 'HTNV' || rec.quality_rating === 'KHTNV') {
    warnings.push('Xếp loại chất lượng chưa đạt "Hoàn thành tốt nhiệm vụ" trở lên.');
  }

  if (baseTitle === 'CSTDCS') {
    const hasExcellent = rec.quality_rating === 'HTXSNV';
    const hasInitiative = !!rec.has_initiative;
    if (!hasExcellent && !hasInitiative) {
      warnings.push('CSTĐ cơ sở yêu cầu Hoàn thành xuất sắc NV HOẶC có sáng kiến/đề tài KHCN được công nhận bằng văn bản.');
    }
  }

  if (higherAward === 'CSTD_TQ' && Number(rec.council_vote_percent || 0) < 90) {
    warnings.push('Chiến sĩ thi đua toàn quốc yêu cầu tỷ lệ phiếu đồng ý của Hội đồng TĐKT >= 90%.');
  }

  return {
    valid: warnings.length === 0,
    warnings
  };
}

/**
 * Thống kê & kiểm soát trần 20% xếp loại Hoàn thành xuất sắc nhiệm vụ (HTXSNV)
 */
export function computeExcellentCapStats(individuals = []) {
  const totalStaff = individuals.length;
  const excellentCount = individuals.filter(i => i.quality_rating === 'HTXSNV').length;
  const maxExcellentAllowed = Math.floor(totalStaff * 0.2);
  const excellentRatioPercent = totalStaff > 0 ? Number(((excellentCount / totalStaff) * 100).toFixed(1)) : 0;
  return {
    totalStaff,
    excellentCount,
    maxExcellentAllowed,
    excellentRatioPercent,
    isOverExcellentCap: excellentCount > maxExcellentAllowed
  };
}

/**
 * Thống kê & kiểm soát trần 10% Chiến sĩ thi đua cơ sở
 */
export function computeCstdCapStats(individuals = []) {
  let ldttCount = 0;
  let cstdcsCount = 0;

  individuals.forEach(ind => {
    const { baseTitle, higherAward } = normalizeIndividualAwardFields(ind);
    const meta = getBaseTitleMeta(baseTitle);
    if (meta.countsAsLdtt || higherAward !== 'NONE') ldttCount += 1;
    if (meta.countsAsCstd) cstdcsCount += 1;
  });

  const maxCstdcsAllowed = Math.floor(ldttCount * 0.1);
  const cstdcsRatioPercent = ldttCount > 0 ? Number(((cstdcsCount / ldttCount) * 100).toFixed(1)) : 0;
  const isOverCap = cstdcsCount > maxCstdcsAllowed;

  return {
    totalStaff: individuals.length,
    ldttCount,
    cstdcsCount,
    maxCstdcsAllowed,
    cstdcsRatioPercent,
    isOverCap
  };
}

/**
 * Kiểm tra điều kiện tập thể theo HD 3492/HD-SGDĐT & Chương III NĐ 368/2026
 */
export function validateCollectiveAward(dept, deptStats) {
  const warnings = [];
  const tier = dept.proposed_award || 'NONE';
  if (tier === 'NONE') return { valid: true, warnings };

  if (dept.has_disciplined_member) {
    warnings.push('Có cá nhân bị kỷ luật từ cảnh cáo trở lên: Không đủ điều kiện tập thể LĐTT/LĐXS.');
  }

  const ldttRatio = deptStats?.ldttRatio || 0;
  if (ldttRatio < 70 && (tier === 'TTLĐTT' || tier === 'TTLĐXS')) {
    warnings.push(`Tỷ lệ cá nhân đạt LĐTT của tổ hiện là ${ldttRatio}% (yêu cầu >= 70%).`);
  }

  if (tier === 'TTLĐXS') {
    if (dept.quality_rating !== 'HTXSNV') {
      warnings.push('Tập thể LĐXS yêu cầu tập thể xếp loại Hoàn thành xuất sắc nhiệm vụ.');
    }
    if (!dept.all_completed_tasks) {
      warnings.push('Tập thể LĐXS yêu cầu 100% cá nhân hoàn thành nhiệm vụ.');
    }
    if ((deptStats?.cstdcsCount || 0) < 1) {
      warnings.push('Tập thể LĐXS yêu cầu có ít nhất 01 cá nhân đạt Chiến sĩ thi đua cơ sở.');
    }
  }

  if ((tier === 'BK_TINH' || tier === 'CO_CP') && Number(dept.party_excellent_ratio || 0) < 50) {
    warnings.push('Đề nghị khen thưởng cấp cao yêu cầu tổ chức Đảng có ít nhất 50% số năm Hoàn thành xuất sắc nhiệm vụ.');
  }

  if (tier === 'CO_CP' && Number(dept.council_vote_percent || 0) < 80) {
    warnings.push('Cờ thi đua của Chính phủ yêu cầu tỷ lệ phiếu Hội đồng >= 80%.');
  }

  return {
    valid: warnings.length === 0,
    warnings
  };
}

/**
 * Xuất Excel Bảng Tổng Hợp Xét Thi Đua & Chi Tiền Thưởng (Công thức động + Quy tắc tên file 1-...)
 */
export function exportAwardExcel({ individuals = [], collectives = [], schoolYear = '2026 - 2027', baseSalary = BASE_SALARY_2026 }) {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Cá nhân (Tách Danh hiệu cơ sở & Khen thưởng cấp trên; dùng MAX + ROUNDUP)
  const indSheetData = [
    [GOVERNING_BODY, '', '', '', '', '', '', '', '', '', '', '', ''],
    [SCHOOL_NAME, '', '', '', '', '', '', '', '', '', '', '', ''],
    [`BẢNG TỔNG HỢP XÉT THI ĐUA, KHEN THƯỞNG CÁ NHÂN NĂM HỌC ${schoolYear}`, '', '', '', '', '', '', '', '', '', '', '', ''],
    ['(Căn cứ Luật 06/2026/QH16, Nghị định 368/2026/NĐ-CP, Nghị định 161/2026/NĐ-CP - Lương cơ sở 2.530.000 đồng/tháng)', '', '', '', '', '', '', '', '', '', '', '', ''],
    [],
    ['STT', 'Họ và tên', 'Giới tính', 'Chức vụ', 'Tổ / Đơn vị', 'Xếp loại chất lượng', 'Sáng kiến / Đề tài', 'Danh hiệu cơ sở', 'Hệ số cơ sở', 'Đề nghị cấp trên', 'Hệ số cấp trên', 'Tiền thưởng mức cao nhất (VNĐ)', 'Phiếu HĐ (%)', 'Ghi chú / Cảnh báo']
  ];

  const startRow = 7;
  individuals.forEach((ind, idx) => {
    const rowNum = startRow + idx;
    const { baseMeta, higherMeta } = calcEffectiveIndividualBonus(ind, baseSalary);
    const val = validateIndividualAward(ind);
    const ratingLabel = QUALITY_RATINGS.find(q => q.key === ind.quality_rating)?.label || ind.quality_rating;
    const notes = [];
    if (ind.is_maternity_leave) notes.push('Nghỉ thai sản (được tính công tác)');
    if (val.warnings.length > 0) notes.push(val.warnings.join('; '));

    indSheetData.push([
      idx + 1,
      ind.name || '',
      ind.gender === 'F' ? 'Nữ' : 'Nam',
      ind.title || '',
      ind.department || '',
      ratingLabel,
      ind.has_initiative ? (ind.initiative_title || 'Có sáng kiến được công nhận') : 'Không',
      baseMeta.label,
      baseMeta.coef,
      higherMeta.key !== 'NONE' ? higherMeta.label : '-',
      higherMeta.coef,
      { t: 'n', f: `IF(MAX(I${rowNum},K${rowNum})>0,ROUNDUP(MAX(I${rowNum},K${rowNum})*${baseSalary},-4),0)` },
      Number(ind.council_vote_percent || 100),
      notes.join(' | ')
    ]);
  });

  const endRow = startRow + Math.max(0, individuals.length - 1);
  indSheetData.push([]);
  indSheetData.push([
    'TỔNG CỘNG TIỀN THƯỞNG CÁ NHÂN:', '', '', '', '', '', '', '', '', '', '',
    individuals.length > 0 ? { t: 'n', f: `SUM(L${startRow}:L${endRow})` } : 0,
    '', ''
  ]);
  indSheetData.push([
    'KIỂM TRA TRẦN 10% CSTĐCS:', '', '', '',
    'Tổng LĐTT+:', individuals.length > 0 ? { t: 'n', f: `COUNTIF(H${startRow}:H${endRow},"Lao động tiên tiến")+COUNTIF(H${startRow}:H${endRow},"Chiến sĩ thi đua cơ sở")` } : 0,
    'Số CSTĐCS:', individuals.length > 0 ? { t: 'n', f: `COUNTIF(H${startRow}:H${endRow},"Chiến sĩ thi đua cơ sở")` } : 0,
    'Tỷ lệ CSTĐCS (%):', individuals.length > 0 ? { t: 'n', f: `IF(F${endRow + 3}>0,ROUND(H${endRow + 3}/F${endRow + 3}*100,1),0)` } : 0,
    '', '', '', ''
  ]);

  const wsInd = XLSX.utils.aoa_to_sheet(indSheetData);
  wsInd['!cols'] = [
    { wch: 5 }, { wch: 24 }, { wch: 9 }, { wch: 15 }, { wch: 22 },
    { wch: 24 }, { wch: 24 }, { wch: 24 }, { wch: 11 }, { wch: 28 }, { wch: 12 }, { wch: 24 }, { wch: 12 }, { wch: 30 }
  ];
  XLSX.utils.book_append_sheet(wb, wsInd, 'XetThiDuaCaNhan');

  // Sheet 2: Tập thể
  const colSheetData = [
    [`BẢNG TỔNG HỢP XÉT THI ĐUA TẬP THỂ NĂM HỌC ${schoolYear}`, '', '', '', '', '', '', '', '', ''],
    ['STT', 'Tên Tổ / Đơn vị', 'Tổng số VC', 'Số đạt LĐTT', 'Tỷ lệ LĐTT (%)', 'Số CSTĐCS', 'Danh hiệu đề xuất', 'Hệ số', 'Tiền thưởng làm tròn (VNĐ)', 'Phiếu HĐ (%)']
  ];
  collectives.forEach((col, idx) => {
    const rowNum = 3 + idx;
    const tierMeta = getAwardTierMeta(col.proposed_award, true);
    colSheetData.push([
      idx + 1,
      col.name,
      col.totalStaff || 0,
      col.ldttCount || 0,
      col.ldttRatio || 0,
      col.cstdcsCount || 0,
      tierMeta.label,
      tierMeta.coef,
      { t: 'n', f: `IF(H${rowNum}>0,ROUNDUP(H${rowNum}*${baseSalary},-4),0)` },
      Number(col.council_vote_percent || 100)
    ]);
  });
  const wsCol = XLSX.utils.aoa_to_sheet(colSheetData);
  wsCol['!cols'] = [
    { wch: 5 }, { wch: 26 }, { wch: 12 }, { wch: 12 }, { wch: 14 }, { wch: 12 }, { wch: 32 }, { wch: 8 }, { wch: 22 }, { wch: 12 }
  ];
  XLSX.utils.book_append_sheet(wb, wsCol, 'XetThiDuaTapThe');

  const safeYear = schoolYear.replace(/\s+/g, '_').replace(/-/g, '_');
  XLSX.writeFile(wb, `1-Bang_Tong_Hop_Xet_Thi_Dua_Khen_Thuong_${safeYear}.xlsx`);
}

function triggerWordDocDownload(htmlContent, filename) {
  const fullHtml = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset='utf-8'>
      <style>
        @page { size: A4; margin: 20mm 15mm 20mm 30mm; }
        body { font-family: "Times New Roman", serif; font-size: 13pt; line-height: 1.4; color: #000000; }
        p { margin: 4pt 0; text-align: justify; }
        table.header-table { width: 100%; border-collapse: collapse; margin-bottom: 12pt; }
        table.header-table td { vertical-align: top; text-align: center; padding: 0; border: none; }
        table.data-table { width: 100%; border-collapse: collapse; margin: 8pt 0; font-size: 12pt; }
        table.data-table th, table.data-table td { border: 1px solid #000000; padding: 5pt 6pt; text-align: left; background-color: transparent; }
        table.data-table th { font-weight: bold; text-align: center; }
        .doc-title { text-align: center; font-weight: bold; font-size: 14pt; margin: 10pt 0 4pt 0; text-transform: uppercase; }
        .doc-subtitle { text-align: center; font-weight: bold; font-size: 13pt; margin-bottom: 12pt; }
        .sign-table { width: 100%; border-collapse: collapse; margin-top: 16pt; }
        .sign-table td { width: 50%; vertical-align: top; text-align: center; border: none; }
      </style>
    </head>
    <body>${htmlContent}</body>
    </html>
  `;
  const blob = new Blob(['\ufeff', fullHtml], { type: 'application/msword;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function buildAdminHeaderHtml(docNumberStr, docDateStr) {
  return `
    <table class="header-table">
      <tr>
        <td style="width:45%;">
          <div style="font-size:12pt;">${GOVERNING_BODY}</div>
          <div style="font-size:12.5pt; font-weight:bold;"><u>${SCHOOL_NAME}</u></div>
          <div style="font-size:12pt; margin-top:4pt;">Số: ${docNumberStr}</div>
        </td>
        <td style="width:55%;">
          <div style="font-size:12.5pt; font-weight:bold;">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
          <div style="font-size:13pt; font-weight:bold;"><u>Độc lập - Tự do - Hạnh phúc</u></div>
          <div style="font-size:12.5pt; font-style:italic; margin-top:4pt;">${SCHOOL_LOCATION}, ${docDateStr}</div>
        </td>
      </tr>
    </table>
  `;
}

/**
 * Xuất văn bản hành chính Word chuẩn Nghị định 30/2020/NĐ-CP (không tô màu nền tiêu đề bảng, không viết tắt căn cứ)
 * Hỗ trợ 6 mẫu: council_decision | dept_minutes | minutes | submission | decision | achievement_report
 */
export function exportAwardWordDoc({
  docType,
  individuals = [],
  collectives = [],
  councilMembers = DEFAULT_COUNCIL_MEMBERS,
  schoolYear = '2026 - 2027',
  docNumber = '.../...',
  targetDept = '',
  targetIndividual = null
}) {
  const now = new Date();
  const docDateStr = `ngày ${String(now.getDate()).padStart(2, '0')} tháng ${String(now.getMonth() + 1).padStart(2, '0')} năm ${now.getFullYear()}`;
  const capStats = computeCstdCapStats(individuals);
  const awardedInds = individuals.filter(i => {
    const { baseTitle, higherAward } = normalizeIndividualAwardFields(i);
    return baseTitle !== 'NONE' || higherAward !== 'NONE';
  });
  const awardedCols = collectives.filter(c => c.proposed_award && c.proposed_award !== 'NONE');

  const buildRowsHtml = (list) => list.map((ind, idx) => {
    const { baseMeta, higherMeta, bonusAmount } = calcEffectiveIndividualBonus(ind);
    const titleParts = [];
    if (baseMeta.key !== 'NONE') titleParts.push(baseMeta.label);
    if (higherMeta.key !== 'NONE') titleParts.push(`Đề nghị: ${higherMeta.label}`);
    return `
      <tr>
        <td style="text-align:center;">${idx + 1}</td>
        <td>${ind.name}</td>
        <td>${ind.title || 'Viên chức'}</td>
        <td>${ind.department || ''}</td>
        <td>${titleParts.join('; ')}</td>
        <td style="text-align:right;">${bonusAmount > 0 ? bonusAmount.toLocaleString('vi-VN') : '-'}</td>
      </tr>
    `;
  }).join('');

  const tableRowsHtml = buildRowsHtml(awardedInds);

  // 1. QUYẾT ĐỊNH KIỆN TOÀN HỘI ĐỒNG TĐKT
  if (docType === 'council_decision') {
    const councilRows = councilMembers.map((m, idx) => `
      <tr>
        <td style="text-align:center;">${idx + 1}</td>
        <td>${m.name}</td>
        <td>${m.title}</td>
        <td>${m.department || ''}</td>
        <td>${m.role}</td>
      </tr>
    `).join('');
    const html = `
      ${buildAdminHeaderHtml(docNumber || '01/QĐ-CBQ', docDateStr)}
      <div class="doc-title">QUYẾT ĐỊNH</div>
      <div class="doc-subtitle">Về việc kiện toàn Hội đồng Thi đua – Khen thưởng năm học ${schoolYear}</div>
      <div style="text-align:center; font-weight:bold; margin-bottom:10pt;">HIỆU TRƯỞNG ${SCHOOL_NAME}</div>
      <p><i>Căn cứ chức năng, nhiệm vụ và quyền hạn của Hiệu trưởng trường trung học phổ thông;</i></p>
      ${LEGAL_BASIS_LIST.map(l => `<p><i>Căn cứ ${l}</i></p>`).join('')}
      <p><i>Xét đề nghị của Bộ phận Văn phòng và Tổ chuyên môn thuộc ${SCHOOL_NAME},</i></p>
      <div style="text-align:center; font-weight:bold; margin:8pt 0;">QUYẾT ĐỊNH:</div>
      <p><b>Điều 1.</b> Kiện toàn Hội đồng Thi đua – Khen thưởng ${SCHOOL_NAME} năm học ${schoolYear} gồm các ông, bà có tên sau (không bao gồm đại diện tổ chức Công đoàn cơ sở theo quy định mới):</p>
      <table class="data-table">
        <thead>
          <tr><th>STT</th><th>Họ và tên</th><th>Chức vụ</th><th>Đơn vị</th><th>Nhiệm vụ trong Hội đồng</th></tr>
        </thead>
        <tbody>${councilRows}</tbody>
      </table>
      <p><b>Điều 2.</b> Hội đồng Thi đua – Khen thưởng có trách nhiệm tham mưu giúp Hiệu trưởng tổ chức phát động phong trào thi đua, kiểm soát tỷ lệ danh hiệu Chiến sĩ thi đua cơ sở không quá 10% tổng số cá nhân đạt danh hiệu Lao động tiên tiến và thẩm định hồ sơ khen thưởng theo đúng quy định hiện hành.</p>
      <p><b>Điều 3.</b> Bộ phận Văn phòng, các Tổ chuyên môn và các ông, bà có tên tại Điều 1 chịu trách nhiệm thi hành Quyết định này./.</p>
      <table class="sign-table">
        <tr>
          <td style="text-align:left; font-size:11pt;"><b><i>Nơi nhận:</i></b><br/>- Sở Giáo dục và Đào tạo Đắk Lắk (để b/c);<br/>- Như Điều 3;<br/>- Lưu: Văn thư, Hội đồng Thi đua – Khen thưởng.</td>
          <td><b>HIỆU TRƯỞNG</b><br/><br/><br/><br/><b>${PRINCIPAL_NAME}</b></td>
        </tr>
      </table>
    `;
    triggerWordDocDownload(html, `1-Quyet_Dinh_Kien_Toan_Hoi_Dong_TDKT_${schoolYear.replace(/\s+/g, '')}.doc`);
    return;
  }

  // 2. BIÊN BẢN HỌP BÌNH XÉT CẤP TỔ CHUYÊN MÔN / VĂN PHÒNG
  if (docType === 'dept_minutes') {
    const deptName = targetDept || 'Tổ Chuyên Môn';
    const deptInds = individuals.filter(i => !targetDept || i.department === targetDept);
    const deptAwarded = deptInds.filter(i => {
      const { baseTitle, higherAward } = normalizeIndividualAwardFields(i);
      return baseTitle !== 'NONE' || higherAward !== 'NONE';
    });
    const html = `
      ${buildAdminHeaderHtml(docNumber || '01/BB-TCM', docDateStr)}
      <div class="doc-title">BIÊN BẢN HỌP BÌNH XÉT THI ĐUA – KHEN THƯỞNG CẤP TỔ</div>
      <div class="doc-subtitle">${deptName.toUpperCase()} – NĂM HỌC ${schoolYear}</div>
      <p>Hôm nay, ${docDateStr}, tập thể viên chức, người lao động thuộc <b>${deptName}</b> tiến hành họp bình xét các danh hiệu thi đua và hình thức khen thưởng năm học ${schoolYear}.</p>
      <p><b>I. Thành phần tham dự:</b> Tổng số viên chức, người lao động của tổ: <b>${deptInds.length}</b> người.</p>
      <p><b>II. Căn cứ pháp lý áp dụng:</b></p>
      ${LEGAL_BASIS_LIST.map(l => `<p>- ${l}</p>`).join('')}
      <p><b>III. Kết quả bình xét tại Tổ:</b></p>
      <table class="data-table">
        <thead>
          <tr><th>STT</th><th>Họ và tên</th><th>Chức vụ</th><th>Tổ / Đơn vị</th><th>Danh hiệu đề xuất</th><th>Tiền thưởng dự kiến (đồng)</th></tr>
        </thead>
        <tbody>${buildRowsHtml(deptAwarded) || '<tr><td colspan="6" style="text-align:center;">Chưa có đề xuất</td></tr>'}</tbody>
      </table>
      <p>Biên bản được thông qua trước toàn thể thành viên của ${deptName} và nhất trí trình Hội đồng Thi đua – Khen thưởng nhà trường xem xét, quyết định./.</p>
      <table class="sign-table">
        <tr>
          <td><b>THƯ KÝ CUỘC HỌP</b><br/><br/><br/><br/><i>(Ký, ghi rõ họ tên)</i></td>
          <td><b>TỔ TRƯỞNG</b><br/><br/><br/><br/><i>(Ký, ghi rõ họ tên)</i></td>
        </tr>
      </table>
    `;
    triggerWordDocDownload(html, `2-Bien_Ban_Binh_Xet_To_${deptName.replace(/\s+/g, '_')}.doc`);
    return;
  }

  // 3. BÁO CÁO THÀNH TÍCH CÁ NHÂN (MẪU PHỤ LỤC I NGHỊ ĐỊNH 368/2026/NĐ-CP)
  if (docType === 'achievement_report') {
    const person = targetIndividual || awardedInds[0] || individuals[0] || { name: '...................', title: 'Giáo viên', department: '...................' };
    const { baseMeta, higherMeta } = calcEffectiveIndividualBonus(person);
    const targetTitle = higherMeta.key !== 'NONE' ? higherMeta.label : baseMeta.label;
    const html = `
      <div style="text-align:center; font-weight:bold; font-size:12pt;">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
      <div style="text-align:center; font-weight:bold; font-size:13pt; margin-bottom:10pt;"><u>Độc lập - Tự do - Hạnh phúc</u></div>
      <div style="text-align:right; font-style:italic; font-size:12pt; margin-bottom:10pt;">${SCHOOL_LOCATION}, ${docDateStr}</div>
      <div class="doc-title">BÁO CÁO THÀNH TÍCH</div>
      <div class="doc-subtitle">Đề nghị xét tặng danh hiệu "${targetTitle}" năm học ${schoolYear}</div>
      <div style="text-align:center; font-style:italic; font-size:11pt; margin-bottom:10pt;">(Ban hành kèm theo Phụ lục I Nghị định số 368/2026/NĐ-CP ngày 25 tháng 9 năm 2026 của Chính phủ)</div>
      <p><b>I. SƠ LƯỢC LÝ LỊCH</b></p>
      <p>- Họ và tên: <b>${person.name}</b>; Giới tính: ${person.gender === 'F' ? 'Nữ' : 'Nam'}.</p>
      <p>- Chức vụ, đơn vị công tác: ${person.title || 'Giáo viên'}, ${person.department || ''}, ${SCHOOL_NAME}.</p>
      <p>- Năm bắt đầu công tác trong ngành giáo dục: ${person.start_edu_year || '.........'}.</p>
      <p><b>II. THÀNH TÍCH ĐẠT ĐƯỢC</b></p>
      <p>1. Quyền hạn, nhiệm vụ được giao: Thực hiện công tác giảng dạy, giáo dục học sinh và các nhiệm vụ chuyên môn theo phân công của Lãnh đạo nhà trường.</p>
      <p>2. Thành tích đạt được trong năm học ${schoolYear}:</p>
      <p>- Kết quả xếp loại chất lượng viên chức: <b>${QUALITY_RATINGS.find(q => q.key === person.quality_rating)?.label || ''}</b>.</p>
      <p>- Sáng kiến, đề tài khoa học công nghệ và đổi mới sáng tạo: ${person.has_initiative ? (person.initiative_title || 'Đã được cấp có thẩm quyền công nhận bằng văn bản') : '................................................'}.</p>
      <p><b>III. CÁC HÌNH THỨC ĐÃ ĐƯỢC KHEN THƯỞNG</b></p>
      <p>- Lịch sử danh hiệu các năm học: ${HISTORY_SCHOOL_YEARS.map(y => `${y}: ${HISTORY_YEAR_OPTIONS.find(o => o.key === (person.history_years?.[y] || 'NONE'))?.short || '-'}`).join('; ')}.</p>
      <table class="sign-table">
        <tr>
          <td><b>XÁC NHẬN CỦA LÃNH ĐẠO ĐƠN VỊ</b><br/><b>HIỆU TRƯỞNG</b><br/><br/><br/><b>${PRINCIPAL_NAME}</b></td>
          <td><b>NGƯỜI BÁO CÁO THÀNH TÍCH</b><br/><br/><br/><br/><b>${person.name}</b></td>
        </tr>
      </table>
    `;
    triggerWordDocDownload(html, `6-Bao_Cao_Thanh_Tich_${String(person.name || 'CaNhan').replace(/\s+/g, '_')}.doc`);
    return;
  }

  // 4. BIÊN BẢN HỌP HỘI ĐỒNG TĐKT NHÀ TRƯỜNG
  if (docType === 'minutes') {
    const html = `
      ${buildAdminHeaderHtml(docNumber || '02/BB-HĐTĐKT', docDateStr)}
      <div class="doc-title">BIÊN BẢN HỌP HỘI ĐỒNG THI ĐUA – KHEN THƯỞNG</div>
      <div class="doc-subtitle">Về việc bình xét danh hiệu thi đua và khen thưởng năm học ${schoolYear}</div>
      <p>Hôm nay, ${docDateStr}, tại phòng họp ${SCHOOL_NAME}, Hội đồng Thi đua – Khen thưởng nhà trường tiến hành họp bình xét danh hiệu thi đua năm học ${schoolYear}.</p>
      <p><b>I. Thành phần tham dự:</b></p>
      ${councilMembers.map((m, i) => `<p>${i + 1}. Bà/Ông <b>${m.name}</b> – ${m.title} – ${m.role}.</p>`).join('')}
      <p><b>II. Căn cứ pháp lý áp dụng:</b></p>
      ${LEGAL_BASIS_LIST.map(l => `<p>- ${l}</p>`).join('')}
      <p><b>III. Kết quả kiểm tra tỷ lệ và bình xét:</b></p>
      <p>- Tổng số viên chức, người lao động được xét: <b>${capStats.totalStaff}</b> người.</p>
      <p>- Tổng số đạt danh hiệu Lao động tiên tiến trở lên: <b>${capStats.ldttCount}</b> người.</p>
      <p>- Số lượng đề nghị Chiến sĩ thi đua cơ sở: <b>${capStats.cstdcsCount}</b> người (chiếm <b>${capStats.cstdcsRatioPercent}%</b>; trần tối đa 10% là <b>${capStats.maxCstdcsAllowed}</b> người – <b>${capStats.isOverCap ? 'CẢNH BÁO VƯỢT TRẦN' : 'ĐẢM BẢO QUY ĐỊNH'}</b>).</p>
      <p>- Số tập thể được đề nghị khen thưởng: <b>${awardedCols.length}</b> tập thể.</p>
      <table class="data-table">
        <thead>
          <tr><th>STT</th><th>Họ và tên</th><th>Chức vụ</th><th>Tổ / Đơn vị</th><th>Danh hiệu đề xuất</th><th>Tiền thưởng mức cao nhất (đồng)</th></tr>
        </thead>
        <tbody>${tableRowsHtml || '<tr><td colspan="6" style="text-align:center;">Chưa có dữ liệu đề xuất</td></tr>'}</tbody>
      </table>
      <table class="sign-table">
        <tr>
          <td><b>THƯ KÝ HỘI ĐỒNG</b><br/><br/><br/><br/><i>(Ký, ghi rõ họ tên)</i></td>
          <td><b>CHỦ TỊCH HỘI ĐỒNG</b><br/><b>HIỆU TRƯỞNG</b><br/><br/><br/><b>${PRINCIPAL_NAME}</b></td>
        </tr>
      </table>
    `;
    triggerWordDocDownload(html, `3-Bien_Ban_Hop_Hoi_Dong_TDKT_${schoolYear.replace(/\s+/g, '')}.doc`);
    return;
  }

  // 5. TỜ TRÌNH ĐỀ NGHỊ KHEN THƯỞNG SỞ GD&ĐT
  if (docType === 'submission') {
    const html = `
      ${buildAdminHeaderHtml(docNumber || '03/TTr-CBQ', docDateStr)}
      <div class="doc-title">TỜ TRÌNH</div>
      <div class="doc-subtitle">Về việc đề nghị công nhận danh hiệu thi đua và khen thưởng năm học ${schoolYear}</div>
      <p style="text-align:center;">Kính gửi: Giám đốc Sở Giáo dục và Đào tạo Đắk Lắk.</p>
      <p>Căn cứ ${LEGAL_BASIS_LIST.join(' ')}</p>
      <p>Căn cứ Biên bản họp Hội đồng Thi đua – Khen thưởng ${SCHOOL_NAME} ${docDateStr}, Lãnh đạo nhà trường kính trình Giám đốc Sở Giáo dục và Đào tạo Đắk Lắk xem xét, công nhận danh hiệu thi đua và khen thưởng cho các tập thể, cá nhân viên chức, người lao động thuộc ${SCHOOL_NAME} năm học ${schoolYear} như sau:</p>
      <p>1. Cá nhân đề nghị khen thưởng: <b>${awardedInds.length}</b> viên chức, người lao động (trong đó Chiến sĩ thi đua cơ sở: <b>${capStats.cstdcsCount}</b> người, chiếm ${capStats.cstdcsRatioPercent}% tổng số Lao động tiên tiến).</p>
      <p>2. Tập thể đề nghị khen thưởng: <b>${awardedCols.length}</b> tập thể.</p>
      <table class="data-table">
        <thead>
          <tr><th>STT</th><th>Họ và tên</th><th>Chức vụ</th><th>Tổ / Đơn vị</th><th>Danh hiệu đề nghị</th><th>Tiền thưởng mức cao nhất (đồng)</th></tr>
        </thead>
        <tbody>${tableRowsHtml || '<tr><td colspan="6" style="text-align:center;">Chưa có dữ liệu</td></tr>'}</tbody>
      </table>
      <p>Lãnh đạo ${SCHOOL_NAME} kính trình Sở Giáo dục và Đào tạo Đắk Lắk xem xét, quyết định./.</p>
      <table class="sign-table">
        <tr>
          <td style="text-align:left; font-size:11pt;"><b><i>Nơi nhận:</i></b><br/>- Như trên;<br/>- Lưu: Văn thư, Hội đồng Thi đua – Khen thưởng.</td>
          <td><b>HIỆU TRƯỞNG</b><br/><br/><br/><br/><b>${PRINCIPAL_NAME}</b></td>
        </tr>
      </table>
    `;
    triggerWordDocDownload(html, `4-To_Trinh_De_Nghi_Khen_Thuong_${schoolYear.replace(/\s+/g, '')}.doc`);
    return;
  }

  // 6. QUYẾT ĐỊNH CÔNG NHẬN DANH HIỆU CẤP TRƯỜNG
  const html = `
    ${buildAdminHeaderHtml(docNumber || '04/QĐ-CBQ', docDateStr)}
    <div class="doc-title">QUYẾT ĐỊNH</div>
    <div class="doc-subtitle">Về việc công nhận danh hiệu thi đua đối với viên chức, người lao động năm học ${schoolYear}</div>
    <div style="text-align:center; font-weight:bold; margin-bottom:10pt;">HIỆU TRƯỞNG ${SCHOOL_NAME}</div>
    <p><i>Căn cứ chức năng, nhiệm vụ và quyền hạn của Hiệu trưởng trường trung học phổ thông;</i></p>
    ${LEGAL_BASIS_LIST.map(l => `<p><i>Căn cứ ${l}</i></p>`).join('')}
    <p><i>Xét đề nghị của Hội đồng Thi đua – Khen thưởng ${SCHOOL_NAME},</i></p>
    <div style="text-align:center; font-weight:bold; margin:8pt 0;">QUYẾT ĐỊNH:</div>
    <p><b>Điều 1.</b> Công nhận danh hiệu thi đua năm học ${schoolYear} cho <b>${awardedInds.length}</b> viên chức, người lao động của ${SCHOOL_NAME} (có danh sách kèm theo).</p>
    <p><b>Điều 2.</b> Mức tiền thưởng được tính trên mức lương cơ sở 2.530.000 đồng/tháng theo Nghị định số 161/2026/NĐ-CP và làm tròn lên hàng chục nghìn đồng theo Nghị định số 368/2026/NĐ-CP; trường hợp cùng thời điểm đạt nhiều danh hiệu chỉ nhận tiền thưởng của danh hiệu cao nhất theo Hướng dẫn số 3492/HD-SGDĐT, trích từ Quỹ Thi đua, khen thưởng của nhà trường.</p>
    <p><b>Điều 3.</b> Các Tổ chuyên môn, Tổ Văn phòng, bộ phận Tài vụ và các viên chức, người lao động có tên tại Điều 1 căn cứ Quyết định thi hành./.</p>
    <table class="data-table">
      <thead>
        <tr><th>STT</th><th>Họ và tên</th><th>Chức vụ</th><th>Tổ / Đơn vị</th><th>Danh hiệu được công nhận</th><th>Tiền thưởng (đồng)</th></tr>
      </thead>
      <tbody>${tableRowsHtml || '<tr><td colspan="6" style="text-align:center;">Chưa có dữ liệu</td></tr>'}</tbody>
    </table>
    <table class="sign-table">
      <tr>
        <td style="text-align:left; font-size:11pt;"><b><i>Nơi nhận:</i></b><br/>- Như Điều 3;<br/>- Lưu: Văn thư, Hội đồng Thi đua – Khen thưởng.</td>
        <td><b>HIỆU TRƯỞNG</b><br/><br/><br/><br/><b>${PRINCIPAL_NAME}</b></td>
      </tr>
    </table>
  `;
  triggerWordDocDownload(html, `5-Quyet_Dinh_Cong_Nhan_Danh_Hieu_TDKT_${schoolYear.replace(/\s+/g, '')}.doc`);
}

/**
 * Xuất Bộ Công Cụ Excel Thương Mại (Dùng chung cho mọi Trường THPT, công thức động 100% 5 Sheet)
 */
export function exportCommercialAwardTemplateExcel(maxRows = 150) {
  const wb = XLSX.utils.book_new();

  // ==================== SHEET 1: CẤU HÌNH THÔNG SỐ & BẢNG HỆ SỐ ====================
  const configRows = [
    ['BỘ CÔNG CỤ XÉT THI ĐUA, KHEN THƯỞNG & DỰ BÁO LỘ TRÌNH TRƯỜNG THPT (CHUẨN NĐ 368/2026/NĐ-CP)'],
    ['Hướng dẫn: Thay đổi thông tin trường ở cột B và bảng hệ số ở cột D-E, toàn bộ các sheet khác sẽ tự động cập nhật!'],
    [],
    ['THÔNG SỐ ĐƠN VỊ', 'GIÁ TRỊ NHẬP', '', 'BẢNG MÃ DANH HIỆU & HỆ SỐ CÁ NHÂN', 'HỆ SỐ (LƯƠNG CƠ SỞ)'],
    ['Sở GD&ĐT chủ quản', 'SỞ GIÁO DỤC VÀ ĐÀO TẠO ...', '', 'LĐTT', 0.3],
    ['Tên Trường THPT', 'TRƯỜNG THPT ...', '', 'CSTĐCS', 1.0],
    ['Năm học xét thi đua', '2026 - 2027', '', 'GK_SỞ', 0.3],
    ['Hiệu trưởng ký quyết định', 'Họ tên Hiệu trưởng', '', 'BK_TỈNH_BỘ', 1.5],
    ['Mức lương cơ sở (NĐ 161/2026)', 2530000, '', 'CSTĐ_TỈNH', 3.0],
    ['Tỷ lệ trần tối đa CSTĐCS (%)', 0.1, '', 'BK_THỦ_TƯỚNG', 3.5],
    ['Năm xét hiện tại (dự báo)', 2027, '', 'CSTĐ_TQ', 4.5],
    ['', '', '', 'Không xét', 0],
    [],
    ['', '', '', 'BẢNG HỆ SỐ KHEN THƯỞNG TẬP THỂ', 'HỆ SỐ (LƯƠNG CƠ SỞ)'],
    ['', '', '', 'Tập thể LĐTT', 0.8],
    ['', '', '', 'Tập thể LĐXS', 1.5],
    ['', '', '', 'GK Sở GD (Tập thể)', 0.6],
    ['', '', '', 'Bằng khen Tỉnh/Bộ (Tập thể)', 3.0],
    ['', '', '', 'Cờ thi đua Chính phủ', 12.0],
    ['', '', '', 'Không xét', 0]
  ];
  const wsConfig = XLSX.utils.aoa_to_sheet(configRows);
  wsConfig['!cols'] = [{ wch: 30 }, { wch: 32 }, { wch: 4 }, { wch: 30 }, { wch: 22 }];
  XLSX.utils.book_append_sheet(wb, wsConfig, '1_CauHinh_ThongSo');

  // ==================== SHEET 2: XÉT THI ĐUA CÁ NHÂN (CÔNG THỨC ĐỘNG) ====================
  const startRow = 7;
  const endRow = startRow + maxRows - 1;
  const indRows = [
    [{ t: 's', f: `'1_CauHinh_ThongSo'!B5` }],
    [{ t: 's', f: `'1_CauHinh_ThongSo'!B6` }],
    [{ t: 's', f: `"BẢNG XÉT THI ĐUA, KHEN THƯỞNG CÁ NHÂN NĂM HỌC "&'1_CauHinh_ThongSo'!B7` }],
    [
      'Tổng VC:', { t: 'n', f: `COUNTA(B${startRow}:B${endRow})` },
      'Đạt LĐTT+:', { t: 'n', f: `COUNTIF(I${startRow}:I${endRow},"LĐTT")+COUNTIF(I${startRow}:I${endRow},"CSTĐCS")+COUNTIF(I${startRow}:I${endRow},"GK_SỞ")+COUNTIF(I${startRow}:I${endRow},"BK_TỈNH_BỘ")+COUNTIF(I${startRow}:I${endRow},"CSTĐ_TỈNH")` },
      'Trần 10% CSTĐCS:', { t: 'n', f: `INT(D4*'1_CauHinh_ThongSo'!B10)` },
      'Số CSTĐCS thực tế:', { t: 'n', f: `COUNTIF(I${startRow}:I${endRow},"CSTĐCS")` },
      'Kiểm soát trần:', { t: 's', f: `IF(H4>F4,"⚠️ VƯỢT TRẦN 10%","✅ ĐẠT CHUẨN <= 10%")` },
      'Tổng quỹ thưởng (đ):', { t: 'n', f: `SUM(L${startRow}:L${endRow})` }
    ],
    [],
    [
      'STT', 'Họ và tên', 'Giới tính (Nam/Nữ)', 'Chức vụ', 'Tổ / Đơn vị',
      'Xếp loại VC (HTXSNV/HTTNV/HTNV/KHTNV)', 'Có Sáng kiến (Có/Không)',
      'Tập sự <6T hoặc Kỷ luật (Có/Không)', 'Danh hiệu đề xuất (Nhập theo mã Bảng Cấu Hình)',
      'Kiểm tra hợp lệ tự động', 'Hệ số thưởng', 'Tiền thưởng làm tròn (VNĐ)'
    ]
  ];

  const sampleInds = [
    ['Nguyễn Văn A', 'Nam', 'Giáo viên', 'Tổ Toán', 'HTXSNV', 'Có', 'Không', 'CSTĐCS'],
    ['Trần Thị B', 'Nữ', 'Tổ trưởng', 'Tổ Ngữ Văn', 'HTXSNV', 'Có', 'Không', 'BK_TỈNH_BỘ'],
    ['Lê Thị C', 'Nữ', 'Giáo viên', 'Tổ Toán', 'HTTNV', 'Không', 'Không', 'LĐTT'],
    ['Phạm Văn D', 'Nam', 'Giáo viên', 'Tổ Vật Lý - Hóa học', 'HTTNV', 'Không', 'Có', 'LĐTT'],
    ['Hoàng Thị E', 'Nữ', 'Nhân viên', 'Tổ Văn Phòng', 'HTTNV', 'Không', 'Không', 'LĐTT']
  ];

  for (let i = 0; i < maxRows; i++) {
    const r = startRow + i;
    const sample = sampleInds[i] || ['', '', '', '', '', '', '', ''];
    indRows.push([
      i + 1,
      sample[0],
      sample[1],
      sample[2],
      sample[3],
      sample[4],
      sample[5],
      sample[6],
      sample[7],
      {
        t: 's',
        f: `IF(B${r}="","",IF(OR(I${r}="",I${r}="Không xét"),"-",IF(H${r}="Có","⚠️ Tạm dừng/Không xét (Kỷ luật hoặc <6T)",IF(OR(F${r}="HTNV",F${r}="KHTNV"),"⚠️ Chưa đạt HTTNV+",IF(AND(I${r}="CSTĐCS",F${r}<>"HTXSNV",G${r}<>"Có"),"⚠️ CSTĐCS cần HTXSNV hoặc Sáng kiến","✅ Hợp lệ")))))`
      },
      {
        t: 'n',
        f: `IF(B${r}="",0,IFERROR(VLOOKUP(I${r},'1_CauHinh_ThongSo'!$D$5:$E$12,2,FALSE),0))`
      },
      {
        t: 'n',
        f: `IF(K${r}>0,ROUNDUP(K${r}*'1_CauHinh_ThongSo'!$B$9,-4),0)`
      }
    ]);
  }
  const wsInd = XLSX.utils.aoa_to_sheet(indRows);
  wsInd['!cols'] = [
    { wch: 5 }, { wch: 22 }, { wch: 12 }, { wch: 14 }, { wch: 20 },
    { wch: 24 }, { wch: 16 }, { wch: 20 }, { wch: 20 }, { wch: 30 }, { wch: 12 }, { wch: 22 }
  ];
  XLSX.utils.book_append_sheet(wb, wsInd, '2_Xet_Ca_Nhan');

  // ==================== SHEET 3: XÉT TẬP THỂ (TỰ ĐỘNG ĐẾM TỪ SHEET 2) ====================
  const colRows = [
    ['BẢNG BÌNH XÉT THI ĐUA TẬP THỂ (TỰ ĐỘNG LIÊN KẾT SỐ LIỆU TỪ SHEET CÁ NHÂN)'],
    [],
    ['STT', 'Tên Tổ / Đơn vị', 'Tổng số VC', 'Số đạt LĐTT+', 'Tỷ lệ LĐTT (%)', 'Số CSTĐCS', 'Có cá nhân kỷ luật >= Cảnh cáo (Có/Không)', 'Danh hiệu tập thể đề xuất', 'Kiểm tra ĐK Tập thể', 'Hệ số', 'Tiền thưởng làm tròn (VNĐ)']
  ];
  const sampleDepts = ['Tổ Toán', 'Tổ Ngữ Văn', 'Tổ Tin học - Ngoại Ngữ', 'Tổ Vật Lý - Hóa học', 'Tổ Sinh học', 'Tổ Sử - Địa - GDKT&PL', 'Tổ GDTC - QPAN', 'Tổ Văn Phòng', 'Lãnh đạo trường', '', '', ''];
  sampleDepts.forEach((deptName, idx) => {
    const r = 4 + idx;
    colRows.push([
      idx + 1,
      deptName,
      { t: 'n', f: `IF(B${r}="",0,COUNTIF('2_Xet_Ca_Nhan'!$E$${startRow}:$E$${endRow},B${r}))` },
      { t: 'n', f: `IF(B${r}="",0,COUNTIFS('2_Xet_Ca_Nhan'!$E$${startRow}:$E$${endRow},B${r},'2_Xet_Ca_Nhan'!$I$${startRow}:$I$${endRow},"LĐTT")+COUNTIFS('2_Xet_Ca_Nhan'!$E$${startRow}:$E$${endRow},B${r},'2_Xet_Ca_Nhan'!$I$${startRow}:$I$${endRow},"CSTĐCS")+COUNTIFS('2_Xet_Ca_Nhan'!$E$${startRow}:$E$${endRow},B${r},'2_Xet_Ca_Nhan'!$I$${startRow}:$I$${endRow},"BK_TỈNH_BỘ"))` },
      { t: 'n', f: `IF(C${r}>0,ROUND(D${r}/C${r}*100,1),0)` },
      { t: 'n', f: `IF(B${r}="",0,COUNTIFS('2_Xet_Ca_Nhan'!$E$${startRow}:$E$${endRow},B${r},'2_Xet_Ca_Nhan'!$I$${startRow}:$I$${endRow},"CSTĐCS"))` },
      'Không',
      idx === 0 ? 'Tập thể LĐXS' : (deptName ? 'Tập thể LĐTT' : ''),
      { t: 's', f: `IF(OR(B${r}="",H${r}="",H${r}="Không xét"),"-",IF(G${r}="Có","⚠️ Có cá nhân kỷ luật",IF(E${r}<70,"⚠️ Tỷ lệ LĐTT < 70%",IF(AND(H${r}="Tập thể LĐXS",F${r}<1),"⚠️ TTLĐXS cần >=1 CSTĐCS","✅ Đủ điều kiện"))))` },
      { t: 'n', f: `IF(B${r}="",0,IFERROR(VLOOKUP(H${r},'1_CauHinh_ThongSo'!$D$15:$E$20,2,FALSE),0))` },
      { t: 'n', f: `IF(J${r}>0,ROUNDUP(J${r}*'1_CauHinh_ThongSo'!$B$9,-4),0)` }
    ]);
  });
  const wsCol = XLSX.utils.aoa_to_sheet(colRows);
  wsCol['!cols'] = [
    { wch: 5 }, { wch: 24 }, { wch: 12 }, { wch: 12 }, { wch: 14 }, { wch: 12 }, { wch: 22 }, { wch: 24 }, { wch: 24 }, { wch: 10 }, { wch: 22 }
  ];
  XLSX.utils.book_append_sheet(wb, wsCol, '3_Xet_Tap_The');

  // ==================== SHEET 4: LỊCH SỬ NHIỀU NĂM & DỰ BÁO NĐ 368 ====================
  const fcRows = [
    ['THEO DÕI LỊCH SỬ NHIỀU NĂM & DỰ BÁO LỘ TRÌNH KHEN THƯỞNG (NGHỊ ĐỊNH 368/2026/NĐ-CP & HD 3492)'],
    ['(Cột Họ tên, Tổ và Năm hiện tại tự động lấy từ Sheet 2_Xet_Ca_Nhan; Chỉ cần nhập Năm vào ngành và các năm cũ)'],
    [],
    [
      'STT', 'Họ và tên (Tự động)', 'Tổ (Tự động)', 'Năm vào ngành GD',
      '2021-2022', '2022-2023', '2023-2024', '2024-2025', '2025-2026', '2026-2027 (Hiện tại)',
      'Đã có BK Tỉnh/Bộ', 'Đã có KNC VSNGD',
      'Thâm niên (năm)', 'Tổng số lần CSTĐCS', 'Chuỗi 3 năm gần nhất CSTĐCS',
      'Dự báo Đủ điều kiện năm nay', 'Gợi ý tích lũy tiếp theo'
    ]
  ];
  const sampleHistory = [
    [2006, 'LĐTT', 'LĐTT', 'CSTĐCS', 'CSTĐCS', 'CSTĐCS', 'Có', 'Không'],
    [2012, 'LĐTT', 'CSTĐCS', 'CSTĐCS', 'CSTĐCS', 'LĐTT', 'Không', 'Không'],
    [2018, '-', 'LĐTT', 'LĐTT', 'LĐTT', 'CSTĐCS', 'Không', 'Không']
  ];
  for (let i = 0; i < maxRows; i++) {
    const r = 5 + i;
    const srcRow = startRow + i;
    const sh = sampleHistory[i] || ['', '', '', '', '', '', 'Không', 'Không'];
    fcRows.push([
      i + 1,
      { t: 's', f: `IF('2_Xet_Ca_Nhan'!B${srcRow}="","",'2_Xet_Ca_Nhan'!B${srcRow})` },
      { t: 's', f: `IF('2_Xet_Ca_Nhan'!E${srcRow}="","",'2_Xet_Ca_Nhan'!E${srcRow})` },
      sh[0], sh[1], sh[2], sh[3], sh[4], sh[5],
      { t: 's', f: `'2_Xet_Ca_Nhan'!I${srcRow}` },
      sh[6], sh[7],
      { t: 'n', f: `IF(AND(ISNUMBER(D${r}),D${r}>1960),'1_CauHinh_ThongSo'!$B$11-D${r},0)` },
      { t: 'n', f: `IF(B${r}="",0,COUNTIF(E${r}:J${r},"CSTĐCS"))` },
      { t: 'n', f: `IF(B${r}="",0,IF(AND(J${r}="CSTĐCS",I${r}="CSTĐCS",H${r}="CSTĐCS"),3,IF(AND(J${r}="CSTĐCS",I${r}="CSTĐCS"),2,IF(J${r}="CSTĐCS",1,0))))` },
      {
        t: 's',
        f: `IF(B${r}="","",TRIM(IF(O${r}>=3,"✅ Đủ ĐK CSTĐ Tỉnh | ","")&IF(O${r}=2,"✅ Đủ ĐK BK Tỉnh/Bộ | ","")&IF(AND(M${r}>=20,L${r}<>"Có"),"✅ Đủ ĐK KNC VSNGD | ","")&IF(AND(K${r}="Có",N${r}>=3),"✅ Xét BK Thủ tướng (nếu đủ 5 năm HTTNV+)","")))`
      },
      {
        t: 's',
        f: `IF(B${r}="","",IF(O${r}=1,"Cần thêm 1 năm CSTĐCS để xét BK Tỉnh (2 năm CSTĐ Tỉnh)",IF(O${r}=2,"Cần thêm 1 năm CSTĐCS liên tục để xét CSTĐ Tỉnh",IF(AND(M${r}>=17,M${r}<20,L${r}<>"Có"),"Còn "&(20-M${r})&" năm đủ KNC VSNGD","Tiếp tục phấn đấu CSTĐCS liên tục"))))`
      }
    ]);
  }
  const wsFc = XLSX.utils.aoa_to_sheet(fcRows);
  wsFc['!cols'] = [
    { wch: 5 }, { wch: 22 }, { wch: 18 }, { wch: 14 },
    { wch: 11 }, { wch: 11 }, { wch: 11 }, { wch: 11 }, { wch: 11 }, { wch: 14 },
    { wch: 14 }, { wch: 14 }, { wch: 12 }, { wch: 14 }, { wch: 16 }, { wch: 38 }, { wch: 38 }
  ];
  XLSX.utils.book_append_sheet(wb, wsFc, '4_LichSu_DuBao_ND368');

  // ==================== SHEET 5: HƯỚNG DẪN & CĂN CỨ PHÁP LÝ ====================
  const guideRows = [
    ['HƯỚNG DẪN SỬ DỤNG & CĂN CỨ PHÁP LÝ (ÁP DỤNG TỪ 01/10/2026)'],
    ['1. Bắt đầu tại Sheet "1_CauHinh_ThongSo": Điền Tên Sở, Tên Trường, Năm học, Lương cơ sở (mặc định 2.530.000đ theo NĐ 161/2026) và Hệ số thưởng.'],
    ['2. Nhập danh sách viên chức, người lao động tại Sheet "2_Xet_Ca_Nhan" (Hỗ trợ sẵn công thức đến 150 dòng; có thể kéo công thức thêm nếu trường đông hơn).'],
    ['3. Theo dõi ô Kiểm soát Trần 10% CSTĐCS ở dòng 4 của Sheet 2: hệ thống tự đếm số LĐTT và cảnh báo ngay nếu vượt trần 10%.'],
    ['4. Sheet "3_Xet_Tap_The" tự động đếm số lượng LĐTT, tỷ lệ % LĐTT (>=70%) và CSTĐCS cho từng Tổ chuyên môn / Văn phòng.'],
    ['5. Sheet "4_LichSu_DuBao_ND368" tự động dự báo ai đủ điều kiện Bằng khen Tỉnh/Bộ, CSTĐ Tỉnh, Bằng khen Thủ tướng, Kỷ niệm chương VSNGD (>=20 năm).'],
    [],
    ['HỆ THỐNG VĂN BẢN PHÁP LÝ ÁP DỤNG (ZERO-DEPRECATED LAW):'],
    ...LEGAL_BASIS_LIST.map(l => [`- ${l}`])
  ];
  const wsGuide = XLSX.utils.aoa_to_sheet(guideRows);
  wsGuide['!cols'] = [{ wch: 110 }];
  XLSX.utils.book_append_sheet(wb, wsGuide, '5_HuongDan_PhapLy');

  XLSX.writeFile(wb, '1-Bo_Cong_Cu_Xet_Thi_Dua_THPT_Chuan_ND368_2026.xlsx');
}
