import React from 'react';
import Wallet from './Wallet';
import Loot from './Loot';

const App = () => (
  <main className="app-shell">
    <header className="app-header">
      <h1>LootCheck</h1>
      <p className="app-subtitle">CAD bank ledger with live Bitcoin valuation</p>
    </header>
    <Wallet />
    <Loot />
  </main>
);

export default App;
