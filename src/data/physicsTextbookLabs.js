// 18 Thí nghiệm SGK Vật lí 10, 11, 12 (Kết nối tri thức) — Phủ đủ 9 chuyên đề
// Trong mọi câu hỏi, phần tử o[0] luôn là đáp án đúng (TextbookLabEngine tự xáo trộn khi hiển thị)

export const PHYSICS_SAFETY_RULES = [
  ['Kiểm tra nguồn điện trước khi đóng công tắc', 'Luôn để khóa K ở trạng thái NGẮT khi lắp mạch điện, chỉ đóng mạch sau khi đã kiểm tra đúng cực (+) và (−).'],
  ['Không nhìn trực tiếp vào chùm tia sáng mạnh / tia Laser', 'Trong thí nghiệm quang học, luôn hướng chùm sáng vào màn hứng hoặc lăng kính, không chiếu vào mắt.'],
  ['Giữ khoảng cách an toàn với vật chuyển động & con lắc', 'Khi thả vật trượt trên mặt phẳng nghiêng hoặc cho con lắc dao động, không đặt tay vào quỹ đạo chuyển động.'],
  ['Không để dây dẫn chập mạch gây nóng chảy', 'Luôn mắc điện trở bảo vệ nối tiếp trong mạch, ngắt nguồn ngay khi thấy ampe kế vượt giới hạn đo.'],
  ['Giữ nam châm & ống dây tránh xa thiết bị điện tử', 'Từ trường mạnh có thể làm nhiễu đồng hồ, thẻ từ và các cảm biến điện tử nhạy cảm.'],
  ['Thu gọn dụng cụ và ghi đầy đủ số liệu đo', 'Tắt nguồn điện, đưa con trượt biến trở về vị trí an toàn và sắp xếp dụng cụ gọn gàng sau thí nghiệm.']
];

export const PHYSICS_SAFETY_EMERGENCY = [
  ['Chập điện hoặc có mùi khét từ nguồn điện', 'Ngắt ngay công tắc nguồn chính hoặc rút phích cắm (không chạm tay ướt), báo ngay cho giáo viên.'],
  ['Ánh sáng chói / tia Laser chiếu trúng mắt', 'Nhắm mắt ngay, quay mặt đi hướng khác, nghỉ ngơi và báo giáo viên kiểm tra y tế nếu có cảm giác chói kéo dài.'],
  ['Vỡ thấu kính hoặc lăng kính thủy tinh', 'Không dùng tay trần nhặt mảnh vỡ; dùng chổi và hốt rác thu gom vào thùng rác thủy tinh riêng.']
];

export const PHYSICS_SAFETY_QUIZ = [
  { q: 'Khi lắp ráp mạch điện Định luật Ôm, trạng thái của công tắc K phải là:', o: ['Ngắt (Mở mạch)', 'Đóng sẵn để thử bóng đèn', 'Tùy ý'], w: 'Ngắt công tắc K giúp tránh chập mạch và giật điện khi đang nối dây.' },
  { q: 'Khi làm thí nghiệm tán sắc ánh sáng với nguồn sáng mạnh, em cần:', o: ['Chiếu tia sáng vào lăng kính và hứng trên màn, không nhìn thẳng vào nguồn', 'Nhìn trực tiếp vào nguồn sáng để căn thẳng hàng', 'Tháo kính bảo hộ ra cho dễ nhìn'], w: 'Ánh sáng cường độ cao có thể gây tổn thương võng mạc.' },
  { q: 'Nếu thấy kim Ampe kế lệch kịch khung và dây điện nóng lên, việc đầu tiên là:', o: ['Ngắt công tắc nguồn ngay lập tức', 'Tăng thêm hiệu điện thế', 'Cầm dây điện kiểm tra xem nóng đến đâu'], w: 'Ngắt nguồn ngay để bảo vệ đồng hồ đo và phòng tránh cháy chập.' },
  { q: 'Khi đo chu kì con lắc đơn, biên độ góc ban đầu nên chọn:', o: ['Nhỏ (dưới 10°–15°) để dao động là điều hòa', 'Thật lớn (90°) cho dễ nhìn', 'Đẩy mạnh quả nặng theo phương ngang'], w: 'Công thức T = 2π√(l/g) chỉ đúng chính xác với dao động biên độ góc nhỏ.' },
  { q: 'Trước khi tháo các dây nối mạch điện sau giờ thực hành, em cần:', o: ['Tắt nguồn điện và đưa hiệu điện thế về 0 V', 'Rút mạnh từng dây khi đèn vẫn sáng', 'Để nguyên mạch đang chạy cho tiết sau'], w: 'Luôn cắt nguồn hoàn toàn trước khi tháo dỡ mạch điện.' }
];

