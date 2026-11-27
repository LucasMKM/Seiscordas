import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { iniciarEfeitosGlobais } from './fx.js';
import './style.css';

iniciarEfeitosGlobais();
createRoot(document.getElementById('root')).render(<App />);
