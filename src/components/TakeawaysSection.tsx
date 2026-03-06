import { takeaways } from '../surveyContent';

export function TakeawaysSection() {
  return (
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
  );
}
