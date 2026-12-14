/**
 * Archivo: Aplicacion.tsx.
 * Proyecto: Punto5-Formulario.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import FormularioNombre from "./componentes/FormularioNombre/FormularioNombre";
import Encabezado from "./componentes/Encabezado/Encabezado";
import "./estilos/Aplicacion.css";

function Aplicacion() {
  return (
    <>
      <Encabezado />
      <main className="app">
        <h1 className="encabezado">R1 - Formulario</h1>
        <FormularioNombre />
      </main>
    </>
  );
}

export default Aplicacion;
