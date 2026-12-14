/**
 * Archivo: Aplicacion.tsx.
 * Proyecto: Punto1-HolaMundo.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import HolaMundo from "./componentes/HolaMundo/HolaMundo";
import Encabezado from "./componentes/Encabezado/Encabezado";
import "./estilos/Aplicacion.css";

function Aplicacion() {
  return (
    <>
      <Encabezado />
      <main className="app">
        <h1 className="encabezado">R1 - Hola Mundo</h1>
        <HolaMundo />
      </main>
    </>
  );
}

export default Aplicacion;
