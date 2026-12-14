import { FormEvent, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useTaskManager } from "../useTaskManager";
import { isValidListInput, validateListInput, LIST_DESCRIPTION_MAX_LENGTH, LIST_NAME_MAX_LENGTH } from "../rules";
import ManagerNotFound from "./ManagerNotFound";

const defaultForm = { name: "", description: "", color: "#6366f1" };

function sameListDraft(a: typeof defaultForm, b: typeof defaultForm): boolean {
  return a.name === b.name && a.description === b.description && a.color === b.color;
}

function ListaFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { lists, findList, createList, updateList } = useTaskManager();
  const editing = Boolean(id);
  const list = findList(id);
  const [form, setForm] = useState(() => list ? { name: list.name, description: list.description, color: list.color } : defaultForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [conflict, setConflict] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const savedDraftRef = useRef(form);
  const formRef = useRef(form);
  formRef.current = form;

  useEffect(() => {
    if (!list) return;
    const incoming = { name: list.name, description: list.description, color: list.color };
    if (submittingRef.current) {
      savedDraftRef.current = incoming;
      return;
    }
    const hasLocalChanges = !sameListDraft(formRef.current, savedDraftRef.current);
    const hasRemoteChanges = !sameListDraft(incoming, savedDraftRef.current);
    if (hasLocalChanges) {
      if (hasRemoteChanges) {
        savedDraftRef.current = incoming;
        setConflict("La lista cambió en otra pestaña. Tus cambios locales se conservaron; recargá o cancelá antes de guardar.");
      }
      return;
    }
    setForm(incoming);
    savedDraftRef.current = incoming;
  }, [list]);

  useEffect(() => {
    const original = list ? { name: list.name, description: list.description, color: list.color } : defaultForm;
    const hasUnsavedChanges = form.name !== original.name || form.description !== original.description || form.color !== original.color;
    if (!hasUnsavedChanges) return;
    function warnBeforeUnload(event: BeforeUnloadEvent) {
      if (submittingRef.current) return;
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", warnBeforeUnload);
    return () => window.removeEventListener("beforeunload", warnBeforeUnload);
  }, [form, list]);

  if (editing && !list) return <ManagerNotFound message="La lista solicitada no existe." />;

  function updateField(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;
    if (conflict) return;
    const validated = validateListInput(form, lists, id);
    if (!isValidListInput(validated)) {
      setErrors(validated as Record<string, string>);
      return;
    }
    submittingRef.current = true;
    setIsSubmitting(true);
    if (editing) {
      const result = updateList(id!, validated);
      if (!result.ok) {
        submittingRef.current = false;
        setIsSubmitting(false);
        setErrors({ name: result.error });
        return;
      }
      setConflict("");
      navigate(`/listas/${id}`);
      return;
    }
    const result = createList(validated);
    if (!result.ok || !result.id) {
      submittingRef.current = false;
      setIsSubmitting(false);
      setErrors({ name: result.ok ? "No se pudo crear la lista." : result.error });
      return;
    }
    setConflict("");
    navigate(`/listas/${result.id}`);
  }

  return (
    <main className="task-page task-page--form" aria-labelledby="list-form-title">
      <div className="task-page__heading">
        <div>
          <p className="task-manager__eyebrow">{editing ? "Editar lista" : "Nueva lista"}</p>
          <h1 id="list-form-title">{editing ? "Ajustar lista" : "Crear una lista"}</h1>
          <p className="task-page__lead">Dale un nombre claro para encontrar tus tareas rápidamente.</p>
        </div>
      </div>
      <form className="task-form" onSubmit={handleSubmit} noValidate>
        <div className="task-form__grid">
          <label className="task-field task-field--full" htmlFor="lista-nombre">
            Nombre <span aria-hidden="true">*</span>
            <input id="lista-nombre" type="text" value={form.name} maxLength={LIST_NAME_MAX_LENGTH} autoFocus aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "lista-nombre-error" : undefined} onChange={(event) => updateField("name", event.target.value)} />
            <small>{form.name.length}/{LIST_NAME_MAX_LENGTH}</small>
            {errors.name && <span className="task-field__error" id="lista-nombre-error" role="alert">{errors.name}</span>}
          </label>
          <label className="task-field task-field--full" htmlFor="lista-descripcion">
            Descripción
            <textarea id="lista-descripcion" value={form.description} maxLength={LIST_DESCRIPTION_MAX_LENGTH} rows={4} aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? "lista-descripcion-error" : undefined} onChange={(event) => updateField("description", event.target.value)} />
            <small>{form.description.length}/{LIST_DESCRIPTION_MAX_LENGTH}</small>
            {errors.description && <span className="task-field__error" id="lista-descripcion-error" role="alert">{errors.description}</span>}
          </label>
          <label className="task-field task-field--color" htmlFor="lista-color">
            Color de identificación
            <input id="lista-color" type="color" value={form.color} aria-invalid={Boolean(errors.color)} aria-describedby={errors.color ? "lista-color-error" : undefined} onChange={(event) => updateField("color", event.target.value)} />
            {errors.color && <span className="task-field__error" id="lista-color-error" role="alert">{errors.color}</span>}
          </label>
        </div>
        <div className="task-form__actions">
          <Link className="task-button task-button--secondary" to={editing ? `/listas/${id}` : "/listas"}>Cancelar</Link>
          <button className="task-button task-button--primary" type="submit" disabled={isSubmitting}>{isSubmitting ? "Guardando…" : editing ? "Guardar cambios" : "Crear lista"}</button>
        </div>
        {conflict && <p className="task-field__error" role="alert">{conflict}</p>}
      </form>
    </main>
  );
}

export default ListaFormPage;
