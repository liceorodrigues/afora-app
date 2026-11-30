import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/gilda-display/400.css';
import './index.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App subscriptionPrice="79,90" startAt="splash" />);
