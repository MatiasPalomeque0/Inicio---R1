import HolaMundo from "./components/ejercicios/HolaMundo/HolaMundo";
import TarjetaPresentacion from "./components/ejercicios/TarjetaPresentacion/TarjetaPresentacion";
import Contador from "./components/ejercicios/Contador/Contador";
import FormularioSimple from "./components/ejercicios/FormularioSimple/FormularioSimple";
import TaskManagerApp from "./components/ejercicios/ListaTareas/manager/TaskManagerApp";
import CardManagerApp from "./components/ejercicios/TarjetaPresentacion/manager/CardManagerApp";
import Navbar from "./components/layout/Navbar/Navbar";
import ThemeToggle from "./components/layout/ThemeToggle/ThemeToggle";
import ScrollTop from "./components/layout/ScrollTop/ScrollTop";
import imagenPerfil from "./assets/perfil-matias.png";
import { ProfileData } from "./types";
import { Link, Route, Routes } from "react-router-dom";
import "./styles/App.css";

const initialProfile: ProfileData = {
  nombre: "Matías",
  apellido: "Palomeque",
  profesion: "Estudiante de informática",
  imagen: imagenPerfil,
  ubicacion: "Mar del Plata",
  institucion: "EEST N°5",
  experiencia: ["C++", "HTML5", "CSS", "JavaScript", "PHP"],
  descripcion:
    "Estudiante curioso, enfocado en construir interfaces claras y aprender haciendo.",
};

/** Portada que conserva los ejercicios originales y enlaza con los gestores ampliados. */
function HomePage() {
  return (
    <main className="app">
        <section className="inicio" id="inicio" aria-labelledby="titulo-tp">
          <p className="etiqueta">Trabajo práctico · R1</p>
          <h1 id="titulo-tp">React + Vite</h1>
          <p className="descripcion">
            Cinco ejercicios interactivos para practicar componentes, Props,
            estado, persistencia, formularios y accesibilidad.
          </p>
          <a className="boton" href="#hola-mundo">
            Comenzar recorrido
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
          <TarjetaPresentacion initialData={initialProfile} />
          <div className="tarjeta-manager-cta">
            <p className="etiqueta">Ampliación del ejercicio 2</p>
            <h2>¿Querés administrar varias tarjetas?</h2>
            <Link className="boton" to="/tarjetas">Abrir gestor de tarjetas</Link>
          </div>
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
          <article className="task-manager-preview">
            <div>
              <p className="etiqueta">Ejercicio 4 · gestor persistente</p>
              <h2 id="titulo-tareas">Listas y tareas</h2>
              <p>
                Organizá tus actividades en varias listas, con prioridades,
                fechas límite, filtros y progreso. Tus datos se guardan en el
                navegador y las tareas de la versión anterior se migran de
                forma segura.
              </p>
              <Link className="boton" to="/listas">Abrir gestor de listas</Link>
            </div>
          </article>
        </section>

        <section
          className="seccion-formulario"
          id="formulario"
          aria-labelledby="titulo-formulario"
        >
          <FormularioSimple />
        </section>
    </main>
  );
}

/** Punto de entrada de rutas, layout global, tema y navegación. */
function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/listas/*" element={<TaskManagerApp />} />
        <Route path="/tarjetas/*" element={<CardManagerApp />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
      <ThemeToggle />
      <ScrollTop />
    </>
  );
}

export default App;
