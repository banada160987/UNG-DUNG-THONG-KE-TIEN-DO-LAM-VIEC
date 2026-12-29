import { useState } from 'react';
import { Calculator, Cpu, Save } from 'lucide-react';
import LabStudioShell, { useLabPresentation } from '../components/LabStudioShell';
import MultiSubject3DScene from '../components/MultiSubject3DScene';

function MathTechStage({ moduleKey, setModuleKey, shape, setShape, scale, setScale, gate, setGate, inA, setInA, inB, setInB, logicOut, handleRecord }) {
  const { isPresenting } = useLabPresentation();
  return (
    <>
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', backgroundColor: 'rgba(15, 23, 42, 0.78)', backdropFilter: 'blur(12px)', padding: '10px 14px', borderRadius: '14px', border: '1px solid rgba(148, 163, 184, 0.18)' }}>
        <button type="button" onClick={() => setModuleKey('geometry')} style={tabBtn(moduleKey === 'geometry', '#c2410c')}><Calculator size={15} /> Hình học không gian 3D</button>
        <button type="button" onClick={() => setModuleKey('logic')} style={tabBtn(moduleKey === 'logic', '#0f766e')}><Cpu size={15} /> Mạch Logic Công nghệ 3D</button>
      </div>

      <div style={{ backgroundColor: 'rgba(15, 23, 42, 0.78)', backdropFilter: 'blur(12px)', borderRadius: '16px', padding: isPresenting ? '12px' : '16px', border: '1px solid rgba(148, 163, 184, 0.18)' }}>
        <MultiSubject3DScene
          sceneType={moduleKey}
          height={isPresenting ? '68vh' : '500px'}
          params={moduleKey === 'geometry' ? { shape, scale } : { gate, inA, inB }}
        />

        <div style={{ marginTop: '14px', display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          {moduleKey === 'geometry' ? (
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
              {[
                { id: 'cone', label: 'Hình Nón' },
                { id: 'cylinder', label: 'Hình Trụ' },
                { id: 'pyramid', label: 'Hình Chóp tứ giác' },
                { id: 'sphere', label: 'Hình Cầu' }
              ].map((s) => (
                <button key={s.id} type="button" onClick={() => setShape(s.id)} style={tabBtn(shape === s.id, '#c2410c')}>{s.label}</button>
              ))}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', color: '#cbd5e1' }}>
                <span>Tỷ lệ k = <b style={{ color: '#38bdf8' }}>{scale}</b></span>
                <input type="range" min="0.6" max="1.4" step="0.1" value={scale} onChange={(e) => setScale(Number(e.target.value))} style={{ accentColor: '#38bdf8' }} />
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
              <select value={gate} onChange={(e) => setGate(e.target.value)} style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid rgba(148,163,184,0.3)', backgroundColor: 'rgba(2,6,23,0.75)', color: '#f8fafc', fontWeight: 'bold' }}>
                <option value="AND">Cổng AND</option>
                <option value="OR">Cổng OR</option>
                <option value="XOR">Cổng XOR</option>
                <option value="NAND">Cổng NAND</option>
              </select>
              <button type="button" onClick={() => setInA((a) => !a)} style={tabBtn(inA, '#16a34a')}>Công tắc A = {inA ? '1 (ON)' : '0 (OFF)'}</button>
              <button type="button" onClick={() => setInB((b) => !b)} style={tabBtn(inB, '#16a34a')}>Công tắc B = {inB ? '1 (ON)' : '0 (OFF)'}</button>
              <span style={{ fontWeight: '900', color: logicOut ? '#4ade80' : '#f87171' }}>Đầu ra LED = {logicOut ? '1 (SÁNG)' : '0 (TẮT)'}</span>
            </div>
          )}

          <button type="button" onClick={handleRecord} style={{ padding: '9px 14px', borderRadius: '9px', border: 'none', backgroundColor: '#16a34a', color: '#ffffff', fontWeight: '800', fontSize: '13px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Save size={14} /> Ghi số liệu đo
          </button>
        </div>
      </div>
    </>
  );
}

export default function MathTechVirtualLab() {
  const [moduleKey, setModuleKey] = useState('geometry');
  const [shape, setShape] = useState('cone');
  const [scale, setScale] = useState(1.0);
  const [gate, setGate] = useState('AND');
  const [inA, setInA] = useState(true);
  const [inB, setInB] = useState(false);
  const [measuredPoints, setMeasuredPoints] = useState([]);

  const logicOut = gate === 'AND' ? (inA && inB) : gate === 'OR' ? (inA || inB) : gate === 'XOR' ? (inA !== inB) : !(inA && inB);

  const handleSelectLesson = (lesson) => {
    if (lesson?.module_key && ['geometry', 'logic'].includes(lesson.module_key)) {
      setModuleKey(lesson.module_key);
    }
  };

  const handleRecord = () => {
    const label = moduleKey === 'geometry'
      ? `Khối ${shape} (Hệ số kích thước k = ${scale})`
      : `Cổng ${gate}: A=${inA ? 1 : 0}, B=${inB ? 1 : 0} → OUT = ${logicOut ? 1 : 0}`;
    setMeasuredPoints((prev) => [...prev, { id: Date.now(), label }]);
  };

  return (
    <LabStudioShell
      title="PHÒNG THÍ NGHIỆM TOÁN HỌC & CÔNG NGHỆ 3D"
      subtitle="Hình học không gian 3D • Mạch điện tử & Cổng Logic WebGL"
      accentColor="#c2410c"
      subjectCodes={['math', 'tech']}
      primarySubjectCode={moduleKey === 'geometry' ? 'math' : 'tech'}
      onSelectLesson={handleSelectLesson}
      measuredPoints={measuredPoints}
      onRemoveMeasuredPoint={(id) => setMeasuredPoints((prev) => prev.filter((p) => p.id !== id))}
      buildParameters={() => ({ moduleKey, shape, scale, gate, inA, inB, logicOut })}
    >
      <MathTechStage
        moduleKey={moduleKey}
        setModuleKey={setModuleKey}
        shape={shape}
        setShape={setShape}
        scale={scale}
        setScale={setScale}
        gate={gate}
        setGate={setGate}
        inA={inA}
        setInA={setInA}
        inB={inB}
        setInB={setInB}
        logicOut={logicOut}
        handleRecord={handleRecord}
      />
    </LabStudioShell>
  );
}

const tabBtn = (active, bg) => ({
  padding: '7px 13px',
  borderRadius: '999px',
  border: active ? '1px solid rgba(255,255,255,0.28)' : '1px solid rgba(148,163,184,0.22)',
  backgroundColor: active ? bg : 'rgba(30, 41, 59, 0.65)',
  color: active ? '#ffffff' : '#cbd5e1',
  fontWeight: '800',
  fontSize: '12.5px',
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  gap: '6px'
});
