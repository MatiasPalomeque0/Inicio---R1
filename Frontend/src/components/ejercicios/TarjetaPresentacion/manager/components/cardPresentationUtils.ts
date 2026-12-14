import { ProfileData } from "../../../../../types";
import { PresentationCard } from "../types";

export function cardAsProfile(card: PresentationCard): ProfileData {
  return {
    nombre: card.nombre,
    apellido: card.apellido,
    profesion: card.profesion,
    imagen: card.imagen ?? "",
    ubicacion: "",
    institucion: "",
    experiencia: [],
    descripcion: card.descripcion,
  };
}
