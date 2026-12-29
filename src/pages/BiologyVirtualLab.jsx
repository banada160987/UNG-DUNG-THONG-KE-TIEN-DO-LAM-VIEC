import { useState } from 'react';
import { Dna, Microscope, Activity, Save } from 'lucide-react';
import LabStudioShell from '../components/LabStudioShell';
import MultiSubject3DScene from '../components/MultiSubject3DScene';

export default function BiologyVirtualLab() {
  const [moduleKey, setModuleKey] = useState('dna'); // 'dna' | 'cell' | 'mitosis'
  const [cellType, setCellType] = useState('plant'); // 'plant' | 'animal'
  const [phase, setPhase] = useState('metaphase');
  const [measuredPoints, setMeasuredPoints] = useState([]);

  const handleSelectLesson = (lesson) => {
    if (lesson?.module_key && ['dna', 'cell', 'mitosis'].includes(lesson.module_key)) {
      setModuleKey(lesson.module_key);
    }
  };

  const handleRecord = () => {
    const label = moduleKey === 'dna'
      ? 'Quan sát xoắn kép ADN 3D (A=T màu đỏ-xanh dương, G≡C màu lục-vàng)'
      : moduleKey === 'cell'
        ? `Khảo sát tế bào ${cellType === 'plant' ? 'Thực vật (có Lục lạp, thành tế bào)' : 'Động vật (màng sinh chất mềm)'}`
        : `Quan sát chu kì Nguyên phân — Kì: ${phase}`;
    setMeasuredPoints(prev => [...prev, { id: Date.now(), label }]);
  };

  return (
    <LabStudioShell
      title="PHÒNG THÍ NGHIỆM SINH HỌC 3D — THPT CAO BÁ QUÁT"
      subtitle="Xoắn kép ADN • Tế bào nhân thực • Nguyên phân 3D WebGL"
      accentColor="#15803d"
      subjectCodes={['biology']}
      primarySubjectCode="biology"
      onSelectLesson={handleSelectLesson}
      measuredPoints={measuredPoints}
      onRemoveMeasuredPoint={(id) => setMeasuredPoints(prev => prev.filter(p => p.id !== id))}
      buildParameters={() => ({ moduleKey, cellType, phase })}
    >
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', backgroundColor: '#ffffff', padding: '12px 16px', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
        <button type="button" onClick={() => setModuleKey('dna')} style={tabBtn(moduleKey === 'dna', '#15803d')}><Dna size={15} /> Xoắn kép ADN 3D</button>
        <button type="button" onClick={() => setModuleKey('cell')} style={tabBtn(moduleKey === 'cell', '#0284c7')}><Microscope size={15} /> Tế bào Nhân thực 3D</button>
        <button type="button" onClick={() => setModuleKey('mitosis')} style={tabBtn(moduleKey === 'mitosis', '#be123c')}><Activity size={15} /> Nguyên phân 3D</button>
      </div>

      <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '16px', border: '1px solid #e2e8f0' }}>
        <MultiSubject3DScene
          sceneType={moduleKey}
          height="420px"
          params={{ cellType, phase }}
        />

        <div style={{ marginTop: '14px', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          {moduleKey === 'dna' && (
            <div style={{ fontSize: '13px', color: '#334155' }}>
              <b>Chú thích 3D:</b> Cặp Bazơ nitơ <span style={{ color: '#ef4444', fontWeight: 'bold' }}>A</span> = <span style={{ color: '#0284c7', fontWeight: 'bold' }}>T</span> và <span style={{ color: '#16a34a', fontWeight: 'bold' }}>G</span> ≡ <span style={{ color: '#ca8a04', fontWeight: 'bold' }}>C</span> • Hai mạch polinucleotit xoắn đều quanh trục.
            </div>
          )}

          {moduleKey === 'cell' && (
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              <button type="button" onClick={() => setCellType('plant')} style={tabBtn(cellType === 'plant', '#16a34a')}>Tế bào Thực vật</button>
              <button type="button" onClick={() => setCellType('animal')} style={tabBtn(cellType === 'animal', '#0284c7')}>Tế bào Động vật</button>
              <span style={{ fontSize: '12.5px', color: '#475569' }}>Nhân (tím) • Ti thể (cam) • Lục lạp (xanh lá)</span>
            </div>
          )}

          {moduleKey === 'mitosis' && (
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {[
                { id: 'interphase', label: 'Kì trung gian' },
                { id: 'prophase', label: 'Kì đầu' },
                { id: 'metaphase', label: 'Kì giữa' },
                { id: 'anaphase', label: 'Kì sau' },
                { id: 'telophase', label: 'Kì cuối' }
              ].map(p => (
                <button key={p.id} type="button" onClick={() => setPhase(p.id)} style={tabBtn(phase === p.id, '#be123c')}>
                  {p.label}
                </button>
              ))}
            </div>
          )}

          <button type="button" onClick={handleRecord} style={{ padding: '9px 14px', borderRadius: '9px', border: 'none', backgroundColor: '#16a34a', color: '#ffffff', fontWeight: '800', fontSize: '13px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Save size={14} /> Ghi nhận quan sát
          </button>
        </div>
      </div>
    </LabStudioShell>
  );
}

const tabBtn = (active, bg) => ({
  padding: '8px 14px', borderRadius: '10px', border: active ? 'none' : '1px solid #cbd5e1',
  backgroundColor: active ? bg : '#ffffff', color: active ? '#ffffff' : '#334155',
  fontWeight: '800', fontSize: '13px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px'
});
