import {
  BACKGROUND_OPTIONS,
  BORDER_STYLE_OPTIONS,
  DEFAULT_COLOR,
  DEFAULT_FONT_SIZE,
  DEFAULT_MESSAGE,
  FONT_FAMILY_OPTIONS,
  HolaMundoConfig,
  LegacyStyle,
  QuickStyle,
  TEXT_ALIGN_OPTIONS,
  TEXT_SHADOW_OPTIONS,
  TEXT_TRANSFORM_OPTIONS,
} from "./holaMundoTypes";

export const FONT_SIZE_MIN = 16;
export const FONT_SIZE_MAX = 64;
export const LETTER_SPACING_MIN = -2;
export const LETTER_SPACING_MAX = 12;
export const LINE_HEIGHT_MIN = 1;
export const LINE_HEIGHT_MAX = 2.4;
export const BORDER_WIDTH_MIN = 0;
export const BORDER_WIDTH_MAX = 8;
export const BORDER_RADIUS_MIN = 0;
export const BORDER_RADIUS_MAX = 40;
export const PADDING_MIN = 16;
export const PADDING_MAX = 72;

type PresetValues = Omit<HolaMundoConfig, "message">;

const BASE_PRESET: PresetValues = {
  color: DEFAULT_COLOR,
  fontSize: DEFAULT_FONT_SIZE,
  fontFamily: FONT_FAMILY_OPTIONS[0].value,
  fontWeight: 400,
  textAlign: "center",
  italic: false,
  underline: false,
  backgroundColor: BACKGROUND_OPTIONS[0].value,
  letterSpacing: 0,
  lineHeight: 1.5,
  textTransform: "none",
  textShadow: "none",
  borderStyle: "none",
  borderWidth: 0,
  borderRadius: 24,
  padding: 32,
};

export const QUICK_PRESETS: Record<QuickStyle, PresetValues> = {
  clasico: { ...BASE_PRESET },
  moderno: {
    ...BASE_PRESET,
    color: "#7c3aed",
    fontWeight: 700,
    fontFamily: FONT_FAMILY_OPTIONS[5].value,
    backgroundColor: "#eef2ff",
    borderStyle: "solid",
    borderWidth: 2,
    borderRadius: 20,
    padding: 36,
  },
  elegante: {
    ...BASE_PRESET,
    color: "#334155",
    fontFamily: FONT_FAMILY_OPTIONS[1].value,
    fontWeight: 500,
    letterSpacing: 1,
    lineHeight: 1.7,
    backgroundColor: "#f8fafc",
    padding: 40,
  },
  neon: {
    ...BASE_PRESET,
    color: "#67e8f9",
    fontFamily: FONT_FAMILY_OPTIONS[5].value,
    fontWeight: 700,
    backgroundColor: "#0f172a",
    letterSpacing: 1,
    textShadow: "intense",
    borderStyle: "solid",
    borderWidth: 1,
    borderRadius: 16,
    padding: 40,
  },
  minimalista: {
    ...BASE_PRESET,
    color: "#475569",
    fontFamily: FONT_FAMILY_OPTIONS[5].value,
    fontSize: 40,
    backgroundColor: "#ffffff",
    lineHeight: 1.4,
    borderRadius: 12,
    padding: 28,
  },
  personalizado: { ...BASE_PRESET },
};

const LEGACY_TO_PRESET: Record<LegacyStyle, QuickStyle> = {
  clasico: "clasico",
  neon: "neon",
  terminal: "minimalista",
  cartel: "moderno",
};

export function createDefaultConfig(message = DEFAULT_MESSAGE): HolaMundoConfig {
  return { message, ...QUICK_PRESETS.clasico };
}

export function getQuickPreset(style: QuickStyle, message: string): HolaMundoConfig {
  return { message, ...QUICK_PRESETS[style] };
}

export function getLegacyStyleConfig(style: LegacyStyle, message: string): HolaMundoConfig {
  if (style === "terminal") {
    return {
      message,
      ...BASE_PRESET,
      color: "#16a34a",
      fontFamily: '"Courier New", Courier, monospace',
      fontWeight: 500,
      backgroundColor: "#0f172a",
      textAlign: "left",
      letterSpacing: 0.5,
      borderStyle: "solid",
      borderWidth: 1,
      borderRadius: 12,
      padding: 36,
    };
  }

  if (style === "cartel") {
    return {
      message,
      ...BASE_PRESET,
      color: "#9a3412",
      fontFamily: 'Arial, "Helvetica Neue", sans-serif',
      fontWeight: 800,
      backgroundColor: "#fef3c7",
      textTransform: "uppercase",
      textShadow: "medium",
      borderStyle: "solid",
      borderWidth: 3,
      borderRadius: 12,
      padding: 40,
    };
  }

  return getQuickPreset(LEGACY_TO_PRESET[style], message);
}

