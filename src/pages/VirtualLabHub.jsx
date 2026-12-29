import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  FlaskConical,
  Atom,
  Beaker,
  Sparkles,
  Microscope,
  Cpu,
  Calculator,
  Compass,
  BookOpen,
  Film,
  ExternalLink,
  CheckCircle2
} from 'lucide-react';

const SUBJECT_PORTALS = [
  {
    title: 'Hóa học 10 · 11 · 12 — 79 Thí nghiệm SGK (Bản Giáo viên trường)',
    desc: 'Trọn bộ 79 thí nghiệm SGK Hóa 10–11–12, 16 mô phỏng 3D mức hạt, chế độ Phim 3D tự động có phụ đề, mặc đồ bảo hộ & khay dụng cụ tương tác chuẩn cảm ứng.',
    href: '/labs/hoa-10-11-12.html',
    external: true,
    accent: '#0b57b8',
    badge: '79 Thí nghiệm SGK • 16 Mô phỏng 3D • Phim 3D',
    icon: BookOpen,
    featured: true,
    cta: 'Mở Phòng Lab Hóa 79 Thí nghiệm ↗'
  },
  {
    title: 'Hóa học 3D Studio (Lưu Database & Chấm điểm GV)',
    desc: '24 hoạt chất vô cơ–hữu cơ, 28 phản ứng kinh điển, 9 kim loại thử lửa, chuẩn độ pH, Bảng tuần hoàn Bohr 3D & 12 phân tử 3D — lưu bài nộp Supabase.',
    to: '/phong-thi-nghiem-hoa?tab=alkali',
    accent: '#0f766e',
    badge: '24 Hoạt chất • 28 PƯ • Lưu DB',
    icon: FlaskConical,
    cta: 'Vào Hóa 3D Studio →'
  },
  {
    title: 'Vật lí 10 · 11 · 12 — 18 Thí nghiệm SGK & Phim 3D',
    desc: 'Đủ 9 chuyên đề: Cơ học, Chuyển động, Dao động, Sóng, Mạch điện, Định luật Ôm, Quang học, Thấu kính, Từ trường — quy trình 4 bước, Phim 3D phụ đề & Mô phỏng tự do.',
    to: '/phong-thi-nghiem-vat-ly',
    accent: '#0b57b8',
    badge: '18 Thí nghiệm SGK • 9 Chuyên đề • Phim 3D',
    icon: Compass,
    cta: 'Vào Phòng Lab Vật lí →'
  },
  {
    title: 'Sinh học 10 · 11 · 12 — 15 Thí nghiệm SGK & Phim 3D',
    desc: 'Đủ 9 chuyên đề: Tế bào thực vật/động vật, Bào quan, ADN, ARN, Nguyên phân, Giảm phân, Quang hợp, Hô hấp tế bào & Sinh lí TV–ĐV — click chú thích 3D & Phim 3D.',
    to: '/phong-thi-nghiem-sinh-hoc',
    accent: '#0b6b41',
    badge: '15 Thí nghiệm SGK • 9 Chuyên đề • Phim 3D',
    icon: Microscope,
    cta: 'Vào Phòng Lab Sinh học →'
  },
  {
    title: 'Toán Hình Không Gian 11–12 & Công Nghệ 12 — 12 Bài 3D',
    desc: 'Chóp đều & Thiết diện, Chóp SA⊥đáy & d(A,(SBC)), Lăng trụ, Hình hộp, Nón/Trụ & Thiết diện, Mặt cầu cắt phẳng, Hệ tọa độ Oxyz & Mạch Logic 3D.',
    to: '/phong-thi-nghiem-toan-cong-nghe',
    accent: '#9a3412',
    badge: '12 Bài Thực hành 3D • Oxyz & Logic',
    icon: Calculator,
    cta: 'Vào Lab Toán & Công nghệ →'
  }
];

