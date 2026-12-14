/**
 * Archivo: tarjetas.ts.
 * Proyecto: C:\Users\matia\OneDrive\Desktop\Inicio - R1\Punto2-TarjetaPresentacion.
 * Propósito: Implementa la responsabilidad principal indicada por el nombre y la ubicación del módulo.
 * Responsabilidad: mantener una unidad funcional comprensible y comprobable.
 * Entradas y salidas: dependen de las exportaciones y contratos del archivo.
 * Relación: utiliza sus importaciones y es utilizado por sus consumidores.
 */
/** Datos visibles de una tarjeta, incluyendo su identificador estable. */
export interface Tarjeta {
  id: string;
  nombre: string;
  apellido: string;
  profesion: string;
  imagen: string;
}

/** Datos editables del formulario, sin exponer la responsabilidad del ID. */
export type DatosTarjeta = Omit<Tarjeta, "id">;

export type ErroresTarjeta = Partial<Record<keyof DatosTarjeta, string>>;


