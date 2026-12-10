# Masroof

A monthly budget tracker in Egyptian pounds (EGP). React + Vite, data stored on the device.

**Live:** https://eslamadelzahran4-source.github.io/masroof/

## What it does

- Set a budget for the month; each month keeps its own number.
- Log an expense with amount, category and an optional note.
- See what is spent, what is left, and the percentage of the budget used, with a bar that turns red when you go over.
- A donut chart built from plain SVG (no chart library) breaks the month down by category.
- Filter by month, delete a wrong entry, and export the month to CSV.
- Arabic and English with right-to-left layout.

No account, no backend, no analytics. Everything lives in `localStorage` on the device.

## Tech

React 18 with hooks, Vite, plain CSS, hand-built SVG donut. The build is inlined into a single `docs/index.html` by `vite-plugin-singlefile` for GitHub Pages.

## Run it locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # writes docs/index.html
```

## Structure

```
index.html        entry document
main.jsx          mounts <App />
App.jsx           screen, state and handlers
data.js           categories, storage helpers, month math, CSV builder
styles.css        layout and theme
docs/index.html   built output (served by GitHub Pages)
```

## Notes

- Totals are derived from the expense list on every render (`totalsByCategory`), so there is no duplicated state to keep in sync.
- CSV export builds a Blob in the browser; nothing is uploaded anywhere.
- The donut uses `stroke-dasharray` on circles with a running offset, which keeps the SVG small and dependency-free.

## Deploy

GitHub Pages is set to deploy from the `main` branch, `/docs` folder. Rebuild with `npm run build` and commit the new `docs/index.html`.
