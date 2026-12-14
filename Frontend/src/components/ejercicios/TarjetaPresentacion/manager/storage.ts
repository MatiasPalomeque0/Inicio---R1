import { ProfileData } from "../../../../types";
import { cleanCardInput, isValidCardInput, validateCardInput } from "./rules";
import { CardManagerStorage, CardReadResult, PresentationCard } from "./types";

/** Adaptador local de tarjetas: conserva registros válidos y respalda datos corruptos. */
export const CARD_STORAGE_KEY = "tp-react-tarjetas-presentacion";
export const CARD_STORAGE_VERSION = 1 as const;
const CORRUPT_BACKUP_KEY = `${CARD_STORAGE_KEY}:backup-corrupto`;

export const emptyCardStorage = (): CardManagerStorage => ({ version: 1, cards: [] });

function timestamp(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && !Number.isNaN(Date.parse(value));
}

function safeImage(value: unknown): string | null {
  if (typeof value !== "string" || value.length === 0) return null;
  return /^data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/=]+$/iu.test(value) ? value : null;
}

function createId(used: Set<string>): string {
  let id = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  while (used.has(id)) id = `${id}-${Math.random().toString(16).slice(2)}`;
  used.add(id);
  return id;
}

function recover(value: unknown): { data: CardManagerStorage; discarded: number; repaired: boolean } | null {
  if (!value || typeof value !== "object") return null;
  const source = value as { version?: unknown; cards?: unknown };
  if (source.version !== CARD_STORAGE_VERSION || !Array.isArray(source.cards)) return null;
  const usedIds = new Set<string>();
  const cards: PresentationCard[] = [];
  let discarded = 0;
  let repaired = false;
  for (const raw of source.cards) {
    if (!raw || typeof raw !== "object") { discarded += 1; continue; }
    const candidate = raw as Partial<PresentationCard>;
    const input = cleanCardInput({
      nombre: typeof candidate.nombre === "string" ? candidate.nombre : "",
      apellido: typeof candidate.apellido === "string" ? candidate.apellido : "",
      profesion: typeof candidate.profesion === "string" ? candidate.profesion : "",
      imagen: safeImage(candidate.imagen),
      descripcion: typeof candidate.descripcion === "string" ? candidate.descripcion : "",
      email: typeof candidate.email === "string" ? candidate.email : "",
      telefono: typeof candidate.telefono === "string" ? candidate.telefono : "",
      sitioWeb: typeof candidate.sitioWeb === "string" ? candidate.sitioWeb : "",
    });
    if (!isValidCardInput(validateCardInput(input))) { discarded += 1; continue; }
    const id = typeof candidate.id === "string" && candidate.id.trim() && !usedIds.has(candidate.id)
      ? candidate.id : createId(usedIds);
    usedIds.add(id);
    const createdAt = timestamp(candidate.createdAt) ? candidate.createdAt : new Date().toISOString();
    const updatedAt = candidate.updatedAt === null ? null : timestamp(candidate.updatedAt) ? candidate.updatedAt : null;
    if (id !== candidate.id || createdAt !== candidate.createdAt || updatedAt !== candidate.updatedAt ||
      input.nombre !== candidate.nombre || input.apellido !== candidate.apellido || input.profesion !== candidate.profesion ||
      input.descripcion !== candidate.descripcion || input.email !== candidate.email || input.telefono !== candidate.telefono ||
      input.sitioWeb !== candidate.sitioWeb || input.imagen !== candidate.imagen) repaired = true;
    cards.push({ id, ...input, createdAt, updatedAt });
  }
  return { data: { version: 1, cards }, discarded, repaired };
}

function backup(raw: string): void {
  try { window.localStorage.setItem(CORRUPT_BACKUP_KEY, raw); } catch { /* opcional */ }
}

export function readCardStorageFromRaw(raw: string | null): CardReadResult {
  if (!raw) return { data: emptyCardStorage(), warning: "", shouldPersist: false };
  try {
    const recovered = recover(JSON.parse(raw));
    if (!recovered) {
      backup(raw);
      return { data: emptyCardStorage(), warning: "El almacenamiento de tarjetas no es compatible. Se inició una sesión nueva y se conservó un respaldo local.", shouldPersist: false };
    }
    const warning = recovered.discarded > 0
      ? `Se descartaron ${recovered.discarded} registro${recovered.discarded === 1 ? " inválido" : "s inválidos"}; se conservaron los datos válidos.`
      : recovered.repaired ? "Se corrigieron algunos datos inválidos del almacenamiento local." : "";
    if (recovered.repaired || recovered.discarded > 0) backup(raw);
    return { data: recovered.data, warning, shouldPersist: recovered.repaired || recovered.discarded > 0 };
  } catch {
    backup(raw);
    return { data: emptyCardStorage(), warning: "El almacenamiento de tarjetas estaba dañado. Se inició una sesión nueva y se conservó un respaldo local.", shouldPersist: false };
  }
}

export function readCardStorage(): CardReadResult {
  try { return readCardStorageFromRaw(window.localStorage.getItem(CARD_STORAGE_KEY)); }
  catch { return { data: emptyCardStorage(), warning: "No se pudo leer el almacenamiento local. Los cambios quedarán solo en esta sesión.", shouldPersist: false }; }
}

export function writeCardStorage(data: CardManagerStorage): string {
  try { window.localStorage.setItem(CARD_STORAGE_KEY, JSON.stringify(data)); return ""; }
  catch { return "No se pudieron guardar las tarjetas en este navegador. No se confirmó la persistencia."; }
}

export function profileToCardInput(profile: ProfileData) {
  return { nombre: profile.nombre, apellido: profile.apellido, profesion: profile.profesion, imagen: profile.imagen || null, descripcion: profile.descripcion, email: "", telefono: "", sitioWeb: "" };
}
