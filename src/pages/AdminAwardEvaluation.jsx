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
  COLLECTIVE_AWARD_TIERS,
  DEFAULT_COUNCIL_MEMBERS,
  DAK_LAK_TIMELINE_STEPS,
  HISTORY_SCHOOL_YEARS,
  HISTORY_YEAR_OPTIONS,
  calcRoundedBonus,
  getAwardTierMeta,
  validateIndividualAward,
  computeCstdCapStats,
  validateCollectiveAward,
  computeAwardForecast,
  exportAwardExcel,
  exportAwardWordDoc,
  exportHistoryTemplateExcel,
  parseHistoryImportExcel,
  exportForecastExcel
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

  useEffect(() => {
    loadInitialData();
  }, []);

  async function loadInitialData() {
    setLoading(true);
    try {
      const [staffRes, deptRes, savedPageRes] = await Promise.all([
        supabase.from('cbq_staff').select('*').or('is_active.eq.true,is_active.is.null').order('sort_order', { ascending: true }),
        supabase.from('cbq_departments').select('*').or('is_active.eq.true,is_active.is.null').order('sort_order', { ascending: true }),
        supabase.from('cbq_pages').select('*').eq('slug', PAGE_SLUG).maybeSingle()
      ]);

      let savedPayload = null;
      if (!savedPageRes.error && savedPageRes.data?.content) {
        try {
          savedPayload = typeof savedPageRes.data.content === 'string'
            ? JSON.parse(savedPageRes.data.content)
            : savedPageRes.data.content;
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

      const staffRows = (!staffRes.error && staffRes.data) ? staffRes.data : [];
      const mergedIndividuals = staffRows.map(st => {
        const prev = savedIndMap.get(String(st.id)) || {};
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
          proposed_award: prev.proposed_award || 'NONE',
          council_vote_percent: prev.council_vote_percent ?? 100,
          start_edu_year: prev.start_edu_year || '',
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
      updatedAt: new Date().toISOString()
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    try {
      const dbClient = supabaseAdmin || supabase;
      const { error } = await dbClient.from('cbq_pages').upsert([{
        slug: PAGE_SLUG,
        title: `Hồ sơ Xét Thi đua & Khen thưởng ${schoolYear}`,
        content: JSON.stringify(payload)
      }], { onConflict: 'slug' });
      if (error) throw error;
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
      const meta = getAwardTierMeta(ind.proposed_award, false);
      if (meta.countsAsLdtt) st.ldttCount += 1;
      if (meta.countsAsCstd) st.cstdcsCount += 1;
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
      const meta = getAwardTierMeta(ind.proposed_award, false);
      if (ind.proposed_award && ind.proposed_award !== 'NONE') {
        totalAwarded += 1;
        if (ind.gender === 'F') femaleAwarded += 1;
      }
      indBonus += calcRoundedBonus(meta.coef, BASE_SALARY_2026);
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
      const matchAward = awardFilter === 'ALL' || ind.proposed_award === awardFilter;
      const matchWarn = !onlyWarnings || !validateIndividualAward(ind).valid;
      return matchSearch && matchDept && matchAward && matchWarn;
    });
  }, [individuals, searchTerm, deptFilter, awardFilter, onlyWarnings]);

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

      {/* KPI SUMMARY & 10% CAP MONITOR */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginBottom: '1.25rem' }}>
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

            <button
              type="button"
              onClick={handleBulkSetDefaultLdtt}
              style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #0284c7', backgroundColor: '#e0f2fe', color: '#0369a1', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}
            >
              <Sparkles size={14} /> Đề xuất LĐTT hàng loạt
            </button>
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
                    const tierMeta = getAwardTierMeta(ind.proposed_award, false);
                    const bonus = calcRoundedBonus(tierMeta.coef, BASE_SALARY_2026);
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
                        <td style={{ padding: '8px' }}>
                          <select
                            value={ind.proposed_award}
                            onChange={e => updateIndividual(ind.id, { proposed_award: e.target.value })}
                            style={{
                              ...styles.cellSelect,
                              fontWeight: 'bold',
                              backgroundColor: ind.proposed_award === 'CSTDCS' ? '#fef3c7' : ind.proposed_award === 'LDTT' ? '#e0f2fe' : '#ffffff',
                              color: ind.proposed_award === 'CSTDCS' ? '#92400e' : '#0f172a'
                            }}
                          >
                            {INDIVIDUAL_AWARD_TIERS.map(t => <option key={t.key} value={t.key}>{t.label}</option>)}
                          </select>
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
                        <td style={{ padding: '8px', textAlign: 'right', fontWeight: '800', color: bonus > 0 ? '#b45309' : '#94a3b8' }}>
                          {bonus > 0 ? bonus.toLocaleString('vi-VN') : '-'}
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
          </div>
        </div>
      )}

      {/* TAB 4: EXPORTS & LEGAL BASIS */}
      {activeTab === 'exports' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '16px' }}>
          <div className="glass" style={{ padding: '1.25rem', borderRadius: '14px', backgroundColor: '#ffffff' }}>
            <h3 style={{ marginTop: 0, fontSize: '16px', color: '#0f172a' }}>📄 Xuất Bộ Hồ Sơ Thi Đua – Khen Thưởng Chuẩn NĐ 30</h3>
            <p style={{ fontSize: '13px', color: '#475569' }}>
              Văn bản xuất ra tuân thủ Nghị định 30/2020/NĐ-CP (không tô màu nền tiêu đề bảng Word, sử dụng danh xưng "viên chức, người lao động", Hiệu trưởng Lê Thị Thảo ký).
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '14px' }}>
              <button
                type="button"
                onClick={() => exportAwardWordDoc({ docType: 'minutes', individuals, collectives: collectivesWithStats, councilMembers, schoolYear })}
                style={styles.exportBtn('#0369a1')}
              >
                <FileText size={16} /> 1. Xuất Biên Bản Họp Hội Đồng TĐKT (.doc)
              </button>
              <button
                type="button"
                onClick={() => exportAwardWordDoc({ docType: 'submission', individuals, collectives: collectivesWithStats, councilMembers, schoolYear })}
                style={styles.exportBtn('#7c3aed')}
              >
                <FileText size={16} /> 2. Xuất Tờ Trình Đề Nghị Khen Thưởng Sở GD&amp;ĐT (.doc)
              </button>
              <button
                type="button"
                onClick={() => exportAwardWordDoc({ docType: 'decision', individuals, collectives: collectivesWithStats, councilMembers, schoolYear })}
                style={styles.exportBtn('#b45309')}
              >
                <FileText size={16} /> 3. Xuất Quyết Định Công Nhận Danh Hiệu Cấp Trường (.doc)
              </button>
              <button
                type="button"
                onClick={() => exportAwardExcel({ individuals, collectives: collectivesWithStats, schoolYear, baseSalary: BASE_SALARY_2026 })}
                style={styles.exportBtn('#15803d')}
              >
                <FileSpreadsheet size={16} /> 4. Xuất Bảng Kê Tiền Thưởng Excel (=ROUNDUP * 2.530.000)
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
                  <th style={{ padding: '8px', width: '78px' }}>Năm vào ngành</th>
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
                          style={{ ...styles.cellInput, width: '70px', textAlign: 'center' }}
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
