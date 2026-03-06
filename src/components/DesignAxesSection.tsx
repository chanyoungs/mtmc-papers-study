import { designAxes, papers } from '../data/papers';

export function DesignAxesSection({
  selectedPaperId,
  onPaperSelect,
}: {
  selectedPaperId: string;
  onPaperSelect: (paperId: string) => void;
}) {
  return (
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
              <tr key={paper.id} className={paper.id === selectedPaperId ? 'selected-row' : ''} onClick={() => onPaperSelect(paper.id)}>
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
  );
}
