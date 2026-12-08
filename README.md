# ApplyTrack

A job application tracker built with React and TypeScript. Open the sample workspace to explore five fictional applications without creating an account.

[Open the interactive demo](https://denizayas.dev/demos/applytrack/?demo=1)

## Try it

1. Filter by **Interview**, then open **Folio House** and move it to **Offer**.
2. Clear the filter and add a company, role and next step. Reload the page to see the saved record.
3. Search by role or location and export the visible rows as CSV.

The sample and personal workspaces use separate browser storage keys. A personal profile starts with an empty list. Both store data on the current device. There is no server or job-board integration.

## Implementation

The [tracker](src/Tracker.tsx) opens a native dialog for creating and editing records. Counts, results and CSV use the same application data. The [pipeline functions](src/pipeline.ts) validate stored records, normalize Turkish search terms and escape CSV fields. The [regression tests](tests/pipeline.test.mjs) cover empty and invalid saved data, combined filters and CSV output.

## Run locally

Use Node.js 24. Run `npm ci` and `npm run dev`. Run `npm test`, `npm run lint` and `npm run build` to check the project. To reproduce the portfolio demo under a subdirectory, use `npm run build -- --base=/demos/applytrack/` and serve the generated HTML and its assets at that path.
