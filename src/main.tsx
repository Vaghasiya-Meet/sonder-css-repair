import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles/lumos-foundation.css';
import './styles/sonder-embeds.css';
import './lib/gsapSetup';
import { App } from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
