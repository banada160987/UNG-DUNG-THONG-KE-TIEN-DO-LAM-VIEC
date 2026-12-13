import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, BorderStyle, WidthType, AlignmentType, PageOrientation, VerticalAlign } from "docx";

export const generateParkingWordReport = async (allStudents, parkingData, busData) => {
  // --- 1. PREPARE DATA ---
  const totalSchoolStudents = allStudents.length > 0 ? allStudents.length : (parkingData.length + busData.length) || 1; 
  
  const registeredCodes = new Set();
  parkingData.forEach(p => {
    if (p.student_code) registeredCodes.add(p.student_code);
    else if (p.student_name) registeredCodes.add(p.student_name);
  });
  busData.forEach(b => {
    if (b.student_code) registeredCodes.add(b.student_code);
    else if (b.student_name) registeredCodes.add(b.student_name);
  });

  const totalRegistered = registeredCodes.size;
  const totalUnregistered = totalSchoolStudents - totalRegistered;
  const registrationRate = ((totalRegistered / totalSchoolStudents) * 100).toFixed(1);

  // --- 2. THỐNG KÊ LOẠI PHƯƠNG TIỆN ---
  const vehicleStats = {
    'Xe máy điện': 0,
    'Xe máy 50cc': 0,
    'Xe máy >50cc': 0,
    'Khác': 0
  };

  parkingData.forEach(p => {
    const vType = p.vehicle_type;
    if (vehicleStats[vType] !== undefined) {
      vehicleStats[vType]++;
    } else if (vType && vType.includes('điện')) {
      vehicleStats['Xe máy điện']++;
    } else if (vType && vType.includes('50cc')) {
      vehicleStats['Xe máy 50cc']++;
    } else {
      vehicleStats['Khác']++;
    }
  });

  const totalBus = busData.length;

  // --- 3. THỐNG KÊ THEO LỚP & KHỐI ---
  const classStats = {};
  const gradeStats = {
    '10': { total: 0, registered: 0, parking: 0, bus: 0 },
    '11': { total: 0, registered: 0, parking: 0, bus: 0 },
    '12': { total: 0, registered: 0, parking: 0, bus: 0 }
  };

  const getGradeFromClass = (className) => {
    if (!className) return null;
    const match = className.match(/(10|11|12)/);
    return match ? match[0] : null;
  };

  allStudents.forEach(s => {
    const cName = s.student_class ? s.student_class.trim() : 'Khác';
    if (!classStats[cName]) {
      classStats[cName] = { size: 0, parking: 0, bus: 0, registeredSet: new Set() };
    }
    classStats[cName].size++;

    const grade = getGradeFromClass(cName);
    if (grade && gradeStats[grade]) {
      gradeStats[grade].total++;
    }
  });

  parkingData.forEach(p => {
    const cName = p.student_class ? p.student_class.trim() : 'Khác';
    if (!classStats[cName]) classStats[cName] = { size: 0, parking: 0, bus: 0, registeredSet: new Set() };
    classStats[cName].parking++;
    const key = p.student_code || p.student_name || Math.random().toString();
    classStats[cName].registeredSet.add(key);

    const grade = getGradeFromClass(cName);
    if (grade && gradeStats[grade]) {
      gradeStats[grade].parking++;
      gradeStats[grade].registered++;
    }
  });

  busData.forEach(b => {
    const cName = b.student_class ? b.student_class.trim() : 'Khác';
    if (!classStats[cName]) classStats[cName] = { size: 0, parking: 0, bus: 0, registeredSet: new Set() };
    classStats[cName].bus++;
    const key = b.student_code || b.student_name || Math.random().toString();
    classStats[cName].registeredSet.add(key);

    const grade = getGradeFromClass(cName);
    if (grade && gradeStats[grade]) {
      gradeStats[grade].bus++;
    }
  });

  const classDataArray = Object.keys(classStats).map(cName => {
    const c = classStats[cName];
    const finalSize = Math.max(c.size, c.registeredSet.size); 
    return {
      name: cName,
      size: finalSize,
      registered: c.registeredSet.size,
      parking: c.parking,
      bus: c.bus
    };
  }).filter(c => c.name !== 'Khác').sort((a, b) => a.name.localeCompare(b.name));

  // --- 4. THỐNG KÊ XE BUÝT ---
  let bus1Way = 0;
  let bus2Way = 0;
  const distanceGroups = {
    under3: 0,
    from3to5: 0,
    from5to10: 0,
    over10: 0
  };

  busData.forEach(b => {
    if (b.route_type === '1-way') bus1Way++;
    else bus2Way++;

    const dist = parseFloat(b.distance_km) || 0;
    if (dist < 3) distanceGroups.under3++;
    else if (dist <= 5) distanceGroups.from3to5++;
    else if (dist <= 10) distanceGroups.from5to10++;
    else distanceGroups.over10++;
  });


  // --- HELPERS THIẾT KẾ DOCX ---
  const createParagraph = (text, opts = {}) => {
    return new Paragraph({
      alignment: AlignmentType.JUSTIFIED,
      spacing: { before: 120, after: 120, line: 360 },
      indent: { firstLine: 720 },
      children: [
        new TextRun({ text: text, font: "Times New Roman", size: 28, ...opts }) 
      ]
    });
  };

  const createHeading = (text) => {
    return new Paragraph({
      spacing: { before: 200, after: 100 },
      children: [
        new TextRun({ text: text, font: "Times New Roman", size: 28, bold: true })
      ]
    });
  };

  const createTable = (headers, rowsData) => {
    return new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      borders: {
        top: { style: BorderStyle.SINGLE, size: 1 },
        bottom: { style: BorderStyle.SINGLE, size: 1 },
        left: { style: BorderStyle.SINGLE, size: 1 },
        right: { style: BorderStyle.SINGLE, size: 1 },
        insideHorizontal: { style: BorderStyle.SINGLE, size: 1 },
        insideVertical: { style: BorderStyle.SINGLE, size: 1 },
      },
      rows: [
        new TableRow({
          children: headers.map(h => new TableCell({
            padding: { top: 100, bottom: 100, left: 100, right: 100 },
            children: [
              new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [new TextRun({ text: h, font: "Times New Roman", size: 24, bold: true })]
              })
            ]
          }))
        }),
        ...rowsData.map(row => new TableRow({
          children: row.map((cellText, idx) => new TableCell({
            padding: { top: 100, bottom: 100, left: 100, right: 100 },
            children: [
              new Paragraph({
                alignment: idx === 0 ? AlignmentType.LEFT : AlignmentType.CENTER,
                children: [new TextRun({ text: cellText.toString(), font: "Times New Roman", size: 24 })]
              })
            ]
          }))
        }))
      ]
    });
  };

  // --- TẠO TÀI LIỆU ---
  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            margin: { top: 1134, right: 850, bottom: 1134, left: 1701 } 
          }
        },
        children: [
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE }, insideHorizontal: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE } },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 40, type: WidthType.PERCENTAGE },
                    children: [
                      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "SỞ GIÁO DỤC VÀ ĐÀO TẠO", font: "Times New Roman", size: 24 })] }),
                      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "TRƯỜNG THPT CAO BÁ QUÁT", font: "Times New Roman", size: 26, bold: true })] }),
                      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "----------------", font: "Times New Roman", size: 24 })] }),
                    ]
                  }),
                  new TableCell({
                    width: { size: 60, type: WidthType.PERCENTAGE },
                    children: [
                      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", font: "Times New Roman", size: 26, bold: true })] }),
                      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Độc lập - Tự do - Hạnh phúc", font: "Times New Roman", size: 28, bold: true })] }),
                      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "-----------------------", font: "Times New Roman", size: 24 })] }),
                    ]
                  })
                ]
              })
            ],
          }),

          new Paragraph({ text: "", spacing: { after: 400 } }),

          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text: "BÁO CÁO", font: "Times New Roman", size: 28, bold: true })],
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
            children: [new TextRun({ text: "Tổng kết công tác đăng ký phương tiện di chuyển của học sinh", font: "Times New Roman", size: 28, bold: true })],
          }),

          createParagraph("Căn cứ Kế hoạch tổ chức phân luồng và quản lý an toàn giao thông của Trường THPT Cao Bá Quát;"),
          createParagraph(`Trường THPT Cao Bá Quát báo cáo kết quả tổ chức đăng ký phương tiện di chuyển của học sinh với những số liệu cụ thể như sau:`),

          createHeading("1. Mục đích và tình hình triển khai đăng ký"),
          createParagraph(`- Tổng số học sinh thuộc diện khảo sát: ${totalSchoolStudents} học sinh.`),
          createParagraph(`- Tổng số học sinh đã hoàn thành khai báo: ${totalRegistered} học sinh, đạt tỷ lệ ${registrationRate}%.`),
          createParagraph(`- Tổng số học sinh chưa thực hiện khai báo (Mặc định được phân loại: Đi bộ/Xe đạp/Phụ huynh đưa đón): ${totalUnregistered} học sinh.`),
          createParagraph(`- Hình thức đăng ký: Trực tuyến 100% qua Cổng thông tin Nhà trường.`),

          createHeading("2. Thống kê phương tiện học sinh sử dụng đến trường"),
          createTable(
            ["Loại phương tiện", "Số lượng", "Tỷ lệ (%)"],
            [
              ["Xe máy điện", vehicleStats['Xe máy điện'], totalSchoolStudents > 0 ? ((vehicleStats['Xe máy điện'] / totalSchoolStudents) * 100).toFixed(1) : 0],
              ["Xe máy 50cc", vehicleStats['Xe máy 50cc'], totalSchoolStudents > 0 ? ((vehicleStats['Xe máy 50cc'] / totalSchoolStudents) * 100).toFixed(1) : 0],
              ["Xe máy >50cc (Cần GPLX)", vehicleStats['Xe máy >50cc'], totalSchoolStudents > 0 ? ((vehicleStats['Xe máy >50cc'] / totalSchoolStudents) * 100).toFixed(1) : 0],
              ["Xe đưa đón của trường", totalBus, totalSchoolStudents > 0 ? ((totalBus / totalSchoolStudents) * 100).toFixed(1) : 0],
              ["Khác (Đi bộ, Xe đạp, Phụ huynh đưa đón)", totalUnregistered, totalSchoolStudents > 0 ? ((totalUnregistered / totalSchoolStudents) * 100).toFixed(1) : 0],
            ]
          ),
          createParagraph(`Đánh giá chung: Phần lớn học sinh đã khai báo sử dụng phương tiện cá nhân, đặc biệt là xe máy điện và xe máy 50cc. Nhà trường cần có biện pháp bố trí bãi đỗ xe phù hợp.`),

          createHeading("3. Thống kê theo khối, lớp"),
          createParagraph(`- Khối 10: Tổng ${gradeStats['10'].total} HS. Đã đăng ký xe cá nhân: ${gradeStats['10'].parking}, Đăng ký xe buýt: ${gradeStats['10'].bus}.`),
          createParagraph(`- Khối 11: Tổng ${gradeStats['11'].total} HS. Đã đăng ký xe cá nhân: ${gradeStats['11'].parking}, Đăng ký xe buýt: ${gradeStats['11'].bus}.`),
          createParagraph(`- Khối 12: Tổng ${gradeStats['12'].total} HS. Đã đăng ký xe cá nhân: ${gradeStats['12'].parking}, Đăng ký xe buýt: ${gradeStats['12'].bus}.`),
          new Paragraph({ text: "Chi tiết các lớp:", font: "Times New Roman", size: 28, spacing: { before: 200, after: 100 } }),
          createTable(
            ["Lớp", "Sĩ số", "Đã khai báo", "Xe cá nhân", "Xe đưa đón"],
            classDataArray.map(c => [c.name, c.size, c.registered, c.parking, c.bus])
          ),

          createHeading("4. Đánh giá tình hình sử dụng phương tiện và an toàn giao thông"),
          createParagraph(`- Số lượng học sinh sử dụng xe máy điện: ${vehicleStats['Xe máy điện']} học sinh.`),
          createParagraph(`- Số lượng học sinh sử dụng xe máy 50cc: ${vehicleStats['Xe máy 50cc']} học sinh.`),
          createParagraph(`- Đặc biệt lưu ý: Có ${vehicleStats['Xe máy >50cc']} học sinh khai báo sử dụng Xe máy >50cc. Nhà trường cần tổ chức rà soát giấy phép lái xe và cam kết an toàn giao thông đối với nhóm học sinh này.`),

          createHeading("5. Thống kê nhu cầu sử dụng dịch vụ xe đưa đón"),
          createParagraph(`- Tổng số học sinh đăng ký có nhu cầu đi xe đưa đón: ${totalBus} học sinh (Chiếm tỷ lệ ${((totalBus / totalSchoolStudents) * 100).toFixed(1)}%).`),
          createTable(
            ["Hình thức sử dụng", "Số học sinh", "Tỷ lệ (%)"],
            [
              ["Chỉ đi 1 chiều (Đưa đến hoặc Đón về)", bus1Way, totalBus > 0 ? ((bus1Way / totalBus) * 100).toFixed(1) : 0],
              ["Cả 2 chiều (Đưa và Đón)", bus2Way, totalBus > 0 ? ((bus2Way / totalBus) * 100).toFixed(1) : 0],
            ]
          ),

          createHeading("6. Phân bố nhu cầu theo khu vực và tuyến đường (Xe buýt)"),
          createTable(
            ["Khoảng cách (Ước tính)", "Số lượng học sinh", "Tỷ lệ (%)"],
            [
              ["Dưới 3 km", distanceGroups.under3, totalBus > 0 ? ((distanceGroups.under3 / totalBus) * 100).toFixed(1) : 0],
              ["Từ 3 - 5 km", distanceGroups.from3to5, totalBus > 0 ? ((distanceGroups.from3to5 / totalBus) * 100).toFixed(1) : 0],
              ["Từ 5 - 10 km", distanceGroups.from5to10, totalBus > 0 ? ((distanceGroups.from5to10 / totalBus) * 100).toFixed(1) : 0],
              ["Trên 10 km", distanceGroups.over10, totalBus > 0 ? ((distanceGroups.over10 / totalBus) * 100).toFixed(1) : 0],
            ]
          ),
          
          createHeading("7. Đánh giá khả năng triển khai dịch vụ đưa đón"),
          createParagraph("- Thuận lợi: Ứng dụng quản lý giúp học sinh khai báo chính xác địa điểm và nhu cầu, hỗ trợ trực tiếp công tác xếp tuyến xe buýt."),
          createParagraph("- Khó khăn: Khoảng cách phân bố rải rác. Cần khảo sát thêm số lượng học sinh có lộ trình di chuyển chung tuyến đường trục chính."),

          createHeading("8. Những tồn tại, khó khăn"),
          createParagraph("- Vẫn còn một số lớp chưa hoàn thành 100% việc khai báo phương tiện di chuyển trên hệ thống trực tuyến."),
          createParagraph("- Một số học sinh sử dụng phương tiện phân khối lớn cần có xác nhận chặt chẽ hơn từ phụ huynh và lực lượng CSGT."),

          createHeading("9. Kiến nghị, đề xuất"),
          createParagraph("- Yêu cầu các giáo viên chủ nhiệm đôn đốc các em học sinh thuộc nhóm Chưa khai báo tiếp tục cập nhật thông tin trong thời gian sớm nhất."),
          createParagraph("- Cần tổ chức các buổi tuyên truyền chuyên đề về an toàn giao thông cho học sinh sử dụng xe đạp điện, xe máy điện."),

          createHeading("10. Kết luận"),
          createParagraph("Nhìn chung, công tác thu thập dữ liệu đăng ký xe và xe đưa đón đã được thực hiện tương đối tốt. Nhà trường sẽ sử dụng dữ liệu này làm cơ sở vững chắc cho việc cấp thẻ giữ xe thông minh và xếp tuyến xe buýt hợp lý trong năm học mới."),

          new Paragraph({ text: "", spacing: { after: 400 } }),

          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE }, insideHorizontal: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE } },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    children: [new Paragraph({ text: "" })]
                  }),
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    children: [
                      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Buôn Ma Thuột, ngày ... tháng ... năm 2026", font: "Times New Roman", size: 28, italics: true })] }),
                      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "NGƯỜI LẬP BÁO CÁO", font: "Times New Roman", size: 28, bold: true })] }),
                      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "(Ký, ghi rõ họ tên)", font: "Times New Roman", size: 24, italics: true })] }),
                      new Paragraph({ text: "", spacing: { after: 1200 } }),
                      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Ban Giám Hiệu / Ban Tổ Chức", font: "Times New Roman", size: 28, bold: true })] }),
                    ]
                  })
                ]
              })
            ]
          })
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `1-Bao_Cao_Dang_Ky_Phuong_Tien_Di_Chuyen_${Date.now()}.docx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const generateParkingDistributionListWord = async (tickets = [], filterInfo = {}) => {
  const {
    classFilter = 'ALL',
    multiClasses = [],
    gradeFilter = 'ALL',
    vehicleFilter = 'ALL',
    statusFilter = 'ALL',
    packageLabel = 'Tất cả',
    groupByClass = true
  } = filterInfo;

  const filterParts = [];
  if (Array.isArray(multiClasses) && multiClasses.length > 0) {
    filterParts.push(`Các lớp: ${multiClasses.join(', ')}`);
  } else if (classFilter && classFilter !== 'ALL') {
    filterParts.push(`Lớp ${classFilter}`);
  }
  if (gradeFilter && gradeFilter !== 'ALL') filterParts.push(gradeFilter);
  if (vehicleFilter && vehicleFilter !== 'ALL') filterParts.push(`Loại xe: ${vehicleFilter}`);
  if (statusFilter && statusFilter !== 'ALL') {
    const statusMap = {
      active: 'Đang hoạt động',
      expired: 'Đã hết hạn',
      blocked: 'Đã khóa',
      archived: 'Đã lưu trữ'
    };
    filterParts.push(`Trạng thái: ${statusMap[statusFilter] || statusFilter}`);
  }
  if (packageLabel && packageLabel !== 'Tất cả') filterParts.push(`Gói: ${packageLabel}`);

  const filterSubtitle = filterParts.length > 0
    ? `Điều kiện lọc: ${filterParts.join(' | ')} — Tổng số: ${tickets.length} học sinh/xe`
    : `Toàn trường — Tổng số: ${tickets.length} học sinh/xe`;

  const fmtShort = (d) => {
    if (!d) return '';
    const parts = String(d).split('-');
    return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0].slice(-2)}` : d;
  };

  const cellBorder = {
    top: { style: BorderStyle.SINGLE, size: 4, color: "334155" },
    bottom: { style: BorderStyle.SINGLE, size: 4, color: "334155" },
    left: { style: BorderStyle.SINGLE, size: 4, color: "334155" },
    right: { style: BorderStyle.SINGLE, size: 4, color: "334155" },
  };

  const headerCols = [
    { label: "STT", width: 5 },
    { label: "Mã vé", width: 13 },
    { label: "Họ và tên học sinh", width: 20 },
    { label: "Lớp", width: 7 },
    { label: "Biển số / Mã tem", width: 15 },
    { label: "Loại xe & Màu", width: 14 },
    { label: "HSD", width: 10 },
    { label: "Vé", width: 4 },
    { label: "Tem", width: 4 },
    { label: "Ký nhận", width: 8 }
  ];

  const buildDistributionTable = (list) => {
    const headerRow = new TableRow({
      tableHeader: true,
      children: headerCols.map(col => new TableCell({
        width: { size: col.width, type: WidthType.PERCENTAGE },
        verticalAlign: VerticalAlign.CENTER,
        shading: { fill: "E2E8F0" },
        margins: { top: 70, bottom: 70, left: 45, right: 45 },
        borders: cellBorder,
        children: [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text: col.label, font: "Times New Roman", size: 20, bold: true, color: "0F172A" })]
          })
        ]
      }))
    });

    const dataRows = list.map((t, idx) => {
      const cleanColor = (t.vehicle_color || '').replace(/^màu\s+/i, '').trim();
      const vehicleDesc = `${t.vehicle_type || ''}${cleanColor ? ` (${cleanColor})` : ''}`;
      const hsdText = `${fmtShort(t.start_date)}–${fmtShort(t.end_date)}`;

      const cells = [
        { text: String(idx + 1), align: AlignmentType.CENTER, width: 5 },
        { text: t.ticket_code || '', align: AlignmentType.CENTER, width: 13, bold: true },
        { text: t.student_name || '', align: AlignmentType.LEFT, width: 20, bold: true },
        { text: t.student_class || '', align: AlignmentType.CENTER, width: 7, bold: true },
        { text: t.license_plate || t.ticket_code || '', align: AlignmentType.CENTER, width: 15, bold: true },
        { text: vehicleDesc, align: AlignmentType.LEFT, width: 14 },
        { text: hsdText, align: AlignmentType.CENTER, width: 10 },
        { text: "☐", align: AlignmentType.CENTER, width: 4 },
        { text: "☐", align: AlignmentType.CENTER, width: 4 },
        { text: "", align: AlignmentType.CENTER, width: 8 }
      ];

      return new TableRow({
        children: cells.map(c => new TableCell({
          width: { size: c.width, type: WidthType.PERCENTAGE },
          verticalAlign: VerticalAlign.CENTER,
          margins: { top: 60, bottom: 60, left: 45, right: 45 },
          borders: cellBorder,
          children: [
            new Paragraph({
              alignment: c.align,
              children: [new TextRun({ text: c.text, font: "Times New Roman", size: 19, bold: Boolean(c.bold), color: "000000" })]
            })
          ]
        }))
      });
    });

    return new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [headerRow, ...dataRows]
    });
  };

  const buildVehicleSummaryText = (list) => {
    const counts = {};
    list.forEach(item => {
      const vType = String(item.vehicle_type || 'Khác').trim() || 'Khác';
      counts[vType] = (counts[vType] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => `${k}: ${v} xe`)
      .join('  |  ');
  };

  const bodyElements = [];

  if (groupByClass) {
    const grouped = {};
    tickets.forEach(t => {
      const cls = String(t.student_class || 'Chưa xếp lớp').trim();
      if (!grouped[cls]) grouped[cls] = [];
      grouped[cls].push(t);
    });
    const sortedClasses = Object.keys(grouped).sort((a, b) => a.localeCompare(b, 'vi', { numeric: true }));

    sortedClasses.forEach((cls, cIdx) => {
      const clsTickets = grouped[cls];
      const summaryStr = buildVehicleSummaryText(clsTickets);

      bodyElements.push(
        new Paragraph({
          spacing: { before: cIdx === 0 ? 60 : 220, after: 80 },
          children: [
            new TextRun({ text: `${cIdx + 1}. LỚP ${cls} `, font: "Times New Roman", size: 24, bold: true, color: "991B1B" }),
            new TextRun({ text: `(Tổng số: ${clsTickets.length} học sinh/xe)`, font: "Times New Roman", size: 22, bold: true, color: "0F172A" })
          ]
        }),
        buildDistributionTable(clsTickets),
        new Paragraph({
          spacing: { before: 80, after: 40 },
          children: [
            new TextRun({ text: `Thống kê loại xe lớp ${cls} (GVCN theo dõi): `, font: "Times New Roman", size: 20, bold: true, color: "0F172A" }),
            new TextRun({ text: summaryStr, font: "Times New Roman", size: 20, bold: true, color: "0369A1" })
          ]
        }),
        new Paragraph({
          spacing: { after: 120 },
          children: [
            new TextRun({ text: `GVCN lớp ${cls} ký nhận bàn giao vé & tem: .................................................... (Tổng nhận: ${clsTickets.length} vé, ${clsTickets.length} tem)`, font: "Times New Roman", size: 19, italics: true, color: "334155" })
          ]
        })
      );
    });
  } else {
    bodyElements.push(
      buildDistributionTable(tickets),
      new Paragraph({
        spacing: { before: 100, after: 100 },
        children: [
          new TextRun({ text: `Thống kê tổng hợp loại xe: `, font: "Times New Roman", size: 21, bold: true, color: "0F172A" }),
          new TextRun({ text: buildVehicleSummaryText(tickets), font: "Times New Roman", size: 21, bold: true, color: "0369A1" })
        ]
      })
    );
  }

  const today = new Date();
  const dateStr = `Đắk Lắk, ngày ${String(today.getDate()).padStart(2, '0')} tháng ${String(today.getMonth() + 1).padStart(2, '0')} năm ${today.getFullYear()}`;

  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: { orientation: PageOrientation.PORTRAIT },
            margin: { top: 850, bottom: 850, left: 1020, right: 680 }
          }
        },
        children: [
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE }, insideHorizontal: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE } },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 42, type: WidthType.PERCENTAGE },
                    children: [
                      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "SỞ GIÁO DỤC VÀ ĐÀO TẠO ĐẮK LẮK", font: "Times New Roman", size: 22 })] }),
                      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "TRƯỜNG THPT CAO BÁ QUÁT", font: "Times New Roman", size: 24, bold: true })] }),
                      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "──────────────", font: "Times New Roman", size: 20 })] })
                    ]
                  }),
                  new TableCell({
                    width: { size: 58, type: WidthType.PERCENTAGE },
                    children: [
                      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", font: "Times New Roman", size: 24, bold: true })] }),
                      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Độc lập - Tự do - Hạnh phúc", font: "Times New Roman", size: 24, bold: true, underline: {} })] }),
                      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 80 }, children: [new TextRun({ text: dateStr, font: "Times New Roman", size: 22, italics: true })] })
                    ]
                  })
                ]
              })
            ]
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 220, after: 60 },
            children: [new TextRun({ text: "DANH SÁCH BÀN GIAO, PHÁT VÉ XE VÀ TEM DÁN XE HỌC SINH", font: "Times New Roman", size: 28, bold: true })]
          }),
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { after: 180 },
            children: [new TextRun({ text: filterSubtitle, font: "Times New Roman", size: 23, italics: true })]
          }),
          ...bodyElements,
          new Paragraph({ text: "", spacing: { before: 200 } }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            borders: { top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE }, insideHorizontal: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE } },
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    children: [
                      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "NGƯỜI LẬP DANH SÁCH", font: "Times New Roman", size: 24, bold: true })] }),
                      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "(Ký, ghi rõ họ tên)", font: "Times New Roman", size: 21, italics: true })] })
                    ]
                  }),
                  new TableCell({
                    width: { size: 50, type: WidthType.PERCENTAGE },
                    children: [
                      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "XÁC NHẬN CỦA LÃNH ĐẠO NHÀ TRƯỜNG", font: "Times New Roman", size: 24, bold: true })] }),
                      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "(Ký, đóng dấu)", font: "Times New Roman", size: 21, italics: true })] })
                    ]
                  })
                ]
              })
            ]
          })
        ]
      }
    ]
  });

  const safeClass = (Array.isArray(multiClasses) && multiClasses.length > 0)
    ? `Gop_${multiClasses.length}_Lop`
    : (classFilter && classFilter !== 'ALL' ? classFilter.replace(/[^a-zA-Z0-9_-]/g, '') : 'Gop_Cac_Lop');
  const blob = await Packer.toBlob(doc);
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `1-Danh_sach_phat_ve_va_tem_xe_${safeClass}_${Date.now()}.docx`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};
