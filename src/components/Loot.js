import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { fetchBitcoin } from '../actions/bitcoin';
import {
  extractBitcoinRate,
  convertToBitcoin,
  formatCurrency
} from '../utils/currency';

export class Loot extends Component {
  componentDidMount() {
    this.props.fetchBitcoin();
  }

  handleRetry = () => {
    this.props.fetchBitcoin();
  };

  render() {
    const { balance, bitcoin } = this.props;
    const currency = (bitcoin && bitcoin.currency) || 'CAD';
    const rate = extractBitcoinRate(bitcoin, currency);
    const btcAmount = rate !== null ? convertToBitcoin(balance, rate) : null;
    const loading = Boolean(bitcoin && bitcoin.loading);
    const error = bitcoin && bitcoin.error;

    let balanceLabel = 'Bitcoin balance: Unavailable';
    if (btcAmount !== null) {
      balanceLabel = `Bitcoin balance: ${btcAmount} BTC`;
    } else if (loading) {
      balanceLabel = 'Bitcoin balance: Loading exchange rate...';
    }

    return (
      <section className="panel loot-panel" aria-labelledby="loot-heading">
        <h3 id="loot-heading" className="bitcoin-balance">
          {balanceLabel}
        </h3>
        {rate !== null && (
          <p className="exchange-rate">
            1 BTC = ${formatCurrency(rate)} {currency}
          </p>
        )}
        {error && (
          <div className="bitcoin-error" role="status">
            <p className="bitcoin-error-text">
              Exchange rate unavailable: {error}
            </p>
            <button
              type="button"
              className="btn-retry"
              onClick={this.handleRetry}
              disabled={loading}
            >
              Retry
            </button>
          </div>
        )}
      </section>
    );
  }
}

Loot.propTypes = {
  balance: PropTypes.number.isRequired,
  bitcoin: PropTypes.shape({
    rate: PropTypes.number,
    currency: PropTypes.string,
    updatedAt: PropTypes.string,
    bpi: PropTypes.object,
    loading: PropTypes.bool,
    error: PropTypes.string
  }).isRequired,
  fetchBitcoin: PropTypes.func.isRequired
};

export default connect(
  state => ({
    balance: state.balance,
    bitcoin: state.bitcoin
  }),
  { fetchBitcoin }
)(Loot);
