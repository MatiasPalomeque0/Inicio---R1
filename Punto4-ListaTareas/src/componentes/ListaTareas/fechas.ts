/**
 * Archivo: fechas.ts.
 * Proyecto: Punto4-ListaTareas.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
const formatoFecha = new Intl.DateTimeFormat("es-AR", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
});

function fechaCalendario(valor: string): Date {
  const [anio, mes, dia] = valor.split("-").map(Number);
  const fecha = new Date(0);
  fecha.setUTCFullYear(anio, mes - 1, dia);
  return fecha;
}

export function esFechaValida(valor: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor) || valor.startsWith("0000-")) return false;
  return fechaCalendario(valor).toISOString().slice(0, 10) === valor;
}

export function fechaLocal(fecha = new Date()): string {
  return [
    String(fecha.getFullYear()).padStart(4, "0"),
    String(fecha.getMonth() + 1).padStart(2, "0"),
    String(fecha.getDate()).padStart(2, "0"),
  ].join("-");
}

export function diasHasta(entrega: string, hoy: string): number {
  return (fechaCalendario(entrega).getTime() - fechaCalendario(hoy).getTime()) / 86_400_000;
}

export function mostrarFecha(valor: string): string {
  return formatoFecha.format(fechaCalendario(valor));
}

export function esInstante(valor: unknown): valor is string {
  if (typeof valor !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(valor)) return false;
  const fecha = new Date(valor);
  return Number.isFinite(fecha.getTime()) && fecha.toISOString() === valor;
}

