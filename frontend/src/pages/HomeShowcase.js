/**
 * COMERSEM — Pantalla 1 (Showcase)
 * Premium product carousel. Clicking "Ver más información" → /producto/:id (Pantalla 2)
 * Home.js (catálogo completo) queda intacto en /catalogo
 */

import { useState, useEffect, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { CATALOG } from "@/data/products";

// ─── Category background themes ──────────────────────────────────────────────
const THEMES = {
  hielo: {
    base:     "#030f1c",
    glow:     "rgba(6,182,212,0.18)",
    glowSoft: "rgba(6,182,212,0.07)",
    accent:   "#06b6d4",
    particle: "#a5f3fc",
    label:    "❄ Conservadores de Hielo",
  },
  verticales: {
    base:     "#07091a",
    glow:     "rgba(99,102,241,0.18)",
    glowSoft: "rgba(99,102,241,0.07)",
    accent:   "#818cf8",
    particle: "#c7d2fe",
    label:    "❄ Enfriadores Verticales",
  },
  horizontales: {
    base:     "#030c1c",
    glow:     "rgba(14,165,233,0.18)",
    glowSoft: "rgba(14,165,233,0.07)",
    accent:   "#0ea5e9",
    particle: "#bae6fd",
    label:    "▭ Enfriadores Horizontales",
  },
  congeladores: {
    base:     "#04050a",
    glow:     "rgba(96,165,250,0.14)",
    glowSoft: "rgba(96,165,250,0.06)",
    accent:   "#60a5fa",
    particle: "#e2e8f0",
    label:    "❅ Congeladores",
  },
  promociones: {
    base:     "#0d0720",
    glow:     "rgba(167,139,250,0.18)",
    glowSoft: "rgba(167,139,250,0.07)",
    accent:   "#a78bfa",
    particle: "#ede9fe",
    label:    "⚡ Promociones",
  },
};

// Deterministic particle positions (no Math.random)
const PARTICLES = Array.from({ length: 26 }, (_, i) => ({
  id:  i,
  left: ((i * 13.71 * (i + 1)) % 95) + 2.5,
  size: 3 + (i % 3) * 1.5,
  delay: (i * 0.65) % 13,
  dur:  13 + (i % 8) * 2.5,
  op:   0.10 + (i % 5) * 0.05,
}));

// ─── Component ────────────────────────────────────────────────────────────────
const HomeShowcase = () => {
  const [searchParams]        = useSearchParams();
  const catId                 = searchParams.get("cat") || "hielo";
  const [activeIdx, setActiveIdx] = useState(0);
  const [autoKey, setAutoKey] = useState(0);
  const [narrow, setNarrow]   = useState(
    typeof window !== "undefined" && window.innerWidth < 820
  );
  const stripRef = useRef(null);
  const catRef   = useRef(catId);
  catRef.current = catId;

  const cat      = CATALOG[catId] || CATALOG.hielo;
  const theme    = THEMES[catId]  || THEMES.hielo;
  const products = cat.products;
  const product  = products[activeIdx] || products[0];
  const ease     = [0.25, 0.46, 0.45, 0.94];

  // Reset to first product when category changes
  useEffect(() => { setActiveIdx(0); }, [catId]);

  // Auto-advance every 5 s — never stops
  useEffect(() => {
    const iv = setInterval(() => {
      const prods = CATALOG[catRef.current]?.products || [];
      setActiveIdx(i => (i + 1) % prods.length);
    }, 5000);
    return () => clearInterval(iv);
  }, [catId, autoKey]);

  // Responsive listener
  useEffect(() => {
    const fn = () => setNarrow(window.innerWidth < 820);
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);

  // Auto-scroll strip to active card
  useEffect(() => {
    if (!stripRef.current || !product) return;
    const el = stripRef.current.querySelector(`[data-car-id="${product.id}"]`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [product?.id]);

  const goTo = (i) => { setActiveIdx(i); setAutoKey(k => k + 1); };
  const prev = () => goTo((activeIdx - 1 + products.length) % products.length);
  const next = () => goTo((activeIdx + 1) % products.length);

  const waUrl = `https://wa.me/523342021826?text=${encodeURIComponent(
    `Hola, me interesa el ${product?.label ?? ""}. ¿Pueden darme información y precio?`
  )}`;

  return (
    <div
      data-testid="home-page"
      style={{
        paddingTop: 112,            // matches Header h-28 = 112 px
        minHeight: "100vh",
        background: theme.base,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* SEO-hidden headings (keep data-testid for existing tests) */}
      <h1 data-testid="hero-title"    style={{ position:"absolute",width:1,height:1,overflow:"hidden",clip:"rect(0,0,0,0)" }}>COMERSEM Refrigeración Comercial</h1>
      <span data-testid="hero-subtitle" style={{ position:"absolute",width:1,height:1,overflow:"hidden" }} />

      {/* ── Animated background blobs ── */}
      <AnimatePresence mode="sync">
        <motion.div
          key={`bg-${catId}`}
          initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
          transition={{ duration:1.4 }}
          aria-hidden
          style={{ position:"absolute", inset:0, zIndex:0, pointerEvents:"none" }}
        >
          {/* Upper radial glow */}
          <div style={{
            position:"absolute", top:"-8%", left:"50%", transform:"translateX(-50%)",
            width:"72%", height:"60%",
            background:`radial-gradient(ellipse, ${theme.glow} 0%, transparent 68%)`,
          }} />
          {/* Bottom accent glow */}
          <div style={{
            position:"absolute", bottom:"8%", left:"25%",
            width:"50%", height:"40%",
            background:`radial-gradient(ellipse, ${theme.glowSoft} 0%, transparent 72%)`,
          }} />
        </motion.div>
      </AnimatePresence>

      {/* Floating particles (ice crystals / bubbles per category) */}
      <div aria-hidden style={{ position:"absolute", inset:0, overflow:"hidden", pointerEvents:"none", zIndex:1 }}>
        {PARTICLES.map(p => (
          <div key={p.id} style={{
            position:"absolute",
            left: `${p.left}%`, bottom:"-16px",
            width:`${p.size}px`, height:`${p.size}px`,
            borderRadius:"50%",
            background: theme.particle,
            opacity: p.op,
            animation:`sc-rise ${p.dur}s ${p.delay}s linear infinite`,
          }} />
        ))}
      </div>

      {/* Subtle grid texture */}
      <svg aria-hidden style={{ position:"absolute",inset:0,width:"100%",height:"100%",opacity:0.018,pointerEvents:"none",zIndex:1 }}>
        <defs><pattern id="scg" width="52" height="52" patternUnits="userSpaceOnUse">
          <path d="M 52 0 L 0 0 0 52" fill="none" stroke="white" strokeWidth="0.4"/>
        </pattern></defs>
        <rect width="100%" height="100%" fill="url(#scg)" />
      </svg>

      {/* ══ HERO ══ */}
      <section
        data-testid="hero-section"
        style={{
          position:"relative", zIndex:5,
          minHeight:`calc(100vh - 112px)`,
          display:"flex", flexDirection:"column",
          alignItems:"center",
          padding: narrow ? "16px 16px 24px" : "20px 40px 28px",
          gap: narrow ? 14 : 18,
        }}
      >

        {/* ── PRODUCT IMAGE — main protagonist ── */}
        <div style={{
          flex:1, display:"flex", alignItems:"center", justifyContent:"center",
          position:"relative", width:"100%",
          minHeight: narrow ? 200 : 280,
        }}>
          {/* Ambient glow plate behind image */}
          <div aria-hidden style={{
            position:"absolute",
            width: narrow ? "65%" : "42vw",
            aspectRatio:"1",
            borderRadius:"50%",
            background:`radial-gradient(ellipse, ${theme.accent}22 0%, transparent 72%)`,
            pointerEvents:"none",
          }} />

          {/* Entry / exit wrapper → img floats independently */}
          <AnimatePresence mode="wait">
            <motion.div
              key={product.id + "-wrap"}
              initial={{ opacity:0, scale:0.84, y:40 }}
              animate={{ opacity:1, scale:1, y:0 }}
              exit={{ opacity:0, scale:0.92, y:-28 }}
              transition={{ duration:0.68, ease }}
              style={{ display:"flex", alignItems:"center", justifyContent:"center", position:"relative", zIndex:2 }}
            >
              <motion.img
                src={product.img}
                alt={product.label}
                animate={{ y:[-7, 7, -7] }}
                transition={{ duration:4.8, repeat:Infinity, ease:"easeInOut" }}
                style={{
                  maxWidth:  narrow ? "84vw" : "min(48vw, 540px)",
                  maxHeight: narrow ? "34vh" : "min(52vh, 500px)",
                  objectFit:"contain",
                  filter:`drop-shadow(0 52px 88px ${theme.accent}44) drop-shadow(0 18px 44px rgba(0,0,0,0.55))`,
                }}
              />
            </motion.div>
          </AnimatePresence>

          {/* ← Prev */}
          <motion.button onClick={prev} aria-label="Anterior producto"
            whileHover={{ scale:1.14, x:-4 }} whileTap={{ scale:0.94 }}
            style={{
              position:"absolute", left: narrow ? 0 : "3%", top:"50%", transform:"translateY(-50%)",
              width:40, height:40, borderRadius:"50%", zIndex:10, cursor:"pointer",
              background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.14)",
              display:"flex", alignItems:"center", justifyContent:"center",
              color:"rgba(255,255,255,0.72)", backdropFilter:"blur(8px)",
            }}
          ><ChevronLeft size={18} /></motion.button>

          {/* Next → */}
          <motion.button onClick={next} aria-label="Siguiente producto"
            whileHover={{ scale:1.14, x:4 }} whileTap={{ scale:0.94 }}
            style={{
              position:"absolute", right: narrow ? 0 : "3%", top:"50%", transform:"translateY(-50%)",
              width:40, height:40, borderRadius:"50%", zIndex:10, cursor:"pointer",
              background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.14)",
              display:"flex", alignItems:"center", justifyContent:"center",
              color:"rgba(255,255,255,0.72)", backdropFilter:"blur(8px)",
            }}
          ><ChevronRight size={18} /></motion.button>
        </div>

        {/* ── HORIZONTAL CAROUSEL — all products ── */}
        <div style={{ width:"100%", maxWidth:1040 }}>
          {/* Header row: label + progress dots */}
          <div style={{
            display:"flex", alignItems:"center", justifyContent:"space-between",
            padding:"0 4px", marginBottom:8,
          }}>
            <p style={{
              fontSize:10, fontWeight:700, letterSpacing:"0.16em", textTransform:"uppercase",
              color:`${theme.accent}80`, margin:0,
            }}>{theme.label} · {products.length} modelos</p>
            <div style={{ display:"flex", gap:5, alignItems:"center" }}>
              {products.map((_, i) => (
                <motion.div key={i}
                  animate={{ width: i===activeIdx ? 18 : 5, background: i===activeIdx ? theme.accent : "rgba(255,255,255,0.22)" }}
                  transition={{ type:"spring", stiffness:420, damping:38 }}
                  onClick={() => goTo(i)}
                  style={{ height:3, borderRadius:2, cursor:"pointer" }}
                />
              ))}
            </div>
          </div>

          {/* Card row */}
          <div ref={stripRef} style={{
            display:"flex", gap: narrow ? 8 : 10, overflowX:"auto", scrollbarWidth:"none",
            padding:"4px 0 6px",
          }}>
            {products.map((p, i) => {
              const active = i === activeIdx;
              return (
                <motion.div
                  key={p.id}
                  data-car-id={p.id}
                  onClick={() => goTo(i)}
                  animate={{ scale: active ? 1.18 : 1, opacity: active ? 1 : 0.50 }}
                  whileHover={{ opacity: active ? 1 : 0.82, scale: active ? 1.18 : 1.07 }}
                  transition={{ type:"spring", stiffness:360, damping:30 }}
                  style={{
                    flexShrink:0,
                    width:  narrow ? 70 : 86,
                    height: narrow ? 90 : 106,
                    borderRadius:12, cursor:"pointer",
                    background: active ? `${theme.accent}1c` : "rgba(255,255,255,0.04)",
                    border: active ? `1.5px solid ${theme.accent}` : "1px solid rgba(255,255,255,0.08)",
                    boxShadow: active ? `0 0 24px ${theme.accent}44, 0 0 0 3px ${theme.accent}14` : "none",
                    display:"flex", flexDirection:"column",
                    alignItems:"center", padding:"6px 4px 4px",
                    overflow:"hidden", position:"relative",
                    transition:"border-color 0.3s ease, box-shadow 0.3s ease",
                  }}
                >
                  <img src={p.img} alt={p.name} loading="lazy" style={{
                    width:"100%", flex:1, objectFit:"contain",
                    filter: active ? "brightness(1.06)" : "brightness(0.50) saturate(0.38)",
                    transition:"filter 0.42s ease",
                  }} />
                  <p style={{
                    fontSize:7, fontWeight:700, letterSpacing:"0.08em", textTransform:"uppercase",
                    margin:"3px 0 0",
                    color: active ? theme.accent : "rgba(255,255,255,0.30)",
                    transition:"color 0.35s ease",
                  }}>{p.name}</p>
                  {active && (
                    <div style={{
                      position:"absolute", bottom:0, left:0, right:0, height:2,
                      background:`linear-gradient(90deg,transparent,${theme.accent},transparent)`,
                    }} />
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* ── PRODUCT INFO + CTA ── */}
        <AnimatePresence mode="wait">
          <motion.div
            key={product.id + "-info"}
            initial={{ opacity:0, y:22 }}
            animate={{ opacity:1, y:0 }}
            exit={{ opacity:0, y:-14 }}
            transition={{ duration:0.48, ease }}
            style={{
              width:"100%", maxWidth:720,
              background:"rgba(255,255,255,0.06)",
              backdropFilter:"blur(24px)", WebkitBackdropFilter:"blur(24px)",
              border:"1px solid rgba(255,255,255,0.10)",
              borderRadius:20,
              padding: narrow ? "18px 20px" : "20px 32px",
              display:"flex",
              flexDirection: narrow ? "column" : "row",
              alignItems: narrow ? "flex-start" : "center",
              gap:20,
            }}
          >
            {/* Name + specs */}
            <div style={{ flex:1, display:"flex", flexDirection:"column", gap:10 }}>
              {/* Badge */}
              <span style={{
                display:"inline-block", alignSelf:"flex-start",
                padding:"3px 12px", borderRadius:20,
                fontSize:9.5, fontWeight:700, letterSpacing:"0.12em", textTransform:"uppercase",
                background:`${theme.accent}18`, border:`1px solid ${theme.accent}44`,
                color:theme.accent,
              }}>{product.badge}</span>

              {/* Product name */}
              <h2 style={{
                fontSize: narrow ? "clamp(1.3rem,5vw,1.8rem)" : "clamp(1.5rem,2.8vw,2.1rem)",
                fontWeight:900, margin:0, color:"#fff",
                letterSpacing:"-0.025em", lineHeight:1.0,
              }}>{product.label}</h2>

              {product.capacidad && (
                <p style={{ fontSize:13.5, fontWeight:700, color:theme.accent, margin:0 }}>
                  {product.capacidad}
                </p>
              )}

              {/* Feature bullets */}
              <div style={{ display:"flex", flexDirection:"column", gap:7 }}>
                {product.spec.split(" · ").slice(0, 4).map((s, i) => (
                  <div key={i} style={{ display:"flex", alignItems:"center", gap:10 }}>
                    <div style={{
                      width:18, height:18, borderRadius:"50%", flexShrink:0,
                      background:`${theme.accent}1a`, border:`1px solid ${theme.accent}55`,
                      display:"flex", alignItems:"center", justifyContent:"center",
                    }}>
                      <div style={{ width:5, height:5, borderRadius:"50%", background:theme.accent }} />
                    </div>
                    <span style={{ fontSize: narrow ? 12.5 : 13.5, color:"rgba(255,255,255,0.72)", lineHeight:1.4 }}>{s}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Buttons */}
            <div style={{
              display:"flex", flexDirection:"column", gap:10,
              width: narrow ? "100%" : 195, flexShrink:0,
            }}>
              <Link to={`/producto/${product.id}`} style={{ textDecoration:"none" }}>
                <motion.button
                  data-testid="hero-cta-products"
                  whileHover={{ scale:1.04, y:-2, boxShadow:`0 10px 32px ${theme.accent}55` }}
                  whileTap={{ scale:0.97 }}
                  style={{
                    width:"100%", padding:"13px 0", borderRadius:50,
                    border:"none", cursor:"pointer",
                    background: theme.accent,
                    color:"#fff", fontSize:13.5, fontWeight:700, letterSpacing:"0.04em",
                    boxShadow:`0 5px 22px ${theme.accent}44`,
                  }}
                >Ver más información</motion.button>
              </Link>
              <a href={waUrl} target="_blank" rel="noopener noreferrer" style={{ textDecoration:"none" }}>
                <motion.button
                  data-testid="hero-cta-whatsapp"
                  whileHover={{ scale:1.04, y:-2 }} whileTap={{ scale:0.97 }}
                  style={{
                    width:"100%", padding:"12px 0", borderRadius:50, cursor:"pointer",
                    background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.18)",
                    color:"rgba(255,255,255,0.82)", fontSize:13, fontWeight:600,
                    backdropFilter:"blur(8px)", letterSpacing:"0.04em",
                  }}
                >Solicitar cotización</motion.button>
              </a>
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* CSS animations */}
      <style>{`
        @keyframes sc-rise {
          0%   { transform:translateY(0) scale(1); opacity:0; }
          8%   { opacity:1; }
          92%  { opacity:0.5; }
          100% { transform:translateY(-108vh) scale(0.3); opacity:0; }
        }
      `}</style>
    </div>
  );
};

export default HomeShowcase;
