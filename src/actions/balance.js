import { SET_BALANCE, DEPOSIT, WITHDRAW } from './constants';

export const setBalance = balance => ({
  type: SET_BALANCE,
  balance
});

export const deposit = amount => ({
  type: DEPOSIT,
  amount
});

export const withdraw = amount => ({
  type: WITHDRAW,
  amount
});
