import HolaMundo from "./components/HolaMundo.jsx";
import TarjetaPresentacion from "./components/TarjetaPresentacion.jsx";
import Contador from "./components/Contador.jsx";
import ListaTareas from "./components/ListaTareas.jsx";
import FormularioSimple from "./components/FormularioSimple.jsx";
import Navbar from "./components/Navbar.jsx";
import ThemeToggle from "./components/ThemeToggle.jsx";
import ScrollTop from "./components/ScrollTop.jsx";
import imagenPerfil from "./assets/perfil-v9.png";
import "./styles/App.css";

function App() {
  return (
    <>
      <Navbar />

      <main className="app">
        <section className="inicio" id="inicio" aria-labelledby="titulo-tp">
          <p className="etiqueta">Trabajo práctico</p>
          <h1 id="titulo-tp">React + Vite</h1>
          <p className="descripcion">
            Ejercicios desarrollados progresivamente utilizando componentes,
            props, estado, listas y formularios.
          </p>
          <a className="boton" href="#hola-mundo">
            Comenzar
          </a>
        </section>

        <section
          className="seccion-hola-mundo"
          id="hola-mundo"
          aria-labelledby="titulo-hola-mundo"
        >
          <HolaMundo />
        </section>

        <section
          className="seccion-tarjeta"
          id="tarjeta"
          aria-labelledby="titulo-tarjeta"
        >
          <TarjetaPresentacion
            nombre="Matías"
            apellido="Palomeque"
            profesion="Estudiante de informática"
            imagen={imagenPerfil}
          />
        </section>

        <section
          className="seccion-contador"
          id="contador"
          aria-labelledby="titulo-contador"
        >
          <Contador />
        </section>

        <section
          className="seccion-tareas"
          id="tareas"
          aria-labelledby="titulo-tareas"
        >
          <ListaTareas />
        </section>

        <section
          className="seccion-formulario"
          id="formulario"
          aria-labelledby="titulo-formulario"
        >
          <FormularioSimple />
        </section>
      </main>

      <ThemeToggle />
      <ScrollTop />
    </>
  );
}

export default App;
