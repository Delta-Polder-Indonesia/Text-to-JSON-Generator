import { parsePrimitive, toStringKey, splitNonEmptyLines } from './primitives';

// ─── Key-Value parsers ─────────────────────────────────────────

const KV_REGEX = /^([^:=]+)[:=](.*)$/;

export const parseKeyValue = (
  text: string,
  coerceNumbers: boolean
): Record<string, string | number | boolean> => {
  const obj: Record<string, string | number | boolean> = {};
  text.split('\n').forEach((line) => {
    const match = line.trim().match(KV_REGEX);
    if (!match) return;
    const key = match[1].trim();
    const raw = match[2].trim();
    if (!key) return;
    obj[key] = coerceNumbers ? parsePrimitive(raw) : raw;
  });
  return obj;
};

export const parseKeyValueStrict = (
  text: string
): Record<string, string> => {
  const obj: Record<string, string> = {};
  text.split('\n').forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    const match = trimmed.match(/^([^:=\t]+)(?:[:=\t])\s*(.*)$/);
    if (match) {
      obj[match[1].trim()] = match[2].trim();
    }
  });
  return obj;
};

// ─── Pair parsers (antonym/synonym/comma) ───────────────────────

export const parseCommaPair = (
  text: string,
  toLowerCase: boolean
): Record<string, string> => {
  const obj: Record<string, string> = {};
  text.split('\n').forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    const [first = '', second = ''] = trimmed.split(',');
    const key = toLowerCase ? first.trim().toLowerCase() : first.trim();
    const value = toLowerCase ? second.trim().toLowerCase() : second.trim();
    if (key) obj[key] = value;
  });
  return obj;
};

// ─── Delimited table parsers (CSV/TSV) ──────────────────────────

export const parseDelimitedTable = (
  text: string,
  delimiter: ',' | '\t',
  coerceValues: boolean
): Record<string, string | number | boolean>[] => {
  const lines = splitNonEmptyLines(text);
  if (lines.length < 2) return [];

  const headers = lines[0].split(delimiter).map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const values = line.split(delimiter).map((v) => v.trim());
    const obj: Record<string, string | number | boolean> = {};
    headers.forEach((header, index) => {
      obj[header] = coerceValues
        ? parsePrimitive(values[index] ?? '')
        : (values[index] ?? '');
    });
    return obj;
  });
};

// ─── Path notation parser ───────────────────────────────────────

const setNestedValue = (
  target: Record<string, unknown>,
  segments: string[],
  value: string | number | boolean
): void => {
  let current: Record<string, unknown> = target;
  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    if (!seg) continue;
    if (i === segments.length - 1) {
      current[seg] = value;
    } else {
      if (typeof current[seg] !== 'object' || current[seg] === null || Array.isArray(current[seg])) {
        current[seg] = {};
      }
      current = current[seg] as Record<string, unknown>;
    }
  }
};

export const parsePathNotation = (
  text: string
): Record<string, unknown> => {
  const nested: Record<string, unknown> = {};
  text.split('\n').forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    const match = trimmed.match(KV_REGEX);
    if (!match) return;
    const segments = match[1].trim().split('.').map((p) => p.trim()).filter(Boolean);
    if (segments.length === 0) return;
    setNestedValue(nested, segments, parsePrimitive(match[2].trim()));
  });
  return nested;
};

// ─── Reverse JSON ───────────────────────────────────────────────

export const reverseJsonObject = (
  text: string
): Record<string, string> => {
  const parsed: unknown = JSON.parse(text);
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new Error('Input harus berupa JSON object.');
  }
  const reversed: Record<string, string> = {};
  for (const [oldKey, oldValue] of Object.entries(parsed as Record<string, unknown>)) {
    reversed[toStringKey(oldValue)] = oldKey;
  }
  return reversed;
};

// ─── JSON Schema inferrer ───────────────────────────────────────

