# LootCheck

A wallet application implemented in React 16 and Redux, developed using TDD with Jest and Enzyme. Amounts are stored in cookies as whole number of cents, to prevent issues with floating point arithmetic. Deposits and withdrawals can be made in any amount, and the current value of the total balance displayed in BTC, to 8 decimal places (1 Satoshi), using the current rate returned by an asynchronous Redux action calling the CoinDesk BPI API.

## Quick Start

```bash
npm install
npm test
npm run build
npm start
```

## Scripts

| Script | Command |
| --- | --- |
| `npm start` | `webpack-dev-server --mode development --open` |
| `npm run build` | `webpack --mode production` |
| `npm test` | `jest` |
| `npm run test:watch` | `jest --watch` |
| `npm run test:coverage` | `jest --coverage` |

## License

MIT
