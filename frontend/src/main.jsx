import React from 'react';
import ReactDOM from 'react-dom/client';
import { KitchenProvider } from './context/KitchenContext';
import App from './App';
import './styles/index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <KitchenProvider>
      <App />
    </KitchenProvider>
  </React.StrictMode>
);
