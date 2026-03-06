import { papers } from '../data/papers';
import { matchesBuilder, type BuilderState } from '../surveyContent';

export function BuilderSection({
  builder,
  onBuilderChange,
}: {
  builder: BuilderState;
  onBuilderChange: (next: BuilderState) => void;
}) {
  const rankedBuilderMatches = papers
    .map((paper) => ({ paper, score: matchesBuilder(paper, builder) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  return (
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
            aria-label="World model"
            value={builder.worldModel}
            onChange={(event) => onBuilderChange({ ...builder, worldModel: event.target.value as BuilderState['worldModel'] })}
          >
            <option>None</option>
            <option>Monocular</option>
            <option>Multi-view</option>
            <option>3D / BEV</option>
          </select>
        </label>

        <label>
          Association family
          <select
            aria-label="Association family"
            value={builder.association}
            onChange={(event) => onBuilderChange({ ...builder, association: event.target.value as BuilderState['association'] })}
          >
            <option>Heuristic</option>
            <option>Cue fusion</option>
            <option>ID prediction</option>
            <option>Graph / GNN</option>
          </select>
        </label>

        <label>
          Memory design
          <select
            aria-label="Memory design"
            value={builder.memory}
            onChange={(event) => onBuilderChange({ ...builder, memory: event.target.value as BuilderState['memory'] })}
          >
            <option>Tracklet</option>
            <option>Online graph</option>
            <option>Long-horizon graph</option>
          </select>
        </label>

        <label>
          Camera assumptions
          <select
            aria-label="Camera assumptions"
            value={builder.cameraAssumptions}
            onChange={(event) =>
              onBuilderChange({
                ...builder,
                cameraAssumptions: event.target.value as BuilderState['cameraAssumptions'],
              })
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
  );
}
