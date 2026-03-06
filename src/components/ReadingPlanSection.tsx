import { readingPlan } from '../surveyContent';

export function ReadingPlanSection() {
  return (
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
  );
}
