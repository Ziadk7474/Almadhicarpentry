import { StrictMode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import '../styles.css';
import '../parts.css';
import Page from './furniture-pallets.page';

hydrateRoot(document.getElementById('root')!, <StrictMode><Page /></StrictMode>);
