interface HolaMundoCssPanelProps {
  css: string;
  open: boolean;
  copyStatus: string;
  onToggle: () => void;
  onCopy: () => void;
}

function HolaMundoCssPanel({ css, open, copyStatus, onToggle, onCopy }: HolaMundoCssPanelProps) {
  return (
    <div className="hola-mundo__panel-wrapper">
      <button className="hola-mundo__panel-toggle" type="button" aria-expanded={open} aria-controls="hola-css-generado" onClick={onToggle}>
        <span>Código CSS generado</span>
        <span aria-hidden="true">{open ? "−" : "+"}</span>
      </button>
      {open && (
        <section className="hola-mundo__code-panel" id="hola-css-generado" aria-label="Código CSS generado">
          <pre><code>{css}</code></pre>
          <div className="hola-mundo__code-actions">
            <button className="hola-mundo__boton hola-mundo__boton--secundario" type="button" onClick={onCopy}>Copiar CSS</button>
            {copyStatus && <span role="status" aria-live="polite">{copyStatus}</span>}
          </div>
        </section>
      )}
    </div>
  );
}

export default HolaMundoCssPanel;
