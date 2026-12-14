import { FormEvent, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useTaskManager } from "../useTaskManager";
import { TASK_DESCRIPTION_MAX_LENGTH, TASK_TITLE_MAX_LENGTH, isOverdue, isValidTaskInput, todayDateOnly, validateTaskInput } from "../rules";
import { TaskInput, TaskPriority } from "../types";
import ManagerNotFound from "./ManagerNotFound";

const defaultForm: TaskInput = { title: "", description: "", priority: "medium", dueDate: null };

function sameTaskDraft(a: TaskInput, b: TaskInput): boolean {
  return a.title === b.title && a.description === b.description && a.priority === b.priority && a.dueDate === b.dueDate;
}

function TareaFormPage() {
  const { id, tareaId } = useParams();
  const navigate = useNavigate();
  const { findList, findTask, createTask, updateTask } = useTaskManager();
  const list = findList(id);
  const task = findTask(id, tareaId);
  const editing = Boolean(tareaId);
  const [form, setForm] = useState<TaskInput>(() => task
    ? { title: task.title, description: task.description, priority: task.priority, dueDate: task.dueDate }
    : defaultForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [conflict, setConflict] = useState("");
  const [confirmPastDate, setConfirmPastDate] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const savedDraftRef = useRef(form);
  const formRef = useRef(form);
  formRef.current = form;

  useEffect(() => {
    if (!task) return;
    const incoming = { title: task.title, description: task.description, priority: task.priority, dueDate: task.dueDate };
    if (submittingRef.current) {
      savedDraftRef.current = incoming;
      return;
    }
    const hasLocalChanges = !sameTaskDraft(formRef.current, savedDraftRef.current);
    const hasRemoteChanges = !sameTaskDraft(incoming, savedDraftRef.current);
    if (hasLocalChanges) {
      if (hasRemoteChanges) {
        savedDraftRef.current = incoming;
        setConflict("La tarea cambió en otra pestaña. Tus cambios locales se conservaron; recargá o cancelá antes de guardar.");
      }
      return;
    }
    setForm(incoming);
    savedDraftRef.current = incoming;
  }, [task]);

  useEffect(() => {
    const original = task ? { title: task.title, description: task.description, priority: task.priority, dueDate: task.dueDate } : defaultForm;
    const hasUnsavedChanges = form.title !== original.title || form.description !== original.description || form.priority !== original.priority || form.dueDate !== original.dueDate;
    if (!hasUnsavedChanges) return;
    function warnBeforeUnload(event: BeforeUnloadEvent) {
      if (submittingRef.current) return;
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", warnBeforeUnload);
    return () => window.removeEventListener("beforeunload", warnBeforeUnload);
  }, [form, task]);

  if (!list) return <ManagerNotFound message="La lista solicitada no existe." />;
  if (editing && !task) return <ManagerNotFound message="La tarea solicitada no existe." />;
  const activeList = list;
  const activeTask = task;

  function updateField(field: keyof TaskInput, value: string | null) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: "" }));
    if (field === "dueDate") setConfirmPastDate(false);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;
    if (conflict) return;
    const validated = validateTaskInput(form);
    if (!isValidTaskInput(validated)) {
      setErrors(validated as Record<string, string>);
      return;
    }
    if (validated.dueDate && validated.dueDate < todayDateOnly() && !confirmPastDate) {
      setErrors({ dueDate: "La fecha ya pasó. Confirmá que querés guardar esta fecha." });
      return;
    }
    submittingRef.current = true;
    setIsSubmitting(true);
    if (editing) {
      const result = updateTask(activeList.id, activeTask!.id, validated);
      if (!result.ok) {
        submittingRef.current = false;
        setIsSubmitting(false);
        setErrors({ title: result.error });
        return;
      }
      setConflict("");
      navigate(`/listas/${activeList.id}/tareas/${activeTask!.id}`);
      return;
    }
    const result = createTask(activeList.id, validated);
    if (!result.ok || !result.id) {
      submittingRef.current = false;
      setIsSubmitting(false);
      setErrors({ title: result.ok ? "No se pudo crear la tarea." : result.error });
      return;
    }
    setConflict("");
    navigate(`/listas/${activeList.id}`);
  }

  const pastDate = Boolean(form.dueDate && isOverdue({ id: "preview", title: form.title, description: "", priority: form.priority, dueDate: form.dueDate, completed: false, createdAt: "", updatedAt: null, completedAt: null }));
  const backPath = editing ? `/listas/${activeList.id}/tareas/${activeTask!.id}` : `/listas/${activeList.id}`;

  return (
    <main className="task-page task-page--form" aria-labelledby="task-form-title">
      <div className="task-breadcrumb"><Link to={`/listas/${activeList.id}`}>{activeList.name}</Link><span aria-hidden="true">/</span><span>{editing ? "Editar tarea" : "Nueva tarea"}</span></div>
      <div className="task-page__heading"><div><p className="task-manager__eyebrow">{editing ? "Editar tarea" : "Nueva tarea"}</p><h1 id="task-form-title">{editing ? "Ajustar tarea" : "Agregar una tarea"}</h1><p className="task-page__lead">Definí una prioridad y, si querés, una fecha límite.</p></div></div>
      <form className="task-form" onSubmit={handleSubmit} noValidate>
        <div className="task-form__grid">
          <label className="task-field task-field--full" htmlFor="tarea-titulo">Título <span aria-hidden="true">*</span><input id="tarea-titulo" type="text" value={form.title} maxLength={TASK_TITLE_MAX_LENGTH} autoFocus aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? "tarea-titulo-error" : undefined} onChange={(event) => updateField("title", event.target.value)} /><small>{form.title.length}/{TASK_TITLE_MAX_LENGTH}</small>{errors.title && <span className="task-field__error" id="tarea-titulo-error" role="alert">{errors.title}</span>}</label>
          <label className="task-field task-field--full" htmlFor="tarea-descripcion">Descripción<textarea id="tarea-descripcion" value={form.description} maxLength={TASK_DESCRIPTION_MAX_LENGTH} rows={5} aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? "tarea-descripcion-error" : undefined} onChange={(event) => updateField("description", event.target.value)} /><small>{form.description.length}/{TASK_DESCRIPTION_MAX_LENGTH}</small>{errors.description && <span className="task-field__error" id="tarea-descripcion-error" role="alert">{errors.description}</span>}</label>
          <label className="task-field" htmlFor="tarea-prioridad">Prioridad<select id="tarea-prioridad" value={form.priority} aria-invalid={Boolean(errors.priority)} aria-describedby={errors.priority ? "tarea-prioridad-error" : undefined} onChange={(event) => updateField("priority", event.target.value as TaskPriority)}><option value="low">Baja</option><option value="medium">Media</option><option value="high">Alta</option></select>{errors.priority && <span className="task-field__error" id="tarea-prioridad-error" role="alert">{errors.priority}</span>}</label>
          <label className="task-field" htmlFor="tarea-fecha">Fecha límite<input id="tarea-fecha" type="date" value={form.dueDate ?? ""} aria-invalid={Boolean(errors.dueDate)} aria-describedby={errors.dueDate ? "tarea-fecha-error" : undefined} onChange={(event) => updateField("dueDate", event.target.value || null)} />{errors.dueDate && <span className="task-field__error" id="tarea-fecha-error" role="alert">{errors.dueDate}</span>}</label>
        </div>
        {pastDate && <label className="task-confirm-date"><input type="checkbox" checked={confirmPastDate} onChange={(event) => setConfirmPastDate(event.target.checked)} /> Confirmo guardar una fecha límite pasada.</label>}
        {conflict && <p className="task-field__error" role="alert">{conflict}</p>}
        <div className="task-form__actions"><Link className="task-button task-button--secondary" to={backPath}>Cancelar</Link><button className="task-button task-button--primary" type="submit" disabled={isSubmitting}>{isSubmitting ? "Guardando…" : editing ? "Guardar cambios" : "Crear tarea"}</button></div>
      </form>
    </main>
  );
}

export default TareaFormPage;
