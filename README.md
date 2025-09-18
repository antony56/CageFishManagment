# Ntokos Antonios  Aquaculture UI

A small Angular CRUD app with  components for cages, stocking, and mortality. Data is stored in the browser's LocalStorage.

## Run from ZIP (another device)
1) Unzip the `aquaculture-ui` folder anywhere (e.g., Desktop).
2) Install Node.js 20+ if not already installed.
3) Open a terminal in `aquaculture-ui/`.
4) Install dependencies:
   
 npm install

5) Start the dev server:
   
   npm start
   # or
   npx ng serve
   
6) Open `http://localhost:4200/` in your browser.

Notes:
- Data lives in LocalStorage per browser/device. Clear site data to reset.
- Production build: `npm run build` (outputs to `dist/aquaculture-ui`).

## AI-assisted parts (Cursor / ChatGPT)

- Input normalization for numbers and safe integer coercion
  - Files: `src/app/mortality/mortality.component.ts`, `src/app/stocking/fish-stocking.component.ts`
- LocalStorage "upsert by date" pattern (getAll/saveAll/getByDate/upsertEntry)
  - Files: `src/app/services/stocking.service.ts`, `src/app/services/mortality.service.ts`
- Human-friendly sequential codes (001/002...) and legacy backfill
  - File: `src/app/services/cage.service.ts`
- Clean UI lookups/state: `Map` usage and `signal` for date key
  - Files: `src/app/mortality/mortality.component.ts`, `src/app/balance/daily-balance.component.ts`
- Some CSS
- Add button wiring to save items to LocalStorage
  - Example: creating cages via `CageService.addCage(...)` and persisting updates
- Folder structure setup for features and services to align with routing
  - Folders: `src/app/mortality/`, `src/app/cages/`, `src/app/stocking/`, `src/app/services/`
  - Why: Used ChatGPT to validate a simple, conventional structure so routing and standalone components load without issues.

- Reports page (feature creation due to time constraints, experimental)
  - Files: `src/app/reports/`
  - Why: Implemented with AI assistance to quickly add basic analysis (total mortalities by cage/month) and evaluate feasibility under time pressure.


