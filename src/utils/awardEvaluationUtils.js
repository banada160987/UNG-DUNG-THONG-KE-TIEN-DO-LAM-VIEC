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

export const INDIVIDUAL_AWARD_TIERS = [
  { key: 'NONE', label: 'Không đề xuất danh hiệu', shortLabel: 'Không xét', coef: 0, countsAsLdtt: false, countsAsCstd: false },
  { key: 'LDTT', label: 'Lao động tiên tiến (LĐTT)', shortLabel: 'LĐTT', coef: 0.3, countsAsLdtt: true, countsAsCstd: false },
  { key: 'CSTDCS', label: 'Chiến sĩ thi đua cơ sở (CSTĐCS)', shortLabel: 'CSTĐCS', coef: 1.0, countsAsLdtt: true, countsAsCstd: true },
  { key: 'BK_SO', label: 'Giấy khen Giám đốc Sở GD&ĐT', shortLabel: 'GK Sở GD', coef: 0.3, countsAsLdtt: true, countsAsCstd: false },
  { key: 'BK_TINH', label: 'Bằng khen Chủ tịch UBND Tỉnh / Bộ GD&ĐT', shortLabel: 'Bằng khen Tỉnh/Bộ', coef: 1.5, countsAsLdtt: true, countsAsCstd: false },
  { key: 'CSTD_TINH', label: 'Chiến sĩ thi đua cấp Tỉnh', shortLabel: 'CSTĐ Tỉnh', coef: 3.0, countsAsLdtt: true, countsAsCstd: false },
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

/**
 * Kiểm tra tính hợp lệ của đề xuất khen thưởng cá nhân theo Luật 06/2026, NĐ 368/2026 và HD 3492/HD-SGDĐT
 */
export function validateIndividualAward(rec) {
  const warnings = [];
  const tier = rec.proposed_award || 'NONE';
  if (tier === 'NONE') return { valid: true, warnings };

  if (rec.is_under_discipline_or_probe) {
    warnings.push('Đang xem xét kỷ luật / thanh tra / đơn thư chưa làm rõ: Tạm dừng xét khen thưởng.');
  }

  if (rec.is_probation_under_6_months) {
    warnings.push('Mới tuyển dụng dưới 06 tháng: Không xét danh hiệu Lao động tiên tiến (HD 3492).');
  }

  if (rec.quality_rating === 'HTNV' || rec.quality_rating === 'KHTNV') {
    warnings.push('Xếp loại chất lượng chưa đạt "Hoàn thành tốt nhiệm vụ" trở lên.');
  }

  if (tier === 'CSTDCS') {
    const hasExcellent = rec.quality_rating === 'HTXSNV';
    const hasInitiative = !!rec.has_initiative;
    if (!hasExcellent && !hasInitiative) {
      warnings.push('CSTĐ cơ sở yêu cầu Hoàn thành xuất sắc NV HOẶC có sáng kiến/đề tài KHCN được công nhận bằng văn bản.');
    }
  }

  if (tier === 'CSTD_TQ' && Number(rec.council_vote_percent || 0) < 90) {
    warnings.push('Chiến sĩ thi đua toàn quốc yêu cầu tỷ lệ phiếu đồng ý của Hội đồng TĐKT >= 90%.');
  }

  return {
    valid: warnings.length === 0,
    warnings
  };
}

/**
 * Thống kê & kiểm soát trần 10% Chiến sĩ thi đua cơ sở
 */
export function computeCstdCapStats(individuals = []) {
  let ldttCount = 0;
  let cstdcsCount = 0;

  individuals.forEach(ind => {
    const meta = getAwardTierMeta(ind.proposed_award, false);
    if (meta.countsAsLdtt) ldttCount += 1;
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

  // Sheet 1: Cá nhân (Dùng công thức Excel động ROUNDUP & COUNTIF)
  const indSheetData = [
    [GOVERNING_BODY, '', '', '', '', '', '', '', '', ''],
    [SCHOOL_NAME, '', '', '', '', '', '', '', '', ''],
    [`BẢNG TỔNG HỢP XÉT THI ĐUA, KHEN THƯỞNG CÁ NHÂN NĂM HỌC ${schoolYear}`, '', '', '', '', '', '', '', '', ''],
    ['(Căn cứ Luật 06/2026/QH16, NĐ 368/2026/NĐ-CP, NĐ 161/2026/NĐ-CP - Lương cơ sở 2.530.000đ)', '', '', '', '', '', '', '', '', ''],
    [],
    ['STT', 'Họ và tên', 'Giới tính', 'Chức vụ', 'Tổ / Đơn vị', 'Xếp loại chất lượng', 'Sáng kiến / Đề tài', 'Danh hiệu đề xuất', 'Hệ số', 'Tiền thưởng làm tròn (VNĐ)', 'Phiếu HĐ (%)', 'Ghi chú / Cảnh báo']
  ];

  const startRow = 7; // 1-based Excel row for first data item
  individuals.forEach((ind, idx) => {
    const rowNum = startRow + idx;
    const tierMeta = getAwardTierMeta(ind.proposed_award, false);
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
      tierMeta.label,
      tierMeta.coef,
      { t: 'n', f: `IF(I${rowNum}>0,ROUNDUP(I${rowNum}*${baseSalary},-4),0)` },
      Number(ind.council_vote_percent || 100),
      notes.join(' | ')
    ]);
  });

  const endRow = startRow + Math.max(0, individuals.length - 1);
  indSheetData.push([]);
  indSheetData.push([
    'TỔNG CỘNG TIỀN THƯỞNG CÁ NHÂN:', '', '', '', '', '', '', '', '',
    individuals.length > 0 ? { t: 'n', f: `SUM(J${startRow}:J${endRow})` } : 0,
    '', ''
  ]);
  indSheetData.push([
    'KIỂM TRA TRẦN 10% CSTĐCS:', '', '', '',
    'Tổng LĐTT:', individuals.length > 0 ? { t: 'n', f: `COUNTIF(H${startRow}:H${endRow},"*Lao động tiên tiến*")+COUNTIF(H${startRow}:H${endRow},"*Chiến sĩ thi đua cơ sở*")+COUNTIF(H${startRow}:H${endRow},"*Bằng khen*")+COUNTIF(H${startRow}:H${endRow},"*Giấy khen*")` } : 0,
    'Số CSTĐCS:', individuals.length > 0 ? { t: 'n', f: `COUNTIF(H${startRow}:H${endRow},"*Chiến sĩ thi đua cơ sở*")` } : 0,
    'Tỷ lệ CSTĐCS:', individuals.length > 0 ? { t: 'n', f: `IF(F${endRow + 3}>0,ROUND(H${endRow + 3}/F${endRow + 3}*100,1),0)` } : 0,
    '%', ''
  ]);

  const wsInd = XLSX.utils.aoa_to_sheet(indSheetData);
  wsInd['!cols'] = [
    { wch: 5 }, { wch: 24 }, { wch: 9 }, { wch: 15 }, { wch: 22 },
    { wch: 26 }, { wch: 26 }, { wch: 28 }, { wch: 8 }, { wch: 22 }, { wch: 12 }, { wch: 32 }
  ];
  XLSX.utils.book_append_sheet(wb, wsInd, 'XetThiDuaCaNhan');

  // Sheet 2: Tập thể
  const colSheetData = [
    [`BẢNG TỔNG HỢP XÉT THI ĐUA TẬP THỂ NĂM HỌC ${schoolYear}`, '', '', '', '', '', '', ''],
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
 * Xuất văn bản hành chính Word chuẩn Nghị định 30/2020/NĐ-CP (không tô màu nền tiêu đề bảng)
 */
export function exportAwardWordDoc({ docType, individuals = [], collectives = [], councilMembers = DEFAULT_COUNCIL_MEMBERS, schoolYear = '2026 - 2027', docNumber = '.../...' }) {
  const now = new Date();
  const docDateStr = `ngày ${String(now.getDate()).padStart(2, '0')} tháng ${String(now.getMonth() + 1).padStart(2, '0')} năm ${now.getFullYear()}`;
  const capStats = computeCstdCapStats(individuals);
  const awardedInds = individuals.filter(i => i.proposed_award && i.proposed_award !== 'NONE');
  const awardedCols = collectives.filter(c => c.proposed_award && c.proposed_award !== 'NONE');

  const tableRowsHtml = awardedInds.map((ind, idx) => {
    const meta = getAwardTierMeta(ind.proposed_award, false);
    const bonus = calcRoundedBonus(meta.coef);
    return `
      <tr>
        <td style="text-align:center;">${idx + 1}</td>
        <td>${ind.name}</td>
        <td>${ind.title || 'Viên chức'}</td>
        <td>${ind.department || ''}</td>
        <td>${meta.label}</td>
        <td style="text-align:right;">${bonus > 0 ? bonus.toLocaleString('vi-VN') : '-'}</td>
      </tr>
    `;
  }).join('');

  if (docType === 'minutes') {
    const html = `
      ${buildAdminHeaderHtml(docNumber || '01/BB-HĐTĐKT', docDateStr)}
      <div class="doc-title">BIÊN BẢN HỌP HỘI ĐỒNG THI ĐUA – KHEN THƯỞNG</div>
      <div class="doc-subtitle">V/v bình xét danh hiệu thi đua và khen thưởng năm học ${schoolYear}</div>
      <p>Hôm nay, ${docDateStr}, tại phòng họp ${SCHOOL_NAME}, Hội đồng Thi đua – Khen thưởng nhà trường tiến hành họp bình xét danh hiệu thi đua năm học ${schoolYear}.</p>
      <p><b>I. Thành phần tham dự:</b></p>
      ${councilMembers.map((m, i) => `<p>${i + 1}. Bà/Ông <b>${m.name}</b> – ${m.title} – ${m.role}.</p>`).join('')}
      <p><i>(Lưu ý: Thành phần Hội đồng TĐKT thực hiện theo Quyết định kiện toàn hiện hành, không có tổ chức Công đoàn cơ sở).</i></p>
      <p><b>II. Căn cứ pháp lý áp dụng:</b></p>
      ${LEGAL_BASIS_LIST.map(l => `<p>- ${l}</p>`).join('')}
      <p><b>III. Kết quả kiểm tra tỷ lệ &amp; bình xét:</b></p>
      <p>- Tổng số viên chức, người lao động được xét: <b>${capStats.totalStaff}</b> người.</p>
      <p>- Tổng số đạt danh hiệu Lao động tiên tiến trở lên: <b>${capStats.ldttCount}</b> người.</p>
      <p>- Số lượng đề nghị Chiến sĩ thi đua cơ sở: <b>${capStats.cstdcsCount}</b> người (chiếm <b>${capStats.cstdcsRatioPercent}%</b>; trần tối đa 10% là <b>${capStats.maxCstdcsAllowed}</b> người – <b>${capStats.isOverCap ? 'CẢNH BÁO VƯỢT TRẦN' : 'ĐẢM BẢO QUY ĐỊNH'}</b>).</p>
      <p>- Số tập thể được đề nghị khen thưởng: <b>${awardedCols.length}</b> tập thể.</p>
      <table class="data-table">
        <thead>
          <tr><th>STT</th><th>Họ và tên</th><th>Chức vụ</th><th>Tổ / Đơn vị</th><th>Danh hiệu đề xuất</th><th>Tiền thưởng (đ)</th></tr>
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
    triggerWordDocDownload(html, `1-Bien_Ban_Hop_Hoi_Dong_TDKT_${schoolYear.replace(/\s+/g, '')}.doc`);
    return;
  }

  if (docType === 'submission') {
    const html = `
      ${buildAdminHeaderHtml(docNumber || '02/TTr-CBQ', docDateStr)}
      <div class="doc-title">TỜ TRÌNH</div>
      <div class="doc-subtitle">Về việc đề nghị công nhận danh hiệu thi đua và khen thưởng năm học ${schoolYear}</div>
      <p style="text-align:center;">Kính gửi: Giám đốc Sở Giáo dục và Đào tạo Đắk Lắk.</p>
      <p>Căn cứ ${LEGAL_BASIS_LIST.join(' ')}</p>
      <p>Căn cứ Biên bản họp Hội đồng Thi đua – Khen thưởng ${SCHOOL_NAME} ${docDateStr}, Lãnh đạo nhà trường kính trình Giám đốc Sở Giáo dục và Đào tạo Đắk Lắk xem xét, công nhận danh hiệu thi đua và khen thưởng cho các tập thể, cá nhân viên chức, người lao động thuộc ${SCHOOL_NAME} năm học ${schoolYear} như sau:</p>
      <p>1. Cá nhân đề nghị khen thưởng: <b>${awardedInds.length}</b> viên chức, người lao động (trong đó CSTĐCS: <b>${capStats.cstdcsCount}</b> người, chiếm ${capStats.cstdcsRatioPercent}% tổng số LĐTT).</p>
      <p>2. Tập thể đề nghị khen thưởng: <b>${awardedCols.length}</b> tập thể.</p>
      <table class="data-table">
        <thead>
          <tr><th>STT</th><th>Họ và tên</th><th>Chức vụ</th><th>Tổ / Đơn vị</th><th>Danh hiệu đề nghị</th><th>Tiền thưởng (đ)</th></tr>
        </thead>
        <tbody>${tableRowsHtml || '<tr><td colspan="6" style="text-align:center;">Chưa có dữ liệu</td></tr>'}</tbody>
      </table>
      <p>Lãnh đạo ${SCHOOL_NAME} kính trình Sở Giáo dục và Đào tạo Đắk Lắk xem xét, quyết định./.</p>
      <table class="sign-table">
        <tr>
          <td style="text-align:left; font-size:11pt;"><b><i>Nơi nhận:</i></b><br/>- Như trên;<br/>- Lưu: VT, HĐTĐKT.</td>
          <td><b>HIỆU TRƯỞNG</b><br/><br/><br/><br/><b>${PRINCIPAL_NAME}</b></td>
        </tr>
      </table>
    `;
    triggerWordDocDownload(html, `2-To_Trinh_De_Nghi_Khen_Thuong_${schoolYear.replace(/\s+/g, '')}.doc`);
    return;
  }

  // Decision
  const html = `
    ${buildAdminHeaderHtml(docNumber || '03/QĐ-CBQ', docDateStr)}
    <div class="doc-title">QUYẾT ĐỊNH</div>
    <div class="doc-subtitle">Về việc công nhận danh hiệu thi đua đối với viên chức, người lao động năm học ${schoolYear}</div>
    <div style="text-align:center; font-weight:bold; margin-bottom:10pt;">HIỆU TRƯỞNG ${SCHOOL_NAME}</div>
    <p><i>Căn cứ chức năng, nhiệm vụ và quyền hạn của Hiệu trưởng trường trung học phổ thông;</i></p>
    ${LEGAL_BASIS_LIST.map(l => `<p><i>Căn cứ ${l}</i></p>`).join('')}
    <p><i>Xét đề nghị của Hội đồng Thi đua – Khen thưởng ${SCHOOL_NAME},</i></p>
    <div style="text-align:center; font-weight:bold; margin:8pt 0;">QUYẾT ĐỊNH:</div>
    <p><b>Điều 1.</b> Công nhận danh hiệu thi đua năm học ${schoolYear} cho <b>${awardedInds.length}</b> viên chức, người lao động của ${SCHOOL_NAME} (có danh sách kèm theo).</p>
    <p><b>Điều 2.</b> Mức tiền thưởng được tính trên mức lương cơ sở 2.530.000 đồng/tháng theo Nghị định số 161/2026/NĐ-CP và làm tròn lên hàng chục nghìn đồng theo Nghị định số 368/2026/NĐ-CP, trích từ Quỹ Thi đua, khen thưởng của nhà trường.</p>
    <p><b>Điều 3.</b> Các Tổ chuyên môn, Tổ Văn phòng, bộ phận Tài vụ và các viên chức, người lao động có tên tại Điều 1 căn cứ Quyết định thi hành./.</p>
    <table class="data-table">
      <thead>
        <tr><th>STT</th><th>Họ và tên</th><th>Chức vụ</th><th>Tổ / Đơn vị</th><th>Danh hiệu được công nhận</th><th>Tiền thưởng (đ)</th></tr>
      </thead>
      <tbody>${tableRowsHtml || '<tr><td colspan="6" style="text-align:center;">Chưa có dữ liệu</td></tr>'}</tbody>
    </table>
    <table class="sign-table">
      <tr>
        <td style="text-align:left; font-size:11pt;"><b><i>Nơi nhận:</i></b><br/>- Như Điều 3;<br/>- Lưu: VT, HĐTĐKT.</td>
        <td><b>HIỆU TRƯỞNG</b><br/><br/><br/><br/><b>${PRINCIPAL_NAME}</b></td>
      </tr>
    </table>
  `;
  triggerWordDocDownload(html, `3-Quyet_Dinh_Cong_Nhan_Danh_Hieu_TDKT_${schoolYear.replace(/\s+/g, '')}.doc`);
}
