import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { deposit, withdraw } from '../actions/balance';
import {
  parseTransactionAmount,
  subtractCurrency,
  formatCurrency
} from '../utils/currency';

export class Wallet extends Component {
  state = {
    amountInput: '',
    error: null
  };

  handleAmountChange = event => {
    this.setState({
      amountInput: event.target.value,
      error: null
    });
  };

  handleFormSubmit = event => {
    event.preventDefault();
    this.handleDeposit();
  };

  handleDeposit = () => {
    const amount = parseTransactionAmount(this.state.amountInput);
    if (amount === null) {
      this.setState({
        error: 'Enter a valid positive amount up to two decimal places.'
      });
      return;
    }

    this.props.deposit(amount);
    this.setState({
      amountInput: '',
      error: null
    });
  };

  handleWithdraw = () => {
    const amount = parseTransactionAmount(this.state.amountInput);
    if (amount === null) {
      this.setState({
        error: 'Enter a valid positive amount up to two decimal places.'
      });
      return;
    }

    if (subtractCurrency(this.props.balance, amount) === null) {
      this.setState({
        error: 'Insufficient funds for this withdrawal.'
      });
      return;
    }

    this.props.withdraw(amount);
    this.setState({
      amountInput: '',
      error: null
    });
  };

  render() {
    const { balance } = this.props;
    const { amountInput, error } = this.state;

    return (
      <section className="panel wallet-panel" aria-labelledby="wallet-heading">
        <h2 id="wallet-heading" className="balance">
          Wallet balance: ${formatCurrency(balance)} CAD
        </h2>
        <form className="wallet-form" onSubmit={this.handleFormSubmit} noValidate>
          <div className="field-group">
            <label htmlFor="wallet-amount" className="field-label">
              Transaction amount (CAD)
            </label>
            <input
              id="wallet-amount"
              name="amount"
              type="text"
              inputMode="decimal"
              autoComplete="off"
              className="input-wallet"
              value={amountInput}
              onChange={this.handleAmountChange}
              aria-invalid={Boolean(error)}
              aria-describedby={error ? 'wallet-error' : undefined}
            />
          </div>
          <div className="wallet-actions">
            <button
              type="button"
              className="btn-deposit"
              onClick={this.handleDeposit}
            >
              Deposit
            </button>
            <button
              type="button"
              className="btn-withdraw"
              onClick={this.handleWithdraw}
            >
              Withdraw
            </button>
          </div>
          {error && (
            <p id="wallet-error" className="wallet-error" role="alert">
              {error}
            </p>
          )}
        </form>
      </section>
    );
  }
}

Wallet.propTypes = {
  balance: PropTypes.number.isRequired,
  deposit: PropTypes.func.isRequired,
  withdraw: PropTypes.func.isRequired
};

export default connect(
  state => ({ balance: state.balance }),
  { deposit, withdraw }
)(Wallet);
