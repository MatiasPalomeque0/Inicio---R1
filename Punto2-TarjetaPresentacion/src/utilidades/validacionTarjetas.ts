/**
 * Archivo: validacionTarjetas.ts.
 * Proyecto: Punto2-TarjetaPresentacion.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import type { DatosTarjeta, ErroresTarjeta, Tarjeta } from "../tipos/tarjetas";

const CAMPOS_DUPLICADO = ["nombre", "apellido", "profesion"] as const;
const NOMBRE_VALIDO = /^(?:(?!ʼ)\p{L}\p{M}*)+(?:[ \-'’ʼ‐‑](?:(?!ʼ)\p{L}\p{M}*)+)*$/u;
const PROFESION_VALIDA = /^[\p{L}\p{M}\p{Nd} .,'’ʼ/&()+#\-‐‑]+$/u;
const LIMITE_URL = 2048;

export function tieneCaracteresDeControl(texto: string): boolean {
  return /[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(texto);
}

function normalizarTexto(texto: string): string {
  return texto.normalize("NFC").trim().replace(/\p{Zs}+/gu, " ");
}

function validarNombre(texto: string, campo: "nombre" | "apellido"): string | undefined {
  if (tieneCaracteresDeControl(texto)) return "No uses caracteres de control ni saltos de línea.";
  const valor = normalizarTexto(texto);
  if (!valor) return "Ingresá el " + campo + ".";
  if (Array.from(valor).length > 50) return "El " + campo + " no puede superar los 50 caracteres.";
  if (/\p{N}/u.test(valor)) return "El " + campo + " no puede contener números.";
  if (!NOMBRE_VALIDO.test(valor)) return "Usá letras y separá las partes con un espacio, guion o apóstrofe.";
}

function validarProfesion(texto: string): string | undefined {
  if (tieneCaracteresDeControl(texto)) return "La profesión no puede contener caracteres de control ni saltos de línea.";
  const valor = normalizarTexto(texto);
  if (!valor) return "Ingresá la profesión.";
  const longitud = Array.from(valor).length;
  if (longitud < 2 || longitud > 80) return "La profesión debe tener entre 2 y 80 caracteres.";
  if (!/\p{L}/u.test(valor)) return "La profesión debe incluir al menos una letra.";
  if (!PROFESION_VALIDA.test(valor)) return "Quitá los símbolos o emojis que no correspondan a la profesión.";
}

export function validarUrlImagen(texto: string): string | undefined {
  const valor = texto.trim();
  if (tieneCaracteresDeControl(texto)) return "La URL no puede contener caracteres de control.";
  if (!valor) return;
  if (valor.length > LIMITE_URL) return "La URL no puede superar los 2048 caracteres.";
  if (/[\s\\]/u.test(valor)) return "Ingresá una URL válida sin espacios internos.";
  try {
    const url = new URL(valor);
    if (url.protocol !== "https:") return "La URL debe usar HTTPS.";
    if (!/^https:\/\/[^/]/i.test(valor) || !url.hostname) return "Ingresá una URL HTTPS válida.";
    if (url.username || url.password) return "La URL no debe contener credenciales.";
  } catch {
    return "Ingresá una URL HTTPS válida.";
  }
}

/** Reconoce el recurso del proyecto y las imágenes locales ya guardadas. */
export function esImagenLocalGuardada(origen: string): boolean {
  return /^\/(?!\/)[^\\\s]+$/u.test(origen) && !tieneCaracteresDeControl(origen)
    || /^data:image\/(?:png|jpe?g|webp|gif);base64,[a-z0-9+/]+={0,2}$/i.test(origen);
}

export function validarTarjeta(datos: DatosTarjeta): ErroresTarjeta {
  return {
    nombre: validarNombre(datos.nombre, "nombre"),
    apellido: validarNombre(datos.apellido, "apellido"),
    profesion: validarProfesion(datos.profesion),
    imagen: validarUrlImagen(datos.imagen),
  };
}

function normalizarParaComparar(valor: string): string {
  return valor.normalize("NFD").replace(/\p{M}/gu, "").trim().replace(/\s+/g, " ").toLowerCase();
}

export function esTarjetaDuplicada(datos: DatosTarjeta, tarjetas: Tarjeta[], tarjetaActual?: Tarjeta): boolean {
  const valores = CAMPOS_DUPLICADO.map((campo) => normalizarParaComparar(datos[campo]));
  const coincide = (tarjeta: Tarjeta) =>
    CAMPOS_DUPLICADO.every((campo, indice) => normalizarParaComparar(tarjeta[campo]) === valores[indice]);

  // Una edición de imagen puede conservar una coincidencia que ya existía.
  if (tarjetaActual && coincide(tarjetaActual)) return false;
  return tarjetas.some((tarjeta) => tarjeta.id !== tarjetaActual?.id && coincide(tarjeta));
}

export function normalizarTarjeta(datos: DatosTarjeta): DatosTarjeta {
  return {
    nombre: normalizarTexto(datos.nombre),
    apellido: normalizarTexto(datos.apellido),
    profesion: normalizarTexto(datos.profesion),
    imagen: datos.imagen.trim(),
  };
}
