import { CSSProperties } from "react";
import { HolaMundoConfig } from "./holaMundoTypes";

interface HolaMundoPreviewProps {
  message: string;
  config: HolaMundoConfig;
}

const SHADOWS: Record<HolaMundoConfig["textShadow"], string> = {
  none: "none",
  soft: "0 2px 8px rgb(15 23 42 / 22%)",
  medium: "0 4px 14px rgb(15 23 42 / 30%)",
  intense: "0 0 18px currentColor",
};

function HolaMundoPreview({ message, config }: HolaMundoPreviewProps) {
  const previewStyle: CSSProperties = {
    backgroundColor: config.backgroundColor,
    borderColor: config.color,
    borderStyle: config.borderStyle,
    borderWidth: `${config.borderWidth}px`,
    borderRadius: `${config.borderRadius}px`,
    padding: `${config.padding}px`,
  };

  const textStyle: CSSProperties = {
    color: config.color,
    fontFamily: config.fontFamily,
    fontSize: `${config.fontSize}px`,
    fontWeight: config.fontWeight,
    fontStyle: config.italic ? "italic" : "normal",
    letterSpacing: `${config.letterSpacing}px`,
    lineHeight: config.lineHeight,
    textAlign: config.textAlign,
    textDecoration: config.underline ? "underline" : "none",
    textShadow: SHADOWS[config.textShadow],
    textTransform: config.textTransform,
  };

  return (
    <div className="hola-mundo__preview" style={previewStyle}>
      <p
        className="hola-mundo__preview-text"
        role="heading"
        aria-level={3}
        aria-label={message || "Vista previa sin texto"}
        aria-live="polite"
        style={textStyle}
      >
        {message || "Sin texto"}
      </p>
    </div>
  );
}

export default HolaMundoPreview;
