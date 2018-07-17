import React from 'react';
import { shallow } from 'enzyme';
import { Loot } from './Loot';
import { initialBitcoinState } from '../reducers/bitcoin';

describe('Loot component', () => {
  let mockFetchBitcoin;

  beforeEach(() => {
    mockFetchBitcoin = jest.fn();
  });

  it('dispatches fetchBitcoin when mounted', () => {
    shallow(
      <Loot
        balance={10}
        bitcoin={initialBitcoinState}
        fetchBitcoin={mockFetchBitcoin}
      />
    );
    expect(mockFetchBitcoin).toHaveBeenCalledTimes(1);
  });

  it('displays a loading indicator while the initial exchange rate is in flight', () => {
    const loot = shallow(
      <Loot
        balance={100}
        bitcoin={{ ...initialBitcoinState, loading: true }}
        fetchBitcoin={mockFetchBitcoin}
      />
    );
    expect(loot.find('.bitcoin-balance').text()).toBe(
      'Bitcoin balance: Loading exchange rate...'
    );
  });

  it('computes and formats the Bitcoin balance and exchange rate when rate data is loaded', () => {
    const loot = shallow(
      <Loot
        balance={14000}
        bitcoin={{
          ...initialBitcoinState,
          rate: 13101.58,
          currency: 'CAD'
        }}
        fetchBitcoin={mockFetchBitcoin}
      />
    );

    expect(loot.find('.bitcoin-balance').text()).toBe(
      'Bitcoin balance: 1.06857341 BTC'
    );
    expect(loot.find('.exchange-rate').text()).toBe(
      '1 BTC = $13,101.58 CAD'
    );
  });

  it('renders a non-crashing error state with a retry trigger when CoinDesk fails', () => {
    const loot = shallow(
      <Loot
        balance={250}
        bitcoin={{
          ...initialBitcoinState,
          error: 'Network connection failed'
        }}
        fetchBitcoin={mockFetchBitcoin}
      />
    );

    expect(loot.find('.bitcoin-balance').text()).toBe(
      'Bitcoin balance: Unavailable'
    );
    expect(loot.find('.bitcoin-error-text').text()).toContain(
      'Network connection failed'
    );

    loot.find('.btn-retry').simulate('click');
    expect(mockFetchBitcoin).toHaveBeenCalledTimes(2);
  });

  it('parses comma-formatted raw BPI quotes and retains last known BTC value on refresh errors', () => {
    const loot = shallow(
      <Loot
        balance={25000}
        bitcoin={{
          ...initialBitcoinState,
          rate: null,
          bpi: {
            CAD: {
              code: 'CAD',
              rate: '1,000,000.00'
            }
          },
          error: 'Refresh timed out'
        }}
        fetchBitcoin={mockFetchBitcoin}
      />
    );

    expect(loot.find('.bitcoin-balance').text()).toBe(
      'Bitcoin balance: 0.02500000 BTC'
    );
    expect(loot.find('.bitcoin-error-text').text()).toContain('Refresh timed out');
  });
});
