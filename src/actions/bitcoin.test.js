import configureMockStore from 'redux-mock-store';
import thunk from 'redux-thunk';
import fetchMock from 'fetch-mock';
import {
  FETCH_BITCOIN_REQUEST,
  FETCH_BITCOIN_SUCCESS,
  FETCH_BITCOIN_FAILURE
} from './constants';
import { COINDESK_BPI_BASE_URL, fetchBitcoin } from './bitcoin';

const createMockStore = configureMockStore([thunk]);

const sampleCoindeskPayload = {
  time: {
    updated: 'Jul 17, 2018 22:05:00 UTC',
    updatedISO: '2018-07-17T22:05:00+00:00'
  },
  bpi: {
    USD: {
      code: 'USD',
      rate: '7,315.4200',
      rate_float: 7315.42
    },
    CAD: {
      code: 'CAD',
      rate: '9,650.2500',
      rate_float: 9650.25
    }
  }
};

describe('fetchBitcoin async action', () => {
  afterEach(() => {
    fetchMock.restore();
  });

  it('dispatches request and normalized success actions when CoinDesk returns valid BPI JSON', () => {
    const store = createMockStore({ bitcoin: {} });
    fetchMock.getOnce(`${COINDESK_BPI_BASE_URL}/CAD.json`, sampleCoindeskPayload);

    return store.dispatch(fetchBitcoin()).then(() => {
      expect(store.getActions()).toEqual([
        { type: FETCH_BITCOIN_REQUEST },
        {
          type: FETCH_BITCOIN_SUCCESS,
          bitcoin: {
            rate: 9650.25,
            currency: 'CAD',
            updatedAt: '2018-07-17T22:05:00+00:00',
            bpi: sampleCoindeskPayload.bpi
          }
        }
      ]);
    });
  });

  it('dispatches FETCH_BITCOIN_FAILURE gracefully when CoinDesk is unreachable', () => {
    const store = createMockStore({ bitcoin: {} });
    fetchMock.getOnce(`${COINDESK_BPI_BASE_URL}/CAD.json`, () =>
      Promise.reject(new Error('Network connection failed'))
    );

    return store.dispatch(fetchBitcoin()).then(() => {
      expect(store.getActions()).toEqual([
        { type: FETCH_BITCOIN_REQUEST },
        {
          type: FETCH_BITCOIN_FAILURE,
          error: 'Network connection failed'
        }
      ]);
    });
  });

  it('dispatches FETCH_BITCOIN_FAILURE on non-200 HTTP responses', () => {
    const store = createMockStore({ bitcoin: {} });
    fetchMock.getOnce(`${COINDESK_BPI_BASE_URL}/CAD.json`, 503);

    return store.dispatch(fetchBitcoin()).then(() => {
      expect(store.getActions()).toEqual([
        { type: FETCH_BITCOIN_REQUEST },
        {
          type: FETCH_BITCOIN_FAILURE,
          error: 'Exchange rate request failed (503)'
        }
      ]);
    });
  });

  it('dispatches FETCH_BITCOIN_FAILURE when BPI payload is missing valid rate fields', () => {
    const store = createMockStore({ bitcoin: {} });
    fetchMock.getOnce(`${COINDESK_BPI_BASE_URL}/CAD.json`, { bpi: {} });

    return store.dispatch(fetchBitcoin()).then(() => {
      expect(store.getActions()).toEqual([
        { type: FETCH_BITCOIN_REQUEST },
        {
          type: FETCH_BITCOIN_FAILURE,
          error: 'Invalid exchange rate response payload'
        }
      ]);
    });
  });

  it('falls back safely to CAD when an invalid currency parameter is supplied', () => {
    const store = createMockStore({ bitcoin: {} });
    fetchMock.getOnce(`${COINDESK_BPI_BASE_URL}/CAD.json`, sampleCoindeskPayload);

    return store.dispatch(fetchBitcoin('../evil')).then(() => {
      expect(fetchMock.called(`${COINDESK_BPI_BASE_URL}/CAD.json`)).toBe(true);
    });
  });
});
