export const DEFAULT_NAME_MAX_LENGTH = 60;

export type NameValidationError =
  | "required"
  | "too-short"
  | "too-long"
  | "invalid-characters";

export interface NameValidationResult {
  valid: boolean;
  normalized: string;
  error?: NameValidationError;
}

const NAME_PATTERN = /^[\p{L}\p{M}0-9]+(?:[ '\-’][\p{L}\p{M}0-9]+)*$/u;
const LETTER_OR_MARK = /[\p{L}\p{M}]/u;

function containsControlCharacters(value: string): boolean {
  return Array.from(value).some((character) => {
    const codePoint = character.codePointAt(0) ?? 0;
    return (codePoint >= 0 && codePoint <= 31) || (codePoint >= 127 && codePoint <= 159);
  });
}

/** Normaliza la representación visual sin modificar el texto mientras se edita. */
export function normalizeName(value: string): string {
  return value.normalize("NFC").trim().replace(/\s+/gu, " ");
}

/** Cuenta puntos de código después de NFC para no separar letras compuestas por acentos. */
function countNameCharacters(value: string): number {
  return Array.from(value.normalize("NFC")).length;
}

export function validateName(value: string, maxLength = DEFAULT_NAME_MAX_LENGTH): NameValidationResult {
  const normalized = normalizeName(value);

  if (normalized.length === 0) {
    return { valid: false, normalized, error: "required" };
  }

  if (containsControlCharacters(value)) {
    return { valid: false, normalized, error: "invalid-characters" };
  }

  const characterCount = countNameCharacters(normalized);
  if (characterCount < 2) {
    return { valid: false, normalized, error: "too-short" };
  }

  if (characterCount > maxLength) {
    return { valid: false, normalized, error: "too-long" };
  }

  if (!LETTER_OR_MARK.test(normalized) || !NAME_PATTERN.test(normalized)) {
    return { valid: false, normalized, error: "invalid-characters" };
  }

  return { valid: true, normalized };
}

export function nameErrorMessage(error?: NameValidationError, maxLength = DEFAULT_NAME_MAX_LENGTH): string {
  switch (error) {
    case "required":
      return "El nombre es obligatorio.";
    case "too-short":
      return "Ingresá al menos 2 caracteres.";
    case "too-long":
      return `El nombre no puede superar los ${maxLength} caracteres.`;
    case "invalid-characters":
      return "El nombre contiene caracteres no permitidos.";
    default:
      return "";
  }
}
