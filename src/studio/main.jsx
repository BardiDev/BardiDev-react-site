import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../styles.css';
import './studio.css';
import Studio from './Studio.jsx';

createRoot(document.getElementById('root')).render(<StrictMode><Studio /></StrictMode>);
