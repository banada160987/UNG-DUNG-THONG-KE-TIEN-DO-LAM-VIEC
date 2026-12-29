// 15 Thí nghiệm SGK Sinh học 10, 11, 12 (Kết nối tri thức) — Phủ đủ 9 chuyên đề
// Phần tử o[0] luôn là đáp án đúng (TextbookLabEngine tự xáo trộn)

export const BIOLOGY_SAFETY_RULES = [
  ['Rửa tay sạch bằng xà phòng trước và sau khi thực hành', 'Tránh nhiễm khuẩn từ mẫu vật sinh học và giữ mẫu tiêu bản luôn sạch.'],
  ['Thao tác kính hiển vi nhẹ nhàng bằng hai tay', 'Luôn bắt đầu quan sát ở vật kính nhỏ trước rồi mới chuyển sang vật kính lớn để tránh vỡ lam kính.'],
  ['Cẩn thận với kim mũi mác, lam kính và thuốc nhuộm', 'Không đùa nghịch với dụng cụ sắc nhọn; đeo găng tay khi dùng thuốc nhuộm tế bào.'],
  ['Không ăn uống hoặc đưa tay lên mặt trong phòng thực hành', 'Đảm bảo vệ sinh an toàn sinh học tuyệt đối.'],
  ['Ghi chép trung thực hình ảnh quan sát được', 'So sánh tế bào động vật, thực vật, các kì phân bào và ghi số liệu đầy đủ.'],
  ['Vệ sinh bàn thí nghiệm và cất kính hiển vi đúng vị trí', 'Lau sạch vật kính bằng giấy chuyên dụng và phủ áo che bụi sau giờ học.']
];

export const BIOLOGY_SAFETY_EMERGENCY = [
  ['Vỡ lam kính hoặc đứt tay nhẹ', 'Báo ngay cho giáo viên, rửa vết thương bằng nước muối sinh lý, sát khuẩn và băng y tế; không dùng tay nhặt mảnh kính.'],
  ['Thuốc nhuộm tế bào dính vào mắt hoặc da', 'Rửa ngay dưới vòi nước sạch chảy nhẹ tối thiểu 15 phút và báo giáo viên.'],
  ['Đổ mẫu dung dịch thực hành ra bàn', 'Dùng khăn giấy thấm gọn, lau khử khuẩn bằng cồn 70% và rửa tay sạch.']
];

export const BIOLOGY_SAFETY_QUIZ = [
  { q: 'Khi mới đặt tiêu bản lên kính hiển vi, em nên chọn vật kính nào trước?', o: ['Vật kính có độ phóng đại nhỏ nhất (4x hoặc 10x)', 'Vật kính lớn nhất (100x)', 'Tháo vật kính ra'], w: 'Vật kính nhỏ cho trường nhìn rộng, dễ tìm mẫu và không làm vỡ lam kính.' },
  { q: 'Khi di chuyển kính hiển vi từ bàn này sang bàn khác, cách cầm đúng là:', o: ['Một tay nắm thân kính, một tay đỡ chân đế kính', 'Cầm một tay vào thị kính', 'Kéo lê kính trên mặt bàn'], w: 'Cầm bằng hai tay giữ kính chắc chắn và không lệch hệ quang học.' },
  { q: 'Nếu lỡ làm vỡ lam kính thủy tinh trong giờ thực hành, em cần:', o: ['Báo giáo viên và dùng dụng cụ thu gom, không nhặt bằng tay trần', 'Dùng tay trần gom nhanh vào cặp', 'Đẩy xuống gầm bàn'], w: 'Tránh đứt tay và nhiễm khuẩn từ mẫu vật.' },
  { q: 'Thuốc nhuộm tế bào (như xanh metylen, axêtôcacmin) nên xử lý thế nào?', o: ['Đeo găng tay và nhỏ đúng lượng quy định bằng ống hút nhỏ giọt', 'Đổ trực tiếp từ chai lớn', 'Chấm bằng ngón tay'], w: 'Giữ sạch da tay và giúp tiêu bản lên màu chuẩn nét.' },
  { q: 'Sau khi hoàn thành giờ thực hành Sinh học, việc bắt buộc cuối cùng là:', o: ['Vệ sinh dụng cụ, xếp gọn kính hiển vi và rửa tay bằng xà phòng', 'Để nguyên tiêu bản trên bàn', 'Tắt đèn rồi ra về ngay'], w: 'Đảm bảo an toàn sinh học và độ bền thiết bị.' }
];

