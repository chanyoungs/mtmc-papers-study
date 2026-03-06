import { type Paper } from './data/papers';

export type DiagramVariant = 'input' | 'core' | 'representation' | 'output' | 'support';

export type DiagramNodeSpec = {
  id: string;
  label: string;
  x: number;
  y: number;
  variant: DiagramVariant;
  category: string;
  icon: string;
  detail: string;
};

export type DiagramEdgeSpec = {
  id: string;
  source: string;
  target: string;
  label: string;
  detail?: string;
};

export type DiagramSpec = {
  nodes: DiagramNodeSpec[];
  edges: DiagramEdgeSpec[];
};

function list(items: string[]) {
  return items.join(', ');
}

function node(
  id: string,
  label: string,
  x: number,
  y: number,
  variant: DiagramVariant,
  category: string,
  icon: string,
  detail: string,
): DiagramNodeSpec {
  return { id, label, x, y, variant, category, icon, detail };
}

function edge(id: string, source: string, target: string, label: string, detail?: string): DiagramEdgeSpec {
  return { id, source, target, label, detail };
}

function genericMetaNode(id: string, label: string, x: number, y: number, variant: DiagramVariant, paper: Paper) {
  if (id === 'inputs') return node(id, label, x, y, variant, 'Inputs', 'IN', list(paper.inputs));
  if (id === 'outputs') return node(id, label, x, y, variant, 'Outputs', 'OUT', list(paper.outputs));
  if (id === 'backbones') return node(id, label, x, y, variant, 'Backbone', 'BB', list(paper.backbones));
  return node(id, label, x, y, variant, 'Training', 'DS', list(paper.trainingData));
}

