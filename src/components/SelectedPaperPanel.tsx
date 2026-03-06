import { ArchitectureDiagram } from './ArchitectureDiagram';
import { type Paper } from '../data/papers';

export function SelectedPaperPanel({ paper }: { paper: Paper }) {
  return (
    <aside className="panel panel-detail">
      <p className="section-kicker">Selected Paper</p>
      <h2>{paper.shortTitle}</h2>
      <p className="detail-meta">
        {paper.year} · {paper.category} · {paper.representation}
      </p>
      <p className="detail-premise">{paper.premise}</p>
      <ArchitectureDiagram paper={paper} />
      <div className="detail-profile">
        <div className="detail-profile-card detail-profile-architecture">
          <h3>Main ML Architecture</h3>
          <p>{paper.architecture}</p>
        </div>
        <div className="detail-profile-card">
          <h3>Backbones / Base Models</h3>
          <div className="detail-chip-list">
            {paper.backbones.map((item) => (
              <span key={item} className="detail-chip">
                {item}
              </span>
            ))}
          </div>
        </div>
        <div className="detail-profile-card">
          <h3>Inputs</h3>
          <div className="detail-chip-list">
            {paper.inputs.map((item) => (
              <span key={item} className="detail-chip">
                {item}
              </span>
            ))}
          </div>
        </div>
        <div className="detail-profile-card">
          <h3>Outputs</h3>
          <div className="detail-chip-list">
            {paper.outputs.map((item) => (
              <span key={item} className="detail-chip">
                {item}
              </span>
            ))}
          </div>
        </div>
        <div className="detail-profile-card detail-profile-wide">
          <h3>Training Datasets</h3>
          <div className="detail-chip-list">
            {paper.trainingData.map((item) => (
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
          <p>{paper.coreIdea}</p>
        </div>
        <div>
          <h3>Ideal For</h3>
          <p>{paper.idealFor}</p>
        </div>
        <div>
          <h3>Assumptions</h3>
          <ul>
            {paper.assumptions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Transferable Takeaways</h3>
          <ul>
            {paper.transferableTakeaways.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
      <a href={paper.source} target="_blank" rel="noreferrer" className="source-link">
        Open source page
      </a>
    </aside>
  );
}
