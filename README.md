# LootCheck

This is a simple React 16 + Redux application, written using TDD with Jest and Enzyme 3. All amounts deposited or withdrawn in USD are rounded to whole numbers of cents prior to being dispatched to the `balanceReducer`, or saved via `js-cookie`. Therefore there can be no build-up of rounding errors due to JavaScript's IEEE 754 arithmetic.

A Redux thunk is used to obtain the USD to BTC exchange rate from CoinDesk (again mocked out under test), and display the user's balance as a BTC amount to 8 d.p., i.e. down to 1 satoshi.

```text
┌─────────────────┐     ┌─────────────────┐     ┌───────────────────┐     ┌──────────────┐
│ Wallet / Loot   │ ══▶ │ Sync & Thunk    │ ══▶ │ Integer-Cent      │ ══▶ │ js-cookie    │
│ UI (React 16)   │     │ Actions         │     │ Reducers          │     │ Persist      │
└─────────────────┘     └─────────────────┘     └───────────────────┘     └──────────────┘
 Wallet.js (USD)         DEPOSIT / WITHDRAW      balanceReducer (cents)    BALANCE_COOKIE
 Loot.js (8-dec BTC)     fetchBitcoin()          bitcoinReducer (BPI)
       ▲                                                   │
       └────────── Root Reducer (currency.js exact) ───────┘
```

To install dependencies, get test coverage and start the application under `webpack-dev-server`:

```bash
npm install
npm run test:coverage
npm start
```
