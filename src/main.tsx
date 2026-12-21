/// <reference types="@profitstudio/restaurant-engine/vite-env" />
/// <reference types="vite/client" />
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
// Three self-hosted OFL families. Shrikhand (a fat swash italic drawn from hand-painted signs)
// letters the wall: the sign, the board names, the taco names and the prices. Mr Dafoe (a brush
// script) writes one short line under a sign. Schibsted Grotesk sets everything people read.
import '@fontsource/shrikhand/latin-400.css';
import '@fontsource/shrikhand/latin-ext-400.css';
import '@fontsource/mr-dafoe/latin-400.css';
import '@fontsource-variable/schibsted-grotesk/wght.css';
import { App } from './App';
import './styles.css';

createRoot(document.getElementById('root') as HTMLElement).render(<StrictMode><App /></StrictMode>);
