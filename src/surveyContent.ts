import { type Category, type Paper } from './data/papers';

export type BuilderState = {
  worldModel: 'None' | 'Monocular' | 'Multi-view' | '3D / BEV';
  association: 'Heuristic' | 'Cue fusion' | 'ID prediction' | 'Graph / GNN';
  memory: 'Tracklet' | 'Online graph' | 'Long-horizon graph';
  cameraAssumptions: 'Calibrated' | 'Weakly calibrated' | 'Unknown';
};

export type HoverPreview = {
  id: string;
  x: number;
  y: number;
};

export const builderDefaults: BuilderState = {
  worldModel: 'Multi-view',
  association: 'Graph / GNN',
  memory: 'Long-horizon graph',
  cameraAssumptions: 'Weakly calibrated',
};

export const readingPlan = [
  {
    phase: 'Phase 1',
    title: 'Anchor the problem framing',
    steps: [
      'Read MOTIP and CAMELTrack to separate learned association from practical cue fusion.',
      'Write one note: what is the association unit in each paper?',
      'Decide what you think “tracking state” should contain before reading MTMC papers.',
    ],
  },
  {
    phase: 'Phase 2',
    title: 'Move into MTMC-native abstractions',
    steps: [
      'Read ReST, then One Graph, then MCBLT.',
      'Track how the representation changes from 2D tracklets to explicit graphs to 3D world-space.',
      'Write one note: what information becomes easier once the model reasons in graphs or 3D?',
    ],
  },
  {
    phase: 'Phase 3',
    title: 'Treat geometry as upstream infrastructure',
    steps: [
      'Read VGGT, Depth Anything 3, and MoGe-2 as enablers rather than trackers.',
      'Map which tracking pain points each geometry model could remove.',
      'Write one note: when does geometry reduce dependence on appearance-based ReID?',
    ],
  },
  {
    phase: 'Phase 4',
    title: 'Define your own MTMC thesis',
    steps: [
      'Pick one representation, one association family, one memory design, and one camera assumption regime.',
      'List two unexplored combinations and one risky but exciting direction.',
      'Use the builder below as your first hypothesis canvas.',
    ],
  },
];

export const takeaways = [
  {
    title: 'Association should be learned explicitly',
    body: 'The clearest thread from MOTIP through graph-based MTMC is that association should be a modeled prediction target, not a thin layer of heuristics on top of detections.',
  },
  {
    title: 'Representation choice may matter more than matcher choice',
    body: 'MCBLT and the geometry papers suggest many MTMC failures are caused by staying in the wrong space. Moving into BEV, 3D, or a stronger world model may simplify the matching problem before you redesign the matcher.',
  },
  {
    title: 'Graphs are the native language of MTMC',
    body: 'Once multiple cameras and long time horizons enter the problem, graph structure becomes the cleanest way to represent cross-camera and temporal dependencies together.',
  },
  {
    title: 'Geometry can reduce ReID brittleness',
    body: 'The geometry papers do not replace tracking, but they point toward MTMC systems that depend less on appearance alone and more on physically plausible world-space continuity.',
  },
];

export function matchesBuilder(paper: Paper, builder: BuilderState) {
  const worldMatch =
    (builder.worldModel === 'None' && paper.geometryUse === 'None') ||
    (builder.worldModel === 'Monocular' && paper.representation === 'Monocular geometry') ||
    (builder.worldModel === 'Multi-view' && paper.representation === 'Multi-view geometry') ||
    (builder.worldModel === '3D / BEV' && paper.representation === '3D / BEV');

  const associationMatch =
    (builder.association === 'Heuristic' && paper.associationStyle.toLowerCase().includes('heuristic')) ||
    (builder.association === 'Cue fusion' && paper.associationStyle.toLowerCase().includes('cue')) ||
    (builder.association === 'ID prediction' && paper.associationStyle.toLowerCase().includes('id prediction')) ||
    (builder.association === 'Graph / GNN' &&
      (paper.associationStyle.toLowerCase().includes('graph') || paper.associationStyle.toLowerCase().includes('gnn')));

  const memoryMatch =
    (builder.memory === 'Tracklet' && paper.temporalScope === 'Frame / short-term') ||
    (builder.memory === 'Online graph' && paper.temporalScope === 'Online stream') ||
    (builder.memory === 'Long-horizon graph' && paper.temporalScope === 'Long-horizon');

  const assumptionMatch =
    (builder.cameraAssumptions === 'Calibrated' &&
      (paper.geometryUse === 'Core' || paper.cameraMode === 'Multi-camera')) ||
    (builder.cameraAssumptions === 'Weakly calibrated' &&
      (paper.cameraMode === 'Any-view' || paper.geometryUse !== 'None')) ||
    (builder.cameraAssumptions === 'Unknown' &&
      (paper.cameraMode === 'Single-view' || paper.representation === 'Monocular geometry'));

  return [worldMatch, associationMatch, memoryMatch, assumptionMatch].filter(Boolean).length;
}

export function levelFromValue(value: string) {
  if (value === 'Core' || value === 'Long-horizon') return 3;
  if (value === 'Implicit' || value === 'Hybrid' || value === 'Online stream') return 2;
  return 1;
}

export function categoryAccent(category: Category) {
  if (category === 'Tracking Formulation') return 'Association-led';
  if (category === 'MTMC Association') return 'Graph-led';
  return 'Geometry-led';
}