export const PHYSICS_TEXTBOOK_LABS = [
  // ================= LỚP 10 (4 thí nghiệm) =================
  {
    id: 'vl10-mp-nghieng', lop: 10, ch: '10-1', chName: 'Lớp 10 — Động lực học & Chuyển động', bai: 'Bài 17', tr: 71,
    ten: 'Vật trượt trên mặt phẳng nghiêng có ma sát',
    muc: 'Khảo sát ảnh hưởng của góc nghiêng α và hệ số ma sát μ lên gia tốc chuyển động của vật.',
    dc: 'Mặt phẳng nghiêng thay đổi góc, khối vật nặng, cảm biến lực kế, thước đo góc.',
    sceneType: 'mechanics',
    initParams: { angleDeg: 20, mass: 2.0, friction: 0.45, isPlaying: true },
    pt: ['P = m·g  |  Px = m·g·sin(α)  |  N = m·g·cos(α)', 'Fms ≤ μ·N  |  a = g·(sin(α) − μ·cos(α))'],
    pre: { q: 'Khi tăng dần góc nghiêng α của mặt phẳng nghiêng (giữ nguyên μ), vật sẽ:', o: ['Bắt đầu trượt khi tan(α) > μ và gia tốc tăng dần', 'Luôn đứng yên dù góc lớn đến đâu', 'Trượt chậm dần lại'] },
    hazards: ['co'], safetyRule: 'Không đặt tay chắn phía cuối mặt phẳng nghiêng khi khối vật đang trượt xuống.',
    sq: { q: 'Để khối vật bắt đầu trượt xuống mặt phẳng nghiêng, điều kiện cần là:', o: ['Thành phần trọng lực Px lớn hơn lực ma sát nghỉ cực đại', 'Khối lượng vật phải thật nhỏ', 'Bề mặt phải thật nhám'], w: 'Vật chỉ chuyển động khi hợp lực dọc mặt phẳng nghiêng Px - Fms > 0.' },
    steps: [
      { id: 's1', tx: 'Đặt góc nghiêng nhỏ α = 20°, ma sát μ = 0.45 và kiểm tra trạng thái đứng yên', toolLabel: 'Đặt α = 20° (Đứng yên)', toolIcon: '📐', applyParams: { angleDeg: 20, friction: 0.45 }, subtitle: 'Ở góc 20°, lực ma sát nghỉ đủ lớn giữ vật đứng yên (a = 0).' },
      { id: 's2', tx: 'Tăng góc nghiêng lên α = 35° để vượt ngưỡng ma sát nghỉ', toolLabel: 'Nâng góc α = 35°', toolIcon: '⬆️', applyParams: { angleDeg: 35, friction: 0.25 }, subtitle: 'Khi α = 35° và μ = 0.25, Px > Fms nên vật bắt đầu trượt nhanh dần đều!' },
      { id: 's3', tx: 'Giảm hệ số ma sát xuống μ = 0.05 (mặt nhẵn) để quan sát gia tốc tăng mạnh', toolLabel: 'Mặt nhẵn μ = 0.05', toolIcon: '🧊', applyParams: { angleDeg: 35, friction: 0.05 }, subtitle: 'Khi bề mặt gần như không ma sát, gia tốc tiến gần g·sin(35°).' }
    ],
    obs: [['Khi tăng góc nghiêng α vượt ngưỡng và giảm ma sát μ', ['Vật trượt xuống nhanh dần đều với gia tốc a tăng mạnh', 'Vật đứng yên không đổi', 'Vật trượt ngược lên trên']]],
    q: [
      { q: 'Gia tốc của vật trượt không ma sát trên mặt phẳng nghiêng góc α là:', o: ['a = g·sin(α)', 'a = g·cos(α)', 'a = m·g·sin(α)'], w: 'Không phụ thuộc vào khối lượng m của vật.' },
      { q: 'Điều kiện để vật bắt đầu trượt trên mặt phẳng nghiêng hệ số ma sát μ là:', o: ['tan(α) > μ', 'sin(α) < μ', 'cos(α) > μ'], w: 'm·g·sin(α) > μ·m·g·cos(α) ⇔ tan(α) > μ.' }
    ],
    don: 'Hạ mặt phẳng nghiêng về 0°, cất quả nặng vào hộp dụng cụ.'
  },
  {
    id: 'vl10-nem-xien', lop: 10, ch: '10-1', chName: 'Lớp 10 — Động lực học & Chuyển động', bai: 'Bài 12', tr: 52,
    ten: 'Khảo sát chuyển động ném xiên & Quỹ đạo Parabol',
    muc: 'Xác định quỹ đạo Parabol, độ cao cực đại Hmax và góc ném cho tầm xa lớn nhất.',
    dc: 'Súng bắn bi lò xo có thước đo góc, đồng hồ bấm giây, thước đo tầm xa.',
    sceneType: 'motion',
    initParams: { v0: 15, launchAngle: 30, h0: 0, isPlaying: true },
    pt: ['vx = v₀·cos(α)  |  vy = v₀·sin(α)', 'Hmax = v₀²·sin²(α) / (2g)  |  L = v₀²·sin(2α) / g'],
    pre: { q: 'Cùng một vận tốc bắn v₀ từ mặt đất, góc ném nào cho tầm xa L lớn nhất?', o: ['Góc 45°', 'Góc 30°', 'Góc 75°'] },
    hazards: ['co'], safetyRule: 'Không hướng nòng bắn bi về phía người khác; đứng ngoài vùng rơi của viên bi.',
    sq: { q: 'Trong phòng thí nghiệm, trước khi phóng bi ném xiên cần kiểm tra gì?', o: ['Đảm bảo hành lang quỹ đạo trống, không có người đứng phía trước', 'Bắn thử lên trần nhà', 'Đưa tay hứng bi ngay đầu nòng'], w: 'Đảm bảo an toàn tuyệt đối cho mọi người xung quanh.' },
    steps: [
      { id: 's1', tx: 'Bắn bi ở góc thấp α = 30°, v₀ = 16 m/s và ghi nhận tầm xa L', toolLabel: 'Góc bắn 30°', toolIcon: '🎯', applyParams: { v0: 16, launchAngle: 30, h0: 0 }, subtitle: 'Góc 30° cho quỹ đạo thấp, tầm xa đạt khoảng 22,6 m.' },
      { id: 's2', tx: 'Điều chỉnh góc bắn lên α = 45° để tìm tầm xa cực đại', toolLabel: 'Góc tối ưu 45°', toolIcon: '🚀', applyParams: { v0: 16, launchAngle: 45, h0: 0 }, subtitle: 'Tại góc 45°, sin(2α) = 1 nên tầm xa L đạt cực đại (~26,1 m)!' },
      { id: 's3', tx: 'Nâng góc lên α = 60° để đối chiếu tính đối xứng tầm xa với góc 30°', toolLabel: 'Góc cao 60°', toolIcon: '📈', applyParams: { v0: 16, launchAngle: 60, h0: 0 }, subtitle: 'Góc 60° lên cao hơn hẳn nhưng tầm xa L bằng đúng góc 30° (vì sin 120° = sin 60°).' }
    ],
    obs: [['So sánh tầm xa L ở các góc 30°, 45° và 60°', ['Góc 45° cho tầm xa lớn nhất; góc 30° và 60° có tầm xa bằng nhau', 'Góc 60° xa nhất', 'Ba góc có độ cao cực đại bằng nhau']]],
    q: [
      { q: 'Quỹ đạo của vật ném xiên (bỏ qua lực cản không khí) là đường gì?', o: ['Một nhánh Parabol', 'Đường thẳng xiên', 'Cung tròn'], w: 'Phương trình quỹ đạo y(x) là hàm bậc hai theo x.' },
      { q: 'Thành phần vận tốc theo phương ngang vx trong suốt quá trình bay:', o: ['Không đổi bằng v₀·cos(α)', 'Giảm dần về 0', 'Tăng đều theo thời gian'], w: 'Theo phương ngang không có lực tác dụng nên chuyển động thẳng đều.' }
    ],
    don: 'Thu hồi bi sắt, đưa cần phóng về vị trí khóa an toàn.'
  },
  {
    id: 'vl10-newton2', lop: 10, ch: '10-1', chName: 'Lớp 10 — Động lực học & Chuyển động', bai: 'Bài 15', tr: 64,
    ten: 'Kiểm chứng Định luật II Newton (Khối lượng & Gia tốc)',
    muc: 'Chứng minh gia tốc a không phụ thuộc khối lượng khi trượt không ma sát và phụ thuộc hợp lực kéo.',
    dc: 'Mặt phẳng nghiêng nhẵn, các khối vật nặng 1 kg – 5 kg, cảm biến gia tốc.',
    sceneType: 'mechanics',
    initParams: { angleDeg: 30, mass: 1.0, friction: 0.0, isPlaying: true },
    pt: ['F_hợp lực = m · a  ⇒  a = F / m', 'Trượt không ma sát: Px = m·g·sin(α) ⇒ a = g·sin(α)'],
    pre: { q: 'Khi tăng khối lượng vật gấp 3 lần trên mặt nghiêng nhẵn (μ = 0), gia tốc trượt sẽ:', o: ['Không đổi (bằng g·sin α)', 'Tăng gấp 3 lần', 'Giảm 3 lần'] },
    hazards: ['co'], safetyRule: 'Đặt tấm đệm chặn cuối máng nghiêng khi thử với khối lượng lớn.',
    sq: { q: 'Đơn vị chuẩn SI của lực là Newton (N), tương đương với:', o: ['kg·m/s²', 'kg·m/s', 'kg·m²/s²'], w: 'Từ F = m·a suy ra 1 N = 1 kg · 1 m/s².' },
    steps: [
      { id: 's1', tx: 'Đặt khối m = 1 kg trên mặt nghiêng nhẵn α = 30° (μ = 0)', toolLabel: 'Vật m = 1 kg', toolIcon: '⚖️', applyParams: { angleDeg: 30, mass: 1.0, friction: 0 }, subtitle: 'Với m = 1 kg, Px = 4.9 N và gia tốc a = 4.9 m/s².' },
      { id: 's2', tx: 'Tăng khối lượng lên m = 4 kg (giữ nguyên α = 30°, μ = 0)', toolLabel: 'Tăng m = 4 kg', toolIcon: '🏋️', applyParams: { angleDeg: 30, mass: 4.0, friction: 0 }, subtitle: 'Lực kéo Px tăng 4 lần (19.6 N), khối lượng tăng 4 lần nên gia tốc a vẫn đúng 4.9 m/s²!' },
      { id: 's3', tx: 'Tăng góc nghiêng lên α = 45° để tăng hợp lực kéo', toolLabel: 'Tăng α = 45°', toolIcon: '📐', applyParams: { angleDeg: 45, mass: 4.0, friction: 0 }, subtitle: 'Hợp lực tăng làm gia tốc tăng lên 6.93 m/s².' }
    ],
    obs: [['Khi tăng khối lượng m từ 1 kg lên 4 kg (μ = 0)', ['Trọng lực Px tăng 4 lần nhưng gia tốc a không đổi', 'Gia tốc tăng 4 lần', 'Vật dừng lại']]],
    q: [
      { q: 'Hợp lực tác dụng lên vật khối lượng 2 kg đang chuyển động với gia tốc 3 m/s² là:', o: ['6 N', '1,5 N', '5 N'], w: 'F = m · a = 2 · 3 = 6 N.' }
    ],
    don: 'Cất các quả cân vào hộp theo đúng thứ tự khối lượng.'
  },
  {
    id: 'vl10-co-nang', lop: 10, ch: '10-2', chName: 'Lớp 10 — Năng lượng & Bảo toàn cơ năng', bai: 'Bài 25', tr: 101,
    ten: 'Bảo toàn cơ năng của Con lắc đơn',
    muc: 'Quan sát sự chuyển hóa qua lại giữa động năng và thế năng khi con lắc dao động.',
    dc: 'Giá đỡ thí nghiệm, dây treo không dãn, quả cầu kim loại, thước đo góc.',
    sceneType: 'oscillation',
    initParams: { oscType: 'pendulum', length: 1.0, amplitude: 15, isPlaying: true },
    pt: ['W = Wđ + Wt = const', 'Tại vị trí cân bằng: Wđ max, Wt = 0  |  Tại biên: Wt max, Wđ = 0'],
    pre: { q: 'Khi quả nặng con lắc đi qua vị trí thấp nhất (vị trí cân bằng), đại lượng nào đạt cực đại?', o: ['Động năng và tốc độ', 'Thế năng trọng trường', 'Góc lệch α'] },
    hazards: ['co'], safetyRule: 'Kiểm tra nút buộc dây treo chắc chắn trước khi thả quả nặng.',
    sq: { q: 'Đơn vị của Cơ năng, Động năng và Thế năng trong hệ SI là:', o: ['Joule (J)', 'Watt (W)', 'Newton (N)'], w: 'Năng lượng và công cơ học đo bằng Joule (J).' },
    steps: [
      { id: 's1', tx: 'Kéo quả nặng lệch góc α₀ = 15° để tích trữ thế năng ban đầu', toolLabel: 'Kéo góc 15°', toolIcon: '🔴', applyParams: { oscType: 'pendulum', length: 1.0, amplitude: 15, isPlaying: true }, subtitle: 'Tại biên 15°, vật có thế năng cực đại và vận tốc bằng 0.' },
      { id: 's2', tx: 'Tăng biên độ góc lên α₀ = 28° để tăng cơ năng toàn phần', toolLabel: 'Tăng biên độ 28°', toolIcon: '⚡', applyParams: { oscType: 'pendulum', length: 1.0, amplitude: 28, isPlaying: true }, subtitle: 'Biên độ lớn hơn giúp vật xuống vị trí cân bằng với tốc độ lớn hơn.' },
      { id: 's3', tx: 'Tạm dừng mô phỏng để quan sát vị trí và đọc chu kì T', toolLabel: 'Ghi chu kì T', toolIcon: '⏱️', applyParams: { oscType: 'pendulum', length: 1.0, amplitude: 20, isPlaying: true }, subtitle: 'Bỏ qua lực cản, cơ năng con lắc được bảo toàn trong suốt quá trình dao động.' }
    ],
    obs: [['Trong quá trình con lắc đi từ biên về vị trí cân bằng', ['Thế năng giảm dần và chuyển hóa hoàn toàn thành động năng', 'Cả động năng và thế năng đều tăng', 'Cơ năng giảm về 0']]],
    q: [
      { q: 'Tại vị trí biên (cao nhất) của con lắc đơn, vận tốc và thế năng là:', o: ['Vận tốc bằng 0, thế năng cực đại', 'Vận tốc cực đại, thế năng bằng 0', 'Cả hai đều bằng 0'], w: 'Vật dừng tức thời ở vị trí biên rồi đổi chiều chuyển động.' }
    ],
    don: 'Dừng con lắc nhẹ nhàng bằng tay trước khi tháo dây.'
  },

  // ================= LỚP 11 (8 thí nghiệm) =================
  {
    id: 'vl11-con-lac-don', lop: 11, ch: '11-1', chName: 'Lớp 11 — Dao động & Sóng cơ', bai: 'Bài 2', tr: 12,
    ten: 'Khảo sát chu kì dao động của Con lắc đơn',
    muc: 'Kiểm chứng công thức chu kì T = 2π√(l/g) phụ thuộc vào chiều dài dây treo l.',
    dc: 'Giá treo con lắc, dây treo điều chỉnh chiều dài 0.4 m – 2.0 m, đồng hồ đo chu kì.',
    sceneType: 'oscillation',
    initParams: { oscType: 'pendulum', length: 0.5, amplitude: 12, isPlaying: true },
    pt: ['T = 2π√(l / g)  |  f = 1 / T  |  ω = √(g / l)'],
    pre: { q: 'Nếu tăng chiều dài dây treo con lắc đơn lên 4 lần thì chu kì T sẽ:', o: ['Tăng lên 2 lần', 'Tăng lên 4 lần', 'Giảm đi 2 lần'] },
    hazards: ['co'], safetyRule: 'Thả con lắc nhẹ nhàng không truyền vận tốc ban đầu, góc lệch nhỏ.',
    sq: { q: 'Để giảm sai số khi đo chu kì T bằng đồng hồ bấm giây, em nên:', o: ['Đo thời gian của 10 dao động toàn phần rồi chia cho 10', 'Chỉ đo 1/2 dao động', 'Đo khi con lắc quay tròn'], w: 'Đo nhiều chu kì liên tiếp giúp giảm sai số phản xạ bấm đồng hồ.' },
    steps: [
      { id: 's1', tx: 'Đặt chiều dài dây ngắn l = 0.5 m và đọc chu kì T ≈ 1.42 s', toolLabel: 'Dây ngắn l = 0.5 m', toolIcon: '📏', applyParams: { oscType: 'pendulum', length: 0.5, amplitude: 12, isPlaying: true }, subtitle: 'Với l = 0.5 m, con lắc dao động nhanh, chu kì T = 1.419 s.' },
      { id: 's2', tx: 'Tăng chiều dài dây lên l = 1.0 m (đồng hồ quả lắc chuẩn 2 giây)', toolLabel: 'Dây l = 1.0 m', toolIcon: '🕰️', applyParams: { oscType: 'pendulum', length: 1.0, amplitude: 12, isPlaying: true }, subtitle: 'Tại l = 1.0 m, chu kì T ≈ 2.007 s.' },
      { id: 's3', tx: 'Tăng chiều dài dây gấp 4 lần ban đầu (l = 2.0 m) để kiểm chứng T tăng 2 lần', toolLabel: 'Dây dài l = 2.0 m', toolIcon: '📐', applyParams: { oscType: 'pendulum', length: 2.0, amplitude: 12, isPlaying: true }, subtitle: 'Tại l = 2.0 m, T = 2.838 s — đúng gấp đôi chu kì tại l = 0.5 m!' }
    ],
    obs: [['Khi tăng chiều dài dây l từ 0.5 m lên 2.0 m (gấp 4 lần)', ['Chu kì T tăng đúng gấp 2 lần (từ 1.42 s lên 2.84 s)', 'Chu kì T tăng gấp 4 lần', 'Chu kì T không đổi']]],
    q: [
      { q: 'Chu kì dao động nhỏ của con lắc đơn tỉ lệ thuận với:', o: ['Căn bậc hai chiều dài dây √l', 'Chiều dài dây l', 'Khối lượng quả nặng m'], w: 'Theo công thức T = 2π√(l/g).' }
    ],
    don: 'Thu gọn dây treo tránh rối dây.'
  },
  {
    id: 'vl11-con-lac-lo-xo', lop: 11, ch: '11-1', chName: 'Lớp 11 — Dao động & Sóng cơ', bai: 'Bài 3', tr: 16,
    ten: 'Khảo sát dao động của Con lắc lò xo',
    muc: 'Khảo sát sự phụ thuộc của chu kì con lắc lò xo vào độ cứng k và khối lượng vật m.',
    dc: 'Lò xo có độ cứng k thay đổi được, bộ quả nặng 0.2 kg – 2.0 kg, giá thí nghiệm.',
    sceneType: 'oscillation',
    initParams: { oscType: 'spring', springK: 20, mass: 0.5, amplitude: 18, isPlaying: true },
    pt: ['T = 2π√(m / k)  |  ω = √(k / m)  |  F_đh = -k·x'],
    pre: { q: 'Khi thay lò xo cứng hơn (tăng độ cứng k lên 4 lần), con lắc lò xo sẽ dao động:', o: ['Nhanh hơn (chu kì T giảm 2 lần)', 'Chậm hơn (chu kì T tăng 2 lần)', 'Không thay đổi chu kì'] },
    hazards: ['co'], safetyRule: 'Không kéo lò xo vượt quá giới hạn đàn hồi tránh làm dãn hỏng lò xo.',
    sq: { q: 'Độ cứng k của lò xo có đơn vị chuẩn SI là:', o: ['N/m', 'N·m', 'kg/m'], w: 'Từ F = k·Δl suy ra k = F / Δl có đơn vị N/m.' },
    steps: [
      { id: 's1', tx: 'Lắp lò xo k = 10 N/m, vật m = 0.5 kg và quan sát chu kì T', toolLabel: 'Lò xo mềm k = 10', toolIcon: '🌀', applyParams: { oscType: 'spring', springK: 10, mass: 0.5, isPlaying: true }, subtitle: 'Với k = 10 N/m, m = 0.5 kg: chu kì T ≈ 1.405 s.' },
      { id: 's2', tx: 'Tăng độ cứng lò xo gấp 4 lần (k = 40 N/m) để kiểm chứng T giảm một nửa', toolLabel: 'Lò xo cứng k = 40', toolIcon: '⚡', applyParams: { oscType: 'spring', springK: 40, mass: 0.5, isPlaying: true }, subtitle: 'Tăng k gấp 4 lần làm T giảm đúng một nửa còn 0.702 s!' },
      { id: 's3', tx: 'Tăng khối lượng vật nặng lên m = 2.0 kg (k = 40 N/m)', toolLabel: 'Tăng m = 2.0 kg', toolIcon: '🏋️', applyParams: { oscType: 'spring', springK: 40, mass: 2.0, isPlaying: true }, subtitle: 'Tăng khối lượng m gấp 4 lần làm chu kì T tăng trở lại 1.405 s.' }
    ],
    obs: [['Sự phụ thuộc của chu kì T con lắc lò xo vào m và k', ['T tỉ lệ thuận với √m và tỉ lệ nghịch với √k', 'T tỉ lệ thuận với k', 'T không phụ thuộc khối lượng m']]],
    q: [
      { q: 'Con lắc lò xo gồm vật m = 0.5 kg và k = 50 N/m có tần số góc ω bằng:', o: ['10 rad/s', '100 rad/s', '5 rad/s'], w: 'ω = √(k/m) = √(50/0.5) = √100 = 10 rad/s.' }
    ],
    don: 'Tháo quả nặng khỏi lò xo để lò xo trở về chiều dài tự nhiên.'
  },
  {
    id: 'vl11-song-co', lop: 11, ch: '11-1', chName: 'Lớp 11 — Dao động & Sóng cơ', bai: 'Bài 8', tr: 36,
    ten: 'Khảo sát Sóng cơ hình sin & Bước sóng λ',
    muc: 'Quan sát sự truyền sóng ngang trên dây, xác định bước sóng λ, tần số f và biên độ A.',
    dc: 'Máy phát tần số, dây đàn hồi mô phỏng 3D, thước đo bước sóng.',
    sceneType: 'waves',
    initParams: { waveAmp: 0.4, waveFreq: 1.5, waveSpeed: 4.5, isPlaying: true },
    pt: ['λ = v / f = v · T', 'u(x, t) = A · sin(2π(x/λ − f·t))'],
    pre: { q: 'Giữ nguyên tốc độ truyền sóng v trên dây, nếu tăng tần số phát sóng f lên 2 lần thì bước sóng λ sẽ:', o: ['Giảm đi một nửa', 'Tăng lên gấp đôi', 'Không thay đổi'] },
    hazards: ['co'], safetyRule: 'Điều chỉnh biên độ máy rung vừa phải để tránh đứt dây đàn hồi.',
    sq: { q: 'Bước sóng λ là khoảng cách giữa:', o: ['Hai đỉnh sóng (ngọn sóng) liên tiếp trên cùng phương truyền', 'Một đỉnh và một hõm sóng liên tiếp', 'Hai điểm bất kì trên dây'], w: 'Khoảng cách giữa hai điểm gần nhau nhất dao động cùng pha là 1 bước sóng λ.' },
    steps: [
      { id: 's1', tx: 'Phát sóng với tần số f = 1.5 Hz, tốc độ v = 4.5 m/s → bước sóng λ = 3.0 m', toolLabel: 'Tần số f = 1.5 Hz', toolIcon: '〰️', applyParams: { waveAmp: 0.45, waveFreq: 1.5, waveSpeed: 4.5, isPlaying: true }, subtitle: 'Với f = 1.5 Hz và v = 4.5 m/s, bước sóng λ = 4.5 / 1.5 = 3.0 m.' },
      { id: 's2', tx: 'Tăng tần số lên gấp đôi f = 3.0 Hz và quan sát các đỉnh sóng xít gần lại', toolLabel: 'Tăng f = 3.0 Hz', toolIcon: '📶', applyParams: { waveAmp: 0.45, waveFreq: 3.0, waveSpeed: 4.5, isPlaying: true }, subtitle: 'Tần số tăng gấp đôi làm bước sóng λ giảm một nửa còn 1.5 m!' },
      { id: 's3', tx: 'Tăng biên độ sóng A = 0.7 m để quan sát năng lượng sóng lớn hơn', toolLabel: 'Tăng biên độ A', toolIcon: '🔊', applyParams: { waveAmp: 0.7, waveFreq: 3.0, waveSpeed: 4.5, isPlaying: true }, subtitle: 'Biên độ A tăng làm đỉnh sóng cao hơn nhưng bước sóng λ không đổi.' }
    ],
    obs: [['Khi tăng tần số f (giữ nguyên tốc độ v)', ['Bước sóng λ giảm tỉ lệ nghịch với tần số f', 'Bước sóng λ tăng theo f', 'Sóng ngừng truyền']]],
    q: [
      { q: 'Sóng truyền với tốc độ 6 m/s và tần số 2 Hz có bước sóng bằng:', o: ['3,0 m', '12 m', '0,33 m'], w: 'λ = v / f = 6 / 2 = 3,0 m.' }
    ],
    don: 'Tắt máy phát tần số về 0 Hz trước khi tháo dây.'
  },
  {
    id: 'vl11-lang-kinh', lop: 11, ch: '11-2', chName: 'Lớp 11 — Quang học & Thấu kính', bai: 'Bài 11', tr: 48,
    ten: 'Khúc xạ & Tán sắc ánh sáng trắng qua Lăng kính',
    muc: 'Quan sát chùm sáng trắng tách thành dải quang phổ 7 màu (Đỏ → Tím) qua lăng kính thủy tinh.',
    dc: 'Đèn chiếu khe hẹp ánh sáng trắng, lăng kính thủy tinh tam giác, màn hứng quang phổ.',
    sceneType: 'optics_prism',
    initParams: { incidentAngle: 35, refractiveIndex: 1.50 },
    pt: ['sin(i) = n · sin(r)', 'n_tím > n_chàm > ... > n_đỏ ⇒ Tia tím lệch nhiều nhất'],
    pre: { q: 'Khi chiếu tia sáng trắng qua lăng kính, tia màu nào bị lệch nhiều nhất về phía đáy?', o: ['Tia Tím', 'Tia Đỏ', 'Tia Vàng'] },
    hazards: ['quang'], safetyRule: 'Không nhìn trực tiếp vào khe đèn chiếu sáng; cầm lăng kính bằng hai mặt đáy tránh in dấu vân tay.',
    sq: { q: 'Nguyên nhân chính gây ra hiện tượng tán sắc ánh sáng qua lăng kính là:', o: ['Chiết suất thủy tinh khác nhau đối với các ánh sáng đơn sắc khác nhau', 'Thủy tinh tự nhuộm màu ánh sáng', 'Lăng kính làm tăng tốc độ ánh sáng'], w: 'Ánh sáng tím có bước sóng ngắn hơn nên có chiết suất lớn hơn ánh sáng đỏ.' },
    steps: [
      { id: 's1', tx: 'Chiếu chùm sáng trắng vào lăng kính với góc tới i = 35°', toolLabel: 'Chiếu sáng i = 35°', toolIcon: '🔦', applyParams: { incidentAngle: 35, refractiveIndex: 1.50 }, subtitle: 'Chùm sáng trắng bắt đầu tách thành dải màu liên tục từ Đỏ đến Tím.' },
      { id: 's2', tx: 'Tăng góc tới lên i = 58° để mở rộng dải quang phổ trên màn', toolLabel: 'Tăng góc tới 58°', toolIcon: '🌈', applyParams: { incidentAngle: 58, refractiveIndex: 1.50 }, subtitle: 'Góc tới lớn hơn làm góc tách Δr giữa tia Đỏ và tia Tím rộng hơn rõ rệt.' },
      { id: 's3', tx: 'Đổi sang lăng kính thủy tinh chiết suất cao n = 1.68 (Flint glass)', toolLabel: 'Lăng kính n = 1.68', toolIcon: '💎', applyParams: { incidentAngle: 58, refractiveIndex: 1.68 }, subtitle: 'Chiết suất cao uốn cong chùm tia mạnh hơn về phía đáy lăng kính.' }
    ],
    obs: [['Thứ tự dải màu quang phổ từ tia lệch ít nhất đến lệch nhiều nhất', ['Đỏ → Cam → Vàng → Lục → Lam → Chàm → Tím', 'Tím → Lam → Vàng → Đỏ', 'Chỉ có 2 màu Đỏ và Xanh']]],
    q: [
      { q: 'Trong chân không, ánh sáng Đỏ và ánh sáng Tím truyền đi với tốc độ:', o: ['Bằng nhau (c = 3·10⁸ m/s)', 'Tia Đỏ nhanh hơn tia Tím', 'Tia Tím nhanh hơn tia Đỏ'], w: 'Trong chân không mọi ánh sáng đơn sắc đều có cùng tốc độ c; chỉ trong môi trường vật chất mới khác nhau.' }
    ],
    don: 'Tắt đèn nguồn sáng, cất lăng kính vào hộp lót nhung.'
  },
  {
    id: 'vl11-tk-hoitu', lop: 11, ch: '11-2', chName: 'Lớp 11 — Quang học & Thấu kính', bai: 'Bài 29', tr: 120,
    ten: 'Khảo sát sự tạo ảnh qua Thấu kính Hội tụ',
    muc: 'Dựng đường truyền 3 tia sáng đặc biệt và xác định tính chất ảnh thật / ảnh ảo của thấu kính hội tụ.',
    dc: 'Giá quang học, thấu kính hội tụ f = 1.0 m, vật sáng, màn hứng ảnh.',
    sceneType: 'lens',
    initParams: { lensType: 'converging', focalLength: 1.0, objectDist: 2.5 },
    pt: ['1/f = 1/d + 1/d′  |  k = -d′/d', 'd > f: Ảnh thật ngược chiều  |  d < f: Ảnh ảo cùng chiều lớn hơn vật'],
    pre: { q: 'Đặt vật sáng cách thấu kính hội tụ đúng d = 2f sẽ thu được ảnh:', o: ['Ảnh thật, ngược chiều, lớn bằng vật', 'Ảnh ảo, lớn hơn vật', 'Không thu được ảnh'] },
    hazards: ['quang'], safetyRule: 'Cầm thấu kính ở vành khung kim loại, tránh làm rơi vỡ mặt kính.',
    sq: { q: 'Tia sáng đi qua quang tâm O của thấu kính mỏng sẽ:', o: ['Truyền thẳng không bị đổi hướng', 'Đi qua tiêu điểm ảnh F′', 'Phản xạ ngược lại'], w: 'Tia qua quang tâm O truyền thẳng.' },
    steps: [
      { id: 's1', tx: 'Đặt vật ở xa d = 2.6 m (d > 2f) và quan sát ảnh thật nhỏ hơn vật trên màn', toolLabel: 'Vật xa d = 2.6 m', toolIcon: '🕯️', applyParams: { lensType: 'converging', focalLength: 1.0, objectDist: 2.6 }, subtitle: 'Khi d > 2f, thấu kính cho ảnh thật, ngược chiều và nhỏ hơn vật.' },
      { id: 's2', tx: 'Dịch vật đến đúng d = 2.0 m (= 2f) để thu ảnh thật lớn bằng vật (k = -1)', toolLabel: 'Vật tại d = 2f', toolIcon: '🎯', applyParams: { lensType: 'converging', focalLength: 1.0, objectDist: 2.0 }, subtitle: 'Tại d = 2f = 2.0 m, d′ = 2.0 m và độ phóng đại k = -1 (ảnh bằng vật)!' },
      { id: 's3', tx: 'Đưa vật vào trong tiêu cự d = 0.7 m (d < f) để quan sát chế độ kính lúp (ảnh ảo)', toolLabel: 'Trong tiêu cự d = 0.7 m', toolIcon: '🔍', applyParams: { lensType: 'converging', focalLength: 1.0, objectDist: 0.7 }, subtitle: 'Khi d < f, chùm tia ló phân kì cho ảnh ảo, cùng chiều, lớn hơn vật (nguyên lý kính lúp).' }
    ],
    obs: [['Khi dịch vật từ ngoài tiêu cự (d > f) vào trong tiêu cự (d < f)', ['Ảnh chuyển từ ảnh thật ngược chiều sang ảnh ảo cùng chiều lớn hơn vật', 'Ảnh luôn là ảnh thật', 'Ảnh luôn nhỏ hơn vật']]],
    q: [
      { q: 'Vật đặt cách thấu kính hội tụ f = 1,0 m một khoảng d = 1,5 m. Vị trí ảnh d′ là:', o: ['3,0 m (ảnh thật)', '0,6 m', '-3,0 m (ảnh ảo)'], w: '1/d′ = 1/1 - 1/1.5 = 1/3 ⇒ d′ = 3,0 m.' }
    ],
    don: 'Tắt đèn vật sáng, đặt thấu kính vào giá bảo vệ.'
  },
  {
    id: 'vl11-tk-phanki', lop: 11, ch: '11-2', chName: 'Lớp 11 — Quang học & Thấu kính', bai: 'Bài 29', tr: 122,
    ten: 'Khảo sát sự tạo ảnh qua Thấu kính Phân kì',
    muc: 'Chứng minh thấu kính phân kì luôn cho ảnh ảo, cùng chiều, nhỏ hơn vật (ứng dụng kính cận thị).',
    dc: 'Giá quang học, thấu kính phân kì f = -1.2 m, vật sáng.',
    sceneType: 'lens',
    initParams: { lensType: 'diverging', focalLength: 1.2, objectDist: 2.4 },
    pt: ['f < 0  |  1/f = 1/d + 1/d′', 'Luôn có d′ < 0 và 0 < k < 1 (Ảnh ảo, cùng chiều, nhỏ hơn vật)'],
    pre: { q: 'Thấu kính phân kì được dùng làm kính đeo mắt để khắc phục tật nào?', o: ['Tật cận thị', 'Tật viễn thị', 'Không dùng làm kính mắt'] },
    hazards: ['quang'], safetyRule: 'Tránh chạm tay trực tiếp lên bề mặt lõm của thấu kính phân kì.',
    sq: { q: 'Tiêu cự f của thấu kính phân kì theo quy ước dấu có giá trị:', o: ['Âm (f < 0)', 'Dương (f > 0)', 'Bằng 0'], w: 'Thấu kính phân kì có tiêu cự f < 0 và độ tụ D < 0.' },
    steps: [
      { id: 's1', tx: 'Lắp thấu kính phân kì f = -1.2 m, đặt vật ở d = 2.4 m', toolLabel: 'Đặt vật d = 2.4 m', toolIcon: '👓', applyParams: { lensType: 'diverging', focalLength: 1.2, objectDist: 2.4 }, subtitle: 'Chùm tia ló loe rộng ra, đường kéo dài cắt nhau tạo ảnh ảo nhỏ hơn vật (d′ = -0.8 m).' },
      { id: 's2', tx: 'Đưa vật lại gần d = 1.2 m để xem ảnh ảo thay đổi kích thước thế nào', toolLabel: 'Dịch gần d = 1.2 m', toolIcon: '📏', applyParams: { lensType: 'diverging', focalLength: 1.2, objectDist: 1.2 }, subtitle: 'Vật lại gần thì ảnh ảo lớn hơn một chút (k = 0.5) nhưng vẫn luôn nhỏ hơn vật!' }
    ],
    obs: [['Tính chất ảnh của vật thật qua thấu kính phân kì ở mọi vị trí d', ['Luôn là ảnh ảo, cùng chiều và nhỏ hơn vật', 'Có thể thu được ảnh thật trên màn', 'Luôn lớn hơn vật']]],
    q: [
      { q: 'Vật thật đặt cách thấu kính phân kì f = -1,2 m một khoảng d = 1,2 m cho ảnh có độ phóng đại k bằng:', o: ['0,5', '-1,0', '2,0'], w: 'd′ = (d·f)/(d - f) = (1.2×(-1.2))/2.4 = -0.6 m ⇒ k = -d′/d = +0,5.' }
    ],
    don: 'Lau nhẹ thấu kính bằng khăn mềm và cất vào hộp.'
  },
  {
    id: 'vl11-dinh-luat-om', lop: 11, ch: '11-3', chName: 'Lớp 11 — Dòng điện & Mạch điện', bai: 'Bài 22', tr: 88,
    ten: 'Thí nghiệm kiểm chứng Định luật Ôm (I = U / R)',
    muc: 'Khảo sát sự phụ thuộc tỉ lệ thuận của cường độ dòng điện I vào hiệu điện thế U và tỉ lệ nghịch với R.',
    dc: 'Nguồn điện điều chỉnh 0–24 V, điện trở mẫu, Ampe kế & Vôn kế số, bóng đèn.',
    sceneType: 'ohm',
    initParams: { voltage: 6, resistance: 12 },
    pt: ['I = U / R  |  P = U · I = I² · R'],
    pre: { q: 'Giữ nguyên điện trở R = 12 Ω, nếu tăng hiệu điện thế U từ 6 V lên 24 V thì cường độ dòng điện I sẽ:', o: ['Tăng gấp 4 lần (từ 0,5 A lên 2,0 A)', 'Giảm đi 4 lần', 'Không thay đổi'] },
    hazards: ['dien'], safetyRule: 'Không chỉnh hiệu điện thế vượt quá giá trị định mức của bóng đèn và điện trở.',
    sq: { q: 'Ampe kế dùng để đo cường độ dòng điện phải được mắc như thế nào trong mạch?', o: ['Mắc nối tiếp với đoạn mạch cần đo', 'Mắc song song với nguồn điện', 'Mắc tùy ý'], w: 'Ampe kế có điện trở rất nhỏ nên bắt buộc mắc nối tiếp để tránh đoản mạch.' },
    steps: [
      { id: 's1', tx: 'Đặt nguồn U = 6 V, điện trở R = 12 Ω và đọc số chỉ Ampe kế I = 0.50 A', toolLabel: 'Nguồn U = 6 V', toolIcon: '🔋', applyParams: { voltage: 6, resistance: 12 }, subtitle: 'Tại U = 6 V, R = 12 Ω: dòng điện I = 0.50 A, bóng đèn sáng dịu.' },
      { id: 's2', tx: 'Tăng hiệu điện thế lên U = 12 V (giữ R = 12 Ω) → I tăng gấp đôi (1.00 A)', toolLabel: 'Tăng U = 12 V', toolIcon: '⚡', applyParams: { voltage: 12, resistance: 12 }, subtitle: 'U tăng 2 lần làm I tăng 2 lần lên 1.00 A, bóng đèn sáng rõ hơn!' },
      { id: 's3', tx: 'Tăng U lên 24 V → I = 2.00 A, đèn sáng rực rỡ', toolLabel: 'Tăng U = 24 V', toolIcon: '💡', applyParams: { voltage: 24, resistance: 12 }, subtitle: 'Tỉ số U / I luôn không đổi bằng đúng R = 12 Ω — kiểm chứng Định luật Ôm!' }
    ],
    obs: [['Khi giữ nguyên R = 12 Ω và tăng U từ 6 V → 12 V → 24 V', ['Cường độ I tăng tỉ lệ thuận 0.5 A → 1.0 A → 2.0 A, đèn sáng mạnh dần', 'Cường độ I giảm dần', 'Đèn tắt']]],
    q: [
      { q: 'Đồ thị biểu diễn cường độ dòng điện I theo hiệu điện thế U của một điện trở R là:', o: ['Đường thẳng đi qua gốc tọa độ O', 'Đường cong parabol', 'Đường thẳng song song trục hoành'], w: 'I = (1/R)·U là hàm bậc nhất tỉ lệ thuận.' }
    ],
    don: 'Vặn núm nguồn điện về 0 V và tắt công tắc nguồn.'
  },
  {
    id: 'vl11-ghep-dien-tro', lop: 11, ch: '11-3', chName: 'Lớp 11 — Dòng điện & Mạch điện', bai: 'Bài 23', tr: 94,
    ten: 'Lắp ráp mạch điện Nối tiếp & Song song',
    muc: 'So sánh điện trở tương đương Rtd, cường độ dòng điện và độ sáng đèn giữa mạch nối tiếp và song song.',
    dc: 'Nguồn 12 V, hai điện trở R1 = 10 Ω và R2 = 20 Ω, công tắc K, bảng mạch 3D.',
    sceneType: 'circuit',
    initParams: { voltage: 12, r1: 10, r2: 20, circuitType: 'series', switchOn: false },
    pt: ['Nối tiếp: Rtd = R1 + R2  |  I = I1 = I2', 'Song song: 1/Rtd = 1/R1 + 1/R2  |  U = U1 = U2'],
    pre: { q: 'Cùng dùng nguồn 12 V và 2 điện trở 10 Ω, 20 Ω, cách mắc nào cho dòng điện mạch chính lớn hơn?', o: ['Mắc Song song (Rtd nhỏ hơn)', 'Mắc Nối tiếp', 'Hai cách cho dòng điện bằng nhau'] },
    hazards: ['dien'], safetyRule: 'Luôn kiểm tra mạch khi công tắc K đang NGẮT trước khi đóng điện.',
    sq: { q: 'Trong mạch điện gia đình, các bóng đèn và thiết bị điện được mắc theo kiểu nào?', o: ['Mắc song song để cùng hiệu điện thế 220 V và hoạt động độc lập', 'Mắc nối tiếp để tiết kiệm dây', 'Mắc hỗn hợp ngẫu nhiên'], w: 'Mắc song song giúp tắt 1 đèn các đèn khác vẫn sáng bình thường.' },
    steps: [
      { id: 's1', tx: 'Lắp mạch Nối tiếp R1 = 10 Ω, R2 = 20 Ω và đóng công tắc K', toolLabel: 'Đóng K (Nối tiếp)', toolIcon: '🔌', applyParams: { voltage: 12, r1: 10, r2: 20, circuitType: 'series', switchOn: true }, subtitle: 'Mạch nối tiếp: Rtd = 30 Ω, dòng điện I = 12/30 = 0.40 A.' },
      { id: 's2', tx: 'Chuyển mạch sang ghép Song song để so sánh Rtd và dòng điện chính', toolLabel: 'Chuyển Song song', toolIcon: '⚡', applyParams: { voltage: 12, r1: 10, r2: 20, circuitType: 'parallel', switchOn: true }, subtitle: 'Mạch song song: Rtd giảm mạnh còn 6.67 Ω, dòng điện mạch chính tăng vọt lên 1.80 A!' },
      { id: 's3', tx: 'Ngắt công tắc K để kiểm chứng dòng điện toàn mạch giảm về 0 A', toolLabel: 'Ngắt công tắc K', toolIcon: '🛑', applyParams: { voltage: 12, r1: 10, r2: 20, circuitType: 'parallel', switchOn: false }, subtitle: 'Khi ngắt công tắc K, mạch hở nên I = 0 A và đèn tắt an toàn.' }
    ],
    obs: [['So sánh điện trở tương đương Rtd giữa hai kiểu mắc', ['Mắc song song có Rtd nhỏ hơn cả R1 và R2, dòng điện chính lớn hơn hẳn nối tiếp', 'Mắc nối tiếp có dòng điện lớn hơn', 'Không khác nhau']]],
    q: [
      { q: 'Hai điện trở R1 = 10 Ω và R2 = 10 Ω mắc song song có điện trở tương đương là:', o: ['5 Ω', '20 Ω', '10 Ω'], w: 'Rtd = (10×10)/(10+10) = 5 Ω.' }
    ],
    don: 'Ngắt công tắc K và thu gọn dây nối.'
  },

  // ================= LỚP 12 (6 thí nghiệm) =================
  {
    id: 'vl12-cong-suat-nhiet', lop: 12, ch: '12-1', chName: 'Lớp 12 — Nhiệt học & Công suất điện', bai: 'Bài 25', tr: 104,
    ten: 'Khảo sát Công suất điện & Định luật Joule–Lenz',
    muc: 'Khảo sát công suất tiêu thụ P = U²/R và độ sáng bóng đèn khi thay đổi điện trở tải.',
    dc: 'Nguồn 18 V, biến trở 4 Ω – 36 Ω, bóng đèn, đồng hồ đo công suất.',
    sceneType: 'ohm',
    initParams: { voltage: 18, resistance: 36 },
    pt: ['P = U · I = I² · R = U² / R', 'Q = I² · R · t (Định luật Joule–Lenz)'],
    pre: { q: 'Với cùng hiệu điện thế U = 18 V, khi giảm điện trở R từ 36 Ω xuống 9 Ω thì công suất P sẽ:', o: ['Tăng gấp 4 lần', 'Giảm 4 lần', 'Tăng gấp 2 lần'] },
    hazards: ['dien', 'nhiet'], safetyRule: 'Bóng đèn và điện trở công suất lớn có thể nóng bỏng, không chạm tay trực tiếp.',
    sq: { q: 'Đơn vị đo công suất điện P là:', o: ['Watt (W)', 'Joule (J)', 'Ampe (A)'], w: '1 W = 1 V · 1 A = 1 J/s.' },
    steps: [
      { id: 's1', tx: 'Đặt U = 18 V, R = 36 Ω → đọc công suất P = 9 W', toolLabel: 'R = 36 Ω (P = 9 W)', toolIcon: '🔌', applyParams: { voltage: 18, resistance: 36 }, subtitle: 'Tại R = 36 Ω: I = 0.5 A và công suất tiêu thụ P = 9.0 W.' },
      { id: 's2', tx: 'Giảm biến trở xuống R = 18 Ω → công suất tăng gấp đôi (18 W)', toolLabel: 'Giảm R = 18 Ω', toolIcon: '🔥', applyParams: { voltage: 18, resistance: 18 }, subtitle: 'R giảm một nửa làm I = 1.0 A và P = 18.0 W.' },
      { id: 's3', tx: 'Giảm biến trở xuống R = 9 Ω → công suất tăng gấp 4 lần (36 W)', toolLabel: 'Giảm R = 9 Ω', toolIcon: '💡', applyParams: { voltage: 18, resistance: 9 }, subtitle: 'Tại R = 9 Ω, I = 2.0 A và công suất P = 36.0 W, đèn sáng chói!' }
    ],
    obs: [['Khi giữ nguyên U = 18 V và giảm R từ 36 Ω xuống 9 Ω', ['Công suất tiêu thụ P tăng gấp 4 lần (từ 9 W lên 36 W)', 'Công suất P không đổi', 'Công suất P giảm còn 2.25 W']]],
    q: [
      { q: 'Một điện trở R = 10 Ω có dòng điện I = 2 A chạy qua thì công suất tỏa nhiệt là:', o: ['40 W', '20 W', '100 W'], w: 'P = I² · R = 2² · 10 = 40 W.' }
    ],
    don: 'Tắt nguồn và chờ điện trở nguội trước khi cất.'
  },
  {
    id: 'vl12-tu-truong-solenoid', lop: 12, ch: '12-2', chName: 'Lớp 12 — Từ trường & Cảm ứng điện từ', bai: 'Bài 14', tr: 58,
    ten: 'Khảo sát Từ trường trong lòng ống dây Solenoid',
    muc: 'Quan sát phổ đường sức từ bên trong và ngoài ống dây có dòng điện và kiểm chứng công thức B.',
    dc: 'Ống dây Solenoid N vòng dài L, nguồn dòng 1 chiều 0–5 A, cảm biến từ trường (Tesla kế).',
    sceneType: 'magnetic',
    initParams: { magCurrent: 1.0, coilTurns: 400, coilLen: 0.25 },
    pt: ['B = 4π·10⁻⁷ · (N / L) · I  (Tesla)', 'Trong lòng ống dây dài, từ trường là từ trường đều'],
    pre: { q: 'Nếu tăng cường độ dòng điện I qua ống dây lên 3 lần, cảm ứng từ B trong lòng ống dây sẽ:', o: ['Tăng lên 3 lần', 'Tăng lên 9 lần', 'Giảm 3 lần'] },
    hazards: ['dien', 'tu'], safetyRule: 'Không chạy dòng điện quá lớn kéo dài tránh làm nóng lớp cách điện của cuộn dây đồng.',
    sq: { q: 'Đơn vị đo cảm ứng từ B trong hệ SI là:', o: ['Tesla (T)', 'Vôn (V)', 'Ôm (Ω)'], w: 'Cảm ứng từ đo bằng Tesla (T), 1 mT = 10⁻³ T.' },
    steps: [
      { id: 's1', tx: 'Cấp dòng điện I = 1.0 A qua ống dây 400 vòng dài 0.25 m và đọc cảm ứng từ B', toolLabel: 'Dòng điện I = 1 A', toolIcon: '🧲', applyParams: { magCurrent: 1.0, coilTurns: 400, coilLen: 0.25 }, subtitle: 'Tại I = 1 A, N = 400 vòng: B ≈ 2.011 mT, đường sức từ song song đều trong lòng ống.' },
      { id: 's2', tx: 'Tăng dòng điện lên I = 3.0 A để kiểm chứng B tăng gấp 3 lần', toolLabel: 'Tăng I = 3.0 A', toolIcon: '⚡', applyParams: { magCurrent: 3.0, coilTurns: 400, coilLen: 0.25 }, subtitle: 'Tại I = 3 A, cảm ứng từ B tăng đúng 3 lần lên 6.032 mT!' },
      { id: 's3', tx: 'Tăng số vòng dây lên N = 1000 vòng để tạo từ trường mạnh trên 15 mT', toolLabel: 'Tăng N = 1000 vòng', toolIcon: '🌀', applyParams: { magCurrent: 3.0, coilTurns: 1000, coilLen: 0.25 }, subtitle: 'Với N = 1000 vòng và I = 3 A, cảm ứng từ đạt 15.08 mT!' }
    ],
    obs: [['Hình dạng các đường sức từ bên trong lòng ống dây Solenoid dài', ['Các đường thẳng song song, cách đều nhau (từ trường đều)', 'Các đường cong hỗn loạn', 'Không có đường sức từ bên trong']]],
    q: [
      { q: 'Để tăng cảm ứng từ B trong lòng ống dây Solenoid, ta có thể:', o: ['Tăng cường độ dòng điện I hoặc tăng mật độ vòng dây N/L', 'Kéo giãn ống dây cho thưa vòng', 'Ngắt dòng điện'], w: 'B tỉ lệ thuận với I và mật độ vòng dây n = N/L.' }
    ],
    don: 'Ngắt nguồn điện cấp cho cuộn dây.'
  },
  {
    id: 'vl12-mat-do-vong-day', lop: 12, ch: '12-2', chName: 'Lớp 12 — Từ trường & Cảm ứng điện từ', bai: 'Bài 15', tr: 64,
    ten: 'Ảnh hưởng của chiều dài ống dây L đến Cảm ứng từ B',
    muc: 'Chứng minh với cùng số vòng N và dòng điện I, ống dây càng ngắn (quấn dày hơn) thì B càng lớn.',
    dc: 'Ống dây thay đổi chiều dài L = 0.10 m – 0.50 m, nguồn 2.5 A, cảm biến Tesla.',
    sceneType: 'magnetic',
    initParams: { magCurrent: 2.5, coilTurns: 600, coilLen: 0.50 },
    pt: ['n = N / L (mật độ vòng/mét)', 'B = 4π·10⁻⁷ · n · I ⇒ B tỉ lệ nghịch với L'],
    pre: { q: 'Giữ nguyên N = 600 vòng và I = 2.5 A, nếu nén chiều dài ống dây L giảm một nửa thì B sẽ:', o: ['Tăng gấp đôi', 'Giảm một nửa', 'Không đổi'] },
    hazards: ['dien', 'tu'], safetyRule: 'Giữ dòng điện ổn định trong suốt quá trình đo.',
    sq: { q: 'Đại lượng n = N/L trong công thức B = 4π·10⁻⁷·n·I gọi là:', o: ['Số vòng dây trên một đơn vị chiều dài (vòng/m)', 'Tổng điện trở dây', 'Diện tích tiết diện ống'], w: 'Mật độ vòng dây quyết định độ mạnh của từ trường.' },
    steps: [
      { id: 's1', tx: 'Đo cảm ứng từ khi ống dây dài L = 0.50 m (N = 600, I = 2.5 A)', toolLabel: 'Ống dài L = 0.50 m', toolIcon: '📏', applyParams: { magCurrent: 2.5, coilTurns: 600, coilLen: 0.50 }, subtitle: 'Khi L = 0.50 m, mật độ n = 1200 vòng/m → B = 3.77 mT.' },
      { id: 's2', tx: 'Thu gọn chiều dài ống dây còn một nửa L = 0.25 m', toolLabel: 'Nén L = 0.25 m', toolIcon: '🧲', applyParams: { magCurrent: 2.5, coilTurns: 600, coilLen: 0.25 }, subtitle: 'L giảm một nửa làm B tăng đúng gấp đôi lên 7.54 mT!' }
    ],
    obs: [['Khi giữ nguyên N, I và giảm chiều dài ống dây L đi 2 lần', ['Cảm ứng từ B tăng đúng gấp 2 lần', 'Cảm ứng từ B giảm 2 lần', 'B không đổi']]],
    q: [
      { q: 'Ống dây dài 0.2 m gồm 400 vòng dây có mật độ vòng dây n bằng:', o: ['2000 vòng/m', '80 vòng/m', '400 vòng/m'], w: 'n = N / L = 400 / 0.2 = 2000 vòng/m.' }
    ],
    don: 'Tắt nguồn một chiều và cất cảm biến từ trường.'
  },
  {
    id: 'vl12-chia-ap', lop: 12, ch: '12-1', chName: 'Lớp 12 — Nhiệt học & Công suất điện', bai: 'Thực hành', tr: 108,
    ten: 'Mạch phân áp & Đo hiệu điện thế U1, U2',
    muc: 'Kiểm chứng định luật phân áp trong mạch nối tiếp: U1/U2 = R1/R2 và U1 + U2 = U.',
    dc: 'Nguồn 24 V, điện trở R1 và R2, vôn kế số.',
    sceneType: 'circuit',
    initParams: { voltage: 24, r1: 10, r2: 30, circuitType: 'series', switchOn: true },
    pt: ['U = U1 + U2  |  U1 / U2 = R1 / R2'],
    pre: { q: 'Mắc nối tiếp R1 = 10 Ω và R2 = 30 Ω vào nguồn 24 V thì hiệu điện thế U2 hai đầu R2 bằng:', o: ['18 V', '6 V', '12 V'] },
    hazards: ['dien'], safetyRule: 'Đảm bảo nguồn điện ở đúng 24 V và công tắc đóng chắc chắn.',
    sq: { q: 'Trong mạch nối tiếp, điện trở nào lớn hơn thì hiệu điện thế hai đầu nó sẽ:', o: ['Lớn hơn tỉ lệ thuận với điện trở', 'Nhỏ hơn', 'Luôn bằng nhau'], w: 'Vì I như nhau nên U = I·R tỉ lệ thuận với R.' },
    steps: [
      { id: 's1', tx: 'Đặt U = 24 V, R1 = 10 Ω, R2 = 30 Ω và đọc U1 = 6 V, U2 = 18 V', toolLabel: 'R1=10Ω, R2=30Ω', toolIcon: '🔋', applyParams: { voltage: 24, r1: 10, r2: 30, circuitType: 'series', switchOn: true }, subtitle: 'R2 gấp 3 lần R1 nên U2 = 18 V gấp 3 lần U1 = 6 V (tổng 24 V).' },
      { id: 's2', tx: 'Chỉnh R1 = 20 Ω, R2 = 20 Ω để chia đôi điện áp U1 = U2 = 12 V', toolLabel: 'Chia đều 20Ω–20Ω', toolIcon: '⚖️', applyParams: { voltage: 24, r1: 20, r2: 20, circuitType: 'series', switchOn: true }, subtitle: 'Khi R1 = R2, điện áp nguồn 24 V chia đều U1 = 12 V, U2 = 12 V.' }
    ],
    obs: [['Tổng hiệu điện thế U1 + U2 hai đầu hai điện trở mắc nối tiếp', ['Luôn bằng hiệu điện thế nguồn U = 24 V', 'Luôn nhỏ hơn U', 'Bằng 0']]],
    q: [
      { q: 'Để hạ áp từ 12 V xuống 4 V bằng mạch phân áp nối tiếp R1 và R2, tỉ số R1 : R2 cần chọn là:', o: ['1 : 2 (hoặc 2 : 1 tùy lấy trên R nào)', '1 : 1', '1 : 4'], w: 'U1 = 4 V và U2 = 8 V nên tỉ số hai điện trở là 1 : 2.' }
    ],
    don: 'Ngắt công tắc K trước khi kết thúc.'
  },
  {
    id: 'vl12-tieu-cu-tk', lop: 12, ch: '12-2', chName: 'Lớp 12 — Từ trường & Cảm ứng điện từ', bai: 'Ôn tập Quang', tr: 128,
    ten: 'Đo tiêu cự Thấu kính Hội tụ bằng phương pháp d = 2f',
    muc: 'Xác định chính xác tiêu cự f của thấu kính hội tụ nhờ vị trí ảnh thật cao bằng vật (d = d′ = 2f).',
    dc: 'Giá quang học chia độ, thấu kính hội tụ chưa biết f, vật sáng, màn ảnh.',
    sceneType: 'lens',
    initParams: { lensType: 'converging', focalLength: 1.2, objectDist: 1.6 },
    pt: ['Khi |k| = 1 (ảnh thật bằng vật): d = d′ = 2f ⇒ f = (d + d′) / 4'],
    pre: { q: 'Khi thu được ảnh thật ngược chiều cao bằng đúng vật, khoảng cách từ vật đến màn (L = d + d′) bằng:', o: ['4f', '2f', 'f'] },
    hazards: ['quang'], safetyRule: 'Điều chỉnh màn ảnh dọc trục quang học nhẹ nhàng để tìm điểm nét nhất.',
    sq: { q: 'Nếu khoảng cách từ vật đến ảnh thật bằng vật là 4,8 m thì tiêu cự f bằng:', o: ['1,2 m', '2,4 m', '0,6 m'], w: 'L = 4f = 4,8 m ⇒ f = 1,2 m.' },
    steps: [
      { id: 's1', tx: 'Đặt vật tại d = 1.6 m (ảnh thật lớn hơn vật, k = -3)', toolLabel: 'Vật tại d = 1.6 m', toolIcon: '🔍', applyParams: { lensType: 'converging', focalLength: 1.2, objectDist: 1.6 }, subtitle: 'Tại d = 1.6 m, ảnh hiện xa ở d′ = 4.8 m và lớn gấp 3 lần vật.' },
      { id: 's2', tx: 'Dịch vật ra đúng d = 2.4 m để thu ảnh thật bằng vật (d′ = 2.4 m, k = -1)', toolLabel: 'Tìm điểm d = 2.4 m', toolIcon: '🎯', applyParams: { lensType: 'converging', focalLength: 1.2, objectDist: 2.4 }, subtitle: 'Chính xác! d = d′ = 2.4 m ⇒ tiêu cự f = d / 2 = 1.2 m.' }
    ],
    obs: [['Tại vị trí cho ảnh thật bằng vật (k = -1)', ['Khoảng cách vật d bằng đúng khoảng cách ảnh d′ = 2f', 'd = f', 'd′ = 0']]],
    q: [
      { q: 'Ưu điểm của phương pháp đo tiêu cự bằng d = 2f là:', o: ['Dễ nhận biết khi ảnh nét và cao bằng vật, tính ngay f = d/2', 'Không cần màn hứng ảnh', 'Dùng được cho thấu kính phân kì'], w: 'Chỉ cần đối chiếu chiều cao ảnh bằng chiều cao vật trên màn.' }
    ],
    don: 'Tắt đèn chiếu sáng và cất dụng cụ quang học.'
  },
  {
    id: 'vl12-tan-sac-goc-lech', lop: 12, ch: '12-2', chName: 'Lớp 12 — Từ trường & Cảm ứng điện từ', bai: 'Chuyên đề Quang', tr: 132,
    ten: 'Phân tích góc tách tán sắc Δr giữa tia Đỏ và tia Tím',
    muc: 'Khảo sát sự phụ thuộc của độ rộng dải quang phổ vào chiết suất vật liệu lăng kính.',
    dc: 'Nguồn sáng trắng chuẩn trực, bộ lăng kính Crown (n=1.50) và Flint (n=1.72).',
    sceneType: 'optics_prism',
    initParams: { incidentAngle: 50, refractiveIndex: 1.40 },
    pt: ['r_đỏ = arcsin(sin(i)/n_đỏ)  |  r_tím = arcsin(sin(i)/n_tím)', 'Độ tách tán sắc Δr = |r_đỏ − r_tím|'],
    pre: { q: 'Góc khúc xạ r bên trong lăng kính của tia Đỏ so với tia Tím là:', o: ['r_đỏ > r_tím (tia tím bị bẻ gãy gần pháp tuyến hơn)', 'r_đỏ < r_tím', 'r_đỏ = r_tím'] },
    hazards: ['quang'], safetyRule: 'Đặt lăng kính vững trên bàn xoay chia độ.',
    sq: { q: 'Ánh sáng đơn sắc là ánh sáng:', o: ['Không bị tán sắc khi truyền qua lăng kính', 'Tách thành 7 màu qua lăng kính', 'Luôn có màu trắng'], w: 'Ánh sáng đơn sắc chỉ có 1 bước sóng duy nhất nên không bị tán sắc.' },
    steps: [
      { id: 's1', tx: 'Chiếu góc tới i = 50° qua lăng kính chiết suất thấp n = 1.40', toolLabel: 'Thủy tinh n = 1.40', toolIcon: '🔺', applyParams: { incidentAngle: 50, refractiveIndex: 1.40 }, subtitle: 'Góc khúc xạ Đỏ 33.17°, Tím 32.14°, độ tách Δr = 1.03°.' },
      { id: 's2', tx: 'Tăng góc tới lên i = 70° để thấy độ tách tán sắc tăng mạnh', toolLabel: 'Góc tới i = 70°', toolIcon: '🌈', applyParams: { incidentAngle: 70, refractiveIndex: 1.65 }, subtitle: 'Ở góc tới lớn 70° với lăng kính n = 1.65, chùm quang phổ tách rực rỡ!' }
    ],
    obs: [['So sánh góc khúc xạ r của tia Đỏ và tia Tím', ['Tia Đỏ có góc khúc xạ lớn hơn tia Tím nên bị lệch ít hơn', 'Tia Tím lệch ít hơn tia Đỏ', 'Hai tia trùng khít nhau']]],
    q: [
      { q: 'Hiện tượng cầu vồng sau cơn mưa là kết quả của:', o: ['Tán sắc và phản xạ ánh sáng Mặt Trời qua các giọt nước mưa', 'Sự nhiễm điện của mây', 'Hiện tượng cộng hưởng sóng cơ'], w: 'Mỗi giọt nước mưa đóng vai trò như một lăng kính nhỏ.' }
    ],
    don: 'Tắt đèn và lau sạch mặt lăng kính.'
  }
];
