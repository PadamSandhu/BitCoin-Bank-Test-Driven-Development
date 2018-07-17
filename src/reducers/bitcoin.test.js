import bitcoinReducer, { initialBitcoinState } from './bitcoin';
import {
  FETCH_BITCOIN_REQUEST,
  FETCH_BITCOIN_SUCCESS,
  FETCH_BITCOIN_FAILURE
} from '../actions/constants';

describe('bitcoinReducer', () => {
  it('returns initialBitcoinState by default', () => {
    expect(bitcoinReducer(undefined, {})).toEqual(initialBitcoinState);
  });

  it('marks loading true and clears stale errors on FETCH_BITCOIN_REQUEST', () => {
    const erroredState = {
      ...initialBitcoinState,
      error: 'Network timeout'
    };
    expect(bitcoinReducer(erroredState, { type: FETCH_BITCOIN_REQUEST })).toEqual({
      ...initialBitcoinState,
      loading: true,
      error: null
    });
  });

  it('stores parsed Bitcoin rate and metadata on FETCH_BITCOIN_SUCCESS', () => {
    const payload = {
      rate: 9650.25,
      currency: 'CAD',
      updatedAt: '2018-07-17T22:05:00+00:00',
      bpi: {
        CAD: { code: 'CAD', rate: '9,650.2500', rate_float: 9650.25 }
      }
    };

    expect(
      bitcoinReducer(initialBitcoinState, {
        type: FETCH_BITCOIN_SUCCESS,
        bitcoin: payload
      })
    ).toEqual({
      ...payload,
      loading: false,
      error: null
    });
  });

  it('records error state while preserving any previously loaded rate on FETCH_BITCOIN_FAILURE', () => {
    const loadedState = {
      ...initialBitcoinState,
      rate: 9650.25
    };

    expect(
      bitcoinReducer(loadedState, {
        type: FETCH_BITCOIN_FAILURE,
        error: 'Service unavailable'
      })
    ).toEqual({
      ...loadedState,
      loading: false,
      error: 'Service unavailable'
    });
  });

  it('transitions to an error state if FETCH_BITCOIN_SUCCESS carries an unparseable payload', () => {
    expect(
      bitcoinReducer(initialBitcoinState, {
        type: FETCH_BITCOIN_SUCCESS,
        bitcoin: { bpi: {} }
      })
    ).toEqual({
      ...initialBitcoinState,
      loading: false,
      error: 'Invalid exchange rate response payload'
    });
  });
});
