const fs = require("node:fs/promises");
const path = require("node:path");
const PptxGenJS = require("pptxgenjs");

const pptx = new PptxGenJS();
pptx.layout = "LAYOUT_WIDE";
pptx.author = "OpenAI Codex";
pptx.company = "OpenAI";
pptx.subject = "MTMC paper survey";
pptx.title = "MTMC Survey Review";
pptx.lang = "en-US";

const W = 13.333;
const H = 7.5;
const colors = {
  bg: "0A1018",
  panel: "111B2A",
  panel2: "162235",
  text: "F4EDE5",
  muted: "B8C0CF",
  orange: "FF8450",
  mint: "84D3C6",
  blue: "7D94FF",
  green: "A5E08F",
  line: "2A364A",
};

const papers = [
  { shortTitle: "MOTIP", year: 2024, category: "Tracking Formulation", representation: "2D tracks", cameraMode: "Single-view", temporalScope: "Frame / short-term", associationStyle: "ID prediction", graphUse: 1, geometryUse: 1, thesis: "Association becomes the prediction target." },
  { shortTitle: "CAMELTrack", year: 2025, category: "Tracking Formulation", representation: "2D tracks", cameraMode: "Single-view", temporalScope: "Online stream", associationStyle: "Cue fusion", graphUse: 2, geometryUse: 2, thesis: "Keep pipelines practical, but learn cue fusion well." },
  { shortTitle: "ReST", year: 2023, category: "MTMC Association", representation: "Graph-native", cameraMode: "Multi-camera", temporalScope: "Online stream", associationStyle: "Spatial-temporal graph", graphUse: 3, geometryUse: 2, thesis: "Cross-camera identity is a graph problem." },
  { shortTitle: "One Graph", year: 2025, category: "MTMC Association", representation: "Graph-native", cameraMode: "Single + multi-view", temporalScope: "Long-horizon", associationStyle: "Dynamic GNN", graphUse: 3, geometryUse: 2, thesis: "One dynamic graph can unify MOT and MTMC." },
  { shortTitle: "MCBLT", year: 2025, category: "MTMC Association", representation: "3D / BEV", cameraMode: "Multi-camera", temporalScope: "Long-horizon", associationStyle: "Hierarchical graph in 3D", graphUse: 3, geometryUse: 3, thesis: "Move into 3D and the association problem changes shape." },
  { shortTitle: "VGGT", year: 2025, category: "Geometry Foundation", representation: "Multi-view geometry", cameraMode: "Any-view", temporalScope: "Frame / short-term", associationStyle: "Feed-forward geometry", graphUse: 1, geometryUse: 3, thesis: "Geometry becomes a reusable upstream service." },
  { shortTitle: "Depth Anything 3", year: 2025, category: "Geometry Foundation", representation: "Multi-view geometry", cameraMode: "Any-view", temporalScope: "Long-horizon", associationStyle: "Any-view geometry", graphUse: 1, geometryUse: 3, thesis: "Camera assumptions can weaken if the world model gets stronger." },
  { shortTitle: "MoGe-2", year: 2025, category: "Geometry Foundation", representation: "Monocular geometry", cameraMode: "Single-view", temporalScope: "Frame / short-term", associationStyle: "Metric monocular geometry", graphUse: 1, geometryUse: 3, thesis: "Even monocular geometry can become a strong MTMC prior." },
];

const takeaways = [
  "Treat association as the learned target, not a heuristic afterthought.",
  "Representation choice may matter more than matcher choice.",
  "Graphs are the native abstraction once time and multiple cameras interact.",
  "Geometry can reduce brittle dependence on appearance-only ReID.",
  "The likely frontier is geometry-grounded, graph-based, long-horizon MTMC.",
];

const plan = [
  ["Phase 1", "Tracking framing", "Read MOTIP and CAMELTrack first. Ask: what exactly is being associated?"],
  ["Phase 2", "MTMC-native reasoning", "Read ReST, One Graph, MCBLT. Track the shift into graphs and 3D."],
  ["Phase 3", "Geometry as infrastructure", "Read VGGT, Depth Anything 3, MoGe-2 as front-end enablers."],
  ["Phase 4", "Your own thesis", "Choose one world model, one association family, one memory design, one camera regime."],
];

