export interface LoginFlashState {
  accessDenied?: boolean;
  setupResult?: 'created' | 'alreadyConfigured';
  email?: string;
}

const loginFlashStorageKey = 'quimiport.login-flash';
const productMessageStorageKey = 'quimiport.product-message';

let explicitLogoutPending = false;

export function markExplicitLogout(): void {
  explicitLogoutPending = true;
}

export function isExplicitLogout(): boolean {
  return explicitLogoutPending;
}

export function clearExplicitLogout(): void {
  explicitLogoutPending = false;
}

export function setLoginFlash(state: LoginFlashState): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(loginFlashStorageKey, JSON.stringify(state));
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

export function readLoginFlash(): LoginFlashState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(loginFlashStorageKey);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed as LoginFlashState;
  } catch {
    return null;
  }
}

export function clearLoginFlash(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(loginFlashStorageKey);
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

export function setProductMessage(message: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(productMessageStorageKey, message);
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

export function readProductMessage(): string {
  if (typeof window === 'undefined') return '';
  try {
    return window.sessionStorage.getItem(productMessageStorageKey) ?? '';
  } catch {
    return '';
  }
}

export function clearProductMessage(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(productMessageStorageKey);
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

const cargaMessageStorageKey = 'quimiport.carga-message';

export function setCargaMessage(message: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(cargaMessageStorageKey, message);
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

export function readCargaMessage(): string {
  if (typeof window === 'undefined') return '';
  try {
    return window.sessionStorage.getItem(cargaMessageStorageKey) ?? '';
  } catch {
    return '';
  }
}

export function clearCargaMessage(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(cargaMessageStorageKey);
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}
