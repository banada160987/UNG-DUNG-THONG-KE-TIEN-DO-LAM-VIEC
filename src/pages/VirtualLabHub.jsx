import { Link } from 'react-router-dom';
import { ArrowLeft, FlaskConical, Atom, Beaker, Sparkles, Microscope, Cpu, Calculator, Compass } from 'lucide-react';

const BIO_CHEM_LABS = [
  {
    title: 'Phòng thí nghiệm Hóa học ảo (3D Studio)',
    desc: 'Kéo–thả kim loại kiềm vào ống nghiệm 3D, tia lửa & âm thanh, Thử màu ngọn lửa Bunsen, Chuẩn độ pH & 5 chế độ Learning Engine',
    to: '/phong-thi-nghiem-hoa?tab=alkali',
    bg: 'linear-gradient(135deg, #0f766e 0%, #0d9488 100%)',
    icon: FlaskConical,
    badge: '3D Kéo-Thả • 5 Chế độ'
  },
  {
    title: 'Bảng tuần hoàn & Mô hình Bohr 3D',
    desc: 'Khảo sát cấu hình electron, lớp vỏ 3D, độ âm điện & số oxi hóa 36 nguyên tố',
    to: '/phong-thi-nghiem-hoa?tab=periodic',
    bg: 'linear-gradient(135deg, #4338ca 0%, #6366f1 100%)',
    icon: Atom,
    badge: '3D Tương tác • Sẵn sàng'
  },
  {
    title: 'Mô hình phân tử 3D (Ball & Stick)',
    desc: 'Quan sát cấu trúc không gian 3D của H₂O, CO₂, CH₄, NH₃, H₂SO₄',
    to: '/phong-thi-nghiem-hoa?tab=molecule',
    bg: 'linear-gradient(135deg, #be123c 0%, #e11d48 100%)',
    icon: Beaker,
    badge: '3D WebGL • Sẵn sàng'
  },
  {
    title: 'Chuẩn độ Axit – Bazơ & Đường cong pH',
    desc: 'Buret nhỏ giọt, máy đo pH LCD & đồ thị chuẩn độ theo chương trình GDPT 2018',
    to: '/phong-thi-nghiem-hoa?tab=titration',
    bg: 'linear-gradient(135deg, #0369a1 0%, #0284c7 100%)',
    icon: Sparkles,
    badge: 'LabXchange • Sẵn sàng'
  },
  {
    title: 'Phòng thí nghiệm Sinh học 3D (9 Chuyên đề)',
    desc: 'Cấu trúc tế bào, Bào quan, ADN, ARN, Nguyên phân, Giảm phân, Quang hợp, Hô hấp tế bào & Sinh lí TV–ĐV (click tương tác & chú thích 3D)',
    to: '/phong-thi-nghiem-sinh-hoc',
    bg: 'linear-gradient(135deg, #15803d 0%, #16a34a 100%)',
    icon: Microscope,
    badge: '9 Chuyên đề • 5 Chế độ'
  }
];

const MATH_PHYS_TECH_LABS = [
  {
    title: 'Phòng thí nghiệm Vật lí 3D (9 Chuyên đề)',
    desc: 'Cơ học, Chuyển động, Dao động, Sóng, Mạch điện, Định luật Ôm, Quang học, Thấu kính & Từ trường — kèm thiết bị đo, đồ thị & công thức',
    to: '/phong-thi-nghiem-vat-ly',
    bg: 'linear-gradient(135deg, #1e293b 0%, #0369a1 100%)',
    icon: Compass,
    badge: '9 Chuyên đề • 5 Chế độ'
  },
  {
    title: 'Toán học trực quan & Hình học 3D',
    desc: 'Khảo sát khối chóp, trụ, nón, cầu 3D tương tác xoay 360°',
    to: '/phong-thi-nghiem-toan-cong-nghe',
    bg: 'linear-gradient(135deg, #7c2d12 0%, #c2410c 100%)',
    icon: Calculator,
    badge: '3D WebGL • Sẵn sàng'
  },
  {
    title: 'Phòng thí nghiệm Công nghệ 3D',
    desc: 'Bảng mạch số với công tắc & Cổng logic AND / OR / XOR / NAND 3D',
    to: '/phong-thi-nghiem-toan-cong-nghe',
    bg: 'linear-gradient(135deg, #0f766e 0%, #14b8a6 100%)',
    icon: Cpu,
    badge: '3D WebGL • Sẵn sàng'
  }
];

