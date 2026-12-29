import { useState } from 'react';
import { Compass, Zap, Eye, Save, Play, Pause } from 'lucide-react';
import LabStudioShell from '../components/LabStudioShell';
import MultiSubject3DScene from '../components/MultiSubject3DScene';

export default function PhysicsVirtualLab() {
  const [moduleKey, setModuleKey] = useState('pendulum'); // 'pendulum' | 'ohm' | 'optics'
  const [measuredPoints, setMeasuredPoints] = useState([]);

  // Pendulum
  const [length, setLength] = useState(1.0);
  const [gravity, setGravity] = useState(9.8);
  const [amplitude, setAmplitude] = useState(18);
  const [isPlaying, setIsPlaying] = useState(true);

  // Ohm
  const [voltage, setVoltage] = useState(12);
  const [resistance, setResistance] = useState(12);

  // Optics
  const [lensType, setLensType] = useState('converging');
  const [objectDist, setObjectDist] = useState(2.2);
  const [focalLength, setFocalLength] = useState(1.2);

  const periodT = Number((2 * Math.PI * Math.sqrt(length / gravity)).toFixed(3));
  const currentI = Number((voltage / Math.max(0.1, resistance)).toFixed(3));

  const handleSelectLesson = (lesson) => {
    if (lesson?.module_key && ['pendulum', 'ohm', 'optics'].includes(lesson.module_key)) {
      setModuleKey(lesson.module_key);
    }
  };

  const handleRecord = () => {
    let label = '';
    if (moduleKey === 'pendulum') label = `Con lắc l = ${length}m, g = ${gravity}m/s² → Chu kì T = ${periodT}s`;
    else if (moduleKey === 'ohm') label = `Mạch điện U = ${voltage}V, R = ${resistance}Ω → Cường độ I = ${currentI}A`;
    else label = `Thấu kính ${lensType === 'converging' ? 'hội tụ' : 'phân kì'} (f=${focalLength}, d=${objectDist})`;
    setMeasuredPoints(prev => [...prev, { id: Date.now(), label }]);
  };

  return (
    <LabStudioShell
      title="PHÒNG THÍ NGHIỆM VẬT LÍ 3D — THPT CAO BÁ QUÁT"
      subtitle="Con lắc đơn • Định luật Ôm • Quang hình học 3D WebGL"
      accentColor="#0369a1"
      subjectCodes={['physics']}
      primarySubjectCode="physics"
      onSelectLesson={handleSelectLesson}
      measuredPoints={measuredPoints}
      onRemoveMeasuredPoint={(id) => setMeasuredPoints(prev => prev.filter(p => p.id !== id))}
      buildParameters={() => ({ moduleKey, length, gravity, voltage, resistance, lensType, objectDist, focalLength })}
    >
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', backgroundColor: '#ffffff', padding: '12px 16px', borderRadius: '14px', border: '1px solid #e2e8f0' }}>
        <button type="button" onClick={() => setModuleKey('pendulum')} style={tabBtn(moduleKey === 'pendulum', '#0369a1')}><Compass size={15} /> Con lắc đơn 3D</button>
        <button type="button" onClick={() => setModuleKey('ohm')} style={tabBtn(moduleKey === 'ohm', '#7c3aed')}><Zap size={15} /> Định luật Ôm 3D</button>
        <button type="button" onClick={() => setModuleKey('optics')} style={tabBtn(moduleKey === 'optics', '#0f766e')}><Eye size={15} /> Quang học Thấu kính 3D</button>
      </div>

      <div style={{ backgroundColor: '#ffffff', borderRadius: '16px', padding: '16px', border: '1px solid #e2e8f0' }}>
        <MultiSubject3DScene
          sceneType={moduleKey}
          height="420px"
          params={
            moduleKey === 'pendulum'
              ? { length, gravity, amplitude, isPlaying }
              : moduleKey === 'ohm'
                ? { voltage, resistance }
                : { lensType, objectDist, focalLength }
          }
        />

        <div style={{ marginTop: '14px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', alignItems: 'end' }}>
          {moduleKey === 'pendulum' && (
            <>
              <div>
                <label style={lbl}>Chiều dài dây l: <b>{length} m</b></label>
                <input type="range" min="0.4" max="2.0" step="0.1" value={length} onChange={e => setLength(Number(e.target.value))} style={{ width: '100%' }} />
              </div>
              <div>
                <label style={lbl}>Biên độ góc α₀: <b>{amplitude}°</b></label>
                <input type="range" min="5" max="35" step="1" value={amplitude} onChange={e => setAmplitude(Number(e.target.value))} style={{ width: '100%' }} />
              </div>
              <div style={{ padding: '8px 12px', borderRadius: '8px', backgroundColor: '#f0f9ff', fontWeight: '800', color: '#0369a1' }}>
                Chu kì T = {periodT} s
              </div>
              <button type="button" onClick={() => setIsPlaying(p => !p)} style={actBtn('#0284c7')}>
                {isPlaying ? <><Pause size={14} /> Tạm dừng</> : <><Play size={14} /> Tiếp tục</>}
              </button>
            </>
          )}

          {moduleKey === 'ohm' && (
            <>
              <div>
                <label style={lbl}>Hiệu điện thế U: <b>{voltage} V</b></label>
                <input type="range" min="1" max="24" step="1" value={voltage} onChange={e => setVoltage(Number(e.target.value))} style={{ width: '100%' }} />
              </div>
              <div>
                <label style={lbl}>Điện trở R: <b>{resistance} Ω</b></label>
                <input type="range" min="2" max="50" step="1" value={resistance} onChange={e => setResistance(Number(e.target.value))} style={{ width: '100%' }} />
              </div>
              <div style={{ padding: '8px 12px', borderRadius: '8px', backgroundColor: '#f5f3ff', fontWeight: '800', color: '#6d28d9' }}>
                Cường độ I = {currentI} A
              </div>
            </>
          )}

          {moduleKey === 'optics' && (
            <>
              <div>
                <label style={lbl}>Loại thấu kính</label>
                <select value={lensType} onChange={e => setLensType(e.target.value)} style={{ width: '100%', padding: '7px', borderRadius: '8px', border: '1px solid #cbd5e1' }}>
                  <option value="converging">Thấu kính Hội tụ</option>
                  <option value="diverging">Thấu kính Phân kì</option>
                </select>
              </div>
              <div>
                <label style={lbl}>Khoảng cách vật d: <b>{objectDist} m</b></label>
                <input type="range" min="0.8" max="3.0" step="0.1" value={objectDist} onChange={e => setObjectDist(Number(e.target.value))} style={{ width: '100%' }} />
              </div>
              <div>
                <label style={lbl}>Tiêu cự f: <b>{focalLength} m</b></label>
                <input type="range" min="0.6" max="2.0" step="0.1" value={focalLength} onChange={e => setFocalLength(Number(e.target.value))} style={{ width: '100%' }} />
              </div>
            </>
          )}

          <button type="button" onClick={handleRecord} style={actBtn('#16a34a')}>
            <Save size={14} /> Ghi số liệu đo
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
const lbl = { display: 'block', fontSize: '12.5px', color: '#334155', marginBottom: '4px' };
const actBtn = (bg) => ({
  padding: '9px 14px', borderRadius: '9px', border: 'none', backgroundColor: bg, color: '#ffffff',
  fontWeight: '800', fontSize: '13px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px'
});
