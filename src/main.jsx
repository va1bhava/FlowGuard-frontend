import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles/index.css';
import './styles/auth.css';
import './styles/layout.css';
import './styles/components.css';
import './styles/dashboard.css';
import './styles/tables.css';
import './styles/pages.css';

// Clear any legacy storage from previous localhost apps/sessions
localStorage.clear();
sessionStorage.clear();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
