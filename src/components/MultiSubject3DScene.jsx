import UniversalThreeEngine from './UniversalThreeEngine';
import { physicsSceneBuilder } from '../lab3d/physicsSceneBuilder';
import { biologySceneBuilder } from '../lab3d/biologySceneBuilder';
import { mathTechSceneBuilder } from '../lab3d/mathTechSceneBuilder';

const PHYSICS_SCENES = new Set([
  'mechanics',
  'motion',
  'oscillation',
  'pendulum',
  'waves',
  'circuit',
  'ohm',
  'optics_prism',
  'lens',
  'optics',
  'magnetic'
]);

const BIOLOGY_SCENES = new Set([
  'cell_structure',
  'cell',
  'organelles',
  'dna',
  'rna',
  'mitosis',
  'meiosis',
  'photosynthesis',
  'respiration',
  'physiology'
]);

export default function MultiSubject3DScene({
  sceneType,
  params = {},
  height = '440px',
  enableBloom = true,
  showCallouts = true,
  onObjectClick,
  onDropPayload,
  dropHint
}) {
  const sceneBuilder = PHYSICS_SCENES.has(sceneType)
    ? physicsSceneBuilder
    : BIOLOGY_SCENES.has(sceneType)
      ? biologySceneBuilder
      : mathTechSceneBuilder;

  return (
    <UniversalThreeEngine
      sceneBuilder={sceneBuilder}
      sceneType={sceneType}
      params={params}
      height={height}
      enableBloom={enableBloom}
      showCallouts={showCallouts}
      onObjectClick={onObjectClick}
      onDropPayload={onDropPayload}
      dropHint={dropHint}
    />
  );
}
