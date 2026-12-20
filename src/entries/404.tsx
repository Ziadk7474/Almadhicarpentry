import { StrictMode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import '../styles.css';
import '../parts.css';
import Page from './404.page';

hydrateRoot(document.getElementById('root')!, <StrictMode><Page /></StrictMode>);
