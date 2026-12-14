import { ChangeEvent, useMemo, useState } from "react";
import HolaMundoAdvancedPanel from "./HolaMundoAdvancedPanel";
import HolaMundoCssPanel from "./HolaMundoCssPanel";
import HolaMundoPreview from "./HolaMundoPreview";
import {
  clampFinite,
  createDefaultConfig,
  FONT_SIZE_MAX,
  FONT_SIZE_MIN,
  generateCss,
  getLegacyStyleConfig,
  getQuickPreset,
  isAllowedValue,
  isValidColor,
  sanitizeConfigValue,
} from "./holaMundoRules";
import {
  COLOR_OPTIONS,
  ConfigKey,
  HolaMundoConfig,
  LEGACY_STYLE_OPTIONS,
  LegacyStyle,
  QuickStyle,
  QUICK_STYLE_OPTIONS,
} from "./holaMundoTypes";

/** Laboratorio CSS: mantiene una única configuración React para preview y CSS generado. */
import "./HolaMundo.css";

interface HolaMundoProps {
  initialMessage?: string;
}

function HolaMundo({ initialMessage = "Hola, mundo!" }: HolaMundoProps) {
  const [config, setConfig] = useState<HolaMundoConfig>(() => createDefaultConfig(initialMessage));
  const [estilo, setEstilo] = useState<LegacyStyle>("clasico");
  const [estiloRapido, setEstiloRapido] = useState<QuickStyle>("clasico");
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [cssOpen, setCssOpen] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");
  const [validationMessage, setValidationMessage] = useState("");

  const generatedCss = useMemo(() => generateCss(config), [config]);

  function updateConfig<Key extends ConfigKey>(key: Key, value: HolaMundoConfig[Key]) {
    setConfig((current) => ({ ...current, [key]: sanitizeConfigValue(key, value, current) }));
    setEstiloRapido("personalizado");
    setValidationMessage("");
  }

  function cambiarMensaje(event: ChangeEvent<HTMLTextAreaElement>) {
    setConfig((current) => ({ ...current, message: event.target.value }));
  }

  function cambiarColor(event: ChangeEvent<HTMLInputElement>) {
    if (!isValidColor(event.target.value)) {
      setValidationMessage("Elegí un color hexadecimal válido.");
      return;
    }
    updateConfig("color", event.target.value);
  }

  function cambiarTamano(event: ChangeEvent<HTMLInputElement>) {
    const value = Number(event.target.value);
    if (!Number.isFinite(value)) {
      setValidationMessage("El tamaño debe ser un número finito.");
      return;
    }
    updateConfig("fontSize", clampFinite(value, FONT_SIZE_MIN, FONT_SIZE_MAX, config.fontSize));
  }

  function cambiarGrosor(event: ChangeEvent<HTMLSelectElement>) {
    const value = Number(event.target.value);
    if (![400, 500, 700, 800].includes(value)) {
      setValidationMessage("El grosor seleccionado no es válido.");
      return;
    }
    updateConfig("fontWeight", value);
  }

  function cambiarEstilo(event: ChangeEvent<HTMLSelectElement>) {
    const value = event.target.value;
    if (!isAllowedValue(value, LEGACY_STYLE_OPTIONS)) {
      setValidationMessage("El estilo seleccionado no es válido.");
      return;
    }
    setEstilo(value);
    setEstiloRapido(value === "clasico" || value === "neon" ? value : "personalizado");
    setConfig(getLegacyStyleConfig(value, config.message));
    setValidationMessage("");
  }

  function aplicarEstiloRapido(event: ChangeEvent<HTMLSelectElement>) {
    const value = event.target.value;
    if (!isAllowedValue(value, QUICK_STYLE_OPTIONS)) {
      setValidationMessage("El estilo rápido seleccionado no es válido.");
      return;
    }
    setEstiloRapido(value);
    if (value !== "personalizado") {
      setConfig(getQuickPreset(value, config.message));
      setEstilo(value === "neon" ? "neon" : "clasico");
    }
    setValidationMessage("");
  }

  function restablecer() {
    setConfig(createDefaultConfig(initialMessage));
    setEstilo("clasico");
    setEstiloRapido("clasico");
    setValidationMessage("");
    setCopyStatus("");
  }

  async function copiarCss() {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(generatedCss);
      setCopyStatus("CSS copiado al portapapeles.");
    } catch {
      setCopyStatus("No se pudo copiar automáticamente. Seleccioná el código para copiarlo.");
    }
  }

  return (
    <article className={`hola-mundo hola-mundo--${estilo}`}>
      <div className="hola-mundo__encabezado">
        <p className="hola-mundo__etiqueta">Ejercicio 1 · laboratorio CSS</p>
        <h2 id="titulo-hola-mundo">Laboratorio CSS</h2>
        <p className="hola-mundo__descripcion">
          Experimentá con propiedades CSS y observá cada cambio en tiempo real.
        </p>
      </div>

      <div className="hola-mundo__vista-previa">
        <p className="hola-mundo__vista-etiqueta">Vista previa en vivo</p>
        <HolaMundoPreview message={config.message} config={config} />
      </div>

      <div className="hola-mundo__controles" aria-label="Configuración de Hola Mundo">
        <label className="hola-mundo__campo hola-mundo__campo--mensaje" htmlFor="hola-mensaje">
          Texto a mostrar
          <textarea id="hola-mensaje" aria-label="Mensaje" value={config.message} rows={2} onChange={cambiarMensaje} />
          <small>{config.message.length} caracteres · El texto se muestra de forma segura.</small>
        </label>

        <label className="hola-mundo__campo" htmlFor="hola-tamano">
          Tamaño de fuente: {config.fontSize}px
          <input id="hola-tamano" type="range" aria-label={`Tamaño: ${config.fontSize}px`} min={FONT_SIZE_MIN} max={FONT_SIZE_MAX} step="1" value={config.fontSize} onChange={cambiarTamano} />
        </label>

        <label className="hola-mundo__campo" htmlFor="hola-color">
          Color del texto
          <input id="hola-color" type="color" value={config.color} onChange={cambiarColor} />
        </label>

        <label className="hola-mundo__campo" htmlFor="hola-paleta">
          Paleta de color
          <select id="hola-paleta" value={COLOR_OPTIONS.some((option) => option.value === config.color) ? config.color : ""} onChange={(event) => updateConfig("color", event.target.value)}>
            {!COLOR_OPTIONS.some((option) => option.value === config.color) && <option value="">Personalizado</option>}
            {COLOR_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </label>

        <label className="hola-mundo__campo" htmlFor="hola-grosor">
          Grosor
          <select id="hola-grosor" value={config.fontWeight} onChange={cambiarGrosor}>
            <option value="400">Normal</option>
            <option value="500">Medio</option>
            <option value="700">Negrita</option>
            <option value="800">Extra negrita</option>
          </select>
        </label>

        <label className="hola-mundo__campo" htmlFor="hola-alineacion">
          Alineación
          <select id="hola-alineacion" value={config.textAlign} onChange={(event) => updateConfig("textAlign", event.target.value as HolaMundoConfig["textAlign"])}>
            <option value="left">Izquierda</option>
            <option value="center">Centro</option>
            <option value="right">Derecha</option>
          </select>
        </label>

        <div className="hola-mundo__checks" aria-label="Estilos de texto">
          <label><input type="checkbox" checked={config.italic} onChange={(event) => updateConfig("italic", event.target.checked)} /> Cursiva</label>
          <label><input type="checkbox" checked={config.underline} onChange={(event) => updateConfig("underline", event.target.checked)} /> Subrayado</label>
        </div>

        <label className="hola-mundo__campo" htmlFor="hola-estilo">
          Estilo
          <select id="hola-estilo" value={estilo} onChange={cambiarEstilo}>
            {LEGACY_STYLE_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </label>

        <label className="hola-mundo__campo" htmlFor="hola-estilo-rapido">
          Estilos rápidos
          <select id="hola-estilo-rapido" value={estiloRapido} onChange={aplicarEstiloRapido}>
            {QUICK_STYLE_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </label>

        {validationMessage && <p className="hola-mundo__error" role="alert">{validationMessage}</p>}

        <button className="hola-mundo__panel-toggle" type="button" aria-expanded={advancedOpen} aria-controls="hola-personalizacion-avanzada" onClick={() => setAdvancedOpen((open) => !open)}>
          <span>Personalización avanzada</span>
          <span aria-hidden="true">{advancedOpen ? "−" : "+"}</span>
        </button>
        {advancedOpen && (
          <section className="hola-mundo__advanced-panel" id="hola-personalizacion-avanzada" aria-label="Personalización avanzada">
            <HolaMundoAdvancedPanel config={config} onUpdate={updateConfig} />
          </section>
        )}

        <HolaMundoCssPanel css={generatedCss} open={cssOpen} copyStatus={copyStatus} onToggle={() => setCssOpen((open) => !open)} onCopy={copiarCss} />

        <button className="hola-mundo__boton-restablecer" type="button" onClick={restablecer}>Restablecer estilos</button>
      </div>
    </article>
  );
}

export default HolaMundo;
