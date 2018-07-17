import {
  FETCH_BITCOIN_REQUEST,
  FETCH_BITCOIN_SUCCESS,
  FETCH_BITCOIN_FAILURE
} from './constants';
import { extractBitcoinRate } from '../utils/currency';

export const COINDESK_BPI_BASE_URL = 'https://api.coindesk.com/v1/bpi/currentprice';

export const normalizeCurrencyCode = currency =>
  typeof currency === 'string' && /^[A-Z]{3}$/.test(currency.trim().toUpperCase())
    ? currency.trim().toUpperCase()
    : 'CAD';

export const fetchBitcoinRequest = () => ({
  type: FETCH_BITCOIN_REQUEST
});

export const fetchBitcoinSuccess = bitcoin => ({
  type: FETCH_BITCOIN_SUCCESS,
  bitcoin
});

export const fetchBitcoinFailure = error => ({
  type: FETCH_BITCOIN_FAILURE,
  error
});

export const fetchBitcoin = (currency = 'CAD') => dispatch => {
  const code = normalizeCurrencyCode(currency);
  const endpoint = `${COINDESK_BPI_BASE_URL}/${code}.json`;

  dispatch(fetchBitcoinRequest());

  return Promise.resolve()
    .then(() => fetch(endpoint))
    .then(response => {
      if (!response || !response.ok) {
        const status = response && response.status ? response.status : 'network';
        throw new Error(`Exchange rate request failed (${status})`);
      }
      return response.json();
    })
    .then(payload => {
      const rate = extractBitcoinRate(payload, code);
      if (rate === null) {
        throw new Error('Invalid exchange rate response payload');
      }
      const updatedAt =
        payload && payload.time && typeof payload.time.updatedISO === 'string'
          ? payload.time.updatedISO
          : null;

      return dispatch(
        fetchBitcoinSuccess({
          rate,
          currency: code,
          updatedAt,
          bpi: (payload && payload.bpi) || {}
        })
      );
    })
    .catch(err => {
      const message =
        err && typeof err.message === 'string' && err.message.trim()
          ? err.message
          : 'Unable to reach Bitcoin exchange rate service';
      return dispatch(fetchBitcoinFailure(message));
    });
};
