// 12 Bài thực hành SGK Toán Hình Học Không Gian 11–12 & Công nghệ 12 (Kết nối tri thức)
// Phủ đủ 8 chuyên đề Hình Không Gian + 2 bài Mạch Logic Công nghệ 3D

export const MATHTECH_SAFETY_RULES = [
  ['Xác định rõ hệ trục tọa độ và mặt phẳng đáy trước khi dựng hình', 'Luôn nhận diện đường cao (màu đỏ) và các góc vuông trong không gian để tránh nhìn nhầm phối cảnh 2D.'],
  ['Xoay mô hình 3D ít nhất 2 góc nhìn khác nhau', 'Kiểm tra trực quan quan hệ vuông góc, giao tuyến và thiết diện từ góc nhìn mặt trước và từ trên xuống.'],
  ['Kiểm chứng số liệu tính tay với đồng hồ đo 3D', 'Đối chiếu thể tích V, khoảng cách d và bán kính mặt cầu R với công thức SGK.'],
  ['Tuân thủ an toàn điện áp thấp với bảng mạch số (Công nghệ)', 'Chỉ dùng nguồn DC 5 V chuẩn cho cổng logic, không chập ngõ ra LED xuống đất.']
];

export const MATHTECH_SAFETY_EMERGENCY = [
  ['Nhầm lẫn góc nhìn không gian khi trình chiếu', 'Bấm nút "Góc nhìn mặc định" (biểu tượng xoay lại) ở góc phải khung 3D để đưa hình về phối cảnh chuẩn.'],
  ['Bật/tắt quá nhiều lớp hình gây rối mắt', 'Tắt bớt lớp Cầu ngoại tiếp hoặc Khung dây để tập trung quan sát từng yếu tố (đường cao, thiết diện).']
];

export const MATHTECH_SAFETY_QUIZ = [
  { q: 'Để xác định khoảng cách từ một điểm đến một mặt phẳng trong không gian, ta cần dựng:', o: ['Đoạn thẳng kẻ từ điểm đó vuông góc với mặt phẳng', 'Đoạn nối điểm đó với một đỉnh bất kì', 'Đoạn song song với mặt phẳng'], w: 'Khoảng cách là độ dài đường vuông góc ngắn nhất.' },
  { q: 'Trong hệ tọa độ không gian Oxyz theo SGK Việt Nam, ba trục Ox, Oy, Oz đôi một:', o: ['Vuông góc với nhau từng đôi một', 'Song song với nhau', 'Tạo với nhau góc 60°'], w: 'Oxyz là hệ trục tọa độ Đề-các vuông góc.' },
  { q: 'Thiết diện của một khối đa diện khi cắt bởi một mặt phẳng là:', o: ['Đa giác giao giữa mặt phẳng cắt và khối đa diện đó', 'Một điểm duy nhất', 'Chu vi đáy của khối đa diện'], w: 'Thiết diện được tạo bởi các đoạn giao tuyến khép kín trên các mặt khối.' },
  { q: 'Khi lắp mạch cổng Logic số trong phòng Công nghệ, mức logic 1 và 0 tương ứng với:', o: ['Trạng thái BẬT (có điện áp cao / LED sáng) và TẮT (0 V / LED tắt)', 'Hai màu dây khác nhau', 'Hai kích thước bóng đèn'], w: 'Mạch số hoạt động theo hệ nhị phân 0 và 1.' },
  { q: 'Mặt cầu ngoại tiếp một khối đa diện là mặt cầu:', o: ['Đi qua tất cả các đỉnh của khối đa diện đó', 'Nằm hoàn toàn bên trong khối đa diện', 'Chỉ đi qua 1 đỉnh'], w: 'Mọi đỉnh của khối đa diện đều cách tâm mặt cầu đúng bằng bán kính R.' }
];

