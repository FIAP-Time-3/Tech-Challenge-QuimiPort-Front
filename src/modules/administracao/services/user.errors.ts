import { normalizeApiError, type FieldErrors } from '@/shared/lib/apiErrors';

export const USER_KNOWN_FIELDS = [
  'name',
  'email',
  'password',
  'status',
  'newPassword',
] as const;

export type UserField = (typeof USER_KNOWN_FIELDS)[number];

export function mensagemErroUsuario(error: unknown, fallback: string): string {
  return normalizeApiError(error, {
    fallbackMessage: fallback,
    knownFields: [...USER_KNOWN_FIELDS],
  }).message;
}

export function errosCampoUsuario(
  error: unknown,
  fallback: string,
): { message: string; fieldErrors: FieldErrors<UserField> } {
  const normalized = normalizeApiError(error, {
    fallbackMessage: fallback,
    knownFields: [...USER_KNOWN_FIELDS],
  });
  return { message: normalized.message, fieldErrors: normalized.fieldErrors };
}
