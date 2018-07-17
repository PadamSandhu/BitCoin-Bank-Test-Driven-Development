import { SET_BALANCE, DEPOSIT, WITHDRAW } from './constants';
import { setBalance, deposit, withdraw } from './balance';

describe('balance action creators', () => {
  it('creates an action to set the wallet balance', () => {
    const balance = 0;
    expect(setBalance(balance)).toEqual({
      type: SET_BALANCE,
      balance
    });
  });

  it('creates an action to deposit funds into the balance', () => {
    const amount = 25.5;
    expect(deposit(amount)).toEqual({
      type: DEPOSIT,
      amount
    });
  });

  it('creates an action to withdraw funds from the balance', () => {
    const amount = 10.25;
    expect(withdraw(amount)).toEqual({
      type: WITHDRAW,
      amount
    });
  });
});
