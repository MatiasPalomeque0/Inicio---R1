import { useMemo } from "react";
import { Link } from "react-router-dom";
import TarjetaPresentacion from "../../TarjetaPresentacion";
import { PresentationCard } from "../types";
import { cardAsProfile } from "./cardPresentationUtils";

interface CardPresentationAdapterProps {
  card: PresentationCard;
  showActions?: boolean;
}

export function CardPresentationAdapter({ card, showActions = true }: CardPresentationAdapterProps) {
  const profile = useMemo(() => cardAsProfile(card), [card]);
  return (
    <div className="card-manager__visual-card">
      <TarjetaPresentacion initialData={profile} variant="visual" visualLabel="Props · tarjeta reutilizable" />
      {showActions && <div className="card-manager__visual-actions">
        <Link className="card-manager__button card-manager__button--primary" to={`/tarjetas/${card.id}`}>Ver detalle</Link>
        <Link className="card-manager__button card-manager__button--secondary" to={`/tarjetas/${card.id}/editar`}>Editar</Link>
      </div>}
    </div>
  );
}
