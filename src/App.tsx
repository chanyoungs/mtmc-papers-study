import { useMemo, useRef, useState } from 'react';
import { papers, type Category } from './data/papers';
import { BuilderSection } from './components/BuilderSection';
import { ClaimCardsSection } from './components/ClaimCardsSection';
import { DesignAxesSection } from './components/DesignAxesSection';
import { HeroSection } from './components/HeroSection';
import { LandscapeMapSection } from './components/LandscapeMapSection';
import { ReadingPlanSection } from './components/ReadingPlanSection';
import { SelectedPaperPanel } from './components/SelectedPaperPanel';
import { TakeawaysSection } from './components/TakeawaysSection';
import { builderDefaults, type BuilderState, type HoverPreview } from './surveyContent';

function App() {
  const [category, setCategory] = useState<Category | 'All'>('All');
  const [selectedPaperId, setSelectedPaperId] = useState<string>(papers[0].id);
  const [builder, setBuilder] = useState<BuilderState>(builderDefaults);
  const [hoverPreview, setHoverPreview] = useState<HoverPreview | null>(null);
  const graphWrapRef = useRef<HTMLDivElement | null>(null);

  const visiblePapers = useMemo(
    () => (category === 'All' ? papers : papers.filter((paper) => paper.category === category)),
    [category],
  );

  const selectedPaper = papers.find((paper) => paper.id === selectedPaperId) ?? papers[0];
  const hoveredPaper = visiblePapers.find((paper) => paper.id === hoverPreview?.id) ?? null;

  return (
    <div className="app-shell">
      <div className="backdrop backdrop-a" />
      <div className="backdrop backdrop-b" />

      <HeroSection paperCount={papers.length} />

      <main className="layout-grid">
        <LandscapeMapSection
          category={category}
          selectedPaper={selectedPaper}
          visiblePapers={visiblePapers}
          hoverPreview={hoverPreview}
          hoveredPaper={hoveredPaper}
          graphWrapRef={graphWrapRef}
          onCategoryChange={setCategory}
          onPaperSelect={setSelectedPaperId}
          onHoverPreviewChange={setHoverPreview}
        />
        <SelectedPaperPanel paper={selectedPaper} />
        <DesignAxesSection selectedPaperId={selectedPaper.id} onPaperSelect={setSelectedPaperId} />
        <TakeawaysSection />
        <BuilderSection builder={builder} onBuilderChange={setBuilder} />
        <ReadingPlanSection />
        <ClaimCardsSection selectedPaperId={selectedPaper.id} onPaperSelect={setSelectedPaperId} />
      </main>
    </div>
  );
}

export default App;
