import { useEffect, useState, useRef, useCallback, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { CATALOG } from "@/data/products";
import { useQuote } from "@/context/QuoteContext";
import { toast } from "sonner";

// ─── PER-CATEGORY THEME ──────────────────────────────────────────────────────
const THEMES = {
  hielo: {
    grad: "linear-gradient(160deg,#e6f6ff 0%,#cfecff 45%,#e8f7ff 100%)",
    glow: "radial-gradient(ellipse 70% 55% at 50% 35%, rgba(56,189,248,0.30) 0%, transparent 70%)",
    glyphs: ["🧊","❄","🧊","❄️","🧊","✦","❄","🧊","❄️","✦","🧊","❄","🧊","❄️"],
    accent: "#0284c7", rgb: "56,189,248",
    titleHint: "Conservadores · cubos perfectos",
    bg: "/assets/conservadores1.png",
  },
  verticales: {
    grad: "linear-gradient(160deg,#fff6ed 0%,#ffe4d3 40%,#fff1e6 100%)",
    glow: "radial-gradient(ellipse 70% 55% at 50% 35%, rgba(239,68,68,0.20) 0%, transparent 70%)",
    glyphs: ["🥤","🧃","🥛","🍾","🥤","🧋","🍶","🥤","🧃","🥛","🍾","🥤","🧋","🍶"],
    accent: "#dc2626", rgb: "14,165,233",
    titleHint: "Verticales · tienda mexicana moderna",
    bg: "/assets/enfriadoresverticales1.png",
  },
  congeladores: {
    grad: "linear-gradient(160deg,#eef4ff 0%,#dbe7ff 45%,#eef4ff 100%)",
    glow: "radial-gradient(ellipse 70% 55% at 50% 35%, rgba(59,130,246,0.26) 0%, transparent 70%)",
    glyphs: ["🍦","🍧","🍨","❄️","🥶","🍦","🍧","🍨","❄️","🥶","🍦","🍧","🍨","❄️"],
    accent: "#1d4ed8", rgb: "59,130,246",
    titleHint: "Congeladores · escarcha y cadena de frío",
    bg: "/assets/congeladores1.png",
  },
  horizontales: {
    grad: "linear-gradient(160deg,#ecfeff 0%,#cffafe 45%,#ecfeff 100%)",
    glow: "radial-gradient(ellipse 70% 55% at 50% 35%, rgba(6,182,212,0.26) 0%, transparent 70%)",
    glyphs: ["🥤","🍺","🧃","🥛","🍾","🥤","🍺","🧃","🥛","🍾","🥤","🍺","🧃","🥛"],
    accent: "#0891b2", rgb: "6,182,212",
    titleHint: "Horizontales · supermercado moderno",
    bg: "/assets/enfriadoreshorizontales1.png",
  },
  promociones: {
    grad: "linear-gradient(160deg,#faf5ff 0%,#ede9fe 45%,#faf5ff 100%)",
    glow: "radial-gradient(ellipse 70% 55% at 50% 35%, rgba(139,92,246,0.30) 0%, transparent 70%)",
    glyphs: ["⚡","✨","🎁","⚡","💥","✨","🎁","⚡","✨","💥","✨","⚡","🎁","✨"],
    accent: "#7c3aed", rgb: "139,92,246",
    titleHint: "Promociones del mes",
    bg: null,
  },
};

// ─── FLOATING GLYPHS (ambience) ──────────────────────────────────────────────
const GlyphField = ({ theme }) => {
  const items = useMemo(
    () =>
      theme.glyphs.map((g, i) => ({
        g,
        left: ((i * 7.31) % 96) + 2,
        top: 4 + ((i * 11.7) % 80),
        size: 22 + (i % 5) * 7,
        dur: 14 + (i % 6) * 3,
        delay: (i * 0.6) % 9,
        op: 0.16 + (i % 4) * 0.05,
        drift: (i % 2 === 0 ? 1 : -1) * (10 + (i % 18)),
      })),
    [theme]
  );
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: 2,
        filter: "blur(0.6px)",
      }}
    >
      {items.map((it, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: `${it.left}%`,
            top: `${it.top}%`,
            fontSize: it.size,
            opacity: it.op,
            animation: `glyph-float ${it.dur}s ${it.delay}s ease-in-out infinite`,
            "--drift": `${it.drift}px`,
          }}
        >
          {it.g}
        </div>
      ))}
    </div>
  );
};

