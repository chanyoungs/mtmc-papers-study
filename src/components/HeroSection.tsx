export function HeroSection({ paperCount }: { paperCount: number }) {
  return (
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
          <strong>{paperCount}</strong>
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
  );
}