export const inferJsonSchema = (value: unknown): Record<string, unknown> => {
  if (value === null) return { type: 'null' };
  if (typeof value === 'string') return { type: 'string' };
  if (typeof value === 'boolean') return { type: 'boolean' };
  if (typeof value === 'number')
    return { type: Number.isInteger(value) ? 'integer' : 'number' };

  if (Array.isArray(value)) {
    if (value.length === 0) return { type: 'array', items: {} };
    const itemSchemas = value.map((item) => inferJsonSchema(item));
    const unique = itemSchemas.filter(
      (schema, idx) =>
        idx === itemSchemas.findIndex((s) => JSON.stringify(s) === JSON.stringify(schema))
    );
    return {
      type: 'array',
      items: unique.length === 1 ? unique[0] : { anyOf: unique },
    };
  }

  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>);
    const properties: Record<string, unknown> = {};
    for (const [key, child] of entries) {
      properties[key] = inferJsonSchema(child);
    }
    return {
      type: 'object',
      properties,
      required: entries.map(([k]) => k),
      additionalProperties: false,
    };
  }

  return {};
};

// ─── Auto detect ────────────────────────────────────────────────

const tryParseJson = (text: string): { ok: boolean; value?: unknown } => {
  try {
    return { ok: true, value: JSON.parse(text.trim()) };
  } catch {
    // attempt basic repair
    try {
      const repaired = text
        .trim()
        .replace(/[\u201C\u201D]/g, '"')
        .replace(/[\u2018\u2019]/g, "'")
        .replace(/,\s*([}\]])/g, '$1')
        .replace(/([{,]\s*)([A-Za-z0-9_]+)\s*:/g, '$1"$2":')
        .replace(/([{,]\s*)'([^']+?)'\s*:/g, '$1"$2":')
        .replace(/:\s*'([^']*?)'/g, ': "$1"');
      return { ok: true, value: JSON.parse(repaired) };
    } catch {
      return { ok: false };
    }
  }
};

const isDelimitedTable = (text: string, delimiter: ',' | '\t'): boolean => {
  const lines = splitNonEmptyLines(text);
  if (lines.length < 2) return false;
  const counts = lines.map((line) => line.split(delimiter).length);
  const first = counts[0];
  return first >= 2 && counts.every((c) => c === first);
};

const isKeyValueBlock = (text: string): boolean => {
  const lines = splitNonEmptyLines(text);
  return lines.length > 0 && lines.every((line) => KV_REGEX.test(line));
};

const isWordList = (text: string): boolean => {
  const lines = splitNonEmptyLines(text);
  return (
    lines.length > 0 &&
    lines.every(
      (line) =>
        !/[=:,\t]/.test(line) && !line.startsWith('{') && !line.startsWith('[')
    )
  );
};

const isCommaPairList = (text: string): boolean => {
  const lines = splitNonEmptyLines(text);
  return lines.length > 0 && lines.every((line) => line.split(',').length >= 2);
};

export const detectAutoFormat = (
  text: string
): { detected: string; result: unknown } => {
  const jsonAttempt = tryParseJson(text);
  if (jsonAttempt.ok) {
    return { detected: 'JSON', result: jsonAttempt.value };
  }

  if (isDelimitedTable(text, ',')) {
    return {
      detected: 'CSV → JSON Array',
      result: parseDelimitedTable(text, ',', true),
    };
  }

  if (isDelimitedTable(text, '\t')) {
    return {
      detected: 'TSV → JSON Array',
      result: parseDelimitedTable(text, '\t', false),
    };
  }

  if (isKeyValueBlock(text)) {
    return {
      detected: 'Key=Value → JSON Object',
      result: parseKeyValue(text, true),
    };
  }

  if (isWordList(text)) {
    return {
      detected: 'Daftar Kata → JSON Array',
      result: splitNonEmptyLines(text),
    };
  }

  if (isCommaPairList(text)) {
    return {
      detected: 'Kamus / Pasangan Kata → JSON Object',
      result: parseCommaPair(text, false),
    };
  }

  return {
    detected: 'Daftar Kata → JSON Array',
    result: splitNonEmptyLines(text),
  };
};
