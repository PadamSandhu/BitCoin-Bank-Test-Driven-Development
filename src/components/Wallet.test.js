import React from 'react';
import { shallow } from 'enzyme';
import { Wallet } from './Wallet';

describe('Wallet component', () => {
  let mockDeposit;
  let mockWithdraw;
  let wallet;

  beforeEach(() => {
    mockDeposit = jest.fn();
    mockWithdraw = jest.fn();
    wallet = shallow(
      <Wallet balance={20} deposit={mockDeposit} withdraw={mockWithdraw} />
    );
  });

  it('displays the formatted wallet balance from props', () => {
    expect(wallet.find('.balance').text()).toBe('Wallet balance: $20.00 CAD');
  });

  it('renders an accessible labeled transaction input and action buttons', () => {
    expect(wallet.find('label[htmlFor="wallet-amount"]').exists()).toBe(true);
    expect(wallet.find('#wallet-amount.input-wallet').exists()).toBe(true);
    expect(wallet.find('.btn-deposit').exists()).toBe(true);
    expect(wallet.find('.btn-withdraw').exists()).toBe(true);
  });

  describe('when the user enters a valid amount', () => {
    beforeEach(() => {
      wallet.find('.input-wallet').simulate('change', {
        target: { value: '15.50' }
      });
    });

    it('stores the raw input string in component state', () => {
      expect(wallet.state('amountInput')).toBe('15.50');
    });

    it('dispatches deposit with parsed numeric amount and clears the input', () => {
      wallet.find('.btn-deposit').simulate('click');
      expect(mockDeposit).toHaveBeenCalledWith(15.5);
      expect(wallet.state('amountInput')).toBe('');
      expect(wallet.state('error')).toBeNull();
    });

    it('submits a deposit when the form is submitted via keyboard', () => {
      const preventDefault = jest.fn();
      wallet.find('.wallet-form').simulate('submit', { preventDefault });
      expect(preventDefault).toHaveBeenCalled();
      expect(mockDeposit).toHaveBeenCalledWith(15.5);
    });

    it('dispatches withdraw when funds are sufficient and clears the input', () => {
      wallet.find('.btn-withdraw').simulate('click');
      expect(mockWithdraw).toHaveBeenCalledWith(15.5);
      expect(wallet.state('amountInput')).toBe('');
    });
  });

  describe('validation and overdraft protection', () => {
    it('blocks invalid or non-positive amounts and displays an alert message', () => {
      wallet.find('.input-wallet').simulate('change', {
        target: { value: '-10' }
      });
      wallet.find('.btn-deposit').simulate('click');

      expect(mockDeposit).not.toHaveBeenCalled();
      expect(wallet.find('.wallet-error').text()).toBe(
        'Enter a valid positive amount up to two decimal places.'
      );
      expect(wallet.find('.input-wallet').prop('aria-invalid')).toBe(true);

      wallet.find('.input-wallet').simulate('change', {
        target: { value: '10' }
      });
      expect(wallet.find('.wallet-error').exists()).toBe(false);
    });

    it('blocks withdrawals exceeding the available balance', () => {
      wallet.find('.input-wallet').simulate('change', {
        target: { value: '25.00' }
      });
      wallet.find('.btn-withdraw').simulate('click');

      expect(mockWithdraw).not.toHaveBeenCalled();
      expect(wallet.find('.wallet-error').text()).toBe(
        'Insufficient funds for this withdrawal.'
      );
    });

    it('blocks withdrawals when the amount input is empty or malformed', () => {
      wallet.find('.input-wallet').simulate('change', {
        target: { value: 'abc' }
      });
      wallet.find('.btn-withdraw').simulate('click');

      expect(mockWithdraw).not.toHaveBeenCalled();
      expect(wallet.find('.wallet-error').text()).toBe(
        'Enter a valid positive amount up to two decimal places.'
      );
    });
  });
});