function categoryColor(category) {
  if (category === "Tracking Formulation") return colors.orange;
  if (category === "MTMC Association") return colors.mint;
  return colors.blue;
}

function addBg(slide) {
  slide.background = { color: colors.bg };
  slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: W, h: H, line: { color: colors.bg, transparency: 100 }, fill: { color: colors.bg } });
  slide.addShape(pptx.ShapeType.ellipse, { x: -1.2, y: -0.8, w: 3.8, h: 3.8, line: { color: colors.orange, transparency: 100 }, fill: { color: colors.orange, transparency: 92 } });
  slide.addShape(pptx.ShapeType.ellipse, { x: 10.1, y: 4.4, w: 3.4, h: 3.4, line: { color: colors.mint, transparency: 100 }, fill: { color: colors.mint, transparency: 94 } });
}

function panel(slide, x, y, w, h, fill) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x, y, w, h,
    rectRadius: 0.08,
    line: { color: colors.line, width: 1 },
    fill: { color: fill || colors.panel },
  });
}

function titleBlock(slide, eyebrow, title, subtitle) {
  slide.addText(eyebrow.toUpperCase(), { x: 0.72, y: 0.48, w: 3.2, h: 0.22, fontFace: "Arial", fontSize: 9, bold: true, color: colors.mint, charSpace: 2 });
  slide.addText(title, { x: 0.72, y: 0.76, w: 7.6, h: 0.9, fontFace: "Arial", fontSize: 25, bold: true, color: colors.text, margin: 0 });
  if (subtitle) {
    slide.addText(subtitle, { x: 0.72, y: 1.58, w: 7.2, h: 0.58, fontFace: "Arial", fontSize: 11, color: colors.muted, margin: 0 });
  }
}

function chip(slide, x, y, w, text, fill, color) {
  slide.addShape(pptx.ShapeType.roundRect, { x, y, w, h: 0.28, rectRadius: 0.08, line: { color: fill, transparency: 100 }, fill: { color: fill, transparency: 15 } });
  slide.addText(text, { x: x + 0.05, y: y + 0.05, w: w - 0.1, h: 0.16, fontSize: 8, color: color || colors.text, align: "center", bold: true, margin: 0 });
}

function bars(slide, x, y, label, level, accent) {
  if (label) {
    slide.addText(label, { x, y: y + 0.01, w: 0.7, h: 0.14, fontSize: 8, color: colors.muted, margin: 0 });
  }
  const start = label ? x + 0.78 : x;
  for (let i = 0; i < 3; i += 1) {
    slide.addShape(pptx.ShapeType.roundRect, {
      x: start + i * 0.16, y, w: 0.12, h: 0.12, rectRadius: 0.03,
      line: { color: i < level ? accent : colors.line, transparency: 100 },
      fill: { color: i < level ? accent : colors.line },
    });
  }
}

function addPaperNode(slide, paper, x, y, w, h) {
  const accent = categoryColor(paper.category);
  panel(slide, x, y, w, h, colors.panel2);
  slide.addShape(pptx.ShapeType.rect, { x, y, w, h: 0.05, line: { color: accent, transparency: 100 }, fill: { color: accent } });
  slide.addText(paper.shortTitle, { x: x + 0.12, y: y + 0.13, w: w - 0.6, h: 0.22, fontSize: 12, bold: true, color: colors.text, margin: 0 });
  slide.addText(String(paper.year), { x: x + w - 0.46, y: y + 0.14, w: 0.28, h: 0.16, fontSize: 8, bold: true, color: accent, align: "right", margin: 0 });
  chip(slide, x + 0.12, y + 0.45, 0.94, paper.representation, accent);
  chip(slide, x + 1.12, y + 0.45, 1.12, paper.associationStyle, accent);
  bars(slide, x + 0.12, y + 0.82, "Graph", paper.graphUse, accent);
  bars(slide, x + 1.32, y + 0.82, "Geo", paper.geometryUse, accent);
}

