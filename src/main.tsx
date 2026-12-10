import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { CartProvider } from './context/CartContext';
import { AuthProvider } from './context/AuthContext';
import './styles/global.css';
import './styles/commerce.css';
import './styles/catalog.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider><CartProvider><App /></CartProvider></AuthProvider>
  </React.StrictMode>,
);