export default function VirtualLabHub() {
  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', fontFamily: 'system-ui, -apple-system, sans-serif', color: '#0f172a' }}>
      <header style={{ backgroundColor: '#ffffff', borderBottom: '1px solid #e2e8f0', padding: '14px 24px', position: 'sticky', top: 0, zIndex: 40 }}>
        <div style={{ maxWidth: '1240px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '7px 12px', borderRadius: '8px', backgroundColor: '#f1f5f9', color: '#334155', textDecoration: 'none', fontSize: '13px', fontWeight: '700' }}>
              <ArrowLeft size={16} /> Trang chủ
            </Link>
            <div>
              <h1 style={{ margin: 0, fontSize: '20px', fontWeight: '900', color: '#0f172a' }}>
                Phòng Thí Nghiệm Ảo — THPT Cao Bá Quát
              </h1>
              <div style={{ fontSize: '12.5px', color: '#64748b' }}>
                Mô phỏng 3D WebGL trực quan • Sổ tay thực hành & Lưu kết quả Database
              </div>
            </div>
          </div>

          <Link
            to="/phong-thi-nghiem-hoa"
            style={{ padding: '9px 18px', borderRadius: '10px', backgroundColor: '#0284c7', color: '#ffffff', textDecoration: 'none', fontWeight: '800', fontSize: '13.5px' }}
          >
            Vào Phòng Lab Hóa Học 3D →
          </Link>
        </div>
      </header>

      <main style={{ maxWidth: '1240px', margin: '0 auto', padding: '28px 20px' }}>
        <section style={{ marginBottom: '34px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: '800', color: '#0284c7', marginBottom: '16px' }}>
            Hóa học, Sinh học & Khoa học tự nhiên
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '18px' }}>
            {BIO_CHEM_LABS.map((card, i) => {
              const IconComp = card.icon;
              return (
                <Link
                  key={i}
                  to={card.to}
                  style={{
                    textDecoration: 'none',
                    borderRadius: '14px',
                    overflow: 'hidden',
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 6px 20px rgba(15,23,42,0.06)',
                    display: 'flex',
                    flexDirection: 'column'
                  }}
                >
                  <div style={{ height: '145px', background: card.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', color: '#ffffff' }}>
                    <IconComp size={62} strokeWidth={1.6} />
                    <span style={{ position: 'absolute', top: '10px', right: '10px', fontSize: '11px', fontWeight: '800', backgroundColor: 'rgba(15,23,42,0.65)', color: '#ffffff', padding: '3px 9px', borderRadius: '999px' }}>
                      {card.badge}
                    </span>
                  </div>
                  <div style={{ backgroundColor: '#1e293b', color: '#ffffff', padding: '10px 14px', fontWeight: '800', fontSize: '14.5px', textAlign: 'center' }}>
                    {card.title}
                  </div>
                  <div style={{ padding: '12px 14px', fontSize: '12.5px', color: '#475569', lineHeight: '1.45', flex: 1 }}>
                    {card.desc}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        <section>
          <h2 style={{ fontSize: '18px', fontWeight: '800', color: '#0f172a', marginBottom: '16px' }}>
            Toán học, Vật lí & Công nghệ
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '18px' }}>
            {MATH_PHYS_TECH_LABS.map((card, i) => {
              const IconComp = card.icon;
              return (
                <Link
                  key={i}
                  to={card.to}
                  style={{
                    textDecoration: 'none',
                    borderRadius: '14px',
                    overflow: 'hidden',
                    backgroundColor: '#ffffff',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 6px 20px rgba(15,23,42,0.05)',
                    display: 'flex',
                    flexDirection: 'column',
                    opacity: 0.92
                  }}
                >
                  <div style={{ height: '140px', background: card.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', color: '#ffffff' }}>
                    <IconComp size={58} strokeWidth={1.6} />
                    <span style={{ position: 'absolute', top: '10px', right: '10px', fontSize: '11px', fontWeight: '800', backgroundColor: 'rgba(15,23,42,0.72)', color: '#facc15', padding: '3px 9px', borderRadius: '999px' }}>
                      {card.badge}
                    </span>
                  </div>
                  <div style={{ backgroundColor: '#334155', color: '#ffffff', padding: '10px 14px', fontWeight: '800', fontSize: '14.5px', textAlign: 'center' }}>
                    {card.title}
                  </div>
                  <div style={{ padding: '12px 14px', fontSize: '12.5px', color: '#475569', lineHeight: '1.45', flex: 1 }}>
                    {card.desc}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
