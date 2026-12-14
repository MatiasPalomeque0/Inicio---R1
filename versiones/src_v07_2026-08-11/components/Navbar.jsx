import { useState } from "react";
import "../styles/Navbar.css";

const enlaces = [
  { href: "#inicio", etiqueta: "Inicio" },
  { href: "#hola-mundo", etiqueta: "Hola Mundo" },
  { href: "#tarjeta", etiqueta: "Tarjeta" },
  { href: "#contador", etiqueta: "Contador" },
  { href: "#tareas", etiqueta: "Tareas" },
  { href: "#formulario", etiqueta: "Formulario" },
];

function Navbar() {
  const [menuAbierto, setMenuAbierto] = useState(false);

  function alternarMenu() {
    setMenuAbierto((estaAbierto) => !estaAbierto);
  }

  function cerrarMenu() {
    setMenuAbierto(false);
  }

  return (
    <header className="navbar">
      <nav className="navbar__contenedor" aria-label="Navegación principal">
        <a className="navbar__marca" href="#inicio" onClick={cerrarMenu}>
          TP React
        </a>

        <button
          className="navbar__boton-menu"
          type="button"
          aria-controls="menu-principal"
          aria-expanded={menuAbierto}
          aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
          onClick={alternarMenu}
        >
          <span aria-hidden="true">{menuAbierto ? "×" : "☰"}</span>
        </button>

        <ul
          className={`navbar__enlaces${menuAbierto ? " navbar__enlaces--abierto" : ""}`}
          id="menu-principal"
        >
          {enlaces.map((enlace) => (
            <li key={enlace.href}>
              <a
                className="navbar__enlace"
                href={enlace.href}
                onClick={cerrarMenu}
              >
                {enlace.etiqueta}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

export default Navbar;
