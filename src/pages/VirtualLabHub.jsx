import { Link } from 'react-router-dom';
import { ArrowLeft, FlaskConical, Atom, Beaker, Sparkles, Microscope, Cpu, Calculator, Compass } from 'lucide-react';

const BIO_CHEM_LABS = [
  {
    title: 'Phòng thí nghiệm Hóa học ảo (3D Studio)',
    desc: '24 hoạt chất vô cơ–hữu cơ, 28 phản ứng kinh điển (Tráng bạc, Tinh bột–I₂, Phức Cu–NH₃, Cu+HNO₃), 9 kim loại thử lửa & kéo–thả 3D',
    to: '/phong-thi-nghiem-hoa?tab=alkali',
    bg: 'linear-gradient(135deg, #0f766e 0%, #0d9488 100%)',
    icon: FlaskConical,
    badge: '24 Hoạt chất • 28 PƯ'
  },
  {
    title: 'Bảng tuần hoàn & Mô hình Bohr 3D',
    desc: 'Khảo sát cấu hình electron, lớp vỏ 3D, độ âm điện & số oxi hóa 27 nguyên tố trọng tâm THPT',
    to: '/phong-thi-nghiem-hoa?tab=periodic',
    bg: 'linear-gradient(135deg, #4338ca 0%, #6366f1 100%)',
    icon: Atom,
    badge: '3D Tương tác • Sẵn sàng'
  },
  {
    title: 'Mô hình phân tử 3D (12 Phân tử Vô cơ & Hữu cơ)',
    desc: 'H₂O, CO₂, CH₄, NH₃, H₂SO₄, HNO₃, Etilen C₂H₄, Axetilen C₂H₂, Benzen C₆H₆, Etanol, Axit axetic & vòng α-Glucôzơ 3D',
    to: '/phong-thi-nghiem-hoa?tab=molecule',
    bg: 'linear-gradient(135deg, #be123c 0%, #e11d48 100%)',
    icon: Beaker,
    badge: '12 Phân tử 3D'
  },
  {
    title: 'Chuẩn độ Axit – Bazơ & Đường cong pH',
    desc: 'Buret nhỏ giọt 3D, máy đo pH LCD & đồ thị chuẩn độ trực quan theo chương trình GDPT 2018',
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
    title: 'Hình học Không gian THPT Chuyên sâu (8 Chuyên đề)',
    desc: 'Chóp đều, Chóp SA⊥đáy & d(A,(SBC)), Lăng trụ, Hình hộp, Khối Nón/Trụ & Thiết diện, Mặt cầu cắt phẳng, Hệ tọa độ Oxyz & Tích có hướng',
    to: '/phong-thi-nghiem-toan-cong-nghe',
    bg: 'linear-gradient(135deg, #7c2d12 0%, #c2410c 100%)',
    icon: Calculator,
    badge: '8 Chuyên đề • Oxyz 3D'
  },
  {
    title: 'Phòng thí nghiệm Công nghệ 3D',
    desc: 'Bảng mạch số với công tắc & Cổng logic AND / OR / XOR / NAND 3D trực quan',
    to: '/phong-thi-nghiem-toan-cong-nghe',
    bg: 'linear-gradient(135deg, #0f766e 0%, #14b8a6 100%)',
    icon: Cpu,
    badge: '3D WebGL • Trình chiếu'
  }
];

