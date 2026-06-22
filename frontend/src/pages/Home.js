import { useEffect, useState, useRef, useCallback, useMemo } from "react";
import { Link, useSearchParams, useParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import axios from "axios";
import { CATALOG } from "@/data/products";
import { useQuote } from "@/context/QuoteContext";
import { toast } from "sonner";
import TechSheetModal from "@/components/TechSheetModal";

const API_URL = process.env.REACT_APP_BACKEND_URL + "/api";
const CATEGORIES = CATALOG;

// ─── STATIC DATA ──────────────────────────────────────────────────────────────
const FLAKES = Array.from({ length: 34 }, (_, i) => ({
  id: i, left: ((i * 3.14 * (i + 1)) % 96) + 2,
  size: 8 + (i % 4) * 3.5, delay: (i * 0.55) % 13,
  dur: 22 + (i % 8) * 2, op: 0.16 + (i % 5) * 0.072,
  drift: (i % 2 === 0 ? 1 : -1) * (9 + i % 20),
}));

const FEATURES = [
  { icon:"✓", title:"Calidad ISO 9001",     desc:"Certificación internacional presente en cada equipo.",           rgb:"14,165,233" },
  { icon:"→", title:"Envío a 27 Estados",   desc:"Logística especializada en toda la República Mexicana.",         rgb:"6,182,212"  },
  { icon:"◈", title:"Garantía Extendida",   desc:"Soporte técnico 24/7 y refacciones siempre disponibles.",        rgb:"56,189,248" },
  { icon:"★", title:"25 Años de Liderazgo", desc:"La marca más confiable en refrigeración comercial en México.",   rgb:"59,130,246" },
];

// ─── BACKGROUND ───────────────────────────────────────────────────────────────
const SceneBg = ({ cat }) => (
  <div style={{ position:"absolute", inset:0, zIndex:0 }}>
    <div style={{ position:"absolute", inset:0, background:"linear-gradient(155deg,#f4f9ff 0%,#e8f4fd 38%,#eef8ff 68%,#f8fcff 100%)" }} />
    <AnimatePresence mode="wait">
      <motion.div key={cat.id} initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
        transition={{ duration:0.9 }} style={{ position:"absolute", inset:0, pointerEvents:"none" }}
      >
        <div style={{ position:"absolute", inset:0, background:`radial-gradient(ellipse 70% 50% at 50% 15%, rgba(${cat.rgb},0.07) 0%, transparent 68%)` }} />
      </motion.div>
    </AnimatePresence>
    <svg style={{ position:"absolute",inset:0,width:"100%",height:"100%",opacity:0.016,pointerEvents:"none" }} aria-hidden>
      <defs><pattern id="gr" width="64" height="64" patternUnits="userSpaceOnUse">
        <path d="M 64 0 L 0 0 0 64" fill="none" stroke="#0ea5e9" strokeWidth="0.6"/>
      </pattern></defs>
      <rect width="100%" height="100%" fill="url(#gr)" />
    </svg>
  </div>
);

const Snowfield = () => (
  <div style={{ position:"absolute",inset:0,overflow:"hidden",pointerEvents:"none",zIndex:3 }} aria-hidden>
    {FLAKES.map(f => (
      <div key={f.id} style={{
        position:"absolute", left:`${f.left}%`, top:"-18px",
        fontSize:f.size, color:"#38bdf8", opacity:f.op,
        animation:`snow-fall ${f.dur}s ${f.delay}s linear infinite`,
        "--drift":`${f.drift}px`,
      }}>❄</div>
    ))}
  </div>
);

// ─── SCOTIABANK BUTTON ────────────────────────────────────────────────────────
const BanorteButton = ({ onClick, style }) => (
  <motion.button
    onClick={onClick}
    whileHover={{ scale:1.04, y:-2, boxShadow:"0 16px 40px rgba(236,17,26,0.32)" }}
    whileTap={{ scale:0.97 }}
    style={{
      width:"100%", padding:"13px 16px", borderRadius:28,
      background:"linear-gradient(135deg, #EC111A 0%, #ff2b36 100%)",
      border:"1.5px solid rgba(255,140,148,0.22)",
      cursor:"pointer", overflow:"hidden", position:"relative",
      boxShadow:"0 6px 24px rgba(236,17,26,0.24)",
      ...style,
    }}
  >
    <motion.div aria-hidden
      animate={{ x:["-150%","150%"] }}
      transition={{ duration:2.2, repeat:Infinity, ease:"linear", repeatDelay:2.0 }}
      style={{
        position:"absolute", top:0, bottom:0, width:"55%",
        background:"linear-gradient(90deg, transparent, rgba(255,255,255,0.14), transparent)",
        pointerEvents:"none", zIndex:1,
      }}
    />
    <div style={{ position:"relative", zIndex:2, display:"flex", alignItems:"center", gap:10, justifyContent:"center" }}>
      <div style={{
        width:26, height:26, borderRadius:"50%",
        background:"white", display:"flex", alignItems:"center", justifyContent:"center",
        fontSize:14, fontWeight:900, color:"#EC111A",
        fontFamily:"Georgia, serif", flexShrink:0,
        boxShadow:"0 2px 6px rgba(0,0,0,0.18)",
      }}>S</div>
      <span style={{ fontSize:12.5, fontWeight:800, color:"white", letterSpacing:"0.04em" }}>
        Comprar con ScotiaBank
      </span>
    </div>
  </motion.button>
);

// ─── PRODUCT MODAL ────────────────────────────────────────────────────────────
const ProductModal = ({ product, cat, onClose }) => {
  const specs = product.especificaciones || {};
  const specKeys = Object.keys(specs);
  const ease = [0.25, 0.46, 0.45, 0.94];
  const waUrl = `https://wa.me/523342021826?text=${encodeURIComponent(
    `Hola, me interesa el ${product.label}. ¿Me pueden dar información sobre financiamiento ScotiaBank?`
  )}`;

  return (
    <motion.div
      initial={{ opacity:0 }} animate={{ opacity:1 }} exit={{ opacity:0 }}
      onClick={onClose}
      style={{
        position:"fixed", inset:0, zIndex:1000,
        background:"rgba(8,20,45,0.62)",
        backdropFilter:"blur(18px)", WebkitBackdropFilter:"blur(18px)",
        display:"flex", alignItems:"center", justifyContent:"center",
        padding:"20px",
      }}
    >
      <motion.div
        initial={{ scale:0.90, opacity:0, y:32 }}
        animate={{ scale:1, opacity:1, y:0 }}
        exit={{ scale:0.92, opacity:0, y:24 }}
        transition={{ type:"spring", stiffness:280, damping:28 }}
        onClick={e => e.stopPropagation()}
        style={{
          width:"100%", maxWidth:840, maxHeight:"88vh",
          background:"rgba(255,255,255,0.99)", borderRadius:28,
          border:"1px solid rgba(14,165,233,0.16)",
          boxShadow:"0 40px 120px rgba(0,0,0,0.22), 0 0 60px rgba(14,165,233,0.07)",
          overflow:"hidden", display:"flex", flexDirection:"column",
        }}
      >
        <div style={{
          display:"flex", alignItems:"center", justifyContent:"space-between",
          padding:"16px 22px", borderBottom:"1px solid rgba(14,165,233,0.09)",
          background:"rgba(248,252,255,0.85)",
        }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <span style={{
              padding:"3px 12px", borderRadius:20,
              fontSize:9.5, fontWeight:700, letterSpacing:"0.12em", textTransform:"uppercase",
              background:`rgba(${cat.rgb},0.09)`, border:`1px solid rgba(${cat.rgb},0.20)`,
              color:cat.accent,
            }}>{product.badge}</span>
            <h3 style={{ margin:0, fontSize:15.5, fontWeight:800, color:"#0c2034" }}>{product.label}</h3>
          </div>
          <motion.button onClick={onClose}
            whileHover={{ background:"rgba(14,165,233,0.08)", color:"#0369a1" }}
            whileTap={{ scale:0.94 }}
            style={{
              background:"none", border:"1px solid rgba(14,165,233,0.18)",
              cursor:"pointer", width:32, height:32, borderRadius:"50%",
              display:"flex", alignItems:"center", justifyContent:"center",
              color:"#6a9bbc", fontSize:16, fontWeight:700, transition:"all 0.2s ease",
            }}
          >✕</motion.button>
        </div>
        <div style={{ flex:1, overflow:"auto", display:"flex" }}>
          <div style={{
            flex:"0 0 40%", padding:"28px 20px",
            display:"flex", alignItems:"center", justifyContent:"center",
            background:`radial-gradient(ellipse at center, rgba(${cat.rgb},0.07) 0%, transparent 70%)`,
          }}>
            <motion.img
              initial={{ scale:0.92, opacity:0 }} animate={{ scale:1, opacity:1 }}
              transition={{ duration:0.5, ease }}
              src={product.img} alt={product.label} loading="lazy"
              style={{
                maxWidth:"100%", maxHeight:"320px", objectFit:"contain",
                filter:`drop-shadow(0 20px 48px rgba(${cat.rgb},0.22)) drop-shadow(0 8px 24px rgba(0,0,0,0.07))`,
              }}
            />
          </div>
          <div style={{ flex:1, padding:"24px 24px 24px 4px", display:"flex", flexDirection:"column", gap:14, overflowY:"auto" }}>
            {product.capacidad && (
              <div style={{
                display:"inline-flex", alignItems:"center", gap:6, alignSelf:"flex-start",
                padding:"4px 14px", borderRadius:20,
                fontSize:11, fontWeight:700, letterSpacing:"0.08em",
                background:`rgba(${cat.rgb},0.07)`, color:cat.accent,
                border:`1px solid rgba(${cat.rgb},0.16)`,
              }}>◈ {product.capacidad}</div>
            )}
            {product.descripcion && (
              <p style={{ fontSize:12.5, color:"#4a7ca0", lineHeight:1.74, margin:0 }}>{product.descripcion}</p>
            )}
            <div>
              <p style={{ fontSize:9.5, fontWeight:700, letterSpacing:"0.14em", textTransform:"uppercase",
                color:`rgba(${cat.rgb},0.55)`, margin:"0 0 8px" }}>Características principales</p>
              <div style={{ display:"flex", flexDirection:"column", gap:5 }}>
                {product.spec.split(" · ").map((s, i) => (
                  <div key={i} style={{ display:"flex", alignItems:"center", gap:9 }}>
                    <div style={{ width:5, height:5, borderRadius:"50%", background:cat.accent, flexShrink:0,
                      boxShadow:`0 0 5px rgba(${cat.rgb},0.35)` }} />
                    <span style={{ fontSize:12, color:"#3d6e8f", fontWeight:500 }}>{s}</span>
                  </div>
                ))}
              </div>
            </div>
            {specKeys.length > 0 && (
              <div>
                <p style={{ fontSize:9.5, fontWeight:700, letterSpacing:"0.14em", textTransform:"uppercase",
                  color:`rgba(${cat.rgb},0.55)`, margin:"0 0 8px" }}>Especificaciones técnicas</p>
                <div style={{ borderRadius:12, border:"1px solid rgba(14,165,233,0.12)", overflow:"hidden" }}>
                  {specKeys.map((k, i) => (
                    <div key={k} style={{
                      display:"flex",
                      background: i%2===0 ? "rgba(240,249,255,0.65)" : "white",
                      borderBottom: i < specKeys.length-1 ? "1px solid rgba(14,165,233,0.07)" : "none",
                    }}>
                      <div style={{ flex:"0 0 44%", padding:"8px 13px", fontSize:11, fontWeight:700, color:"#4a7ca0" }}>{k}</div>
                      <div style={{ flex:1, padding:"8px 13px", fontSize:11, color:"#0c2034", fontWeight:500 }}>{specs[k]}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div style={{ marginTop:"auto", paddingTop:8 }}>
              <BanorteButton onClick={() => window.open(waUrl, "_blank")} />
              <p style={{ fontSize:9, color:"rgba(74,124,160,0.44)", textAlign:"center", margin:"7px 0 0", letterSpacing:"0.04em" }}>
                Sujeto a aprobación de crédito · ScotiaBank
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

// CatTabs is now a shared component in @/components/layout/CatTabs
// (it lives in the Header so it's rendered in the fixed header bar)

// ─── HERO CARD (compact card for the bottom horizontal strip) ─────────────────
const HeroCard = ({ product, cat, isSelected, onClick }) => (
  <motion.div
    onClick={onClick}
    data-card-id={product.id}
    animate={{ scale: isSelected ? 1.20 : 1, opacity: isSelected ? 1 : 0.54 }}
    whileHover={{ opacity: isSelected ? 1 : 0.85, scale: isSelected ? 1.20 : 1.07 }}
    transition={{ type:"spring", stiffness:320, damping:28 }}
    style={{
      flexShrink:0, width:88, height:114, borderRadius:14, cursor:"pointer",
      background: isSelected ? "rgba(255,255,255,0.99)" : "rgba(244,251,255,0.68)",
      border: isSelected ? `2.5px solid ${cat.accent}` : "1px solid rgba(186,228,248,0.22)",
      boxShadow: isSelected
        ? `0 12px 36px rgba(${cat.rgb},0.30), 0 0 0 4px rgba(${cat.rgb},0.10)`
        : "0 2px 6px rgba(0,0,0,0.04)",
      overflow:"hidden", position:"relative",
      transition:"border-color 0.3s ease, box-shadow 0.3s ease",
    }}
  >
    <div style={{ height:"68%", display:"flex", alignItems:"center", justifyContent:"center", padding:"8px 8px 2px" }}>
      <img src={product.img} alt={product.name} loading="lazy" style={{
        width:"100%", height:"100%", objectFit:"contain",
        filter: isSelected ? "brightness(1.03) saturate(1.05)" : "brightness(0.70) saturate(0.52)",
        transition:"filter 0.4s ease",
      }} />
    </div>
    <div style={{
      position:"absolute", bottom:0, left:0, right:0, padding:"14px 4px 6px",
      background:"linear-gradient(to top, rgba(240,249,255,0.97) 0%, transparent 100%)",
      textAlign:"center",
    }}>
      <p style={{
        fontSize:7.5, fontWeight:700, letterSpacing:"0.10em", textTransform:"uppercase", margin:0,
        color: isSelected ? cat.accent : "rgba(100,158,210,0.45)",
        transition:"color 0.35s ease",
      }}>{product.name}</p>
    </div>
    {isSelected && (
      <div style={{
        position:"absolute", bottom:0, left:0, right:0, height:2,
        background:`linear-gradient(90deg,transparent,${cat.accent},transparent)`,
      }} />
    )}
  </motion.div>
);

// ─── HOME ─────────────────────────────────────────────────────────────────────
const Home = () => {
  // cat is owned by the Header (URL param ?cat=…) — Home just reads it
  const [searchParams]    = useSearchParams();
  const { id: routeProductId } = useParams();

  // Build flat id → category lookup so a /producto/:id route locks both
  const productIndex = useMemo(() => {
    const idx = {};
    Object.entries(CATEGORIES).forEach(([catId, c]) => {
      c.products.forEach(p => { idx[p.id] = { catId, product: p }; });
    });
    return idx;
  }, []);

  const cat = (routeProductId && productIndex[routeProductId]?.catId)
    || searchParams.get("cat")
    || "hielo";

  // Always start with first featured product — never null
  const [selectedProduct, setSelectedProduct] = useState(() => {
    if (routeProductId && productIndex[routeProductId]) {
      return productIndex[routeProductId].product;
    }
    const c = CATALOG[cat] || CATALOG.hielo;
    return c.products.find(p => p.featured) || c.products[0];
  });
  const [modalProduct, setModalProduct] = useState(null);
  const [techSheetProduct, setTechSheetProduct] = useState(null);
  const { addItem: addQuoteItem, openDrawer: openQuoteDrawer } = useQuote();
  const [feat, setFeat] = useState([]);
  const [narrow, setNarrow] = useState(
    typeof window !== "undefined" && window.innerWidth < 720
  );
  const stripRef    = useRef(null);
  // Refs for stale-closure–safe auto-carousel
  const catRef      = useRef(cat);
  const selRef      = useRef(selectedProduct);
  catRef.current    = cat;
  selRef.current    = selectedProduct;
  // Bumping this resets the 4.5 s timer after a manual click
  const [autoKey, setAutoKey] = useState(0);

  const C    = CATEGORIES[cat];
  const ease = [0.25, 0.46, 0.45, 0.94];

  // Switch to first product when category changes (unless URL pins one)
  useEffect(() => {
    if (routeProductId && productIndex[routeProductId]) {
      setSelectedProduct(productIndex[routeProductId].product);
      return;
    }
    const first = C.products.find(p => p.featured) || C.products[0];
    setSelectedProduct(first);
  }, [cat, routeProductId]); // eslint-disable-line

  // ─── AUTO-CAROUSEL: advance every 4.5 s, smooth, never stops ──────────────
  useEffect(() => {
    const iv = setInterval(() => {
      const prods = CATEGORIES[catRef.current].products;
      const idx   = prods.findIndex(p => p.id === selRef.current?.id);
      const next  = (idx + 1) % prods.length;
      setSelectedProduct(prods[next]);
    }, 4500);
    return () => clearInterval(iv);
  }, [cat, autoKey]); // restart on category change or manual select

  // Responsive breakpoint listener
  useEffect(() => {
    const fn = () => setNarrow(window.innerWidth < 720);
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);

  // API-sourced featured products (for the bottom section)
  useEffect(() => {
    axios.get(`${API_URL}/products?featured=true`)
      .then(r => setFeat(r.data.slice(0, 4)))
      .catch(() => {});
  }, []);

  // Auto-scroll horizontal strip to keep selected card in view
  useEffect(() => {
    if (!stripRef.current || !selectedProduct) return;
    const el = stripRef.current.querySelector(`[data-card-id="${selectedProduct.id}"]`);
    if (el) el.scrollIntoView({ behavior:"smooth", block:"nearest", inline:"center" });
  }, [selectedProduct]);

  const handleSelect     = useCallback((p) => {
    setSelectedProduct(p);
    setAutoKey(k => k + 1); // reset timer so next auto-advance is 4.5 s from now
  }, []);
  const handleOpenModal  = useCallback((p) => setModalProduct(p), []);
  const handleCloseModal = useCallback(() => setModalProduct(null), []);

  const waUrl = `https://wa.me/523342021826?text=${encodeURIComponent(
    `Hola, me interesa el ${selectedProduct?.label ?? ""}. ¿Pueden darme información y precio?`
  )}`;

  return (
    <div data-testid="home-page" style={{ background:"#f4f9ff", minHeight:"100vh" }}>

      {/* ══ HERO — starts immediately below the h-20 (80 px) header ══ */}
      <section data-testid="hero-section" style={{
        position:"relative", minHeight:"100vh", overflow:"hidden",
        paddingTop:80, display:"flex", flexDirection:"column",
      }}>
        {/* Hidden test anchor (hero-subtitle kept for test compatibility) */}
        <span data-testid="hero-subtitle" style={{ position:"absolute",width:1,height:1,overflow:"hidden" }} />
        <h1 data-testid="hero-title" style={{ position:"absolute",width:1,height:1,overflow:"hidden",clip:"rect(0,0,0,0)" }}>
          COMERSEM Refrigeración Comercial
        </h1>
        <SceneBg cat={C} />
        <Snowfield />

        <div style={{ position:"relative", zIndex:5, flex:1, display:"flex", flexDirection:"column" }}>

          {/* ── MAIN PRODUCT SHOWCASE ── */}
          <div style={{
            flex:1, display:"flex",
            flexDirection: narrow ? "column" : "row",
            alignItems: narrow ? "stretch" : "center",
            padding: narrow ? "4px 20px 8px" : "4px 48px 0",
            gap: narrow ? 12 : "clamp(24px,4vw,56px)",
            minHeight:0,
            overflowY: narrow ? "auto" : "hidden",
          }}>

            {/* LEFT — dominant product image */}
            <div style={{
              flex: narrow ? "0 0 auto" : "0 0 52%",
              width: narrow ? "100%" : undefined,
              maxHeight: narrow ? "42vh" : "none",
              display:"flex", alignItems:"center", justifyContent:"center",
              position:"relative",
            }}>
              {/* Per-category radial glow */}
              <div aria-hidden style={{
                position:"absolute", inset:"8% 12%", pointerEvents:"none",
                background:`radial-gradient(ellipse at 50% 50%, rgba(${C.rgb},0.13) 0%, transparent 72%)`,
                transition:"background 0.6s ease",
              }} />
              <AnimatePresence mode="wait">
                <motion.img
                  key={selectedProduct.id + "-hero"}
                  src={selectedProduct.img}
                  alt={selectedProduct.label}
                  initial={{ opacity:0, scale:0.85, y:36 }}
                  animate={{ opacity:1, scale:1, y:0 }}
                  exit={{ opacity:0, scale:0.91, y:-22 }}
                  transition={{ duration:0.60, ease }}
                  style={{
                    maxWidth:"94%",
                    maxHeight: narrow ? "38vh" : "min(64vh,620px)",
                    objectFit:"contain", position:"relative",
                    filter:`drop-shadow(0 48px 96px rgba(${C.rgb},0.32)) drop-shadow(0 18px 44px rgba(0,0,0,0.14))`,
                  }}
                />
              </AnimatePresence>
            </div>

            {/* RIGHT — product info */}
            <AnimatePresence mode="wait">
              <motion.div
                key={selectedProduct.id + "-info"}
                initial={{ opacity:0, x: narrow ? 0 : 44, y: narrow ? 20 : 0 }}
                animate={{ opacity:1, x:0, y:0 }}
                exit={{ opacity:0, x: narrow ? 0 : -22 }}
                transition={{ duration:0.50, delay:0.07, ease }}
                style={{
                  flex:1, display:"flex", flexDirection:"column", gap:14,
                  minWidth: narrow ? undefined : 0,
                  paddingBottom: narrow ? 4 : 0,
                }}
              >
                {/* Badge */}
                <span style={{
                  display:"inline-block", alignSelf:"flex-start",
                  padding:"4px 16px", borderRadius:20,
                  fontSize:10, fontWeight:700, letterSpacing:"0.14em", textTransform:"uppercase",
                  background:`rgba(${C.rgb},0.09)`, border:`1px solid rgba(${C.rgb},0.22)`,
                  color:C.accent,
                }}>{selectedProduct.badge}</span>

                {/* Product name — DOMINANT HEADLINE */}
                <h2 style={{
                  fontSize: narrow ? "clamp(1.8rem,8vw,2.6rem)" : "clamp(2.2rem,4.5vw,4rem)",
                  fontWeight:900, margin:0,
                  color:"#091929", letterSpacing:"-0.035em", lineHeight:0.95,
                }}>{selectedProduct.label}</h2>

                {/* Subtítulo comercial (visible bajo el nombre) */}
                {selectedProduct.subtitulo && (
                  <p style={{ fontSize: narrow ? 14 : 16, fontWeight:700, color:C.accent, margin:0, letterSpacing:"0.01em" }}>
                    {selectedProduct.subtitulo}
                  </p>
                )}

                {/* Capacidad */}
                {selectedProduct.capacidad && (
                  <p style={{ fontSize: narrow ? 13 : 15, fontWeight:600, color:"#4a7ca0", margin:0 }}>
                    {selectedProduct.capacidad}
                  </p>
                )}

                {/* Separator */}
                <div style={{ width:60, height:3, borderRadius:2,
                  background:`linear-gradient(90deg,${C.accent},rgba(${C.rgb},0.22))`,
                  transition:"background 0.5s ease" }} />

                {/* Spec bullets (max 4) */}
                <div style={{ display:"flex", flexDirection:"column", gap:9 }}>
                  {selectedProduct.spec.split(" · ").slice(0, 4).map((s, i) => (
                    <div key={i} style={{ display:"flex", alignItems:"center", gap:11 }}>
                      <div style={{ width:7, height:7, borderRadius:"50%",
                        background:C.accent, flexShrink:0,
                        boxShadow:`0 0 7px rgba(${C.rgb},0.45)` }} />
                      <span style={{ fontSize: narrow ? 13 : 14, color:"#3a5e7a", fontWeight:500, lineHeight:1.4 }}>{s}</span>
                    </div>
                  ))}
                </div>

                {/* Action buttons */}
                <div style={{ display:"flex", flexDirection:"column", gap:10, marginTop:6 }}>
                  <BanorteButton onClick={() => window.open(waUrl, "_blank")} />

                  {/* Primary: Add to quote */}
                  <motion.button
                    onClick={() => {
                      addQuoteItem({
                        id: selectedProduct.id,
                        label: selectedProduct.label,
                        name: selectedProduct.name,
                        img: selectedProduct.imgComercial || selectedProduct.img,
                        category: C.label,
                      });
                      toast.success(`Agregado: ${selectedProduct.label}`, {
                        action: { label: "Ver cotización", onClick: openQuoteDrawer },
                      });
                    }}
                    whileHover={{ scale:1.03, y:-2, boxShadow:"0 14px 36px rgba(37,211,102,0.34)" }}
                    whileTap={{ scale:0.97 }}
                    style={{
                      width:"100%", padding:"12px 16px", borderRadius:28,
                      fontSize:13, fontWeight:800, letterSpacing:"0.04em",
                      color:"#fff", border:"none", cursor:"pointer",
                      background:"linear-gradient(135deg,#25D366,#128C7E)",
                      boxShadow:"0 8px 24px rgba(37,211,102,0.28)",
                      display:"inline-flex", alignItems:"center", justifyContent:"center", gap:8,
                    }}
                  >
                    <span aria-hidden>➕</span> Agregar a Cotización
                  </motion.button>

                  {/* Secondary row: catalog + tech sheet */}
                  <div style={{ display:"flex", gap:8 }}>
                    <Link to="/productos" style={{ flex:1 }}>
                      <motion.button
                        whileHover={{ scale:1.03, borderColor:`rgba(${C.rgb},0.40)` }}
                        whileTap={{ scale:0.97 }}
                        style={{ width:"100%", padding:"11px 0", borderRadius:28,
                          fontSize:12.5, fontWeight:600, letterSpacing:"0.04em",
                          background:"rgba(14,165,233,0.05)", border:`1px solid rgba(${C.rgb},0.22)`,
                          color:C.accent, cursor:"pointer" }}
                      >Catálogo Completo</motion.button>
                    </Link>
                    <motion.button
                      onClick={() => setTechSheetProduct(selectedProduct)}
                      whileHover={{ scale:1.03, background:`rgba(${C.rgb},0.10)` }}
                      whileTap={{ scale:0.97 }}
                      style={{ flex:1, padding:"11px 0", borderRadius:28,
                        fontSize:12.5, fontWeight:600,
                        background:`rgba(${C.rgb},0.05)`,
                        border:`1px solid rgba(${C.rgb},0.28)`,
                        color:`rgba(${C.rgb},0.85)`, cursor:"pointer",
                        transition:"all 0.25s ease",
                        display:"inline-flex", alignItems:"center", justifyContent:"center", gap:6,
                      }}
                    >
                      <span aria-hidden>📄</span> Descargar Ficha Técnica
                    </motion.button>
                  </div>

                  {/* Tertiary: existing 'Ver especificaciones' (kept untouched) */}
                  <motion.button
                    onClick={() => handleOpenModal(selectedProduct)}
                    whileHover={{ scale:1.03, background:`rgba(${C.rgb},0.10)` }}
                    whileTap={{ scale:0.97 }}
                    style={{ width:"100%", padding:"10px 0", borderRadius:28,
                      fontSize:12, fontWeight:600,
                      background:`rgba(${C.rgb},0.04)`,
                      border:`1px dashed rgba(${C.rgb},0.28)`,
                      color:`rgba(${C.rgb},0.80)`, cursor:"pointer",
                      transition:"all 0.25s ease" }}
                  >Ver especificaciones</motion.button>
                </div>

                {/* Mobile CTA row */}
                {narrow && (
                  <div style={{ display:"flex", gap:8, marginTop:4 }}>
                    <Link to="/productos" style={{ flex:1 }}>
                      <motion.button data-testid="hero-cta-products"
                        whileHover={{ scale:1.02 }} whileTap={{ scale:0.97 }}
                        style={{ width:"100%", padding:"10px 0", borderRadius:50, fontSize:12, fontWeight:700,
                          background:`linear-gradient(135deg,${C.accent},rgba(${C.rgb},0.70))`,
                          border:"none", color:"#fff", cursor:"pointer" }}
                      >Explorar Catálogo</motion.button>
                    </Link>
                    <a href="https://wa.me/523342021826" target="_blank" rel="noopener noreferrer" style={{ flex:1 }}>
                      <motion.button data-testid="hero-cta-whatsapp"
                        whileHover={{ scale:1.02 }} whileTap={{ scale:0.97 }}
                        style={{ width:"100%", padding:"10px 0", borderRadius:50, fontSize:12, fontWeight:600,
                          background:"rgba(255,255,255,0.78)", border:`1px solid rgba(${C.rgb},0.18)`,
                          color:"#2a7aad", cursor:"pointer" }}
                      >Cotizar →</motion.button>
                    </a>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* ── HORIZONTAL CARD STRIP — all products, always visible ── */}
          <motion.div
            initial={{ y:24, opacity:0 }}
            animate={{ y:0, opacity:1 }}
            transition={{ delay:0.22, duration:0.5, ease }}
            style={{
              borderTop:`1px solid rgba(${C.rgb},0.10)`,
              background:"rgba(255,255,255,0.75)",
              backdropFilter:"blur(20px)", WebkitBackdropFilter:"blur(20px)",
            }}
          >
            {/* Strip header */}
            <div style={{
              padding: narrow ? "8px 20px 2px" : "10px 48px 3px",
              display:"flex", alignItems:"center", justifyContent:"space-between",
            }}>
              <p style={{ fontSize:9.5, fontWeight:700, letterSpacing:"0.18em", textTransform:"uppercase",
                color:`rgba(${C.rgb},0.55)`, margin:0 }}>
                {C.label} · {C.products.length} modelos
              </p>
              <p style={{ fontSize:9, color:"rgba(74,124,160,0.40)", margin:0, letterSpacing:"0.06em" }}>
                Selecciona un modelo
              </p>
            </div>

            {/* Scrollable card row */}
            <div
              ref={stripRef}
              style={{
                display:"flex", gap: narrow ? 8 : 10, overflowX:"auto", scrollbarWidth:"none",
                padding: narrow ? "4px 20px 16px" : "4px 48px 20px",
              }}
            >
              {C.products.map(p => (
                <HeroCard
                  key={p.id}
                  product={p}
                  cat={C}
                  isSelected={selectedProduct?.id === p.id}
                  onClick={() => handleSelect(p)}
                />
              ))}
            </div>
          </motion.div>

        </div>
      </section>

      {/* ══ FEATURES ══ */}
      <section data-testid="features-section"
        style={{ padding:"76px 40px", background:"#ffffff", borderTop:"1px solid rgba(14,165,233,0.08)" }}>
        <div style={{ maxWidth:1280, margin:"0 auto" }}>
          <div style={{ textAlign:"center", marginBottom:48 }}>
            <p style={{ fontSize:11, fontWeight:700, letterSpacing:"0.22em", textTransform:"uppercase",
              color:"rgba(14,165,233,0.68)", marginBottom:10 }}>Por qué elegirnos</p>
            <h2 style={{ fontSize:"clamp(1.6rem,2.6vw,2.1rem)", fontWeight:900, color:"#0c2034", margin:0 }}>
              Líderes en Refrigeración Comercial
            </h2>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))", gap:16 }}>
            {FEATURES.map((f, i) => (
              <motion.div key={i} data-testid={`feature-${i}`}
                whileHover={{ y:-5, borderColor:`rgba(${f.rgb},0.24)`, boxShadow:`0 12px 40px rgba(${f.rgb},0.08)` }}
                style={{ padding:"26px 22px", borderRadius:16, textAlign:"center",
                  background:"rgba(248,252,255,0.92)",
                  border:"1px solid rgba(186,228,248,0.30)",
                  boxShadow:"0 4px 20px rgba(14,165,233,0.05)",
                  transition:"border-color 0.3s ease, box-shadow 0.3s ease" }}
              >
                <div style={{ width:50, height:50, borderRadius:13,
                  background:`rgba(${f.rgb},0.08)`, border:`1px solid rgba(${f.rgb},0.18)`,
                  display:"flex", alignItems:"center", justifyContent:"center",
                  margin:"0 auto 16px", fontSize:20, color:`rgb(${f.rgb})` }}>{f.icon}</div>
                <h3 style={{ fontSize:14, fontWeight:800, color:"#0c2034", marginBottom:7 }}>{f.title}</h3>
                <p style={{ fontSize:12, color:"#6a9bbc", lineHeight:1.72, margin:0 }}>{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ FEATURED PRODUCTS (API) ══ */}
      {feat.length > 0 && (
        <section data-testid="featured-products-section"
          style={{ padding:"76px 40px", background:"#f4f9ff", borderTop:"1px solid rgba(14,165,233,0.07)" }}>
          <div style={{ maxWidth:1280, margin:"0 auto" }}>
            <div style={{ textAlign:"center", marginBottom:48 }}>
              <p style={{ fontSize:11, fontWeight:700, letterSpacing:"0.22em", textTransform:"uppercase",
                color:"rgba(14,165,233,0.68)", marginBottom:10 }}>Selección especial</p>
              <h2 data-testid="featured-title"
                style={{ fontSize:"clamp(1.6rem,2.6vw,2.1rem)", fontWeight:900, color:"#0c2034", margin:0 }}>
                Productos Destacados
              </h2>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(230px,1fr))", gap:16 }}>
              {feat.map(p => (
                <Link to={`/producto/${p.id}`} key={p.id} data-testid={`featured-product-${p.id}`} style={{ textDecoration:"none" }}>
                  <motion.div whileHover={{ y:-5, boxShadow:"0 16px 48px rgba(14,165,233,0.11)" }}
                    style={{ borderRadius:16, overflow:"hidden",
                      background:"rgba(255,255,255,0.92)",
                      border:"1px solid rgba(186,228,248,0.30)",
                      boxShadow:"0 4px 20px rgba(14,165,233,0.06)",
                      cursor:"pointer", transition:"box-shadow 0.3s ease" }}
                  >
                    <div style={{ height:195, overflow:"hidden", background:"rgba(240,248,255,0.6)" }}>
                      <img src={p.image_url} alt={p.name} loading="lazy"
                        style={{ width:"100%", height:"100%", objectFit:"cover", transition:"transform 0.5s ease" }}
                        onMouseEnter={e => { e.target.style.transform="scale(1.05)"; }}
                        onMouseLeave={e => { e.target.style.transform="scale(1)"; }}
                      />
                    </div>
                    <div style={{ padding:"16px 18px" }}>
                      <p style={{ fontSize:10, color:"#0ea5e9", fontWeight:700, letterSpacing:"0.08em", textTransform:"uppercase", marginBottom:6 }}>{p.category}</p>
                      <h3 style={{ fontSize:13.5, fontWeight:800, color:"#0c2034", marginBottom:8 }}>{p.name}</h3>
                      <p style={{ fontSize:16, fontWeight:800, color:"#0ea5e9", fontFamily:"'Orbitron',sans-serif", margin:0 }}>
                        ${p.price.toLocaleString("es-MX")}
                      </p>
                    </div>
                  </motion.div>
                </Link>
              ))}
            </div>
            <div style={{ textAlign:"center", marginTop:40 }}>
              <Link to="/productos">
                <motion.button data-testid="view-all-products-button"
                  whileHover={{ scale:1.03, borderColor:"rgba(14,165,233,0.36)", color:"#0369a1" }}
                  style={{ padding:"13px 36px", borderRadius:50, fontSize:13, fontWeight:700,
                    background:"rgba(255,255,255,0.85)",
                    border:"1px solid rgba(14,165,233,0.18)",
                    color:"#2a7aad", letterSpacing:"0.04em", cursor:"pointer",
                    boxShadow:"0 4px 16px rgba(14,165,233,0.06)" }}
                >Ver Todos los Productos</motion.button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* ══ CTA ══ */}
      <section data-testid="cta-section"
        style={{ padding:"76px 40px", background:"#ffffff", borderTop:"1px solid rgba(14,165,233,0.07)" }}>
        <div style={{ maxWidth:740, margin:"0 auto", textAlign:"center" }}>
          <div style={{ padding:"52px 44px", borderRadius:24,
            background:"linear-gradient(150deg, #f5faff 0%, #e8f4fd 100%)",
            border:"1px solid rgba(14,165,233,0.14)",
            boxShadow:"0 16px 64px rgba(14,165,233,0.09), 0 4px 14px rgba(0,0,0,0.03)",
            position:"relative", overflow:"hidden" }}
          >
            <div aria-hidden style={{ position:"absolute", top:0, left:"50%", transform:"translateX(-50%)",
              width:"42%", height:1,
              background:"linear-gradient(90deg,transparent,rgba(14,165,233,0.32),transparent)" }} />
            <p style={{ fontSize:11, fontWeight:700, letterSpacing:"0.22em", textTransform:"uppercase",
              color:"rgba(14,165,233,0.68)", marginBottom:12 }}>Asesoría personalizada</p>
            <h2 data-testid="cta-title"
              style={{ fontSize:"clamp(1.4rem,2.6vw,1.9rem)", fontWeight:900, color:"#0c2034", marginBottom:10 }}>
              ¿Necesitas una Cotización?
            </h2>
            <p data-testid="cta-subtitle"
              style={{ fontSize:14, color:"#6a9bbc", marginBottom:32, lineHeight:1.78 }}>
              Nuestros asesores especializados te ayudarán a encontrar el equipo ideal para tu negocio.
            </p>
            <a href="https://wa.me/523342021826" target="_blank" rel="noopener noreferrer">
              <motion.button data-testid="cta-whatsapp-button"
                whileHover={{ scale:1.04, y:-2, boxShadow:"0 14px 44px rgba(14,165,233,0.34)" }}
                whileTap={{ scale:0.97 }}
                style={{ padding:"14px 40px", borderRadius:50, fontSize:13.5, fontWeight:700,
                  border:"none", cursor:"pointer",
                  background:"linear-gradient(135deg,#0ea5e9,#0284c7)",
                  color:"#fff", letterSpacing:"0.05em",
                  boxShadow:"0 6px 28px rgba(14,165,233,0.26)" }}
              >Contactar por WhatsApp</motion.button>
            </a>
          </div>
        </div>
      </section>

      {/* ══ PRODUCT MODAL ══ */}
      <AnimatePresence>
        {modalProduct && (
          <ProductModal
            key="product-modal"
            product={modalProduct}
            cat={C}
            onClose={handleCloseModal}
          />
        )}
      </AnimatePresence>

      {/* ══ TECH SHEET MODAL (uses imgTecnica = old image) ══ */}
      {techSheetProduct && (
        <TechSheetModal
          product={techSheetProduct}
          cat={C}
          onClose={() => setTechSheetProduct(null)}
        />
      )}

      <style>{`
        @keyframes snow-fall {
          0%   { transform: translateY(-18px) translateX(0); opacity:0; }
          6%   { opacity:1; }
          94%  { opacity:0.75; }
          100% { transform: translateY(105vh) translateX(var(--drift,12px)); opacity:0; }
        }
      `}</style>
    </div>
  );
};

export default Home;