const QUICK_CHEM_TOOLS = [
  {
    title: 'Bảng tuần hoàn & Bohr 3D',
    desc: '27 nguyên tố trọng tâm THPT, cấu hình electron 3D',
    to: '/phong-thi-nghiem-hoa?tab=periodic',
    color: '#4338ca',
    icon: Atom
  },
  {
    title: '12 Phân tử 3D Vô cơ–Hữu cơ',
    desc: 'H₂O, CO₂, CH₄, H₂SO₄, Benzen, Etanol, Glucôzơ 3D',
    to: '/phong-thi-nghiem-hoa?tab=molecule',
    color: '#be123c',
    icon: Beaker
  },
  {
    title: 'Chuẩn độ Axit – Bazơ & pH',
    desc: 'Buret nhỏ giọt 3D, máy đo pH LCD & đường cong chuẩn độ',
    to: '/phong-thi-nghiem-hoa?tab=titration',
    color: '#0369a1',
    icon: Sparkles
  },
  {
    title: 'Mạch Logic 3D (Công nghệ 12)',
    desc: 'Cổng AND, OR, XOR, NAND & bảng chân trị trực quan',
    to: '/phong-thi-nghiem-toan-cong-nghe',
    color: '#15803d',
    icon: Cpu
  }
];

export default function VirtualLabHub() {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f6f7f5', color: '#0c2344', fontFamily: '"Be Vietnam Pro", system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}>
      {/* Topbar chuẩn trường #0c2344 */}
      <header style={{ backgroundColor: '#0c2344', color: '#ffffff', padding: '12px 24px', position: 'sticky', top: 0, zIndex: 40, boxShadow: '0 2px 10px rgba(12,35,68,0.18)' }}>
        <div style={{ maxWidth: '1320px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Link
              to="/"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                minHeight: '42px',
                padding: '0 14px',
                borderRadius: '8px',
                backgroundColor: 'rgba(255,255,255,0.12)',
                border: '1px solid rgba(255,255,255,0.22)',
                color: '#ffffff',
                textDecoration: 'none',
                fontSize: '14px',
                fontWeight: '700'
              }}
            >
              <ArrowLeft size={16} /> Trang chủ
            </Link>
            <div>
              <div style={{ fontSize: '17px', fontWeight: '900', letterSpacing: '0.2px' }}>
                PHÒNG THÍ NGHIỆM ẢO THPT CAO BÁ QUÁT
              </div>
              <div style={{ fontSize: '12.5px', color: '#bfdbfe' }}>
                Chương trình GDPT 2018 • Lớp 10 · 11 · 12 • Chuẩn trình chiếu & bảng tương tác cảm ứng
              </div>
            </div>
          </div>

          <a
            href="/labs/hoa-10-11-12.html"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              minHeight: '44px',
              padding: '0 18px',
              borderRadius: '10px',
              backgroundColor: '#d3156b',
              color: '#ffffff',
              textDecoration: 'none',
              fontWeight: '800',
              fontSize: '14px',
              boxShadow: '0 4px 14px rgba(211, 21, 107, 0.35)'
            }}
          >
            <BookOpen size={17} /> 79 Thí Nghiệm Hóa 10–11–12 <ExternalLink size={14} />
          </a>
        </div>
      </header>

      {/* Hero Band sáng rõ chuẩn máy chiếu */}
      <section style={{ background: 'linear-gradient(135deg, #0b57b8 0%, #0c3b82 100%)', color: '#ffffff', padding: '30px 24px 34px' }}>
        <div style={{ maxWidth: '1320px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
          <div style={{ maxWidth: '760px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', backgroundColor: 'rgba(255,255,255,0.16)', padding: '5px 12px', borderRadius: '999px', fontSize: '12.5px', fontWeight: '800', marginBottom: '12px' }}>
              <Film size={15} /> 124+ Thí nghiệm SGK 10–11–12 • Phim 3D có phụ đề • Quy trình 4 giai đoạn
            </div>
            <h1 style={{ margin: '0 0 10px', fontSize: '30px', fontWeight: '900', lineHeight: 1.25 }}>
              Hệ Thống Phòng Thí Nghiệm Ảo 3D Đa Môn Học
            </h1>
            <p style={{ margin: 0, fontSize: '15.5px', color: '#e0f2fe', lineHeight: 1.6 }}>
              Thiết kế sáng rõ, chữ lớn dễ đọc trên máy chiếu & màn hình cảm ứng: học sinh thực hành theo đúng 4 giai đoạn
              (Chuẩn bị & Dự đoán → Mặc đồ bảo hộ an toàn → Bàn thao tác 3D khay dụng cụ phát sáng → Kết luận & Nộp báo cáo lên hệ thống).
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(140px, 1fr))', gap: '10px' }}>
            {[
              ['79 bài', 'Hóa học SGK 10–12'],
              ['18 bài', 'Vật lí SGK 10–12'],
              ['15 bài', 'Sinh học SGK 10–12'],
              ['12 bài', 'Hình KG & Công nghệ']
            ].map(([num, label]) => (
              <div key={label} style={{ backgroundColor: 'rgba(255,255,255,0.14)', border: '1px solid rgba(255,255,255,0.22)', borderRadius: '10px', padding: '10px 14px' }}>
                <div style={{ fontSize: '22px', fontWeight: '900', color: '#ffe27a' }}>{num}</div>
                <div style={{ fontSize: '12.5px', color: '#e0f2fe', fontWeight: '600' }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main style={{ maxWidth: '1320px', margin: '0 auto', padding: '28px 20px 48px' }}>
        <h2 style={{ margin: '0 0 16px', fontSize: '20px', fontWeight: '900', color: '#0c2344', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircle2 size={22} color="#0b57b8" /> Chọn Phòng Thí Nghiệm Theo Môn Học
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '18px', marginBottom: '34px' }}>
          {SUBJECT_PORTALS.map((item) => {
            const IconComp = item.icon;
            const inner = (
              <div
                style={{
                  height: '100%',
                  backgroundColor: item.featured ? '#ffffff' : '#eef0ea',
                  border: item.featured ? '2.5px solid #d3156b' : '2px solid #d5dce4',
                  borderRadius: '14px',
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  boxShadow: item.featured ? '0 10px 26px rgba(211, 21, 107, 0.14)' : '0 4px 12px rgba(12, 35, 68, 0.06)'
                }}
              >
                <div style={{ backgroundColor: item.accent, color: '#ffffff', padding: '16px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '44px', height: '44px', borderRadius: '10px', backgroundColor: 'rgba(255,255,255,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <IconComp size={24} />
                    </div>
                    <span style={{ fontSize: '12px', fontWeight: '800', backgroundColor: item.featured ? '#ffe27a' : 'rgba(12,35,68,0.35)', color: item.featured ? '#0c2344' : '#ffffff', padding: '4px 10px', borderRadius: '999px' }}>
                      {item.badge}
                    </span>
                  </div>
                </div>
                <div style={{ padding: '16px 18px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                  <h3 style={{ margin: '0 0 8px', fontSize: '17px', fontWeight: '900', color: '#0c2344', lineHeight: 1.35 }}>
                    {item.title}
                  </h3>
                  <p style={{ margin: '0 0 16px', fontSize: '14px', color: '#42526a', lineHeight: 1.55, flex: 1 }}>
                    {item.desc}
                  </p>
                  <div
                    style={{
                      minHeight: '44px',
                      borderRadius: '9px',
                      backgroundColor: item.featured ? '#d3156b' : item.accent,
                      color: '#ffffff',
                      fontWeight: '800',
                      fontSize: '14px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      padding: '0 14px'
                    }}
                  >
                    {item.cta}
                  </div>
                </div>
              </div>
            );

            return item.external ? (
              <a
                key={item.title}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}
              >
                {inner}
              </a>
            ) : (
              <Link
                key={item.title}
                to={item.to}
                style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}
              >
                {inner}
              </Link>
            );
          })}
        </div>

        <h2 style={{ margin: '0 0 14px', fontSize: '18px', fontWeight: '900', color: '#0c2344' }}>
          Truy cập nhanh Công cụ Mô phỏng 3D Chuyên sâu
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '14px' }}>
          {QUICK_CHEM_TOOLS.map((tool) => {
            const IconComp = tool.icon;
            return (
              <Link
                key={tool.title}
                to={tool.to}
                style={{
                  textDecoration: 'none',
                  backgroundColor: '#ffffff',
                  border: '2px solid #d5dce4',
                  borderRadius: '12px',
                  padding: '14px 16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  color: '#0c2344'
                }}
              >
                <div style={{ width: '44px', height: '44px', borderRadius: '10px', backgroundColor: tool.color, color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <IconComp size={22} />
                </div>
                <div>
                  <div style={{ fontWeight: '800', fontSize: '14.5px', marginBottom: '2px' }}>{tool.title}</div>
                  <div style={{ fontSize: '12.5px', color: '#42526a', lineHeight: 1.4 }}>{tool.desc}</div>
                </div>
              </Link>
            );
          })}
        </div>
      </main>
    </div>
  );
}
