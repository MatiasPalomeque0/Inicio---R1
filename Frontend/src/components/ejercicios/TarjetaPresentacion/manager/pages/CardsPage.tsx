import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CardPresentationAdapter } from "../components/CardPresentationAdapter";
import { CardSort } from "../types";
import { useCardManager } from "../useCardManager";
import { normalizeComparable } from "../rules";

export default function CardsPage() {
  const { cards, deleteCard } = useCardManager();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<CardSort>("name-asc");
  const filtered = useMemo(() => {
    const term = normalizeComparable(query);
    return cards.filter((card) => !term || normalizeComparable(`${card.nombre} ${card.apellido} ${card.profesion}`).includes(term)).sort((a, b) => {
      if (sort === "recent") return b.createdAt.localeCompare(a.createdAt);
      if (sort === "oldest") return a.createdAt.localeCompare(b.createdAt);
      if (sort === "profession") return normalizeComparable(a.profesion).localeCompare(normalizeComparable(b.profesion));
      const result = normalizeComparable(`${a.nombre} ${a.apellido}`).localeCompare(normalizeComparable(`${b.nombre} ${b.apellido}`));
      return sort === "name-desc" ? -result : result;
    });
  }, [cards, query, sort]);

  function remove(id: string, name: string) {
    if (window.confirm(`¿Querés eliminar la tarjeta de ${name}?`)) deleteCard(id);
  }

  return <main className="card-manager__page" aria-labelledby="cards-title">
    <div className="card-manager__page-heading"><div><h1 id="cards-title">Mis tarjetas</h1><p className="card-manager__lead">Creá y administrá tarjetas reutilizables con datos independientes.</p></div><Link className="card-manager__button card-manager__button--primary" to="/tarjetas/crear">+ Crear tarjeta</Link></div>
    <div className="card-manager__toolbar">
      <label className="card-manager__field" htmlFor="buscar-tarjetas"><span>Buscar tarjetas</span><input id="buscar-tarjetas" type="search" value={query} placeholder="Nombre, apellido o profesión" onChange={(event) => setQuery(event.target.value)} /></label>
      <label className="card-manager__field card-manager__field--compact" htmlFor="orden-tarjetas"><span>Ordenar por</span><select id="orden-tarjetas" value={sort} onChange={(event) => setSort(event.target.value as CardSort)}><option value="name-asc">Nombre A-Z</option><option value="name-desc">Nombre Z-A</option><option value="recent">Más recientes</option><option value="oldest">Más antiguas</option><option value="profession">Profesión</option></select></label>
    </div>
    <p className="card-manager__count" role="status">{cards.length} {cards.length === 1 ? "tarjeta" : "tarjetas"} · {filtered.length} visibles</p>
    {filtered.length === 0 ? <div className="card-manager__empty"><h2>{cards.length === 0 ? "Todavía no hay tarjetas" : "No encontramos resultados"}</h2><p>{cards.length === 0 ? "Creá tu primera tarjeta para verla en esta cuadrícula." : "Probá con otro nombre, apellido o profesión."}</p>{cards.length === 0 && <Link className="card-manager__button card-manager__button--primary" to="/tarjetas/crear">Crear la primera tarjeta</Link>}</div> : <div className="card-manager__grid">{filtered.map((card) => <div key={card.id}><CardPresentationAdapter card={card} /><button className="card-manager__delete-link" type="button" onClick={() => remove(card.id, `${card.nombre} ${card.apellido}`)}>Eliminar</button></div>)}</div>}
  </main>;
}
