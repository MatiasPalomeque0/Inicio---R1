export const DEFAULT_MESSAGE = "Hola, mundo!";
export const DEFAULT_COLOR = "#312e81";
export const DEFAULT_FONT_SIZE = 44;

export const COLOR_OPTIONS = [
  { value: "#312e81", label: "Violeta" },
  { value: "#2563eb", label: "Azul" },
  { value: "#047857", label: "Verde" },
  { value: "#c2410c", label: "Naranja" },
  { value: "#dc2626", label: "Rojo" },
] as const;

export const FONT_FAMILY_OPTIONS = [
  { value: 'Arial, "Helvetica Neue", sans-serif', label: "Arial" },
  { value: 'Georgia, "Times New Roman", serif', label: "Georgia" },
  { value: 'Verdana, Geneva, sans-serif', label: "Verdana" },
  { value: '"Times New Roman", Times, serif', label: "Times New Roman" },
  { value: '"Courier New", Courier, monospace', label: "Courier New" },
  { value: 'ui-sans-serif, system-ui, sans-serif', label: "Sans-serif del sistema" },
] as const;

export const BACKGROUND_OPTIONS = [
  { value: "#ffffff", label: "Blanco" },
  { value: "#f8fafc", label: "Gris claro" },
  { value: "#eef2ff", label: "Índigo suave" },
  { value: "#0f172a", label: "Azul noche" },
  { value: "#111827", label: "Grafito" },
  { value: "#312e81", label: "Violeta profundo" },
] as const;

export const LEGACY_STYLE_OPTIONS = [
  { value: "clasico", label: "Clásico" },
  { value: "neon", label: "Neón" },
  { value: "terminal", label: "Terminal" },
  { value: "cartel", label: "Cartel" },
] as const;

export const QUICK_STYLE_OPTIONS = [
  { value: "clasico", label: "Clásico" },
  { value: "moderno", label: "Moderno" },
  { value: "elegante", label: "Elegante" },
  { value: "neon", label: "Neón" },
  { value: "minimalista", label: "Minimalista" },
  { value: "personalizado", label: "Personalizado" },
] as const;

export const FONT_WEIGHT_OPTIONS = [
  { value: 400, label: "Normal" },
  { value: 500, label: "Medio" },
  { value: 700, label: "Negrita" },
  { value: 800, label: "Extra negrita" },
] as const;

export const TEXT_ALIGN_OPTIONS = [
  { value: "left", label: "Izquierda" },
  { value: "center", label: "Centro" },
  { value: "right", label: "Derecha" },
] as const;

export const TEXT_TRANSFORM_OPTIONS = [
  { value: "none", label: "Original" },
  { value: "uppercase", label: "MAYÚSCULAS" },
  { value: "lowercase", label: "minúsculas" },
  { value: "capitalize", label: "Capitalizar palabras" },
] as const;

export const TEXT_SHADOW_OPTIONS = [
  { value: "none", label: "Sin sombra" },
  { value: "soft", label: "Sombra suave" },
  { value: "medium", label: "Sombra media" },
  { value: "intense", label: "Sombra intensa" },
] as const;

export const BORDER_STYLE_OPTIONS = [
  { value: "none", label: "Sin borde" },
  { value: "solid", label: "Continuo" },
  { value: "dashed", label: "Discontinuo" },
] as const;

export type LegacyStyle = (typeof LEGACY_STYLE_OPTIONS)[number]["value"];
export type QuickStyle = (typeof QUICK_STYLE_OPTIONS)[number]["value"];
export type FontFamily = (typeof FONT_FAMILY_OPTIONS)[number]["value"];
export type TextAlign = (typeof TEXT_ALIGN_OPTIONS)[number]["value"];
export type TextTransform = (typeof TEXT_TRANSFORM_OPTIONS)[number]["value"];
export type TextShadow = (typeof TEXT_SHADOW_OPTIONS)[number]["value"];
export type BorderStyle = (typeof BORDER_STYLE_OPTIONS)[number]["value"];

export interface HolaMundoConfig {
  message: string;
  color: string;
  fontSize: number;
  fontFamily: FontFamily;
  fontWeight: number;
  textAlign: TextAlign;
  italic: boolean;
  underline: boolean;
  backgroundColor: string;
  letterSpacing: number;
  lineHeight: number;
  textTransform: TextTransform;
  textShadow: TextShadow;
  borderStyle: BorderStyle;
  borderWidth: number;
  borderRadius: number;
  padding: number;
}

export type ConfigKey = Exclude<keyof HolaMundoConfig, "message">;
export type ConfigUpdater = <Key extends ConfigKey>(key: Key, value: HolaMundoConfig[Key]) => void;
