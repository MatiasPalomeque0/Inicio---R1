import { useEffect, useState, type MouseEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./Navbar.css";

const navLinks = [
  { href: "#inicio", etiqueta: "Inicio", route: "/" },
  { href: "#hola-mundo", etiqueta: "Hola Mundo", route: "/" },
  { href: "#tarjeta", etiqueta: "Tarjeta", route: "/" },
  { href: "#contador", etiqueta: "Contador", route: "/" },
  { href: "/listas", etiqueta: "Tareas", route: "/listas" },
  { href: "#formulario", etiqueta: "Formulario", route: "/" },
] as const;

/** Navegación global: combina hashes de la portada con las rutas de los gestores. */
function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [seccionActiva, setSeccionActiva] = useState("inicio");
  const enGestor = location.pathname.startsWith("/listas");

  function desplazarASeccion(id: string) {
    const section = document.getElementById(id);
    if (!section) return;

    section.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "start",
    });
  }

  function navegarASeccion(event: MouseEvent<HTMLAnchorElement>, id: string) {
    event.preventDefault();
    setSeccionActiva(id);
    setMenuAbierto(false);
    navigate({ pathname: "/", hash: `#${id}` });

    // El destino puede aparecer después de que React renderice la portada al
    // volver desde una ruta interna como /listas o /tarjetas.
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => desplazarASeccion(id));
    });
  }

  useEffect(() => {
    if (location.pathname !== "/" || !location.hash) return;

    const id = location.hash.slice(1);
    const frame = window.requestAnimationFrame(() => {
      desplazarASeccion(id);
    });

    return () => window.cancelAnimationFrame(frame);
  }, [location.hash, location.pathname]);

  useEffect(() => {
    if (enGestor) {
      setSeccionActiva("tareas");
      return;
    }

    // Cuando la navegación llega con un hash, ese destino es la fuente de
    // verdad del enlace activo. Así el IntersectionObserver no lo reemplaza
    // mientras todavía está terminando el desplazamiento animado.
    if (location.hash) {
      setSeccionActiva(location.hash.slice(1));
      return;
    }

    const sections = navLinks
      .filter(({ href }) => href.startsWith("#"))
      .map(({ href }) => document.querySelector(href))
      .filter((section): section is Element => Boolean(section));

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setSeccionActiva(visible.target.id);
      },
      { rootMargin: "-30% 0px -55%", threshold: [0.1, 0.35, 0.7] },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [enGestor, location.hash, location.pathname]);

  useEffect(() => {
    function cerrarConEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuAbierto(false);
    }
    window.addEventListener("keydown", cerrarConEscape);
    return () => window.removeEventListener("keydown", cerrarConEscape);
  }, []);

  return (
    <header className="navbar">
      <nav className="navbar__contenedor" aria-label="Navegación principal">
        <Link
          className="navbar__marca"
          to="/#inicio"
          onClick={() => setMenuAbierto(false)}
        >
          Inicio - R1
        </Link>

        <button
          className="navbar__boton-menu"
          type="button"
          aria-controls="menu-principal"
          aria-expanded={menuAbierto}
          aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
          onClick={() => setMenuAbierto((abierto) => !abierto)}
        >
          <span aria-hidden="true">{menuAbierto ? "×" : "☰"}</span>
        </button>

        <ul
          className={`navbar__enlaces${menuAbierto ? " navbar__enlaces--abierto" : ""}`}
          id="menu-principal"
        >
          {navLinks.map((enlace) => {
            const id = enlace.href.startsWith("#") ? enlace.href.slice(1) : "tareas";
            const activo = seccionActiva === id;
            return (
              <li key={enlace.href}>
                {enlace.href.startsWith("#") ? (
                  <Link
                    className={`navbar__enlace${activo ? " navbar__enlace--activo" : ""}`}
                    to={`/${enlace.href}`}
                    aria-current={activo ? "location" : undefined}
                    onClick={(event) => navegarASeccion(event, id)}
                  >
                    {enlace.etiqueta}
                  </Link>
                ) : (
                  <Link
                    className={`navbar__enlace${activo ? " navbar__enlace--activo" : ""}`}
                    to={enlace.route}
                    aria-current={activo ? "location" : undefined}
                    onClick={() => {
                      setSeccionActiva(id);
                      setMenuAbierto(false);
                    }}
                  >
                    {enlace.etiqueta}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}

export default Navbar;
