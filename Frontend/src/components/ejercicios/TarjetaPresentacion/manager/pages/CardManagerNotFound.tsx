import { Link } from "react-router-dom";
export default function CardManagerNotFound() { return <main className="card-manager__page"><div className="card-manager__empty"><h1>No encontramos esa pantalla</h1><p>La ruta de tarjetas no existe.</p><Link className="card-manager__button card-manager__button--primary" to="/tarjetas">Volver a Mis tarjetas</Link></div></main>; }
