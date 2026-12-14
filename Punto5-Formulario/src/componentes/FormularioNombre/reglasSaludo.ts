/**
 * Archivo: reglasSaludo.ts.
 * Proyecto: Punto5-Formulario.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
const NOMBRE_VALIDO = /^(?:(?!ʼ)\p{L}\p{M}*)+(?:[ \-'’ʼ‐‑](?:(?!ʼ)\p{L}\p{M}*)+)*$/u;
const CARACTER_INVISIBLE = /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}\p{Default_Ignorable_Code_Point}\u20e3]/u;
export const ERROR_CARACTERES = "El nombre contiene caracteres no permitidos.";

export function contieneCaracteresInvisibles(texto: string): boolean {
  return CARACTER_INVISIBLE.test(texto);
}

export function validarNombre(texto: string): { nombre: string; error: string } {
  const nombre = texto.normalize("NFC").replace(/\p{Zs}+/gu, " ").trim();
  if (contieneCaracteresInvisibles(texto)) return { nombre, error: ERROR_CARACTERES };
  if (!nombre) return { nombre, error: "Ingresá tu nombre." };
  if ([...nombre].length > 50) return { nombre, error: "El nombre no puede superar los 50 caracteres." };
  if (/\p{N}/u.test(nombre)) return { nombre, error: "El nombre no puede contener números." };
  if (!NOMBRE_VALIDO.test(nombre)) return { nombre, error: ERROR_CARACTERES };
  return { nombre, error: "" };
}

export const saludos = {
  manana: "Buenos días",
  tarde: "Buenas tardes",
  noche: "Buenas noches",
} as const;

export type Momento = keyof typeof saludos;

export function momentoDelDia(hora: number): Momento {
  if (hora >= 6 && hora < 12) return "manana";
  if (hora >= 12 && hora < 20) return "tarde";
  return "noche";
}
