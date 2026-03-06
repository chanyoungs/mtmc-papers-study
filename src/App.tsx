import { useMemo, useRef, useState } from 'react';
import { categories, designAxes, papers, type Category, type Paper } from './data/papers';

type BuilderState = {
  worldModel: 'None' | 'Monocular' | 'Multi-view' | '3D / BEV';
  association: 'Heuristic' | 'Cue fusion' | 'ID prediction' | 'Graph / GNN';
  memory: 'Tracklet' | 'Online graph' | 'Long-horizon graph';
  cameraAssumptions: 'Calibrated' | 'Weakly calibrated' | 'Unknown';
};

type HoverPreview = {
  id: string;
  x: number;
  y: number;
};

const builderDefaults: BuilderState = {
  worldModel: 'Multi-view',
  association: 'Graph / GNN',
  memory: 'Long-horizon graph',
  cameraAssumptions: 'Weakly calibrated',
};

const readingPlan = [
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

const takeaways = [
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

const laneMeta: Array<{
  category: Category;
  label: string;
  summary: string;
  transition: string;
}> = [
  {
    category: 'Tracking Formulation',
    label: 'Tracking formulation',
    summary: 'How should identity association itself be modeled?',
    transition: 'Association stops being a heuristic and becomes a learned prediction target.',
  },
  {
    category: 'MTMC Association',
    label: 'MTMC association',
    summary: 'How do time and multiple cameras get fused into one identity story?',
    transition: 'Graphs and 3D world-space make cross-camera reasoning more natural.',
  },
  {
    category: 'Geometry Foundation',
    label: 'Geometry foundation',
    summary: 'What upstream world model could simplify MTMC before matching even begins?',
    transition: 'Geometry shifts the problem from appearance-only matching toward physically grounded tracking.',
  },
];

function matchesBuilder(paper: Paper, builder: BuilderState) {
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

  const score = [worldMatch, associationMatch, memoryMatch, assumptionMatch].filter(Boolean).length;
  return score;
}

function levelFromValue(value: string) {
  if (value === 'Core' || value === 'Long-horizon') return 3;
  if (value === 'Implicit' || value === 'Hybrid' || value === 'Online stream') return 2;
  return 1;
}

function categoryAccent(category: Category) {
  if (category === 'Tracking Formulation') return 'Association-led';
  if (category === 'MTMC Association') return 'Graph-led';
  return 'Geometry-led';
}

function App() {
  const [category, setCategory] = useState<Category | 'All'>('All');
  const [selectedPaperId, setSelectedPaperId] = useState<string>(papers[0].id);
  const [builder, setBuilder] = useState<BuilderState>(builderDefaults);
  const [hoverPreview, setHoverPreview] = useState<HoverPreview | null>(null);
  const graphWrapRef = useRef<HTMLDivElement | null>(null);

  const visiblePapers = useMemo(() => {
    return category === 'All' ? papers : papers.filter((paper) => paper.category === category);
  }, [category]);

  const selectedPaper = papers.find((paper) => paper.id === selectedPaperId) ?? papers[0];
  const hoveredPaper = visiblePapers.find((paper) => paper.id === hoverPreview?.id) ?? null;

  const rankedBuilderMatches = useMemo(() => {
    return papers
      .map((paper) => ({ paper, score: matchesBuilder(paper, builder) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }, [builder]);

  return (
    <div className="app-shell">
      <div className="backdrop backdrop-a" />
      <div className="backdrop backdrop-b" />

      <header className="hero">
        <div className="hero-frame">
          <div className="hero-copy-block">
            <p className="eyebrow">MTMC Survey Workbench</p>
            <h1>Map the paper set before inventing your own MTMC model.</h1>
            <p className="hero-copy">
              This app treats your paper folder as a small research landscape: tracking formulation
              papers, MTMC-native association papers, and geometry foundation papers that may become
              upstream modules.
            </p>
          </div>

          <div className="hero-orbit" aria-hidden="true">
            <div className="hero-orbit-ring ring-a" />
            <div className="hero-orbit-ring ring-b" />
            <div className="hero-orbit-core">
              <span>Research Lens</span>
              <strong>From matching to world models</strong>
            </div>
            <div className="orbit-chip chip-a">Association</div>
            <div className="orbit-chip chip-b">Graphs</div>
            <div className="orbit-chip chip-c">Geometry</div>
          </div>
        </div>

        <div className="hero-stats" aria-label="survey summary">
          <div className="stat-card stat-card-emphasis">
            <span className="stat-label">Paper Count</span>
            <strong>{papers.length}</strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Main Camps</span>
            <strong>3</strong>
          </div>
          <div className="stat-card stat-card-thesis">
            <span className="stat-label">Likely Thesis</span>
            <strong>Geometry-grounded graph MTMC</strong>
          </div>
        </div>
      </header>

      <main className="layout-grid">
        <section className="panel panel-map">
          <div className="section-heading">
            <div>
              <p className="section-kicker">Landscape Map</p>
              <h2>How the papers relate</h2>
            </div>
            <div className="map-controls">
              <div className="segmented-control" role="tablist" aria-label="paper category filter">
                <button
                  className={category === 'All' ? 'active' : ''}
                  onClick={() => setCategory('All')}
                >
                  All
                </button>
                {categories.map((entry) => (
                  <button
                    key={entry}
                    className={category === entry ? 'active' : ''}
                    onClick={() => setCategory(entry)}
                  >
                    {entry}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div
            ref={graphWrapRef}
            className="legacy-graph-wrap"
            onMouseLeave={() => setHoverPreview(null)}
          >
            <svg viewBox="0 0 100 70" className="landscape-map legacy-graph" aria-label="paper landscape diagram">
              {[14, 34, 56].map((y, index) => (
                <g key={y}>
                  <rect x="2" y={y - 9} width="96" height="16" rx="6" className="legacy-lane" />
                  <text x="4" y={y - 4.6} className="lane-label">
                    {['Tracking formulation', 'MTMC association', 'Geometry foundation'][index]}
                  </text>
                </g>
              ))}

              <path d="M22 22 C32 22, 35 28, 40 28" className="map-connector" />
              <path d="M40 28 C50 28, 50 46, 54 46" className="map-connector" />
              <path d="M54 46 C62 46, 64 34, 70 34" className="map-connector" />
              <path d="M70 34 C76 34, 78 18, 78 18" className="map-connector" />
              <path d="M78 18 C83 18, 87 40, 90 40" className="map-connector" />
              <path d="M90 40 C92 44, 90 56, 88 60" className="map-connector" />

              {visiblePapers.map((paper) => (
                <g
                  key={paper.id}
                  className="legacy-node-wrap"
                  onClick={() => setSelectedPaperId(paper.id)}
                >
                  <circle
                    cx={paper.x}
                    cy={paper.y}
                    r="4.3"
                    className={paper.id === selectedPaper.id ? 'map-node active' : 'map-node'}
                    onMouseEnter={(event) => {
                      const wrapRect = graphWrapRef.current?.getBoundingClientRect();
                      const box = event.currentTarget.getBoundingClientRect();
                      if (!wrapRect) return;
                      const centerX = box.left + box.width / 2;
                      const nextPreview = {
                        id: paper.id,
                        x: centerX - wrapRect.left,
                        y: box.top - wrapRect.top - 8,
                      };
                      setHoverPreview(nextPreview);
                    }}
                    onMouseLeave={() => setHoverPreview(null)}
                  />
                  <text x={paper.x} y={paper.y - 6.2} className="node-label node-label-top">
                    {paper.shortTitle}
                  </text>
                </g>
              ))}
            </svg>

            {hoveredPaper && hoverPreview ? (
              <div
                className="legacy-hover-card"
                data-category={hoveredPaper.category}
                style={{
                  left: `${hoverPreview.x}px`,
                  top: `${hoverPreview.y}px`,
                }}
              >
                <div className="graph-card-topline">
                  <span>{hoveredPaper.shortTitle}</span>
                  <strong>{hoveredPaper.year}</strong>
                </div>
                <div className="graph-card-subline">
                  <span>{categoryAccent(hoveredPaper.category)}</span>
                  <span>{hoveredPaper.temporalScope}</span>
                </div>
                <div className="graph-card-signals">
                  <div className="signal-row">
                    <span>Graph</span>
                    <div className="signal-bars" aria-hidden="true">
                      {Array.from({ length: 3 }, (_, index) => (
                        <i
                          key={`hover-graph-${hoveredPaper.id}-${index}`}
                          className={index < levelFromValue(hoveredPaper.graphUse) ? 'filled' : ''}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="signal-row">
                    <span>Geometry</span>
                    <div className="signal-bars" aria-hidden="true">
                      {Array.from({ length: 3 }, (_, index) => (
                        <i
                          key={`hover-geometry-${hoveredPaper.id}-${index}`}
                          className={index < levelFromValue(hoveredPaper.geometryUse) ? 'filled' : ''}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <div className="graph-card-tags">
                  <span>{hoveredPaper.representation}</span>
                  <span>{hoveredPaper.associationStyle}</span>
                </div>
              </div>
            ) : null}
          </div>

          <div className="map-caption">
            <p>
              The graph is the main view again. Hover a node to preview its richer card, and click a node to
              pin its full explanation in the selected-paper panel.
            </p>
          </div>
        </section>

        <aside className="panel panel-detail">
          <p className="section-kicker">Selected Paper</p>
          <h2>{selectedPaper.shortTitle}</h2>
          <p className="detail-meta">
            {selectedPaper.year} · {selectedPaper.category} · {selectedPaper.representation}
          </p>
          <p className="detail-premise">{selectedPaper.premise}</p>
          <div className="detail-profile">
            <div className="detail-profile-card detail-profile-architecture">
              <h3>Main ML Architecture</h3>
              <p>{selectedPaper.architecture}</p>
            </div>
            <div className="detail-profile-card">
              <h3>Backbones / Base Models</h3>
              <div className="detail-chip-list">
                {selectedPaper.backbones.map((item) => (
                  <span key={item} className="detail-chip">
                    {item}
                  </span>
                ))}
              </div>
            </div>
            <div className="detail-profile-card">
              <h3>Inputs</h3>
              <div className="detail-chip-list">
                {selectedPaper.inputs.map((item) => (
                  <span key={item} className="detail-chip">
                    {item}
                  </span>
                ))}
              </div>
            </div>
            <div className="detail-profile-card">
              <h3>Outputs</h3>
              <div className="detail-chip-list">
                {selectedPaper.outputs.map((item) => (
                  <span key={item} className="detail-chip">
                    {item}
                  </span>
                ))}
              </div>
            </div>
            <div className="detail-profile-card detail-profile-wide">
              <h3>Training Datasets</h3>
              <div className="detail-chip-list">
                {selectedPaper.trainingData.map((item) => (
                  <span key={item} className="detail-chip detail-chip-soft">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="detail-grid">
            <div>
              <h3>Core Idea</h3>
              <p>{selectedPaper.coreIdea}</p>
            </div>
            <div>
              <h3>Ideal For</h3>
              <p>{selectedPaper.idealFor}</p>
            </div>
            <div>
              <h3>Assumptions</h3>
              <ul>
                {selectedPaper.assumptions.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Transferable Takeaways</h3>
              <ul>
                {selectedPaper.transferableTakeaways.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
          <a href={selectedPaper.source} target="_blank" rel="noreferrer" className="source-link">
            Open source page
          </a>
        </aside>

        <section className="panel panel-matrix">
          <div className="section-heading">
            <div>
              <p className="section-kicker">Design Axes</p>
              <h2>Compare and contrast</h2>
            </div>
            <p className="section-summary">
              Read this table row-wise to compare papers; read it column-wise to see where the real design
              decisions live.
            </p>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Paper</th>
                  {designAxes.map((axis) => (
                    <th key={axis.key}>{axis.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {papers.map((paper) => (
                  <tr
                    key={paper.id}
                    className={paper.id === selectedPaper.id ? 'selected-row' : ''}
                    onClick={() => setSelectedPaperId(paper.id)}
                  >
                    <td>{paper.shortTitle}</td>
                    <td>{paper.representation}</td>
                    <td>{paper.cameraMode}</td>
                    <td>{paper.temporalScope}</td>
                    <td>{paper.associationStyle}</td>
                    <td>{paper.onlineMode}</td>
                    <td>{paper.graphUse}</td>
                    <td>{paper.geometryUse}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel panel-takeaways">
          <div className="section-heading">
            <div>
              <p className="section-kicker">Reusable Ideas</p>
              <h2>Transferable takeaways</h2>
            </div>
          </div>

          <div className="takeaway-grid">
            {takeaways.map((takeaway) => (
              <article key={takeaway.title} className="takeaway-card">
                <h3>{takeaway.title}</h3>
                <p>{takeaway.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="panel panel-builder">
          <div className="section-heading">
            <div>
              <p className="section-kicker">Construction Sandbox</p>
              <h2>Shape your own model hypothesis</h2>
            </div>
            <p className="section-summary">
              Pick a world model, association family, memory design, and camera regime. The app highlights
              which papers are closest to that design space.
            </p>
          </div>

          <div className="builder-grid">
            <label>
              World model
              <select
                value={builder.worldModel}
                onChange={(event) =>
                  setBuilder((current) => ({ ...current, worldModel: event.target.value as BuilderState['worldModel'] }))
                }
              >
                <option>None</option>
                <option>Monocular</option>
                <option>Multi-view</option>
                <option>3D / BEV</option>
              </select>
            </label>

            <label>
              Association
              <select
                value={builder.association}
                onChange={(event) =>
                  setBuilder((current) => ({ ...current, association: event.target.value as BuilderState['association'] }))
                }
              >
                <option>Heuristic</option>
                <option>Cue fusion</option>
                <option>ID prediction</option>
                <option>Graph / GNN</option>
              </select>
            </label>

            <label>
              Memory
              <select
                value={builder.memory}
                onChange={(event) =>
                  setBuilder((current) => ({ ...current, memory: event.target.value as BuilderState['memory'] }))
                }
              >
                <option>Tracklet</option>
                <option>Online graph</option>
                <option>Long-horizon graph</option>
              </select>
            </label>

            <label>
              Camera assumptions
              <select
                value={builder.cameraAssumptions}
                onChange={(event) =>
                  setBuilder((current) => ({
                    ...current,
                    cameraAssumptions: event.target.value as BuilderState['cameraAssumptions'],
                  }))
                }
              >
                <option>Calibrated</option>
                <option>Weakly calibrated</option>
                <option>Unknown</option>
              </select>
            </label>
          </div>

          <div className="builder-results">
            {rankedBuilderMatches.map(({ paper, score }) => (
              <article key={paper.id} className="match-card">
                <div className="match-header">
                  <h3>{paper.shortTitle}</h3>
                  <span>{score}/4 match</span>
                </div>
                <p>{paper.coreIdea}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="panel panel-roadmap">
          <div className="section-heading">
            <div>
              <p className="section-kicker">Review Plan</p>
              <h2>How to digest the set</h2>
            </div>
          </div>

          <div className="roadmap">
            {readingPlan.map((phase) => (
              <article key={phase.phase} className="roadmap-card">
                <span>{phase.phase}</span>
                <h3>{phase.title}</h3>
                <ol>
                  {phase.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </article>
            ))}
          </div>
        </section>

        <section className="panel panel-cards">
          <div className="section-heading">
            <div>
              <p className="section-kicker">Claim Cards</p>
              <h2>Paper-by-paper synthesis</h2>
            </div>
          </div>

          <div className="card-grid">
            {papers.map((paper) => (
              <article
                key={paper.id}
                className={paper.id === selectedPaper.id ? 'paper-card active' : 'paper-card'}
                onClick={() => setSelectedPaperId(paper.id)}
              >
                <div className="paper-card-header">
                  <span>{paper.category}</span>
                  <strong>{paper.shortTitle}</strong>
                </div>
                <p>{paper.premise}</p>
                <div className="card-split">
                  <div>
                    <h3>Strengths</h3>
                    <ul>
                      {paper.strengths.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3>Risks</h3>
                    <ul>
                      {paper.risks.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
