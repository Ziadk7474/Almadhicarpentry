import * as R from 'react/jsx-runtime';
import { trProps } from '../lib/i18n';
export const Fragment = R.Fragment;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const jsx = (type: any, props: any, key?: any) => R.jsx(type, trProps(type, props), key);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const jsxs = (type: any, props: any, key?: any) => R.jsxs(type, trProps(type, props), key);
