/** Tarjeta completa, independiente de la tarjeta original del ejercicio. */
export interface PresentationCard {
  id: string;
  nombre: string;
  apellido: string;
  profesion: string;
  imagen: string | null;
  descripcion: string;
  email: string;
  telefono: string;
  sitioWeb: string;
  createdAt: string;
  updatedAt: string | null;
}

/** Campos editables del formulario de tarjetas. */
export interface PresentationCardInput {
  nombre: string;
  apellido: string;
  profesion: string;
  imagen: string | null;
  descripcion: string;
  email: string;
  telefono: string;
  sitioWeb: string;
}

/** Documento versionado de tarjetas persistido localmente. */
export interface CardManagerStorage {
  version: 1;
  cards: PresentationCard[];
}

export interface CardReadResult {
  data: CardManagerStorage;
  warning: string;
  shouldPersist: boolean;
}

export type CardMutationResult =
  | { ok: true; id?: string; warning?: string }
  | { ok: false; error: string };

export type CardSort = "name-asc" | "name-desc" | "recent" | "oldest" | "profession";