export function diagramForPaper(paper: Paper, detailed: boolean): DiagramSpec {
  const metaInputs = genericMetaNode('inputs', 'Inputs', 0, 80, 'input', paper);
  const metaOutputs = genericMetaNode('outputs', 'Outputs', detailed ? 860 : 630, 80, 'output', paper);
  const backbones = genericMetaNode('backbones', 'Backbones', 0, 220, 'support', paper);
  const training = genericMetaNode(
    'training',
    'Training Data',
    detailed ? 620 : 460,
    detailed ? 250 : 190,
    'support',
    paper,
  );

  switch (paper.id) {
    case 'motip':
      return {
        nodes: [
          metaInputs,
          node(
            'prompt',
            'ID prompt context',
            detailed ? 210 : 170,
            24,
            'support',
            'Conditioning',
            'PR',
            'Historical trajectories and prior IDs are formatted as prompts that condition current association.',
          ),
          node('core', 'Transformer ID predictor', detailed ? 300 : 260, 92, 'core', 'Core', 'TR', paper.architecture),
          node(
            'state',
            'Track state update',
            detailed ? 560 : 470,
            92,
            'representation',
            'State',
            'ST',
            'Predicted identities are folded back into the active trajectory set for the next step.',
          ),
          metaOutputs,
          ...(detailed ? [backbones, training] : []),
        ],
        edges: [
          edge('inputs-prompt', 'inputs', 'prompt', 'condition', 'Historical track context is turned into prompt tokens that bias the next identity decision.'),
          edge('prompt-core', 'prompt', 'core', 'query IDs', 'The prompt injects prior identity hypotheses into the transformer predictor.'),
          edge('inputs-core', 'inputs', 'core', 'encode detections', 'Current-frame detections are encoded directly for identity reasoning alongside the prompt context.'),
          edge('core-state', 'core', 'state', 'assign', 'The predictor commits an identity assignment that updates the running track state.'),
          edge('state-outputs', 'state', 'outputs', 'emit tracks', 'Updated track state is surfaced as the tracker output for the current step.'),
          ...(detailed
            ? [edge('backbones-core', 'backbones', 'core', 'features', 'The visual backbone supplies detection embeddings to the transformer.'), edge('training-core', 'training', 'core', 'train', 'Training data supervises the predictor so prompt-conditioned assignment works online.')]
            : []),
        ],
      };
    case 'cameltrack':
      return {
        nodes: [
          metaInputs,
          node(
            'appearance',
            'Appearance branch',
            detailed ? 170 : 150,
            16,
            'support',
            'Cue',
            'AP',
            'Appearance / ReID signals contribute one view of identity consistency.',
          ),
          node(
            'motion',
            'Motion + pose branch',
            detailed ? 170 : 150,
            150,
            'support',
            'Cue',
            'MO',
            'Motion, pose, and short-term track state stabilize online association.',
          ),
          node('fusion', 'Cue fusion transformers', detailed ? 380 : 300, 82, 'core', 'Core', 'FU', paper.architecture),
          node(
            'online',
            'Online track manager',
            detailed ? 620 : 470,
            82,
            'representation',
            'State',
            'ON',
            'Streaming decisions are committed into active tracklets with latency-aware updates.',
          ),
          metaOutputs,
          ...(detailed ? [backbones, training] : []),
        ],
        edges: [
          edge('inputs-appearance', 'inputs', 'appearance', 'appearance', 'Image evidence is routed into the appearance branch for identity matching cues.'),
          edge('inputs-motion', 'inputs', 'motion', 'motion', 'Temporal and pose observations feed the motion branch for continuity cues.'),
          edge('appearance-fusion', 'appearance', 'fusion', 'cue', 'Appearance evidence is fused with the other online cues.'),
          edge('motion-fusion', 'motion', 'fusion', 'cue', 'Motion and pose evidence are fused into the association transformer stack.'),
          edge('fusion-online', 'fusion', 'online', 'associate', 'The fused transformer prediction is turned into online association decisions.'),
          edge('online-outputs', 'online', 'outputs', 'publish', 'Committed online tracks are emitted as tracker outputs.'),
          ...(detailed
            ? [edge('backbones-fusion', 'backbones', 'fusion', 'modules', 'Backbone modules provide the embeddings used by cue fusion.'), edge('training-fusion', 'training', 'fusion', 'train', 'Training data teaches the fusion model how to weigh appearance and motion cues.')]
            : []),
        ],
      };
    case 'rest':
      return {
        nodes: [
          metaInputs,
          node(
            'spatial',
            'Spatial graph',
            detailed ? 220 : 190,
            30,
            'core',
            'Graph',
            'SG',
            'Cross-camera links are first modeled spatially to reason about simultaneous multi-view consistency.',
          ),
          node(
            'temporal',
            'Temporal graph',
            detailed ? 220 : 190,
            150,
            'core',
            'Graph',
            'TG',
            'The temporal stage extends associations across time while respecting the spatial grouping.',
          ),
          node(
            'mtmc',
            'MTMC identity state',
            detailed ? 520 : 430,
            90,
            'representation',
            'State',
            'ID',
            'Spatial and temporal graph outputs are merged into camera-spanning identity trajectories.',
          ),
          metaOutputs,
          ...(detailed ? [backbones, training] : []),
        ],
        edges: [
          edge('inputs-spatial', 'inputs', 'spatial', 'build', 'Incoming detections are organized into a spatial graph across cameras.'),
          edge('inputs-temporal', 'inputs', 'temporal', 'queue', 'The same observations are staged for temporal graph reasoning across time.'),
          edge('spatial-mtmc', 'spatial', 'mtmc', 'cross-view', 'Spatial graph links inject cross-camera evidence into the shared MTMC identity state.'),
          edge('temporal-mtmc', 'temporal', 'mtmc', 'over time', 'Temporal graph links extend the identity state through time.'),
          edge('mtmc-outputs', 'mtmc', 'outputs', 'emit', 'The fused MTMC identity state is emitted as multi-camera trajectories.'),
          ...(detailed
            ? [edge('backbones-spatial', 'backbones', 'spatial', 'features', 'Backbone features seed the graph construction step.'), edge('training-temporal', 'training', 'temporal', 'train', 'Training data supervises the temporal graph so links remain consistent over longer spans.')]
            : []),
        ],
      };
    case 'one-graph':
      return {
        nodes: [
          metaInputs,
          node(
            'nodebank',
            'Detection nodes',
            detailed ? 170 : 150,
            24,
            'support',
            'Graph',
            'DN',
            'Detections enter as graph nodes rather than being collapsed into precomputed tracklets.',
          ),
          node('dynamic', 'Dynamic spatiotemporal GNN', detailed ? 380 : 300, 82, 'core', 'Core', 'GN', paper.architecture),
          node(
            'unified',
            'Unified graph state',
            detailed ? 620 : 470,
            24,
            'representation',
            'State',
            'UG',
            'Single-view and multi-view evidence are maintained in one evolving graph.',
          ),
          node(
            'memory',
            'Long-horizon memory',
            detailed ? 620 : 470,
            146,
            'support',
            'Memory',
            'LM',
            'Long-range edges preserve identity evidence over occlusion and re-entry.',
          ),
          metaOutputs,
          ...(detailed ? [backbones, training] : []),
        ],
        edges: [
          edge('inputs-nodebank', 'inputs', 'nodebank', 'instantiate', 'Each observation becomes a node in the evolving association graph instead of being pre-aggregated into tracklets.'),
          edge('nodebank-dynamic', 'nodebank', 'dynamic', 'message pass', 'Detection nodes exchange evidence through the dynamic GNN to score identity consistency.'),
          edge('dynamic-unified', 'dynamic', 'unified', 'update state', 'The GNN writes its current association evidence into the unified graph state.'),
          edge('dynamic-memory', 'dynamic', 'memory', 'preserve', 'Long-range evidence is cached so associations survive occlusion and delayed re-entry.'),
          edge('unified-outputs', 'unified', 'outputs', 'decode', 'The unified graph state is decoded into the current tracking output.'),
          edge('memory-outputs', 'memory', 'outputs', 'stabilize', 'Long-horizon memory stabilizes output identities when short-term evidence is weak.'),
          ...(detailed
            ? [edge('backbones-dynamic', 'backbones', 'dynamic', 'features', 'Backbone features initialize the graph messages used by the GNN.'), edge('training-dynamic', 'training', 'dynamic', 'optimize', 'Training data optimizes the dynamic graph so it can learn end-to-end association updates.')]
            : []),
        ],
      };
    case 'mcblt':
      return {
        nodes: [
          metaInputs,
          node(
            'lift',
            'Multi-view 3D / BEV lifting',
            detailed ? 200 : 170,
            82,
            'representation',
            'World',
            '3D',
            'Camera observations are lifted into a shared 3D / BEV space before identity association.',
          ),
          node(
            'local',
            'Local graph reasoning',
            detailed ? 450 : 340,
            26,
            'core',
            'Graph',
            'LG',
            'Short-range graph reasoning links nearby spatial-temporal candidates in the world frame.',
          ),
          node(
            'hierarchy',
            'Hierarchical long-video graph',
            detailed ? 450 : 340,
            148,
            'core',
            'Graph',
            'HG',
            'Longer sequences are managed with hierarchical graph association over extended videos.',
          ),
          node(
            'tracks',
            '3D track memory',
            detailed ? 700 : 520,
            82,
            'support',
            'Memory',
            'TM',
            'World-space track state accumulates consistent 3D identity trajectories.',
          ),
          metaOutputs,
          ...(detailed ? [backbones, training] : []),
        ],
        edges: [
          edge('inputs-lift', 'inputs', 'lift', 'project', 'Multi-camera observations are projected into a shared 3D / BEV representation.'),
          edge('lift-local', 'lift', 'local', 'neighbors', 'Lifted world-space candidates are linked locally for short-range graph reasoning.'),
          edge('lift-hierarchy', 'lift', 'hierarchy', 'segments', 'The same lifted representation is segmented for long-horizon hierarchical reasoning.'),
          edge('local-tracks', 'local', 'tracks', 'associate', 'Local graph associations update the 3D track memory.'),
          edge('hierarchy-tracks', 'hierarchy', 'tracks', 'merge', 'Long-horizon graph decisions are merged back into the world-space track memory.'),
          edge('tracks-outputs', 'tracks', 'outputs', 'report', 'The persistent 3D track memory is emitted as MTMC output trajectories.'),
          ...(detailed
            ? [edge('backbones-lift', 'backbones', 'lift', 'features', 'Backbone features are the starting point for world-space lifting.'), edge('training-hierarchy', 'training', 'hierarchy', 'train', 'Training data supervises the long-horizon hierarchical graph stage.')]
            : []),
        ],
      };
    case 'vggt':
      return {
        nodes: [
          metaInputs,
          node(
            'tokens',
            'Multi-view tokenization',
            detailed ? 170 : 150,
            82,
            'support',
            'Encoding',
            'TK',
            'Multiple views are packed jointly so geometry can be inferred feed-forward without classical optimization loops.',
          ),
          node('transformer', 'Geometry transformer', detailed ? 380 : 300, 82, 'core', 'Core', 'GT', paper.architecture),
          node(
            'scene',
            'Shared scene representation',
            detailed ? 620 : 470,
            82,
            'representation',
            'World',
            'SC',
            'The model builds a latent scene/world representation spanning all views.',
          ),
          metaOutputs,
          ...(detailed ? [backbones, training] : []),
        ],
        edges: [
          edge('inputs-tokens', 'inputs', 'tokens', 'tokenize', 'Multi-view images are converted into a joint token set.'),
          edge('tokens-transformer', 'tokens', 'transformer', 'encode', 'The token stream is encoded by the geometry transformer.'),
          edge('transformer-scene', 'transformer', 'scene', 'infer geometry', 'The transformer infers a shared latent scene representation across views.'),
          edge('scene-outputs', 'scene', 'outputs', 'decode', 'The shared scene state is decoded into geometry predictions.'),
          ...(detailed
            ? [edge('backbones-transformer', 'backbones', 'transformer', 'initialize', 'Backbone initialization provides the transformer with its visual prior.'), edge('training-transformer', 'training', 'transformer', 'train', 'Training data teaches the feed-forward transformer to recover geometry consistently.')]
            : []),
        ],
      };
    case 'depth-anything-3':
      return {
        nodes: [
          metaInputs,
          node(
            'conditioning',
            'View / pose conditioning',
            detailed ? 190 : 160,
            22,
            'support',
            'Conditioning',
            'VP',
            'Known poses can be injected when available, but the model also supports weaker-view settings.',
          ),
          node('geometry', 'Any-view geometry model', detailed ? 390 : 300, 82, 'core', 'Core', 'AG', paper.architecture),
          node(
            'field',
            'Shared geometry field',
            detailed ? 630 : 470,
            82,
            'representation',
            'World',
            'GF',
            'Geometry predictions are structured to remain consistent across arbitrary view relationships.',
          ),
          metaOutputs,
          ...(detailed ? [backbones, training] : []),
        ],
        edges: [
          edge('inputs-conditioning', 'inputs', 'conditioning', 'inform', 'Available pose or view relations are prepared as conditioning signals.'),
          edge('inputs-geometry', 'inputs', 'geometry', 'encode', 'Raw views are encoded by the any-view geometry model.'),
          edge('conditioning-geometry', 'conditioning', 'geometry', 'condition', 'The encoder is conditioned by view and pose context when it is available.'),
          edge('geometry-field', 'geometry', 'field', 'predict', 'The model predicts a cross-view geometry field from its encoded representation.'),
          edge('field-outputs', 'field', 'outputs', 'decode', 'The geometry field is decoded into the final geometry outputs.'),
          ...(detailed
            ? [edge('backbones-geometry', 'backbones', 'geometry', 'base', 'Backbone initialization anchors the geometry encoder.'), edge('training-geometry', 'training', 'geometry', 'optimize', 'Training data optimizes the geometry model for any-view consistency.')]
            : []),
        ],
      };
    case 'moge-2':
      return {
        nodes: [
          metaInputs,
          node('encoder', 'Monocular geometry encoder', detailed ? 220 : 190, 82, 'core', 'Core', 'EN', paper.architecture),
          node(
            'metric',
            'Metric-scale scene state',
            detailed ? 470 : 360,
            28,
            'representation',
            'World',
            'MS',
            'The model explicitly targets metric-scale structure from a single image.',
          ),
          node(
            'detail',
            'Sharp detail refinement',
            detailed ? 470 : 360,
            146,
            'support',
            'Refine',
            'RF',
            'Fine geometry boundaries and local details are preserved rather than oversmoothed.',
          ),
          metaOutputs,
          ...(detailed ? [backbones, training] : []),
        ],
        edges: [
          edge('inputs-encoder', 'inputs', 'encoder', 'encode', 'The monocular image is encoded into geometry-aware features.'),
          edge('encoder-metric', 'encoder', 'metric', 'scale', 'The encoder estimates a metric scene state rather than only relative geometry.'),
          edge('encoder-detail', 'encoder', 'detail', 'refine', 'A refinement branch preserves sharp boundaries and local detail.'),
          edge('metric-outputs', 'metric', 'outputs', 'recover', 'Metric scene structure is recovered into the final output.'),
          edge('detail-outputs', 'detail', 'outputs', 'sharpen', 'Refined local detail sharpens the final geometry output.'),
          ...(detailed
            ? [edge('backbones-encoder', 'backbones', 'encoder', 'initialize', 'Backbone priors initialize the monocular encoder.'), edge('training-encoder', 'training', 'encoder', 'train', 'Training data drives the encoder toward metric and detail-preserving geometry.')]
            : []),
        ],
      };
    default:
      return {
        nodes: [
          metaInputs,
          node('core', 'Core module', detailed ? 320 : 260, 82, 'core', 'Core', 'CM', paper.architecture),
          node(
            'state',
            'Representation',
            detailed ? 600 : 470,
            82,
            'representation',
            'State',
            'ST',
            `${paper.representation}. ${paper.associationStyle}.`,
          ),
          metaOutputs,
          ...(detailed ? [backbones, training] : []),
        ],
        edges: [
          edge('inputs-core', 'inputs', 'core', 'encode', 'Inputs are encoded by the main reasoning block.'),
          edge('core-state', 'core', 'state', 'reason', 'The core module writes its reasoning into a shared representation state.'),
          edge('state-outputs', 'state', 'outputs', 'decode', 'That representation is decoded into the model outputs.'),
          ...(detailed
            ? [edge('backbones-core', 'backbones', 'core', 'features', 'Backbone features support the main reasoning block.'), edge('training-core', 'training', 'core', 'train', 'Training data supervises the core module.')]
            : []),
        ],
      };
  }
}
