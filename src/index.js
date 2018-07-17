import React from 'react';
import { render } from 'react-dom';
import { createStore, applyMiddleware } from 'redux';
import thunk from 'redux-thunk';
import { Provider } from 'react-redux';
import rootReducer from './reducers';
import App from './components/App';
import './index.css';

export const createAppStore = preloadedState =>
  createStore(rootReducer, preloadedState, applyMiddleware(thunk));

const rootElement = document.getElementById('root');
if (rootElement) {
  render(
    <Provider store={createAppStore()}>
      <App />
    </Provider>,
    rootElement
  );
}
