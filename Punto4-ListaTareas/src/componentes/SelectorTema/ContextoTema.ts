/**
 * Archivo: ContextoTema.ts.
 * Proyecto: Punto4-ListaTareas.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { createContext } from "react";

export type Tema = "light" | "dark";

export const ContextoTema = createContext<{ tema: Tema; alternar: () => void }>({
  tema: "light",
  alternar: () => {},
});

