import { useEffect, useMemo, useState } from 'react';
import Layout from '../components/Layout';
import { supabase, supabaseAdmin } from '../lib/supabase';
import {
  Award, Users, Building2, Scale, FileSpreadsheet, FileText, Save,
  RefreshCw, AlertTriangle, CheckCircle2, Search, ShieldCheck, Calendar,
  Sparkles, DollarSign, Download, Plus, Trash2, Upload, TrendingUp
} from 'lucide-react';
import {
  BASE_SALARY_2026,
  LEGAL_BASIS_LIST,
  QUALITY_RATINGS,
  INDIVIDUAL_AWARD_TIERS,
  BASE_TITLE_TIERS,
  HIGHER_AWARD_TIERS,
  COLLECTIVE_AWARD_TIERS,
  DEFAULT_COUNCIL_MEMBERS,
  DAK_LAK_TIMELINE_STEPS,
  HISTORY_SCHOOL_YEARS,
  HISTORY_YEAR_OPTIONS,
  calcRoundedBonus,
  getAwardTierMeta,
  normalizeIndividualAwardFields,
  calcEffectiveIndividualBonus,
  rankCstdcsCandidates,
  validateIndividualAward,
  computeCstdCapStats,
  computeExcellentCapStats,
  validateCollectiveAward,
  computeAwardForecast,
  exportAwardExcel,
  exportAwardWordDoc,
  exportHistoryTemplateExcel,
  parseHistoryImportExcel,
  exportForecastExcel,
  exportCommercialAwardTemplateExcel
} from '../utils/awardEvaluationUtils';

const STORAGE_KEY = 'cbq_award_evaluation_2026_2027';
const PAGE_SLUG = 'award-evaluation-2026-2027';

const guessGenderFromName = (name = '') => {
  const lower = name.toLowerCase();
  if (lower.includes(' thị ') || lower.includes(' ngọc ') || lower.includes(' thu ') || lower.includes(' hoa ') || lower.includes(' lan ') || lower.includes(' hương ') || lower.includes(' thảo ') || lower.includes(' mai ') || lower.includes(' hà ') || lower.includes(' trang ') || lower.includes(' linh ') || lower.includes(' huyền ') || lower.includes(' quyên ') || lower.includes(' phương ') || lower.includes(' nguyệt ') || lower.includes(' vân ')) {
    return 'F';
  }
  return 'M';
};