function addBulletList(slide, items, x, y, w, h, color, size) {
  slide.addText(items.map((item) => ({ text: item, options: { bullet: { indent: 10 } } })), {
    x, y, w, h,
    fontSize: size || 12,
    color: color || colors.text,
    breakLine: true,
    paraSpaceAfterPt: 6,
    margin: 0.05,
    valign: "top",
  });
}

function addImageSafe(slide, imgPath, x, y, w, h) {
  slide.addImage({ path: imgPath, x, y, w, h });
}

// 1 cover
{
  const slide = pptx.addSlide();
  addBg(slide);
  panel(slide, 0.65, 0.5, 7.05, 5.2, "0B1420");
  slide.addText("MTMC", { x: 0.88, y: 0.82, w: 2.2, h: 0.52, fontSize: 30, bold: true, color: colors.text });
  slide.addText("Paper Survey Review", { x: 0.88, y: 1.3, w: 4.9, h: 0.7, fontSize: 24, bold: true, color: colors.text });
  slide.addText("How the current paper set fits together, what each family contributes, and what looks transferable if you want to design your own MTMC model.", { x: 0.88, y: 2.05, w: 5.9, h: 0.9, fontSize: 14, color: colors.muted, margin: 0 });
  chip(slide, 0.88, 3.18, 1.25, "8 papers", colors.orange);
  chip(slide, 2.22, 3.18, 2.1, "3 method families", colors.mint);
  chip(slide, 4.42, 3.18, 2.65, "graph + geometry thesis", colors.blue);
  slide.addText("A digestible review deck", { x: 0.88, y: 4.62, w: 3.2, h: 0.25, fontSize: 12, color: colors.mint, bold: true });
  slide.addText("Designed for fast orientation before deeper reading.", { x: 0.88, y: 4.9, w: 4.8, h: 0.3, fontSize: 12, color: colors.muted });
  panel(slide, 8.18, 0.95, 4.1, 4.55, "0D1624");
  slide.addShape(pptx.ShapeType.ellipse, { x: 9.1, y: 1.5, w: 2.3, h: 2.3, line: { color: colors.line }, fill: { color: "0D1624", transparency: 100 } });
  slide.addShape(pptx.ShapeType.ellipse, { x: 9.55, y: 1.95, w: 1.4, h: 1.4, line: { color: colors.line }, fill: { color: "0D1624", transparency: 100 } });
  panel(slide, 9.75, 2.12, 1.05, 0.85, colors.panel2);
  slide.addText("From matching\nto world\nmodels", { x: 9.86, y: 2.28, w: 0.84, h: 0.46, fontSize: 13, bold: true, color: colors.text, align: "center", valign: "mid", margin: 0 });
  chip(slide, 8.95, 1.58, 0.95, "Association", colors.orange);
  chip(slide, 11.1, 1.78, 0.78, "Graphs", colors.mint);
  chip(slide, 10.08, 3.23, 0.92, "Geometry", colors.blue);
}

// 2 layers
{
  const slide = pptx.addSlide();
  addBg(slide);
  titleBlock(slide, "Landscape", "Three layers, not one flat pile", "The paper set gets much easier to digest if you treat it as a stack: formulation, MTMC-native reasoning, then geometry infrastructure.");
  const lanes = [
    ["Tracking formulation", papers.filter((p) => p.category === "Tracking Formulation"), "How is identity association modeled?"],
    ["MTMC association", papers.filter((p) => p.category === "MTMC Association"), "How do time and multiple cameras become one identity story?"],
    ["Geometry foundation", papers.filter((p) => p.category === "Geometry Foundation"), "What world model could simplify MTMC before matching even starts?"],
  ];
  lanes.forEach((lane, idx) => {
    const y = 1.72 + idx * 1.72;
    panel(slide, 0.7, y, 11.95, 1.38, "0E1724");
    slide.addText(lane[0], { x: 0.92, y: y + 0.18, w: 2.2, h: 0.2, fontSize: 15, bold: true, color: colors.text });
    slide.addText(lane[2], { x: 0.92, y: y + 0.47, w: 2.5, h: 0.42, fontSize: 10.5, color: colors.muted });
    lane[1].forEach((paper, i) => addPaperNode(slide, paper, 3.48 + i * 2.8, y + 0.18, 2.55, 0.98));
  });
}

