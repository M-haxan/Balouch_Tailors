import * as React from 'react/jsx-dev-runtime';
import { translateProps } from './translateProps';

export const Fragment = React.Fragment;
export const jsxDEV = (type, props, ...rest) => React.jsxDEV(type, translateProps(type, props), ...rest);
