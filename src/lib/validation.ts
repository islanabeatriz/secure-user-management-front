/** Mirrors the UserHub API's @StrongPassword rule so users get feedback before submitting. */
export function validatePassword(password: string): string | null {
  if (password.length < 8) return 'A senha deve ter pelo menos 8 caracteres.';
  if (new TextEncoder().encode(password).length > 72) return 'A senha é longa demais.';
  if (!/\p{L}/u.test(password)) return 'A senha deve conter pelo menos uma letra.';
  if (!/\p{N}/u.test(password)) return 'A senha deve conter pelo menos um número.';
  return null;
}

/** Parses a user-typed amount ("1.234,56", "1234.56", "50") into a positive number with 2 decimals. */
export function parseAmount(input: string): number | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Accept Brazilian notation: dots as thousands separators and a comma as decimal separator.
  const normalized = trimmed.includes(',')
    ? trimmed.replace(/\./g, '').replace(',', '.')
    : trimmed;

  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null;
  const value = Number(normalized);
  return value > 0 ? value : null;
}