export const BIOLOGY_TEXTBOOK_LABS = [
  // ================= LỚP 10 (7 thí nghiệm) =================
  {
    id: 'sh10-te-bao-tv', lop: 10, ch: '10-1', chName: 'Lớp 10 — Cấu trúc Tế bào & Bào quan', bai: 'Bài 8', tr: 46,
    ten: 'Quan sát cấu trúc Tế bào Thực vật 3D',
    muc: 'Nhận diện thành tế bào xenlulôzơ, nhân, ti thể, không bào trung tâm và lục lạp ở tế bào thực vật.',
    dc: 'Kính hiển vi 3D, tiêu bản tế bào biểu bì lá cây, thẻ chú thích bào quan.',
    sceneType: 'cell_structure',
    initParams: { cellType: 'plant' },
    pt: ['Tế bào Thực vật có 3 đặc trưng riêng: Thành xenlulôzơ + Lục lạp + Không bào trung tâm lớn'],
    pre: { q: 'Bào quan nào giúp tế bào thực vật có màu xanh và tự tổng hợp chất hữu cơ?', o: ['Lục lạp (Chloroplast)', 'Ti thể', 'Bộ máy Golgi'] },
    hazards: ['sinh'], safetyRule: 'Điều chỉnh góc xoay 3D chậm rãi và click trực tiếp lên từng bào quan để xem chú thích.',
    sq: { q: 'Thành phần cấu tạo chính tạo nên hình dạng vuông vức cứng cáp của tế bào thực vật là:', o: ['Thành tế bào bằng xenlulôzơ', 'Màng lipit kép mỏng', 'Khung xương bằng canxi'], w: 'Thành xenlulôzơ bảo vệ và quy định hình dạng tế bào thực vật.' },
    steps: [
      { id: 's1', tx: 'Đặt tiêu bản Tế bào Thực vật lên bàn kính 3D và quan sát thành tế bào xanh vuông vức', toolLabel: 'Đặt mẫu TB Thực vật', toolIcon: '🌿', applyParams: { cellType: 'plant' }, subtitle: 'Tế bào thực vật có thành xenlulôzơ cứng bao bọc bên ngoài màng sinh chất.' },
      { id: 's2', tx: 'Quan sát các bào quan bên trong (Click lên Nhân tím, Ti thể cam, Lục lạp xanh trên 3D)', toolLabel: 'Soi bào quan 3D', toolIcon: '🔬', applyParams: { cellType: 'plant' }, subtitle: 'Nhân điều khiển di truyền, Lục lạp quang hợp, Ti thể hô hấp tạo ATP.' }
    ],
    obs: [['Đặc điểm nổi bật dễ nhận ra nhất của Tế bào Thực vật', ['Có thành tế bào hình khối vuông vức, lục lạp màu xanh và không bào lớn', 'Hình cầu mềm không có lục lạp', 'Không có nhân tế bào']]],
    q: [
      { q: 'Bào quan nào có ở cả tế bào thực vật và động vật với vai trò cung cấp năng lượng ATP?', o: ['Ti thể (Mitochondria)', 'Lục lạp', 'Thành xenlulôzơ'], w: 'Cả thực vật và động vật đều cần hô hấp tế bào tại ti thể.' }
    ],
    don: 'Rửa sạch lam kính và lau khô vật kính hiển vi.'
  },
  {
    id: 'sh10-so-sanh-tb', lop: 10, ch: '10-1', chName: 'Lớp 10 — Cấu trúc Tế bào & Bào quan', bai: 'Bài 8', tr: 48,
    ten: 'So sánh Tế bào Động vật và Tế bào Thực vật',
    muc: 'Phân biệt điểm giống và khác nhau cơ bản giữa tế bào nhân thực động vật và thực vật.',
    dc: 'Tiêu bản tế bào niêm mạc miệng (động vật) và tế bào lá (thực vật).',
    sceneType: 'cell_structure',
    initParams: { cellType: 'plant' },
    pt: ['Giống: Đều có màng sinh chất, tế bào chất, nhân, ti thể, Golgi', 'Khác: TB động vật không có thành xenlulôzơ và không có lục lạp'],
    pre: { q: 'Tế bào Động vật có chứa bào quan Lục lạp hay không?', o: ['Không có lục lạp', 'Có rất nhiều lục lạp', 'Chỉ có khi còn non'] },
    hazards: ['sinh'], safetyRule: 'Dùng tăm bông sạch khi lấy mẫu tế bào niêm mạc miệng thực tế.',
    sq: { q: 'Vì sao tế bào động vật có hình dạng linh hoạt (hình cầu/bầu dục) hơn tế bào thực vật?', o: ['Vì không có thành tế bào xenlulôzơ cứng bên ngoài', 'Vì không có màng sinh chất', 'Vì không có nhân'], w: 'Màng sinh chất mềm dẻo giúp tế bào động vật dễ thay đổi hình dạng.' },
    steps: [
      { id: 's1', tx: 'Quan sát mẫu đối chứng Tế bào Thực vật (có thành cứng và lục lạp)', toolLabel: 'Mẫu Thực vật', toolIcon: '🌱', applyParams: { cellType: 'plant' }, subtitle: 'Tế bào thực vật có thành vuông cứng và nhiều lục lạp màu xanh.' },
      { id: 's2', tx: 'Chuyển sang tiêu bản Tế bào Động vật để so sánh hình dạng và bào quan', toolLabel: 'Chuyển TB Động vật', toolIcon: '🧬', applyParams: { cellType: 'animal' }, subtitle: 'Tế bào động vật hình cầu mềm mại, có nhân và ti thể nhưng không có lục lạp.' }
    ],
    obs: [['Điểm khác biệt rõ nhất khi chuyển từ TB Thực vật sang TB Động vật', ['Mất thành tế bào cứng và không còn lục lạp màu xanh', 'Mất nhân tế bào', 'Mất ti thể']]],
    q: [
      { q: 'Tế bào động vật có bào quan nào sau đây?', o: ['Nhân tế bào và Ti thể', 'Lục lạp', 'Thành tế bào xenlulôzơ'], w: 'Mọi tế bào nhân thực đều có nhân và ti thể.' }
    ],
    don: 'Khử khuẩn lam kính tế bào động vật vào dung dịch sát trùng.'
  },
  {
    id: 'sh10-ti-the-luc-lap', lop: 10, ch: '10-1', chName: 'Lớp 10 — Cấu trúc Tế bào & Bào quan', bai: 'Bài 9', tr: 52,
    ten: 'Cấu tạo siêu hiển vi của Ti thể và Lục lạp',
    muc: 'Khảo sát cấu trúc màng kép, mào (cristae) của Ti thể và hệ thống hạt Grana của Lục lạp.',
    dc: 'Mô hình siêu cấu trúc bào quan 3D độ phân giải cao.',
    sceneType: 'organelles',
    initParams: { organelle: 'mitochondria' },
    pt: ['Ti thể: Màng trong gấp nếp tạo mào chứa enzim hô hấp → tổng hợp ATP', 'Lục lạp: Hạt Grana (tilacôit) chứa diệp lục → Quang hợp'],
    pre: { q: 'Vì sao màng trong của Ti thể lại gấp nếp sâu thành nhiều mào (cristae)?', o: ['Để tăng mạnh diện tích bề mặt chứa enzim tổng hợp ATP', 'Để chứa nước dự trữ', 'Để giảm kích thước tế bào'] },
    hazards: ['sinh'], safetyRule: 'Xoay mô hình 3D đủ mọi góc để quan sát rõ lớp màng trong.',
    sq: { q: 'Hai bào quan nào trong tế bào nhân thực có cấu tạo màng kép và chứa ADN vòng riêng?', o: ['Ti thể và Lục lạp', 'Golgi và Ribôxôm', 'Không bào và Lizôxôm'], w: 'Ti thể và Lục lạp đều có màng kép và tự nhân đôi độc lập một phần.' },
    steps: [
      { id: 's1', tx: 'Phóng to mô hình 3D của Ti thể để quan sát lớp màng trong gấp nếp (mào)', toolLabel: 'Soi Ti thể 3D', toolIcon: '🔥', applyParams: { organelle: 'mitochondria' }, subtitle: 'Ti thể — nhà máy năng lượng với màng trong gấp nếp tạo diện tích lớn tổng hợp ATP.' },
      { id: 's2', tx: 'Chuyển sang mô hình Lục lạp để quan sát các chồng túi dẹt tilacôit (Grana)', toolLabel: 'Soi Lục lạp 3D', toolIcon: '☀️', applyParams: { organelle: 'chloroplast' }, subtitle: 'Lục lạp chứa các hạt Grana xếp chồng — nơi hấp thụ ánh sáng ở pha sáng quang hợp.' }
    ],
    obs: [['Cấu trúc đặc trưng bên trong Ti thể và Lục lạp', ['Ti thể có màng trong gấp nếp (mào); Lục lạp có các chồng đĩa Grana xanh', 'Cả hai đều rỗng bên trong', 'Chỉ có 1 lớp màng đơn']]],
    q: [
      { q: 'Pha sáng của quá trình quang hợp diễn ra tại vị trí nào trong Lục lạp?', o: ['Màng tilacôit (các hạt Grana)', 'Màng ngoài lục lạp', 'Tế bào chất bên ngoài'], w: 'Hệ sắc tố diệp lục nằm trên màng tilacôit.' }
    ],
    don: 'Ghi chú sơ đồ cấu tạo 2 bào quan vào vở thực hành.'
  },
  {
    id: 'sh10-nhan-golgi', lop: 10, ch: '10-1', chName: 'Lớp 10 — Cấu trúc Tế bào & Bào quan', bai: 'Bài 9', tr: 50,
    ten: 'Khảo sát Nhân tế bào & Bộ máy Golgi',
    muc: 'Tìm hiểu vai trò điều khiển di truyền của Nhân và chức năng đóng gói, phân phối của Bộ máy Golgi.',
    dc: 'Mô hình 3D Nhân tế bào và Bộ máy Golgi.',
    sceneType: 'organelles',
    initParams: { organelle: 'nucleus' },
    pt: ['Nhân: Chứa ADN & nhân con → điều khiển mọi hoạt động sống', 'Golgi: Hệ thống túi dẹt xếp chồng → biến đổi, đóng gói, xuất prôtêin'],
    pre: { q: 'Bào quan nào được ví như "phân xưởng đóng gói và vận chuyển" của tế bào?', o: ['Bộ máy Golgi', 'Nhân tế bào', 'Lục lạp'] },
    hazards: ['sinh'], safetyRule: 'Quan sát kĩ lỗ màng nhân và các túi tiết tách ra từ bộ máy Golgi.',
    sq: { q: 'Nhân con bên trong nhân tế bào có chức năng chính là gì?', o: ['Tổng hợp rARN và lắp ráp các tiểu phần Ribôxôm', 'Quang hợp tạo đường', 'Phân giải chất độc'], w: 'Nhân con là nơi sản xuất ribôxôm cho tế bào.' },
    steps: [
      { id: 's1', tx: 'Quan sát Nhân tế bào với màng nhân kép, lỗ nhân và nhân con ở trung tâm', toolLabel: 'Soi Nhân tế bào', toolIcon: '🟣', applyParams: { organelle: 'nucleus' }, subtitle: 'Nhân tế bào bảo vệ ADN và trao đổi chất qua các lỗ màng nhân.' },
      { id: 's2', tx: 'Chuyển sang Bộ máy Golgi quan sát các túi dẹt cong và túi tiết vận chuyển', toolLabel: 'Soi Bộ máy Golgi', toolIcon: '📦', applyParams: { organelle: 'golgi' }, subtitle: 'Bộ máy Golgi thu nhận, đóng gói prôtêin vào túi tiết đưa tới đích.' }
    ],
    obs: [['Hình dạng đặc trưng của Bộ máy Golgi', ['Gồm các túi màng dẹt xếp chồng lên nhau nhưng tách biệt, kèm các túi tiết xung quanh', 'Hình cầu đặc màu tím', 'Hình que dài']]],
    q: [
      { q: 'Tế bào tuyến tụy tiết ra rất nhiều enzim và hoocmôn insulin nên sẽ phát triển mạnh bào quan nào?', o: ['Lưới nội chất hạt và Bộ máy Golgi', 'Lục lạp', 'Không bào trung tâm'], w: 'Golgi phát triển rất mạnh ở các tế bào có chức năng tiết.' }
    ],
    don: 'Hoàn thành bảng tổng kết chức năng 4 bào quan.'
  },
  {
    id: 'sh10-nguyen-phan', lop: 10, ch: '10-2', chName: 'Lớp 10 — Chu kì Tế bào & Chuyển hóa Năng lượng', bai: 'Bài 17', tr: 82,
    ten: 'Thực hành quan sát các kì của Nguyên phân',
    muc: 'Theo dõi diễn biến của NST qua 5 giai đoạn: Kì trung gian → Kì đầu → Kì giữa → Kì sau → Kì cuối.',
    dc: 'Tiêu bản rễ hành nhuộm màu NST, mô hình phân bào 3D.',
    sceneType: 'mitosis',
    initParams: { phase: 'interphase' },
    pt: ['1 tế bào mẹ (2n) —Nguyên phân→ 2 tế bào con giống hệt nhau (2n)', 'Kì giữa: NST kép đóng xoắn cực đại, xếp 1 hàng trên mặt phẳng xích đạo'],
    pre: { q: 'Ở kì nào của nguyên phân các NST kép xếp thành 1 hàng thẳng ở mặt phẳng xích đạo?', o: ['Kì giữa (Metaphase)', 'Kì đầu', 'Kì sau'] },
    hazards: ['sinh', 'sac'], safetyRule: 'Cẩn thận khi cắt chóp rễ hành làm tiêu bản ép thực tế.',
    sq: { q: 'Tại sao người ta thường quan sát hình thái và đếm số lượng NST ở Kì giữa?', o: ['Vì NST đóng xoắn cực đại nên có hình dạng rõ nét nhất', 'Vì NST đã tháo xoắn hoàn toàn', 'Vì tế bào đã tách làm đôi'], w: 'Ở kì giữa NST co ngắn tối đa, xếp thẳng hàng rất dễ đếm.' },
    steps: [
      { id: 's1', tx: 'Quan sát Kì đầu: NST kép bắt đầu đóng xoắn co ngắn', toolLabel: 'Kì đầu (Prophase)', toolIcon: '1️⃣', applyParams: { phase: 'prophase' }, subtitle: 'Kì đầu: Màng nhân tiêu biến, NST kép co xoắn dần.' },
      { id: 's2', tx: 'Chuyển sang Kì giữa: NST kép xếp 1 hàng ngay ngắn trên mặt phẳng xích đạo', toolLabel: 'Kì giữa (Metaphase)', toolIcon: '2️⃣', applyParams: { phase: 'metaphase' }, subtitle: 'Kì giữa: NST kép đóng xoắn cực đại, tập trung 1 hàng ở giữa tế bào!' },
      { id: 's3', tx: 'Chuyển sang Kì sau: Các crômatit tách tâm động phân li đều về 2 cực tế bào', toolLabel: 'Kì sau (Anaphase)', toolIcon: '3️⃣', applyParams: { phase: 'anaphase' }, subtitle: 'Kì sau: Thoi phân bào kéo 2 bộ NST đơn về 2 cực đối diện.' },
      { id: 's4', tx: 'Chuyển sang Kì cuối: Tế bào chất phân chia tạo 2 tế bào con (2n)', toolLabel: 'Kì cuối (Telophase)', toolIcon: '4️⃣', applyParams: { phase: 'telophase' }, subtitle: 'Kì cuối: Hình thành 2 tế bào con có bộ NST 2n giống hệt tế bào mẹ.' }
    ],
    obs: [['Kết quả cuối cùng của 1 lần nguyên phân từ 1 tế bào mẹ 2n', ['Tạo ra 2 tế bào con đều có bộ NST 2n giống hệt nhau', 'Tạo ra 4 tế bào con n', 'Tạo ra 2 tế bào con n']]],
    q: [
      { q: 'Ý nghĩa sinh học quan trọng nhất của quá trình nguyên phân ở sinh vật đa bào là:', o: ['Giúp cơ thể lớn lên, thay thế tế bào già/tổn thương và giữ ổn định bộ NST 2n', 'Tạo ra giao tử đực và cái', 'Làm giảm một nửa số lượng NST'], w: 'Nguyên phân đảm bảo sự ổn định di truyền qua các thế hệ tế bào.' }
    ],
    don: 'Cất tiêu bản cố định vào hộp tiêu bản mẫu.'
  },
  {
    id: 'sh10-giam-phan', lop: 10, ch: '10-2', chName: 'Lớp 10 — Chu kì Tế bào & Chuyển hóa Năng lượng', bai: 'Bài 17', tr: 86,
    ten: 'Thực hành quan sát Giảm phân I & II tạo giao tử',
    muc: 'Phân biệt Giảm phân I (phân li NST kép tương đồng) và Giảm phân II tạo 4 tế bào con đơn bội (n).',
    dc: 'Mô hình 3D quá trình Giảm phân I và Giảm phân II.',
    sceneType: 'meiosis',
    initParams: { meiosisPhase: 'meiosis1_prophase' },
    pt: ['1 tế bào sinh dục chín (2n) —Giảm phân→ 4 tế bào con đơn bội (n)', 'Kì đầu I: Tiếp hợp và trao đổi chéo tạo biến dị tổ hợp'],
    pre: { q: 'Từ 1 tế bào sinh dục chín (2n) trải qua Giảm phân sẽ tạo ra bao nhiêu tế bào con?', o: ['4 tế bào con có bộ NST đơn bội (n)', '2 tế bào con (2n)', '4 tế bào con (2n)'] },
    hazards: ['sinh'], safetyRule: 'Theo dõi kĩ sự giảm một nửa số lượng NST giữa Giảm phân I và II.',
    sq: { q: 'Hiện tượng trao đổi chéo giữa các crômatit khác nguồn xảy ra ở giai đoạn nào?', o: ['Kì đầu I của giảm phân', 'Kì sau II của giảm phân', 'Kì giữa nguyên phân'], w: 'Trao đổi chéo ở kì đầu I tạo nên sự đa dạng di truyền phong phú.' },
    steps: [
      { id: 's1', tx: 'Quan sát Kì đầu I: Các cặp NST kép tương đồng tiếp hợp và trao đổi chéo', toolLabel: 'Kì đầu I', toolIcon: '🔀', applyParams: { meiosisPhase: 'meiosis1_prophase' }, subtitle: 'Kì đầu I: Cặp NST tương đồng bắt đôi tiếp hợp, có thể trao đổi chéo.' },
      { id: 's2', tx: 'Chuyển sang Kì sau I: Các NST kép trong cặp tương đồng phân li về 2 cực', toolLabel: 'Kì sau I', toolIcon: '↔️', applyParams: { meiosisPhase: 'meiosis1_anaphase' }, subtitle: 'Kì sau I: Phân li NST kép (chưa tách tâm động) làm giảm bộ NST còn n kép.' },
      { id: 's3', tx: 'Chuyển sang Kì giữa II: 2 tế bào con tiếp tục phân bào lần thứ hai', toolLabel: 'Kì giữa II', toolIcon: '⚡', applyParams: { meiosisPhase: 'meiosis2_metaphase' }, subtitle: 'Kì giữa II: Cả 2 tế bào bước vào phân bào lần 2.' },
      { id: 's4', tx: 'Chuyển sang Kì cuối II: Hình thành 4 tế bào giao tử đơn bội (n)', toolLabel: 'Kì cuối II (4 giao tử)', toolIcon: '🎯', applyParams: { meiosisPhase: 'meiosis2_telophase' }, subtitle: 'Hoàn tất Giảm phân: tạo thành 4 tế bào con đơn bội (n) khác nhau về nguồn gốc NST.' }
    ],
    obs: [['Kết quả của quá trình Giảm phân ở Kì cuối II', ['Tạo ra 4 tế bào con đơn bội (n)', 'Tạo ra 2 tế bào lưỡng bội (2n)', 'Không tạo tế bào mới']]],
    q: [
      { q: 'Tại sao giảm phân làm số lượng NST giảm đi một nửa?', o: ['Vì NST chỉ nhân đôi 1 lần nhưng tế bào phân chia 2 lần liên tiếp', 'Vì NST không nhân đôi', 'Vì một nửa NST bị tiêu hủy'], w: '1 lần nhân đôi + 2 lần phân chia ⇒ 2n giảm còn n.' }
    ],
    don: 'Hoàn thành bảng so sánh Nguyên phân và Giảm phân.'
  },
  {
    id: 'sh10-ho-hap', lop: 10, ch: '10-2', chName: 'Lớp 10 — Chu kì Tế bào & Chuyển hóa Năng lượng', bai: 'Bài 14', tr: 68,
    ten: 'Hô hấp hiếu khí & Lên men kị khí tạo năng lượng ATP',
    muc: 'So sánh hiệu quả tạo năng lượng ATP giữa hô hấp hiếu khí (có O₂) và lên men kị khí (thiếu O₂).',
    dc: 'Mô hình 3D Ti thể, đồng hồ đếm phân tử ATP & khí CO₂.',
    sceneType: 'respiration',
    initParams: { glucoseCount: 1, aerobic: false },
    pt: ['Hiếu khí: C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + 30–32 ATP', 'Lên men kị khí: 1 Glucose → chỉ tạo 2 ATP'],
    pre: { q: 'Oxi hóa hoàn toàn 1 phân tử Glucôzơ trong hô hấp hiếu khí tạo ra bao nhiêu ATP?', o: ['Khoảng 30–32 ATP', 'Chỉ 2 ATP', '100 ATP'] },
    hazards: ['sinh'], safetyRule: 'Theo dõi số lượng hạt năng lượng ATP phát sáng thoát ra từ Ti thể.',
    sq: { q: 'Khi cơ bắp hoạt động quá sức bị thiếu O₂, tế bào cơ chuyển sang lên men tạo ra chất gì gây mỏi cơ?', o: ['Axit lactic (và chỉ thu được 2 ATP)', 'Tinh bột', 'Khí O₂'], w: 'Lên men lactic tạo ít ATP và tích tụ axit lactic gây nhức mỏi.' },
    steps: [
      { id: 's1', tx: 'Chạy chế độ Lên men kị khí (không có O₂) với 1 phân tử Glucôzơ → chỉ thu 2 ATP', toolLabel: 'Kị khí (2 ATP)', toolIcon: '🫧', applyParams: { glucoseCount: 1, aerobic: false }, subtitle: 'Thiếu O₂: 1 phân tử Glucôzơ chỉ giải phóng vỏn vẹn 2 phân tử ATP.' },
      { id: 's2', tx: 'Cung cấp O₂ chuyển sang Hô hấp hiếu khí trong Ti thể → thu 32 ATP!', toolLabel: 'Bật Hiếu khí (32 ATP)', toolIcon: '⚡', applyParams: { glucoseCount: 1, aerobic: true }, subtitle: 'Có O₂: Chuỗi truyền electron ở Ti thể tạo ra tới 32 ATP — gấp 16 lần lên men!' },
      { id: 's3', tx: 'Tăng cơ chất lên 3 phân tử Glucôzơ để thu 96 ATP và 18 CO₂', toolLabel: '3 Glucose → 96 ATP', toolIcon: '🔥', applyParams: { glucoseCount: 3, aerobic: true }, subtitle: '3 phân tử Glucôzơ qua hô hấp hiếu khí tạo 96 ATP nuôi sống tế bào.' }
    ],
    obs: [['So sánh lượng ATP thu được từ 1 phân tử Glucôzơ giữa hiếu khí và kị khí', ['Hô hấp hiếu khí tạo 32 ATP — gấp 16 lần lên men kị khí (2 ATP)', 'Hai quá trình tạo lượng ATP bằng nhau', 'Kị khí tạo nhiều ATP hơn']]],
    q: [
      { q: 'Giai đoạn nào của hô hấp hiếu khí tạo ra nhiều phân tử ATP nhất?', o: ['Chuỗi truyền electron hô hấp (tại màng trong ti thể)', 'Đường phân', 'Chu trình Crep'], w: 'Chuỗi truyền electron tạo khoảng 26–28 ATP trong tổng số 30–32 ATP.' }
    ],
    don: 'Ghi bảng so sánh hiệu suất năng lượng vào sổ thực hành.'
  },

  // ================= LỚP 11 (3 thí nghiệm) =================
  {
    id: 'sh11-quang-hop', lop: 11, ch: '11-1', chName: 'Lớp 11 — Trao đổi chất & Chuyển hóa ở Sinh vật', bai: 'Bài 4', tr: 26,
    ten: 'Ảnh hưởng của Ánh sáng & CO₂ đến Quang hợp',
    muc: 'Khảo sát tốc độ giải phóng bọt khí O₂ từ lục lạp khi thay đổi cường độ ánh sáng và nồng độ CO₂.',
    dc: 'Mô hình lục lạp quang hợp 3D, đèn chiếu cường độ thay đổi, nguồn cấp CO₂.',
    sceneType: 'photosynthesis',
    initParams: { lightIntensity: 20, co2Level: 30 },
    pt: ['6CO₂ + 6H₂O —Ánh sáng, Diệp lục→ C₆H₁₂O₆ + 6O₂↑'],
    pre: { q: 'Khí O₂ thoát ra trong quá trình quang hợp có nguồn gốc từ phân tử nào?', o: ['Từ phân tử nước (H₂O) bị quang phân li', 'Từ khí CO₂', 'Từ không khí bên ngoài'] },
    hazards: ['sinh', 'quang'], safetyRule: 'Điều chỉnh cường độ đèn chiếu hợp lý, không để đèn quá sát mẫu lá thực tế.',
    sq: { q: 'Nếu tăng ánh sáng lên 100% nhưng thiếu CO₂ (CO₂ rất thấp) thì cường độ quang hợp sẽ:', o: ['Bị giới hạn bởi nồng độ CO₂ (không đạt tối đa)', 'Tăng vô hạn', 'Dừng hoàn toàn'], w: 'Quang hợp tuân theo quy luật nhân tố giới hạn (ánh sáng + CO₂ + nước).' },
    steps: [
      { id: 's1', tx: 'Đặt ánh sáng yếu 20%, CO₂ 30% và đếm tốc độ bọt khí O₂ chậm', toolLabel: 'Ánh sáng yếu 20%', toolIcon: '🌥️', applyParams: { lightIntensity: 20, co2Level: 30 }, subtitle: 'Ánh sáng yếu nên bọt khí O₂ thoát ra ít (hiệu suất 20%).' },
      { id: 's2', tx: 'Tăng cường độ ánh sáng lên 90% nhưng giữ CO₂ thấp 30%', toolLabel: 'Tăng Ánh sáng 90%', toolIcon: '☀️', applyParams: { lightIntensity: 90, co2Level: 30 }, subtitle: 'Ánh sáng mạnh nhưng thiếu CO₂ làm tốc độ quang hợp bị kìm hãm ở mức ~34.5%.' },
      { id: 's3', tx: 'Bổ sung nồng độ CO₂ lên 90% để đạt hiệu suất quang hợp cực đại!', toolLabel: 'Bổ sung CO₂ 90%', toolIcon: '💨', applyParams: { lightIntensity: 90, co2Level: 90 }, subtitle: 'Đủ cả Ánh sáng và CO₂: bọt khí O₂ sủi ra dày đặc, hiệu suất đạt 90%!' }
    ],
    obs: [['Khi tăng đồng thời cả Ánh sáng và nồng độ CO₂ lên 90%', ['Tốc độ bọt khí O₂ tăng mạnh đạt hiệu suất cao nhất (90%)', 'Bọt khí O₂ ngừng thoát ra', 'Lục lạp đổi sang màu đen']]],
    q: [
      { q: 'Vai trò của quang hợp đối với sinh giới trên Trái Đất là:', o: ['Tạo chất hữu cơ, tích lũy năng lượng và cung cấp khí O₂ điều hòa khí hậu', 'Chỉ tạo khí CO₂', 'Phân giải chất hữu cơ'], w: 'Quang hợp là nguồn cung cấp thức ăn và O₂ cho hầu hết sinh vật.' }
    ],
    don: 'Tắt đèn chiếu sáng và ghi số liệu thí nghiệm.'
  },
  {
    id: 'sh11-tuan-hoan-tim', lop: 11, ch: '11-1', chName: 'Lớp 11 — Trao đổi chất & Chuyển hóa ở Sinh vật', bai: 'Bài 10', tr: 62,
    ten: 'Thực hành đo Nhịp tim & Lưu lượng tim Động vật',
    muc: 'Quan sát hoạt động co bóp nhịp nhàng của tim 3D và tính lưu lượng tim khi nghỉ ngơi so với vận động.',
    dc: 'Mô hình tim 3D tuần hoàn máu, cảm biến đo nhịp tim (BPM).',
    sceneType: 'physiology',
    initParams: { physioMode: 'animal_heart', heartRate: 65 },
    pt: ['Lưu lượng tim (L/phút) = Nhịp tim (BPM) × Thể tích tâm thu (70 mL) / 1000'],
    pre: { q: 'Khi cơ thể chạy nhanh hoặc tập thể dục mạnh, nhịp tim và lưu lượng tim sẽ:', o: ['Tăng mạnh để cung cấp đủ O₂ và chất dinh dưỡng cho cơ bắp', 'Giảm xuống để tiết kiệm sức', 'Không thay đổi'] },
    hazards: ['sinh'], safetyRule: 'Khi đo nhịp tim thực tế cho bạn cùng lớp, giữ tư thế ngồi nghỉ thoải mái trước khi đo.',
    sq: { q: 'Nhịp tim bình thường lúc nghỉ ngơi của người trưởng thành khỏe mạnh khoảng:', o: ['60 – 80 nhịp/phút', '20 – 30 nhịp/phút', '160 – 200 nhịp/phút'], w: 'Trung bình khoảng 70–75 nhịp/phút (lưu lượng ~5.25 L/phút).' },
    steps: [
      { id: 's1', tx: 'Quan sát tim đập ở trạng thái nghỉ ngơi: 70 BPM (Lưu lượng 4.90 L/phút)', toolLabel: 'Nghỉ ngơi (70 BPM)', toolIcon: '❤️', applyParams: { physioMode: 'animal_heart', heartRate: 70 }, subtitle: 'Lúc nghỉ ngơi, tim co bóp đều đặn 70 nhịp/phút, bơm 4.90 lít máu mỗi phút.' },
      { id: 's2', tx: 'Mô phỏng trạng thái vận động mạnh: tăng nhịp tim lên 130 BPM', toolLabel: 'Vận động (130 BPM)', toolIcon: '🏃', applyParams: { physioMode: 'animal_heart', heartRate: 130 }, subtitle: 'Khi chạy nhanh (130 BPM), tim đập gấp gần 2 lần, bơm tới 9.10 lít máu/phút!' }
    ],
    obs: [['So sánh lưu lượng tim khi vận động (130 BPM) so với lúc nghỉ (70 BPM)', ['Tim co bóp nhanh hơn rõ rệt và lưu lượng máu bơm đi tăng gần gấp đôi', 'Lưu lượng tim giảm đi', 'Tim ngừng đập']]],
    q: [
      { q: 'Với nhịp tim 75 nhịp/phút và thể tích tâm thu 70 mL/nhịp, lưu lượng tim là:', o: ['5,25 L/phút', '2,50 L/phút', '7,50 L/phút'], w: '75 × 70 = 5250 mL/phút = 5,25 L/phút.' }
    ],
    don: 'Tắt máy đo nhịp tim và ghi kết quả vào phiếu thực hành.'
  },
  {
    id: 'sh11-van-chuyen-cay', lop: 11, ch: '11-1', chName: 'Lớp 11 — Trao đổi chất & Chuyển hóa ở Sinh vật', bai: 'Bài 2', tr: 14,
    ten: 'Vận chuyển nước ở Mạch gỗ & Chất hữu cơ ở Mạch rây',
    muc: 'Phân biệt hai dòng mạch dẫn ngược chiều trong thân cây: Mạch gỗ (đi lên) và Mạch rây (đi xuống).',
    dc: 'Mô hình thân cây cắt dọc 3D minh họa dòng Mạch gỗ (Xylem) & Mạch rây (Phloem).',
    sceneType: 'physiology',
    initParams: { physioMode: 'plant_transport', heartRate: 75 },
    pt: ['Mạch gỗ (Xylem): Nước + Ion khoáng (Rễ → Lá, 1 chiều đi lên)', 'Mạch rây (Phloem): Saccarôzơ + chất hữu cơ (Lá → Rễ/Củ/Quả)'],
    pre: { q: 'Động lực đầu trên (quan trọng nhất) kéo cột nước đi lên đỉnh cây cao hàng chục mét là:', o: ['Lực hút do thoát hơi nước ở lá', 'Lực đẩy của cành cây', 'Áp suất khí quyển bên ngoài'] },
    hazards: ['sinh'], safetyRule: 'Quan sát chiều mũi tên chuyển động của các hạt màu xanh (nước) và vàng (hữu cơ).',
    sq: { q: 'Dòng mạch gỗ trong thân cây gồm những thành phần chủ yếu nào?', o: ['Nước và các ion khoáng hòa tan', 'Tinh bột và chất béo', 'Khí CO₂'], w: 'Mạch gỗ dẫn nước và muối khoáng hấp thụ từ rễ lên lá.' },
    steps: [
      { id: 's1', tx: 'Bật mô hình cắt dọc thân cây thực vật 3D và quan sát 2 ống mạch song song', toolLabel: 'Mở mô hình Thân cây', toolIcon: '🌳', applyParams: { physioMode: 'plant_transport' }, subtitle: 'Dòng xanh (Mạch gỗ) vận chuyển nước đi lên; Dòng vàng (Mạch rây) vận chuyển chất hữu cơ đi xuống.' },
      { id: 's2', tx: 'Đối chiếu chiều vận chuyển với mô hình tuần hoàn máu ở Động vật', toolLabel: 'So sánh với Động vật', toolIcon: '🔄', applyParams: { physioMode: 'animal_heart', heartRate: 75 }, subtitle: 'Động vật vận chuyển theo hệ tuần hoàn kín nhờ tim bơm; Thực vật vận chuyển qua hệ mạch gỗ–mạch rây.' }
    ],
    obs: [['Chiều vận chuyển của Mạch gỗ và Mạch rây trong thân cây', ['Mạch gỗ đi từ rễ lên lá; Mạch rây chủ yếu đi từ lá xuống các cơ quan dự trữ', 'Cả hai đều chỉ đi xuống', 'Cả hai đều chỉ đi lên']]],
    q: [
      { q: 'Nếu bóc khoanh vỏ thân cây (cắt đứt mạch rây nhưng giữ nguyên mạch gỗ), hiện tượng gì xảy ra sau một thời gian?', o: ['Mép trên vết cắt phình to do tích tụ chất hữu cơ từ lá đi xuống', 'Lá cây héo ngay lập tức', 'Rễ cây mọc lên phía trên'], w: 'Mạch rây nằm ở lớp vỏ dẫn chất hữu cơ từ lá xuống bị chặn lại.' }
    ],
    don: 'Hoàn thành sơ đồ so sánh Mạch gỗ và Mạch rây.'
  },

  // ================= LỚP 12 (5 thí nghiệm) =================
  {
    id: 'sh12-cau-truc-adn', lop: 12, ch: '12-1', chName: 'Lớp 12 — Di truyền học Phân tử (ADN & ARN)', bai: 'Bài 1', tr: 6,
    ten: 'Mô hình xoắn kép ADN & Nguyên tắc bổ sung',
    muc: 'Khảo sát cấu trúc không gian 2 mạch polinucleotit xoắn đều và các cặp bazơ nitơ A=T, G≡C.',
    dc: 'Mô hình phân tử ADN xoắn kép 3D tương tác xoay 360°.',
    sceneType: 'dna',
    initParams: { basePairs: 14 },
    pt: ['A = T (2 liên kết H)  |  G ≡ C (3 liên kết H)', 'Chiều dài L = (N / 2) × 3,4 Å  |  1 chu kì xoắn = 10 cặp Nu = 34 Å'],
    pre: { q: 'Trong phân tử ADN mạch kép, Ađênin (A) luôn liên kết bổ sung với loại bazơ nào?', o: ['Timin (T)', 'Uraxin (U)', 'Guanin (G)'] },
    hazards: ['sinh'], safetyRule: 'Xoay mô hình ADN 360° để thấy rõ 2 khung đường–photphat song song ngược chiều.',
    sq: { q: 'Hai nhà khoa học nào đã công bố mô hình cấu trúc xoắn kép ADN năm 1953?', o: ['James Watson và Francis Crick', 'Gregor Mendel', 'Charles Darwin'], w: 'Mô hình Watson–Crick mở ra kỷ nguyên sinh học phân tử.' },
    steps: [
      { id: 's1', tx: 'Quan sát đoạn ADN gồm 14 cặp nuclêôtit (N = 28 Nu, L = 47.6 Å)', toolLabel: 'Đoạn ADN 14 cặp', toolIcon: '🧬', applyParams: { basePairs: 14 }, subtitle: 'Hai mạch xoắn đều quanh trục, các bậc thang là cặp A=T (đỏ–lam) và G≡C (lục–vàng).' },
      { id: 's2', tx: 'Kéo dài đoạn gen lên 20 cặp nuclêôtit (2 chu kì xoắn chuẩn = 68 Å)', toolLabel: '20 cặp (2 chu kì)', toolIcon: '📏', applyParams: { basePairs: 20 }, subtitle: '20 cặp nuclêôtit (40 Nu) tương ứng đúng 2 chu kì xoắn, chiều dài L = 68.0 Å!' }
    ],
    obs: [['Quy tắc bắt cặp bazơ nitơ giữa hai mạch đơn ADN', ['A luôn liên kết với T (A=T), G luôn liên kết với C (G≡C)', 'A liên kết với G', 'A liên kết với U']]],
    q: [
      { q: 'Một đoạn ADN có 20 cặp nuclêôtit (N = 40) có chiều dài bằng bao nhiêu Å?', o: ['68 Å', '34 Å', '136 Å'], w: 'L = 20 × 3,4 Å = 68 Å.' }
    ],
    don: 'Lưu số liệu cấu trúc ADN vào báo cáo thực hành.'
  },
  {
    id: 'sh12-chieu-dai-gen', lop: 12, ch: '12-1', chName: 'Lớp 12 — Di truyền học Phân tử (ADN & ARN)', bai: 'Bài 1', tr: 9,
    ten: 'Khảo sát kích thước gen & Hệ quả định luật Chargaff',
    muc: 'Tính tổng số nuclêôtit N, số chu kì xoắn C và chiều dài L khi thay đổi kích thước đoạn ADN.',
    dc: 'Mô hình ADN 3D co giãn số cặp bazơ từ 10 đến 28 cặp.',
    sceneType: 'dna',
    initParams: { basePairs: 10 },
    pt: ['A = T; G = C  ⇒  A + G = T + C = 50% N', 'C = N / 20 (số chu kì xoắn)'],
    pre: { q: 'Theo hệ quả nguyên tắc bổ sung (định luật Chargaff), tỉ số (A + G) / (T + C) trong ADN mạch kép luôn bằng:', o: ['1', '2', '0,5'] },
    hazards: ['sinh'], safetyRule: 'Ghi nhận chính xác tổng số Nu và chiều dài L (Å) trên thanh đo.',
    sq: { q: 'Nếu một đoạn gen có 30% nuclêôtit loại A thì tỉ lệ phần trăm loại G là:', o: ['20%', '30%', '70%'], w: 'Vì A + G = 50% nên G = 50% − 30% = 20%.' },
    steps: [
      { id: 's1', tx: 'Thiết lập đúng 1 chu kì xoắn (10 cặp Nu = 20 Nu, L = 34 Å)', toolLabel: '1 chu kì (34 Å)', toolIcon: '1️⃣', applyParams: { basePairs: 10 }, subtitle: '1 chu kì xoắn chuẩn gồm 10 cặp nuclêôtit, dài đúng 34.0 Å.' },
      { id: 's2', tx: 'Tăng lên 25 cặp nuclêôtit (N = 50 Nu) → L = 85.0 Å', toolLabel: '25 cặp (85 Å)', toolIcon: '📐', applyParams: { basePairs: 25 }, subtitle: 'Chiều dài L tăng tuyến tính theo số cặp nuclêôtit: 25 × 3.4 = 85.0 Å.' }
    ],
    obs: [['Mối liên hệ giữa số cặp nuclêôtit và chiều dài L của phân tử ADN', ['Mỗi cặp nuclêôtit làm tăng chiều dài ADN thêm đúng 3,4 Å', 'Chiều dài không phụ thuộc số cặp Nu', 'Mỗi cặp dài 10 Å']]],
    q: [
      { q: 'Một gen dài 3400 Å sẽ có tổng số nuclêôtit N là:', o: ['2000 nuclêôtit', '1000 nuclêôtit', '500 nuclêôtit'], w: 'Số cặp = 3400 / 3,4 = 1000 cặp ⇒ N = 2000 nuclêôtit.' }
    ],
    don: 'Hoàn thành bài tập tính toán cấu trúc gen.'
  },
  {
    id: 'sh12-cau-truc-arn', lop: 12, ch: '12-1', chName: 'Lớp 12 — Di truyền học Phân tử (ADN & ARN)', bai: 'Bài 2', tr: 14,
    ten: 'Cấu trúc mạch đơn mARN & So sánh với ADN',
    muc: 'Quan sát cấu trúc mạch đơn mARN gồm 4 loại đơn phân A, U, G, X và vai trò làm khuôn dịch mã.',
    dc: 'Mô hình phân tử mARN 3D và đối chứng ADN 3D.',
    sceneType: 'rna',
    initParams: {},
    pt: ['ARN: Mạch đơn, đường Ribôzơ (C₅H₁₀O₅), 4 loại đơn phân A, U, G, X', 'Phiên mã: Mạch gốc ADN (3′→5′) → mARN (5′→3′)'],
    pre: { q: 'Loại đơn phân nào chỉ có ở ARN mà không có ở ADN?', o: ['Uraxin (U)', 'Timin (T)', 'Ađênin (A)'] },
    hazards: ['sinh'], safetyRule: 'Chú ý phân biệt màu tím của Uraxin (U) trên mạch đơn mARN.',
    sq: { q: 'Trong quá trình phiên mã tổng hợp mARN, nuclêôtit loại A trên mạch gốc ADN sẽ bắt cặp với loại nào của môi trường?', o: ['U (Uraxin)', 'T (Timin)', 'G (Guanin)'], w: 'Trong ARN không có T nên A mạch gốc bắt cặp với U.' },
    steps: [
      { id: 's1', tx: 'Quan sát khung đường–photphat đơn và dãy bazơ A, U, G, X nhô ra của mARN', toolLabel: 'Soi mạch đơn mARN', toolIcon: '🧵', applyParams: {}, subtitle: 'mARN có cấu trúc mạch đơn thẳng, mang bộ ba mã sao (codon) tới ribôxôm.' }
    ],
    obs: [['Điểm khác biệt cấu trúc dễ thấy nhất giữa ARN và ADN', ['ARN chỉ có 1 mạch đơn và chứa Uraxin (U) thay cho Timin (T)', 'ARN có 3 mạch xoắn', 'ARN không chứa bazơ nitơ']]],
    q: [
      { q: 'Chức năng chính của mARN (ARN thông tin) là:', o: ['Truyền đạt thông tin di truyền từ gen tới ribôxôm làm khuôn dịch mã', 'Vận chuyển axit amin', 'Cấu tạo thành tế bào'], w: 'mARN làm khuôn trực tiếp tổng hợp chuỗi pôlipeptit.' }
    ],
    don: 'Hoàn thành bảng so sánh cấu trúc ADN và ARN.'
  },
  {
    id: 'sh12-di-truyen-phan-bao', lop: 12, ch: '12-2', chName: 'Lớp 12 — Di truyền Nhiễm sắc thể & Sinh thái', bai: 'Ôn tập', tr: 42,
    ten: 'Cơ sở tế bào học của quy luật phân li (Giảm phân)',
    muc: 'Liên kết sự phân li cặp NST tương đồng ở Kì sau I với quy luật phân li độc lập của Mendel.',
    dc: 'Mô hình 3D Giảm phân tập trung vào Kì sau I và Kì cuối II.',
    sceneType: 'meiosis',
    initParams: { meiosisPhase: 'meiosis1_prophase' },
    pt: ['Cơ thể dị hợp Aa —Giảm phân→ 50% giao tử A : 50% giao tử a'],
    pre: { q: 'Sự phân li của cặp alen A và a về hai giao tử khác nhau diễn ra nhờ sự phân li của cặp NST tương đồng ở kì nào?', o: ['Kì sau I của giảm phân', 'Kì đầu nguyên phân', 'Kì trung gian'] },
    hazards: ['sinh'], safetyRule: 'Theo dõi hai NST màu đỏ và xanh đại diện cho cặp NST tương đồng bố–mẹ.',
    sq: { q: 'Một tế bào sinh tinh có kiểu gen Aa giảm phân bình thường tạo ra tỉ lệ giao tử là:', o: ['2 giao tử A : 2 giao tử a (tỉ lệ 1 : 1)', '4 giao tử Aa', '4 giao tử A'], w: 'Hai alen phân li đồng đều về các giao tử.' },
    steps: [
      { id: 's1', tx: 'Quan sát cặp NST tương đồng mang alen A (đỏ) và a (xanh) ở Kì đầu I', toolLabel: 'Cặp NST tương đồng', toolIcon: '🔴', applyParams: { meiosisPhase: 'meiosis1_prophase' }, subtitle: 'Hai NST kép tương đồng mang 2 alen đối lập của cùng 1 gen.' },
      { id: 's2', tx: 'Kích hoạt Kì sau I: NST mang A và NST mang a phân li về 2 cực đối diện', toolLabel: 'Phân li Kì sau I', toolIcon: '↔️', applyParams: { meiosisPhase: 'meiosis1_anaphase' }, subtitle: 'Sự phân li đồng đều ở Kì sau I chính là cơ sở tế bào học của quy luật phân li Mendel!' },
      { id: 's3', tx: 'Hoàn tất Kì cuối II tạo 4 giao tử thuần khiết (2 A : 2 a)', toolLabel: '4 Giao tử thuần khiết', toolIcon: '✅', applyParams: { meiosisPhase: 'meiosis2_telophase' }, subtitle: 'Mỗi giao tử chỉ chứa đúng 1 alen của cặp.' }
    ],
    obs: [['Cơ chế tạo tỉ lệ giao tử 1A : 1a ở cơ thể dị hợp Aa', ['Cặp NST tương đồng phân li đồng đều ở Kì sau I tạo 2 nhóm tế bào con chứa A và a', 'Alen A biến thành alen a', 'Hai NST luôn dính liền nhau']]],
    q: [
      { q: 'Phép lai Aa × Aa cho tỉ lệ kiểu gen ở đời con F1 là:', o: ['1 AA : 2 Aa : 1 aa', '3 AA : 1 aa', '100% Aa'], w: 'Kết hợp ngẫu nhiên của giao tử (1A:1a) × (1A:1a).' }
    ],
    don: 'Lưu sơ đồ lai và cơ chế giảm phân vào báo cáo.'
  },
  {
    id: 'sh12-chu-trinh-nang-luong', lop: 12, ch: '12-2', chName: 'Lớp 12 — Di truyền Nhiễm sắc thể & Sinh thái', bai: 'Sinh thái', tr: 112,
    ten: 'Chuyển hóa năng lượng Quang hợp trong Hệ sinh thái',
    muc: 'Minh họa dòng năng lượng ánh sáng Mặt Trời đi vào sinh vật sản xuất (Lục lạp) nuôi sống hệ sinh thái.',
    dc: 'Mô hình Quang hợp 3D với cảm biến cường độ sáng và nồng độ CO₂.',
    sceneType: 'photosynthesis',
    initParams: { lightIntensity: 40, co2Level: 40 },
    pt: ['Năng lượng ánh sáng → Hóa năng (C₆H₁₂O₆) → Chuỗi thức ăn hệ sinh thái'],
    pre: { q: 'Nhóm sinh vật nào đóng vai trò chuyển hóa quang năng thành hóa năng nuôi toàn bộ hệ sinh thái?', o: ['Sinh vật sản xuất (Thực vật, tảo quang hợp)', 'Sinh vật tiêu thụ bậc 2', 'Sinh vật phân giải'] },
    hazards: ['sinh', 'quang'], safetyRule: 'So sánh tốc độ cố định CO₂ ở các mức ánh sáng khác nhau.',
    sq: { q: 'Hiệu suất sinh thái qua mỗi bậc dinh dưỡng thường chỉ đạt khoảng:', o: ['10% (phần lớn thất thoát qua hô hấp và nhiệt)', '90%', '100%'], w: 'Năng lượng giảm dần qua các bậc dinh dưỡng trong tháp năng lượng.' },
    steps: [
      { id: 's1', tx: 'Thiết lập điều kiện trời râm (Ánh sáng 35%, CO₂ 40%)', toolLabel: 'Trời râm 35%', toolIcon: '☁️', applyParams: { lightIntensity: 35, co2Level: 40 }, subtitle: 'Khi thiếu sáng, sinh vật sản xuất tích lũy sinh khối chậm.' },
      { id: 's2', tx: 'Thiết lập điều kiện nắng đẹp tối ưu (Ánh sáng 95%, CO₂ 85%)', toolLabel: 'Nắng tối ưu 95%', toolIcon: '🌞', applyParams: { lightIntensity: 95, co2Level: 85 }, subtitle: 'Quang hợp đạt mức tối đa, giải phóng O₂ dồi dào và tạo sinh khối lớn!' }
    ],
    obs: [['Vai trò của năng lượng ánh sáng đối với năng suất sinh học của hệ sinh thái', ['Năng lượng ánh sáng quyết định trực tiếp lượng chất hữu cơ và O₂ do sinh vật sản xuất tạo ra', 'Ánh sáng không ảnh hưởng đến cây xanh', 'Càng tối cây càng quang hợp mạnh']]],
    q: [
      { q: 'Khí nhà kính CO₂ trong khí quyển được thực vật hấp thụ nhờ quá trình nào?', o: ['Quang hợp', 'Hô hấp tế bào', 'Lên men'], w: 'Quang hợp cố định CO₂ thành chất hữu cơ, góp phần giảm hiệu ứng nhà kính.' }
    ],
    don: 'Hoàn thành báo cáo dòng năng lượng sinh học.'
  }
];
