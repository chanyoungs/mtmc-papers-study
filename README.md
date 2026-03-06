# MTMC Papers Study

Interactive survey app for understanding how a small MTMC paper set relates across:

- tracking formulation
- MTMC association
- geometry foundation models

The app is built to help with high-level review before designing a new MTMC model. It includes:

- an interactive paper relationship graph
- a selected-paper detail panel
- a comparison matrix across design axes
- model metadata such as inputs, outputs, training datasets, architecture, and backbones
- synthesis notes, takeaways, and a reading plan

## Local development

Install dependencies:

```bash
npm install
```

Run the app:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Run the end-to-end test:

```bash
LD_LIBRARY_PATH=/home/chanyoungs/projects/mtmc/.playwright-libs/extracted/usr/lib/x86_64-linux-gnu:$LD_LIBRARY_PATH npm run test:e2e
```

## Project structure

- `src/` React app source
- `src/data/papers.ts` curated paper metadata and survey content
- `tests/` Playwright coverage for core UI behavior
- `scripts/` local scripts, including deck generation
- `papers/` source paper files
- `artifacts/` generated outputs such as the survey presentation

## GitHub Pages

This repo includes a GitHub Actions workflow that builds and deploys the app to GitHub Pages from the `main` branch.

Expected Pages URL:

`https://chanyoungs.github.io/mtmc-papers-study/`

For deployment to work, set the repository Pages source to `GitHub Actions` in the GitHub repository settings.
