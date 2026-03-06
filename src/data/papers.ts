export type Category = 'Tracking Formulation' | 'MTMC Association' | 'Geometry Foundation';
export type Representation = '2D tracks' | 'Graph-native' | '3D / BEV' | 'Monocular geometry' | 'Multi-view geometry';
export type TemporalScope = 'Frame / short-term' | 'Online stream' | 'Long-horizon';
export type CameraMode = 'Single-view' | 'Multi-camera' | 'Single + multi-view' | 'Any-view';

export type Paper = {
  id: string;
  title: string;
  shortTitle: string;
  year: number;
  category: Category;
  representation: Representation;
  temporalScope: TemporalScope;
  cameraMode: CameraMode;
  associationStyle: string;
  onlineMode: 'Online' | 'Offline / global' | 'Hybrid';
  graphUse: 'None' | 'Light' | 'Core';
  geometryUse: 'None' | 'Implicit' | 'Core';
  source: string;
  inputs: string[];
  outputs: string[];
  trainingData: string[];
  architecture: string;
  backbones: string[];
  premise: string;
  coreIdea: string;
  strengths: string[];
  risks: string[];
  transferableTakeaways: string[];
  assumptions: string[];
  idealFor: string;
  x: number;
  y: number;
};

export const papers: Paper[] = [
  {
    id: 'motip',
    title: 'Multiple Object Tracking as ID Prediction',
    shortTitle: 'MOTIP',
    year: 2024,
    category: 'Tracking Formulation',
    representation: '2D tracks',
    temporalScope: 'Frame / short-term',
    cameraMode: 'Single-view',
    associationStyle: 'End-to-end ID prediction',
    onlineMode: 'Hybrid',
    graphUse: 'None',
    geometryUse: 'None',
    source: 'https://arxiv.org/abs/2403.16848',
    inputs: [
      'Current-frame detections',
      'Historical trajectory embeddings with ID prompts',
      'Tracking-by-detection sequence context',
    ],
    outputs: [
      'ID labels for current detections',
      'Updated trajectory associations',
    ],
    trainingData: [
      'MOT17',
      'DanceTrack',
      'SportsMOT',
    ],
    architecture: 'Transformer-style end-to-end in-context ID prediction for association',
    backbones: [
      'No single fixed visual backbone emphasized in the paper abstraction',
      'Codebase builds on Deformable DETR / MOTR infrastructure',
    ],
    premise: 'A tracker can be simplified if association is phrased directly as predicting identity assignments rather than stitching together hand-designed matching stages.',
    coreIdea: 'Collapse tracking association into a learned ID prediction problem so the model learns the matching logic instead of inheriting heuristic data association.',
    strengths: [
      'Clear reformulation of association as a learnable objective.',
      'Useful baseline for asking what must change when going from MOT to MTMC.',
      'Good anchor for comparing modular versus end-to-end reasoning.',
    ],
    risks: [
      'Still grounded in single-view assumptions.',
      'Does not solve cross-camera geometry or calibration issues.',
      'Identity modeling can remain brittle under large viewpoint changes.',
    ],
    transferableTakeaways: [
      'Treat association as the prediction target, not a post-processing step.',
      'Design losses and labels around identity continuity.',
      'Use this as the conceptual baseline before adding multi-camera structure.',
    ],
    assumptions: [
      'Detections are reasonably reliable.',
      'Appearance and temporal continuity contain enough identity signal.',
    ],
    idealFor: 'Defining the cleanest starting point for learned association.',
    x: 10,
    y: 22,
  },
  {
    id: 'cameltrack',
    title: 'CAMELTrack: Context-Aware Multi-cue ExpLoitation for Online Multi-Object Tracking',
    shortTitle: 'CAMELTrack',
    year: 2025,
    category: 'Tracking Formulation',
    representation: '2D tracks',
    temporalScope: 'Online stream',
    cameraMode: 'Single-view',
    associationStyle: 'Context-aware multi-cue fusion',
    onlineMode: 'Online',
    graphUse: 'Light',
    geometryUse: 'Implicit',
    source: 'https://arxiv.org/abs/2505.01257',
    inputs: [
      'Online detections / track states',
      'Appearance cues',
      'Motion cues',
      'Optional keypoint cues',
      'Context from tracked targets',
    ],
    outputs: [
      'Frame-to-frame association decisions',
      'Updated online tracklets',
    ],
    trainingData: [
      'DanceTrack',
      'SportsMOT',
      'MOT17',
      'PoseTrack21',
      'BEE24',
      'Joint model also trained on MOT17 + DanceTrack + SportsMOT + PoseTrack21',
    ],
    architecture: 'Tracking-by-detection pipeline with two transformer-based association modules and association-centric training',
    backbones: [
      'Off-the-shelf detector / ReID / pose modules via TrackLab',
      'No single mandatory backbone; modular external models are part of the design',
    ],
    premise: 'Online tracking still benefits from a modular structure if appearance, motion, and context cues are fused more intelligently.',
    coreIdea: 'Exploit multiple cues with stronger context-awareness so online association stays stable without fully abandoning a practical pipeline.',
    strengths: [
      'Closer to deployable online MOT constraints.',
      'Makes cue fusion itself a first-class design problem.',
      'Provides a pragmatic middle point between heuristics and full end-to-end learning.',
    ],
    risks: [
      'Cross-camera identity consistency is outside the main scope.',
      'Cue fusion can become dataset-specific.',
      'Limited leverage without strong world-space reasoning.',
    ],
    transferableTakeaways: [
      'Keep modularity where debugging and ablations matter.',
      'Model context as a cue, not just appearance and motion.',
      'Online systems need explicit latency-aware design choices.',
    ],
    assumptions: [
      'Streaming inference matters.',
      'Multiple weak cues together beat any single cue alone.',
    ],
    idealFor: 'Understanding robust online tracking tradeoffs before moving to MTMC.',
    x: 20,
    y: 38,
  },
  {
    id: 'rest',
    title: 'ReST: A Reconfigurable Spatial-Temporal Graph Model for Multi-Camera Multi-Object Tracking',
    shortTitle: 'ReST',
    year: 2023,
    category: 'MTMC Association',
    representation: 'Graph-native',
    temporalScope: 'Online stream',
    cameraMode: 'Multi-camera',
    associationStyle: 'Spatial-temporal graph association',
    onlineMode: 'Online',
    graphUse: 'Core',
    geometryUse: 'Implicit',
    source: 'https://openaccess.thecvf.com/content/WACV2024/html/Cho_ReST_A_Reconfigurable_Spatial-Temporal_Graph_Model_for_Multi-Camera_Multi-Object_Tracking_WACV_2024_paper.html',
    inputs: [
      'Multi-camera detections',
      'External detector JSONs / single-camera tracking inputs',
      'Spatial and temporal consistency cues',
    ],
    outputs: [
      'Cross-camera spatial associations',
      'Temporal associations / final MTMC tracks',
    ],
    trainingData: [
      'Wildtrack',
      'CAMPUS',
      'PETS-09',
    ],
    architecture: 'Two-stage reconfigurable graph model: spatial graph first, then temporal graph',
    backbones: [
      'OSNet appearance backbone from the official repo',
      'External detector inputs prepared per dataset',
    ],
    premise: 'MTMC is naturally a graph problem because objects connect across both time and cameras.',
    coreIdea: 'Use a reconfigurable graph that can adapt spatial and temporal relations for online multi-camera association.',
    strengths: [
      'Makes cross-camera structure explicit instead of bolting it onto MOT.',
      'Good bridge paper from MOT pipelines to graph-based MTMC.',
      'Online framing keeps the problem realistic for systems work.',
    ],
    risks: [
      'Graph design choices can become complex quickly.',
      'Geometry remains helpful but not fully represented in the state space.',
      'Online constraints reduce how much global correction can happen.',
    ],
    transferableTakeaways: [
      'Graphs are a natural abstraction once multi-camera edges appear.',
      'Separate spatial edges from temporal edges when defining reasoning modules.',
      'Reconfigurability is a useful idea when camera layouts or scene activity shift.',
    ],
    assumptions: [
      'Cross-camera relationships are informative enough to encode as edges.',
      'Online graph updates can keep pace with scene dynamics.',
    ],
    idealFor: 'Seeing the first strong MTMC-native abstraction in this set.',
    x: 40,
    y: 28,
  },
  {
    id: 'one-graph',
    title: 'One Graph to Track Them All: Dynamic GNNs for Single- and Multi-View Tracking',
    shortTitle: 'One Graph',
    year: 2025,
    category: 'MTMC Association',
    representation: 'Graph-native',
    temporalScope: 'Long-horizon',
    cameraMode: 'Single + multi-view',
    associationStyle: 'Dynamic GNN',
    onlineMode: 'Hybrid',
    graphUse: 'Core',
    geometryUse: 'Implicit',
    source: 'https://arxiv.org/abs/2507.08494',
    inputs: [
      'Detections from single-view or multi-view sequences',
      'Sequence-wide spatial, temporal, and contextual cues',
      'Optional scene-specific information for occlusion handling',
    ],
    outputs: [
      'Associated trajectories across time',
      'Unified single-view / multi-view tracks',
    ],
    trainingData: [
      'Public tracking benchmarks',
      'New large-scale 25-view multi-person tracking dataset introduced in the paper',
    ],
    architecture: 'Fully differentiable dynamic spatiotemporal GNN over detections without precomputed tracklets',
    backbones: [
      'Graph neural network is the main modeling backbone',
      'No specific pretrained image backbone is emphasized in the abstract',
    ],
    premise: 'A single dynamic graph formulation can unify single-view and multi-view tracking if the graph itself evolves with the sequence.',
    coreIdea: 'Model tracking with a dynamic GNN that treats both sequence evolution and cross-view consistency as updates over one shared graph.',
    strengths: [
      'Unifies MOT and MTMC under one graph formulation.',
      'Better fit for long-range identity reasoning than frame-local matching.',
      'Helpful for thinking about reusable infrastructure across tracking settings.',
    ],
    risks: [
      'Complexity can increase with sequence length and graph density.',
      'Still depends on upstream evidence quality.',
      'Interpretability can fall as the graph model becomes more learned.',
    ],
    transferableTakeaways: [
      'A shared graph backbone can span multiple tracking problem settings.',
      'Dynamic state updates matter more than static affinity matrices.',
      'Long-horizon memory should be designed into the representation.',
    ],
    assumptions: [
      'A dynamic graph can summarize enough history for association.',
      'The same graph abstraction can cover both single-view and multi-view settings.',
    ],
    idealFor: 'Understanding how graph reasoning scales from MOT into MTMC.',
    x: 54,
    y: 46,
  },
  {
    id: 'mcblt',
    title: 'MCBLT: Multi-Camera Multi-Object 3D Tracking in Long Videos',
    shortTitle: 'MCBLT',
    year: 2025,
    category: 'MTMC Association',
    representation: '3D / BEV',
    temporalScope: 'Long-horizon',
    cameraMode: 'Multi-camera',
    associationStyle: 'Hierarchical graph reasoning in 3D',
    onlineMode: 'Hybrid',
    graphUse: 'Core',
    geometryUse: 'Core',
    source: 'https://openaccess.thecvf.com/content/ICCV2025W/AICity/html/Wang_MCBLT_Multi-Camera_Multi-Object_3D_Tracking_in_Long_Videos_ICCVW_2025_paper.html',
    inputs: [
      'Multi-camera long-video observations',
      '3D / BEV world-space cues',
      'Cross-camera temporal evidence',
    ],
    outputs: [
      '3D multi-camera object tracks',
      'Long-horizon identity trajectories in world space',
    ],
    trainingData: [
      'AICity / long-video MTMC benchmark setting emphasized by the workshop paper',
      'Public release details appear limited in currently surfaced sources',
    ],
    architecture: 'Hierarchical graph reasoning in 3D / BEV for long-horizon MTMC',
    backbones: [
      '3D / BEV representation is the core backbone choice',
      'Specific pretrained visual backbone is not clearly surfaced in the currently available summary sources',
    ],
    premise: 'Long-term MTMC becomes easier if tracking happens in a world-consistent 3D space instead of only image coordinates.',
    coreIdea: 'Lift the problem into 3D and use hierarchical graph reasoning to maintain identity over long multi-camera videos.',
    strengths: [
      'Directly addresses multi-camera world consistency.',
      'Much closer to the likely shape of future geometry-grounded MTMC systems.',
      'Long-video focus forces memory and identity persistence to matter.',
    ],
    risks: [
      'Stronger dependence on calibration or accurate geometry estimation.',
      '3D pipelines can be brittle when geometry is noisy.',
      'More infrastructure-heavy than pure 2D association approaches.',
    ],
    transferableTakeaways: [
      'Changing representation can simplify association.',
      '3D or BEV states are worth testing before inventing new matchers.',
      'Hierarchical association is useful when time horizons get long.',
    ],
    assumptions: [
      'World-space geometry is recoverable or available.',
      'Long-term identity consistency benefits from 3D state evolution.',
    ],
    idealFor: 'Framing MTMC as a geometry-grounded tracking problem rather than a pure ReID problem.',
    x: 70,
    y: 34,
  },
  {
    id: 'vggt',
    title: 'VGGT: Visual Geometry Grounded Transformer',
    shortTitle: 'VGGT',
    year: 2025,
    category: 'Geometry Foundation',
    representation: 'Multi-view geometry',
    temporalScope: 'Frame / short-term',
    cameraMode: 'Any-view',
    associationStyle: 'Feed-forward geometry prediction',
    onlineMode: 'Offline / global',
    graphUse: 'None',
    geometryUse: 'Core',
    source: 'https://arxiv.org/abs/2503.11651',
    inputs: [
      'One, a few, or hundreds of scene images',
    ],
    outputs: [
      'Camera parameters',
      'Point maps',
      'Depth maps',
      '3D point tracks',
    ],
    trainingData: [
      'Large-scale supervised 3D-annotated data',
      'Public training dataset breakdown is not fully detailed in the currently released repo README',
    ],
    architecture: 'Feed-forward transformer for joint visual geometry prediction',
    backbones: [
      'Transformer foundation model',
      'Official repo acknowledges DINOv2 among upstream ingredients, but released training details are limited',
    ],
    premise: 'Geometry can be recovered directly by a transformer foundation model without classical reconstruction pipelines.',
    coreIdea: 'Use a feed-forward transformer to infer dense geometric structure from visual input, turning geometry estimation into a general-purpose learned module.',
    strengths: [
      'Suggests geometry can become a reusable upstream service for MTMC.',
      'Reduces dependence on traditional multi-stage SfM-style pipelines.',
      'Opens the door to calibrated or weakly calibrated MTMC variants.',
    ],
    risks: [
      'Not a tracker, so downstream integration work remains.',
      'Benchmarks for geometry quality do not automatically translate to tracking gains.',
      'Latency and memory may matter in production settings.',
    ],
    transferableTakeaways: [
      'Future MTMC stacks may consume geometry models rather than hand-built calibration pipelines.',
      'World representation quality should be benchmarked alongside tracking metrics.',
      'A feed-forward geometry module can change system architecture upstream of association.',
    ],
    assumptions: [
      'Large learned geometry priors can generalize across scenes.',
      'Downstream tasks can exploit the predicted geometry reliably.',
    ],
    idealFor: 'Understanding the geometry-first branch of future MTMC design.',
    x: 78,
    y: 18,
  },
  {
    id: 'depth-anything-3',
    title: 'Depth Anything 3: Recovering the Visual Space from Any Views',
    shortTitle: 'Depth Anything 3',
    year: 2025,
    category: 'Geometry Foundation',
    representation: 'Multi-view geometry',
    temporalScope: 'Long-horizon',
    cameraMode: 'Any-view',
    associationStyle: 'Any-view geometry recovery',
    onlineMode: 'Offline / global',
    graphUse: 'None',
    geometryUse: 'Core',
    source: 'https://arxiv.org/abs/2511.10647',
    inputs: [
      'Arbitrary number of images',
      'Optional known camera poses',
    ],
    outputs: [
      'Spatially consistent depth / geometry',
      'Depth-ray predictions',
      'Camera pose and any-view geometry signals for downstream reconstruction',
    ],
    trainingData: [
      'Exclusively public academic datasets',
      'New visual geometry benchmark introduced for evaluation',
    ],
    architecture: 'Teacher-student any-view geometry model with a single plain transformer and depth-ray target',
    backbones: [
      'Vanilla DINO / DINOv2-style transformer encoder',
      'DualDPT-style prediction head in the public config',
    ],
    premise: 'A foundation model can recover geometry from arbitrary view configurations, making geometry more flexible than calibration-specific pipelines.',
    coreIdea: 'Recover a coherent visual space from arbitrary views so geometry can serve as a general front end to downstream perception tasks.',
    strengths: [
      'Broadens geometry from monocular or fixed multi-view setups into any-view scenarios.',
      'Relevant to MTMC settings where camera assumptions are weak or heterogeneous.',
      'Pushes toward reusable world modeling instead of camera-specific engineering.',
    ],
    risks: [
      'Very upstream relative to end-to-end MTMC.',
      'Performance claims must still be tested on tracking-sensitive scenes.',
      'Practical deployment may need careful latency and memory budgeting.',
    ],
    transferableTakeaways: [
      'Camera assumptions should become an explicit axis in your own MTMC design space.',
      'Geometry modules may become shared infrastructure across datasets.',
      'A world model can be treated as a product in its own right within the tracking stack.',
    ],
    assumptions: [
      'Arbitrary-view geometry is learnable at useful fidelity.',
      'A coherent visual space helps downstream multi-camera reasoning.',
    ],
    idealFor: 'Stress-testing how weak your camera assumptions can be before MTMC breaks.',
    x: 90,
    y: 40,
  },
  {
    id: 'moge-2',
    title: 'MoGe-2: Accurate Monocular Geometry with Metric Scale and Sharp Details',
    shortTitle: 'MoGe-2',
    year: 2025,
    category: 'Geometry Foundation',
    representation: 'Monocular geometry',
    temporalScope: 'Frame / short-term',
    cameraMode: 'Single-view',
    associationStyle: 'Metric monocular geometry',
    onlineMode: 'Hybrid',
    graphUse: 'None',
    geometryUse: 'Core',
    source: 'https://arxiv.org/abs/2507.02546',
    inputs: [
      'Single RGB image',
    ],
    outputs: [
      'Metric-scale 3D point map',
      'Depth map',
      'Normal map',
      'Camera field of view / intrinsics-related geometry cues',
    ],
    trainingData: [
      'Large corpus of mixed real and synthetic datasets',
      'Unified refined labels from multiple data sources',
    ],
    architecture: 'Monocular geometry model extending MoGe from affine-invariant to metric geometry with unified data refinement',
    backbones: [
      'MoGe-family transformer model',
      'Repo notes DINOv2 code in the model stack',
    ],
    premise: 'Even monocular inputs can produce metric-scale geometry good enough to become a serious building block for downstream systems.',
    coreIdea: 'Predict accurate metric-scale monocular geometry with sharper details, reducing the gap between monocular input and usable world representation.',
    strengths: [
      'Makes geometry available even when only one camera stream is accessible.',
      'Useful for bootstrapping MTMC systems where full camera calibration is missing.',
      'Metric scale is especially relevant for downstream gating and BEV reasoning.',
    ],
    risks: [
      'Monocular ambiguity still limits global consistency.',
      'Cross-camera alignment remains an extra problem.',
      'Not sufficient alone for MTMC without association machinery.',
    ],
    transferableTakeaways: [
      'Monocular geometry can still help prune impossible associations.',
      'Metric depth is valuable even before full 3D fusion.',
      'Use geometry as a prior, not only as a reconstruction output.',
    ],
    assumptions: [
      'Single-camera metric geometry is accurate enough for downstream constraints.',
      'Local depth cues can support world-aware tracking decisions.',
    ],
    idealFor: 'Exploring low-assumption geometry priors for future MTMC pipelines.',
    x: 88,
    y: 60,
  },
];

export const categories: Category[] = [
  'Tracking Formulation',
  'MTMC Association',
  'Geometry Foundation',
];

export const designAxes = [
  { key: 'representation', label: 'Representation' },
  { key: 'cameraMode', label: 'Camera Scope' },
  { key: 'temporalScope', label: 'Temporal Scope' },
  { key: 'associationStyle', label: 'Association Style' },
  { key: 'onlineMode', label: 'Inference Mode' },
  { key: 'graphUse', label: 'Graph Usage' },
  { key: 'geometryUse', label: 'Geometry Usage' },
] as const;
