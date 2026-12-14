import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { supabase, supabaseAdmin, DualSupabaseService, logActivity } from '../lib/supabase';
import { Bike, Search, Printer, Download, Plus, CheckCircle2, AlertCircle, Clock, Trash2, Edit3, Eye, QrCode, Settings, ShieldCheck, Lock, Unlock, AlertTriangle, RefreshCw, Save, BarChart, Archive, Tag } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import * as XLSX from 'xlsx';
import { generateParkingWordReport, generateParkingDistributionListWord } from '../lib/wordExportParking';

const DEFAULT_PARKING_LIST = [
  { id: '1', ticket_code: 'PARK-11A01-001', student_name: 'Nguyễn Văn An', student_code: 'HS11A01-01', student_class: '11A01', grade_level: 'Khối 11', license_plate: '29B1-567.89', vehicle_type: 'Xe máy điện', vehicle_color: 'Đen nhám', package_type: 'term', start_date: '2026-09-01', end_date: '2027-01-15', fee_amount: 200000, status: 'active' },
  { id: '2', ticket_code: 'PARK-12A03-002', student_name: 'Trần Thị Bích', student_code: 'HS12A03-05', student_class: '12A03', grade_level: 'Khối 12', license_plate: '29H1-888.66', vehicle_type: 'Xe máy 50cc', vehicle_color: 'Trắng đỏ', package_type: 'year', start_date: '2026-09-01', end_date: '2027-05-31', fee_amount: 450000, status: 'active' },
  { id: '3', ticket_code: 'PARK-10A02-003', student_name: 'Phạm Minh Cường', student_code: 'HS10A02-12', student_class: '10A02', grade_level: 'Khối 10', license_plate: '29K1-345.12', vehicle_type: 'Xe máy điện', vehicle_color: 'Xanh dương', package_type: 'month', start_date: '2026-09-01', end_date: '2026-09-30', fee_amount: 50000, status: 'active' }
];

const DEFAULT_PACKAGES = [
  { id: 'p1', package_key: 'month', title: 'Đăng ký Theo Tháng', months_count: 1, fee_amount: 50000, description: 'Thời hạn 1 tháng (50.000 VNĐ)', sort_order: 1, is_active: true },
  { id: 'p2', package_key: 'quarter', title: 'Đăng ký Theo Quý (3 tháng)', months_count: 3, fee_amount: 130000, description: 'Thời hạn 3 tháng (Tiết kiệm 20.000 VNĐ)', sort_order: 2, is_active: true },
  { id: 'p3', package_key: 'term', title: 'Đăng ký Theo Học Kỳ (5 tháng)', months_count: 5, fee_amount: 200000, description: 'Thời hạn 1 Học kỳ (Tiết kiệm 50.000 VNĐ)', sort_order: 3, is_active: true },
  { id: 'p4', package_key: 'year', title: 'Đăng ký Cả Năm Học (7 tháng)', months_count: 7, fee_amount: 350000, description: 'Thời hạn 7 tháng (Từ 01/11/2026 đến 31/05/2027)', sort_order: 4, is_active: true }
];

export const getLocalTodayStr = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const addMonthsToDateStr = (dateStr, months) => {
  const parts = String(dateStr || '').split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return '';
  const [year, month, day] = parts;
  const targetMonthIndex = (month - 1) + months;
  const targetYear = year + Math.floor(targetMonthIndex / 12);
  const normalizedMonth = ((targetMonthIndex % 12) + 12) % 12;
  const maxDayInMonth = new Date(targetYear, normalizedMonth + 1, 0).getDate();
  const clampedDay = Math.min(day, maxDayInMonth);
  return `${targetYear}-${String(normalizedMonth + 1).padStart(2, '0')}-${String(clampedDay).padStart(2, '0')}`;
};

const inferGradeLevel = (studentClass, fallbackGrade = '') => {
  const clean = String(studentClass || '').trim().toUpperCase();
  if (clean.startsWith('10')) return 'Khối 10';
  if (clean.startsWith('11')) return 'Khối 11';
  if (clean.startsWith('12')) return 'Khối 12';
  return fallbackGrade;
};

const getPackageLabel = (packageType, packagesList = []) => {
  const found = (packagesList || []).find(p => (p.package_key || p.key) === packageType);
  if (found && found.title) return found.title;
  switch (packageType) {
    case 'month': return 'Tháng (1 thg)';
    case 'quarter': return 'Quý (3 thg)';
    case 'term': return 'Học kỳ (5 thg)';
    case 'year': return 'Cả năm (7 thg)';
    default: return packageType || 'Khác';
  }
};

const batchUpdateParkingByIds = async (dbClient, ids, payload, chunkSize = 50) => {
  const validIds = Array.from(new Set((ids || []).filter(Boolean)));
  const updatedRows = [];
  for (let i = 0; i < validIds.length; i += chunkSize) {
    const chunk = validIds.slice(i, i + chunkSize);
    const { data, error } = await dbClient
      .from('cbq_parking_registrations')
      .update(payload)
      .in('id', chunk)
      .select();
    if (error) throw error;
    if (data && data.length > 0) updatedRows.push(...data);
  }
  return updatedRows;
};

const normalizeIdentityText = (val) => String(val || '').trim().toLowerCase().replace(/\s+/g, ' ');

const normalizeLicensePlate = (plate) => {
  const clean = String(plate || '').trim().toUpperCase().replace(/[\s.-]/g, '');
  if (!clean || clean.startsWith('TEM')) return '';
  return clean;
};

const PLACEHOLDER_PLATES = new Set(['KOCO', 'KHONGCO', '00000', '88888', 'XEDIEN', 'XEDAP', 'CHUACO']);

const analyzeDuplicateRegistrations = (list = [], includeArchived = false) => {
  const activeItems = includeArchived ? list : list.filter(i => i.status !== 'archived');

  // 1. Gom nhóm theo Học sinh (Ưu tiên gộp chung cả trùng Mã HS và trùng Họ tên + Lớp)
  const studentGroupsMap = new Map();
  const codeToGroupKey = new Map();
  const nameClassToGroupKey = new Map();

  for (const item of activeItems) {
    const codeKey = normalizeIdentityText(item.student_code);
    const nameKey = normalizeIdentityText(item.student_name);
    const classKey = normalizeIdentityText(item.student_class);
    const ncKey = nameKey ? `${nameKey}|${classKey}` : '';

    let groupKey = (codeKey && codeToGroupKey.get(codeKey)) || (ncKey && nameClassToGroupKey.get(ncKey));
    if (!groupKey) {
      groupKey = codeKey ? `code:${codeKey}` : `nc:${ncKey || item.id}`;
      studentGroupsMap.set(groupKey, {
        groupKey,
        type: 'student',
        title: item.student_name || 'Chưa rõ tên',
        subtitle: `Lớp ${item.student_class || '-'} • Mã HS: ${item.student_code || 'Chưa có'}`,
        reasonSet: new Set(),
        items: []
      });
    }

    const group = studentGroupsMap.get(groupKey);
    if (codeKey) {
      if (codeToGroupKey.has(codeKey)) group.reasonSet.add('Trùng Mã HS');
      codeToGroupKey.set(codeKey, groupKey);
    }
    if (ncKey) {
      if (nameClassToGroupKey.has(ncKey)) group.reasonSet.add('Trùng Họ tên + Lớp');
      nameClassToGroupKey.set(ncKey, groupKey);
    }
    group.items.push(item);
  }

  const studentDuplicates = Array.from(studentGroupsMap.values())
    .filter(g => g.items.length > 1)
    .map(g => {
      const sorted = [...g.items].sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
      return {
        ...g,
        reasons: Array.from(g.reasonSet),
        items: sorted
      };
    })
    .sort((a, b) => b.items.length - a.items.length);

  // 2. Gom nhóm theo Biển số xe
  const plateGroupsMap = new Map();
  for (const item of activeItems) {
    const plateKey = normalizeLicensePlate(item.license_plate);
    if (!plateKey) continue;
    if (!plateGroupsMap.has(plateKey)) {
      plateGroupsMap.set(plateKey, {
        groupKey: `plate:${plateKey}`,
        type: 'plate',
        title: `Biển số: ${item.license_plate}`,
        subtitle: PLACEHOLDER_PLATES.has(plateKey)
          ? '⚠️ Biển số nhập đại / không hợp lệ (nhiều HS nhập giống nhau)'
          : 'Nhiều vé đang dùng chung biển số này',
        isPlaceholder: PLACEHOLDER_PLATES.has(plateKey),
        reasons: [PLACEHOLDER_PLATES.has(plateKey) ? 'Biển số nhập chung/không chuẩn' : 'Trùng Biển số xe'],
        items: []
      });
    }
    plateGroupsMap.get(plateKey).items.push(item);
  }

  const plateDuplicates = Array.from(plateGroupsMap.values())
    .filter(g => g.items.length > 1)
    .map(g => ({
      ...g,
      items: [...g.items].sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
    }))
    .sort((a, b) => b.items.length - a.items.length);

  return {
    studentDuplicates,
    plateDuplicates,
    totalExtraTickets: studentDuplicates.reduce((sum, g) => sum + (g.items.length - 1), 0)
  };
};

export const calculateParkingDates = (packageKey, customStart = null, packagesList = []) => {
  const todayStr = getLocalTodayStr();
  const pkg = (packagesList || []).find(p => (p.package_key || p.key) === packageKey) || {};
  
  if (packageKey === 'year') {
    return {
      start_date: '2026-11-01',
      end_date: '2027-05-31',
      fee_amount: Number(pkg.fee_amount || pkg.fee) || 350000,
      months_count: 7
    };
  }

  const startDate = (customStart && /^\d{4}-\d{2}-\d{2}$/.test(customStart)) ? customStart : todayStr;
  const months = Number(pkg.months_count || pkg.months) || (packageKey === 'quarter' ? 3 : packageKey === 'term' ? 5 : 1);
  const endDate = addMonthsToDateStr(startDate, months) || todayStr;
  const fee = Number(pkg.fee_amount || pkg.fee) || (months * 50000);

  return {
    start_date: startDate,
    end_date: endDate,
    fee_amount: fee,
    months_count: months
  };
};

