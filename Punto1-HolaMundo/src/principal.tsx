/**
 * Archivo: principal.tsx.
 * Proyecto: Punto1-HolaMundo.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import Aplicacion from "./Aplicacion";
import "./estilos/global.css";

const root = document.getElementById("root");

if (!root) throw new Error("No se encontró el elemento raíz.");

createRoot(root).render(
  <StrictMode>
    <Aplicacion />
  </StrictMode>,
);
