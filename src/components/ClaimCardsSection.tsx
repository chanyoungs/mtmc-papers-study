import { papers } from '../data/papers';

export function ClaimCardsSection({
  selectedPaperId,
  onPaperSelect,
}: {
  selectedPaperId: string;
  onPaperSelect: (paperId: string) => void;
}) {
  return (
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
            className={paper.id === selectedPaperId ? 'paper-card active' : 'paper-card'}
            onClick={() => onPaperSelect(paper.id)}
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
  );
}