export default function AdminAwardEvaluation() {
  const [activeTab, setActiveTab] = useState('individuals'); // 'individuals' | 'collectives' | 'council' | 'exports'
  const [schoolYear, setSchoolYear] = useState('2026 - 2027');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [individuals, setIndividuals] = useState([]);
  const [collectives, setCollectives] = useState([]);
  const [councilMembers, setCouncilMembers] = useState(DEFAULT_COUNCIL_MEMBERS);
  const [timelineStatus, setTimelineStatus] = useState({});

  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [awardFilter, setAwardFilter] = useState('ALL');
  const [onlyWarnings, setOnlyWarnings] = useState(false);
  const [onlyEligibleNow, setOnlyEligibleNow] = useState(false);
  const [importingExcel, setImportingExcel] = useState(false);
  const [showCstdRankModal, setShowCstdRankModal] = useState(false);
  const [publicNoticeDate, setPublicNoticeDate] = useState('');
  const [totalFundBudget, setTotalFundBudget] = useState(50000000);
  const [selectedExportDept, setSelectedExportDept] = useState('');
  const [selectedExportPersonId, setSelectedExportPersonId] = useState('');

  useEffect(() => {
    loadInitialData();
  }, []);

  async function loadInitialData() {
    setLoading(true);
    try {
      const [staffRes, deptRes, savedPageRes] = await Promise.all([
        supabase.from('cbq_staff').select('*').or('is_active.eq.true,is_active.is.null').order('sort_order', { ascending: true }),
        supabase.from('cbq_departments').select('*').or('is_active.eq.true,is_active.is.null').order('sort_order', { ascending: true }),
        supabase.from('cbq_pages').select('*').eq('slug', PAGE_SLUG).limit(1)
      ]);

      const pageRow = (!savedPageRes.error && Array.isArray(savedPageRes.data)) ? savedPageRes.data[0] : null;
      let savedPayload = null;
      if (pageRow?.content) {
        try {
          savedPayload = typeof pageRow.content === 'string'
            ? JSON.parse(pageRow.content)
            : pageRow.content;
        } catch {
          savedPayload = null;
        }
      }
      if (!savedPayload) {
        const local = localStorage.getItem(STORAGE_KEY);
        if (local) {
          try {
            savedPayload = JSON.parse(local);
          } catch {
            savedPayload = null;
          }
        }
      }

      const savedIndMap = new Map((savedPayload?.individuals || []).map(i => [String(i.id), i]));
      const savedColMap = new Map((savedPayload?.collectives || []).map(c => [String(c.id || c.name), c]));

      if (savedPayload?.schoolYear) setSchoolYear(savedPayload.schoolYear);
      if (Array.isArray(savedPayload?.councilMembers) && savedPayload.councilMembers.length > 0) {
        setCouncilMembers(savedPayload.councilMembers);
      }
      if (savedPayload?.timelineStatus) {
        setTimelineStatus(savedPayload.timelineStatus);
      }
      if (savedPayload?.publicNoticeDate) setPublicNoticeDate(savedPayload.publicNoticeDate);
      if (savedPayload?.totalFundBudget !== undefined) setTotalFundBudget(Number(savedPayload.totalFundBudget) || 50000000);

      const staffRows = (!staffRes.error && staffRes.data) ? staffRes.data : [];
      const mergedIndividuals = staffRows.map(st => {
        const prev = savedIndMap.get(String(st.id)) || {};
        const norm = normalizeIndividualAwardFields(prev);
        return {
          id: st.id,
          name: st.name || '',
          title: st.title || 'Giáo viên',
          department: st.department || 'Chưa phân tổ',
          gender: prev.gender || guessGenderFromName(st.name),
          quality_rating: prev.quality_rating || 'HTTNV',
          has_initiative: prev.has_initiative ?? false,
          initiative_title: prev.initiative_title || '',
          is_maternity_leave: prev.is_maternity_leave ?? false,
          is_probation_under_6_months: prev.is_probation_under_6_months ?? false,
          is_under_discipline_or_probe: prev.is_under_discipline_or_probe ?? false,
          proposed_award: norm.baseTitle,
          higher_award: norm.higherAward,
          council_vote_percent: prev.council_vote_percent ?? 100,
          start_edu_year: prev.start_edu_year || '',
          dbkk_years: prev.dbkk_years || 0,
          history_years: prev.history_years || {},
          has_bk_tinh_bo: prev.has_bk_tinh_bo ?? false,
          has_bk_thu_tuong: prev.has_bk_thu_tuong ?? false,
          has_knc_vsngd: prev.has_knc_vsngd ?? false
        };
      });
      setIndividuals(mergedIndividuals);

      const deptRows = (!deptRes.error && deptRes.data) ? deptRes.data : [];
      const mergedCollectives = deptRows.map(d => {
        const prev = savedColMap.get(String(d.id)) || savedColMap.get(String(d.name)) || {};
        return {
          id: d.id,
          name: d.name,
          quality_rating: prev.quality_rating || 'HTTNV',
          all_completed_tasks: prev.all_completed_tasks ?? true,
          has_disciplined_member: prev.has_disciplined_member ?? false,
          party_excellent_ratio: prev.party_excellent_ratio ?? 50,
          proposed_award: prev.proposed_award || 'NONE',
          council_vote_percent: prev.council_vote_percent ?? 100,
          start_edu_year: prev.start_edu_year || '',
          dbkk_years: prev.dbkk_years || 0,
          history_years: prev.history_years || {},
          has_bk_tinh_bo: prev.has_bk_tinh_bo ?? false,
          has_bk_thu_tuong: prev.has_bk_thu_tuong ?? false,
          has_knc_vsngd: prev.has_knc_vsngd ?? false
        };
      });
      setCollectives(mergedCollectives);
    } catch (err) {
      console.error('Lỗi tải dữ liệu xét thi đua:', err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveEvaluation() {
    setSaving(true);
    const payload = {
      schoolYear,
      individuals,
      collectives,
      councilMembers,
      timelineStatus,
      publicNoticeDate,
      totalFundBudget,
      updatedAt: new Date().toISOString()
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    try {
      const dbClient = supabaseAdmin || supabase;
      const pageTitle = `Hồ sơ Xét Thi đua & Khen thưởng ${schoolYear}`;
      const contentStr = JSON.stringify(payload);
      const { data: existing, error: checkErr } = await dbClient
        .from('cbq_pages')
        .select('id')
        .eq('slug', PAGE_SLUG)
        .limit(1);
      if (checkErr) throw checkErr;

      if (existing && existing.length > 0) {
        const { error: updErr } = await dbClient
          .from('cbq_pages')
          .update({ title: pageTitle, content: contentStr })
          .eq('id', existing[0].id);
        if (updErr) throw updErr;
      } else {
        const { error: insErr } = await dbClient
          .from('cbq_pages')
          .insert([{ slug: PAGE_SLUG, title: pageTitle, content: contentStr }]);
        if (insErr) throw insErr;
      }
      alert('Đã lưu dữ liệu bình xét Thi đua & Khen thưởng lên hệ thống!');
    } catch (err) {
      console.warn('Lưu DB gặp lỗi, đã lưu cục bộ:', err);
      alert('Đã lưu tạm trên trình duyệt (Chưa đồng bộ được lên máy chủ: ' + (err.message || 'Lỗi kết nối') + ').');
    } finally {
      setSaving(false);
    }
  }

  const updateIndividual = (id, patch) => {
    setIndividuals(prev => prev.map(item => String(item.id) === String(id) ? { ...item, ...patch } : item));
  };

  const updateCollective = (id, patch) => {
    setCollectives(prev => prev.map(item => String(item.id) === String(id) ? { ...item, ...patch } : item));
  };

  const handleBulkSetDefaultLdtt = () => {
    if (!window.confirm('Tự động đề xuất "Lao động tiên tiến" cho toàn bộ viên chức đạt Hoàn thành tốt nhiệm vụ trở lên (không thuộc diện tập sự < 6 tháng hoặc kỷ luật)?')) {
      return;
    }
    setIndividuals(prev => prev.map(ind => {
      if (ind.is_under_discipline_or_probe || ind.is_probation_under_6_months) return ind;
      if (ind.quality_rating === 'HTTNV' || ind.quality_rating === 'HTXSNV') {
        if (ind.proposed_award === 'NONE') {
          return { ...ind, proposed_award: 'LDTT' };
        }
      }
      return ind;
    }));
  };

  const capStats = useMemo(() => computeCstdCapStats(individuals), [individuals]);
  const excellentCapStats = useMemo(() => computeExcellentCapStats(individuals), [individuals]);

  const deptComputedStatsMap = useMemo(() => {
    const map = new Map();
    individuals.forEach(ind => {
      const dept = ind.department || '';
      if (!map.has(dept)) {
        map.set(dept, { totalStaff: 0, ldttCount: 0, cstdcsCount: 0, femaleCount: 0 });
      }
      const st = map.get(dept);
      st.totalStaff += 1;
      if (ind.gender === 'F') st.femaleCount += 1;
      const { baseTitle, higherAward } = normalizeIndividualAwardFields(ind);
      if (baseTitle === 'LDTT' || baseTitle === 'CSTDCS' || higherAward !== 'NONE') st.ldttCount += 1;
      if (baseTitle === 'CSTDCS') st.cstdcsCount += 1;
    });
    map.forEach(st => {
      st.ldttRatio = st.totalStaff > 0 ? Math.round((st.ldttCount / st.totalStaff) * 100) : 0;
      st.femaleRatio = st.totalStaff > 0 ? Math.round((st.femaleCount / st.totalStaff) * 100) : 0;
    });
    return map;
  }, [individuals]);

  const collectivesWithStats = useMemo(() => {
    return collectives.map(col => {
      const st = deptComputedStatsMap.get(col.name) || { totalStaff: 0, ldttCount: 0, ldttRatio: 0, cstdcsCount: 0, femaleRatio: 0 };
      const validation = validateCollectiveAward(col, st);
      const tierMeta = getAwardTierMeta(col.proposed_award, true);
      return {
        ...col,
        ...st,
        validation,
        bonusAmount: calcRoundedBonus(tierMeta.coef, BASE_SALARY_2026)
      };
    });
  }, [collectives, deptComputedStatsMap]);

  const totalBonusStats = useMemo(() => {
    let indBonus = 0;
    let warningCount = 0;
    let femaleAwarded = 0;
    let totalAwarded = 0;

    individuals.forEach(ind => {
      const { baseTitle, higherAward } = normalizeIndividualAwardFields(ind);
      const { bonusAmount } = calcEffectiveIndividualBonus(ind, BASE_SALARY_2026);
      if (baseTitle !== 'NONE' || higherAward !== 'NONE') {
        totalAwarded += 1;
        if (ind.gender === 'F') femaleAwarded += 1;
      }
      indBonus += bonusAmount;
      const val = validateIndividualAward(ind);
      if (!val.valid) warningCount += 1;
    });

    const colBonus = collectivesWithStats.reduce((sum, c) => sum + c.bonusAmount, 0);
    return {
      indBonus,
      colBonus,
      grandTotalBonus: indBonus + colBonus,
      warningCount,
      totalAwarded,
      femaleAwarded
    };
  }, [individuals, collectivesWithStats]);

  const uniqueDepts = useMemo(() => {
    return Array.from(new Set(individuals.map(i => i.department).filter(Boolean))).sort();
  }, [individuals]);

  const filteredIndividuals = useMemo(() => {
    return individuals.filter(ind => {
      const matchSearch = !searchTerm.trim() ||
        ind.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ind.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (ind.initiative_title || '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchDept = deptFilter === 'ALL' || ind.department === deptFilter;
      const { baseTitle, higherAward } = normalizeIndividualAwardFields(ind);
      const matchAward = awardFilter === 'ALL' || baseTitle === awardFilter || higherAward === awardFilter;
      const matchWarn = !onlyWarnings || !validateIndividualAward(ind).valid;
      return matchSearch && matchDept && matchAward && matchWarn;
    });
  }, [individuals, searchTerm, deptFilter, awardFilter, onlyWarnings]);

  const cstdCandidates = useMemo(() => rankCstdcsCandidates(individuals), [individuals]);

  const applyTopCstdcsSelection = () => {
    const limit = capStats.maxCstdcsAllowed;
    if (limit <= 0) {
      alert('Hiện chưa có đủ số lượng Lao động tiên tiến (tối thiểu 10 LĐTT để có 1 suất CSTĐCS theo trần 10%).');
      return;
    }
    const topIds = new Set(cstdCandidates.slice(0, limit).map(c => String(c.id)));
    if (!window.confirm(`Áp dụng chọn ${topIds.size} ứng viên đứng đầu bảng ưu tiên (trong trần tối đa ${limit} suất) làm Chiến sĩ thi đua cơ sở? Các ứng viên đủ điều kiện còn lại sẽ giữ mức Lao động tiên tiến.`)) {
      return;
    }
    setIndividuals(prev => prev.map(ind => {
      if (topIds.has(String(ind.id))) {
        return { ...ind, proposed_award: 'CSTDCS' };
      }
      if (ind.proposed_award === 'CSTDCS') {
        return { ...ind, proposed_award: 'LDTT' };
      }
      return ind;
    }));
    setShowCstdRankModal(false);
  };

  const addWorkingDaysStr = (startStr, workingDays) => {
    if (!startStr) return '';
    const d = new Date(startStr);
    if (isNaN(d.getTime())) return '';
    let added = 0;
    while (added < workingDays) {
      d.setDate(d.getDate() + 1);
      const day = d.getDay();
      if (day !== 0 && day !== 6) added += 1;
    }
    return d.toLocaleDateString('vi-VN');
  };

  const handleImportHistoryFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImportingExcel(true);
    try {
      const res = await parseHistoryImportExcel(file, individuals);
      setIndividuals(res.updatedIndividuals);
      const warnMsg = res.unmatchedNames.length > 0
        ? `\nKhông khớp được ${res.unmatchedNames.length} tên: ${res.unmatchedNames.slice(0, 5).join(', ')}${res.unmatchedNames.length > 5 ? '...' : ''}`
        : '';
      alert(`Đã nhập dữ liệu lịch sử thành công cho ${res.matchedCount}/${individuals.length} viên chức!${warnMsg}\n\nHãy bấm "Lưu Hồ Sơ Bình Xét" để lưu lên máy chủ.`);
    } catch (err) {
      alert('Lỗi đọc file Excel: ' + err.message);
    } finally {
      setImportingExcel(false);
    }
  };

  const forecastSummary = useMemo(() => {
    let eligibleCount = 0;
    let nearEligibleCount = 0;
    let hasHistoryCount = 0;
    const byId = new Map();
    individuals.forEach(ind => {
      const fc = computeAwardForecast(ind);
      byId.set(String(ind.id), fc);
      if (fc.eligibleNow.length > 0) eligibleCount += 1;
      else if (fc.cstdStreak === 1 || (fc.yearsInEdu >= 17 && fc.yearsInEdu < 20 && !ind.has_knc_vsngd)) nearEligibleCount += 1;
      if (ind.start_edu_year || Object.values(ind.history_years || {}).some(v => v && v !== 'NONE')) {
        hasHistoryCount += 1;
      }
    });
    return { eligibleCount, nearEligibleCount, hasHistoryCount, byId };
  }, [individuals]);

  const filteredForecastIndividuals = useMemo(() => {
    return individuals.filter(ind => {
      const matchSearch = !searchTerm.trim() ||
        ind.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ind.department.toLowerCase().includes(searchTerm.toLowerCase());
      const matchDept = deptFilter === 'ALL' || ind.department === deptFilter;
      const fc = forecastSummary.byId.get(String(ind.id));
      const matchEligible = !onlyEligibleNow || (fc && fc.eligibleNow.length > 0);
      return matchSearch && matchDept && matchEligible;
    });
  }, [individuals, searchTerm, deptFilter, onlyEligibleNow, forecastSummary]);

  return (
    <Layout title="Xét Thi Đua & Khen Thưởng (NĐ 368/2026)">
      {/* HEADER */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '1.25rem' }}>
        <div>
          <h2 style={{ margin: 0, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '22px' }}>
            <Award size={26} color="#b45309" /> Công Tác Xét Thi Đua &amp; Khen Thưởng ({schoolYear})
          </h2>
          <p style={{ margin: '4px 0 0 0', color: '#475569', fontSize: '13.5px' }}>
            Tuân thủ Luật 06/2026/QH16, Nghị định 368/2026/NĐ-CP, Thông tư 67/2026/TT-BGDĐT &amp; HD 3492/HD-SGDĐT Đắk Lắk (Lương cơ sở 2.530.000đ)
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={handleSaveEvaluation}
            disabled={saving}
            style={{ padding: '9px 18px', borderRadius: '10px', border: 'none', backgroundColor: '#15803d', color: '#ffffff', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <Save size={16} /> {saving ? 'Đang lưu...' : 'Lưu Hồ Sơ Bình Xét'}
          </button>
          <button
            type="button"
            onClick={() => exportAwardExcel({ individuals, collectives: collectivesWithStats, schoolYear, baseSalary: BASE_SALARY_2026 })}
            style={{ padding: '9px 16px', borderRadius: '10px', border: 'none', backgroundColor: '#0284c7', color: '#ffffff', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <FileSpreadsheet size={16} /> Xuất Excel (Công thức động)
          </button>
        </div>
      </div>

      {/* KPI SUMMARY, 20% HTXSNV & 10% CSTĐCS CAP MONITOR */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '12px', marginBottom: '1.25rem' }}>
        <div className="glass" style={{ padding: '14px 16px', borderRadius: '12px', backgroundColor: '#ffffff', borderLeft: '4px solid #0284c7' }}>
          <div style={{ fontSize: '11.5px', fontWeight: '800', color: '#64748b' }}>TỔNG ĐẠT LAO ĐỘNG TIÊN TIẾN+</div>
          <div style={{ fontSize: '24px', fontWeight: '900', color: '#0284c7', marginTop: '4px' }}>
            {capStats.ldttCount} <span style={{ fontSize: '13px', fontWeight: 'normal', color: '#64748b' }}>/ {capStats.totalStaff} VC-NLĐ</span>
          </div>
          <div style={{ fontSize: '12px', color: '#475569' }}>Nữ được đề xuất: <strong>{totalBonusStats.femaleAwarded}/{totalBonusStats.totalAwarded}</strong></div>
        </div>

        <div className="glass" style={{
          padding: '14px 16px',
          borderRadius: '12px',
          backgroundColor: excellentCapStats.isOverExcellentCap ? '#fef2f2' : '#f0fdf4',
          borderLeft: `4px solid ${excellentCapStats.isOverExcellentCap ? '#dc2626' : '#0284c7'}`
        }}>
          <div style={{ fontSize: '11.5px', fontWeight: '800', color: excellentCapStats.isOverExcellentCap ? '#991b1b' : '#0369a1' }}>
            KIỂM SOÁT TRẦN 20% HTXSNV
          </div>
          <div style={{ fontSize: '24px', fontWeight: '900', color: excellentCapStats.isOverExcellentCap ? '#dc2626' : '#0369a1', marginTop: '4px' }}>
            {excellentCapStats.excellentCount} <span style={{ fontSize: '13px', fontWeight: 'bold' }}>/ tối đa {excellentCapStats.maxExcellentAllowed} ({excellentCapStats.excellentRatioPercent}%)</span>
          </div>
          <div style={{ fontSize: '12px', fontWeight: '700', color: excellentCapStats.isOverExcellentCap ? '#b91c1c' : '#0369a1' }}>
            {excellentCapStats.isOverExcellentCap ? '⚠️ Vượt trần 20% xếp loại HTXSNV!' : '✅ Đảm bảo <= 20% HTXSNV'}
          </div>
        </div>

        <div className="glass" style={{
          padding: '14px 16px',
          borderRadius: '12px',
          backgroundColor: capStats.isOverCap ? '#fef2f2' : '#f0fdf4',
          borderLeft: `4px solid ${capStats.isOverCap ? '#dc2626' : '#16a34a'}`
        }}>
          <div style={{ fontSize: '11.5px', fontWeight: '800', color: capStats.isOverCap ? '#991b1b' : '#166534' }}>
            KIỂM SOÁT TRẦN 10% CSTĐ CƠ SỞ
          </div>
          <div style={{ fontSize: '24px', fontWeight: '900', color: capStats.isOverCap ? '#dc2626' : '#15803d', marginTop: '4px' }}>
            {capStats.cstdcsCount} <span style={{ fontSize: '13px', fontWeight: 'bold' }}>/ tối đa {capStats.maxCstdcsAllowed} ({capStats.cstdcsRatioPercent}%)</span>
          </div>
          <div style={{ fontSize: '12px', fontWeight: '700', color: capStats.isOverCap ? '#b91c1c' : '#166534' }}>
            {capStats.isOverCap ? '⚠️ Vượt trần 10% theo NĐ 368/2026!' : '✅ Đảm bảo đúng tỷ lệ <= 10%'}
          </div>
        </div>

        <div className="glass" style={{ padding: '14px 16px', borderRadius: '12px', backgroundColor: '#ffffff', borderLeft: '4px solid #b45309' }}>
          <div style={{ fontSize: '11.5px', fontWeight: '800', color: '#64748b' }}>DỰ TOÁN TIỀN THƯỞNG (LÀM TRÒN)</div>
          <div style={{ fontSize: '22px', fontWeight: '900', color: '#b45309', marginTop: '4px' }}>
            {totalBonusStats.grandTotalBonus.toLocaleString('vi-VN')} <span style={{ fontSize: '12px' }}>đ</span>
          </div>
          <div style={{ fontSize: '12px', color: '#475569' }}>Lương cơ sở 01/07/2026: <strong>2.530.000đ</strong></div>
        </div>

        <div className="glass" style={{
          padding: '14px 16px',
          borderRadius: '12px',
          backgroundColor: totalBonusStats.warningCount > 0 ? '#fff7ed' : '#ffffff',
          borderLeft: `4px solid ${totalBonusStats.warningCount > 0 ? '#ea580c' : '#10b981'}`
        }}>
          <div style={{ fontSize: '11.5px', fontWeight: '800', color: '#64748b' }}>KIỂM TRA ĐIỀU KIỆN PHÁP LÝ</div>
          <div style={{ fontSize: '24px', fontWeight: '900', color: totalBonusStats.warningCount > 0 ? '#ea580c' : '#10b981', marginTop: '4px' }}>
            {totalBonusStats.warningCount} <span style={{ fontSize: '13px', fontWeight: 'normal', color: '#64748b' }}>cảnh báo</span>
          </div>
          <div style={{ fontSize: '12px', color: '#475569' }}>
            {totalBonusStats.warningCount > 0 ? 'Cần rà soát lại tiêu chuẩn/kỷ luật' : 'Tất cả hồ sơ hợp lệ quy chế'}
          </div>
        </div>
      </div>

      {/* NAVIGATION TABS */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '1rem' }}>
        {[
          { key: 'individuals', label: `👤 Bình Xét Cá Nhân (${individuals.length})`, icon: Users },
          { key: 'collectives', label: `🏫 Bình Xét Tập Thể (${collectives.length})`, icon: Building2 },
          { key: 'history_forecast', label: `🔮 Lịch Sử & Dự Báo NĐ 368 (${forecastSummary.eligibleCount} đủ ĐK)`, icon: TrendingUp },
          { key: 'council', label: '⚖️ Hội Đồng TĐKT & Quy Trình 6 Bước', icon: Scale },
          { key: 'exports', label: '📄 Xuất Hồ Sơ & Văn Bản NĐ 30', icon: FileText }
        ].map(tab => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            style={{
              padding: '9px 16px',
              borderRadius: '10px',
              border: '1px solid #cbd5e1',
              backgroundColor: activeTab === tab.key ? '#0f172a' : '#ffffff',
              color: activeTab === tab.key ? '#ffffff' : '#334155',
              fontWeight: 'bold',
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: INDIVIDUALS */}
      {activeTab === 'individuals' && (
        <div className="glass" style={{ padding: '1.25rem', borderRadius: '14px', backgroundColor: '#ffffff' }}>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center', flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '7px 10px', minWidth: '220px' }}>
                <Search size={16} color="#64748b" />
                <input
                  type="text"
                  placeholder="Tìm họ tên, tổ, tên sáng kiến..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  style={{ border: 'none', outline: 'none', background: 'transparent', width: '100%', fontSize: '13px' }}
                />
              </div>
              <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)} style={styles.select}>
                <option value="ALL">Tất cả Tổ / Đơn vị</option>
                {uniqueDepts.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              <select value={awardFilter} onChange={e => setAwardFilter(e.target.value)} style={styles.select}>
                <option value="ALL">Tất cả Danh hiệu</option>
                {INDIVIDUAL_AWARD_TIERS.map(t => <option key={t.key} value={t.key}>{t.shortLabel}</option>)}
              </select>
              <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12.5px', color: '#991b1b', fontWeight: '600', cursor: 'pointer' }}>
                <input type="checkbox" checked={onlyWarnings} onChange={e => setOnlyWarnings(e.target.checked)} />
                Chỉ hiện cảnh báo
              </label>
            </div>

            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={handleBulkSetDefaultLdtt}
                style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #0284c7', backgroundColor: '#e0f2fe', color: '#0369a1', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}
              >
                <Sparkles size={14} /> Đề xuất LĐTT hàng loạt
              </button>
              <button
                type="button"
                onClick={() => setShowCstdRankModal(true)}
                style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #b45309', backgroundColor: '#fef3c7', color: '#92400e', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}
              >
                <Award size={14} /> Gợi ý CSTĐCS (Trần 10%: {capStats.maxCstdcsAllowed})
              </button>
            </div>
          </div>

          {loading ? (
            <p>Đang nạp danh sách 84 viên chức, người lao động...</p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #cbd5e1', textAlign: 'left', color: '#334155' }}>
                    <th style={{ padding: '8px' }}>STT</th>
                    <th style={{ padding: '8px' }}>Viên chức &amp; Đơn vị</th>
                    <th style={{ padding: '8px' }}>Giới tính</th>
                    <th style={{ padding: '8px' }}>Xếp loại VC</th>
                    <th style={{ padding: '8px' }}>Sáng kiến / Điều kiện đặc thù</th>
                    <th style={{ padding: '8px' }}>Danh hiệu đề xuất</th>
                    <th style={{ padding: '8px' }}>Phiếu (%)</th>
                    <th style={{ padding: '8px', textAlign: 'right' }}>Tiền thưởng (đ)</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredIndividuals.map((ind, idx) => {
                    const validation = validateIndividualAward(ind);
                    const { baseTitle, higherAward } = normalizeIndividualAwardFields(ind);
                    const { bonusAmount, appliedLabel } = calcEffectiveIndividualBonus(ind, BASE_SALARY_2026);
                    return (
                      <tr key={ind.id} style={{ borderBottom: '1px solid #f1f5f9', backgroundColor: !validation.valid ? '#fef2f2' : 'transparent' }}>
                        <td style={{ padding: '8px', color: '#64748b' }}>{idx + 1}</td>
                        <td style={{ padding: '8px' }}>
                          <div style={{ fontWeight: '800', color: '#0f172a' }}>{ind.name}</div>
                          <div style={{ fontSize: '11.5px', color: '#64748b' }}>{ind.title} • {ind.department}</div>
                          {!validation.valid && (
                            <div style={{ marginTop: '4px', fontSize: '11px', color: '#b91c1c', fontWeight: '600' }}>
                              ⚠️ {validation.warnings.join(' | ')}
                            </div>
                          )}
                        </td>
                        <td style={{ padding: '8px' }}>
                          <select
                            value={ind.gender}
                            onChange={e => updateIndividual(ind.id, { gender: e.target.value })}
                            style={styles.cellSelect}
                          >
                            <option value="F">Nữ</option>
                            <option value="M">Nam</option>
                          </select>
                        </td>
                        <td style={{ padding: '8px' }}>
                          <select
                            value={ind.quality_rating}
                            onChange={e => updateIndividual(ind.id, { quality_rating: e.target.value })}
                            style={styles.cellSelect}
                          >
                            {QUALITY_RATINGS.map(q => <option key={q.key} value={q.key}>{q.label}</option>)}
                          </select>
                        </td>
                        <td style={{ padding: '8px', minWidth: '210px' }}>
                          <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontWeight: '600', color: '#0f766e', cursor: 'pointer' }}>
                            <input
                              type="checkbox"
                              checked={ind.has_initiative}
                              onChange={e => updateIndividual(ind.id, { has_initiative: e.target.checked })}
                            />
                            Có Sáng kiến / Đề tài KHCN
                          </label>
                          {ind.has_initiative && (
                            <input
                              type="text"
                              placeholder="Tên SK / Số QĐ công nhận..."
                              value={ind.initiative_title || ''}
                              onChange={e => updateIndividual(ind.id, { initiative_title: e.target.value })}
                              style={{ ...styles.cellInput, marginTop: '4px' }}
                            />
                          )}
                          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '4px', fontSize: '11px', color: '#475569' }}>
                            <label title="Nghỉ thai sản vẫn được tính thời gian công tác (NĐ 368/2026)">
                              <input type="checkbox" checked={ind.is_maternity_leave} onChange={e => updateIndividual(ind.id, { is_maternity_leave: e.target.checked })} /> Thai sản
                            </label>
                            <label title="Mới tuyển dụng dưới 06 tháng không xét LĐTT (HD 3492)">
                              <input type="checkbox" checked={ind.is_probation_under_6_months} onChange={e => updateIndividual(ind.id, { is_probation_under_6_months: e.target.checked })} /> Tập sự &lt;6T
                            </label>
                            <label style={{ color: ind.is_under_discipline_or_probe ? '#dc2626' : '#475569' }} title="Đang xem xét kỷ luật/thanh tra: Tạm dừng xét">
                              <input type="checkbox" checked={ind.is_under_discipline_or_probe} onChange={e => updateIndividual(ind.id, { is_under_discipline_or_probe: e.target.checked })} /> Kỷ luật/Đơn thư
                            </label>
                          </div>
                        </td>
                        <td style={{ padding: '8px', minWidth: '220px' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <select
                              value={baseTitle}
                              onChange={e => updateIndividual(ind.id, { proposed_award: e.target.value })}
                              style={{
                                ...styles.cellSelect,
                                fontWeight: 'bold',
                                backgroundColor: baseTitle === 'CSTDCS' ? '#fef3c7' : baseTitle === 'LDTT' ? '#e0f2fe' : '#ffffff',
                                color: baseTitle === 'CSTDCS' ? '#92400e' : '#0f172a'
                              }}
                            >
                              {BASE_TITLE_TIERS.map(t => <option key={t.key} value={t.key}>{t.label}</option>)}
                            </select>
                            <select
                              value={higherAward}
                              onChange={e => updateIndividual(ind.id, { higher_award: e.target.value })}
                              style={{
                                ...styles.cellSelect,
                                fontSize: '11.5px',
                                backgroundColor: higherAward !== 'NONE' ? '#f3e8ff' : '#f8fafc',
                                color: higherAward !== 'NONE' ? '#6b21a8' : '#64748b'
                              }}
                            >
                              {HIGHER_AWARD_TIERS.map(t => <option key={t.key} value={t.key}>{t.label}</option>)}
                            </select>
                          </div>
                        </td>
                        <td style={{ padding: '8px', width: '75px' }}>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={ind.council_vote_percent}
                            onChange={e => updateIndividual(ind.id, { council_vote_percent: Number(e.target.value) || 0 })}
                            style={{ ...styles.cellInput, width: '60px', textAlign: 'center' }}
                          />
                        </td>
                        <td style={{ padding: '8px', textAlign: 'right', fontWeight: '800', color: bonusAmount > 0 ? '#b45309' : '#94a3b8' }}>
                          <div>{bonusAmount > 0 ? bonusAmount.toLocaleString('vi-VN') : '-'}</div>
                          {bonusAmount > 0 && baseTitle !== 'NONE' && higherAward !== 'NONE' && (
                            <div style={{ fontSize: '10px', color: '#64748b', fontWeight: 'normal' }} title="Mục VI HD 3492: Cùng thời điểm chỉ nhận mức cao nhất">
                              Mức cao nhất ({appliedLabel})
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: COLLECTIVES */}
      {activeTab === 'collectives' && (
        <div className="glass" style={{ padding: '1.25rem', borderRadius: '14px', backgroundColor: '#ffffff' }}>
          <h3 style={{ marginTop: 0, color: '#0f172a', fontSize: '16px' }}>
            🏫 Bình Xét Danh Hiệu Tập Thể (Tự động liên kết tỷ lệ % LĐTT &amp; CSTĐCS từ Tab Cá Nhân)
          </h3>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #cbd5e1', textAlign: 'left' }}>
                  <th style={{ padding: '9px' }}>Tổ / Đơn vị</th>
                  <th style={{ padding: '9px' }}>Số liệu liên kết</th>
                  <th style={{ padding: '9px' }}>Xếp loại Tập thể &amp; Đảng</th>
                  <th style={{ padding: '9px' }}>Điều kiện Tập thể</th>
                  <th style={{ padding: '9px' }}>Danh hiệu đề xuất</th>
                  <th style={{ padding: '9px' }}>Phiếu (%)</th>
                  <th style={{ padding: '9px', textAlign: 'right' }}>Tiền thưởng (đ)</th>
                </tr>
              </thead>
              <tbody>
                {collectivesWithStats.map(col => (
                  <tr key={col.id} style={{ borderBottom: '1px solid #f1f5f9', backgroundColor: !col.validation.valid ? '#fef2f2' : 'transparent' }}>
                    <td style={{ padding: '9px', fontWeight: '800', color: '#0f172a' }}>
                      {col.name}
                      {col.femaleRatio >= 70 && (
                        <div style={{ fontSize: '11px', color: '#be185d', fontWeight: '600' }}>✨ Tỷ lệ nữ {col.femaleRatio}% (&ge;70% - Ưu tiên)</div>
                      )}
                      {!col.validation.valid && (
                        <div style={{ fontSize: '11px', color: '#b91c1c', marginTop: '4px', fontWeight: '600' }}>
                          ⚠️ {col.validation.warnings.join(' | ')}
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '9px', fontSize: '12px' }}>
                      <div>Tổng VC: <strong>{col.totalStaff}</strong></div>
                      <div>Đạt LĐTT: <strong style={{ color: col.ldttRatio >= 70 ? '#15803d' : '#dc2626' }}>{col.ldttCount} ({col.ldttRatio}%)</strong></div>
                      <div>CSTĐCS: <strong>{col.cstdcsCount}</strong></div>
                    </td>
                    <td style={{ padding: '9px' }}>
                      <select
                        value={col.quality_rating}
                        onChange={e => updateCollective(col.id, { quality_rating: e.target.value })}
                        style={styles.cellSelect}
                      >
                        {QUALITY_RATINGS.slice(0, 3).map(q => <option key={q.key} value={q.key}>{q.label}</option>)}
                      </select>
                      <div style={{ marginTop: '5px', fontSize: '11.5px', color: '#475569' }}>
                        Đảng HTXSNV (% số năm):
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={col.party_excellent_ratio}
                          onChange={e => updateCollective(col.id, { party_excellent_ratio: Number(e.target.value) || 0 })}
                          style={{ ...styles.cellInput, width: '55px', marginLeft: '6px', textAlign: 'center' }}
                        />%
                      </div>
                    </td>
                    <td style={{ padding: '9px', fontSize: '12px' }}>
                      <label style={{ display: 'block', marginBottom: '4px', cursor: 'pointer' }}>
                        <input type="checkbox" checked={col.all_completed_tasks} onChange={e => updateCollective(col.id, { all_completed_tasks: e.target.checked })} /> 100% VC hoàn thành NV
                      </label>
                      <label style={{ display: 'block', cursor: 'pointer', color: col.has_disciplined_member ? '#dc2626' : '#475569' }}>
                        <input type="checkbox" checked={col.has_disciplined_member} onChange={e => updateCollective(col.id, { has_disciplined_member: e.target.checked })} /> Có cá nhân kỷ luật &ge; Cảnh cáo
                      </label>
                    </td>
                    <td style={{ padding: '9px' }}>
                      <select
                        value={col.proposed_award}
                        onChange={e => updateCollective(col.id, { proposed_award: e.target.value })}
                        style={{ ...styles.cellSelect, fontWeight: 'bold' }}
                      >
                        {COLLECTIVE_AWARD_TIERS.map(t => <option key={t.key} value={t.key}>{t.label}</option>)}
                      </select>
                    </td>
                    <td style={{ padding: '9px' }}>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={col.council_vote_percent}
                        onChange={e => updateCollective(col.id, { council_vote_percent: Number(e.target.value) || 0 })}
                        style={{ ...styles.cellInput, width: '60px', textAlign: 'center' }}
                      />
                    </td>
                    <td style={{ padding: '9px', textAlign: 'right', fontWeight: '800', color: col.bonusAmount > 0 ? '#b45309' : '#94a3b8' }}>
                      {col.bonusAmount > 0 ? col.bonusAmount.toLocaleString('vi-VN') : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: COUNCIL & TIMELINE */}
      {activeTab === 'council' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '16px' }}>
          <div className="glass" style={{ padding: '1.25rem', borderRadius: '14px', backgroundColor: '#ffffff' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', color: '#0f172a' }}>⚖️ Hội Đồng Thi Đua – Khen Thưởng</h3>
              <button
                type="button"
                onClick={() => setCouncilMembers(prev => [...prev, { id: 'c_' + Date.now(), name: '', title: 'Tổ trưởng', role: 'Ủy viên', department: '' }])}
                style={{ padding: '6px 10px', borderRadius: '8px', border: '1px solid #0284c7', backgroundColor: '#e0f2fe', color: '#0369a1', fontWeight: 'bold', fontSize: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                <Plus size={14} /> Thêm thành viên
              </button>
            </div>
            <div style={{ padding: '8px 12px', borderRadius: '8px', backgroundColor: '#fef3c7', color: '#92400e', fontSize: '12px', marginBottom: '12px' }}>
              📌 Lưu ý đặc thù Trường THPT Cao Bá Quát: Không còn tổ chức Công đoàn cơ sở, không đưa đại diện Công đoàn vào Hội đồng TĐKT.
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {councilMembers.map(m => (
                <div key={m.id} style={{ display: 'grid', gridTemplateColumns: '1.3fr 1fr 1fr auto', gap: '6px', alignItems: 'center' }}>
                  <input
                    type="text"
                    value={m.name}
                    placeholder="Họ và tên"
                    onChange={e => setCouncilMembers(prev => prev.map(x => x.id === m.id ? { ...x, name: e.target.value } : x))}
                    style={styles.cellInput}
                  />
                  <input
                    type="text"
                    value={m.title}
                    placeholder="Chức vụ"
                    onChange={e => setCouncilMembers(prev => prev.map(x => x.id === m.id ? { ...x, title: e.target.value } : x))}
                    style={styles.cellInput}
                  />
                  <input
                    type="text"
                    value={m.role}
                    placeholder="Vai trò HĐ"
                    onChange={e => setCouncilMembers(prev => prev.map(x => x.id === m.id ? { ...x, role: e.target.value } : x))}
                    style={styles.cellInput}
                  />
                  <button
                    type="button"
                    onClick={() => setCouncilMembers(prev => prev.filter(x => x.id !== m.id))}
                    style={{ padding: '6px', borderRadius: '6px', border: '1px solid #fca5a5', backgroundColor: '#fef2f2', color: '#dc2626', cursor: 'pointer' }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="glass" style={{ padding: '1.25rem', borderRadius: '14px', backgroundColor: '#ffffff' }}>
            <h3 style={{ marginTop: 0, fontSize: '16px', color: '#0f172a' }}>📅 Quy Trình 6 Bước &amp; Mốc Thời Hạn Sở GD&amp;ĐT Đắk Lắk</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {DAK_LAK_TIMELINE_STEPS.map(st => {
                const done = !!timelineStatus[st.id];
                return (
                  <label key={st.id} style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: '10px',
                    padding: '10px',
                    borderRadius: '10px',
                    border: `1px solid ${done ? '#86efac' : '#e2e8f0'}`,
                    backgroundColor: done ? '#f0fdf4' : '#f8fafc',
                    cursor: 'pointer'
                  }}>
                    <input
                      type="checkbox"
                      checked={done}
                      onChange={e => setTimelineStatus(prev => ({ ...prev, [st.id]: e.target.checked }))}
                      style={{ marginTop: '3px' }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px' }}>
                        <strong style={{ fontSize: '13px', color: '#0f172a' }}>{st.step}: {st.title}</strong>
                        <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#b45309', backgroundColor: '#fef3c7', padding: '2px 7px', borderRadius: '6px', whiteSpace: 'nowrap' }}>{st.deadline}</span>
                      </div>
                      <div style={{ fontSize: '12px', color: '#475569', marginTop: '3px' }}>{st.note}</div>
                    </div>
                  </label>
                );
              })}
            </div>

            {/* NIÊM YẾT CÔNG KHAI & QUỸ TĐKT 20% */}
            <div style={{ marginTop: '16px', paddingTop: '14px', borderTop: '1px dashed #cbd5e1', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
              <div style={{ padding: '10px 12px', borderRadius: '10px', backgroundColor: '#f0f9ff', border: '1px solid #bae6fd' }}>
                <div style={{ fontSize: '12px', fontWeight: '800', color: '#0369a1', marginBottom: '6px' }}>📢 Niêm yết Công khai (NĐ 368 &amp; HD 3492)</div>
                <label style={{ fontSize: '11.5px', color: '#334155', display: 'block', marginBottom: '4px' }}>Ngày bắt đầu niêm yết:</label>
                <input
                  type="date"
                  value={publicNoticeDate}
                  onChange={e => setPublicNoticeDate(e.target.value)}
                  style={{ ...styles.cellInput, backgroundColor: '#ffffff' }}
                />
                {publicNoticeDate ? (
                  <div style={{ fontSize: '11px', color: '#0369a1', marginTop: '6px', lineHeight: 1.45 }}>
                    • Đủ <strong>05 ngày làm việc</strong> (Bằng khen Bộ GD&amp;ĐT): <strong>{addWorkingDaysStr(publicNoticeDate, 5)}</strong><br />
                    • Đủ <strong>10 ngày làm việc</strong> (Cấp Nhà nước): <strong>{addWorkingDaysStr(publicNoticeDate, 10)}</strong>
                  </div>
                ) : (
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: '6px' }}>Chọn ngày niêm yết để tự tính hạn họp bỏ phiếu.</div>
                )}
              </div>

              <div style={{ padding: '10px 12px', borderRadius: '10px', backgroundColor: '#fffbeb', border: '1px solid #fde68a' }}>
                <div style={{ fontSize: '12px', fontWeight: '800', color: '#92400e', marginBottom: '6px' }}>💰 Quản trị Quỹ TĐKT (Trích tối đa 20%)</div>
                <label style={{ fontSize: '11.5px', color: '#334155', display: 'block', marginBottom: '4px' }}>Tổng Quỹ TĐKT năm học (VNĐ):</label>
                <input
                  type="number"
                  min="0"
                  step="100000"
                  value={totalFundBudget}
                  onChange={e => setTotalFundBudget(Number(e.target.value) || 0)}
                  style={{ ...styles.cellInput, backgroundColor: '#ffffff', fontWeight: 'bold' }}
                />
                <div style={{ fontSize: '11px', color: '#78350f', marginTop: '6px', lineHeight: 1.45 }}>
                  • Trích tối đa 20% phát động/tổng kết: <strong>{Math.floor(totalFundBudget * 0.2).toLocaleString('vi-VN')} đ</strong><br />
                  • Dự toán chi thưởng hiện tại: <strong style={{ color: totalBonusStats.grandTotalBonus > totalFundBudget ? '#dc2626' : '#15803d' }}>{totalBonusStats.grandTotalBonus.toLocaleString('vi-VN')} đ</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: EXPORTS & LEGAL BASIS */}
      {activeTab === 'exports' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '16px' }}>
          <div className="glass" style={{ padding: '1.25rem', borderRadius: '14px', backgroundColor: '#ffffff' }}>
            <h3 style={{ marginTop: 0, fontSize: '16px', color: '#0f172a' }}>📄 Xuất Bộ Hồ Sơ Thi Đua – Khen Thưởng Chuẩn NĐ 30</h3>
            <p style={{ fontSize: '13px', color: '#475569' }}>
              Đầy đủ 6 biểu mẫu Word chuẩn Nghị định 30/2020/NĐ-CP (không tô màu nền tiêu đề bảng, không viết tắt căn cứ, Hiệu trưởng Lê Thị Thảo ký) &amp; 2 bộ Excel công thức động.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '9px', marginTop: '12px' }}>
              <button
                type="button"
                onClick={() => exportAwardWordDoc({ docType: 'council_decision', individuals, collectives: collectivesWithStats, councilMembers, schoolYear })}
                style={styles.exportBtn('#475569')}
              >
                <FileText size={16} /> 1. Quyết Định Kiện Toàn Hội Đồng TĐKT (Không có Công đoàn) (.doc)
              </button>

              <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                <select
                  value={selectedExportDept}
                  onChange={e => setSelectedExportDept(e.target.value)}
                  style={{ ...styles.select, flex: 1 }}
                >
                  <option value="">-- Chọn Tổ bình xét (Mặc định: Tất cả) --</option>
                  {uniqueDepts.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
                <button
                  type="button"
                  onClick={() => exportAwardWordDoc({ docType: 'dept_minutes', individuals, collectives: collectivesWithStats, councilMembers, schoolYear, targetDept: selectedExportDept })}
                  style={styles.exportBtn('#0284c7')}
                >
                  <FileText size={16} /> 2. Biên Bản Họp Tổ (.doc)
                </button>
              </div>

              <button
                type="button"
                onClick={() => exportAwardWordDoc({ docType: 'minutes', individuals, collectives: collectivesWithStats, councilMembers, schoolYear })}
                style={styles.exportBtn('#0369a1')}
              >
                <FileText size={16} /> 3. Biên Bản Họp Hội Đồng TĐKT Nhà Trường (Kiểm tra trần 10%) (.doc)
              </button>
              <button
                type="button"
                onClick={() => exportAwardWordDoc({ docType: 'submission', individuals, collectives: collectivesWithStats, councilMembers, schoolYear })}
                style={styles.exportBtn('#7c3aed')}
              >
                <FileText size={16} /> 4. Tờ Trình Đề Nghị Khen Thưởng Sở GD&amp;ĐT Đắk Lắk (.doc)
              </button>
              <button
                type="button"
                onClick={() => exportAwardWordDoc({ docType: 'decision', individuals, collectives: collectivesWithStats, councilMembers, schoolYear })}
                style={styles.exportBtn('#b45309')}
              >
                <FileText size={16} /> 5. Quyết Định Công Nhận Danh Hiệu Thi Đua Cấp Trường (.doc)
              </button>

              <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                <select
                  value={selectedExportPersonId}
                  onChange={e => setSelectedExportPersonId(e.target.value)}
                  style={{ ...styles.select, flex: 1 }}
                >
                  <option value="">-- Chọn cá nhân xuất Báo cáo thành tích --</option>
                  {individuals.map(i => <option key={i.id} value={i.id}>{i.name} ({i.department})</option>)}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    const person = individuals.find(i => String(i.id) === String(selectedExportPersonId)) || individuals[0];
                    exportAwardWordDoc({ docType: 'achievement_report', individuals, collectives: collectivesWithStats, councilMembers, schoolYear, targetIndividual: person });
                  }}
                  style={styles.exportBtn('#be185d')}
                >
                  <FileText size={16} /> 6. Báo Cáo Thành Tích (PL I) (.doc)
                </button>
              </div>

              <button
                type="button"
                onClick={() => exportAwardExcel({ individuals, collectives: collectivesWithStats, schoolYear, baseSalary: BASE_SALARY_2026 })}
                style={styles.exportBtn('#15803d')}
              >
                <FileSpreadsheet size={16} /> 7. Xuất Bảng Kê Tiền Thưởng Excel (=ROUNDUP * 2.530.000)
              </button>
              <button
                type="button"
                onClick={() => exportCommercialAwardTemplateExcel(150)}
                style={styles.exportBtn('#0f766e')}
              >
                <Sparkles size={16} /> 8. Xuất Bộ Excel Mẫu Đa Năng (5 Sheet Công Thức Động - Dùng Chung Mọi Trường THPT)
              </button>
            </div>
          </div>

          <div className="glass" style={{ padding: '1.25rem', borderRadius: '14px', backgroundColor: '#ffffff' }}>
            <h3 style={{ marginTop: 0, fontSize: '16px', color: '#0f172a' }}>📚 Hệ Thống Căn Cứ Pháp Lý Hiện Hành (Từ 01/10/2026)</h3>
            <ul style={{ paddingLeft: '18px', margin: 0, display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '13px', color: '#334155', lineHeight: 1.5 }}>
              {LEGAL_BASIS_LIST.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
            <div style={{ marginTop: '14px', padding: '10px 12px', borderRadius: '8px', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', fontSize: '12px', color: '#166534' }}>
              ✅ <strong>Zero-Deprecated Law:</strong> Đã loại bỏ hoàn toàn viện dẫn NĐ 98/2023/NĐ-CP, NĐ 152/2025/NĐ-CP và NĐ 73/2024/NĐ-CP.
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: MULTI-YEAR HISTORY & FORECAST (NĐ 368/2026) */}
      {activeTab === 'history_forecast' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Summary & Import/Export Toolbar */}
          <div className="glass" style={{ padding: '1.2rem', borderRadius: '14px', backgroundColor: '#ffffff', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '16px', color: '#0f172a' }}>
                  🔮 Lịch Sử Thi Đua Nhiều Năm &amp; Dự Báo Khen Thưởng (Nghị định 368/2026/NĐ-CP)
                </h3>
                <p style={{ margin: '4px 0 0 0', fontSize: '12.5px', color: '#475569' }}>
                  Tải file mẫu đã điền sẵn <strong>{individuals.length} viên chức</strong>, cập nhật dữ liệu các năm cũ rồi Import lại để dự báo danh hiệu đủ điều kiện năm nay &amp; lộ trình tích lũy.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => exportHistoryTemplateExcel({ individuals })}
                  style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #0284c7', backgroundColor: '#e0f2fe', color: '#0369a1', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <Download size={15} /> Tải File Excel Mẫu (Có sẵn {individuals.length} VC)
                </button>
                <label style={{ padding: '8px 14px', borderRadius: '8px', border: 'none', backgroundColor: '#7c3aed', color: '#ffffff', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Upload size={15} /> {importingExcel ? 'Đang đọc...' : 'Import Excel Lịch Sử'}
                  <input type="file" accept=".xlsx,.xls" onChange={handleImportHistoryFile} style={{ display: 'none' }} />
                </label>
                <button
                  type="button"
                  onClick={() => exportForecastExcel({ individuals })}
                  style={{ padding: '8px 14px', borderRadius: '8px', border: 'none', backgroundColor: '#15803d', color: '#ffffff', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
                >
                  <FileSpreadsheet size={15} /> Xuất Excel Dự Báo
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '10px' }}>
              <div style={{ padding: '10px 14px', borderRadius: '10px', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0' }}>
                <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#166534' }}>ĐỦ ĐIỀU KIỆN KHEN THƯỞNG NĂM NAY</div>
                <div style={{ fontSize: '22px', fontWeight: '900', color: '#15803d' }}>{forecastSummary.eligibleCount} <span style={{ fontSize: '12px', fontWeight: 'normal' }}>viên chức</span></div>
              </div>
              <div style={{ padding: '10px 14px', borderRadius: '10px', backgroundColor: '#fffbeb', border: '1px solid #fde68a' }}>
                <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#92400e' }}>SẮP ĐỦ MỐC (CẦN TÍCH LŨY THÊM)</div>
                <div style={{ fontSize: '22px', fontWeight: '900', color: '#b45309' }}>{forecastSummary.nearEligibleCount} <span style={{ fontSize: '12px', fontWeight: 'normal' }}>viên chức</span></div>
              </div>
              <div style={{ padding: '10px 14px', borderRadius: '10px', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1' }}>
                <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#475569' }}>ĐÃ CÓ DỮ LIỆU LỊCH SỬ / THÂM NIÊN</div>
                <div style={{ fontSize: '22px', fontWeight: '900', color: '#0f172a' }}>{forecastSummary.hasHistoryCount} <span style={{ fontSize: '12px', fontWeight: 'normal' }}>/ {individuals.length}</span></div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '7px 10px', minWidth: '220px' }}>
                <Search size={15} color="#64748b" />
                <input
                  type="text"
                  placeholder="Tìm tên viên chức, tổ..."
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  style={{ border: 'none', outline: 'none', background: 'transparent', width: '100%', fontSize: '13px' }}
                />
              </div>
              <select value={deptFilter} onChange={e => setDeptFilter(e.target.value)} style={styles.select}>
                <option value="ALL">Tất cả Tổ / Đơn vị</option>
                {uniqueDepts.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              <label style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12.5px', color: '#15803d', fontWeight: 'bold', cursor: 'pointer' }}>
                <input type="checkbox" checked={onlyEligibleNow} onChange={e => setOnlyEligibleNow(e.target.checked)} />
                Chỉ hiện người ĐỦ ĐIỀU KIỆN năm nay
              </label>
            </div>
          </div>

          {/* Matrix Table */}
          <div className="glass" style={{ padding: '1.2rem', borderRadius: '14px', backgroundColor: '#ffffff', overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
              <thead>
                <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #cbd5e1', textAlign: 'left', color: '#334155' }}>
                  <th style={{ padding: '8px' }}>Viên chức</th>
                  <th style={{ padding: '8px', width: '92px' }}>Năm vào ngành / ĐBKK</th>
                  {HISTORY_SCHOOL_YEARS.map(y => (
                    <th key={y} style={{ padding: '8px', minWidth: '95px' }}>{y}</th>
                  ))}
                  <th style={{ padding: '8px', minWidth: '130px' }}>Đã từng đạt</th>
                  <th style={{ padding: '8px', minWidth: '210px' }}>Dự báo Đủ ĐK (2026–2027)</th>
                  <th style={{ padding: '8px', minWidth: '230px' }}>Lộ trình tích lũy tiếp theo</th>
                </tr>
              </thead>
              <tbody>
                {filteredForecastIndividuals.map(ind => {
                  const fc = forecastSummary.byId.get(String(ind.id)) || { eligibleNow: [], nextRoadmap: [], yearsInEdu: 0 };
                  const h = ind.history_years || {};
                  return (
                    <tr key={ind.id} style={{ borderBottom: '1px solid #f1f5f9', backgroundColor: fc.eligibleNow.length > 0 ? '#f0fdf4' : 'transparent' }}>
                      <td style={{ padding: '8px' }}>
                        <div style={{ fontWeight: '800', color: '#0f172a' }}>{ind.name}</div>
                        <div style={{ fontSize: '11px', color: '#64748b' }}>{ind.department}</div>
                      </td>
                      <td style={{ padding: '8px' }}>
                        <input
                          type="number"
                          placeholder="VD: 2006"
                          value={ind.start_edu_year || ''}
                          onChange={e => updateIndividual(ind.id, { start_edu_year: e.target.value })}
                          style={{ ...styles.cellInput, width: '76px', textAlign: 'center' }}
                        />
                        <input
                          type="number"
                          min="0"
                          placeholder="ĐBKK (năm)"
                          title="Số năm công tác vùng ĐBKK (được nhân đôi khi xét Kỷ niệm chương)"
                          value={ind.dbkk_years || ''}
                          onChange={e => updateIndividual(ind.id, { dbkk_years: Number(e.target.value) || 0 })}
                          style={{ ...styles.cellInput, width: '76px', textAlign: 'center', marginTop: '3px', fontSize: '11px' }}
                        />
                        {fc.yearsInEdu > 0 && (
                          <div style={{ fontSize: '10.5px', color: '#0369a1', marginTop: '2px', textAlign: 'center' }}>{fc.yearsInEdu} năm</div>
                        )}
                      </td>
                      {HISTORY_SCHOOL_YEARS.map(y => (
                        <td key={y} style={{ padding: '6px' }}>
                          <select
                            value={h[y] || 'NONE'}
                            onChange={e => updateIndividual(ind.id, { history_years: { ...h, [y]: e.target.value } })}
                            style={{
                              ...styles.cellSelect,
                              width: '100%',
                              fontSize: '11px',
                              backgroundColor: (h[y] === 'CSTDCS' || h[y] === 'CSTD_TINH') ? '#fef3c7' : h[y] === 'LDTT' ? '#e0f2fe' : '#ffffff'
                            }}
                          >
                            {HISTORY_YEAR_OPTIONS.map(o => <option key={o.key} value={o.key}>{o.short}</option>)}
                          </select>
                        </td>
                      ))}
                      <td style={{ padding: '8px', fontSize: '11px' }}>
                        <label style={{ display: 'block', cursor: 'pointer' }}>
                          <input type="checkbox" checked={!!ind.has_bk_tinh_bo} onChange={e => updateIndividual(ind.id, { has_bk_tinh_bo: e.target.checked })} /> BK Tỉnh/Bộ
                        </label>
                        <label style={{ display: 'block', cursor: 'pointer' }}>
                          <input type="checkbox" checked={!!ind.has_bk_thu_tuong} onChange={e => updateIndividual(ind.id, { has_bk_thu_tuong: e.target.checked })} /> BK Thủ tướng
                        </label>
                        <label style={{ display: 'block', cursor: 'pointer' }}>
                          <input type="checkbox" checked={!!ind.has_knc_vsngd} onChange={e => updateIndividual(ind.id, { has_knc_vsngd: e.target.checked })} /> KNC VSNGD
                        </label>
                      </td>
                      <td style={{ padding: '8px' }}>
                        {fc.eligibleNow.length > 0 ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            {fc.eligibleNow.map((msg, i) => (
                              <span key={i} style={{ fontSize: '11px', fontWeight: 'bold', color: '#166534', backgroundColor: '#dcfce7', padding: '3px 6px', borderRadius: '6px', border: '1px solid #86efac' }}>
                                ✅ {msg}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span style={{ fontSize: '11px', color: '#94a3b8' }}>Chưa đủ mốc cấp cao</span>
                        )}
                      </td>
                      <td style={{ padding: '8px', fontSize: '11px', color: '#475569', lineHeight: 1.4 }}>
                        {fc.nextRoadmap.map((r, i) => (
                          <div key={i}>• {r}</div>
                        ))}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL GỢI Ý XẾP HẠNG CSTĐCS TRONG TRẦN 10% */}
      {showCstdRankModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 9999, backgroundColor: 'rgba(15, 23, 42, 0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }}>
          <div style={{ backgroundColor: '#ffffff', borderRadius: '14px', maxWidth: '800px', width: '100%', maxHeight: '85vh', overflowY: 'auto', padding: '20px', boxShadow: '0 20px 50px rgba(0,0,0,0.25)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', borderBottom: '1px solid #e2e8f0', paddingBottom: '10px' }}>
              <h3 style={{ margin: 0, color: '#92400e', fontSize: '17px' }}>
                🏆 Gợi Ý Xếp Hạng Chiến Sĩ Thi Đua Cơ Sở (Trần tối đa 10%: {capStats.maxCstdcsAllowed} suất)
              </h3>
              <button type="button" onClick={() => setShowCstdRankModal(false)} style={{ border: 'none', background: '#f1f5f9', borderRadius: '6px', padding: '4px 10px', cursor: 'pointer', fontWeight: 'bold' }}>✕</button>
            </div>
            <p style={{ fontSize: '12.5px', color: '#475569', marginTop: 0 }}>
              Hệ thống tự động chấm điểm ưu tiên theo tinh thần Luật 06/2026 &amp; NĐ 368/2026: Trực tiếp giảng dạy (+30), Có sáng kiến/Đề tài KHCN (+25), Hoàn thành xuất sắc NV (+20), Ưu tiên nữ giới (+10).
            </p>
            {cstdCandidates.length === 0 ? (
              <p style={{ color: '#64748b', textAlign: 'center', padding: '20px' }}>Chưa có ứng viên nào đạt HTXSNV hoặc có Sáng kiến được công nhận.</p>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12.5px', marginBottom: '16px' }}>
                <thead>
                  <tr style={{ backgroundColor: '#f8fafc', borderBottom: '2px solid #cbd5e1', textAlign: 'left' }}>
                    <th style={{ padding: '7px' }}>Hạng</th>
                    <th style={{ padding: '7px' }}>Viên chức &amp; Đơn vị</th>
                    <th style={{ padding: '7px' }}>Tiêu chí ưu tiên</th>
                    <th style={{ padding: '7px', textAlign: 'center' }}>Điểm</th>
                    <th style={{ padding: '7px', textAlign: 'center' }}>Trạng thái trần</th>
                  </tr>
                </thead>
                <tbody>
                  {cstdCandidates.map((c, idx) => {
                    const inCap = idx < capStats.maxCstdcsAllowed;
                    return (
                      <tr key={c.id} style={{ borderBottom: '1px solid #f1f5f9', backgroundColor: inCap ? '#fefce8' : 'transparent' }}>
                        <td style={{ padding: '7px', fontWeight: 'bold' }}>#{idx + 1}</td>
                        <td style={{ padding: '7px' }}>
                          <div style={{ fontWeight: 'bold', color: '#0f172a' }}>{c.name} ({c.gender === 'F' ? 'Nữ' : 'Nam'})</div>
                          <div style={{ fontSize: '11px', color: '#64748b' }}>{c.title} • {c.department}</div>
                        </td>
                        <td style={{ padding: '7px', fontSize: '11.5px', color: '#334155' }}>{c.priorityReasons.join(' • ')}</td>
                        <td style={{ padding: '7px', textAlign: 'center', fontWeight: '900', color: '#b45309' }}>{c.priorityScore}</td>
                        <td style={{ padding: '7px', textAlign: 'center' }}>
                          {inCap ? (
                            <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#15803d', backgroundColor: '#dcfce7', padding: '2px 7px', borderRadius: '6px' }}>Trong Top {capStats.maxCstdcsAllowed}</span>
                          ) : (
                            <span style={{ fontSize: '11px', color: '#64748b' }}>Dự bị</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
              <button type="button" onClick={() => setShowCstdRankModal(false)} style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#ffffff', cursor: 'pointer', fontWeight: 'bold' }}>Đóng</button>
              <button type="button" onClick={applyTopCstdcsSelection} style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', background: '#b45309', color: '#ffffff', cursor: 'pointer', fontWeight: 'bold' }}>
                Áp dụng Top {capStats.maxCstdcsAllowed} làm CSTĐCS
              </button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}

const styles = {
  select: {
    padding: '7px 10px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    fontSize: '13px',
    color: '#1e293b'
  },
  cellSelect: {
    padding: '5px 7px',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    fontSize: '12px',
    maxWidth: '210px'
  },
  cellInput: {
    padding: '5px 7px',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    fontSize: '12px',
    width: '100%',
    boxSizing: 'border-box'
  },
  exportBtn: (bg) => ({
    padding: '11px 14px',
    borderRadius: '10px',
    border: 'none',
    backgroundColor: bg,
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: '13px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    textAlign: 'left'
  })
};
