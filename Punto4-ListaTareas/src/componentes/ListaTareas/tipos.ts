/**
 * Archivo: types.ts.
 * Proyecto: Punto4-ListaTareas.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
export const ESTADOS = ["pendiente", "en-proceso", "completada"] as const;
export const PRIORIDADES = ["baja", "media", "alta"] as const;
export type Estado = typeof ESTADOS[number];
export type Prioridad = typeof PRIORIDADES[number];

export const NOMBRES_ESTADO: Record<Estado, string> = {
  pendiente: "Pendientes", "en-proceso": "En proceso", completada: "Completadas",
};

export const OPCIONES_ESTADO: Record<Estado, string> = {
  pendiente: "Pendiente", "en-proceso": "En proceso", completada: "Completada",
};

export const NOMBRES_PRIORIDAD: Record<Prioridad, string> = {
  baja: "Baja", media: "Media", alta: "Alta",
};

export interface DatosTarea {
  titulo: string;
  descripcion: string;
  prioridad: Prioridad;
  estado: Estado;
  entrega: string;
}

export interface Tarea extends DatosTarea {
  id: string;
  creadaEn: string | null;
  modificadaEn: string | null;
}

export const TAREA_NUEVA: DatosTarea = {
  titulo: "", descripcion: "", prioridad: "media", estado: "pendiente", entrega: "",
};

export const SIN_FILTROS = { texto: "", estado: "", prioridad: "" };

export type ErroresTarea = Partial<Record<keyof DatosTarea, string>>;