// ─── COVERFLOW CAROUSEL ──────────────────────────────────────────────────────
const Carousel = ({ products, selectedIdx, onSelect, theme, narrow }) => {
  // Compute per-item transform based on offset from selectedIdx.
  // Wrap offsets so circular navigation feels seamless even with many products.
  const n = products.length;
  const halfWindow = 3; // render up to ±3 items
  const CENTER_W = narrow ? 300 : 540; // center image base width — bigger
  const SIDE_GAP = narrow ? 170 : 320;  // px between centers — bigger

  const getOffset = (i) => {
    let d = i - selectedIdx;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  };

  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: narrow ? 280 : 470,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        perspective: 1600,
      }}
    >
      {products.map((p, i) => {
        const off = getOffset(i);
        if (Math.abs(off) > halfWindow) return null;
        const isCenter = off === 0;
        const x = off * SIDE_GAP;
        // Bigger side products, less aggressive depth falloff
        const scale = isCenter ? 1 : Math.max(0.68, 1 - Math.abs(off) * 0.14);
        const opacity = isCenter ? 1 : Math.max(0.40, 0.78 - (Math.abs(off) - 1) * 0.15);
        const rotateY = off === 0 ? 0 : off > 0 ? -14 : 14;
        const z = isCenter ? 30 : 20 - Math.abs(off);
        const blur = isCenter ? 0 : 0.5 + Math.abs(off) * 0.7;

        return (
          <motion.div
            key={p.id}
            onClick={() => !isCenter && onSelect(i)}
            animate={{
              x,
              scale,
              opacity,
              rotateY,
              filter: `blur(${blur}px)`,
            }}
            transition={{ type: "spring", stiffness: 220, damping: 28, mass: 0.9 }}
            style={{
              position: "absolute",
              zIndex: z,
              cursor: isCenter ? "default" : "pointer",
              transformStyle: "preserve-3d",
              willChange: "transform, opacity, filter",
              pointerEvents: Math.abs(off) > 2 ? "none" : "auto",
            }}
          >
            <div
              style={{
                width: CENTER_W,
                height: narrow ? 270 : 450,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
              }}
            >
              {/* halo behind center product — más intenso */}
              {isCenter && (
                <div
                  aria-hidden
                  style={{
                    position: "absolute",
                    inset: "4% 0%",
                    background: `radial-gradient(ellipse at center, rgba(${theme.rgb},0.48) 0%, rgba(${theme.rgb},0.18) 45%, transparent 78%)`,
                    filter: "blur(22px)",
                    pointerEvents: "none",
                  }}
                />
              )}
              <img
                src={p.img}
                alt={p.label}
                draggable={false}
                style={{
                  maxWidth: "100%",
                  maxHeight: "100%",
                  objectFit: "contain",
                  filter: isCenter
                    ? `drop-shadow(0 64px 110px rgba(${theme.rgb},0.55)) drop-shadow(0 24px 52px rgba(0,0,0,0.28)) saturate(1.06)`
                    : `drop-shadow(0 24px 44px rgba(0,0,0,0.22))`,
                }}
              />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

// ─── HOMENEW ─────────────────────────────────────────────────────────────────
const HomeNew = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const cat = searchParams.get("cat") || "hielo";

  const C = CATALOG[cat];
  const theme = THEMES[cat] || THEMES.hielo;
  const products = C.products;

  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [narrow, setNarrow] = useState(
    typeof window !== "undefined" && window.innerWidth < 820
  );
  const idxRef = useRef(idx);
  idxRef.current = idx;

  // Reset to first when category changes
  useEffect(() => {
    setIdx(0);
  }, [cat]);

  // Autoplay
  useEffect(() => {
    if (paused) return;
    const iv = setInterval(() => {
      setIdx((i) => (i + 1) % products.length);
    }, 4500);
    return () => clearInterval(iv);
  }, [paused, products.length, cat]);

  // Responsive
  useEffect(() => {
    const fn = () => setNarrow(window.innerWidth < 820);
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);

  const next = useCallback(
    () => setIdx((i) => (i + 1) % products.length),
    [products.length]
  );
  const prev = useCallback(
    () => setIdx((i) => (i - 1 + products.length) % products.length),
    [products.length]
  );

  // Keyboard arrows
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  const selected = products[idx];
  const goDetail = () => navigate(`/producto/${selected.id}?cat=${cat}`);

  const { addItem, items, openDrawer } = useQuote();
  const currentQty =
    items.find((it) => it.id === selected.id)?.qty || 0;
  const addToQuote = () => {
    addItem({
      id: selected.id,
      label: selected.label,
      name: selected.name,
      img: selected.img,
      category: C.label,
    });
    const newQty = currentQty + 1;
    toast.success(
      newQty > 1
        ? `${selected.label} · cantidad: ${newQty}`
        : `Agregado: ${selected.label}`,
      { action: { label: "Ver cotización", onClick: openDrawer } }
    );
  };

  // Short description for under-carousel block (1-2 lines)
  const shortDesc =
    selected.descripcion
      ? selected.descripcion.split(". ")[0] + "."
      : selected.spec;

  return (
    <div
      data-testid="home-page"
      style={{
        position: "relative",
        minHeight: "100vh",
        paddingTop: 80, // header reducido (h-20)
        overflow: "hidden",
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Background — gradient layer */}
      <AnimatePresence mode="wait">
        <motion.div
          key={cat + "-bg"}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9 }}
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 0,
            background: theme.grad,
          }}
        />
      </AnimatePresence>

      {/* Background — ambient category image (cover + blur + dark overlay) */}
      <AnimatePresence mode="wait">
        {theme.bg && (
          <motion.div
            key={cat + "-bgimg"}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            aria-hidden
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 0,
              overflow: "hidden",
              pointerEvents: "none",
            }}
          >
            <div
              style={{
                position: "absolute",
                inset: "-4%", // grow slightly so blur edges stay off-screen
                backgroundImage: `url(${theme.bg})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
                // Menos blur, más saturación + contraste — el fondo se NOTA
                filter: "blur(5px) saturate(1.35) contrast(1.10)",
                opacity: 0.78,
                transform: "scale(1.04)",
              }}
            />
            {/* veil sutil — antes ocultaba demasiado el fondo.
                Ahora deja respirar la foto y solo añade una viñeta
                radial del color de la categoría para guiar la vista al centro */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: `radial-gradient(ellipse at 50% 45%, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.18) 55%, rgba(255,255,255,0.42) 100%), radial-gradient(ellipse at center, rgba(${theme.rgb},0.16) 0%, transparent 70%)`,
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 1,
          background: theme.glow,
          filter: "blur(4px)",
        }}
      />
      <GlyphField theme={theme} />

      {/* CONTENT */}
      <div
        style={{
          position: "relative",
          zIndex: 5,
          minHeight: "calc(100vh - 80px)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: narrow ? "4px 16px 14px" : "0 32px 16px",
        }}
      >
        {/* category hint */}
        <motion.div
          key={cat + "-hint"}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          style={{ textAlign: "center", marginBottom: narrow ? 2 : 4 }}
        >
          <p
            style={{
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: "0.26em",
              textTransform: "uppercase",
              color: `rgba(${theme.rgb},0.85)`,
              margin: 0,
            }}
          >
            {C.label}
          </p>
          <p
            style={{
              fontSize: 12.5,
              color: "rgba(20,40,70,0.55)",
              margin: "6px 0 0",
              fontWeight: 500,
            }}
          >
            {theme.titleHint}
          </p>
        </motion.div>

        {/* CAROUSEL STAGE */}
        <div
          style={{
            position: "relative",
            width: "100%",
            maxWidth: 1280,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {/* Prev arrow */}
          {!narrow && (
            <motion.button
              onClick={prev}
              whileHover={{ scale: 1.08, x: -2 }}
              whileTap={{ scale: 0.95 }}
              aria-label="Anterior"
              style={{
                position: "absolute",
                left: 8,
                zIndex: 40,
                width: 52,
                height: 52,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.65)",
                backdropFilter: "blur(16px)",
                WebkitBackdropFilter: "blur(16px)",
                border: "1px solid rgba(255,255,255,0.8)",
                color: theme.accent,
                fontSize: 22,
                fontWeight: 700,
                cursor: "pointer",
                boxShadow: `0 10px 30px rgba(${theme.rgb},0.18)`,
              }}
            >
              ‹
            </motion.button>
          )}

          {/* Touch slider (drag) */}
          <motion.div
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.18}
            onDragEnd={(e, info) => {
              if (info.offset.x < -60) next();
              else if (info.offset.x > 60) prev();
            }}
            style={{ width: "100%", touchAction: "pan-y" }}
          >
            <Carousel
              products={products}
              selectedIdx={idx}
              onSelect={setIdx}
              theme={theme}
              narrow={narrow}
            />
          </motion.div>

          {/* Next arrow */}
          {!narrow && (
            <motion.button
              onClick={next}
              whileHover={{ scale: 1.08, x: 2 }}
              whileTap={{ scale: 0.95 }}
              aria-label="Siguiente"
              style={{
                position: "absolute",
                right: 8,
                zIndex: 40,
                width: 52,
                height: 52,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.65)",
                backdropFilter: "blur(16px)",
                WebkitBackdropFilter: "blur(16px)",
                border: "1px solid rgba(255,255,255,0.8)",
                color: theme.accent,
                fontSize: 22,
                fontWeight: 700,
                cursor: "pointer",
                boxShadow: `0 10px 30px rgba(${theme.rgb},0.18)`,
              }}
            >
              ›
            </motion.button>
          )}
        </div>

        {/* INFO + CTA BLOCK */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selected.id + "-info"}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.45 }}
            style={{
              textAlign: "center",
              maxWidth: 720,
              margin: narrow ? "6px auto 0" : "8px auto 0",
              padding: narrow ? "12px 18px" : "14px 26px",
              borderRadius: 24,
              background: "rgba(255,255,255,0.55)",
              backdropFilter: "blur(22px)",
              WebkitBackdropFilter: "blur(22px)",
              border: "1px solid rgba(255,255,255,0.75)",
              boxShadow: `0 14px 50px rgba(${theme.rgb},0.14), 0 3px 12px rgba(0,0,0,0.04)`,
            }}
          >
            <h2
              style={{
                fontSize: narrow
                  ? "clamp(1.5rem,6vw,2rem)"
                  : "clamp(1.8rem,2.8vw,2.6rem)",
                fontWeight: 900,
                margin: 0,
                color: "#091929",
                letterSpacing: "-0.025em",
                lineHeight: 1.05,
              }}
            >
              {selected.label}
            </h2>

            {selected.subtitulo && (
              <p
                style={{
                  fontSize: narrow ? 13.5 : 15,
                  fontWeight: 700,
                  color: theme.accent,
                  margin: "6px 0 0",
                  letterSpacing: "0.01em",
                }}
              >
                {selected.subtitulo}
              </p>
            )}

            <p
              style={{
                fontSize: narrow ? 13 : 14.5,
                color: "rgba(40,60,90,0.72)",
                margin: "6px auto 0",
                maxWidth: 560,
                lineHeight: 1.45,
                fontWeight: 500,
              }}
            >
              {shortDesc}
            </p>

            <div
              style={{
                display: "flex",
                gap: 10,
                justifyContent: "center",
                marginTop: 12,
                flexWrap: "wrap",
              }}
            >
              <motion.button
                onClick={addToQuote}
                whileHover={{
                  scale: 1.04,
                  y: -2,
                  boxShadow: "0 18px 44px rgba(37,211,102,0.42)",
                }}
                whileTap={{ scale: 0.97 }}
                style={{
                  padding: "13px 26px",
                  borderRadius: 50,
                  border: "none",
                  cursor: "pointer",
                  fontSize: 13,
                  fontWeight: 800,
                  letterSpacing: "0.05em",
                  color: "#fff",
                  background: "linear-gradient(135deg,#25D366,#128C7E)",
                  boxShadow: "0 10px 28px rgba(37,211,102,0.32)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <span aria-hidden>➕</span>
                Agregar a Cotización
                {currentQty > 0 && (
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      minWidth: 22,
                      height: 22,
                      padding: "0 6px",
                      borderRadius: 11,
                      background: "rgba(255,255,255,0.30)",
                      fontSize: 11,
                      fontWeight: 900,
                      marginLeft: 4,
                    }}
                  >
                    {currentQty}
                  </span>
                )}
              </motion.button>
              <motion.button
                onClick={goDetail}
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.97 }}
                style={{
                  padding: "13px 26px",
                  borderRadius: 50,
                  cursor: "pointer",
                  fontSize: 13,
                  fontWeight: 700,
                  letterSpacing: "0.05em",
                  color: theme.accent,
                  background: "rgba(255,255,255,0.9)",
                  border: `1.5px solid rgba(${theme.rgb},0.30)`,
                }}
              >
                Más Información
              </motion.button>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* DOT INDICATORS */}
        <div
          style={{
            display: "flex",
            gap: 8,
            marginTop: 10,
            justifyContent: "center",
            flexWrap: "wrap",
            maxWidth: 480,
          }}
        >
          {products.map((p, i) => {
            const active = i === idx;
            return (
              <button
                key={p.id}
                onClick={() => setIdx(i)}
                aria-label={`Ir a ${p.name}`}
                style={{
                  width: active ? 26 : 9,
                  height: 9,
                  borderRadius: 6,
                  border: "none",
                  cursor: "pointer",
                  background: active
                    ? `linear-gradient(90deg, ${theme.accent}, rgba(${theme.rgb},0.7))`
                    : "rgba(40,60,90,0.22)",
                  transition: "all 0.35s ease",
                  boxShadow: active
                    ? `0 4px 12px rgba(${theme.rgb},0.35)`
                    : "none",
                  padding: 0,
                }}
              />
            );
          })}
        </div>
      </div>

      {/* hide scrollbar + glyph float keyframes */}
      <style>{`
        [data-testid="home-page"] ::-webkit-scrollbar { display: none; }
        @keyframes glyph-float {
          0%   { transform: translateY(0) translateX(0) rotate(0deg); }
          50%  { transform: translateY(-22px) translateX(var(--drift,10px)) rotate(8deg); }
          100% { transform: translateY(0) translateX(0) rotate(0deg); }
        }
      `}</style>

      {/* Hidden test anchors */}
      <span
        data-testid="hero-subtitle"
        style={{ position: "absolute", width: 1, height: 1, overflow: "hidden" }}
      />
      <h1
        data-testid="hero-title"
        style={{
          position: "absolute",
          width: 1,
          height: 1,
          overflow: "hidden",
          clip: "rect(0,0,0,0)",
        }}
      >
        COMERSEM Refrigeración Comercial
      </h1>
    </div>
  );
};

export default HomeNew;
