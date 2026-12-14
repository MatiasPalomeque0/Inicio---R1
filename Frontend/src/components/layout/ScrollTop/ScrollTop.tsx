import { useEffect, useState } from "react";
import "./ScrollTop.css";

function ScrollTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function revisarScroll() {
      setVisible(window.scrollY > 400);
    }
    window.addEventListener("scroll", revisarScroll, { passive: true });
    revisarScroll();
    return () => window.removeEventListener("scroll", revisarScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      className="scroll-top"
      type="button"
      aria-label="Volver al inicio"
      onClick={() => document.getElementById("inicio")?.scrollIntoView({ behavior: "smooth" })}
    >
      <span aria-hidden="true">↑</span>
    </button>
  );
}

export default ScrollTop;
