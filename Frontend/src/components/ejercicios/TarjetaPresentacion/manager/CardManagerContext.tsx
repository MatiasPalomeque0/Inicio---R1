import { PropsWithChildren, useEffect, useRef, useState } from "react";
import { cleanCardInput, findPossibleDuplicate, isValidCardInput, validateCardInput } from "./rules";
import { readCardStorage, readCardStorageFromRaw, writeCardStorage, CARD_STORAGE_KEY } from "./storage";
import { CardManagerContext } from "./managerContext";
import { CardManagerStorage, CardMutationResult, PresentationCardInput } from "./types";

function newId(existing: string[]): string {
  let id = typeof crypto !== "undefined" && typeof crypto.randomUUID === "function" ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
  while (existing.includes(id)) id = `${id}-${Math.random()}`;
  return id;
}

function sameInput(card: ReturnType<typeof cleanCardInput>, input: PresentationCardInput): boolean {
  return card.nombre === input.nombre && card.apellido === input.apellido && card.profesion === input.profesion &&
    card.imagen === input.imagen && card.descripcion === input.descripcion && card.email === input.email &&
    card.telefono === input.telefono && card.sitioWeb === input.sitioWeb;
}

/** Estado compartido del gestor de tarjetas y coordinación de su persistencia local. */
export function CardManagerProvider({ children }: PropsWithChildren) {
  const [initial] = useState(readCardStorage);
  const [data, setData] = useState<CardManagerStorage>(initial.data);
  const [operationError, setOperationError] = useState("");
  const dirty = useRef(initial.shouldPersist);
  const dataRef = useRef(data);
  dataRef.current = data;

  useEffect(() => {
    if (!dirty.current) return;
    const error = writeCardStorage(data);
    if (error) setOperationError(error); else dirty.current = false;
  }, [data]);

  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key !== CARD_STORAGE_KEY || !event.newValue) return;
      const remote = readCardStorageFromRaw(event.newValue);
      if (dirty.current) { setOperationError("Otra pestaña modificó las tarjetas mientras había cambios locales. Recargá para revisar la versión guardada."); return; }
      dataRef.current = remote.data;
      setData(remote.data);
      setOperationError(remote.warning || "Las tarjetas se actualizaron desde otra pestaña.");
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  function mutationError(message: string): CardMutationResult { setOperationError(message); return { ok: false, error: message }; }
  function update(updater: (current: CardManagerStorage) => CardManagerStorage) {
    dirty.current = true;
    const next = updater(dataRef.current);
    dataRef.current = next;
    setData(next);
    setOperationError("");
  }

  function validate(input: PresentationCardInput) {
    const clean = cleanCardInput(input);
    const errors = validateCardInput(clean);
    if (!isValidCardInput(errors)) return { error: Object.values(errors)[0] ?? "Revisá los datos ingresados." };
    return { clean };
  }

  function createCard(input: PresentationCardInput): CardMutationResult {
    const validated = validate(input);
    if ("error" in validated) return mutationError(validated.error ?? "Revisá los datos ingresados.");
    const clean = validated.clean;
    const warning = findPossibleDuplicate(dataRef.current.cards, clean) ? "Existe otra tarjeta con datos muy similares; se creó de todos modos." : undefined;
    const id = newId(dataRef.current.cards.map((card) => card.id));
    const createdAt = new Date().toISOString();
    update((current) => ({ ...current, cards: [...current.cards, { id, ...clean, createdAt, updatedAt: null }] }));
    return { ok: true, id, warning };
  }

  function updateCard(id: string, input: PresentationCardInput): CardMutationResult {
    const current = dataRef.current.cards.find((card) => card.id === id);
    if (!current) return mutationError("La tarjeta ya no existe.");
    const validated = validate(input);
    if ("error" in validated) return mutationError(validated.error ?? "Revisá los datos ingresados.");
    const clean = validated.clean;
    if (sameInput(clean, current)) return { ok: true };
    const updatedAt = new Date().toISOString();
    update((state) => ({ ...state, cards: state.cards.map((card) => card.id === id ? { ...card, ...clean, updatedAt } : card) }));
    return { ok: true };
  }

  function deleteCard(id: string): CardMutationResult {
    if (!dataRef.current.cards.some((card) => card.id === id)) return mutationError("La tarjeta ya no existe.");
    update((state) => ({ ...state, cards: state.cards.filter((card) => card.id !== id) }));
    return { ok: true };
  }

  return <CardManagerContext.Provider value={{ cards: data.cards, storageWarning: initial.warning, operationError, createCard, updateCard, deleteCard, findCard: (id) => data.cards.find((card) => card.id === id), clearError: () => setOperationError("") }}>{children}</CardManagerContext.Provider>;
}
