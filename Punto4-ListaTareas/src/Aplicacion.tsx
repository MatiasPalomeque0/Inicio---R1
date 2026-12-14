/**
 * Archivo: Aplicacion.tsx.
 * Proyecto: Punto4-ListaTareas.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import ListaTareas from "./componentes/ListaTareas/ListaTareas";
import DesplazarArriba from "./componentes/DesplazarArriba/DesplazarArriba";
import Encabezado from "./componentes/Encabezado/Encabezado";
import TemaProvider from "./componentes/SelectorTema/TemaProvider";
import "./estilos/Aplicacion.css";

function Aplicacion() {
  return (
    <TemaProvider>
      <Encabezado />
      <main className="app">
        <ListaTareas />
        <DesplazarArriba />
      </main>
    </TemaProvider>
  );
}

export default Aplicacion;