// 3 progression
{
  const slide = pptx.addSlide();
  addBg(slide);
  titleBlock(slide, "Progression", "What is the directional story?", "The strongest narrative thread is not just better matching. It is a shift in objective and in representation.");
  const steps = [
    ["1", "Learn the association target", "MOTIP, CAMELTrack", colors.orange, "Association becomes a first-class learned prediction."],
    ["2", "Move to graph-native MTMC", "ReST, One Graph", colors.mint, "Multi-camera identity gets modeled as state and edges."],
    ["3", "Lift into 3D / BEV", "MCBLT", colors.green, "Changing space can simplify the matching problem."],
    ["4", "Use geometry as infrastructure", "VGGT, DA3, MoGe-2", colors.blue, "A better world model can remove upstream fragility."],
  ];
  steps.forEach((step, i) => {
    const x = 0.8 + i * 3.12;
    panel(slide, x, 2.2, 2.5, 2.2, "101A29");
    slide.addShape(pptx.ShapeType.ellipse, { x: x + 0.14, y: 2.34, w: 0.4, h: 0.4, line: { color: step[3], width: 1 }, fill: { color: step[3] } });
    slide.addText(step[0], { x: x + 0.26, y: 2.45, w: 0.12, h: 0.12, fontSize: 9, color: colors.bg, bold: true, align: "center", margin: 0 });
    slide.addText(step[1], { x: x + 0.62, y: 2.32, w: 1.62, h: 0.48, fontSize: 14, bold: true, color: colors.text, margin: 0 });
    slide.addText(step[2], { x: x + 0.18, y: 3.18, w: 1.96, h: 0.22, fontSize: 10, color: step[3], bold: true });
    slide.addText(step[4], { x: x + 0.18, y: 3.52, w: 2.06, h: 0.56, fontSize: 10.5, color: colors.muted, margin: 0 });
  });
  panel(slide, 0.8, 5.18, 11.72, 1.18, "0F1621");
  slide.addText("Working thesis", { x: 1.0, y: 5.44, w: 1.5, h: 0.2, fontSize: 11, color: colors.mint, bold: true });
  slide.addText("The collection points toward geometry-grounded, graph-based, long-horizon MTMC rather than appearance-only cross-camera matching.", { x: 2.0, y: 5.34, w: 9.6, h: 0.42, fontSize: 18, bold: true, color: colors.text, margin: 0 });
}

// 4 family compare
{
  const slide = pptx.addSlide();
  addBg(slide);
  titleBlock(slide, "Family Portrait", "Compare the three families quickly", "This is the high-level contrast slide: what each camp optimizes, where it helps, and what it leaves unsolved.");
  const families = [
    { title: "Tracking formulation", color: colors.orange, points: ["Optimizes association logic", "Mostly 2D / single-view", "Good for clean problem framing"], risk: "Does not solve world-space consistency." },
    { title: "MTMC association", color: colors.mint, points: ["Optimizes multi-camera identity reasoning", "Uses graphs and longer memory", "Closest to MTMC as a native task"], risk: "Still benefits from stronger geometry." },
    { title: "Geometry foundation", color: colors.blue, points: ["Optimizes world representation", "Can weaken camera assumptions", "May simplify downstream matching"], risk: "Not a tracker by itself." },
  ];
  families.forEach((fam, i) => {
    const x = 0.82 + i * 4.15;
    panel(slide, x, 2.0, 3.55, 3.95, "0F1827");
    slide.addText(fam.title, { x: x + 0.18, y: 2.22, w: 2.6, h: 0.32, fontSize: 17, bold: true, color: colors.text });
    chip(slide, x + 2.66, 2.21, 0.58, "camp", fam.color);
    addBulletList(slide, fam.points, x + 0.18, 2.82, 3.0, 1.5, colors.text, 12);
    slide.addText("Watch-out", { x: x + 0.18, y: 4.75, w: 0.9, h: 0.18, fontSize: 10, bold: true, color: fam.color });
    slide.addText(fam.risk, { x: x + 0.18, y: 5.0, w: 2.9, h: 0.48, fontSize: 11, color: colors.muted, margin: 0 });
  });
}

