/**
 * Archivo: almacenamientoTarjetas.ts.
 * Proyecto: Punto2-TarjetaPresentacion.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import type { DatosTarjeta, Tarjeta } from "../tipos/tarjetas";

export const TARJETAS_STORAGE_KEY = "r1-punto2-tarjetas";

interface ResultadoCarga {
  tarjetas: Tarjeta[];
  guardado: string | null;
  mensaje: string;
}

function esTarjetaPersistida(valor: unknown): valor is Tarjeta {
  if (!valor || typeof valor !== "object") return false;
  const tarjeta = valor as Record<string, unknown>;
  return ["id", "nombre", "apellido", "profesion"].every(
    (campo) => typeof tarjeta[campo] === "string" && Boolean(tarjeta[campo]?.trim()),
  ) && typeof tarjeta.imagen === "string";
}

export function cargarTarjetas(predeterminadas: Tarjeta[]): ResultadoCarga {
  let guardado: string | null = null;
  try {
    guardado = window.localStorage.getItem(TARJETAS_STORAGE_KEY);
    if (guardado === null) return { tarjetas: predeterminadas, guardado, mensaje: "" };

    const datos: unknown = JSON.parse(guardado);
    if (!Array.isArray(datos)) throw new Error("Formato incompatible");

    const ids = new Set<string>();
    const tarjetas = datos.filter((tarjeta: unknown): tarjeta is Tarjeta => {
      if (!esTarjetaPersistida(tarjeta) || ids.has(tarjeta.id)) return false;
      ids.add(tarjeta.id);
      return true;
    });
    const mensaje = tarjetas.length === datos.length ? ""
      : "Hay tarjetas guardadas con datos incompatibles. Se conservaron los datos originales y se suspendió el guardado.";
    return { tarjetas, guardado, mensaje };
  } catch {
    return {
      tarjetas: predeterminadas,
      guardado,
      mensaje: "No se pudieron leer las tarjetas guardadas. Se suspendió el guardado para conservar los datos anteriores.",
    };
  }
}

export function guardarTarjetas(tarjetas: Tarjeta[], anterior: string | null): string | undefined {
  if (window.localStorage.getItem(TARJETAS_STORAGE_KEY) !== anterior) return;
  const guardado = JSON.stringify(tarjetas);
  window.localStorage.setItem(TARJETAS_STORAGE_KEY, guardado);
  return guardado;
}

export function crearTarjeta(datos: DatosTarjeta): Tarjeta {
  const id = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID() : Date.now() + "-" + Math.random().toString(36).slice(2);
  return { id, ...datos };
}
