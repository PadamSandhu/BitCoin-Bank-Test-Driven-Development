import Cookies from 'js-cookie';
import { SET_BALANCE, DEPOSIT, WITHDRAW } from '../actions/constants';
import {
  parseBalance,
  parseTransactionAmount,
  addCurrency,
  subtractCurrency
} from '../utils/currency';

export const BALANCE_COOKIE = 'BALANCE_COOKIE';

const readPersistedBalance = () => {
  const stored = Cookies.get(BALANCE_COOKIE);
  if (stored === undefined) {
    return 0;
  }
  const parsed = parseBalance(stored);
  return parsed !== null ? parsed : 0;
};

const persistBalance = nextBalance => {
  Cookies.set(BALANCE_COOKIE, String(nextBalance));
  return nextBalance;
};

const balanceReducer = (state, action = {}) => {
  const parsedState = state === undefined ? null : parseBalance(state);
  const currentBalance =
    state === undefined
      ? readPersistedBalance()
      : (parsedState !== null ? parsedState : 0);

  switch (action.type) {
    case SET_BALANCE: {
      const nextBalance = parseBalance(action.balance);
      return nextBalance !== null ? persistBalance(nextBalance) : currentBalance;
    }
    case DEPOSIT: {
      const amount = parseTransactionAmount(action.amount);
      if (amount === null) {
        return currentBalance;
      }
      const nextBalance = addCurrency(currentBalance, amount);
      return nextBalance !== null ? persistBalance(nextBalance) : currentBalance;
    }
    case WITHDRAW: {
      const amount = parseTransactionAmount(action.amount);
      if (amount === null) {
        return currentBalance;
      }
      const nextBalance = subtractCurrency(currentBalance, amount);
      return nextBalance !== null ? persistBalance(nextBalance) : currentBalance;
    }
    default:
      return currentBalance;
  }
};

export default balanceReducer;