// 5 formulation compare
{
  const slide = pptx.addSlide();
  addBg(slide);
  titleBlock(slide, "Formulation Papers", "MOTIP vs CAMELTrack", "These are the right entry point if you want to understand how association is framed before multi-camera complexity arrives.");
  const left = papers.find((p) => p.shortTitle === "MOTIP");
  const right = papers.find((p) => p.shortTitle === "CAMELTrack");
  [[left, 0.85], [right, 6.95]].forEach((entry) => {
    const paper = entry[0];
    const x = entry[1];
    panel(slide, x, 2.0, 5.48, 3.85, "0F1827");
    slide.addText(paper.shortTitle, { x: x + 0.24, y: 2.22, w: 2.0, h: 0.28, fontSize: 20, bold: true, color: colors.text });
    chip(slide, x + 3.72, 2.22, 1.12, paper.associationStyle, colors.orange);
    slide.addText(paper.thesis, { x: x + 0.24, y: 2.65, w: 4.82, h: 0.5, fontSize: 13, color: colors.muted, margin: 0 });
    bars(slide, x + 0.24, 3.32, "Graph", paper.graphUse, colors.orange);
    bars(slide, x + 1.8, 3.32, "Geometry", paper.geometryUse, colors.orange);
    bars(slide, x + 3.55, 3.32, "Horizon", paper.temporalScope === "Online stream" ? 2 : 1, colors.orange);
    slide.addText("Best read as", { x: x + 0.24, y: 3.72, w: 1.0, h: 0.18, fontSize: 10, color: colors.orange, bold: true });
    slide.addText(paper.shortTitle === "MOTIP" ? "A clean conceptual baseline for learned association." : "A pragmatic online tracker that learns cue fusion without discarding pipeline structure.", { x: x + 0.24, y: 3.96, w: 4.82, h: 0.56, fontSize: 11.5, color: colors.text, margin: 0 });
    slide.addText("Takeaway", { x: x + 0.24, y: 4.75, w: 1.0, h: 0.18, fontSize: 10, color: colors.mint, bold: true });
    slide.addText(paper.shortTitle === "MOTIP" ? "Start by asking what the model predicts, not only how it matches." : "Keep modularity where debugging and deployment matter.", { x: x + 0.24, y: 4.98, w: 4.82, h: 0.42, fontSize: 11.5, color: colors.muted, margin: 0 });
  });
}

// 6 mtmc
{
  const slide = pptx.addSlide();
  addBg(slide);
  titleBlock(slide, "MTMC Papers", "ReST, One Graph, MCBLT", "This family is the center of gravity for your long-term goal because it turns MTMC into an explicit representation problem.");
  const mtmc = papers.filter((p) => p.category === "MTMC Association");
  mtmc.forEach((paper, i) => {
    const x = 0.84 + i * 4.15;
    panel(slide, x, 2.1, 3.55, 3.75, "0F1827");
    slide.addText(paper.shortTitle, { x: x + 0.2, y: 2.3, w: 1.8, h: 0.24, fontSize: 19, bold: true, color: colors.text });
    slide.addText(paper.representation, { x: x + 0.2, y: 2.62, w: 1.8, h: 0.18, fontSize: 9.5, color: colors.mint, bold: true });
    slide.addText(paper.thesis, { x: x + 0.2, y: 2.96, w: 3.0, h: 0.6, fontSize: 11.2, color: colors.muted, margin: 0 });
    bars(slide, x + 0.2, 3.78, "Graph", paper.graphUse, colors.mint);
    bars(slide, x + 1.58, 3.78, "Geo", paper.geometryUse, colors.mint);
    bars(slide, x + 2.72, 3.78, "Memory", paper.temporalScope === "Long-horizon" ? 3 : 2, colors.mint);
    slide.addText(i === 0 ? "Bridge from MOT into online MTMC graphs." : i === 1 ? "Unified graph reasoning across single-view and multi-view." : "The clearest pointer toward geometry-grounded MTMC.", { x: x + 0.2, y: 4.3, w: 3.0, h: 0.55, fontSize: 11.5, color: colors.text, margin: 0 });
    chip(slide, x + 0.2, 5.2, 1.1, paper.cameraMode, colors.mint);
    chip(slide, x + 1.38, 5.2, 1.0, paper.temporalScope, colors.mint);
  });
}

