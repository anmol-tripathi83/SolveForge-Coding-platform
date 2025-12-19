import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';
import { BrowserRouter } from 'react-router';
import {Provider} from "react-redux";
import { reduxStore } from './store/reduxStore.js';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={reduxStore}>      {/** To provide the access of redux store */}
      <BrowserRouter>   {/** To enable routing */}
        <App />
      </BrowserRouter>
    </Provider>
  </StrictMode>,
)
