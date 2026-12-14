import { Link, useNavigate, useParams } from "react-router-dom";
import { CardForm } from "../components/CardForm";
import { useCardManager } from "../useCardManager";

interface CardFormPageProps { mode: "create" | "edit"; }
export default function CardFormPage({ mode }: CardFormPageProps) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { findCard } = useCardManager();
  const card = id ? findCard(id) : undefined;
  if (mode === "edit" && !card) return <main className="card-manager__page"><div className="card-manager__empty"><h1>Tarjeta no encontrada</h1><p>La tarjeta pudo haber sido eliminada o ya no existe.</p><Link className="card-manager__button card-manager__button--primary" to="/tarjetas">Volver a Mis tarjetas</Link></div></main>;
  return <main className="card-manager__page" aria-labelledby="card-form-title"><div className="card-manager__page-heading"><div><h1 id="card-form-title">{mode === "create" ? "Crear tarjeta" : "Editar tarjeta"}</h1><p className="card-manager__lead">Los campos con * son obligatorios. Los cambios se guardan solamente al confirmar.</p></div><Link className="card-manager__back-link" to={mode === "edit" && id ? `/tarjetas/${id}` : "/tarjetas"}>Volver</Link></div><CardForm mode={mode} card={card} onCancel={() => navigate(mode === "edit" && id ? `/tarjetas/${id}` : "/tarjetas")} onSaved={(savedId, message) => navigate(`/tarjetas/${savedId}`, { state: { message } })} /></main>;
}