// 7 geometry
{
  const slide = pptx.addSlide();
  addBg(slide);
  titleBlock(slide, "Geometry Papers", "Why these matter even though they are not trackers", "Treat them as world-model candidates. Their value is upstream: they may change how much MTMC still needs brittle appearance matching.");
  panel(slide, 0.8, 2.0, 4.0, 3.95, "0F1827");
  slide.addText("What geometry could remove", { x: 1.02, y: 2.24, w: 2.5, h: 0.2, fontSize: 17, bold: true, color: colors.text });
  addBulletList(slide, [
    "Pure appearance dependence across cameras",
    "Calibration-heavy assumptions in some pipelines",
    "Weak physical plausibility checks for identity continuity",
    "The need to stay in image-space when world-space would be cleaner",
  ], 1.02, 2.72, 3.42, 2.45, colors.text, 11.5);
  const geo = papers.filter((p) => p.category === "Geometry Foundation");
  geo.forEach((paper, i) => {
    const x = 5.2 + i * 2.55;
    panel(slide, x, 2.0, 2.35, 3.95, "0F1827");
    slide.addText(paper.shortTitle, { x: x + 0.16, y: 2.2, w: 1.8, h: 0.4, fontSize: 15, bold: true, color: colors.text });
    slide.addText(paper.cameraMode, { x: x + 0.16, y: 2.72, w: 1.7, h: 0.18, fontSize: 9.5, color: colors.blue, bold: true });
    bars(slide, x + 0.16, 3.08, "Geo", 3, colors.blue);
    bars(slide, x + 0.16, 3.36, "Graph", 1, colors.blue);
    slide.addText(paper.shortTitle === "VGGT" ? "Feed-forward geometry as a reusable module." : paper.shortTitle === "Depth Anything 3" ? "Any-view geometry pushes toward weaker camera assumptions." : "Metric monocular depth is still useful as a prior.", { x: x + 0.16, y: 3.72, w: 1.95, h: 1.0, fontSize: 10.5, color: colors.muted, margin: 0 });
  });
}

// 8 matrix
{
  const slide = pptx.addSlide();
  addBg(slide);
  titleBlock(slide, "Signal Matrix", "Where each paper is strong", "A visual scan to compare graph reliance, geometry reliance, temporal reach, and camera scope.");
  panel(slide, 0.7, 1.75, 11.9, 4.95, "0E1724");
  const cols = [["Paper", 0.95], ["Graph", 3.25], ["Geometry", 4.9], ["Horizon", 6.65], ["Camera scope", 8.35], ["Representation", 10.2]];
  cols.forEach((col) => slide.addText(col[0], { x: col[1], y: 2.0, w: 1.3, h: 0.16, fontSize: 10, color: colors.muted, bold: true }));
  papers.forEach((paper, i) => {
    const y = 2.38 + i * 0.5;
    slide.addText(paper.shortTitle, { x: 0.95, y, w: 1.8, h: 0.16, fontSize: 10.5, color: colors.text });
    bars(slide, 3.25, y - 0.02, "", paper.graphUse, categoryColor(paper.category));
    bars(slide, 4.9, y - 0.02, "", paper.geometryUse, categoryColor(paper.category));
    bars(slide, 6.65, y - 0.02, "", paper.temporalScope === "Long-horizon" ? 3 : paper.temporalScope === "Online stream" ? 2 : 1, categoryColor(paper.category));
    slide.addText(paper.cameraMode, { x: 8.35, y, w: 1.5, h: 0.16, fontSize: 9.5, color: colors.muted });
    slide.addText(paper.representation, { x: 10.2, y, w: 1.7, h: 0.16, fontSize: 9.5, color: colors.muted });
    slide.addShape(pptx.ShapeType.line, { x: 0.92, y: y + 0.23, w: 10.95, h: 0, line: { color: colors.line, width: 1 } });
  });
}

