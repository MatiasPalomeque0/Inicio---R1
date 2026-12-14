export interface CounterConfig {
  initialValue: number;
  step: number;
  min?: number;
  max?: number;
}

export interface CounterDraft {
  initialValue: string;
  step: string;
  min: string;
  max: string;
}

export type CounterField = keyof CounterDraft;
export type CounterFieldErrors = Partial<Record<CounterField, string>>;

export interface CounterValidationResult {
  config?: CounterConfig;
  errors: CounterFieldErrors;
}

function esEnteroFinito(value: number): boolean {
  return Number.isFinite(value) && Number.isInteger(value);
}

export function crearBorrador(config: CounterConfig): CounterDraft {
  return {
    initialValue: String(config.initialValue),
    step: String(config.step),
    min: config.min === undefined ? "" : String(config.min),
    max: config.max === undefined ? "" : String(config.max),
  };
}

export function normalizarConfig(props: Partial<CounterConfig>): CounterConfig {
  const propStep = props.step ?? 1;
  const step = esEnteroFinito(propStep) && propStep > 0 ? propStep : 1;
  const propMin = props.min;
  const propMax = props.max;
  const rangoValido =
    (propMin === undefined || esEnteroFinito(propMin)) &&
    (propMax === undefined || esEnteroFinito(propMax)) &&
    (propMin === undefined || propMax === undefined || propMin <= propMax);
  const min = rangoValido && propMin !== undefined && esEnteroFinito(propMin) ? propMin : undefined;
  const max = rangoValido && propMax !== undefined && esEnteroFinito(propMax) ? propMax : undefined;
  const valorInicial = props.initialValue ?? 0;
  const initialValue = esEnteroFinito(valorInicial) ? valorInicial : 0;
  const lowerBound = min ?? Number.NEGATIVE_INFINITY;
  const upperBound = max ?? Number.POSITIVE_INFINITY;

  return {
    initialValue: Math.min(upperBound, Math.max(lowerBound, initialValue)),
    step,
    min,
    max,
  };
}

function leerEnteroRequerido(value: string, field: CounterField, label: string, errors: CounterFieldErrors) {
  if (value.trim() === "") {
    errors[field] = `${label} es obligatorio.`;
    return undefined;
  }

  const parsed = Number(value);
  if (!esEnteroFinito(parsed)) {
    errors[field] = `${label} debe ser un número entero válido.`;
    return undefined;
  }

  return parsed;
}

function leerEnteroOpcional(value: string, field: CounterField, label: string, errors: CounterFieldErrors) {
  if (value.trim() === "") return undefined;

  const parsed = Number(value);
  if (!esEnteroFinito(parsed)) {
    errors[field] = `${label} debe ser un número entero válido.`;
    return undefined;
  }

  return parsed;
}

export function validarBorrador(draft: CounterDraft): CounterValidationResult {
  const errors: CounterFieldErrors = {};
  const initialValue = leerEnteroRequerido(draft.initialValue, "initialValue", "El valor inicial", errors);
  const step = leerEnteroRequerido(draft.step, "step", "El paso", errors);
  const min = leerEnteroOpcional(draft.min, "min", "El límite mínimo", errors);
  const max = leerEnteroOpcional(draft.max, "max", "El límite máximo", errors);

  if (step !== undefined && step <= 0) {
    errors.step = "El paso debe ser un entero positivo mayor que cero.";
  }

  if (min !== undefined && max !== undefined && min > max) {
    errors.min = "El mínimo no puede ser mayor que el máximo.";
    errors.max = "El máximo debe ser mayor o igual que el mínimo.";
  }

  if (initialValue !== undefined && min !== undefined && initialValue < min) {
    errors.initialValue = "El valor inicial debe estar dentro de los límites configurados.";
  }

  if (initialValue !== undefined && max !== undefined && initialValue > max) {
    errors.initialValue = "El valor inicial debe estar dentro de los límites configurados.";
  }

  if (Object.keys(errors).length > 0 || initialValue === undefined || step === undefined) {
    return { errors };
  }

  return {
    config: { initialValue, step, min, max },
    errors,
  };
}

export function calcularSiguienteValor(value: number, delta: number, config: CounterConfig): number {
  const nextValue = value + delta;
  if (!Number.isFinite(nextValue)) return value;
  if (config.max !== undefined && nextValue > config.max) return config.max;
  if (config.min !== undefined && nextValue < config.min) return config.min;
  return nextValue;
}
