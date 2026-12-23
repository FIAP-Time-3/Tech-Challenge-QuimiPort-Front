'use client';

import { useSyncExternalStore } from 'react';
import type { UserResponseDto } from '@/infrastructure/backend/dtos/user.dtos';
import {
  getStoredUser,
  getStoredUserJson,
  parseStoredUserJson,
} from '@/modules/auth/services/token.storage';

function subscribe(onChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', onChange);
  window.addEventListener('quimiport.session-changed', onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener('quimiport.session-changed', onChange);
  };
}

function getServerSnapshot(): string | null {
  return null;
}

function formatCurrentUser(user: UserResponseDto | null) {
  if (!user) return { id: null, name: 'Usuário', role: null, initials: 'U' };
  const name = user.name || user.email;
  const words = name.trim().split(/\s+/u);
  const initials = (
    words.length > 1
      ? words[0][0] + words[words.length - 1][0]
      : name.slice(0, 2)
  ).toLocaleUpperCase('pt-BR');
  return { id: user.id, name, role: user.role, initials };
}

export function getCurrentUser() {
  return formatCurrentUser(getStoredUser());
}

export function useCurrentUser() {
  const storedJson = useSyncExternalStore(
    subscribe,
    getStoredUserJson,
    getServerSnapshot,
  );
  return formatCurrentUser(parseStoredUserJson(storedJson));
}
