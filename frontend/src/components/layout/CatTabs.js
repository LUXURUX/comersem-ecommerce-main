// Shared category-tab strip — used in both Header and Home
import { CATALOG } from "@/data/products";

// Categorías que se muestran en la navegación superior.
// Nota: "promociones" sigue existiendo en el catálogo (para enlaces directos a
// /producto/:id si llegaran) pero se oculta del menú principal.
const NAV_HIDDEN = new Set(["promociones"]);

const CatTabs = ({ active, onChange, compact }) => (
  <div style={{
    display:"flex", gap:0, flexWrap:"nowrap", overflowX:"auto",
    scrollbarWidth:"none",
    background:"rgba(255,255,255,0.82)",
    backdropFilter:"blur(24px)", WebkitBackdropFilter:"blur(24px)",
    border:"1px solid rgba(14,165,233,0.14)", borderRadius:50,
    padding:"3px",
    boxShadow:"0 4px 20px rgba(14,165,233,0.08), 0 1px 3px rgba(0,0,0,0.04)",
  }}>
    {Object.values(CATALOG).filter(c => !NAV_HIDDEN.has(c.id)).map(c => {
      const on = active === c.id;
      return (
        <button
          key={c.id}
          onClick={() => onChange(c.id)}
          style={{
            padding: compact ? "6px 14px" : "9px 20px",
            borderRadius:40, border:"none", cursor:"pointer",
            fontSize: compact ? 12 : 13, fontWeight: on ? 700 : 500,
            letterSpacing:"0.03em", whiteSpace:"nowrap",
            display:"flex", alignItems:"center", gap:5,
            transition:"all 0.25s ease",
            background: on ? `linear-gradient(135deg,${c.accent},rgba(${c.rgb},0.70))` : "transparent",
            color: on ? "#fff" : "#4a7ca0",
            boxShadow: on ? `0 3px 14px rgba(${c.rgb},0.25)` : "none",
            flexShrink:0,
          }}
          onMouseEnter={e => { if (!on) { e.currentTarget.style.background="rgba(14,165,233,0.06)"; e.currentTarget.style.color="#0369a1"; } }}
          onMouseLeave={e => { if (!on) { e.currentTarget.style.background="transparent"; e.currentTarget.style.color="#4a7ca0"; } }}
        >
          <span style={{ fontSize: compact ? 11 : 12 }}>{c.icon}</span>
          {c.shortLabel}
        </button>
      );
    })}
  </div>
);

export default CatTabs;
