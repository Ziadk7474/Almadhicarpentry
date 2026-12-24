import { StrictMode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import '../styles.css';
import '../parts.css';
import '../rtl.css';
import { setLang, MISS } from '../lib/i18n';
import { AR, AR_RULES } from '../lib/ar';
setLang('ar', AR, AR_RULES);
(window as unknown as { __arMiss: Set<string> }).__arMiss = MISS;
import Page from './heavy-duty-pallets.page';

hydrateRoot(document.getElementById('root')!, <StrictMode><Page /></StrictMode>);