export default function VirtualLabHub() {
  return (
    <div style={{ minHeight: '100vh', background: 'radial-gradient(circle at 18% 0%, #13213c 0%, #070d19 52%, #050912 100%)', fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif', color: '#f8fafc' }}>
      <header style={{ backgroundColor: 'rgba(9, 14, 28, 0.88)', backdropFilter: 'blur(14px)', borderBottom: '1px solid rgba(148, 163, 184, 0.16)', padding: '12px 24px', position: 'sticky', top: 0, zIndex: 40 }}>
        <div style={{ maxWidth: '1340px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '7px 12px', borderRadius: '9px', backgroundColor: 'rgba(255,255,255,0.08)', border: '1px solid rgba(148,163,184,0.2)', color: '#e2e8f0', textDecoration: 'none', fontSize: '13px', fontWeight: '700' }}>
              <ArrowLeft size={16} /> Trang chủ
            </Link>
            <div>
              <h1 style={{ margin: 0, fontSize: '19px', fontWeight: '900', color: '#f8fafc' }}>
                Phòng Thí Nghiệm Ảo 3D Studio — THPT Cao Bá Quát
              </h1>
              <div style={{ fontSize: '12px', color: '#94a3b8' }}>
                Universal Three.js Engine • Chế độ Trình chiếu toàn màn hình • 5 Chế độ Learning Engine
              </div>
            </div>
          </div>

          <Link
            to="/phong-thi-nghiem-hoa"
            style={{ padding: '8px 18px', borderRadius: '999px', background: 'linear-gradient(135deg, #0284c7, #38bdf8)', color: '#0f172a', textDecoration: 'none', fontWeight: '900', fontSize: '13px' }}
          >
            Vào Lab Hóa Học 3D →
          </Link>
        </div>
      </header>

      <main style={{ maxWidth: '1340px', margin: '0 auto', padding: '26px 20px 40px' }}>
        <section style={{ marginBottom: '34px' }}>
          <h2 style={{ fontSize: '17px', fontWeight: '900', color: '#38bdf8', marginBottom: '16px', letterSpacing: '0.2px' }}>
            Hóa học, Sinh học & Khoa học tự nhiên
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '18px' }}>
            {BIO_CHEM_LABS.map((card, i) => {
              const IconComp = card.icon;
              return (
                <Link key={i} to={card.to} style={hubCard}>
                  <div style={{ height: '140px', background: card.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', color: '#ffffff' }}>
                    <IconComp size={58} strokeWidth={1.6} />
                    <span style={{ position: 'absolute', top: '10px', right: '10px', fontSize: '11px', fontWeight: '800', backgroundColor: 'rgba(2, 6, 23, 0.72)', border: '1px solid rgba(255,255,255,0.2)', color: '#f8fafc', padding: '3px 10px', borderRadius: '999px' }}>
                      {card.badge}
                    </span>
                  </div>
                  <div style={{ padding: '12px 15px 6px', fontWeight: '900', fontSize: '15px', color: '#f8fafc' }}>
                    {card.title}
                  </div>
                  <div style={{ padding: '0 15px 15px', fontSize: '12.5px', color: '#94a3b8', lineHeight: '1.5', flex: 1 }}>
                    {card.desc}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        <section>
          <h2 style={{ fontSize: '17px', fontWeight: '900', color: '#fbbf24', marginBottom: '16px', letterSpacing: '0.2px' }}>
            Vật lí, Toán học & Công nghệ 3D
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '18px' }}>
            {MATH_PHYS_TECH_LABS.map((card, i) => {
              const IconComp = card.icon;
              return (
                <Link key={i} to={card.to} style={hubCard}>
                  <div style={{ height: '140px', background: card.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', color: '#ffffff' }}>
                    <IconComp size={56} strokeWidth={1.6} />
                    <span style={{ position: 'absolute', top: '10px', right: '10px', fontSize: '11px', fontWeight: '800', backgroundColor: 'rgba(2, 6, 23, 0.72)', border: '1px solid rgba(250,204,21,0.35)', color: '#fde047', padding: '3px 10px', borderRadius: '999px' }}>
                      {card.badge}
                    </span>
                  </div>
                  <div style={{ padding: '12px 15px 6px', fontWeight: '900', fontSize: '15px', color: '#f8fafc' }}>
                    {card.title}
                  </div>
                  <div style={{ padding: '0 15px 15px', fontSize: '12.5px', color: '#94a3b8', lineHeight: '1.5', flex: 1 }}>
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

const hubCard = {
  textDecoration: 'none',
  borderRadius: '16px',
  overflow: 'hidden',
  backgroundColor: 'rgba(15, 23, 42, 0.78)',
  backdropFilter: 'blur(12px)',
  border: '1px solid rgba(148, 163, 184, 0.18)',
  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
  display: 'flex',
  flexDirection: 'column'
};
