import {
  BACKGROUND_OPTIONS,
  BORDER_STYLE_OPTIONS,
  FONT_FAMILY_OPTIONS,
  HolaMundoConfig,
  ConfigUpdater,
  TEXT_SHADOW_OPTIONS,
  TEXT_TRANSFORM_OPTIONS,
} from "./holaMundoTypes";
import {
  BORDER_RADIUS_MAX,
  BORDER_RADIUS_MIN,
  BORDER_WIDTH_MAX,
  BORDER_WIDTH_MIN,
  LETTER_SPACING_MAX,
  LETTER_SPACING_MIN,
  LINE_HEIGHT_MAX,
  LINE_HEIGHT_MIN,
  PADDING_MAX,
  PADDING_MIN,
} from "./holaMundoRules";

interface HolaMundoAdvancedPanelProps {
  config: HolaMundoConfig;
  onUpdate: ConfigUpdater;
}

function HolaMundoAdvancedPanel({ config, onUpdate }: HolaMundoAdvancedPanelProps) {
  return (
    <div className="hola-mundo__advanced-grid">
      <label className="hola-mundo__campo" htmlFor="hola-tipografia">
        Tipografía
        <select
          id="hola-tipografia"
          value={config.fontFamily}
          onChange={(event) => onUpdate("fontFamily", event.target.value as HolaMundoConfig["fontFamily"])}
        >
          {FONT_FAMILY_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </label>

      <label className="hola-mundo__campo" htmlFor="hola-fondo">
        Color de fondo
        <select
          id="hola-fondo"
          value={config.backgroundColor}
          onChange={(event) => onUpdate("backgroundColor", event.target.value)}
        >
          {BACKGROUND_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </label>

      <label className="hola-mundo__campo" htmlFor="hola-letter-spacing">
        Espaciado entre letras: {config.letterSpacing}px
        <input id="hola-letter-spacing" type="range" min={LETTER_SPACING_MIN} max={LETTER_SPACING_MAX} step="0.5" value={config.letterSpacing} onChange={(event) => onUpdate("letterSpacing", Number(event.target.value))} />
      </label>

      <label className="hola-mundo__campo" htmlFor="hola-line-height">
        Altura de línea: {config.lineHeight.toFixed(1)}
        <input id="hola-line-height" type="range" min={LINE_HEIGHT_MIN} max={LINE_HEIGHT_MAX} step="0.1" value={config.lineHeight} onChange={(event) => onUpdate("lineHeight", Number(event.target.value))} />
      </label>

      <label className="hola-mundo__campo" htmlFor="hola-transformacion">
        Transformación del texto
        <select id="hola-transformacion" value={config.textTransform} onChange={(event) => onUpdate("textTransform", event.target.value as HolaMundoConfig["textTransform"])}>
          {TEXT_TRANSFORM_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </label>

      <label className="hola-mundo__campo" htmlFor="hola-sombra">
        Sombra del texto
        <select id="hola-sombra" value={config.textShadow} onChange={(event) => onUpdate("textShadow", event.target.value as HolaMundoConfig["textShadow"])}>
          {TEXT_SHADOW_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </label>

      <label className="hola-mundo__campo" htmlFor="hola-borde">
        Bordes
        <select id="hola-borde" value={config.borderStyle} onChange={(event) => onUpdate("borderStyle", event.target.value as HolaMundoConfig["borderStyle"])}>
          {BORDER_STYLE_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </label>

      <label className="hola-mundo__campo" htmlFor="hola-borde-ancho">
        Grosor del borde: {config.borderWidth}px
        <input id="hola-borde-ancho" type="range" min={BORDER_WIDTH_MIN} max={BORDER_WIDTH_MAX} step="1" value={config.borderWidth} onChange={(event) => onUpdate("borderWidth", Number(event.target.value))} />
      </label>

      <label className="hola-mundo__campo" htmlFor="hola-radio">
        Radio de bordes: {config.borderRadius}px
        <input id="hola-radio" type="range" min={BORDER_RADIUS_MIN} max={BORDER_RADIUS_MAX} step="1" value={config.borderRadius} onChange={(event) => onUpdate("borderRadius", Number(event.target.value))} />
      </label>

      <label className="hola-mundo__campo" htmlFor="hola-padding">
        Padding de la vista previa: {config.padding}px
        <input id="hola-padding" type="range" min={PADDING_MIN} max={PADDING_MAX} step="1" value={config.padding} onChange={(event) => onUpdate("padding", Number(event.target.value))} />
      </label>
    </div>
  );
}

export default HolaMundoAdvancedPanel;
