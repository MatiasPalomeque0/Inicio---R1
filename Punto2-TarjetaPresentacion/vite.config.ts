/**
 * Archivo: vite.config.ts.
 * Proyecto: C:\Users\matia\OneDrive\Desktop\Inicio - R1\Punto2-TarjetaPresentacion.
 * Propósito: Configura la herramienta indicada para este proyecto.
 * Responsabilidad: mantener una unidad funcional comprensible y comprobable.
 * Entradas y salidas: dependen de las exportaciones y contratos del archivo.
 * Relación: utiliza sus importaciones y es utilizado por sus consumidores.
 */
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({ plugins: [react()] });

