import { clearTokens } from '@/modules/auth/services/token.storage';
import { markExplicitLogout } from '@/shared/navigation/navigationFlash.storage';

export function logout(): void {
  markExplicitLogout();
  clearTokens();
}
