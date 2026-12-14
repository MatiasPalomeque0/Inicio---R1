import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { CardPresentationAdapter } from "../components/CardPresentationAdapter";
import { useCardManager } from "../useCardManager";

export default function CardDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { findCard, deleteCard } = useCardManager();
  const card = id ? findCard(id) : undefined;
  if (!card) return <main className="card-manager__page"><div className="card-manager__empty"><h1>Tarjeta no encontrada</h1><p>La tarjeta solicitada no existe o fue eliminada.</p><Link className="card-manager__button card-manager__button--primary" to="/tarjetas">Volver a Mis tarjetas</Link></div></main>;
  const selectedCard = card;
  function remove() {
    if (window.confirm(`¿Querés eliminar la tarjeta de ${selectedCard.nombre} ${selectedCard.apellido}?`)) {
      deleteCard(selectedCard.id);
      navigate("/tarjetas");
    }
  }
  return <main className="card-manager__page" aria-labelledby="detail-title">
    <div className="card-manager__page-heading"><div><h1 id="detail-title">{selectedCard.nombre} {selectedCard.apellido}</h1><p className="card-manager__lead">Detalle completo de la tarjeta.</p></div><Link className="card-manager__back-link" to="/tarjetas">Volver a Mis tarjetas</Link></div>
    {location.state?.message && <p className="card-manager__success" role="status">{location.state.message}</p>}
    <div className="card-manager__detail"><CardPresentationAdapter card={selectedCard} /><dl className="card-manager__contact">
      {selectedCard.descripcion && <><dt>Descripción</dt><dd>{selectedCard.descripcion}</dd></>}
      {selectedCard.email && <><dt>Correo electrónico</dt><dd><a href={`mailto:${selectedCard.email}`}>{selectedCard.email}</a></dd></>}
      {selectedCard.telefono && <><dt>Teléfono</dt><dd>{selectedCard.telefono}</dd></>}
      {selectedCard.sitioWeb && <><dt>Sitio web</dt><dd><a href={selectedCard.sitioWeb} target="_blank" rel="noreferrer">{selectedCard.sitioWeb}</a></dd></>}
      <dt>Creada</dt><dd>{new Date(selectedCard.createdAt).toLocaleString("es-AR")}</dd>
      {selectedCard.updatedAt && <><dt>Última modificación</dt><dd>{new Date(selectedCard.updatedAt).toLocaleString("es-AR")}</dd></>}
    </dl></div>
    <div className="card-manager__actions"><Link className="card-manager__button card-manager__button--primary" to={`/tarjetas/${selectedCard.id}/editar`}>Editar tarjeta</Link><button className="card-manager__button card-manager__button--danger" type="button" onClick={remove}>Eliminar tarjeta</button></div>
  </main>;
}
