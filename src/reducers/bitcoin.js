import {
  FETCH_BITCOIN_REQUEST,
  FETCH_BITCOIN_SUCCESS,
  FETCH_BITCOIN_FAILURE
} from '../actions/constants';
import { extractBitcoinRate } from '../utils/currency';

export const initialBitcoinState = {
  rate: null,
  currency: 'CAD',
  updatedAt: null,
  bpi: {},
  loading: false,
  error: null
};

const bitcoinReducer = (state = initialBitcoinState, action = {}) => {
  switch (action.type) {
    case FETCH_BITCOIN_REQUEST:
      return {
        ...state,
        loading: true,
        error: null
      };

    case FETCH_BITCOIN_SUCCESS: {
      const payload = action.bitcoin || {};
      const currency =
        typeof payload.currency === 'string' && payload.currency ? payload.currency : 'CAD';
      const rate = extractBitcoinRate(payload, currency);

      if (rate === null) {
        return {
          ...state,
          loading: false,
          error: 'Invalid exchange rate response payload'
        };
      }

      return {
        rate,
        currency,
        updatedAt: payload.updatedAt || (payload.time && payload.time.updatedISO) || null,
        bpi: payload.bpi || {},
        loading: false,
        error: null
      };
    }

    case FETCH_BITCOIN_FAILURE:
      return {
        ...state,
        loading: false,
        error:
          typeof action.error === 'string' && action.error.trim()
            ? action.error
            : 'Unable to fetch Bitcoin exchange rate'
      };

    default:
      return state;
  }
};

export default bitcoinReducer;
