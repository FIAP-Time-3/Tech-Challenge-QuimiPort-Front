import {
  isUserResponse,
  type UserResponseDto,
} from '@/infrastructure/backend/dtos/user.dtos';

const accessTokenStorageKey = 'quimiport.access-token';
const refreshTokenStorageKey = 'quimiport.refresh-token';
const userStorageKey = 'quimiport.user';

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

export function getAccessToken(): string | null {
  if (!isBrowser()) return null;
  return window.localStorage.getItem(accessTokenStorageKey);
}

export function saveAccessToken(accessToken: string): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(accessTokenStorageKey, accessToken);
}

export function clearAccessToken(): void {
  if (!isBrowser()) return;
  window.localStorage.removeItem(accessTokenStorageKey);
}

export function getRefreshToken(): string | null {
  if (!isBrowser()) return null;
  return window.localStorage.getItem(refreshTokenStorageKey);
}

export function saveTokens(tokens: {
  access_token: string;
  refresh_token: string;
}): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(refreshTokenStorageKey, tokens.refresh_token);
  saveAccessToken(tokens.access_token);
}

export function clearTokens(): void {
  if (!isBrowser()) return;
  clearAccessToken();
  window.localStorage.removeItem(refreshTokenStorageKey);
  window.localStorage.removeItem(userStorageKey);
  window.dispatchEvent(new Event('quimiport.session-changed'));
}

export function getStoredUserJson(): string | null {
  if (!isBrowser()) return null;
  return window.localStorage.getItem(userStorageKey);
}

export function parseStoredUserJson(
  stored: string | null,
): UserResponseDto | null {
  try {
    const user: unknown = stored ? JSON.parse(stored) : null;
    return isUserResponse(user) ? user : null;
  } catch {
    return null;
  }
}

export function getStoredUser(): UserResponseDto | null {
  return parseStoredUserJson(getStoredUserJson());
}

export function saveUser(user: UserResponseDto): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(userStorageKey, JSON.stringify(user));
  window.dispatchEvent(new Event('quimiport.session-changed'));
}
