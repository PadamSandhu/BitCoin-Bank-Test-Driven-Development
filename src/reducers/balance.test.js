import Cookies from 'js-cookie';
import balanceReducer, { BALANCE_COOKIE } from './balance';
import { SET_BALANCE, DEPOSIT, WITHDRAW } from '../actions/constants';

describe('balanceReducer', () => {
  beforeEach(() => {
    Cookies.remove(BALANCE_COOKIE);
  });

  describe('initialization and cookie persistence', () => {
    it('defaults to 0 when no cookie is set', () => {
      expect(balanceReducer(undefined, {})).toBe(0);
    });

    it('sets a balance and rehydrates it from cookies on re-initialization', () => {
      const initialBalance = 125.5;
      expect(
        balanceReducer(undefined, { type: SET_BALANCE, balance: initialBalance })
      ).toBe(initialBalance);
      expect(balanceReducer(undefined, {})).toBe(initialBalance);
    });

    it('preserves active state across unrelated actions without clobbering from cookies', () => {
      Cookies.set(BALANCE_COOKIE, '10');
      expect(balanceReducer(45, { type: 'UNRELATED_ACTION' })).toBe(45);
    });

    it('falls back safely to 0 when BALANCE_COOKIE holds corrupted or negative values', () => {
      Cookies.set(BALANCE_COOKIE, 'NaN');
      expect(balanceReducer(undefined, {})).toBe(0);

      Cookies.set(BALANCE_COOKIE, '-99.95');
      expect(balanceReducer(undefined, {})).toBe(0);
    });
  });

  describe('deposits and withdrawals', () => {
    it('deposits valid amounts with cent precision', () => {
      expect(balanceReducer(0.1, { type: DEPOSIT, amount: 0.2 })).toBe(0.3);
      expect(balanceReducer(5, { type: DEPOSIT, amount: '19.99' })).toBe(24.99);
    });

    it('withdraws valid amounts up to the available balance', () => {
      expect(balanceReducer(100.1, { type: WITHDRAW, amount: 0.2 })).toBe(99.9);
      expect(balanceReducer(20, { type: WITHDRAW, amount: 20 })).toBe(0);
    });

    it('rejects overdrafts, negative amounts, zero, and NaN without mutating state', () => {
      expect(balanceReducer(15, { type: WITHDRAW, amount: 15.01 })).toBe(15);
      expect(balanceReducer(15, { type: WITHDRAW, amount: -5 })).toBe(15);
      expect(balanceReducer(15, { type: DEPOSIT, amount: -5 })).toBe(15);
      expect(balanceReducer(15, { type: DEPOSIT, amount: 0 })).toBe(15);
      expect(balanceReducer(15, { type: DEPOSIT, amount: NaN })).toBe(15);
      expect(balanceReducer(15, { type: SET_BALANCE, balance: -10 })).toBe(15);
    });
  });
});
