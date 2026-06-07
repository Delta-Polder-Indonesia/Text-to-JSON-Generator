/**
 * Deteksi tipe primitif dari string mentah.
 * - "true" / "false" (case-insensitive) → boolean
 * - string numerik → number
 * - sisanya tetap string
 */
export const parsePrimitive = (raw: string): string | number | boolean => {
  const v = raw.trim();
  if (v === '') return '';
  if (/^true$/i.test(v)) return true;
  if (/^false$/i.test(v)) return false;
  if (!isNaN(Number(v))) return Number(v);
  return v;
};

export const toStringKey = (value: unknown): string => {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean' || value === null)
    return String(value);
  return JSON.stringify(value);
};

export const splitNonEmptyLines = (text: string): string[] =>
  text
    .split('\n')
    .map((line) => line.replace(/\r/g, '').trim())
    .filter(Boolean);