export function clampFinite(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

export function isValidColor(value: string): boolean {
  return /^#[0-9a-f]{6}$/iu.test(value);
}

export function isAllowedValue<T extends string>(value: string, options: readonly { value: T }[]): value is T {
  return options.some((option) => option.value === value);
}

export function sanitizeConfigValue<Key extends Exclude<keyof HolaMundoConfig, "message">>(
  key: Key,
  value: HolaMundoConfig[Key],
  current: HolaMundoConfig,
): HolaMundoConfig[Key] {
  if (key === "fontSize") return clampFinite(Number(value), FONT_SIZE_MIN, FONT_SIZE_MAX, current.fontSize) as HolaMundoConfig[Key];
  if (key === "letterSpacing") return clampFinite(Number(value), LETTER_SPACING_MIN, LETTER_SPACING_MAX, current.letterSpacing) as HolaMundoConfig[Key];
  if (key === "lineHeight") return clampFinite(Number(value), LINE_HEIGHT_MIN, LINE_HEIGHT_MAX, current.lineHeight) as HolaMundoConfig[Key];
  if (key === "borderWidth") return clampFinite(Number(value), BORDER_WIDTH_MIN, BORDER_WIDTH_MAX, current.borderWidth) as HolaMundoConfig[Key];
  if (key === "borderRadius") return clampFinite(Number(value), BORDER_RADIUS_MIN, BORDER_RADIUS_MAX, current.borderRadius) as HolaMundoConfig[Key];
  if (key === "padding") return clampFinite(Number(value), PADDING_MIN, PADDING_MAX, current.padding) as HolaMundoConfig[Key];
  if (key === "color" || key === "backgroundColor") {
    return (isValidColor(String(value)) ? value : current[key]) as HolaMundoConfig[Key];
  }
  if (key === "fontFamily" && !isAllowedValue(String(value), FONT_FAMILY_OPTIONS)) return current[key];
  if (key === "textAlign" && !isAllowedValue(String(value), TEXT_ALIGN_OPTIONS)) return current[key];
  if (key === "textTransform" && !isAllowedValue(String(value), TEXT_TRANSFORM_OPTIONS)) return current[key];
  if (key === "textShadow" && !isAllowedValue(String(value), TEXT_SHADOW_OPTIONS)) return current[key];
  if (key === "borderStyle" && !isAllowedValue(String(value), BORDER_STYLE_OPTIONS)) return current[key];
  return value;
}

function shadowValue(shadow: HolaMundoConfig["textShadow"]): string {
  if (shadow === "soft") return "0 2px 8px rgb(15 23 42 / 22%)";
  if (shadow === "medium") return "0 4px 14px rgb(15 23 42 / 30%)";
  if (shadow === "intense") return "0 0 18px currentColor";
  return "none";
}

function formatNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/0+$/u, "").replace(/\.$/u, "");
}

export function generateCss(config: HolaMundoConfig): string {
  const border = config.borderStyle === "none" ? "0 solid transparent" : `${formatNumber(config.borderWidth)}px ${config.borderStyle} currentColor`;
  return `.hola-mundo__preview-text {
  color: ${config.color};
  font-size: ${formatNumber(config.fontSize)}px;
  font-family: ${config.fontFamily};
  font-weight: ${config.fontWeight};
  text-align: ${config.textAlign};
  font-style: ${config.italic ? "italic" : "normal"};
  text-decoration: ${config.underline ? "underline" : "none"};
  letter-spacing: ${formatNumber(config.letterSpacing)}px;
  line-height: ${formatNumber(config.lineHeight)};
  text-transform: ${config.textTransform};
  text-shadow: ${shadowValue(config.textShadow)};
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.hola-mundo__preview {
  background-color: ${config.backgroundColor};
  border: ${border};
  border-radius: ${formatNumber(config.borderRadius)}px;
  padding: ${formatNumber(config.padding)}px;
}`;
}
