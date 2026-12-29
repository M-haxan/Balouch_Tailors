// Translates the text inside HTML elements while React creates them. See ../translate.js
import { createElement, Fragment } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { findUrdu, isUrdu } from '../translate';

const TEXT_PROPS = ['title', 'placeholder', 'alt', 'aria-label', 'data-label'];
const SKIP = new Set(['textarea', 'script', 'style', 'code']);
const MARK = 0xe000; // private characters that stand for elements inside a sentence

const isText = (child) => typeof child === 'string' || typeof child === 'number';
const isEmpty = (child) => child === null || child === undefined || typeof child === 'boolean';

// "Showing " <b>1</b> " to " ... is looked up as one sentence, so Urdu can use its own word order
const translateRange = (children, from, to) => {
  const elements = [];
  let sentence = '';
  for (let i = from; i <= to; i++) {
    const child = children[i];
    if (isText(child)) sentence += child;
    else if (!isEmpty(child)) sentence += String.fromCharCode(MARK + elements.push(child) - 1);
  }
  const urdu = findUrdu(sentence);
  if (urdu === null) return false;

  const pieces = urdu.split(/([\uE000-\uF8FF])/).filter(Boolean)
    .map((piece) => elements[piece.charCodeAt(0) - MARK] ?? piece);
  // Keep the number of children the same, so React does not rebuild the elements around the text
  children[from] = pieces.length === 1 ? pieces[0] : createElement(Fragment, null, ...pieces);
  for (let i = from + 1; i <= to; i++) children[i] = null;
  return true;
};

const translateChildren = (source) => {
  if (typeof source === 'string') return findUrdu(source) ?? source;
  if (!Array.isArray(source) || !source.some((c) => typeof c === 'string')) return source;

  const children = [...source];
  const hasText = (c) => isText(c) && String(c).trim() !== '';
  const first = children.findIndex(hasText);
  const last = children.findLastIndex(hasText);
  if (first === -1 || translateRange(children, first, last)) return children;

  // No whole sentence found: try each run of text between the elements, then each piece
  for (let i = first; i <= last; i++) {
    if (!isText(children[i])) continue;
    let end = i;
    while (end < last && (isText(children[end + 1]) || isEmpty(children[end + 1]))) end++;
    if (!translateRange(children, i, end)) {
      for (let j = i; j <= end; j++) {
        if (typeof children[j] === 'string') children[j] = findUrdu(children[j]) ?? children[j];
      }
    }
    i = end;
  }
  return children;
};

const plainText = (children) => (Array.isArray(children) ? children.filter(isText).join('') : children);

// The library's links create their <a> themselves, so their text is translated here
const holdsText = (type) => typeof type === 'string' || type === Fragment || type === Link || type === NavLink;

export const translateProps = (type, props) => {
  if (!isUrdu() || !props || !holdsText(type)) return props;
  if (props.translate === 'no') return props;

  const next = { ...props };
  for (const name of TEXT_PROPS) {
    if (typeof next[name] === 'string') next[name] = findUrdu(next[name]) ?? next[name];
  }
  if (next.children !== undefined && !SKIP.has(type)) {
    // <option>Son</option> has no value of its own; it must still save "Son"
    if (type === 'option' && next.value === undefined) next.value = plainText(next.children);
    next.children = translateChildren(next.children);
  }
  return next;
};
