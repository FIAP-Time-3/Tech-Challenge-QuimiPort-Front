'use client';

import { useSyncExternalStore } from 'react';

const hashChangeEvent = 'quimiport.hash-changed';

let hashHint: string | null = null;

function subscribe(onChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handleNativeChange = () => {
    hashHint = null;
    onChange();
  };
  window.addEventListener('hashchange', handleNativeChange);
  window.addEventListener('popstate', handleNativeChange);
  window.addEventListener(hashChangeEvent, onChange);
  return () => {
    window.removeEventListener('hashchange', handleNativeChange);
    window.removeEventListener('popstate', handleNativeChange);
    window.removeEventListener(hashChangeEvent, onChange);
  };
}

function getSnapshot(): string {
  if (typeof window === 'undefined') return '';
  return hashHint ?? window.location.hash;
}

function getServerSnapshot(): string {
  return '';
}

export function syncHashFromHref(href: string): void {
  if (typeof window === 'undefined') return;
  const hashIndex = href.indexOf('#');
  hashHint = hashIndex >= 0 ? href.slice(hashIndex) : '';
  window.dispatchEvent(new Event(hashChangeEvent));
}

export function useUrlHash(): string {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
