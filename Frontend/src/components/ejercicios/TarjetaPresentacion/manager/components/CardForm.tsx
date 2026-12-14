import { ChangeEvent, FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { findPossibleDuplicate, isValidCardInput, readImageAsDataUrl, validateCardInput, validateImageFile } from "../rules";
import { PresentationCard, PresentationCardInput } from "../types";
import { useCardManager } from "../useCardManager";
import { CardPresentationAdapter } from "./CardPresentationAdapter";

const blank: PresentationCardInput = { nombre: "", apellido: "", profesion: "", imagen: null, descripcion: "", email: "", telefono: "", sitioWeb: "" };

interface CardFormProps {
  mode: "create" | "edit";
  card?: PresentationCard;
  onCancel(): void;
  onSaved(id: string, message?: string): void;
}

function inputFromCard(card?: PresentationCard): PresentationCardInput {
  if (!card) return blank;
  return { nombre: card.nombre, apellido: card.apellido, profesion: card.profesion, imagen: card.imagen, descripcion: card.descripcion, email: card.email, telefono: card.telefono, sitioWeb: card.sitioWeb };
}

function sameCardInput(a: PresentationCardInput, b: PresentationCardInput): boolean {
  return a.nombre === b.nombre && a.apellido === b.apellido && a.profesion === b.profesion &&
    a.imagen === b.imagen && a.descripcion === b.descripcion && a.email === b.email &&
    a.telefono === b.telefono && a.sitioWeb === b.sitioWeb;
}

export function CardForm({ mode, card, onCancel, onSaved }: CardFormProps) {
  const { cards, createCard, updateCard } = useCardManager();
  const [input, setInput] = useState<PresentationCardInput>(() => inputFromCard(card));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [imageError, setImageError] = useState("");
  const [dirty, setDirty] = useState(false);
  const [conflict, setConflict] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const savedInputRef = useRef(input);
  const inputRef = useRef(input);
  inputRef.current = input;
  const formId = mode === "create" ? "crear-tarjeta-form" : "editar-tarjeta-form";

  useEffect(() => {
    if (mode !== "edit" || !card) return;
    const incoming = inputFromCard(card);
    const hasLocalChanges = !sameCardInput(inputRef.current, savedInputRef.current);
    const hasRemoteChanges = !sameCardInput(incoming, savedInputRef.current);
    if (hasLocalChanges) {
      if (hasRemoteChanges) {
        savedInputRef.current = incoming;
        setConflict("La tarjeta cambió en otra pestaña. Tus cambios locales se conservaron; recargá o cancelá antes de guardar.");
      }
      return;
    }
    if (hasRemoteChanges) {
      savedInputRef.current = incoming;
    }
    setInput(incoming);
    inputRef.current = incoming;
    savedInputRef.current = incoming;
    setDirty(false);
    setConflict("");
  }, [card, mode]);

  useEffect(() => {
    function warn(event: BeforeUnloadEvent) { if (dirty) { event.preventDefault(); event.returnValue = ""; } }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function updateField(field: keyof PresentationCardInput, value: string | null) {
    setInput((current) => ({ ...current, [field]: value }));
    setDirty(true);
    setMessage("");
    setErrors((current) => ({ ...current, [field]: "" }));
  }

  async function handleImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const error = await validateImageFile(file);
    if (error) { setImageError(error); event.target.value = ""; return; }
    try {
      updateField("imagen", await readImageAsDataUrl(file));
      setImageError("");
    } catch { setImageError("No se pudo leer la imagen seleccionada."); }
  }

  function clearImage() {
    updateField("imagen", null);
    if (fileRef.current) fileRef.current.value = "";
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (conflict) return;
    const validation = validateCardInput(input);
    if (!isValidCardInput(validation)) { setErrors(validation); setMessage(""); return; }
    setBusy(true);
    const result = mode === "create" ? createCard(input) : updateCard(card?.id ?? "", input);
    setBusy(false);
    if (!result.ok) { setMessage(result.error); return; }
    setDirty(false);
    onSaved(result.id ?? card?.id ?? "", result.warning);
  }

  function reset() {
    const restored = inputFromCard(card);
    setInput(restored);
    inputRef.current = restored;
    savedInputRef.current = restored;
    setErrors({});
    setImageError("");
    setMessage("");
    setConflict("");
    setDirty(false);
    if (fileRef.current) fileRef.current.value = "";
  }

  const duplicateWarning = findPossibleDuplicate(cards, input, card?.id);
  const preview = useMemo<PresentationCard>(() => ({ id: card?.id ?? "preview", ...input, createdAt: card?.createdAt ?? new Date().toISOString(), updatedAt: card?.updatedAt ?? null }), [card, input]);

  return (
    <div className="card-manager__form-layout">
      <form id={formId} className="card-manager__form" onSubmit={submit} noValidate>
        <div className="card-manager__field-grid">
          <Field id="card-nombre" label="Nombre *" value={input.nombre} error={errors.nombre} onChange={(value) => updateField("nombre", value)} maxLength={60} />
          <Field id="card-apellido" label="Apellido *" value={input.apellido} error={errors.apellido} onChange={(value) => updateField("apellido", value)} maxLength={60} />
          <Field id="card-profesion" label="Profesión *" value={input.profesion} error={errors.profesion} onChange={(value) => updateField("profesion", value)} maxLength={100} wide />
          <Field id="card-email" label="Correo electrónico" value={input.email} error={errors.email} onChange={(value) => updateField("email", value)} type="email" />
          <Field id="card-telefono" label="Teléfono" value={input.telefono} error={errors.telefono} onChange={(value) => updateField("telefono", value)} />
          <Field id="card-web" label="Sitio web HTTPS" value={input.sitioWeb} error={errors.sitioWeb} onChange={(value) => updateField("sitioWeb", value)} type="url" wide />
          <label className="card-manager__field card-manager__field--wide" htmlFor="card-descripcion">
            <span>Descripción personal</span>
            <textarea id="card-descripcion" value={input.descripcion} maxLength={500} rows={5} aria-invalid={Boolean(errors.descripcion)} aria-describedby={errors.descripcion ? "card-descripcion-error" : undefined} onChange={(event) => updateField("descripcion", event.target.value)} />
            <small>{input.descripcion.length}/500</small>
            {errors.descripcion && <span id="card-descripcion-error" className="card-manager__field-error" role="alert">{errors.descripcion}</span>}
          </label>
          <label className="card-manager__field card-manager__field--wide" htmlFor="card-imagen">
            <span>Imagen de perfil (JPG, PNG o WebP; máximo 2 MB)</span>
            <input ref={fileRef} id="card-imagen" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleImage} />
            {input.imagen && <button className="card-manager__inline-button" type="button" onClick={clearImage}>Eliminar imagen</button>}
            {imageError && <span className="card-manager__field-error" role="alert">{imageError}</span>}
          </label>
        </div>
        {duplicateWarning && <p className="card-manager__warning" role="status">Existe una tarjeta con datos muy similares. Podés guardarla igualmente.</p>}
        {conflict && <p className="card-manager__form-message" role="alert">{conflict}</p>}
        {message && <p className="card-manager__form-message" role="alert">{message}</p>}
        <div className="card-manager__actions">
          <button className="card-manager__button card-manager__button--primary" type="submit" disabled={busy}>{busy ? "Guardando…" : mode === "create" ? "Crear tarjeta" : "Guardar cambios"}</button>
          <button className="card-manager__button card-manager__button--secondary" type="button" onClick={reset}>Limpiar formulario</button>
          <button className="card-manager__button card-manager__button--ghost" type="button" onClick={onCancel}>Cancelar</button>
        </div>
      </form>
      <aside className="card-manager__preview" aria-label="Vista previa de la tarjeta">
        <p className="card-manager__eyebrow">Vista previa</p>
        <CardPresentationAdapter card={preview} showActions={false} />
      </aside>
    </div>
  );
}

interface FieldProps { id: string; label: string; value: string; error?: string; onChange(value: string): void; maxLength?: number; type?: string; wide?: boolean; }
function Field({ id, label, value, error, onChange, maxLength, type = "text", wide }: FieldProps) {
  const errorId = `${id}-error`;
  return <label className={`card-manager__field${wide ? " card-manager__field--wide" : ""}`} htmlFor={id}>
    <span>{label}</span>
    <input id={id} type={type} value={value} maxLength={maxLength} aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined} onChange={(event) => onChange(event.target.value)} />
    {error && <span id={errorId} className="card-manager__field-error" role="alert">{error}</span>}
  </label>;
}