export const MATHTECH_TEXTBOOK_LABS = [
  // ================= LỚP 11: HÌNH HỌC KHÔNG GIAN (4 bài) =================
  {
    id: 'hh11-chop-deu', lop: 11, ch: '11-1', chName: 'Lớp 11 — Quan hệ vuông góc, Góc, Khoảng cách & Thiết diện', bai: 'Bài 27', tr: 62,
    ten: 'Hình chóp tứ giác đều S.ABCD & Thiết diện song song đáy',
    muc: 'Trực quan hóa đường cao SO, trung đoạn SM, góc mặt bên α và thiết diện hình vuông song song đáy.',
    dc: 'Mô hình 3D Chóp tứ giác đều S.ABCD, mặt phẳng cắt song song đáy, mặt cầu ngoại tiếp.',
    sceneType: 'pyramid_regular',
    initParams: { baseA: 2.4, heightH: 2.4, sectionRatio: 0.5, showSection: false, showCircumSphere: false, showWireframe: true },
    pt: ['V = (1/3)·a²·h  |  SM = √(h² + (a/2)²)', 'Thiết diện song song đáy tỉ lệ k: S_td = a²·(1 − k)²'],
    pre: { q: 'Mặt phẳng song song đáy đi qua trung điểm đường cao (k = 0,5) cắt khối chóp theo thiết diện có diện tích bằng bao nhiêu lần diện tích đáy?', o: ['Bằng 1/4 diện tích đáy', 'Bằng 1/2 diện tích đáy', 'Bằng 1/3 diện tích đáy'] },
    hazards: ['toan'], safetyRule: 'Quan sát đường cao SO (đỏ) và trung đoạn SM (xanh lục) vuông góc với cạnh đáy.',
    sq: { q: 'Chân đường cao hạ từ đỉnh S của hình chóp tứ giác đều S.ABCD rơi vào vị trí nào?', o: ['Tâm O (giao điểm hai đường chéo) của hình vuông đáy', 'Đỉnh A của đáy', 'Trung điểm cạnh AB'], w: 'Hình chóp đều có chân đường cao trùng với tâm đa giác đáy.' },
    steps: [
      { id: 's1', tx: 'Dựng khối chóp tứ giác đều S.ABCD (a = 2.4, h = 2.4) với đường cao SO & trung đoạn SM', toolLabel: 'Dựng chóp S.ABCD', toolIcon: '🔺', applyParams: { baseA: 2.4, heightH: 2.4, showSection: false, showCircumSphere: false }, subtitle: 'Đường cao SO (đỏ) vuông góc đáy tại tâm O; góc giữa mặt bên và đáy là góc SMO.' },
      { id: 's2', tx: 'Cắt mặt phẳng thiết diện song song đáy ở trung điểm chiều cao (k = 0.5)', toolLabel: 'Cắt thiết diện k=0.5', toolIcon: '✂️', applyParams: { baseA: 2.4, heightH: 2.4, sectionRatio: 0.5, showSection: true }, subtitle: 'Thiết diện là hình vuông màu vàng có diện tích đúng bằng 1/4 diện tích đáy!' },
      { id: 's3', tx: 'Tăng chiều cao h = 3.4 và bật Mặt cầu ngoại tiếp đi qua 5 đỉnh S, A, B, C, D', toolLabel: 'Bật Cầu ngoại tiếp', toolIcon: '🔮', applyParams: { baseA: 2.4, heightH: 3.4, sectionRatio: 0.5, showSection: true, showCircumSphere: true }, subtitle: 'Mặt cầu ngoại tiếp màu tím đi qua cả 5 đỉnh với bán kính R = SA² / (2h).' }
    ],
    obs: [['Khi cắt khối chóp đều bằng mặt phẳng song song đáy tại k = 0.5', ['Thiết diện là hình vuông đồng dạng với đáy, diện tích bằng 1/4 đáy', 'Thiết diện là tam giác', 'Diện tích bằng 1/2 đáy']]],
    q: [
      { q: 'Hình chóp tứ giác đều cạnh đáy a = 3, chiều cao h = 4 có thể tích V bằng:', o: ['12', '36', '18'], w: 'V = (1/3)·3²·4 = 12.' }
    ],
    don: 'Lưu số liệu thể tích, góc và bán kính mặt cầu vào vở.'
  },
  {
    id: 'hh11-chop-sa-vuong', lop: 11, ch: '11-1', chName: 'Lớp 11 — Quan hệ vuông góc, Góc, Khoảng cách & Thiết diện', bai: 'Bài 26', tr: 56,
    ten: 'Chóp S.ABCD có SA ⊥ (ABCD) & Khoảng cách d(A, (SBC))',
    muc: 'Chứng minh trực quan 3D cách dựng đoạn AH ⊥ SB chính là khoảng cách từ A đến mặt phẳng (SBC).',
    dc: 'Mô hình 3D Chóp S.ABCD có SA ⊥ đáy, mặt phẳng (SBC) và đoạn vuông góc AH.',
    sceneType: 'pyramid_sa_perp',
    initParams: { baseA: 2.4, heightH: 2.4, showSection: false, showWireframe: true },
    pt: ['BC ⊥ (SAB) ⇒ (SBC) ⊥ (SAB) theo giao tuyến SB', 'Kẻ AH ⊥ SB ⇒ AH ⊥ (SBC) ⇒ d(A,(SBC)) = (SA·AB) / √(SA² + AB²)'],
    pre: { q: 'Trong hình chóp S.ABCD đáy hình vuông, SA ⊥ (ABCD), đoạn thẳng kẻ từ A vuông góc với mặt phẳng (SBC) là:', o: ['Đường cao AH của tam giác vuông SAB (AH ⊥ SB)', 'Đoạn AB', 'Đoạn AC'] },
    hazards: ['toan'], safetyRule: 'Xoay mô hình sang mặt bên SAB để nhìn rõ tam giác vuông SAB và đường cao AH màu vàng.',
    sq: { q: 'Vì sao BC vuông góc với mặt phẳng (SAB)?', o: ['Vì BC ⊥ AB (đáy vuông) và BC ⊥ SA (do SA ⊥ đáy)', 'Vì BC song song SA', 'Vì tam giác SBC đều'], w: 'Đường thẳng vuông góc với hai đường cắt nhau nằm trong mặt phẳng thì vuông góc với mặt phẳng đó.' },
    steps: [
      { id: 's1', tx: 'Dựng hình chóp S.ABCD với cạnh bên SA vuông góc đáy (a = 2.4, h = 2.4)', toolLabel: 'Dựng SA ⊥ đáy', toolIcon: '📐', applyParams: { baseA: 2.4, heightH: 2.4, showSection: false }, subtitle: 'Cạnh SA (đỏ) thẳng đứng vuông góc với đáy hình vuông ABCD.' },
      { id: 's2', tx: 'Tô sáng mặt phẳng bên (SBC) và kiểm chứng đoạn AH (vàng) vuông góc (SBC)', toolLabel: 'Hiện mặt (SBC) & AH', toolIcon: '✨', applyParams: { baseA: 2.4, heightH: 2.4, showSection: true }, subtitle: 'Đoạn AH (màu vàng) vuông góc với SB chính là khoảng cách d(A, (SBC)) = 1.70!' },
      { id: 's3', tx: 'Tăng SA = 3.2, AB = 2.4 (tỉ lệ 3-4-5) để thấy SB = 4.0 và d(A,(SBC)) = 1.92', toolLabel: 'Thử bộ số h=3.2, a=2.4', toolIcon: '🎯', applyParams: { baseA: 2.4, heightH: 3.2, showSection: true }, subtitle: 'Kiểm chứng chính xác hệ thức lượng: 1/AH² = 1/SA² + 1/AB².' }
    ],
    obs: [['Vị trí chân đường vuông góc H hạ từ A xuống mặt phẳng (SBC)', ['H nằm trên cạnh SB sao cho AH ⊥ SB', 'H trùng đỉnh C', 'H là tâm hình vuông đáy']]],
    q: [
      { q: 'Cho hình vuông đáy cạnh a = 3, SA = 4 vuông góc đáy. Khoảng cách d(A, (SBC)) bằng:', o: ['2,4', '3,0', '5,0'], w: 'd = (3 × 4) / √(3² + 4²) = 12 / 5 = 2,4.' }
    ],
    don: 'Ghi nhớ bài toán mẫu dựng khoảng cách từ chân đường cao đến mặt bên.'
  },
  {
    id: 'hh11-lang-tru', lop: 11, ch: '11-1', chName: 'Lớp 11 — Quan hệ vuông góc, Góc, Khoảng cách & Thiết diện', bai: 'Bài 27', tr: 64,
    ten: 'Lăng trụ đứng tam giác đều & Thiết diện chéo (A′BC)',
    muc: 'Khảo sát lăng trụ đứng ABC.A′B′C′, thiết diện tam giác cân (A′BC) và mặt cầu ngoại tiếp 6 đỉnh.',
    dc: 'Mô hình 3D Lăng trụ đứng tam giác đều, mặt cắt (A′BC), mặt cầu ngoại tiếp.',
    sceneType: 'prism_tri',
    initParams: { baseA: 2.4, heightH: 2.6, showSection: false, showCircumSphere: false, showWireframe: true },
    pt: ['V = S_đáy · h = (a²√3 / 4) · h', 'R_ngoại tiếp = √(R_đáy² + (h/2)²)'],
    pre: { q: 'Thiết diện (A′BC) cắt qua đỉnh trên A′ và cạnh đáy BC của lăng trụ đứng tam giác đều là hình gì?', o: ['Tam giác cân tại A′', 'Hình chữ nhật', 'Tam giác vuông tại B'] },
    hazards: ['toan'], safetyRule: 'Xoay mô hình nhìn thẳng góc giữa thiết diện (A′BC) và mặt đáy (ABC).',
    sq: { q: 'Các mặt bên của hình lăng trụ đứng luôn là hình gì?', o: ['Hình chữ nhật', 'Hình bình hành không vuông', 'Hình thang'], w: 'Vì cạnh bên vuông góc với mặt đáy.' },
    steps: [
      { id: 's1', tx: 'Dựng lăng trụ đứng tam giác đều cạnh đáy a = 2.4, chiều cao h = 2.6', toolLabel: 'Dựng Lăng trụ đứng', toolIcon: '🏛️', applyParams: { baseA: 2.4, heightH: 2.6, showSection: false, showCircumSphere: false }, subtitle: 'Hai đáy là tam giác đều song song, cạnh bên AA′ vuông góc đáy.' },
      { id: 's2', tx: 'Cắt mặt phẳng thiết diện chéo (A′BC) và đo góc nhị diện với mặt đáy', toolLabel: 'Cắt thiết diện (A′BC)', toolIcon: '✂️', applyParams: { baseA: 2.4, heightH: 2.6, showSection: true, showCircumSphere: false }, subtitle: 'Thiết diện (A′BC) là tam giác cân màu vàng nghiêng một góc xác định so với đáy.' },
      { id: 's3', tx: 'Bật Mặt cầu ngoại tiếp đi qua đủ 6 đỉnh A, B, C, A′, B′, C′', toolLabel: 'Bật Cầu ngoại tiếp', toolIcon: '🔮', applyParams: { baseA: 2.4, heightH: 2.6, showSection: true, showCircumSphere: true }, subtitle: 'Tâm mặt cầu ngoại tiếp là trung điểm đoạn nối 2 tâm đáy.' }
    ],
    obs: [['Tâm mặt cầu ngoại tiếp hình lăng trụ đứng tam giác đều nằm ở đâu?', ['Trung điểm trục nối hai tâm đường tròn ngoại tiếp hai đáy', 'Tại đỉnh A', 'Tại trọng tâm tam giác đáy dưới']]],
    q: [
      { q: 'Diện tích tam giác đều cạnh a bằng:', o: ['(a²√3) / 4', '(a²√2) / 2', 'a² / 2'], w: 'Công thức cơ bản cần thuộc lòng cho mọi bài toán lăng trụ tam giác đều.' }
    ],
    don: 'Hoàn tất ghi chú công thức lăng trụ đứng.'
  },
  {
    id: 'hh11-hinh-hop', lop: 11, ch: '11-1', chName: 'Lớp 11 — Quan hệ vuông góc, Góc, Khoảng cách & Thiết diện', bai: 'Bài 27', tr: 66,
    ten: 'Hình hộp chữ nhật, Đường chéo không gian & Mặt cầu ngoại tiếp',
    muc: 'Trực quan hóa đường chéo không gian AC′, mặt phẳng chéo (ACC′A′) và mặt cầu ngoại tiếp R = D/2.',
    dc: 'Mô hình 3D Hình hộp chữ nhật thay đổi 3 kích thước (a, b, h).',
    sceneType: 'cube_box',
    initParams: { baseA: 2.4, baseB: 1.8, heightH: 2.2, showSection: false, showCircumSphere: false, showWireframe: true },
    pt: ['V = a · b · h  |  Đường chéo D = √(a² + b² + h²)', 'R_ngoại tiếp = D / 2'],
    pre: { q: 'Hình hộp chữ nhật có 3 kích thước 3, 4 và 12 có đường chéo không gian D bằng:', o: ['13', '19', '5'] },
    hazards: ['toan'], safetyRule: 'Bật mặt phẳng chéo (ACC′A′) để thấy tam giác vuông ACC′.',
    sq: { q: 'Góc giữa đường chéo không gian AC′ và mặt đáy (ABCD) là góc nào?', o: ['Góc C′AC', 'Góc C′AB', 'Góc 90°'], w: 'Vì C′C ⊥ (ABCD) nên AC là hình chiếu của AC′ lên đáy.' },
    steps: [
      { id: 's1', tx: 'Quan sát đường chéo không gian AC′ (màu vàng) và hình chiếu AC (màu xanh)', toolLabel: 'Dựng Hình hộp', toolIcon: '📦', applyParams: { baseA: 2.4, baseB: 1.8, heightH: 2.2, showSection: false, showCircumSphere: false }, subtitle: 'Đường chéo AC′ là cạnh huyền của tam giác vuông ACC′.' },
      { id: 's2', tx: 'Bật mặt phẳng chéo (ACC′A′) và Mặt cầu ngoại tiếp tâm tại trung điểm AC′', toolLabel: 'Mặt chéo + Cầu', toolIcon: '🔮', applyParams: { baseA: 2.4, baseB: 1.8, heightH: 2.2, showSection: true, showCircumSphere: true }, subtitle: 'Mặt cầu ngoại tiếp nhận đường chéo không gian AC′ làm đường kính!' }
    ],
    obs: [['Quan hệ giữa đường kính mặt cầu ngoại tiếp và đường chéo hình hộp chữ nhật', ['Đường kính mặt cầu bằng đúng đường chéo không gian D = √(a² + b² + h²)', 'Bán kính bằng D', 'Bán kính bằng a']]],
    q: [
      { q: 'Hình lập phương cạnh a có bán kính mặt cầu ngoại tiếp R bằng:', o: ['(a√3) / 2', 'a√3', 'a / 2'], w: 'Đường chéo lập phương là a√3 ⇒ R = (a√3)/2.' }
    ],
    don: 'Ghi công thức đường chéo và bán kính mặt cầu ngoại tiếp.'
  },

  // ================= LỚP 12: KHỐI TRÒN XOAY, MẶT CẦU & OXYZ (6 bài) =================
  {
    id: 'hh12-khoi-non', lop: 12, ch: '12-1', chName: 'Lớp 12 — Khối tròn xoay & Mặt cầu', bai: 'Chuyên đề Tròn xoay', tr: 28,
    ten: 'Khối Nón tròn xoay & Thiết diện qua trục',
    muc: 'Khảo sát trục quay h, bán kính đáy R, đường sinh l và thiết diện qua trục (tam giác cân).',
    dc: 'Mô hình 3D Khối Nón tròn xoay, mặt phẳng cắt qua trục phát sáng.',
    sceneType: 'cone_rot',
    initParams: { radiusR: 1.5, heightH: 2.0, showSection: false, showWireframe: true },
    pt: ['l = √(R² + h²)  |  Sxq = πRl  |  V = (1/3)πR²h', 'Thiết diện qua trục: S = R · h'],
    pre: { q: 'Khi cắt hình nón bởi mặt phẳng đi qua trục, thiết diện thu được luôn là hình gì?', o: ['Tam giác cân có đáy 2R và cạnh bên bằng đường sinh l', 'Hình tròn', 'Hình chữ nhật'] },
    hazards: ['toan'], safetyRule: 'Quan sát tam giác vuông tạo bởi h (đỏ), R (xanh) và đường sinh l (vàng).',
    sq: { q: 'Hình nón có bán kính R = 3 và chiều cao h = 4 có đường sinh l bằng:', o: ['5', '7', '12'], w: 'l = √(3² + 4²) = 5.' },
    steps: [
      { id: 's1', tx: 'Dựng hình nón R = 1.5, h = 2.0 (tam giác vuông 3-4-5 → đường sinh l = 2.5)', toolLabel: 'Dựng Khối Nón', toolIcon: '🔺', applyParams: { radiusR: 1.5, heightH: 2.0, showSection: false }, subtitle: 'Đường cao h (đỏ), bán kính R (xanh) và đường sinh l (vàng) tạo tam giác vuông.' },
      { id: 's2', tx: 'Bật Thiết diện qua trục (tam giác cân phát sáng màu vàng, S = R·h)', toolLabel: 'Cắt Thiết diện trục', toolIcon: '✂️', applyParams: { radiusR: 1.5, heightH: 2.0, showSection: true }, subtitle: 'Thiết diện qua trục là tam giác cân có diện tích S = 1.5 × 2.0 = 3.0!' },
      { id: 's3', tx: 'Chỉnh R = 2.0, h = 2.0 để thiết diện qua trục trở thành tam giác vuông cân (góc ở đỉnh 90°)', toolLabel: 'Góc ở đỉnh 90°', toolIcon: '📐', applyParams: { radiusR: 2.0, heightH: 2.0, showSection: true }, subtitle: 'Khi R = h, góc ở đỉnh bằng đúng 90° — tam giác thiết diện vuông cân!' }
    ],
    obs: [['Khi R = h, thiết diện qua trục của hình nón là:', ['Tam giác vuông cân tại đỉnh S (góc ở đỉnh 90°)', 'Tam giác đều', 'Hình vuông']]],
    q: [
      { q: 'Thể tích khối nón có bán kính R và chiều cao h là:', o: ['(1/3)πR²h', 'πR²h', 'πRl'], w: 'Thể tích khối nón bằng 1/3 thể tích khối trụ cùng đáy và chiều cao.' }
    ],
    don: 'Lưu bộ công thức Sxq, Stp, V khối nón.'
  },
  {
    id: 'hh12-khoi-tru', lop: 12, ch: '12-1', chName: 'Lớp 12 — Khối tròn xoay & Mặt cầu', bai: 'Chuyên đề Tròn xoay', tr: 34,
    ten: 'Khối Trụ tròn xoay & Thiết diện song song trục',
    muc: 'Khảo sát sự thay đổi bề rộng thiết diện hình chữ nhật w = 2√(R² − d²) khi dịch chuyển mặt phẳng cắt song song trục.',
    dc: 'Mô hình 3D Khối Trụ tròn xoay, mặt phẳng cắt song song trục OO′.',
    sceneType: 'cylinder_rot',
    initParams: { radiusR: 1.6, heightH: 2.8, planeDist: 1.2, showSection: true, showWireframe: true },
    pt: ['Sxq = 2πRh  |  V = πR²h', 'Thiết diện // trục cách trục đoạn d: w = 2√(R² − d²), S_td = w · h'],
    pre: { q: 'Khi kéo mặt phẳng cắt song song trục tiến gần về trục OO′ (giảm d về 0), diện tích thiết diện hình chữ nhật sẽ:', o: ['Tăng lên đạt cực đại bằng 2R·h (thiết diện qua trục)', 'Giảm dần về 0', 'Không thay đổi'] },
    hazards: ['toan'], safetyRule: 'Quan sát đoạn màu xanh nối từ trục OO′ vuông góc với mặt cắt chính là khoảng cách d.',
    sq: { q: 'Thiết diện của hình trụ cắt bởi mặt phẳng song song với trục luôn là hình gì?', o: ['Hình chữ nhật (hoặc hình vuông)', 'Hình tròn', 'Hình tam giác'], w: 'Hai cạnh song song trục đều bằng chiều cao h.' },
    steps: [
      { id: 's1', tx: 'Cắt hình trụ R = 1.6 ở xa trục (d = 1.2) → thiết diện hẹp', toolLabel: 'Cắt xa trục d = 1.2', toolIcon: '✂️', applyParams: { radiusR: 1.6, heightH: 2.8, planeDist: 1.2, showSection: true }, subtitle: 'Khi d = 1.2 gần mép trụ, bề rộng cắt chỉ w = 2.12.' },
      { id: 's2', tx: 'Đưa mặt cắt đi qua đúng trục (d = 0) → thiết diện rộng cực đại w = 2R = 3.2', toolLabel: 'Cắt qua trục d = 0', toolIcon: '🎯', applyParams: { radiusR: 1.6, heightH: 2.8, planeDist: 0, showSection: true }, subtitle: 'Tại d = 0, mặt cắt đi qua trục cho hình chữ nhật lớn nhất rộng 2R = 3.2!' }
    ],
    obs: [['Khi giảm khoảng cách d từ 1.2 về 0', ['Bề rộng hình chữ nhật thiết diện mở rộng tối đa bằng đường kính 2R', 'Thiết diện biến mất', 'Thiết diện thành hình tròn']]],
    q: [
      { q: 'Hình trụ bán kính R = 5, chiều cao h = 4 bị cắt bởi mặt phẳng // trục cách trục d = 3. Diện tích thiết diện là:', o: ['32', '16', '40'], w: 'w = 2√(5² - 3²) = 8 ⇒ S = 8 × 4 = 32.' }
    ],
    don: 'Ghi công thức thiết diện song song trục.'
  },
  {
    id: 'hh12-mat-cau-mp', lop: 12, ch: '12-1', chName: 'Lớp 12 — Khối tròn xoay & Mặt cầu', bai: 'Bài 17', tr: 84,
    ten: 'Vị trí tương đối giữa Mặt cầu & Mặt phẳng (P)',
    muc: 'Trực quan hóa 3 vị trí tương đối theo khoảng cách d(O, (P)): Cắt nhau (d < R), Tiếp xúc (d = R), Không cắt (d > R).',
    dc: 'Mô hình 3D Mặt cầu tâm O bán kính R = 1.6 và Mặt phẳng di động (P).',
    sceneType: 'sphere_section',
    initParams: { radiusR: 1.6, planeDist: 0.0, showWireframe: true },
    pt: ['S = 4πR²  |  V = (4/3)πR³', 'd < R: Giao tuyến là đường tròn bán kính r = √(R² − d²)'],
    pre: { q: 'Khi mặt phẳng (P) đi qua tâm O của mặt cầu (d = 0), đường tròn giao tuyến có bán kính bằng:', o: ['Đúng bằng bán kính R của mặt cầu (đường tròn lớn)', 'Bằng R / 2', 'Bằng 0'] },
    hazards: ['toan'], safetyRule: 'Theo dõi vòng tròn phát sáng màu vàng khi dịch chuyển mặt phẳng (P).',
    sq: { q: 'Điều kiện để mặt phẳng (P) tiếp xúc với mặt cầu tâm O bán kính R là:', o: ['d(O, (P)) = R', 'd(O, (P)) < R', 'd(O, (P)) > R'], w: 'Khi d = R, mặt phẳng và mặt cầu chỉ có đúng 1 điểm chung (tiếp điểm).' },
    steps: [
      { id: 's1', tx: 'Đặt d = 0 (mặt phẳng qua tâm O) → thu được Đường tròn lớn r = R = 1.6', toolLabel: 'Qua tâm d = 0', toolIcon: '⭕', applyParams: { radiusR: 1.6, planeDist: 0 }, subtitle: 'Tại d = 0, mặt phẳng cắt mặt cầu theo đường tròn lớn bán kính r = R.' },
      { id: 's2', tx: 'Nâng mặt phẳng lên d = 1.0 (< R) → đường tròn giao tuyến thu nhỏ r = √(R² − d²)', toolLabel: 'Cắt tại d = 1.0', toolIcon: '✂️', applyParams: { radiusR: 1.6, planeDist: 1.0 }, subtitle: 'Tại d = 1.0 < 1.6, đường tròn giao tuyến màu vàng có bán kính r = 1.25.' },
      { id: 's3', tx: 'Nâng mặt phẳng lên đúng d = R = 1.6 → vị trí Tiếp xúc mặt cầu!', toolLabel: 'Tiếp xúc d = R', toolIcon: '🎯', applyParams: { radiusR: 1.6, planeDist: 1.6 }, subtitle: 'Khi d = R = 1.6, mặt phẳng (P) là tiếp diện tiếp xúc mặt cầu tại 1 điểm!' },
      { id: 's4', tx: 'Nâng lên d = 2.1 (> R) → Mặt phẳng không cắt mặt cầu', toolLabel: 'Không cắt d = 2.1', toolIcon: '⬆️', applyParams: { radiusR: 1.6, planeDist: 2.1 }, subtitle: 'Khi d > R, mặt phẳng và mặt cầu không có điểm chung nào.' }
    ],
    obs: [['Ba vị trí tương đối giữa mặt cầu (O; R) và mặt phẳng (P)', ['d < R: cắt theo đường tròn r = √(R²-d²); d = R: tiếp xúc; d > R: không cắt', 'Luôn cắt nhau ở mọi d', 'Chỉ cắt khi d > R']]],
    q: [
      { q: 'Mặt cầu bán kính R = 5 bị cắt bởi mặt phẳng (P) cách tâm d = 3. Diện tích hình tròn thiết diện là:', o: ['16π', '9π', '25π'], w: 'r = √(5² - 3²) = 4 ⇒ S = πr² = 16π.' }
    ],
    don: 'Ghi nhớ 3 trường hợp vị trí tương đối Mặt cầu – Mặt phẳng.'
  },
  {
    id: 'hh12-cau-ngoai-tiep', lop: 12, ch: '12-1', chName: 'Lớp 12 — Khối tròn xoay & Mặt cầu', bai: 'Chuyên đề Mặt cầu', tr: 88,
    ten: 'Mặt cầu ngoại tiếp Khối Chóp đều',
    muc: 'Kiểm chứng sự thay đổi của bán kính mặt cầu ngoại tiếp R = SA² / (2h) khi thay đổi chiều cao h.',
    dc: 'Mô hình 3D Chóp tứ giác đều kèm Mặt cầu ngoại tiếp trong suốt.',
    sceneType: 'pyramid_regular',
    initParams: { baseA: 2.4, heightH: 1.6, showSection: false, showCircumSphere: true, showWireframe: true },
    pt: ['R = SA² / (2h) = (h² + R_đáy²) / (2h)'],
    pre: { q: 'Trục đường tròn ngoại tiếp mặt đáy của khối chóp đều chính là đường thẳng nào?', o: ['Đường cao SO đi qua tâm đáy O', 'Cạnh bên SA', 'Cạnh đáy AB'] },
    hazards: ['toan'], safetyRule: 'Xoay mô hình để xác nhận cả 5 đỉnh S, A, B, C, D đều nằm trên mặt cầu tím.',
    sq: { q: 'Tâm mặt cầu ngoại tiếp hình chóp đều luôn nằm trên đường nào?', o: ['Đường thẳng chứa đường cao SO', 'Cạnh đáy AB', 'Đường chéo mặt bên'], w: 'Mọi điểm trên trục SO đều cách đều 4 đỉnh đáy A, B, C, D.' },
    steps: [
      { id: 's1', tx: 'Khảo sát khối chóp thấp h = 1.6 (tâm mặt cầu nằm phía dưới mặt đáy)', toolLabel: 'Chóp thấp h = 1.6', toolIcon: '🔮', applyParams: { baseA: 2.4, heightH: 1.6, showCircumSphere: true, showSection: false }, subtitle: 'Khi chóp thấp, tâm mặt cầu ngoại tiếp rơi xuống dưới mặt đáy!' },
      { id: 's2', tx: 'Nâng chiều cao lên h = 3.2 (tâm mặt cầu di chuyển vào trong khối chóp)', toolLabel: 'Chóp cao h = 3.2', toolIcon: '⬆️', applyParams: { baseA: 2.4, heightH: 3.2, showCircumSphere: true, showSection: false }, subtitle: 'Khi chóp cao lên, tâm mặt cầu tiến vào bên trong đoạn SO.' }
    ],
    obs: [['Vị trí tâm mặt cầu ngoại tiếp khối chóp đều S.ABCD', ['Luôn nằm trên đường thẳng SO (có thể nằm trong hoặc ngoài khối chóp tùy tỉ lệ h/a)', 'Luôn trùng đỉnh S', 'Luôn trùng tâm O']]],
    q: [
      { q: 'Công thức tính nhanh bán kính mặt cầu ngoại tiếp khối chóp đều có cạnh bên b và đường cao h là:', o: ['R = b² / (2h)', 'R = h / 2', 'R = b / 2'], w: 'Áp dụng tam giác đồng dạng trong thiết diện trục.' }
    ],
    don: 'Lưu công thức tính nhanh bán kính mặt cầu ngoại tiếp.'
  },
  {
    id: 'hh12-oxyz-vo-huong', lop: 12, ch: '12-2', chName: 'Lớp 12 — Hình học Giải tích Không gian Oxyz', bai: 'Bài 7', tr: 58,
    ten: 'Hệ tọa độ Oxyz: Biểu diễn Vectơ & Tích vô hướng',
    muc: 'Biểu diễn vectơ u, v trên 3 trục Ox, Oy, Oz, tính tích vô hướng u·v và nhận biết điều kiện vuông góc.',
    dc: 'Hệ trục tọa độ không gian 3D Oxyz (Ox đỏ, Oy lục, Oz lam).',
    sceneType: 'oxyz_vector',
    initParams: { ux: 2, uy: 1, uz: 0, vx: 1, vy: 2, vz: 0 },
    pt: ['u · v = ux·vx + uy·vy + uz·vz', 'cos(u, v) = (u · v) / (|u|·|v|)  |  u ⊥ v ⇔ u · v = 0'],
    pre: { q: 'Hai vectơ u(2, 0, 0) và v(0, 2, 1) có tích vô hướng bằng 0 nên góc giữa chúng bằng:', o: ['90° (Vuông góc)', '0° (Cùng hướng)', '45°'] },
    hazards: ['toan'], safetyRule: 'Ghi nhớ màu chuẩn 3 trục: Ox (Đỏ), Oy (Xanh lục), Oz (Xanh dương hướng lên).',
    sq: { q: 'Tích vô hướng của hai vectơ u(1, 2, 3) và v(2, −1, 0) bằng:', o: ['0', '5', '3'], w: '1·2 + 2·(−1) + 3·0 = 2 − 2 + 0 = 0.' },
    steps: [
      { id: 's1', tx: 'Biểu diễn u(2, 1, 0) và v(1, 2, 0) tạo góc nhọn (u·v = 4 > 0)', toolLabel: 'Góc nhọn (u·v > 0)', toolIcon: '📐', applyParams: { ux: 2, uy: 1, uz: 0, vx: 1, vy: 2, vz: 0 }, subtitle: 'Khi tích vô hướng dương (u·v = 4), góc giữa hai vectơ là góc nhọn (~36.9°).' },
      { id: 's2', tx: 'Đặt u(2, 0, 0) và v(0, 2, 1) để kiểm chứng u ⊥ v (u·v = 0, góc đúng 90°)', toolLabel: 'Vuông góc (90°)', toolIcon: '⊥', applyParams: { ux: 2, uy: 0, uz: 0, vx: 0, vy: 2, vz: 1 }, subtitle: 'u·v = 0 ⇒ hai vectơ vuông góc nhau chính xác 90°!' },
      { id: 's3', tx: 'Đặt v(−2, 1, 0) để quan sát góc tù (u·v < 0)', toolLabel: 'Góc tù (u·v < 0)', toolIcon: '↔️', applyParams: { ux: 2, uy: 0, uz: 0, vx: -2, vy: 1, vz: 0 }, subtitle: 'Khi u·v = -4 < 0, góc giữa hai vectơ là góc tù (153.4°).' }
    ],
    obs: [['Dấu của tích vô hướng u·v cho biết tính chất góc giữa hai vectơ', ['u·v > 0: góc nhọn; u·v = 0: vuông góc 90°; u·v < 0: góc tù', 'Luôn là góc nhọn', 'Không liên quan đến góc']]],
    q: [
      { q: 'Độ dài của vectơ u(3, 4, 0) trong không gian Oxyz là:', o: ['5', '7', '12'], w: '|u| = √(3² + 4² + 0²) = 5.' }
    ],
    don: 'Ghi nhớ công thức tích vô hướng và góc trong Oxyz.'
  },
  {
    id: 'hh12-oxyz-co-huong', lop: 12, ch: '12-2', chName: 'Lớp 12 — Hình học Giải tích Không gian Oxyz', bai: 'Bài 14', tr: 74,
    ten: 'Tích có hướng [u, v] & Vectơ pháp tuyến mặt phẳng',
    muc: 'Trực quan hóa vectơ tích có hướng n = [u, v] màu tím vuông góc mặt phẳng (u, v) và diện tích hình bình hành.',
    dc: 'Hệ trục 3D Oxyz hiển thị vectơ u, v, hình bình hành và vectơ pháp tuyến [u, v].',
    sceneType: 'oxyz_vector',
    initParams: { ux: 2, uy: 0, uz: 0, vx: 0, vy: 2, vz: 0 },
    pt: ['[u, v] = (uy·vz − uz·vy ; uz·vx − ux·vz ; ux·vy − uy·vx)', '[u, v] ⊥ u và [u, v] ⊥ v  |  S_hình bình hành = |[u, v]|'],
    pre: { q: 'Nếu u nằm trên trục Ox và v nằm trên trục Oy thì vectơ tích có hướng [u, v] có phương trùng với trục nào?', o: ['Trục Oz (vuông góc mặt phẳng Oxy)', 'Trục Ox', 'Trục Oy'] },
    hazards: ['toan'], safetyRule: 'Quan sát vectơ màu tím dựng đứng vuông góc với hình bình hành màu xanh.',
    sq: { q: 'Ứng dụng quan trọng nhất của tích có hướng [u, v] khi viết phương trình mặt phẳng (P) là:', o: ['Tìm vectơ pháp tuyến n của mặt phẳng có cặp vectơ chỉ phương u, v', 'Tính chu vi hình tròn', 'Tìm trung điểm đoạn thẳng'], w: 'n = [u, v] vuông góc với cả u và v nên là vectơ pháp tuyến của (P).' },
    steps: [
      { id: 's1', tx: 'Đặt u(2, 0, 0) trên Ox và v(0, 2, 0) trên Oy → [u, v] = (0, 0, 4) hướng thẳng lên trục Oz!', toolLabel: 'u trên Ox, v trên Oy', toolIcon: '⬆️', applyParams: { ux: 2, uy: 0, uz: 0, vx: 0, vy: 2, vz: 0 }, subtitle: 'Vectơ tím [u, v] = (0, 0, 4) dựng thẳng đứng theo trục Oz, diện tích hình vuông = 4!' },
      { id: 's2', tx: 'Nghiêng vectơ v(1, 2, 1) để thấy vectơ pháp tuyến [u, v] tự động xoay vuông góc theo mặt phẳng', toolLabel: 'Nghiêng mặt phẳng', toolIcon: '🧭', applyParams: { ux: 2, uy: 0, uz: 0, vx: 1, vy: 2, vz: 1 }, subtitle: 'Dù mặt phẳng nghiêng thế nào, vectơ tích có hướng [u, v] vẫn luôn vuông góc tuyệt đối!' }
    ],
    obs: [['Phương của vectơ tích có hướng [u, v] so với mặt phẳng chứa u và v', ['Luôn vuông góc với cả u và v (là vectơ pháp tuyến của mặt phẳng)', 'Nằm trong mặt phẳng chứa u và v', 'Luôn bằng vectơ 0']]],
    q: [
      { q: 'Diện tích tam giác OAB dựng trên hai vectơ OA = u và OB = v bằng:', o: ['(1/2)·|[u, v]|', '|[u, v]|', 'u · v'], w: 'Diện tích tam giác bằng một nửa diện tích hình bình hành.' }
    ],
    don: 'Lưu công thức tích có hướng vào sổ tay ôn thi THPT.'
  },

  // ================= CÔNG NGHỆ 12: MẠCH LOGIC SỐ (2 bài) =================
  {
    id: 'cn12-logic-and-or', lop: 13, ch: '13-1', chName: 'Công nghệ 12 — Điện tử số & Cổng Logic', bai: 'Bài 22', tr: 112,
    ten: 'Khảo sát Cổng Logic cơ bản AND & OR trên bảng mạch 3D',
    muc: 'Kiểm chứng bảng chân trị của cổng AND và cổng OR qua 2 công tắc đầu vào A, B và đèn LED đầu ra.',
    dc: 'Bo mạch PCB 3D, IC cổng Logic, 2 công tắc A/B, LED báo ngõ ra.',
    sceneType: 'logic',
    initParams: { gate: 'AND', inA: true, inB: false },
    pt: ['Cổng AND: OUT = A · B (Sáng khi cả A = 1 và B = 1)', 'Cổng OR: OUT = A + B (Sáng khi ít nhất 1 ngõ vào = 1)'],
    pre: { q: 'Với cổng AND, nếu A = 1 và B = 0 thì đèn LED đầu ra sẽ:', o: ['Tắt (OUT = 0)', 'Sáng (OUT = 1)', 'Nhấp nháy'] },
    hazards: ['dien'], safetyRule: 'Bật/tắt nhẹ nhàng công tắc A và B, quan sát màn hình LCD trên bo mạch.',
    sq: { q: 'Cổng logic nào cho ngõ ra bằng 1 chỉ cần ÍT NHẤT MỘT ngõ vào bằng 1?', o: ['Cổng OR', 'Cổng AND', 'Cổng NOT'], w: 'OR là phép cộng logic: 1 + 0 = 1.' },
    steps: [
      { id: 's1', tx: 'Cổng AND với A = 1, B = 0 → đèn LED đầu ra TẮT (OUT = 0)', toolLabel: 'AND: A=1, B=0', toolIcon: '🔌', applyParams: { gate: 'AND', inA: true, inB: false }, subtitle: 'Cổng AND yêu cầu cả 2 ngõ vào cùng bằng 1 nên OUT = 0.' },
      { id: 's2', tx: 'Bật thêm công tắc B = 1 (A = 1, B = 1) → đèn LED SÁNG rực (OUT = 1)!', toolLabel: 'AND: Bật B=1', toolIcon: '💡', applyParams: { gate: 'AND', inA: true, inB: true }, subtitle: 'A = 1 và B = 1 ⇒ Cổng AND xuất mức 1, LED sáng xanh!' },
      { id: 's3', tx: 'Đổi sang Cổng OR với A = 1, B = 0 → LED vẫn SÁNG (OUT = 1)', toolLabel: 'Chuyển Cổng OR', toolIcon: '⚡', applyParams: { gate: 'OR', inA: true, inB: false }, subtitle: 'Với cổng OR, chỉ cần A = 1 là đủ làm LED sáng!' }
    ],
    obs: [['Sự khác biệt giữa cổng AND và cổng OR khi A = 1, B = 0', ['Cổng AND cho OUT = 0 (tắt), còn cổng OR cho OUT = 1 (sáng)', 'Cả hai đều tắt', 'Cả hai đều sáng']]],
    q: [
      { q: 'Để cổng OR cho đầu ra OUT = 0 thì hai đầu vào A và B phải là:', o: ['A = 0 và B = 0', 'A = 1 và B = 0', 'A = 1 và B = 1'], w: 'Chỉ khi cả hai ngõ vào đều 0 thì 0 + 0 = 0.' }
    ],
    don: 'Tắt nguồn DC 5 V của bảng mạch thực hành.'
  },
  {
    id: 'cn12-logic-xor-nand', lop: 13, ch: '13-1', chName: 'Công nghệ 12 — Điện tử số & Cổng Logic', bai: 'Bài 23', tr: 118,
    ten: 'Khảo sát Cổng Logic mở rộng XOR & NAND',
    muc: 'Phân biệt hoạt động của cổng XOR (khác nhau → 1) và cổng NAND (phủ định của AND).',
    dc: 'Bo mạch PCB 3D, IC cổng XOR / NAND, 2 công tắc A/B, LED đầu ra.',
    sceneType: 'logic',
    initParams: { gate: 'XOR', inA: true, inB: false },
    pt: ['Cổng XOR: OUT = A ⊕ B (Bằng 1 khi A ≠ B)', 'Cổng NAND: OUT = ¬(A · B) (Chỉ bằng 0 khi A = 1 và B = 1)'],
    pre: { q: 'Với cổng XOR, khi cả hai ngõ vào giống nhau (A = 1, B = 1) thì đầu ra OUT bằng:', o: ['0 (LED tắt)', '1 (LED sáng)', 'Không xác định'] },
    hazards: ['dien'], safetyRule: 'Quan sát kĩ bảng trạng thái trên màn hình LCD của chip IC.',
    sq: { q: 'Cổng logic nào được gọi là cổng vạn năng vì có thể ghép tạo nên mọi cổng logic khác?', o: ['Cổng NAND (và NOR)', 'Chỉ cổng OR', 'Chỉ cổng XOR'], w: 'Cổng NAND dùng rộng rãi nhất trong thiết kế vi mạch CPU.' },
    steps: [
      { id: 's1', tx: 'Cổng XOR với A = 1, B = 0 (khác nhau) → LED SÁNG (OUT = 1)', toolLabel: 'XOR: A=1, B=0', toolIcon: '💡', applyParams: { gate: 'XOR', inA: true, inB: false }, subtitle: 'Hai ngõ vào khác nhau nên cổng XOR xuất mức 1 (LED sáng).' },
      { id: 's2', tx: 'Bật B = 1 (A = 1, B = 1 giống nhau) → cổng XOR tắt LED (OUT = 0)', toolLabel: 'XOR: A=1, B=1', toolIcon: '🛑', applyParams: { gate: 'XOR', inA: true, inB: true }, subtitle: 'Hai ngõ vào giống nhau ⇒ XOR xuất 0!' },
      { id: 's3', tx: 'Đổi sang Cổng NAND với A = 1, B = 0 → LED SÁNG (OUT = 1)', toolLabel: 'Chuyển NAND', toolIcon: '⚡', applyParams: { gate: 'NAND', inA: true, inB: false }, subtitle: 'Cổng NAND là đảo ngược của AND nên chỉ tắt khi cả A = 1 và B = 1.' }
    ],
    obs: [['Trạng thái LED của cổng XOR khi A = 1, B = 1', ['LED TẮT (OUT = 0) vì hai ngõ vào giống nhau', 'LED SÁNG', 'Chip ngừng hoạt động']]],
    q: [
      { q: 'Cổng NAND cho đầu ra OUT = 0 khi và chỉ khi:', o: ['A = 1 và B = 1', 'A = 0 và B = 0', 'A = 1 và B = 0'], w: 'NAND = NOT(AND), nên AND = 1 ⇒ NAND = 0.' }
    ],
    don: 'Tắt nguồn bảng mạch điện tử.'
  }
];
