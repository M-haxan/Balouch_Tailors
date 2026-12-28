import * as React from 'react/jsx-runtime';
import { translateProps } from './translateProps';

export const Fragment = React.Fragment;
export const jsx = (type, props, key) => React.jsx(type, translateProps(type, props), key);
export const jsxs = (type, props, key) => React.jsxs(type, translateProps(type, props), key);