// 9 takeaways
{
  const slide = pptx.addSlide();
  addBg(slide);
  titleBlock(slide, "Transferable Takeaways", "What seems reusable if you want your own MTMC model", "These are the cross-paper design ideas worth carrying forward.");
  takeaways.forEach((item, i) => {
    const x = 0.82 + (i % 2) * 6.02;
    const y = 1.95 + Math.floor(i / 2) * 1.58;
    panel(slide, x, y, 5.65, 1.18, "0F1827");
    slide.addShape(pptx.ShapeType.ellipse, { x: x + 0.18, y: y + 0.22, w: 0.32, h: 0.32, line: { color: i % 2 === 0 ? colors.orange : colors.mint, transparency: 100 }, fill: { color: i % 2 === 0 ? colors.orange : colors.mint } });
    slide.addText(item, { x: x + 0.62, y: y + 0.18, w: 4.7, h: 0.56, fontSize: 14, color: colors.text, bold: true, margin: 0 });
  });
}

// 10 plan
{
  const slide = pptx.addSlide();
  addBg(slide);
  titleBlock(slide, "Study Plan", "How to review the set without getting lost", "Move from clean framing to MTMC-native reasoning, then use geometry papers to expand the design space.");
  plan.forEach((row, i) => {
    const x = 0.82 + i * 3.1;
    panel(slide, x, 2.05, 2.72, 3.7, "0F1827");
    chip(slide, x + 0.16, 2.22, 0.78, row[0], i % 2 === 0 ? colors.orange : colors.mint);
    slide.addText(row[1], { x: x + 0.16, y: 2.65, w: 2.1, h: 0.38, fontSize: 16, bold: true, color: colors.text });
    slide.addText(row[2], { x: x + 0.16, y: 3.2, w: 2.26, h: 1.55, fontSize: 11.5, color: colors.muted, margin: 0 });
  });
  panel(slide, 0.82, 6.12, 11.7, 0.72, "0E1724");
  slide.addText("Suggested next step: design a hypothesis matrix with four knobs only: world model, association family, memory horizon, and camera assumptions.", { x: 1.02, y: 6.34, w: 10.9, h: 0.22, fontSize: 13, color: colors.text, bold: true, margin: 0 });
}

// 11 reference
{
  const slide = pptx.addSlide();
  addBg(slide);
  titleBlock(slide, "Reference Snapshot", "Use the app and the deck together", "The deck is for the narrative. The app is for drilling into one paper or comparing axes interactively.");
  panel(slide, 0.78, 1.8, 7.92, 4.95, "0D1624");
  addImageSafe(slide, path.resolve("app-screenshot-relate-cards.png"), 0.92, 1.95, 7.64, 4.63);
  panel(slide, 9.0, 2.0, 3.55, 4.5, "0F1827");
  addBulletList(slide, [
    "Use the app for filtering, clicking, and scanning the comparison table.",
    "Use this deck when you want one coherent review pass.",
    "Keep your own model ideas in a separate one-page hypothesis sheet.",
  ], 9.2, 2.42, 2.95, 2.2, colors.text, 12);
  slide.addText("Output", { x: 9.2, y: 5.25, w: 1.0, h: 0.16, fontSize: 10, color: colors.mint, bold: true });
  slide.addText("artifacts/mtmc-survey-review.pptx", { x: 9.2, y: 5.55, w: 2.8, h: 0.2, fontSize: 11, color: colors.text });
}

(async () => {
  await fs.mkdir("artifacts", { recursive: true });
  await pptx.writeFile({ fileName: path.resolve("artifacts/mtmc-survey-review.pptx") });
  console.log("Wrote artifacts/mtmc-survey-review.pptx");
})();
