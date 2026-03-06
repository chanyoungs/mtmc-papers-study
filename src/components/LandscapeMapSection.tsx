import { type MutableRefObject } from 'react';
import { categories, type Category, type Paper } from '../data/papers';
import { categoryAccent, levelFromValue, type HoverPreview } from '../surveyContent';

type LandscapeMapSectionProps = {
  category: Category | 'All';
  selectedPaper: Paper;
  visiblePapers: Paper[];
  hoverPreview: HoverPreview | null;
  hoveredPaper: Paper | null;
  graphWrapRef: MutableRefObject<HTMLDivElement | null>;
  onCategoryChange: (value: Category | 'All') => void;
  onPaperSelect: (paperId: string) => void;
  onHoverPreviewChange: (value: HoverPreview | null) => void;
};

export function LandscapeMapSection({
  category,
  selectedPaper,
  visiblePapers,
  hoverPreview,
  hoveredPaper,
  graphWrapRef,
  onCategoryChange,
  onPaperSelect,
  onHoverPreviewChange,
}: LandscapeMapSectionProps) {
  const xPercent = (value: number) => `${value}%`;
  const yPercent = (value: number) => `${(value / 70) * 100}%`;
  const laneDefs = [
    { y: 14, label: 'Tracking formulation' },
    { y: 34, label: 'MTMC association' },
    { y: 56, label: 'Geometry foundation' },
  ];

  return (
    <section className="panel panel-map">
      <div className="section-heading">
        <div>
          <p className="section-kicker">Landscape Map</p>
          <h2>How the papers relate</h2>
        </div>
        <div className="map-controls">
          <div className="segmented-control" role="tablist" aria-label="paper category filter">
            <button className={category === 'All' ? 'active' : ''} onClick={() => onCategoryChange('All')}>
              All
            </button>
            {categories.map((entry) => (
              <button
                key={entry}
                className={category === entry ? 'active' : ''}
                onClick={() => onCategoryChange(entry)}
              >
                {entry}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div ref={graphWrapRef} className="legacy-graph-wrap" onMouseLeave={() => onHoverPreviewChange(null)}>
        <div className="landscape-map legacy-graph" aria-label="paper landscape diagram">
          {laneDefs.map((lane) => (
            <div
              key={lane.label}
              className="legacy-lane-band"
              style={{ top: `${((lane.y - 9) / 70) * 100}%`, height: `${(16 / 70) * 100}%` }}
            >
              <span className="lane-label-html">{lane.label}</span>
            </div>
          ))}
          <svg viewBox="0 0 100 70" preserveAspectRatio="none" className="legacy-graph-svg" aria-hidden="true">
          <path d="M22 22 C32 22, 35 28, 40 28" className="map-connector" />
          <path d="M40 28 C50 28, 50 46, 54 46" className="map-connector" />
          <path d="M54 46 C62 46, 64 34, 70 34" className="map-connector" />
          <path d="M70 34 C76 34, 78 18, 78 18" className="map-connector" />
          <path d="M78 18 C83 18, 87 40, 90 40" className="map-connector" />
          <path d="M90 40 C92 44, 90 56, 88 60" className="map-connector" />
          </svg>

          {visiblePapers.map((paper) => (
            <button
              key={paper.id}
              type="button"
              className={`legacy-node-wrap${paper.id === selectedPaper.id ? ' active' : ''}`}
              style={{ left: xPercent(paper.x), top: yPercent(paper.y) }}
              onClick={() => onPaperSelect(paper.id)}
            >
              <span
                className={paper.id === selectedPaper.id ? 'map-node active' : 'map-node'}
                onMouseEnter={(event) => {
                  const wrapRect = graphWrapRef.current?.getBoundingClientRect();
                  const box = event.currentTarget.getBoundingClientRect();
                  if (!wrapRect) return;
                  onHoverPreviewChange({
                    id: paper.id,
                    x: box.left + box.width / 2 - wrapRect.left,
                    y: box.top - wrapRect.top - 8,
                  });
                }}
                onMouseLeave={() => onHoverPreviewChange(null)}
              />
              <span className="node-label node-label-top">
                {paper.shortTitle}
              </span>
            </button>
          ))}
        </div>

        {hoveredPaper && hoverPreview ? (
          <div
            className="legacy-hover-card"
            data-category={hoveredPaper.category}
            style={{ left: `${hoverPreview.x}px`, top: `${hoverPreview.y}px` }}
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
                    <i key={`hover-graph-${hoveredPaper.id}-${index}`} className={index < levelFromValue(hoveredPaper.graphUse) ? 'filled' : ''} />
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
        <p>Hover a node to preview its richer card, and click a node to pin its full explanation in the selected-paper panel.</p>
      </div>
    </section>
  );
}
