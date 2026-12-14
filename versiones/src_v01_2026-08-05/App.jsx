import HolaMundo from "./components/HolaMundo.jsx";
import "./styles/App.css";

function App() {
  return (
    <main className="app">
      <section className="inicio" id="inicio" aria-labelledby="titulo-tp">
        <p className="etiqueta">Trabajo práctico</p>
        <h1 id="titulo-tp">React + Vite</h1>
        <p className="descripcion">
          Ejercicios desarrollados progresivamente utilizando componentes y
          tecnologías de React.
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
    </main>
  );
}

export default App;