export default function AdminParking() {
  const [activeTab, setActiveTab] = useState('list'); // 'list', 'config', 'checkin', 'alerts'
  
  const [parkingList, setParkingList] = useState(DEFAULT_PARKING_LIST);
  const [packages, setPackages] = useState(DEFAULT_PACKAGES);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGrade, setSelectedGrade] = useState('ALL');
  const [selectedPackage, setSelectedPackage] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('active');
  const [selectedVehicleType, setSelectedVehicleType] = useState('ALL');
  const [selectedClassFilter, setSelectedClassFilter] = useState('ALL');
  const [selectedMultiClasses, setSelectedMultiClasses] = useState([]);
  const [showMultiClassPicker, setShowMultiClassPicker] = useState(false);
  const [wordGroupByClass, setWordGroupByClass] = useState(true);
  const [selectedPrintFilter, setSelectedPrintFilter] = useState('ALL'); // 'ALL' | 'unprinted' | 'printed'
  const [registeredFromDate, setRegisteredFromDate] = useState('');
  const [printState, setPrintState] = useState(() => {
    try {
      const saved = localStorage.getItem('cbq_parking_print_state');
      return saved ? JSON.parse(saved) : { cutoffIso: '', printedIds: [] };
    } catch {
      return { cutoffIso: '', printedIds: [] };
    }
  });
  const [selectedTicketsToPrint, setSelectedTicketsToPrint] = useState([]);
  const [printMode, setPrintMode] = useState('card'); // 'card' | 'sticker'

  // Package Form State
  const [showPkgForm, setShowPkgForm] = useState(false);
  const [editingPkgId, setEditingPkgId] = useState(null);
  const [pkgKey, setPkgKey] = useState('');
  const [pkgTitle, setPkgTitle] = useState('');
  const [pkgMonths, setPkgMonths] = useState(1);
  const [pkgFee, setPkgFee] = useState(50000);
  const [pkgDesc, setPkgDesc] = useState('');
  const [pkgHideFee, setPkgHideFee] = useState(false);
  const [pkgApplicableVehicles, setPkgApplicableVehicles] = useState([]);

  // Security Check-in Terminal Query
  const [checkinQuery, setCheckinQuery] = useState('');
  const [checkinResult, setCheckinResult] = useState(null);

  // Edit Ticket State
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingTicket, setEditingTicket] = useState(null);

  // Bulk Selection & Bulk Update State
  const [selectedTicketIds, setSelectedTicketIds] = useState([]);
  const [showBulkUpdateModal, setShowBulkUpdateModal] = useState(false);
  const [bulkUpdateLoading, setBulkUpdateLoading] = useState(false);
  const [bulkForm, setBulkForm] = useState({
    package_type: 'year',
    start_date: '2026-11-01',
    end_date: '2027-05-31',
    fee_amount: 350000,
    activateIfValid: true
  });

  // Duplicate Check State
  const [dupFilterType, setDupFilterType] = useState('student'); // 'student' | 'plate' | 'all'
  const [dupIncludeArchived, setDupIncludeArchived] = useState(false);
  const [dupSearch, setDupSearch] = useState('');

  // History Modal State
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [ticketHistory, setTicketHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Registration Time Config
  const [regConfig, setRegConfig] = useState({
    isOpen: true,
    startDate: '',
    endDate: '',
    message: 'Hệ thống đăng ký hiện đang mở.'
  });

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const fetchAllParking = async () => {
        let allRows = [];
        let from = 0;
        while (true) {
          const { data, error } = await supabase
            .from('cbq_parking_registrations')
            .select('*')
            .order('created_at', { ascending: false })
            .range(from, from + 999);
          if (error) return { data: allRows.length > 0 ? allRows : null, error };
          if (!data || data.length === 0) break;
          allRows = allRows.concat(data);
          if (data.length < 1000) break;
          from += 1000;
        }
        return { data: allRows, error: null };
      };

      const [parkingRes, pkgRes, printLogRes] = await Promise.all([
        fetchAllParking(),
        supabase.from('cbq_parking_packages').select('*').order('sort_order', { ascending: true }),
        supabase
          .from('cbq_audit_logs')
          .select('details, created_at')
          .eq('entity_type', 'parking_print_state')
          .eq('entity_id', 'GLOBAL_PRINT_STATE')
          .order('created_at', { ascending: false })
          .limit(1)
      ]);

      if (!printLogRes.error && printLogRes.data && printLogRes.data.length > 0) {
        try {
          const remoteState = JSON.parse(printLogRes.data[0].details || '{}');
          if (remoteState && (remoteState.cutoffIso || Array.isArray(remoteState.printedIds))) {
            setPrintState(remoteState);
            localStorage.setItem('cbq_parking_print_state', JSON.stringify(remoteState));
          }
        } catch (e) {}
      }

      if (!parkingRes.error && parkingRes.data && parkingRes.data.length > 0) {
        setParkingList(parkingRes.data);
      }

      const normalizePkgList = (list) => {
        return (list || []).map(p => {
          if (p.package_key === 'year' || p.key === 'year') {
            return {
              ...p,
              title: (p.title && !p.title.includes('9 tháng')) ? p.title : 'Đăng ký Cả Năm Học (7 tháng)',
              months_count: 7,
              fee_amount: (p.fee_amount && Number(p.fee_amount) !== 400000 && Number(p.fee_amount) !== 450000) ? Number(p.fee_amount) : 350000,
              description: 'Thời hạn 7 tháng (Từ 01/11/2026 đến 31/05/2027)'
            };
          }
          return p;
        });
      };

      if (!pkgRes.error && pkgRes.data && pkgRes.data.length > 0) {
        const local = localStorage.getItem('cbq_parking_packages');
        let pkgList = pkgRes.data;
        if (local) {
          try {
            const parsedLocal = JSON.parse(local);
            const mergedMap = new Map();
            pkgRes.data.forEach(p => mergedMap.set(p.package_key || String(p.id), p));
            parsedLocal.forEach(p => mergedMap.set(p.package_key || String(p.id), { ...mergedMap.get(p.package_key || String(p.id)), ...p }));
            pkgList = Array.from(mergedMap.values());
          } catch {
            pkgList = pkgRes.data;
          }
        }
        const normalized = normalizePkgList(pkgList);
        setPackages(normalized);
        localStorage.setItem('cbq_parking_packages', JSON.stringify(normalized));
      } else {
        const local = localStorage.getItem('cbq_parking_packages');
        if (local) {
          try {
            const parsed = normalizePkgList(JSON.parse(local));
            setPackages(parsed);
            localStorage.setItem('cbq_parking_packages', JSON.stringify(parsed));
          } catch {
            setPackages(DEFAULT_PACKAGES);
          }
        } else {
          setPackages(DEFAULT_PACKAGES);
          localStorage.setItem('cbq_parking_packages', JSON.stringify(DEFAULT_PACKAGES));
        }
      }

      // Fetch Registration Config
      try {
        const { data: configData, error: configError } = await supabase.from('cbq_parking_settings').select('*').maybeSingle();
        if (!configError && configData) {
          setRegConfig({
            isOpen: configData.is_open,
            startDate: configData.start_time ? new Date(new Date(configData.start_time).getTime() - (new Date(configData.start_time).getTimezoneOffset() * 60000)).toISOString().slice(0, 16) : '',
            endDate: configData.end_time ? new Date(new Date(configData.end_time).getTime() - (new Date(configData.end_time).getTimezoneOffset() * 60000)).toISOString().slice(0, 16) : '',
            message: configData.notice_message || ''
          });
          localStorage.setItem('cbq_parking_settings', JSON.stringify(configData));
        } else {
          loadLocalConfig();
        }
      } catch (err) {
        loadLocalConfig();
      }

    } catch (err) {
      console.warn("Dùng dữ liệu xe mẫu:", err);
      const local = localStorage.getItem('cbq_parking_packages');
      if (local) setPackages(JSON.parse(local));
      loadLocalConfig();
    } finally {
      setLoading(false);
    }
  }

  function loadLocalConfig() {
    const local = localStorage.getItem('cbq_parking_settings');
    if (local) {
      const parsed = JSON.parse(local);
      setRegConfig({
        isOpen: parsed.is_open !== undefined ? parsed.is_open : true,
        startDate: parsed.start_time ? new Date(new Date(parsed.start_time).getTime() - (new Date(parsed.start_time).getTimezoneOffset() * 60000)).toISOString().slice(0, 16) : '',
        endDate: parsed.end_time ? new Date(new Date(parsed.end_time).getTime() - (new Date(parsed.end_time).getTimezoneOffset() * 60000)).toISOString().slice(0, 16) : '',
        message: parsed.notice_message || ''
      });
    }
  }

  const handleSaveRegConfig = async () => {
    const payload = {
      id: 1,
      is_open: regConfig.isOpen,
      start_time: regConfig.startDate ? new Date(regConfig.startDate).toISOString() : null,
      end_time: regConfig.endDate ? new Date(regConfig.endDate).toISOString() : null,
      notice_message: regConfig.message
    };
    try {
      const dbClient = supabaseAdmin || supabase;
      await dbClient.from('cbq_parking_settings').upsert([payload]);
    } catch (err) {
      console.warn('Lỗi lưu cấu hình DB:', err);
    }
    localStorage.setItem('cbq_parking_settings', JSON.stringify(payload));
    alert('Đã lưu Cấu hình Thời gian đăng ký!');
  };

  const handleArchiveExpired = async () => {
    const today = new Date();
    const expiredIds = parkingList
      .filter(i => i.status !== 'archived' && i.status !== 'blocked' && new Date(i.end_date) < today)
      .map(i => i.id);

    if (expiredIds.length === 0) {
      alert("Không có vé nào đã hết hạn cần lưu trữ!");
      return;
    }

    if (window.confirm(`Bạn có chắc muốn chuyển ${expiredIds.length} vé đã hết hạn vào Lưu trữ? Các vé này sẽ được cất đi và không hiển thị ở danh sách chính nữa.`)) {
      try {
        const dbClient = supabaseAdmin || supabase;
        await batchUpdateParkingByIds(dbClient, expiredIds, { status: 'archived' });
        alert("Lưu trữ thành công!");
        fetchData();
      } catch (err) {
        alert("Lỗi lưu trữ: " + (err.message || 'Không rõ nguyên nhân'));
      }
    }
  };

  // Filter Data
  const uniqueClasses = Array.from(new Set(parkingList.map(i => i.student_class).filter(Boolean))).sort();
  const uniqueVehicleTypes = Array.from(new Set(parkingList.map(i => i.vehicle_type).filter(Boolean))).sort();

  const isTicketPrinted = (item) => {
    if (!item) return false;
    const printedSet = new Set((printState?.printedIds || []).map(String));
    if (printedSet.has(String(item.id)) || (item.ticket_code && printedSet.has(String(item.ticket_code)))) {
      return true;
    }
    if (printState?.cutoffIso && item.created_at) {
      return new Date(item.created_at).getTime() <= new Date(printState.cutoffIso).getTime();
    }
    return false;
  };

  const persistPrintState = async (nextState) => {
    setPrintState(nextState);
    try {
      localStorage.setItem('cbq_parking_print_state', JSON.stringify(nextState));
    } catch (e) {}
    try {
      await logActivity('parking_print_state', 'GLOBAL_PRINT_STATE', 'BATCH', 'PRINT_STATE', 'admin', JSON.stringify(nextState));
    } catch (e) {}
  };

  const handleMarkFilteredAsPrinted = async () => {
    const targetList = selectedTicketIds.length > 0
      ? filteredList.filter(i => selectedTicketIds.includes(i.id))
      : filteredList;

    if (targetList.length === 0) {
      alert("Không có vé nào trong danh sách hiện tại để đánh dấu.");
      return;
    }

    const isMarkingAllActive = selectedTicketIds.length === 0
      && selectedClassFilter === 'ALL'
      && selectedMultiClasses.length === 0
      && selectedGrade === 'ALL'
      && selectedVehicleType === 'ALL'
      && selectedPrintFilter === 'ALL'
      && !registeredFromDate
      && !searchTerm;

    if (!window.confirm(`Xác nhận đánh dấu ${targetList.length} vé hiện tại là ĐÃ IN? Các em đăng ký mới sau thời điểm này sẽ tự động được gắn nhãn "Bổ sung / Chưa in".`)) {
      return;
    }

    if (isMarkingAllActive) {
      const nextState = {
        cutoffIso: new Date().toISOString(),
        printedIds: []
      };
      await persistPrintState(nextState);
    } else {
      const mergedIds = Array.from(new Set([
        ...(printState?.printedIds || []).map(String),
        ...targetList.map(i => String(i.id)),
        ...targetList.map(i => i.ticket_code).filter(Boolean).map(String)
      ]));
      await persistPrintState({
        cutoffIso: printState?.cutoffIso || '',
        printedIds: mergedIds
      });
    }
    alert(`Đã chốt ${targetList.length} vé sang trạng thái ĐÃ IN!`);
  };

  const handleToggleSinglePrinted = async (item) => {
    const currentlyPrinted = isTicketPrinted(item);
    const currentIds = new Set((printState?.printedIds || []).map(String));
    if (currentlyPrinted) {
      currentIds.delete(String(item.id));
      if (item.ticket_code) currentIds.delete(String(item.ticket_code));
      if (printState?.cutoffIso && item.created_at && new Date(item.created_at).getTime() <= new Date(printState.cutoffIso).getTime()) {
        if (!window.confirm(`Vé ${item.ticket_code} nằm trong đợt đã chốt trước đây. Bạn muốn bỏ chốt mốc cũ để đưa riêng vé này về "Chưa in"?`)) {
          return;
        }
        const allOtherIds = activeList
          .filter(x => x.id !== item.id && isTicketPrinted(x))
          .map(x => String(x.id));
        await persistPrintState({ cutoffIso: '', printedIds: allOtherIds });
        return;
      }
      await persistPrintState({ cutoffIso: printState?.cutoffIso || '', printedIds: Array.from(currentIds) });
    } else {
      currentIds.add(String(item.id));
      if (item.ticket_code) currentIds.add(String(item.ticket_code));
      await persistPrintState({ cutoffIso: printState?.cutoffIso || '', printedIds: Array.from(currentIds) });
    }
  };

  const filteredList = parkingList.filter(item => {
    const matchSearch = !searchTerm || 
      item.student_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.student_class?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.license_plate?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.ticket_code?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchGrade = selectedGrade === 'ALL' || item.grade_level === selectedGrade;
    const matchPkg = selectedPackage === 'ALL' || item.package_type === selectedPackage;

    const today = new Date();
    let computedStatus = item.status;
    if (computedStatus !== 'archived' && computedStatus !== 'blocked' && new Date(item.end_date) < today) {
      computedStatus = 'expired';
    }
    const matchStatus = selectedStatus === 'ALL' ? item.status !== 'archived' : computedStatus === selectedStatus;

    const matchVehicle = selectedVehicleType === 'ALL' || item.vehicle_type === selectedVehicleType;
    const matchClass = selectedMultiClasses.length > 0
      ? selectedMultiClasses.includes(item.student_class)
      : (selectedClassFilter === 'ALL' || item.student_class === selectedClassFilter);

    const printed = isTicketPrinted(item);
    const matchPrint = selectedPrintFilter === 'ALL'
      || (selectedPrintFilter === 'unprinted' && !printed)
      || (selectedPrintFilter === 'printed' && printed);

    const matchFromDate = !registeredFromDate || (item.created_at && item.created_at.slice(0, 10) >= registeredFromDate);

    return matchSearch && matchGrade && matchPkg && matchStatus && matchVehicle && matchClass && matchPrint && matchFromDate;
  });

  // Calculate Statistics
  const activeList = parkingList.filter(i => i.status !== 'archived');
  const stats = {
    total: activeList.length,
    grade10: activeList.filter(i => i.grade_level === 'Khối 10').length,
    grade11: activeList.filter(i => i.grade_level === 'Khối 11').length,
    grade12: activeList.filter(i => i.grade_level === 'Khối 12').length,
    pkgMonth: activeList.filter(i => i.package_type === 'month').length,
    pkgTerm: activeList.filter(i => i.package_type === 'term').length,
    pkgYear: activeList.filter(i => i.package_type === 'year').length,
    totalFees: activeList.reduce((acc, curr) => acc + (Number(curr.fee_amount) || 0), 0)
  };

  const duplicateAnalysis = analyzeDuplicateRegistrations(parkingList, dupIncludeArchived);

  const visibleDuplicateGroups = (
    dupFilterType === 'student'
      ? duplicateAnalysis.studentDuplicates
      : dupFilterType === 'plate'
        ? duplicateAnalysis.plateDuplicates
        : [...duplicateAnalysis.studentDuplicates, ...duplicateAnalysis.plateDuplicates]
  ).filter(group => {
    if (!dupSearch.trim()) return true;
    const q = dupSearch.trim().toLowerCase();
    return (
      group.title?.toLowerCase().includes(q) ||
      group.subtitle?.toLowerCase().includes(q) ||
      group.items.some(i =>
        i.ticket_code?.toLowerCase().includes(q) ||
        i.student_name?.toLowerCase().includes(q) ||
        i.student_class?.toLowerCase().includes(q) ||
        i.license_plate?.toLowerCase().includes(q) ||
        i.student_code?.toLowerCase().includes(q)
      )
    );
  });

  const handleArchiveTicketsByIds = async (ids, confirmMsg, logNote) => {
    if (!ids || ids.length === 0) return;
    if (!window.confirm(confirmMsg)) return;
    try {
      const dbClient = supabaseAdmin || supabase;
      const data = await batchUpdateParkingByIds(dbClient, ids, { status: 'archived' });
      if (!data || data.length === 0) {
        alert("Cảnh báo: Không cập nhật được bản ghi nào trên máy chủ (kiểm tra quyền RLS).");
        return;
      }
      const archivedSet = new Set(data.map(d => d.id));
      setParkingList(prev => prev.map(i => archivedSet.has(i.id) ? { ...i, status: 'archived' } : i));
      await logActivity('parking', ids[0], `${ids.length} vé`, 'UPDATE', 'admin', logNote);
      alert(`Đã chuyển ${data.length} vé sang Lưu trữ thành công!`);
    } catch (err) {
      alert("Lỗi khi lưu trữ vé: " + err.message);
    }
  };

  const handleArchiveDuplicateExtras = async (group) => {
    if (!group || group.items.length < 2) return;
    const keepItem = group.items[0];
    const extraIds = group.items.slice(1).filter(i => i.status !== 'archived').map(i => i.id);
    if (extraIds.length === 0) {
      alert("Các vé dư trong nhóm này đều đã được lưu trữ.");
      return;
    }
    await handleArchiveTicketsByIds(
      extraIds,
      `Giữ lại vé mới nhất (${keepItem.ticket_code} - ${keepItem.license_plate}) và chuyển ${extraIds.length} vé đăng ký trùng cũ hơn của "${group.title}" vào Lưu trữ?`,
      `Admin xử lý trùng: giữ ${keepItem.ticket_code}, lưu trữ ${extraIds.length} vé cũ`
    );
  };

  const handleExportDuplicatesExcel = () => {
    const rows = [];
    visibleDuplicateGroups.forEach((group, gIdx) => {
      group.items.forEach((item, idx) => {
        rows.push({
          "Nhóm Trùng": `#${gIdx + 1} - ${group.title}`,
          "Lý Do Trùng": (group.reasons || []).join(', '),
          "Thứ Tự": idx === 0 ? 'Mới nhất (Nên giữ)' : `Vé trùng #${idx + 1}`,
          "Mã Thẻ Xe": item.ticket_code,
          "Mã HS": item.student_code || '',
          "Họ và Tên": item.student_name,
          "Lớp": item.student_class,
          "Biển Số Xe": item.license_plate,
          "Loại Xe": item.vehicle_type,
          "Gói Đăng Ký": getPackageLabel(item.package_type, packages),
          "Ngày Bắt Đầu": item.start_date,
          "Ngày Kết Thúc": item.end_date,
          "Lệ Phí (VNĐ)": item.fee_amount,
          "Trạng Thái": item.status === 'blocked' ? 'Bị khóa' : item.status === 'archived' ? 'Đã lưu trữ' : 'Đang hoạt động',
          "Thời Gian Đăng Ký": item.created_at ? new Date(item.created_at).toLocaleString('vi-VN') : ''
        });
      });
    });

    if (rows.length === 0) {
      alert("Không có dữ liệu trùng lặp để xuất!");
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "VeXeTrungLap");
    XLSX.writeFile(workbook, `1-Danh_Sach_Ve_Xe_Trung_Lap_${getLocalTodayStr()}.xlsx`);
  };

  const classStats = uniqueClasses.map(cls => ({
    name: cls,
    count: parkingList.filter(i => i.student_class === cls).length
  })).sort((a, b) => {
    // Sort by count desc, then name asc
    if (b.count !== a.count) return b.count - a.count;
    return a.name.localeCompare(b.name);
  });

  const vehicleStats = uniqueVehicleTypes.map(v => ({
    name: v,
    count: parkingList.filter(i => i.vehicle_type === v).length
  })).sort((a, b) => b.count - a.count);

  // Check-in terminal search function
  const handleCheckinSearch = (q) => {
    setCheckinQuery(q);
    if (!q.trim()) {
      setCheckinResult(null);
      return;
    }
    const cleanQ = q.trim().toLowerCase();
    const found = parkingList.find(i => 
      i.license_plate?.toLowerCase().includes(cleanQ) ||
      i.ticket_code?.toLowerCase().includes(cleanQ) ||
      i.student_code?.toLowerCase().includes(cleanQ)
    );

    if (found) {
      const today = new Date();
      const endDate = new Date(found.end_date);
      const isExpired = endDate < today;
      const isBlocked = found.status === 'blocked';

      setCheckinResult({
        ...found,
        checkinStatus: isBlocked ? 'BLOCKED' : isExpired ? 'EXPIRED' : 'VALID'
      });
    } else {
      setCheckinResult({ checkinStatus: 'UNREGISTERED', searchKey: q });
    }
  };

  // Save Configured Package
  const handleSavePackage = async (e) => {
    e.preventDefault();
    if (!pkgTitle || !pkgTitle.trim()) {
      alert("Vui lòng điền Tên Gói Vé!");
      return;
    }

    try {
      const targetId = editingPkgId;
      const payload = {
        package_key: pkgKey.trim() || `pkg_${Date.now()}`,
        title: pkgTitle.trim(),
        months_count: Number(pkgMonths) || 1,
        fee_amount: Number(pkgFee) || 0,
        description: pkgDesc.trim(),
        hide_fee: pkgHideFee,
        is_active: true,
        applicable_vehicles: pkgApplicableVehicles
      };

      // 1. Guaranteed Functional State & LocalStorage Update
      setPackages(prev => {
        let matched = false;
        const nextList = prev.map(p => {
          if ((targetId && String(p.id) === String(targetId)) || (p.package_key && p.package_key === payload.package_key)) {
            matched = true;
            return { ...p, ...payload, id: p.id || targetId };
          }
          return p;
        });

        if (!matched) {
          nextList.push({ ...payload, id: targetId || `pkg_${Date.now()}` });
        }

        localStorage.setItem('cbq_parking_packages', JSON.stringify(nextList));
        return nextList;
      });

      // 2. Async Supabase DB Upsert
      try {
        const dbPayload = (targetId && !String(targetId).startsWith('p') && !String(targetId).startsWith('pkg_')) 
          ? { id: targetId, ...payload } 
          : payload;

        const dbClient = supabaseAdmin || supabase;
        await dbClient
          .from('cbq_parking_packages')
          .upsert([dbPayload], { onConflict: 'package_key' });
      } catch (dbErr) {
        console.error("Lỗi lưu DB gói vé:", dbErr);
        alert("CẢNH BÁO: Không thể lưu vào CSDL Supabase. Gói vé chỉ được lưu tạm trên trình duyệt.\nVui lòng kiểm tra lại cấu hình DB hoặc chạy file SQL để tạo bảng.\nChi tiết lỗi: " + dbErr.message);
      }

      alert(`🎉 ĐÃ LƯU THÀNH CÔNG GÓI VÉ: "${pkgTitle.trim()}"!`);
      setShowPkgForm(false);
      setEditingPkgId(null);
    } catch (err) {
      alert("Lỗi khi lưu gói vé: " + err.message);
    }
  };

  const handleEditPackage = (pkg) => {
    if (!pkg) return;
    setActiveTab('config');
    setEditingPkgId(pkg.id || pkg.package_key || `pkg_${Date.now()}`);
    setPkgKey(pkg.package_key || pkg.key || '');
    setPkgTitle(pkg.title || pkg.label || '');
    setPkgMonths(Number(pkg.months_count || pkg.months) || 1);
    setPkgFee(Number(pkg.fee_amount || pkg.fee) || 0);
    setPkgDesc(pkg.description || pkg.desc || '');
    setPkgHideFee(!!pkg.hide_fee);
    setPkgApplicableVehicles(pkg.applicable_vehicles || []);
    setShowPkgForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeletePackage = async (id) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa gói vé này?")) return;
    const updated = packages.filter(p => String(p.id) !== String(id));
    setPackages(updated);
    localStorage.setItem('cbq_parking_packages', JSON.stringify(updated));

    try {
      const dbClient = supabaseAdmin || supabase;
      await dbClient.from('cbq_parking_packages').delete().eq('id', id);
    } catch (err) {
      console.warn("Lỗi khi xóa:", err);
    }
  };

  // Toggle Package Active Status
  const handleTogglePkgActive = async (pkg) => {
    const updated = packages.map(p => String(p.id) === String(pkg.id) ? { ...p, is_active: !p.is_active } : p);
    setPackages(updated);
    localStorage.setItem('cbq_parking_packages', JSON.stringify(updated));

    try {
      const dbClient = supabaseAdmin || supabase;
      await dbClient.from('cbq_parking_packages').update({ is_active: !pkg.is_active }).eq('id', pkg.id);
    } catch (err) {
      console.warn("Lỗi:", err);
    }
  };

  // Toggle Suspend / Block Ticket Status
  const handleToggleBlock = async (item) => {
    const newStatus = item.status === 'blocked' ? 'active' : 'blocked';
    const msg = newStatus === 'blocked' ? `Bạn có chắc muốn KHÓA vé xe của học sinh ${item.student_name}?` : `Kích hoạt lại vé xe cho ${item.student_name}?`;
    if (!window.confirm(msg)) return;

    try {
      const dbClient = supabaseAdmin || supabase;
      await dbClient.from('cbq_parking_registrations').update({ status: newStatus }).eq('id', item.id);
      try {
        DualSupabaseService.update('cbq_parking_registrations', { status: newStatus }, 'id', item.id).catch(() => {});
      } catch (e) {}
      setParkingList(parkingList.map(i => i.id === item.id ? { ...i, status: newStatus } : i));
    } catch (err) {
      alert("Lỗi: " + err.message);
    }
  };

  const handleExportExcel = () => {
    const dataToExport = filteredList.map(item => ({
      "Mã Thẻ Xe": item.ticket_code,
      "Họ và Tên": item.student_name,
      "Lớp": item.student_class,
      "Khối": item.grade_level,
      "Biển Số Xe": item.license_plate,
      "Loại Xe": item.vehicle_type,
      "Màu Xe": item.vehicle_color || "",
      "Gói Đăng Ký": getPackageLabel(item.package_type, packages),
      "Ngày Bắt Đầu": item.start_date,
      "Ngày Kết Thúc": item.end_date,
      "Lệ Phí (VNĐ)": item.fee_amount,
      "Trạng Thái": item.status === 'blocked' ? 'Bị khóa' : item.status === 'active' ? 'Đang hoạt động' : 'Hết hạn'
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "DanhSachXeMáy");
    XLSX.writeFile(workbook, `1-Danh_Sach_Xe_May_Hoc_Sinh_${getLocalTodayStr()}.xlsx`);
  };

  const handleExportWord = async () => {
    try {
      // 1. Fetch all students (Paginated)
      let allStudents = [];
      let fromStudents = 0;
      let hasMoreStudents = true;
      while (hasMoreStudents) {
        const { data, error } = await supabase.from('cbq_students').select('student_class, student_code, student_name').range(fromStudents, fromStudents + 999);
        if (error) throw error;
        if (data && data.length > 0) {
          allStudents = allStudents.concat(data);
          fromStudents += 1000;
        } else {
          hasMoreStudents = false;
        }
      }

      // 2. Fetch all parking registrations (Paginated)
      let parkingData = [];
      let fromParking = 0;
      let hasMoreParking = true;
      while (hasMoreParking) {
        const { data, error } = await supabase.from('cbq_parking_registrations').select('*').range(fromParking, fromParking + 999);
        if (error) throw error;
        if (data && data.length > 0) {
          parkingData = parkingData.concat(data);
          fromParking += 1000;
        } else {
          hasMoreParking = false;
        }
      }

      // 3. Fetch all bus registrations (Paginated)
      let busData = [];
      let fromBus = 0;
      let hasMoreBus = true;
      while (hasMoreBus) {
        const { data, error } = await supabase.from('cbq_bus_registrations').select('*').range(fromBus, fromBus + 999);
        if (error) throw error;
        if (data && data.length > 0) {
          busData = busData.concat(data);
          fromBus += 1000;
        } else {
          hasMoreBus = false;
        }
      }

      // Tạo báo cáo Word
      await generateParkingWordReport(allStudents, parkingData, busData);
      alert("Đã xuất báo cáo Word (chuẩn Nghị định 30) thành công!");
    } catch (err) {
      console.error(err);
      alert("Có lỗi khi tạo báo cáo Word: " + err.message);
    }
  };

  const handleExportDistributionWord = async () => {
    const targetList = selectedTicketIds.length > 0
      ? filteredList.filter(i => selectedTicketIds.includes(i.id))
      : filteredList;

    if (targetList.length === 0) {
      alert("Không có dữ liệu phù hợp bộ lọc để xuất danh sách!");
      return;
    }

    try {
      const selectedPkgObj = packages.find(p => (p.package_key || p.id) === selectedPackage);
      await generateParkingDistributionListWord(targetList, {
        classFilter: selectedClassFilter,
        multiClasses: selectedMultiClasses,
        gradeFilter: selectedGrade,
        vehicleFilter: selectedVehicleType,
        statusFilter: selectedStatus,
        packageLabel: selectedPackage === 'ALL' ? 'Tất cả' : (selectedPkgObj?.title || selectedPackage),
        groupByClass: wordGroupByClass
      });
    } catch (err) {
      console.error(err);
      alert("Có lỗi khi xuất danh sách Word: " + err.message);
    }
  };

  const handleDeleteItem = async (item) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa lượt đăng ký xe này?")) return;
    try {
      const dbClient = supabaseAdmin || supabase;
      await dbClient.from('cbq_parking_registrations').delete().eq('id', item.id);
      try {
        DualSupabaseService.delete('cbq_parking_registrations', 'id', item.id).catch(() => {});
      } catch (e) {}
      setParkingList(parkingList.filter(i => i.id !== item.id));
      await logActivity('parking', item.id, item.ticket_code, 'DELETE', 'admin', 'Admin đã xóa vé');
    } catch (err) {
      alert("Lỗi khi xóa: " + err.message);
    }
  };

  const handleOpenEdit = (item) => {
    let ticket = { ...item };
    if (ticket.package_type === 'year') {
      const isLegacyBrokenYear = !ticket.start_date || !ticket.end_date || (ticket.start_date === '2026-08-27' && ticket.end_date === '2026-09-27');
      if (isLegacyBrokenYear) {
        const calc = calculateParkingDates('year', null, packages);
        ticket.start_date = calc.start_date;
        ticket.end_date = calc.end_date;
        if (!ticket.fee_amount || Number(ticket.fee_amount) === 50000 || Number(ticket.fee_amount) === 400000) {
          ticket.fee_amount = calc.fee_amount;
        }
      }
    } else if (!ticket.start_date || !ticket.end_date) {
      const calc = calculateParkingDates(ticket.package_type || 'month', null, packages);
      ticket.start_date = calc.start_date;
      ticket.end_date = calc.end_date;
      ticket.fee_amount = ticket.fee_amount || calc.fee_amount;
    }
    setEditingTicket(ticket);
    setShowEditModal(true);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editingTicket) return;

    const cleanName = String(editingTicket.student_name || '').trim();
    const cleanClass = String(editingTicket.student_class || '').trim().toUpperCase();
    const cleanPlate = String(editingTicket.license_plate || '').trim().toUpperCase();
    const cleanColor = String(editingTicket.vehicle_color || '').trim();
    const startDate = editingTicket.start_date;
    const endDate = editingTicket.end_date;

    if (!cleanName || !cleanClass || !cleanPlate) {
      alert("Vui lòng nhập đầy đủ Họ tên, Lớp và Biển số xe!");
      return;
    }
    if (!startDate || !endDate || endDate < startDate) {
      alert("Ngày kết thúc không hợp lệ (không được nhỏ hơn Ngày bắt đầu)!");
      return;
    }

    try {
      const dbClient = supabaseAdmin || supabase;
      const todayStr = getLocalTodayStr();
      const nextStatus = (editingTicket.status !== 'blocked' && endDate >= todayStr)
        ? 'active'
        : (editingTicket.status || 'active');

      const updatePayload = {
        student_name: cleanName,
        student_class: cleanClass,
        grade_level: inferGradeLevel(cleanClass, editingTicket.grade_level),
        license_plate: cleanPlate,
        vehicle_type: editingTicket.vehicle_type,
        vehicle_color: cleanColor,
        package_type: editingTicket.package_type,
        start_date: startDate,
        end_date: endDate,
        fee_amount: Number(editingTicket.fee_amount) || 0,
        status: nextStatus
      };

      let query = dbClient
        .from('cbq_parking_registrations')
        .update(updatePayload);

      if (editingTicket.id) {
        query = query.eq('id', editingTicket.id);
      } else if (editingTicket.ticket_code) {
        query = query.eq('ticket_code', editingTicket.ticket_code);
      } else {
        alert("Không xác định được mã vé để cập nhật!");
        return;
      }

      const { data, error } = await query.select();

      if (error) throw error;

      if (!data || data.length === 0) {
        alert("Cảnh báo: Không tìm thấy bản ghi hoặc thiếu quyền ghi vào cơ sở dữ liệu (RLS). Thay đổi chưa được lưu trên máy chủ!");
        return;
      }

      const updatedRecord = data[0];

      // Đồng thời cập nhật đồng bộ sang Supabase 1 nếu có cấu hình Dual
      try {
        if (editingTicket.id) {
          DualSupabaseService.update('cbq_parking_registrations', updatePayload, 'id', editingTicket.id).catch(() => {});
        } else if (editingTicket.ticket_code) {
          DualSupabaseService.update('cbq_parking_registrations', updatePayload, 'ticket_code', editingTicket.ticket_code).catch(() => {});
        }
      } catch (e) {}

      setParkingList(prev => prev.map(i => {
        if (editingTicket.id && i.id === editingTicket.id) return { ...i, ...updatedRecord };
        if (editingTicket.ticket_code && i.ticket_code === editingTicket.ticket_code) return { ...i, ...updatedRecord };
        return i;
      }));
      
      const changes = `Admin sửa vé: Tên(${updatedRecord.student_name}), Lớp(${updatedRecord.student_class}), Khối(${updatedRecord.grade_level}), Biển số(${updatedRecord.license_plate}), Màu(${updatedRecord.vehicle_color || '-'}), Loại xe(${updatedRecord.vehicle_type}), Gói(${updatedRecord.package_type}), Thời hạn(${updatedRecord.start_date} đến ${updatedRecord.end_date}), Phí(${updatedRecord.fee_amount})`;
      await logActivity('parking', updatedRecord.id || editingTicket.id, updatedRecord.ticket_code || editingTicket.ticket_code, 'UPDATE', 'admin', changes);

      setShowEditModal(false);
      setEditingTicket(null);
      alert("Đã cập nhật thông tin vé thành công!");
    } catch (err) {
      alert("Lỗi khi cập nhật vé: " + err.message);
    }
  };

  const toggleSelectTicket = (id) => {
    if (!id) return;
    setSelectedTicketIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const filteredSelectableIds = filteredList.map(i => i.id).filter(Boolean);
  const isAllFilteredSelected =
    filteredSelectableIds.length > 0 &&
    filteredSelectableIds.every(id => selectedTicketIds.includes(id));

  const toggleSelectAllFiltered = () => {
    if (isAllFilteredSelected) {
      const filteredSet = new Set(filteredSelectableIds);
      setSelectedTicketIds(prev => prev.filter(id => !filteredSet.has(id)));
    } else {
      setSelectedTicketIds(prev => Array.from(new Set([...prev, ...filteredSelectableIds])));
    }
  };

  const handleOpenBulkUpdate = () => {
    const targetIds = selectedTicketIds.length > 0 ? selectedTicketIds : filteredSelectableIds;
    if (targetIds.length === 0) {
      alert("Vui lòng chọn ít nhất 1 vé (hoặc lọc danh sách có vé) để cập nhật hàng loạt!");
      return;
    }
    if (selectedTicketIds.length === 0) {
      setSelectedTicketIds(targetIds);
    }
    const defaultPkg = packages.find(p => p.package_key === 'year') ? 'year' : (packages[0]?.package_key || 'month');
    const calc = calculateParkingDates(defaultPkg, null, packages);
    setBulkForm({
      package_type: defaultPkg,
      start_date: calc.start_date,
      end_date: calc.end_date,
      fee_amount: calc.fee_amount,
      activateIfValid: true
    });
    setShowBulkUpdateModal(true);
  };

  const handleSaveBulkUpdate = async (e) => {
    e.preventDefault();
    if (selectedTicketIds.length === 0) {
      alert("Chưa có vé nào được chọn!");
      return;
    }
    if (!bulkForm.start_date || !bulkForm.end_date || bulkForm.end_date < bulkForm.start_date) {
      alert("Ngày kết thúc không hợp lệ (không được nhỏ hơn Ngày bắt đầu)!");
      return;
    }
    const pkgLabel = getPackageLabel(bulkForm.package_type, packages);
    if (!window.confirm(`Xác nhận cập nhật hàng loạt ${selectedTicketIds.length} vé sang "${pkgLabel}" (${bulkForm.start_date} → ${bulkForm.end_date}, Phí: ${(Number(bulkForm.fee_amount) || 0).toLocaleString()} VNĐ)?`)) {
      return;
    }

    setBulkUpdateLoading(true);
    try {
      const dbClient = supabaseAdmin || supabase;
      const todayStr = getLocalTodayStr();
      const basePayload = {
        package_type: bulkForm.package_type,
        start_date: bulkForm.start_date,
        end_date: bulkForm.end_date,
        fee_amount: Number(bulkForm.fee_amount) || 0
      };

      const selectedSet = new Set(selectedTicketIds);
      const selectedItems = parkingList.filter(i => selectedSet.has(i.id));
      const nonBlockedIds = selectedItems.filter(i => i.status !== 'blocked').map(i => i.id);
      const blockedIds = selectedItems.filter(i => i.status === 'blocked').map(i => i.id);

      let updatedRows = [];
      if (bulkForm.activateIfValid && bulkForm.end_date >= todayStr) {
        if (nonBlockedIds.length > 0) {
          const rows = await batchUpdateParkingByIds(dbClient, nonBlockedIds, { ...basePayload, status: 'active' });
          updatedRows = updatedRows.concat(rows);
        }
        if (blockedIds.length > 0) {
          const rows = await batchUpdateParkingByIds(dbClient, blockedIds, basePayload);
          updatedRows = updatedRows.concat(rows);
        }
      } else {
        updatedRows = await batchUpdateParkingByIds(dbClient, selectedTicketIds, basePayload);
      }

      if (updatedRows.length === 0) {
        alert("Cảnh báo: Không có vé nào được cập nhật trên máy chủ (kiểm tra quyền RLS).");
        return;
      }

      const updatedMap = new Map(updatedRows.map(r => [r.id, r]));
      setParkingList(prev => prev.map(item => updatedMap.has(item.id) ? { ...item, ...updatedMap.get(item.id) } : item));

      await logActivity(
        'parking',
        selectedTicketIds[0],
        `${updatedRows.length} vé`,
        'BULK_UPDATE',
        'admin',
        `Admin cập nhật hàng loạt ${updatedRows.length} vé: Gói(${pkgLabel}), Thời hạn(${bulkForm.start_date} → ${bulkForm.end_date}), Phí(${basePayload.fee_amount})`
      );

      setShowBulkUpdateModal(false);
      setSelectedTicketIds([]);
      alert(`Đã cập nhật thành công ${updatedRows.length} vé!`);
    } catch (err) {
      alert("Lỗi khi cập nhật hàng loạt: " + err.message);
    } finally {
      setBulkUpdateLoading(false);
    }
  };

  const handleViewHistory = async (item) => {
    setShowHistoryModal(true);
    setLoadingHistory(true);
    setTicketHistory([]);
    try {
      const { data, error } = await supabase
        .from('cbq_audit_logs')
        .select('*')
        .eq('entity_id', item.id)
        .order('created_at', { ascending: false });
      
      if (!error && data) {
        setTicketHistory(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handlePrintCard = (item, mode = 'card') => {
    setPrintMode(mode);
    setSelectedTicketsToPrint([item]);
    setTimeout(() => {
      window.print();
    }, 300);
  };

  const handlePrintBulk = (mode = 'card') => {
    const targetList = selectedTicketIds.length > 0
      ? filteredList.filter(i => selectedTicketIds.includes(i.id))
      : filteredList;
    if (targetList.length === 0) {
      alert("Không có vé nào trong danh sách hiện tại để in.");
      return;
    }
    setPrintMode(mode);
    setSelectedTicketsToPrint(targetList);
    setTimeout(() => {
      window.print();
    }, 300);
  };

  return (
    <Layout title="Quản lý Xe máy Học sinh">
      <style>{`
        @media print {
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          @page { size: A4 portrait; margin: 6mm; }
          html, body, #root, div, main, section {
            overflow: visible !important;
            height: auto !important;
            max-height: none !important;
          }
          header, nav, aside, sidebar, footer, .no-print, .glass, .layout-sidebar, .hamburger-btn, .cbq-mobile-bottom-nav {
            display: none !important;
          }
          body {
            background: white !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          .printable-card {
            display: block !important;
            position: absolute !important;
            top: 0 !important;
            left: 0 !important;
            width: 100% !important;
            overflow: visible !important;
            margin: 0 !important;
            background: white !important;
            z-index: 999999 !important;
          }
          .print-ticket-grid {
            display: grid !important;
            grid-template-columns: repeat(4, minmax(0, 1fr)) !important;
            gap: 6px !important;
          }
          .print-sticker-grid {
            display: grid !important;
            grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
            gap: 6px !important;
          }
          .print-ticket-card-item {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            margin-bottom: 0 !important;
            box-sizing: border-box !important;
          }
        }
      `}</style>

      {/* PRINT MODAL CARD / STICKER (Hidden during regular display, visible on print) */}
      {selectedTicketsToPrint && selectedTicketsToPrint.length > 0 && (
        <div style={{ display: 'none' }} className="printable-card">
          {printMode === 'sticker' ? (
            <div className="print-sticker-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '6px', padding: '2px' }}>
              {selectedTicketsToPrint.map((ticket, idx) => {
                const cleanColor = (ticket.vehicle_color || '').replace(/^màu\s+/i, '').trim();
                const isTempCode = String(ticket.license_plate || '').toUpperCase().startsWith('TEM-');
                return (
                <div key={idx} className="print-ticket-card-item" style={{
                  width: '100%',
                  minWidth: 0,
                  border: '2.5px solid #000000',
                  borderRadius: '7px',
                  backgroundColor: '#ffffff',
                  boxSizing: 'border-box',
                  overflow: 'hidden',
                  breakInside: 'avoid'
                }}>
                  {/* COMPACT STICKER HEADER (NỀN TRẮNG CHỮ ĐỎ ĐẬM SẮC NÉT) */}
                  <div style={{
                    backgroundColor: '#ffffff',
                    color: '#991b1b',
                    padding: '4px 7px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderBottom: '2px solid #991b1b',
                    WebkitPrintColorAdjust: 'exact',
                    printColorAdjust: 'exact'
                  }}>
                    <div style={{ fontSize: '9.5px', fontWeight: '900', letterSpacing: '0.3px', color: '#991b1b', whiteSpace: 'nowrap' }}>
                      THPT CAO BÁ QUÁT
                    </div>
                    <div style={{
                      backgroundColor: '#ffffff',
                      color: '#991b1b',
                      fontSize: '10px',
                      fontWeight: '900',
                      padding: '0 6px',
                      borderRadius: '3px',
                      border: '1.5px solid #991b1b',
                      lineHeight: '1.35'
                    }}>
                      {ticket.student_class}
                    </div>
                  </div>

                  {/* COMPACT STICKER BODY */}
                  <div style={{ padding: '6px 7px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '6px', minWidth: 0 }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{
                        display: 'inline-block',
                        maxWidth: '100%',
                        padding: '1px 6px',
                        border: '1.5px solid #000000',
                        borderRadius: '4px',
                        backgroundColor: '#ffffff',
                        color: isTempCode ? '#0f172a' : '#991b1b',
                        fontWeight: '900',
                        fontSize: isTempCode ? '10px' : '11.5px',
                        letterSpacing: '0.3px',
                        lineHeight: '1.25',
                        marginBottom: '3px',
                        wordBreak: 'break-word'
                      }}>
                        {ticket.license_plate}
                      </div>
                      <div style={{ fontSize: '10.5px', fontWeight: '900', color: '#000000', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {ticket.student_name}
                      </div>
                      <div style={{ fontSize: '9px', fontWeight: '700', color: '#0f172a', marginTop: '1px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {ticket.vehicle_type}{cleanColor ? ` • ${cleanColor}` : ''}
                      </div>
                      <div style={{ fontSize: '8.5px', color: '#000000', fontWeight: '800', marginTop: '2px' }}>
                        HSD: {ticket.end_date} ({ticket.package_type === 'year' ? 'Năm' : ticket.package_type === 'term' ? 'HK' : ticket.package_type === 'quarter' ? 'Quý' : 'Tháng'})
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0, width: '58px' }}>
                      <QRCodeSVG value={ticket.ticket_code || ticket.license_plate || 'CBQ'} size={42} level="M" fgColor="#000000" bgColor="#ffffff" />
                      <div style={{
                        fontSize: '6px',
                        fontWeight: '800',
                        color: '#000000',
                        marginTop: '2px',
                        width: '100%',
                        textAlign: 'center',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {ticket.ticket_code}
                      </div>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>
          ) : (
            <div className="print-ticket-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '6px', padding: '2px' }}>
            {selectedTicketsToPrint.map((ticket, idx) => {
              const rawPlate = String(ticket.license_plate || '').trim();
              const normalizedPlate = rawPlate.toUpperCase();
              const hasRealPlate = Boolean(
                rawPlate &&
                !normalizedPlate.startsWith('TEM-') &&
                !(ticket.ticket_code && normalizedPlate.includes(String(ticket.ticket_code).toUpperCase())) &&
                !['KHÔNG CÓ', 'KHONG CO', 'CHƯA CÓ', 'CHUA CO', 'NONE', 'N/A', '-'].includes(normalizedPlate)
              );
              const cleanColor = (ticket.vehicle_color || '').replace(/^màu\s+/i, '').trim();
              const fmtShort = (d) => {
                if (!d) return '';
                const parts = String(d).split('-');
                return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0].slice(-2)}` : d;
              };
              return (
              <div key={idx} className="print-ticket-card-item" style={{
                width: '100%',
                minWidth: 0,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                border: '1.5px solid #be123c',
                borderRadius: '6px',
                backgroundColor: '#ffffff',
                boxSizing: 'border-box',
                overflow: 'hidden',
                breakInside: 'avoid'
              }}>
                {/* HEADER MÀU ĐỎ THẪM CBQ NỔI BẬT TRÊN MỌI LOẠI GIẤY */}
                <div style={{
                  backgroundColor: '#be123c',
                  color: '#ffffff',
                  padding: '4px 6px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderBottom: '2px solid #f59e0b',
                  WebkitPrintColorAdjust: 'exact',
                  printColorAdjust: 'exact'
                }}>
                  <div style={{ fontSize: '7.5px', fontWeight: '900', letterSpacing: '0.2px', color: '#ffffff', whiteSpace: 'nowrap' }}>
                    THẺ XE • THPT CBQ
                  </div>
                  <div style={{
                    backgroundColor: '#ffffff',
                    color: '#be123c',
                    fontSize: '9px',
                    fontWeight: '900',
                    padding: '0 5px',
                    borderRadius: '3px',
                    lineHeight: '1.35'
                  }}>
                    {ticket.student_class}
                  </div>
                </div>

                {/* BODY TOP: GỌN GÀNG SÁT LÊN TRÊN */}
                <div style={{
                  padding: '4px 6px 3px 7px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '5px',
                  minWidth: 0
                }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontSize: '9.5px',
                      fontWeight: '900',
                      color: '#0f172a',
                      lineHeight: '1.15',
                      wordBreak: 'break-word'
                    }}>
                      {ticket.student_name}
                    </div>

                    <div style={{ marginTop: '2px' }}>
                      {hasRealPlate ? (
                        <div style={{
                          display: 'inline-block',
                          padding: '0 4px',
                          border: '1.5px solid #0f172a',
                          borderRadius: '3px',
                          backgroundColor: '#ffffff',
                          color: '#be123c',
                          fontWeight: '900',
                          fontSize: '9px',
                          letterSpacing: '0.2px',
                          lineHeight: '1.25'
                        }}>
                          {ticket.license_plate}
                        </div>
                      ) : (
                        <div style={{
                          display: 'inline-block',
                          maxWidth: '100%',
                          padding: '0 4px',
                          border: '1px dashed #0284c7',
                          borderRadius: '3px',
                          backgroundColor: '#f0f9ff',
                          color: '#0369a1',
                          fontWeight: '800',
                          fontSize: '7.5px',
                          lineHeight: '1.25',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}>
                          {ticket.license_plate || ticket.ticket_code}
                        </div>
                      )}
                    </div>

                    <div style={{
                      fontSize: '7.5px',
                      fontWeight: '600',
                      color: '#1e293b',
                      marginTop: '2px',
                      lineHeight: '1.15',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}>
                      {ticket.vehicle_type}{cleanColor ? ` • ${cleanColor}` : ''}
                    </div>
                  </div>

                  {/* QR + MÃ VÉ ĐẶT GÓC PHẢI TRÊN */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0, width: '44px' }}>
                    <QRCodeSVG value={ticket.ticket_code || ticket.license_plate || 'CBQ'} size={36} level="M" fgColor="#0f172a" bgColor="#ffffff" />
                    <div style={{
                      fontSize: '5.5px',
                      fontWeight: '800',
                      color: '#0284c7',
                      marginTop: '1px',
                      width: '100%',
                      textAlign: 'center',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}>
                      {ticket.ticket_code}
                    </div>
                  </div>
                </div>

                {/* BODY BOTTOM: HSD (TRÁI) | XÁC NHẬN LÃNH ĐẠO (PHẢI - TRỐNG ĐỂ KÝ & ĐÓNG DẤU) */}
                <div style={{
                  padding: '3px 7px 4px 7px',
                  borderTop: '1px dashed #cbd5e1',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '6px',
                  minWidth: 0
                }}>
                  <div style={{ flexShrink: 0 }}>
                    <div style={{ fontSize: '6.5px', color: '#0f766e', fontWeight: '800', lineHeight: '1.15' }}>
                      HSD:
                    </div>
                    <div style={{ fontSize: '7px', color: '#0f172a', fontWeight: '800', lineHeight: '1.2' }}>
                      {fmtShort(ticket.start_date)}–{fmtShort(ticket.end_date)}
                    </div>
                  </div>

                  <div style={{
                    flex: 1,
                    minWidth: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center',
                    minHeight: '46px'
                  }}>
                    <div style={{ fontSize: '6.5px', fontWeight: '900', color: '#be123c', lineHeight: '1.15', textTransform: 'uppercase' }}>
                      XÁC NHẬN LÃNH ĐẠO
                    </div>
                  </div>
                </div>
              </div>
              );
            })}
            </div>
          )}
        </div>
      )}

      {/* HEADER & TOP ACTIONS */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }} className="no-print">
        <div>
          <h2 style={{ margin: 0, color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Bike size={26} color="#be123c" /> Quản Lý Phương Tiện Xe Máy Học Sinh
          </h2>
          <p style={{ margin: '4px 0 0 0', color: '#64748b', fontSize: '14px' }}>
            Thống kê số lượng, cấu hình mức phí, kiểm soát an ninh cổng xe và in thẻ gửi xe
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <a 
            href="/dang-ky-xe-may" 
            target="_blank" 
            rel="noreferrer" 
            className="btn-primary" 
            style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: '#0284c7', textDecoration: 'none', padding: '10px 16px' }}
          >
            <Eye size={18} /> Cổng Đăng Ký Học Sinh
          </a>
          <button 
            onClick={handleExportWord}
            className="btn-primary" 
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 18px', backgroundColor: '#2563eb' }}
          >
            <Download size={18} /> Xuất Báo cáo Word
          </button>
          <button 
            onClick={handleExportExcel}
            className="btn-primary" 
            style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '10px 18px', backgroundColor: '#166534' }}
          >
            <Download size={18} /> Xuất File Excel
          </button>
        </div>
      </div>

      {/* 4 FEATURE NAVIGATION TABS */}
      <div style={styles.tabContainer} className="no-print">
        <button 
          onClick={() => setActiveTab('list')} 
          style={{ ...styles.tabBtn, backgroundColor: activeTab === 'list' ? '#be123c' : '#ffffff', color: activeTab === 'list' ? '#ffffff' : '#334155' }}
        >
          <Bike size={16} /> 🛵 Danh Sách & In Vé Xe ({parkingList.length})
        </button>
        <button 
          onClick={() => setActiveTab('config')} 
          style={{ ...styles.tabBtn, backgroundColor: activeTab === 'config' ? '#be123c' : '#ffffff', color: activeTab === 'config' ? '#ffffff' : '#334155' }}
        >
          <Settings size={16} /> ⚙️ Cấu Hình Gói Vé & Mức Phí ({packages.length})
        </button>
        <button 
          onClick={() => setActiveTab('stats')} 
          style={{ ...styles.tabBtn, backgroundColor: activeTab === 'stats' ? '#be123c' : '#ffffff', color: activeTab === 'stats' ? '#ffffff' : '#334155' }}
        >
          <BarChart size={16} /> 📊 Báo Cáo Thống Kê
        </button>
        <button 
          onClick={() => setActiveTab('checkin')} 
          style={{ ...styles.tabBtn, backgroundColor: activeTab === 'checkin' ? '#be123c' : '#ffffff', color: activeTab === 'checkin' ? '#ffffff' : '#334155' }}
        >
          <ShieldCheck size={16} /> 🔍 Trạm Kiểm Soát Check-in Cổng Xe
        </button>
        <button 
          onClick={() => setActiveTab('duplicates')} 
          style={{
            ...styles.tabBtn,
            backgroundColor: activeTab === 'duplicates' ? '#b91c1c' : (duplicateAnalysis.studentDuplicates.length > 0 ? '#fef2f2' : '#ffffff'),
            color: activeTab === 'duplicates' ? '#ffffff' : (duplicateAnalysis.studentDuplicates.length > 0 ? '#b91c1c' : '#334155'),
            border: duplicateAnalysis.studentDuplicates.length > 0 && activeTab !== 'duplicates' ? '1.5px solid #fca5a5' : 'none'
          }}
        >
          <AlertTriangle size={16} /> ⚠️ Kiểm Tra Trùng Lặp ({duplicateAnalysis.studentDuplicates.length})
        </button>
      </div>

      {/* ==================== TAB 1: LIST & PRINT ==================== */}
      {activeTab === 'list' && (
        <>
          {duplicateAnalysis.studentDuplicates.length > 0 && (
            <div className="no-print" style={{
              marginBottom: '1rem',
              padding: '12px 16px',
              borderRadius: '12px',
              backgroundColor: '#fef2f2',
              border: '1px solid #fecaca',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '10px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#991b1b', fontSize: '13.5px' }}>
                <AlertTriangle size={20} color="#dc2626" />
                <span>
                  Phát hiện <strong>{duplicateAnalysis.studentDuplicates.length} học sinh</strong> đăng ký nhiều lần (dư <strong>{duplicateAnalysis.totalExtraTickets}</strong> vé) và <strong>{duplicateAnalysis.plateDuplicates.length}</strong> biển số trùng lặp.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('duplicates')}
                style={{
                  padding: '7px 14px',
                  borderRadius: '8px',
                  border: 'none',
                  backgroundColor: '#dc2626',
                  color: '#ffffff',
                  fontWeight: 'bold',
                  fontSize: '12.5px',
                  cursor: 'pointer'
                }}
              >
                Kiểm Tra &amp; Xử Lý Ngay ➔
              </button>
            </div>
          )}
          {/* STATISTICS CARDS PANEL */}
          <div style={styles.statsGrid} className="no-print">
            <div style={styles.statCard}>
              <div style={styles.statLabel}>TỔNG SỐ XE ĐĂNG KÝ</div>
              <div style={styles.statNumber}>{stats.total} <span style={{ fontSize: '14px', color: '#64748b', fontWeight: 'normal' }}>xe</span></div>
              <div style={styles.statSub}>Tất cả khối lớp</div>
            </div>

            <div style={styles.statCard}>
              <div style={styles.statLabel}>THỐNG KÊ THEO KHỐI LỚP</div>
              <div style={{ fontSize: '13.5px', marginTop: '6px', lineHeight: '1.6' }}>
                <div>Khối 10: <strong>{stats.grade10}</strong> xe</div>
                <div>Khối 11: <strong>{stats.grade11}</strong> xe</div>
                <div>Khối 12: <strong>{stats.grade12}</strong> xe</div>
              </div>
            </div>

            <div style={styles.statCard}>
              <div style={styles.statLabel}>THỐNG KÊ GÓI ĐĂNG KÝ</div>
              <div style={{ fontSize: '13.5px', marginTop: '6px', lineHeight: '1.6' }}>
                <div>Theo Học Kỳ: <strong>{stats.pkgTerm}</strong> xe</div>
                <div>Theo Tháng: <strong>{stats.pkgMonth}</strong> xe</div>
                <div>Cả Năm Học: <strong>{stats.pkgYear}</strong> xe</div>
              </div>
            </div>

            <div style={{ ...styles.statCard, borderLeft: '4px solid #be123c' }}>
              <div style={styles.statLabel}>TỔNG LỆ PHÍ THU GIỮ XE</div>
              <div style={{ fontSize: '20px', fontWeight: '900', color: '#be123c', marginTop: '4px' }}>
                {stats.totalFees.toLocaleString()} <span style={{ fontSize: '13px' }}>VNĐ</span>
              </div>
              <div style={styles.statSub}>Bảo vệ quản lý trực tiếp</div>
            </div>
          </div>

          {/* SEARCH & FILTERS BAR */}
          <div className="glass no-print" style={{ padding: '1.2rem', borderRadius: '1rem', backgroundColor: 'white', marginBottom: '1.5rem', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '8px 12px', flex: 1, minWidth: '240px' }}>
              <Search size={18} color="#64748b" />
              <input 
                type="text" 
                placeholder="Tìm theo Biển số xe (29B1-...), Họ tên học sinh..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                style={{ border: 'none', outline: 'none', background: 'transparent', width: '100%', fontSize: '13.5px' }}
              />
            </div>

            <select value={selectedClassFilter} onChange={e => { setSelectedClassFilter(e.target.value); setSelectedMultiClasses([]); }} style={styles.filterSelect}>
              <option value="ALL">Tất cả Lớp</option>
              {uniqueClasses.map(c => (
                <option key={c} value={c}>Lớp {c}</option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setShowMultiClassPicker(prev => !prev)}
              style={{
                padding: '8px 12px',
                borderRadius: '8px',
                border: selectedMultiClasses.length > 0 ? '1.5px solid #1d4ed8' : '1px solid #cbd5e1',
                backgroundColor: selectedMultiClasses.length > 0 ? '#eff6ff' : '#ffffff',
                color: selectedMultiClasses.length > 0 ? '#1d4ed8' : '#334155',
                fontWeight: 'bold',
                fontSize: '13px',
                cursor: 'pointer'
              }}
            >
              {selectedMultiClasses.length > 0 ? `Đã chọn ${selectedMultiClasses.length} lớp ▾` : 'Gộp nhiều lớp ▾'}
            </button>

            <select value={selectedGrade} onChange={e => setSelectedGrade(e.target.value)} style={styles.filterSelect}>
              <option value="ALL">Tất cả Khối lớp</option>
              <option value="Khối 10">Khối 10</option>
              <option value="Khối 11">Khối 11</option>
              <option value="Khối 12">Khối 12</option>
            </select>

            <select value={selectedVehicleType} onChange={e => setSelectedVehicleType(e.target.value)} style={styles.filterSelect}>
              <option value="ALL">Tất cả Loại Xe</option>
              {uniqueVehicleTypes.map(v => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>

            <select value={selectedStatus} onChange={e => setSelectedStatus(e.target.value)} style={styles.filterSelect}>
              <option value="ALL">Tất cả Trạng thái</option>
              <option value="active">Đang hoạt động</option>
              <option value="expired">Đã hết hạn</option>
              <option value="blocked">Đã khóa</option>
              <option value="archived">Đã lưu trữ (Ẩn)</option>
            </select>

            <select value={selectedPackage} onChange={e => setSelectedPackage(e.target.value)} style={styles.filterSelect}>
              <option value="ALL">Tất cả Gói thời hạn</option>
              {packages.map(p => (
                <option key={p.package_key || p.id} value={p.package_key}>{p.title}</option>
              ))}
            </select>

            <select
              value={selectedPrintFilter}
              onChange={e => setSelectedPrintFilter(e.target.value)}
              style={{
                ...styles.filterSelect,
                borderColor: selectedPrintFilter === 'unprinted' ? '#ea580c' : '#cbd5e1',
                backgroundColor: selectedPrintFilter === 'unprinted' ? '#fff7ed' : '#ffffff',
                color: selectedPrintFilter === 'unprinted' ? '#c2410c' : '#1e293b',
                fontWeight: 'bold'
              }}
            >
              <option value="ALL">Tất cả Trạng thái In</option>
              <option value="unprinted">🆕 Chưa in / Bổ sung ({activeList.filter(i => !isTicketPrinted(i)).length})</option>
              <option value="printed">✅ Đã in vé/tem ({activeList.filter(i => isTicketPrinted(i)).length})</option>
            </select>

            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '4px 8px' }} title="Lọc học sinh đăng ký bổ sung từ ngày">
              <span style={{ fontSize: '12px', color: '#475569', fontWeight: 'bold', whiteSpace: 'nowrap' }}>ĐK từ:</span>
              <input
                type="date"
                value={registeredFromDate}
                onChange={e => setRegisteredFromDate(e.target.value)}
                style={{ border: 'none', outline: 'none', fontSize: '12.5px', color: '#0f172a', background: 'transparent' }}
              />
              {registeredFromDate && (
                <button type="button" onClick={() => setRegisteredFromDate('')} style={{ border: 'none', background: 'transparent', color: '#ef4444', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px', padding: '0 2px' }} title="Xóa lọc ngày">✕</button>
              )}
            </div>

            <button type="button" onClick={handleOpenBulkUpdate} style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: '#7c3aed', color: 'white', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <RefreshCw size={16} /> Cập Nhật Hàng Loạt ({selectedTicketIds.length > 0 ? selectedTicketIds.length : filteredList.length})
            </button>
            <button type="button" onClick={() => handlePrintBulk('card')} style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: '#0284c7', color: 'white', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Printer size={16} /> In {selectedTicketIds.length > 0 ? selectedTicketIds.length : filteredList.length} Vé
            </button>
            <button type="button" onClick={() => handlePrintBulk('sticker')} style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: '#0f766e', color: 'white', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Tag size={16} /> In Nhãn Dán Xe ({selectedTicketIds.length > 0 ? selectedTicketIds.length : filteredList.length})
            </button>
            <select
              value={wordGroupByClass ? 'by_class' : 'single'}
              onChange={e => setWordGroupByClass(e.target.value === 'by_class')}
              style={styles.filterSelect}
              title="Kiểu xuất danh sách Word"
            >
              <option value="by_class">DS Word: Tách từng Lớp + TK loại xe</option>
              <option value="single">DS Word: Gộp chung 1 bảng</option>
            </select>
            <button type="button" onClick={handleExportDistributionWord} style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', backgroundColor: '#1d4ed8', color: 'white', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Download size={16} /> In DS Phát Vé/Tem (Word) ({selectedTicketIds.length > 0 ? selectedTicketIds.length : filteredList.length})
            </button>
            <button type="button" onClick={handleMarkFilteredAsPrinted} style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #16a34a', backgroundColor: '#dcfce7', color: '#15803d', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }} title="Đánh dấu các vé đang lọc/chọn là Đã in để tách riêng đợt bổ sung sau này">
              <CheckCircle2 size={16} /> Chốt Đã In ({selectedTicketIds.length > 0 ? selectedTicketIds.length : filteredList.length})
            </button>
            <button onClick={handleArchiveExpired} style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #eab308', backgroundColor: '#fef08a', color: '#854d0e', fontWeight: 'bold', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Archive size={16} /> Chốt sổ (Lưu trữ vé cũ)
            </button>
          </div>

          {showMultiClassPicker && (
            <div className="no-print" style={{
              marginBottom: '1rem',
              padding: '12px 16px',
              borderRadius: '10px',
              backgroundColor: '#f8fafc',
              border: '1.5px solid #bfdbfe'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
                <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#1e3a8a' }}>
                  Chọn các lớp muốn gộp chung vào 1 danh sách (để trống = dùng bộ lọc Lớp ở trên):
                </span>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setSelectedMultiClasses([...uniqueClasses])}
                    style={{ padding: '4px 10px', borderRadius: '6px', border: '1px solid #93c5fd', backgroundColor: '#eff6ff', color: '#1d4ed8', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                  >
                    Chọn tất cả
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedMultiClasses([])}
                    style={{ padding: '4px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', color: '#475569', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                  >
                    Xóa chọn
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowMultiClassPicker(false)}
                    style={{ padding: '4px 10px', borderRadius: '6px', border: 'none', backgroundColor: '#1d4ed8', color: '#ffffff', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}
                  >
                    Xong
                  </button>
                </div>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {uniqueClasses.map(c => {
                  const checked = selectedMultiClasses.includes(c);
                  return (
                    <label
                      key={c}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '5px',
                        padding: '4px 10px',
                        borderRadius: '6px',
                        border: checked ? '1.5px solid #1d4ed8' : '1px solid #cbd5e1',
                        backgroundColor: checked ? '#dbeafe' : '#ffffff',
                        color: checked ? '#1e3a8a' : '#334155',
                        fontSize: '12.5px',
                        fontWeight: 'bold',
                        cursor: 'pointer'
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          setSelectedClassFilter('ALL');
                          setSelectedMultiClasses(prev =>
                            prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c]
                          );
                        }}
                      />
                      {c}
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {selectedTicketIds.length > 0 && (
            <div className="no-print" style={{
              marginBottom: '1rem',
              padding: '10px 16px',
              borderRadius: '10px',
              backgroundColor: '#f5f3ff',
              border: '1.5px solid #c4b5fd',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '10px'
            }}>
              <div style={{ fontSize: '13.5px', color: '#5b21b6', fontWeight: 'bold' }}>
                ✅ Đã chọn <strong>{selectedTicketIds.length}</strong> vé để thao tác hàng loạt
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={handleOpenBulkUpdate}
                  style={{ padding: '7px 14px', borderRadius: '8px', border: 'none', backgroundColor: '#7c3aed', color: '#ffffff', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}
                >
                  <RefreshCw size={14} /> Đổi Gói / Giá Trị Hàng Loạt
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedTicketIds([])}
                  style={{ padding: '7px 12px', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', color: '#475569', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer' }}
                >
                  Bỏ chọn
                </button>
              </div>
            </div>
          )}

          {/* DATA TABLE */}
          <div className="glass no-print" style={{ padding: '1.5rem', borderRadius: '1rem', backgroundColor: 'white' }}>
            <h3 style={{ marginTop: 0, color: '#be123c', borderBottom: '2px solid #f1f5f9', paddingBottom: '10px' }}>
              🛵 Danh sách Học sinh Đăng ký Xe máy ({filteredList.length} xe)
            </h3>

            {loading ? <p>Đang nạp dữ liệu xe máy...</p> : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13.5px' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid #e2e8f0', textAlign: 'left', background: '#f8fafc' }}>
                      <th style={{ padding: '10px', width: '36px', textAlign: 'center' }}>
                        <input
                          type="checkbox"
                          checked={isAllFilteredSelected}
                          onChange={toggleSelectAllFiltered}
                          title="Chọn / Bỏ chọn tất cả vé đang hiển thị"
                          style={{ cursor: 'pointer', width: '15px', height: '15px' }}
                        />
                      </th>
                      <th style={{ padding: '10px' }}>Mã Thẻ</th>
                      <th style={{ padding: '10px' }}>Họ tên học sinh</th>
                      <th style={{ padding: '10px' }}>Lớp</th>
                      <th style={{ padding: '10px' }}>Biển Số Xe</th>
                      <th style={{ padding: '10px' }}>Loại xe</th>
                      <th style={{ padding: '10px' }}>Gói thời hạn</th>
                      <th style={{ padding: '10px' }}>Thời hạn áp dụng</th>
                      <th style={{ padding: '10px' }}>Lệ phí</th>
                      <th style={{ padding: '10px', textAlign: 'right' }}>Thao tác</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredList.map((item, idx) => (
                      <tr key={item.id || idx} style={{ borderBottom: '1px solid #f1f5f9', backgroundColor: selectedTicketIds.includes(item.id) ? '#faf5ff' : 'transparent' }}>
                        <td style={{ padding: '10px', textAlign: 'center' }}>
                          <input
                            type="checkbox"
                            checked={selectedTicketIds.includes(item.id)}
                            onChange={() => toggleSelectTicket(item.id)}
                            style={{ cursor: 'pointer', width: '15px', height: '15px' }}
                          />
                        </td>
                        <td style={{ padding: '10px' }}>
                          <div style={{ fontWeight: 'bold', color: '#0284c7' }}>{item.ticket_code}</div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '3px', flexWrap: 'wrap' }}>
                            <button
                              type="button"
                              onClick={() => handleToggleSinglePrinted(item)}
                              title="Bấm để chuyển đổi trạng thái Đã in / Chưa in (Bổ sung)"
                              style={{
                                border: isTicketPrinted(item) ? '1px solid #86efac' : '1px solid #fdba74',
                                backgroundColor: isTicketPrinted(item) ? '#dcfce7' : '#ffedd5',
                                color: isTicketPrinted(item) ? '#15803d' : '#c2410c',
                                borderRadius: '4px',
                                padding: '1px 5px',
                                fontSize: '10.5px',
                                fontWeight: 'bold',
                                cursor: 'pointer'
                              }}
                            >
                              {isTicketPrinted(item) ? '✅ Đã in' : '🆕 Bổ sung'}
                            </button>
                            {item.created_at && (
                              <span style={{ fontSize: '10.5px', color: '#64748b' }}>
                                {new Date(item.created_at).toLocaleDateString('vi-VN')}
                              </span>
                            )}
                          </div>
                        </td>
                        <td style={{ padding: '10px', fontWeight: 'bold', color: '#1e293b' }}>{item.student_name}</td>
                        <td style={{ padding: '10px', fontWeight: 'bold', color: '#be123c' }}>{item.student_class}</td>
                        <td style={{ padding: '10px' }}>
                          <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#166534', backgroundColor: '#f0fdf4', padding: '3px 8px', borderRadius: '4px', border: '1px solid #bbf7d0' }}>
                            {item.license_plate}
                          </span>
                        </td>
                        <td style={{ padding: '10px', color: '#475569' }}>
                          <div>{item.vehicle_type}</div>
                          {item.vehicle_color && (
                            <div style={{ fontSize: '11.5px', color: '#64748b' }}>Màu: {item.vehicle_color}</div>
                          )}
                        </td>
                        <td style={{ padding: '10px', fontWeight: 'bold', color: '#b45309' }}>
                          {getPackageLabel(item.package_type, packages)}
                        </td>
                        <td style={{ padding: '10px', fontSize: '12.5px', color: '#64748b' }}>
                          Từ {item.start_date} <br />Đến {item.end_date}
                        </td>
                        <td style={{ padding: '10px', fontWeight: 'bold', color: '#be123c' }}>
                          {(Number(item.fee_amount) || 0).toLocaleString()} VNĐ
                        </td>
                        <td style={{ padding: '10px', textAlign: 'right' }}>
                          <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                            <button type="button" onClick={() => handlePrintCard(item, 'card')} title="In Thẻ Gửi Xe" style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#ffffff', color: '#1e293b', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 'bold' }}>
                              <Printer size={14} color="#be123c" /> Vé
                            </button>
                            <button type="button" onClick={() => handlePrintCard(item, 'sticker')} title="In Nhãn Tem Dán Lên Xe" style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #0f766e', background: '#f0fdfa', color: '#0f766e', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 'bold' }}>
                              <Tag size={13} /> Tem
                            </button>
                            <button type="button" onClick={() => handleOpenEdit(item)} title="Sửa thông tin" style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #0284c7', background: '#e0f2fe', color: '#0284c7', cursor: 'pointer' }}>
                              <Edit3 size={14} />
                            </button>
                            <button type="button" onClick={() => handleViewHistory(item)} title="Lịch sử chỉnh sửa" style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #eab308', background: '#fef9c3', color: '#ca8a04', cursor: 'pointer' }}>
                              <Clock size={14} />
                            </button>
                            <button type="button" onClick={() => handleToggleBlock(item)} title={item.status === 'blocked' ? 'Mở khóa' : 'Khóa thẻ xe'} style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #cbd5e1', background: item.status === 'blocked' ? '#fef2f2' : '#ffffff', color: item.status === 'blocked' ? '#ef4444' : '#64748b', cursor: 'pointer' }}>
                              {item.status === 'blocked' ? <Lock size={14} /> : <Unlock size={14} />}
                            </button>
                            <button type="button" onClick={() => handleDeleteItem(item)} style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #fca5a5', background: '#fef2f2', color: '#ef4444', cursor: 'pointer' }}>
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* ==================== TAB: STATISTICS ==================== */}
      {activeTab === 'stats' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '20px' }}>
          <div className="glass no-print" style={{ padding: '1.5rem', borderRadius: '1rem', backgroundColor: 'white' }}>
            <h3 style={{ marginTop: 0, color: '#be123c', borderBottom: '2px solid #f1f5f9', paddingBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              🏫 Thống Kê Số Lượng Xe Theo Lớp
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '12px', marginTop: '16px' }}>
              {classStats.map(c => (
                <div key={c.name} style={{ padding: '12px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 'bold', color: '#334155', fontSize: '14px' }}>Lớp {c.name}</span>
                  <span style={{ backgroundColor: '#be123c', color: 'white', padding: '2px 8px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold' }}>{c.count} xe</span>
                </div>
              ))}
              {classStats.length === 0 && <p style={{ color: '#64748b', fontSize: '13.5px' }}>Chưa có dữ liệu</p>}
            </div>
          </div>

          <div className="glass no-print" style={{ padding: '1.5rem', borderRadius: '1rem', backgroundColor: 'white' }}>
            <h3 style={{ marginTop: 0, color: '#be123c', borderBottom: '2px solid #f1f5f9', paddingBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              🛵 Thống Kê Theo Loại Xe
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '16px' }}>
              {vehicleStats.map(v => (
                <div key={v.name} style={{ padding: '12px 16px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 'bold', color: '#334155', fontSize: '14px' }}>{v.name}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '120px', height: '8px', backgroundColor: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ width: `${stats.total > 0 ? (v.count / stats.total) * 100 : 0}%`, height: '100%', backgroundColor: '#0284c7' }}></div>
                    </div>
                    <span style={{ fontWeight: 'bold', color: '#0284c7', fontSize: '14px', width: '45px', textAlign: 'right' }}>{v.count} xe</span>
                  </div>
                </div>
              ))}
              {vehicleStats.length === 0 && <p style={{ color: '#64748b', fontSize: '13.5px' }}>Chưa có dữ liệu</p>}
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: FEE & PACKAGE CONFIGURATION ==================== */}
      {activeTab === 'config' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* REGISTRATION TIME CONFIGURATION */}
          <div className="glass" style={{ padding: '2rem', borderRadius: '1rem', backgroundColor: 'white' }}>
            <h3 style={{ margin: 0, color: '#be123c', borderBottom: '2px solid #f1f5f9', paddingBottom: '12px', marginBottom: '20px' }}>
              ⏱️ Cấu Hình Thời Gian Đăng Ký
            </h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '15px' }}>
              <div>
                <label style={styles.label}>Trạng thái Mở/Đóng Cổng Đăng Ký (*)</label>
                <div style={{ display: 'flex', gap: '10px', marginTop: '5px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer', padding: '8px 12px', borderRadius: '6px', border: regConfig.isOpen ? '1px solid #16a34a' : '1px solid #cbd5e1', backgroundColor: regConfig.isOpen ? '#f0fdf4' : '#f8fafc', color: regConfig.isOpen ? '#16a34a' : '#64748b', fontWeight: 'bold' }}>
                    <input type="radio" name="isOpen" checked={regConfig.isOpen === true} onChange={() => setRegConfig({ ...regConfig, isOpen: true })} /> 🟢 Đang Mở Cửa
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer', padding: '8px 12px', borderRadius: '6px', border: !regConfig.isOpen ? '1px solid #dc2626' : '1px solid #cbd5e1', backgroundColor: !regConfig.isOpen ? '#fef2f2' : '#f8fafc', color: !regConfig.isOpen ? '#dc2626' : '#64748b', fontWeight: 'bold' }}>
                    <input type="radio" name="isOpen" checked={regConfig.isOpen === false} onChange={() => setRegConfig({ ...regConfig, isOpen: false })} /> 🔴 Đóng Cửa (Bảo trì/Hết hạn)
                  </label>
                </div>
              </div>
              <div>
                <label style={styles.label}>Thông báo khi Đóng cửa hoặc Hướng dẫn (Hiển thị cho HS)</label>
                <input 
                  type="text" 
                  value={regConfig.message} 
                  onChange={e => setRegConfig({ ...regConfig, message: e.target.value })} 
                  style={styles.input} 
                  placeholder="VD: Hệ thống đang đóng để duyệt hồ sơ..." 
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
              <div>
                <label style={styles.label}>Thời gian Bắt đầu Mở đăng ký (Không bắt buộc)</label>
                <input 
                  type="datetime-local" 
                  value={regConfig.startDate} 
                  onChange={e => setRegConfig({ ...regConfig, startDate: e.target.value })} 
                  style={styles.input} 
                />
              </div>
              <div>
                <label style={styles.label}>Thời gian Kết thúc / Hạn chót (Không bắt buộc)</label>
                <input 
                  type="datetime-local" 
                  value={regConfig.endDate} 
                  onChange={e => setRegConfig({ ...regConfig, endDate: e.target.value })} 
                  style={styles.input} 
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="button" onClick={handleSaveRegConfig} className="btn-primary" style={{ padding: '9px 24px', backgroundColor: '#0284c7' }}>
                <Save size={16} /> Lưu Cấu Hình Thời Gian
              </button>
            </div>
          </div>

          <div className="glass" style={{ padding: '2rem', borderRadius: '1rem', backgroundColor: 'white' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #f1f5f9', paddingBottom: '12px', marginBottom: '20px' }}>
              <div>
                <h3 style={{ margin: 0, color: '#be123c' }}>⚙️ Cấu Hình Gói Vé & Mức Phí Giữ Xe</h3>
                <p style={{ margin: '3px 0 0 0', fontSize: '13px', color: '#64748b' }}>Thiết lập số tiền lệ phí và thời hạn các gói vé cho học sinh đăng ký</p>
              </div>
              <button onClick={() => { setEditingPkgId(null); setPkgKey(''); setPkgTitle(''); setPkgMonths(1); setPkgFee(50000); setPkgDesc(''); setPkgHideFee(false); setPkgApplicableVehicles([]); setShowPkgForm(!showPkgForm); }} className="btn-primary" style={{ padding: '9px 18px', backgroundColor: '#be123c' }}>
                <Plus size={16} /> Thêm Gói Vé Mới
              </button>
            </div>

          {/* PACKAGE EDIT MODAL POPUP */}
          {showPkgForm && (
            <div style={styles.modalOverlay}>
              <div style={styles.modalContent}>
                <div style={styles.modalHeader}>
                  <h3 style={{ margin: 0, color: '#be123c' }}>
                    {editingPkgId ? '📝 Chỉnh Sửa Gói Vé Xe Máy' : '➕ Tạo Gói Vé Xe Máy Mới'}
                  </h3>
                  <button type="button" onClick={() => setShowPkgForm(false)} style={styles.closeBtn}>
                    ✕
                  </button>
                </div>

                <form onSubmit={handleSavePackage} style={{ padding: '20px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                    <div>
                      <label style={styles.label}>Tên Gói Vé (*)</label>
                      <input type="text" required value={pkgTitle} onChange={e => setPkgTitle(e.target.value)} style={styles.input} placeholder="VD: Đăng ký Theo Quý" />
                    </div>
                    <div>
                      <label style={styles.label}>Mã Gói (Key)</label>
                      <input type="text" value={pkgKey} onChange={e => setPkgKey(e.target.value)} style={styles.input} placeholder="VD: quarter, month..." />
                    </div>
                    <div>
                      <label style={styles.label}>Số Tháng Hiệu Lực (*)</label>
                      <input type="number" required value={pkgMonths} onChange={e => setPkgMonths(e.target.value)} style={styles.input} />
                    </div>
                    <div>
                      <label style={styles.label}>Mức Phí Lệ Phí (VNĐ) (*)</label>
                      <input type="number" required value={pkgFee} onChange={e => setPkgFee(e.target.value)} style={{ ...styles.input, fontWeight: 'bold', color: '#be123c' }} />
                    </div>
                  </div>

                  <div style={{ marginBottom: '14px' }}>
                    <label style={styles.label}>Mô Tả Gói Vé</label>
                    <input type="text" value={pkgDesc} onChange={e => setPkgDesc(e.target.value)} style={styles.input} placeholder="VD: Thời hạn 3 tháng (Tiết kiệm 20.000 VNĐ)..." />
                  </div>

                  <div style={{ marginBottom: '14px' }}>
                    <label style={styles.label}>Áp dụng cho các phương tiện (Bỏ trống để áp dụng cho TẤT CẢ)</label>
                    <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', marginTop: '5px' }}>
                      {['Xe đạp', 'Xe đạp điện', 'Xe máy điện', 'Xe máy 50cc', 'Xe máy >50cc'].map(v => (
                        <label key={v} style={{ display: 'flex', alignItems: 'center', gap: '5px', cursor: 'pointer', fontSize: '13.5px' }}>
                          <input 
                            type="checkbox" 
                            checked={pkgApplicableVehicles.includes(v)}
                            onChange={(e) => {
                              if (e.target.checked) setPkgApplicableVehicles([...pkgApplicableVehicles, v]);
                              else setPkgApplicableVehicles(pkgApplicableVehicles.filter(item => item !== v));
                            }}
                          /> {v}
                        </label>
                      ))}
                    </div>
                  </div>

                  <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 'bold', color: '#be123c', backgroundColor: '#fff1f2', padding: '10px 14px', borderRadius: '8px', border: '1px solid #fca5a5' }}>
                      <input type="checkbox" checked={pkgHideFee} onChange={e => setPkgHideFee(e.target.checked)} style={{ width: '18px', height: '18px' }} />
                      <span>🙈 Ẩn số tiền lệ phí trên giao diện công khai (Hiển thị "🟢 Miễn phí")</span>
                    </label>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button type="button" onClick={() => setShowPkgForm(false)} style={{ padding: '9px 18px', background: '#cbd5e1', border: 'none', borderRadius: '8px', fontWeight: 'bold' }}>Hủy</button>
                    <button type="submit" className="btn-primary" style={{ padding: '9px 24px', backgroundColor: '#be123c' }}>
                      <Save size={16} /> Lưu Cấu Hình Gói Vé
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* PACKAGES LIST TABLE */}
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13.5px' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #e2e8f0', textAlign: 'left', background: '#f1f5f9' }}>
                <th style={{ padding: '10px' }}>Thứ tự</th>
                <th style={{ padding: '10px' }}>Tên Gói Vé</th>
                <th style={{ padding: '10px' }}>Số tháng</th>
                <th style={{ padding: '10px' }}>Mức phí lệ phí (VNĐ)</th>
                <th style={{ padding: '10px' }}>Mô tả</th>
                <th style={{ padding: '10px' }}>Trạng thái</th>
                <th style={{ padding: '10px', textAlign: 'right' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {packages.map((pkg, idx) => (
                <tr key={pkg.id || idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '10px', fontWeight: 'bold' }}>#{idx + 1}</td>
                  <td style={{ padding: '10px', fontWeight: 'bold', color: '#1e293b' }}>{pkg.title}</td>
                  <td style={{ padding: '10px', fontWeight: 'bold', color: '#0284c7' }}>{pkg.months_count} tháng</td>
                  <td style={{ padding: '10px', fontWeight: '900', color: pkg.hide_fee || Number(pkg.fee_amount) === 0 ? '#166534' : '#be123c', fontSize: '15px' }}>
                    {pkg.hide_fee ? '🙈 Ẩn lệ phí' : Number(pkg.fee_amount) === 0 ? '🟢 0 VNĐ (Miễn phí)' : `${(Number(pkg.fee_amount) || 0).toLocaleString()} VNĐ`}
                  </td>
                  <td style={{ padding: '10px', color: '#64748b' }}>{pkg.description || '-'}</td>
                  <td style={{ padding: '10px' }}>
                    <span style={{ padding: '3px 8px', borderRadius: '12px', fontSize: '12px', fontWeight: 'bold', backgroundColor: pkg.is_active ? '#f0fdf4' : '#fef2f2', color: pkg.is_active ? '#166534' : '#ef4444' }}>
                      {pkg.is_active ? 'Đang áp dụng' : 'Đã ẩn'}
                    </span>
                  </td>
                  <td style={{ padding: '10px', textAlign: 'right' }}>
                    <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
                      <button type="button" onClick={() => handleEditPackage(pkg)} style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #0284c7', background: '#e0f2fe', color: '#0284c7', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px' }} title="Sửa gói vé">
                        <Edit3 size={14} /> Sửa Gói
                      </button>
                      <button type="button" onClick={() => handleTogglePkgActive(pkg)} style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#ffffff', fontSize: '12px', fontWeight: 'bold', cursor: 'pointer' }}>
                        {pkg.is_active ? 'Ẩn gói' : 'Mở lại'}
                      </button>
                      <button type="button" onClick={() => handleDeletePackage(pkg.id)} style={{ padding: '6px 10px', borderRadius: '6px', border: '1px solid #fca5a5', background: '#fef2f2', color: '#ef4444', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '4px' }} title="Xóa gói vé">
                        <Trash2 size={14} /> Xóa
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </div>
      )}

      {/* ==================== TAB 3: SECURITY CHECK-IN TERMINAL ==================== */}
      {activeTab === 'checkin' && (
        <div className="glass" style={{ padding: '2rem', borderRadius: '1rem', backgroundColor: 'white', maxWidth: '700px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '25px' }}>
            <ShieldCheck size={48} color="#be123c" />
            <h3 style={{ margin: '10px 0 4px 0', color: '#1e293b' }}>TRẠM KIỂM SOÁT BẢO VỆ CỔNG XE</h3>
            <p style={{ margin: 0, fontSize: '13.5px', color: '#64748b' }}>Gõ Biển Số Xe / Mã Vé / Mã Học sinh để kiểm tra thời hạn và thông tin gửi xe</p>
          </div>

          <div style={{ display: 'flex', gap: '10px', marginBottom: '25px' }}>
            <input 
              type="text" 
              placeholder="Nhập Biển Số Xe (VD: 29B1-567.89), Mã Thẻ Xe (PARK-...), hoặc Mã HS..." 
              value={checkinQuery}
              onChange={e => handleCheckinSearch(e.target.value)}
              style={{ flex: 1, padding: '14px', borderRadius: '10px', border: '2px solid #be123c', fontSize: '16px', fontWeight: 'bold', outline: 'none' }}
              autoFocus
            />
          </div>

          {/* CHECK-IN STATUS ALERT RESULT CARD */}
          {checkinResult && (
            <div style={{ padding: '25px', borderRadius: '16px', border: '2px solid', ...getCheckinCardStyle(checkinResult.checkinStatus) }}>
              {checkinResult.checkinStatus === 'VALID' && (
                <div style={{ textAlign: 'center' }}>
                  <CheckCircle2 size={56} color="#166534" />
                  <h2 style={{ margin: '8px 0 0 0', color: '#166534', fontSize: '22px' }}>🟢 XE HỢP LỆ & ĐỦ ĐIỀU KIỆN GỬI</h2>
                  <div style={{ fontSize: '14px', color: '#15803d', marginTop: '4px' }}>Vé đang trong thời hạn hiệu lực</div>
                </div>
              )}

              {checkinResult.checkinStatus === 'EXPIRED' && (
                <div style={{ textAlign: 'center' }}>
                  <AlertTriangle size={56} color="#dc2626" />
                  <h2 style={{ margin: '8px 0 0 0', color: '#dc2626', fontSize: '22px' }}>🔴 XE ĐÃ HẾT HẠN GỬI XE!</h2>
                  <div style={{ fontSize: '14px', color: '#b91c1c', marginTop: '4px' }}>Cần yêu cầu học sinh nộp lệ phí gia hạn vé mới</div>
                </div>
              )}

              {checkinResult.checkinStatus === 'BLOCKED' && (
                <div style={{ textAlign: 'center' }}>
                  <Lock size={56} color="#7c2d12" />
                  <h2 style={{ margin: '8px 0 0 0', color: '#7c2d12', fontSize: '22px' }}>🚫 THẺ XE ĐANG BỊ KHÓA / ĐÌNH CHỈ!</h2>
                  <div style={{ fontSize: '14px', color: '#9a3412', marginTop: '4px' }}>Học sinh vi phạm quy định gửi xe trường</div>
                </div>
              )}

              {checkinResult.checkinStatus === 'UNREGISTERED' && (
                <div style={{ textAlign: 'center' }}>
                  <AlertCircle size={56} color="#b45309" />
                  <h2 style={{ margin: '8px 0 0 0', color: '#b45309', fontSize: '22px' }}>⚠️ CHƯA ĐĂNG KÝ / XE LẠ!</h2>
                  <div style={{ fontSize: '14px', color: '#d97706', marginTop: '4px' }}>Không tìm thấy thông tin biển số "{checkinResult.searchKey}" trong CSDL</div>
                </div>
              )}

              {checkinResult.student_name && (
                <div style={{ marginTop: '20px', paddingTop: '15px', borderTop: '1px dashed #cbd5e1', fontSize: '14px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div><strong>Họ và tên:</strong> {checkinResult.student_name}</div>
                  <div><strong>Lớp:</strong> {checkinResult.student_class} ({checkinResult.grade_level})</div>
                  <div><strong>Biển số xe:</strong> <span style={{ fontWeight: '900', color: '#be123c' }}>{checkinResult.license_plate}</span></div>
                  <div><strong>Loại xe:</strong> {checkinResult.vehicle_type}{checkinResult.vehicle_color ? ` (Màu: ${checkinResult.vehicle_color})` : ''}</div>
                  <div style={{ gridColumn: '1 / -1' }}><strong>Thời hạn vé:</strong> Từ {checkinResult.start_date} Đến {checkinResult.end_date}</div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ==================== TAB 5: DUPLICATE CHECK ==================== */}
      {activeTab === 'duplicates' && (
        <div className="no-print" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Summary cards */}
          <div style={styles.statsGrid}>
            <div style={{ ...styles.statCard, borderLeft: '4px solid #dc2626' }}>
              <div style={styles.statLabel}>HỌC SINH ĐĂNG KÝ NHIỀU LẦN</div>
              <div style={{ fontSize: '26px', fontWeight: '900', color: '#dc2626' }}>
                {duplicateAnalysis.studentDuplicates.length} <span style={{ fontSize: '13px', fontWeight: 'normal', color: '#64748b' }}>học sinh</span>
              </div>
              <div style={styles.statSub}>Trùng Mã HS hoặc Họ tên + Lớp</div>
            </div>
            <div style={{ ...styles.statCard, borderLeft: '4px solid #ea580c' }}>
              <div style={styles.statLabel}>SỐ VÉ DƯ THỪA CẦN RÀ SOÁT</div>
              <div style={{ fontSize: '26px', fontWeight: '900', color: '#ea580c' }}>
                {duplicateAnalysis.totalExtraTickets} <span style={{ fontSize: '13px', fontWeight: 'normal', color: '#64748b' }}>vé</span>
              </div>
              <div style={styles.statSub}>Có thể giữ vé mới nhất &amp; lưu trữ vé cũ</div>
            </div>
            <div style={{ ...styles.statCard, borderLeft: '4px solid #d97706' }}>
              <div style={styles.statLabel}>BIỂN SỐ XE TRÙNG LẶP</div>
              <div style={{ fontSize: '26px', fontWeight: '900', color: '#d97706' }}>
                {duplicateAnalysis.plateDuplicates.length} <span style={{ fontSize: '13px', fontWeight: 'normal', color: '#64748b' }}>biển số</span>
              </div>
              <div style={styles.statSub}>Bao gồm xe đi chung hoặc nhập đại</div>
            </div>
          </div>

          {/* Filter & Action Toolbar */}
          <div className="glass" style={{ padding: '1rem 1.2rem', borderRadius: '1rem', backgroundColor: 'white', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
              <button
                type="button"
                onClick={() => setDupFilterType('student')}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: dupFilterType === 'student' ? '#dc2626' : '#f8fafc',
                  color: dupFilterType === 'student' ? '#ffffff' : '#334155',
                  fontWeight: 'bold',
                  fontSize: '13px',
                  cursor: 'pointer'
                }}
              >
                👤 Trùng Học Sinh ({duplicateAnalysis.studentDuplicates.length})
              </button>
              <button
                type="button"
                onClick={() => setDupFilterType('plate')}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: dupFilterType === 'plate' ? '#d97706' : '#f8fafc',
                  color: dupFilterType === 'plate' ? '#ffffff' : '#334155',
                  fontWeight: 'bold',
                  fontSize: '13px',
                  cursor: 'pointer'
                }}
              >
                🪪 Trùng Biển Số ({duplicateAnalysis.plateDuplicates.length})
              </button>
              <button
                type="button"
                onClick={() => setDupFilterType('all')}
                style={{
                  padding: '8px 14px',
                  borderRadius: '8px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: dupFilterType === 'all' ? '#0284c7' : '#f8fafc',
                  color: dupFilterType === 'all' ? '#ffffff' : '#334155',
                  fontWeight: 'bold',
                  fontSize: '13px',
                  cursor: 'pointer'
                }}
              >
                📋 Tất cả ({duplicateAnalysis.studentDuplicates.length + duplicateAnalysis.plateDuplicates.length})
              </button>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '7px 10px', minWidth: '220px' }}>
                <Search size={16} color="#64748b" />
                <input
                  type="text"
                  placeholder="Tìm tên HS, lớp, mã vé, biển số..."
                  value={dupSearch}
                  onChange={e => setDupSearch(e.target.value)}
                  style={{ border: 'none', outline: 'none', background: 'transparent', width: '100%', fontSize: '13px' }}
                />
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', color: '#475569', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={dupIncludeArchived}
                  onChange={e => setDupIncludeArchived(e.target.checked)}
                />
                Gồm cả vé đã lưu trữ
              </label>
              <button
                type="button"
                onClick={handleExportDuplicatesExcel}
                style={{ padding: '8px 14px', borderRadius: '8px', border: 'none', backgroundColor: '#166534', color: '#ffffff', fontWeight: 'bold', fontSize: '12.5px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <Download size={15} /> Xuất Excel Trùng Lặp
              </button>
            </div>
          </div>

          {/* Duplicate Groups List */}
          {visibleDuplicateGroups.length === 0 ? (
            <div className="glass" style={{ padding: '3rem', textAlign: 'center', borderRadius: '1rem', backgroundColor: 'white', color: '#166534' }}>
              <CheckCircle2 size={44} style={{ marginBottom: '10px' }} />
              <div style={{ fontSize: '17px', fontWeight: 'bold' }}>Không có trường hợp đăng ký trùng lặp nào!</div>
              <div style={{ fontSize: '13.5px', color: '#64748b', marginTop: '4px' }}>Tất cả dữ liệu trong phạm vi đang chọn đều hợp lệ.</div>
            </div>
          ) : (
            visibleDuplicateGroups.map(group => (
              <div key={group.groupKey} className="glass" style={{ padding: '1.2rem', borderRadius: '1rem', backgroundColor: 'white', border: '1px solid #fecaca' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px', paddingBottom: '10px', borderBottom: '1px solid #f1f5f9' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '16px', fontWeight: '800', color: '#1e293b' }}>{group.title}</span>
                      <span style={{ fontSize: '11.5px', fontWeight: 'bold', padding: '2px 8px', borderRadius: '999px', backgroundColor: '#fee2e2', color: '#b91c1c' }}>
                        {group.items.length} vé
                      </span>
                      {(group.reasons || []).map((r, rIdx) => (
                        <span key={rIdx} style={{ fontSize: '11px', fontWeight: '600', padding: '2px 8px', borderRadius: '6px', backgroundColor: '#fff7ed', color: '#c2410c', border: '1px solid #fed7aa' }}>
                          {r}
                        </span>
                      ))}
                    </div>
                    <div style={{ fontSize: '12.5px', color: '#64748b', marginTop: '3px' }}>{group.subtitle}</div>
                  </div>

                  {group.type === 'student' && (
                    <button
                      type="button"
                      onClick={() => handleArchiveDuplicateExtras(group)}
                      style={{
                        padding: '7px 12px',
                        borderRadius: '8px',
                        border: '1px solid #f59e0b',
                        backgroundColor: '#fffbeb',
                        color: '#b45309',
                        fontWeight: 'bold',
                        fontSize: '12px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      <Archive size={14} /> Giữ vé mới nhất &amp; Lưu trữ vé cũ
                    </button>
                  )}
                </div>

                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#f8fafc', textAlign: 'left', color: '#475569' }}>
                        <th style={{ padding: '8px' }}>Mã Vé</th>
                        <th style={{ padding: '8px' }}>Học Sinh &amp; Lớp</th>
                        <th style={{ padding: '8px' }}>Biển Số</th>
                        <th style={{ padding: '8px' }}>Gói &amp; Thời Hạn</th>
                        <th style={{ padding: '8px' }}>Lệ Phí</th>
                        <th style={{ padding: '8px' }}>Ngày ĐK</th>
                        <th style={{ padding: '8px', textAlign: 'right' }}>Xử Lý</th>
                      </tr>
                    </thead>
                    <tbody>
                      {group.items.map((item, idx) => (
                        <tr key={item.id || item.ticket_code} style={{ borderTop: '1px solid #f1f5f9', backgroundColor: idx === 0 ? '#f0fdf4' : 'transparent' }}>
                          <td style={{ padding: '8px', fontWeight: 'bold', color: '#0284c7' }}>
                            {item.ticket_code}
                            {idx === 0 && (
                              <span style={{ marginLeft: '6px', fontSize: '10px', backgroundColor: '#16a34a', color: 'white', padding: '1px 6px', borderRadius: '4px' }}>
                                MỚI NHẤT
                              </span>
                            )}
                            {item.status === 'archived' && (
                              <span style={{ marginLeft: '6px', fontSize: '10px', backgroundColor: '#64748b', color: 'white', padding: '1px 6px', borderRadius: '4px' }}>
                                ĐÃ LƯU TRỮ
                              </span>
                            )}
                            {item.status === 'blocked' && (
                              <span style={{ marginLeft: '6px', fontSize: '10px', backgroundColor: '#dc2626', color: 'white', padding: '1px 6px', borderRadius: '4px' }}>
                                BỊ KHÓA
                              </span>
                            )}
                          </td>
                          <td style={{ padding: '8px' }}>
                            <strong>{item.student_name}</strong> ({item.student_class})
                          </td>
                          <td style={{ padding: '8px', fontWeight: 'bold', color: '#166534' }}>{item.license_plate}</td>
                          <td style={{ padding: '8px', fontSize: '12px', color: '#475569' }}>
                            <strong>{getPackageLabel(item.package_type, packages)}</strong>
                            <div>{item.start_date} → {item.end_date}</div>
                          </td>
                          <td style={{ padding: '8px', fontWeight: 'bold', color: '#be123c' }}>
                            {(Number(item.fee_amount) || 0).toLocaleString()} đ
                          </td>
                          <td style={{ padding: '8px', fontSize: '12px', color: '#64748b' }}>
                            {item.created_at ? new Date(item.created_at).toLocaleString('vi-VN') : '-'}
                          </td>
                          <td style={{ padding: '8px', textAlign: 'right' }}>
                            <div style={{ display: 'flex', gap: '5px', justifyContent: 'flex-end' }}>
                              <button type="button" onClick={() => handleOpenEdit(item)} title="Sửa thông tin" style={{ padding: '5px 8px', borderRadius: '6px', border: '1px solid #0284c7', background: '#e0f2fe', color: '#0284c7', cursor: 'pointer' }}>
                                <Edit3 size={13} />
                              </button>
                              {item.status !== 'archived' && (
                                <button
                                  type="button"
                                  onClick={() => handleArchiveTicketsByIds([item.id], `Chuyển vé ${item.ticket_code} của ${item.student_name} vào Lưu trữ?`, `Admin lưu trữ vé trùng ${item.ticket_code}`)}
                                  title="Lưu trữ vé này"
                                  style={{ padding: '5px 8px', borderRadius: '6px', border: '1px solid #f59e0b', background: '#fffbeb', color: '#b45309', cursor: 'pointer' }}
                                >
                                  <Archive size={13} />
                                </button>
                              )}
                              <button type="button" onClick={() => handleDeleteItem(item)} title="Xóa vĩnh viễn" style={{ padding: '5px 8px', borderRadius: '6px', border: '1px solid #fca5a5', background: '#fef2f2', color: '#ef4444', cursor: 'pointer' }}>
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ==================== MODALS ==================== */}
      
      {/* HISTORY MODAL */}
      {showHistoryModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <h3 style={{ margin: 0, color: '#ca8a04', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Clock size={20} /> Lịch Sử Chỉnh Sửa Vé
              </h3>
              <button type="button" onClick={() => setShowHistoryModal(false)} style={styles.closeBtn}>✕</button>
            </div>
            <div style={{ padding: '20px' }}>
              {loadingHistory ? (
                <p>Đang tải lịch sử...</p>
              ) : ticketHistory.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '30px', color: '#64748b' }}>
                  <Clock size={40} style={{ opacity: 0.5, marginBottom: '10px' }} />
                  <p>Vé này chưa có lịch sử chỉnh sửa nào.</p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {ticketHistory.map((log, idx) => (
                    <div key={idx} style={{ padding: '12px', borderLeft: '4px solid #ca8a04', backgroundColor: '#fefce8', borderRadius: '0 8px 8px 0', fontSize: '13.5px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', color: '#854d0e', fontSize: '12px', fontWeight: 'bold' }}>
                        <span>{new Date(log.created_at).toLocaleString('vi-VN')}</span>
                        <span>Bởi: {log.performed_by === 'admin' ? 'Admin / BGH' : 'Học sinh (Tự sửa)'}</span>
                      </div>
                      <div style={{ color: '#422006' }}>
                        <strong>Thao tác ({log.action}):</strong> {log.changes}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* EDIT TICKET MODAL */}
      {showEditModal && editingTicket && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <h3 style={{ margin: 0, color: '#0284c7', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Edit3 size={20} /> Chỉnh Sửa Thông Tin Vé ({editingTicket.ticket_code})
              </h3>
              <button type="button" onClick={() => setShowEditModal(false)} style={styles.closeBtn}>✕</button>
            </div>
            <form onSubmit={handleSaveEdit} style={{ padding: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '20px' }}>
                <div>
                  <label style={styles.label}>Họ và Tên (*)</label>
                  <input type="text" required value={editingTicket.student_name} onChange={e => setEditingTicket({...editingTicket, student_name: e.target.value})} style={styles.input} />
                </div>
                <div>
                  <label style={styles.label}>Lớp (*)</label>
                  <input type="text" required value={editingTicket.student_class} onChange={e => setEditingTicket({...editingTicket, student_class: e.target.value})} style={styles.input} />
                </div>
                <div>
                  <label style={styles.label}>Biển số xe (*)</label>
                  <input type="text" required value={editingTicket.license_plate} onChange={e => setEditingTicket({...editingTicket, license_plate: e.target.value})} style={styles.input} />
                </div>
                <div>
                  <label style={styles.label}>Loại xe (*)</label>
                  <select value={editingTicket.vehicle_type} onChange={e => setEditingTicket({...editingTicket, vehicle_type: e.target.value})} style={styles.input}>
                    <option value="Xe máy điện">Xe máy điện</option>
                    <option value="Xe máy 50cc">Xe máy 50cc</option>
                    <option value="Xe máy >50cc">Xe máy &gt;50cc</option>
                    <option value="Xe đạp">Xe đạp</option>
                    <option value="Xe đạp điện">Xe đạp điện</option>
                  </select>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={styles.label}>Màu xe</label>
                  <input
                    type="text"
                    placeholder="VD: Đen nhám, Trắng đỏ..."
                    value={editingTicket.vehicle_color || ''}
                    onChange={e => setEditingTicket({ ...editingTicket, vehicle_color: e.target.value })}
                    style={styles.input}
                  />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                    <label style={{ ...styles.label, marginBottom: 0 }}>Gói đăng ký (*)</label>
                    <button
                      type="button"
                      onClick={() => {
                        const calc = calculateParkingDates(editingTicket.package_type, null, packages);
                        setEditingTicket({
                          ...editingTicket,
                          start_date: calc.start_date,
                          end_date: calc.end_date,
                          fee_amount: calc.fee_amount
                        });
                      }}
                      style={{
                        border: '1px solid #cbd5e1',
                        backgroundColor: '#f8fafc',
                        color: '#0369a1',
                        borderRadius: '6px',
                        padding: '3px 8px',
                        fontSize: '11.5px',
                        fontWeight: 'bold',
                        cursor: 'pointer'
                      }}
                    >
                      🔄 Đặt lại ngày &amp; phí chuẩn gói
                    </button>
                  </div>
                  <select 
                    value={editingTicket.package_type} 
                    onChange={e => {
                      const newPkgKey = e.target.value;
                      const calc = calculateParkingDates(newPkgKey, null, packages);
                      setEditingTicket({
                        ...editingTicket, 
                        package_type: newPkgKey,
                        start_date: calc.start_date,
                        end_date: calc.end_date,
                        fee_amount: calc.fee_amount
                      });
                    }} 
                    style={styles.input}
                  >
                    {packages.map(p => (
                      <option key={p.package_key || p.id} value={p.package_key}>{p.title}</option>
                    ))}
                  </select>
                  {editingTicket.package_type === 'year' ? (
                    <div style={{ marginTop: '8px', padding: '8px 12px', backgroundColor: '#fef3c7', border: '1px solid #fde68a', borderRadius: '8px', fontSize: '12.5px', color: '#92400e', lineHeight: 1.4 }}>
                      📅 <strong>Quy định Gói Cả Năm:</strong> Tính 7 tháng từ đầu tháng 11 năm 2026 (Từ <strong>01/11/2026</strong> đến <strong>31/05/2027</strong>). Lệ phí: <strong>350.000 VNĐ</strong>.
                    </div>
                  ) : (
                    <div style={{ marginTop: '8px', padding: '8px 12px', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', fontSize: '12.5px', color: '#166534', lineHeight: 1.4 }}>
                      📅 <strong>Thời hạn áp dụng:</strong> Tự động tính từ ngày hiện tại ({getLocalTodayStr()}). Thầy cô có thể tùy chỉnh ngày bên dưới nếu muốn.
                    </div>
                  )}
                </div>

                <div>
                  <label style={styles.label}>Ngày bắt đầu (*)</label>
                  <input 
                    type="date" 
                    required 
                    value={editingTicket.start_date || ''} 
                    onChange={e => {
                      const newStart = e.target.value;
                      if (!newStart) {
                        setEditingTicket({ ...editingTicket, start_date: '' });
                        return;
                      }
                      const calc = calculateParkingDates(editingTicket.package_type, newStart, packages);
                      setEditingTicket({
                        ...editingTicket,
                        start_date: newStart,
                        end_date: editingTicket.package_type === 'year' ? '2027-05-31' : calc.end_date
                      });
                    }} 
                    style={styles.input} 
                  />
                </div>
                <div>
                  <label style={styles.label}>Ngày kết thúc (*)</label>
                  <input 
                    type="date" 
                    required 
                    value={editingTicket.end_date || ''} 
                    onChange={e => setEditingTicket({ ...editingTicket, end_date: e.target.value })} 
                    style={styles.input} 
                  />
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={styles.label}>Lệ phí gửi xe (VNĐ) (*)</label>
                  <input 
                    type="number" 
                    required 
                    min="0"
                    step="1000"
                    value={editingTicket.fee_amount !== undefined ? editingTicket.fee_amount : 0} 
                    onChange={e => setEditingTicket({ ...editingTicket, fee_amount: Number(e.target.value) || 0 })} 
                    style={{ ...styles.input, fontWeight: 'bold', color: '#be123c' }} 
                  />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" onClick={() => setShowEditModal(false)} style={{ padding: '9px 18px', background: '#cbd5e1', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>Hủy</button>
                <button type="submit" className="btn-primary" style={{ padding: '9px 24px', backgroundColor: '#0284c7' }}>Lưu Thay Đổi</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* BULK UPDATE TICKETS MODAL */}
      {showBulkUpdateModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent}>
            <div style={styles.modalHeader}>
              <h3 style={{ margin: 0, color: '#7c3aed', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <RefreshCw size={20} /> Cập Nhật Giá Trị Vé Hàng Loạt ({selectedTicketIds.length} vé)
              </h3>
              <button type="button" onClick={() => setShowBulkUpdateModal(false)} style={styles.closeBtn}>✕</button>
            </div>
            <form onSubmit={handleSaveBulkUpdate} style={{ padding: '20px' }}>
              <div style={{ marginBottom: '16px', padding: '10px 12px', backgroundColor: '#f5f3ff', border: '1px solid #ddd6fe', borderRadius: '8px', fontSize: '13px', color: '#5b21b6' }}>
                Thao tác này sẽ cập nhật đồng loạt <strong>Gói đăng ký, Thời hạn áp dụng và Lệ phí</strong> cho <strong>{selectedTicketIds.length} vé</strong> đang chọn.
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '18px' }}>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={styles.label}>Chuyển sang Gói đăng ký (*)</label>
                  <select
                    value={bulkForm.package_type}
                    onChange={e => {
                      const newPkgKey = e.target.value;
                      const calc = calculateParkingDates(newPkgKey, null, packages);
                      setBulkForm({
                        ...bulkForm,
                        package_type: newPkgKey,
                        start_date: calc.start_date,
                        end_date: calc.end_date,
                        fee_amount: calc.fee_amount
                      });
                    }}
                    style={styles.input}
                  >
                    {packages.map(p => (
                      <option key={p.package_key || p.id} value={p.package_key}>{p.title}</option>
                    ))}
                  </select>
                  {bulkForm.package_type === 'year' ? (
                    <div style={{ marginTop: '8px', padding: '8px 12px', backgroundColor: '#fef3c7', border: '1px solid #fde68a', borderRadius: '8px', fontSize: '12.5px', color: '#92400e' }}>
                      📅 <strong>Gói Cả Năm (7 tháng):</strong> Tự động áp dụng từ <strong>01/11/2026</strong> đến <strong>31/05/2027</strong> (350.000 VNĐ).
                    </div>
                  ) : (
                    <div style={{ marginTop: '8px', padding: '8px 12px', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '8px', fontSize: '12.5px', color: '#166534' }}>
                      📅 Tự động tính từ ngày hiện tại ({getLocalTodayStr()}). Thầy cô có thể tùy chỉnh ngày và lệ phí bên dưới.
                    </div>
                  )}
                </div>

                <div>
                  <label style={styles.label}>Ngày bắt đầu (*)</label>
                  <input
                    type="date"
                    required
                    value={bulkForm.start_date || ''}
                    onChange={e => {
                      const newStart = e.target.value;
                      if (!newStart) {
                        setBulkForm({ ...bulkForm, start_date: '' });
                        return;
                      }
                      const calc = calculateParkingDates(bulkForm.package_type, newStart, packages);
                      setBulkForm({
                        ...bulkForm,
                        start_date: newStart,
                        end_date: bulkForm.package_type === 'year' ? '2027-05-31' : calc.end_date
                      });
                    }}
                    style={styles.input}
                  />
                </div>
                <div>
                  <label style={styles.label}>Ngày kết thúc (*)</label>
                  <input
                    type="date"
                    required
                    value={bulkForm.end_date || ''}
                    onChange={e => setBulkForm({ ...bulkForm, end_date: e.target.value })}
                    style={styles.input}
                  />
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={styles.label}>Lệ phí áp dụng đồng loạt (VNĐ) (*)</label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="1000"
                    value={bulkForm.fee_amount}
                    onChange={e => setBulkForm({ ...bulkForm, fee_amount: Number(e.target.value) || 0 })}
                    style={{ ...styles.input, fontWeight: 'bold', color: '#be123c' }}
                  />
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#334155', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={bulkForm.activateIfValid}
                      onChange={e => setBulkForm({ ...bulkForm, activateIfValid: e.target.checked })}
                    />
                    Tự động kích hoạt lại (trạng thái Đang hoạt động) cho các vé không bị khóa nếu còn hạn
                  </label>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" onClick={() => setShowBulkUpdateModal(false)} style={{ padding: '9px 18px', background: '#cbd5e1', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}>Hủy</button>
                <button type="submit" disabled={bulkUpdateLoading} className="btn-primary" style={{ padding: '9px 24px', backgroundColor: '#7c3aed' }}>
                  {bulkUpdateLoading ? 'Đang cập nhật...' : `Cập Nhật ${selectedTicketIds.length} Vé`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </Layout>
  );
}

const getCheckinCardStyle = (status) => {
  switch (status) {
    case 'VALID': return { backgroundColor: '#f0fdf4', borderColor: '#86efac' };
    case 'EXPIRED': return { backgroundColor: '#fef2f2', borderColor: '#fca5a5' };
    case 'BLOCKED': return { backgroundColor: '#fff7ed', borderColor: '#fdba74' };
    default: return { backgroundColor: '#fefce8', borderColor: '#fde047' };
  }
};

const styles = {
  tabContainer: {
    display: 'flex',
    gap: '10px',
    marginBottom: '20px',
    overflowX: 'auto',
    paddingBottom: '4px'
  },
  tabBtn: {
    padding: '10px 18px',
    borderRadius: '10px',
    border: '1px solid #cbd5e1',
    fontSize: '13.5px',
    fontWeight: 'bold',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    whiteSpace: 'nowrap',
    boxShadow: '0 2px 6px rgba(0,0,0,0.04)'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '16px',
    marginBottom: '1.5rem'
  },
  statCard: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    padding: '16px',
    boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
    border: '1px solid #e2e8f0'
  },
  statLabel: {
    fontSize: '11.5px',
    fontWeight: 'bold',
    color: '#64748b',
    letterSpacing: '0.5px'
  },
  statNumber: {
    fontSize: '24px',
    fontWeight: '900',
    color: '#1e293b',
    marginTop: '4px'
  },
  statSub: {
    fontSize: '12px',
    color: '#94a3b8',
    marginTop: '4px'
  },
  filterSelect: {
    padding: '8px 12px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '13px',
    fontWeight: 'bold',
    backgroundColor: '#ffffff',
    color: '#334155'
  },
  label: { display: 'block', fontSize: '13px', fontWeight: 'bold', color: '#334155', marginBottom: '4px' },
  input: { width: '100%', padding: '9px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box' },
  printTicketCard: {
    width: '100%',
    maxWidth: '340px',
    border: '2px dashed #be123c',
    borderRadius: '10px',
    padding: '10px 12px',
    backgroundColor: '#ffffff',
    boxSizing: 'border-box'
  },
  modalOverlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999, padding: '20px' },
  modalContent: { backgroundColor: '#ffffff', borderRadius: '16px', width: '100%', maxWidth: '580px', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' },
  modalHeader: { padding: '16px 20px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f8fafc', borderTopLeftRadius: '16px', borderTopRightRadius: '16px' },
  closeBtn: { background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', fontSize: '18px', fontWeight: 'bold', padding: '4px' }
};
