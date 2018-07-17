import React from 'react';
import { shallow, mount } from 'enzyme';
import { createStore, applyMiddleware } from 'redux';
import thunk from 'redux-thunk';
import { Provider } from 'react-redux';
import fetchMock from 'fetch-mock';
import Cookies from 'js-cookie';
import App from './App';
import rootReducer from '../reducers';
import { BALANCE_COOKIE } from '../reducers/balance';
import { COINDESK_BPI_BASE_URL } from '../actions/bitcoin';

describe('App component', () => {
  beforeEach(() => {
    Cookies.remove(BALANCE_COOKIE);
  });

  afterEach(() => {
    fetchMock.restore();
  });

  it('renders connected Wallet and Loot containers', () => {
    const app = shallow(<App />);
    expect(app.find('h1').text()).toBe('LootCheck');
    expect(app.find('Connect(Wallet)').exists()).toBe(true);
    expect(app.find('Connect(Loot)').exists()).toBe(true);
  });

  it('synchronizes wallet ledger updates with Bitcoin valuation across the Redux store', () => {
    fetchMock.getOnce(`${COINDESK_BPI_BASE_URL}/CAD.json`, {
      time: { updatedISO: '2018-07-17T22:05:00+00:00' },
      bpi: {
        CAD: {
          code: 'CAD',
          rate: '10,000.0000',
          rate_float: 10000
        }
      }
    });

    const store = createStore(rootReducer, applyMiddleware(thunk));
    const wrapper = mount(
      <Provider store={store}>
        <App />
      </Provider>
    );

    return new Promise(resolve => setTimeout(resolve, 0)).then(() => {
      wrapper.update();
      expect(wrapper.find('.balance').text()).toBe('Wallet balance: $0.00 CAD');
      expect(wrapper.find('.bitcoin-balance').text()).toBe(
        'Bitcoin balance: 0.00000000 BTC'
      );

      wrapper.find('input.input-wallet').simulate('change', {
        target: { value: '2500.50' }
      });
      wrapper.find('button.btn-deposit').simulate('click');
      wrapper.update();

      expect(wrapper.find('.balance').text()).toBe(
        'Wallet balance: $2,500.50 CAD'
      );
      expect(wrapper.find('.bitcoin-balance').text()).toBe(
        'Bitcoin balance: 0.25005000 BTC'
      );

      wrapper.find('input.input-wallet').simulate('change', {
        target: { value: '500.50' }
      });
      wrapper.find('button.btn-withdraw').simulate('click');
      wrapper.update();

      expect(wrapper.find('.balance').text()).toBe(
        'Wallet balance: $2,000.00 CAD'
      );
      expect(wrapper.find('.bitcoin-balance').text()).toBe(
        'Bitcoin balance: 0.20000000 BTC'
      );

      wrapper.unmount();
    });
  });
});
