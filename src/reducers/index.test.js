import Cookies from 'js-cookie';
import rootReducer from './index';
import { BALANCE_COOKIE } from './balance';
import { initialBitcoinState } from './bitcoin';

describe('rootReducer', () => {
  beforeEach(() => {
    Cookies.remove(BALANCE_COOKIE);
  });

  it('initializes combined balance and bitcoin state slices', () => {
    expect(rootReducer(undefined, {})).toEqual({
      balance: 0,
      bitcoin: initialBitcoinState
    });
  });
});
