import { PresentationCard, PresentationCardInput } from "./types";

/** Validaciones puras del gestor: texto, contacto, URL, imágenes y duplicados sugeridos. */
export const MAX_NAME_LENGTH = 60;
export const MAX_PROFESSION_LENGTH = 100;
export const MAX_DESCRIPTION_LENGTH = 500;
export const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024;

function hasControlCharacters(value: string): boolean {
  return [...value].some((character) => {
    const code = character.charCodeAt(0);
    return (code >= 0 && code <= 8) || code === 11 || code === 12 || (code >= 14 && code <= 31) || code === 127;
  });
}

export function normalizeText(value: string): string {
  return value.replace(/\s+/gu, " ").trim();
}

export function normalizeComparable(value: string): string {
  return normalizeText(value).toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/gu, "");
}

function validateRequiredText(value: string, label: string, max: number): string {
  if (!normalizeText(value)) return `${label} es obligatorio.`;
  if (value.length > max) return `${label} no puede superar los ${max} caracteres.`;
  if (/\r|\n/u.test(value)) return `${label} no puede contener saltos de línea.`;
  if (hasControlCharacters(value)) return `${label} contiene caracteres no válidos.`;
  return "";
}

function validateOptionalText(value: string, label: string, max: number): string {
  if (value.length > max) return `${label} no puede superar los ${max} caracteres.`;
  if (hasControlCharacters(value)) return `${label} contiene caracteres no válidos.`;
  return "";
}

export type CardFieldErrors = Partial<Record<keyof PresentationCardInput, string>>;

export function validateCardInput(input: PresentationCardInput): CardFieldErrors {
  const errors: CardFieldErrors = {};
  const nombreError = validateRequiredText(input.nombre, "El nombre", MAX_NAME_LENGTH);
  const apellidoError = validateRequiredText(input.apellido, "El apellido", MAX_NAME_LENGTH);
  const profesionError = validateRequiredText(input.profesion, "La profesión", MAX_PROFESSION_LENGTH);
  const descripcionError = validateOptionalText(input.descripcion, "La descripción", MAX_DESCRIPTION_LENGTH);
  if (nombreError) errors.nombre = nombreError;
  if (apellidoError) errors.apellido = apellidoError;
  if (profesionError) errors.profesion = profesionError;
  if (descripcionError) errors.descripcion = descripcionError;

  if (input.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/u.test(input.email.trim())) {
    errors.email = "Ingresá un correo electrónico válido o dejá el campo vacío.";
  }
  if (input.telefono) {
    const digits = input.telefono.replace(/\D/gu, "");
    if (digits.length < 7 || !/^[+\d][\d\s().-]*$/u.test(input.telefono.trim())) {
      errors.telefono = "Ingresá un teléfono válido con al menos 7 dígitos.";
    }
  }
  if (input.sitioWeb) {
    try {
      const url = new URL(input.sitioWeb.trim());
      if (url.protocol !== "https:") errors.sitioWeb = "El sitio web debe utilizar HTTPS.";
    } catch {
      errors.sitioWeb = "Ingresá una URL HTTPS válida.";
    }
  }
  return errors;
}

export function isValidCardInput(errors: CardFieldErrors): errors is Record<keyof PresentationCardInput, never> {
  return Object.keys(errors).length === 0;
}

export function cleanCardInput(input: PresentationCardInput): PresentationCardInput {
  return {
    ...input,
    nombre: normalizeText(input.nombre),
    apellido: normalizeText(input.apellido),
    profesion: normalizeText(input.profesion),
    descripcion: input.descripcion.trim(),
    email: input.email.trim(),
    telefono: input.telefono.trim(),
    sitioWeb: input.sitioWeb.trim(),
  };
}

export function hasSameCardData(a: PresentationCardInput, b: PresentationCardInput): boolean {
  return normalizeComparable(a.nombre) === normalizeComparable(b.nombre) &&
    normalizeComparable(a.apellido) === normalizeComparable(b.apellido) &&
    normalizeComparable(a.profesion) === normalizeComparable(b.profesion) &&
    a.email.trim().toLocaleLowerCase() === b.email.trim().toLocaleLowerCase() &&
    a.telefono.trim() === b.telefono.trim() &&
    a.sitioWeb.trim().toLocaleLowerCase() === b.sitioWeb.trim().toLocaleLowerCase() &&
    a.descripcion.trim() === b.descripcion.trim();
}

export function findPossibleDuplicate(cards: PresentationCard[], input: PresentationCardInput, excludeId?: string): boolean {
  return cards.some((card) => card.id !== excludeId && hasSameCardData(card, input));
}

export async function validateImageFile(file: File): Promise<string> {
  const allowed = new Set(["image/jpeg", "image/png", "image/webp"]);
  if (!allowed.has(file.type)) return "Solo se admiten imágenes JPG, PNG o WebP.";
  if (file.size > MAX_IMAGE_SIZE_BYTES) return "La imagen no puede superar los 2 MB.";
  const objectUrl = URL.createObjectURL(file);
  try {
    await new Promise<void>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve();
      image.onerror = () => reject(new Error("invalid"));
      image.src = objectUrl;
    });
    return "";
  } catch {
    return "No se pudo decodificar la imagen. Elegí un archivo válido.";
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function readImageAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("read"));
    reader.onerror = () => reject(new Error("read"));
    reader.readAsDataURL(file);
  });
}
