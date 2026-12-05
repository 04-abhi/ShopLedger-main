# Repository Guidelines

## Project Structure & Module Organization

This is a small Node.js/Express application. `server.js` configures Express and mounts API routers from `routes/`. Business logic lives in `lib/` (orders, inventory, pricing, tax, Khata ledger, reports, and JSON storage). Browser assets are in `public/`: `index.html`, `js/app.js`, and `css/style.css`. `config.js` contains shop, tax, coupon, and inventory settings. `data/db.json` is the local application store. `docs/` contains project documentation and diagrams. There is no separate test directory or build source tree.

## Build, Test, and Development Commands

- `npm install` installs the dependencies listed in `package.json`.
- `npm start` runs the app at `http://localhost:3000` (or the `PORT` environment variable).
- `npm test` currently exits with “no test specified”; there is no configured test suite or build step.

## Coding Style & Naming Conventions

Follow the existing CommonJS JavaScript style: `require()` imports, `module.exports`/`exports` exports, semicolons, and two-space indentation. Use `camelCase` for functions and variables, and concise lowercase filenames such as `inventory.js` and `orders.js`. Keep route handlers in the corresponding `routes/` module and reusable domain logic in `lib/`. No formatter or linter is configured; match nearby code and avoid unrelated formatting changes.

## Testing Guidelines

No test framework, test files, or coverage target is present. For behavior changes, add focused tests when introducing a test framework, and document the command used. Until then, manually verify affected API/UI flows and inspect `data/db.json` changes using a disposable copy so local business data is not accidentally altered.

## Commit & Pull Request Guidelines

Git metadata is not present in this checkout, so repository-specific commit conventions cannot be confirmed. Use a short imperative commit subject (for example, `Fix cancelled order stock release`). Pull requests should explain the behavior change, list verification steps, link relevant issues, and include screenshots for visible UI changes.

## Security & Data Handling

Treat `data/db.json` as persistent business data; avoid committing real customer or transaction details. Keep credentials and deployment-specific values out of source control. Validate request data at API boundaries, especially quantities, payment modes, and customer IDs, and preserve consistency between inventory, order, and Khata updates.
