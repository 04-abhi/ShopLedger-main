# ShopLedger

ShopLedger is a small Node.js and Express application for a neighborhood shop. It supports product inventory, retail and wholesale orders, customer Khata accounts, settlements, reports, and printable invoices. This repository is the GeeksforGeeks competition project; the updates below address three reported behavior tickets.

## Run locally

Install dependencies and start the app:

```sh
npm install
npm start
```

The server listens on `http://localhost:3000` by default. Set the `PORT` environment variable to use another port.

## Features

- Browse products with physical, reserved, and sellable stock values.
- Create orders and deduct committed quantities from inventory.
- Cancel orders and return their items to inventory.
- Track customer Khata balances and record settlements.
- Filter and review order history, view reports, and render printable invoices.

## Competition ticket fixes

This branch includes fixes for three reported issues:

1. **Inventory and cancellation:** orders may sell exactly the remaining sellable quantity, cannot exceed it, and cancelling an order restores its stock once.
2. **Order history dates:** orders sort newest first by calendar date, and date-range filters work with stored `DD/MM/YYYY` dates and date-picker `YYYY-MM-DD` values.
3. **Khata settlements:** string amounts from API requests are treated as numbers, preventing totals from concatenating digits and producing incorrect balances.

## Tests

Run the tests with Node's built-in test runner:

```sh
node --test
```

The `npm test` script is currently a placeholder and does not run the test suite.

## Project layout

- `server.js` — Express app and route setup.
- `routes/` — product, order, customer, and report endpoints.
- `lib/` — inventory, order, date, ledger, pricing, and storage logic.
- `public/` — browser UI assets.
- `data/db.json` — local JSON store for products, orders, customers, and settlements.

`data/db.json` is persistent application data. Back it up before running workflows that create or modify orders, customers, or settlements.