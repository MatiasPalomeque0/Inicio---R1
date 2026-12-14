/**
 * Archivo: Aplicacion.tsx.
 * Proyecto: Punto2-TarjetaPresentacion.
 * Propósito: módulo de código propio del proyecto.
 * Responsabilidad: exponer la unidad funcional definida por sus exportaciones.
 * Entradas y salidas: determinadas por los tipos y contratos de sus funciones.
 * Relaciones: utiliza las importaciones del archivo y es consumido por sus módulos dependientes.
 * La documentación ampliada se encuentra en la carpeta documentacion.
 */
import GestorTarjetas from "./componentes/GestorTarjetas/GestorTarjetas";
import ScrollToTop from "./componentes/DesplazarArriba/DesplazarArriba";
import Navbar from "./componentes/Encabezado/Encabezado";
import "./estilos/Aplicacion.css";

function App() {
  const tarjetasIniciales = [{ id: "tarjeta-matias", nombre: "Matías", apellido: "Palomeque", profesion: "Estudiante de informática", imagen: "/perfil-matias.png" }];

  return (
    <>
      <Navbar />
      <main className="app">
        <h1 className="encabezado">R1 - Tarjeta de presentación</h1>
        <GestorTarjetas tarjetasIniciales={tarjetasIniciales} />
        <ScrollToTop />
      </main>
    </>
  );
}

export default App;
