import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Trash2, Plus, Minus } from "lucide-react";
import { useQuote } from "@/context/QuoteContext";

const WA_NUMBER = "523342021826"; // COMERSEM WhatsApp

const emptyForm = {
  nombre: "",
  empresa: "",
  celular: "",
  correo: "",
  estado: "",
  ciudad: "",
  comentarios: "",
};

const QuoteDrawer = () => {
  const {
    items,
    removeItem,
    incrementItem,
    decrementItem,
    clear,
    drawerOpen,
    closeDrawer,
    count: totalQty,
  } = useQuote();
  const [step, setStep] = useState("list"); // "list" | "form"
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});

  // Reset to list step whenever drawer is reopened
  useEffect(() => {
    if (drawerOpen) {
      setStep("list");
      setErrors({});
    }
  }, [drawerOpen]);

  // ESC to close
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e) => e.key === "Escape" && closeDrawer();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen, closeDrawer]);

  const handleField = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.nombre.trim()) e.nombre = "Requerido";
    if (!form.empresa.trim()) e.empresa = "Requerido";
    if (!form.celular.trim()) e.celular = "Requerido";
    if (!form.estado.trim()) e.estado = "Requerido";
    if (!form.ciudad.trim()) e.ciudad = "Requerido";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const sendWhatsApp = () => {
    if (!validate()) return;
    const productLines = items
      .map((it) => `• ${it.label} × ${it.qty || 1}`)
      .join("\n");
    const msg =
      `Hola COMERSEM.\n\n` +
      `Me interesa cotizar los siguientes equipos:\n\n` +
      `${productLines}\n\n` +
      `Mis datos son:\n` +
      `Nombre: ${form.nombre}\n` +
      `Empresa: ${form.empresa}\n` +
      `Celular: ${form.celular}\n` +
      (form.correo ? `Correo: ${form.correo}\n` : "") +
      `Estado: ${form.estado}\n` +
      `Ciudad: ${form.ciudad}\n` +
      (form.comentarios ? `Comentarios: ${form.comentarios}\n` : "") +
      `\nQuedo atento a su cotización.\n\nGracias.`;
    const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const fieldStyle = (hasError) => ({
    width: "100%",
    padding: "10px 12px",
    borderRadius: 10,
    border: `1px solid ${hasError ? "#dc2626" : "rgba(14,165,233,0.25)"}`,
    fontSize: 13,
    color: "#0c2034",
    background: "rgba(255,255,255,0.9)",
    outline: "none",
    fontFamily: "inherit",
  });

  const label = (txt) => (
    <span
      style={{
        fontSize: 10,
        fontWeight: 700,
        letterSpacing: "0.10em",
        textTransform: "uppercase",
        color: "#4a7ca0",
        marginBottom: 6,
        display: "block",
      }}
    >
      {txt}
    </span>
  );

  return (
    <AnimatePresence>
      {drawerOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(8,20,45,0.45)",
              backdropFilter: "blur(6px)",
              WebkitBackdropFilter: "blur(6px)",
              zIndex: 998,
            }}
          />

          {/* Drawer */}
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            style={{
              position: "fixed",
              top: 0,
              right: 0,
              bottom: 0,
              width: "100%",
              maxWidth: 440,
              zIndex: 999,
              background: "rgba(255,255,255,0.98)",
              boxShadow: "-20px 0 60px rgba(8,20,45,0.18)",
              display: "flex",
              flexDirection: "column",
            }}
            data-testid="quote-drawer"
          >
            {/* Header */}
            <div
              style={{
                padding: "18px 20px",
                borderBottom: "1px solid rgba(14,165,233,0.10)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                background:
                  "linear-gradient(180deg, rgba(240,249,255,0.9), rgba(255,255,255,0.9))",
              }}
            >
              <div>
                <p
                  style={{
                    fontSize: 9.5,
                    fontWeight: 800,
                    letterSpacing: "0.20em",
                    textTransform: "uppercase",
                    color: "rgba(14,165,233,0.85)",
                    margin: 0,
                  }}
                >
                  COMERSEM
                </p>
                <h3
                  style={{
                    margin: "2px 0 0",
                    fontSize: 18,
                    fontWeight: 900,
                    color: "#0c2034",
                  }}
                >
                  {step === "list" ? "Mi Cotización" : "Tus datos"}
                </h3>
              </div>
              <button
                onClick={closeDrawer}
                aria-label="Cerrar"
                style={{
                  border: "1px solid rgba(14,165,233,0.18)",
                  background: "white",
                  width: 34,
                  height: 34,
                  borderRadius: "50%",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#4a7ca0",
                }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Body */}
            <div style={{ flex: 1, overflowY: "auto", padding: "16px 20px" }}>
              {step === "list" && (
                <>
                  {items.length === 0 ? (
                    <div
                      style={{
                        textAlign: "center",
                        padding: "60px 16px",
                        color: "#6a9bbc",
                      }}
                    >
                      <div style={{ fontSize: 44, marginBottom: 10 }}>🛒</div>
                      <p
                        style={{
                          fontSize: 14,
                          fontWeight: 700,
                          color: "#0c2034",
                          margin: "0 0 6px",
                        }}
                      >
                        Tu cotización está vacía
                      </p>
                      <p style={{ fontSize: 12.5, margin: 0 }}>
                        Agrega refrigeradores desde el catálogo y envíalos juntos
                        por WhatsApp.
                      </p>
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                      {items.map((it) => (
                        <motion.div
                          key={it.id}
                          layout
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: 40 }}
                          style={{
                            display: "flex",
                            gap: 12,
                            alignItems: "center",
                            padding: 10,
                            borderRadius: 14,
                            border: "1px solid rgba(14,165,233,0.12)",
                            background: "rgba(248,252,255,0.85)",
                          }}
                        >
                          <div
                            style={{
                              width: 64,
                              height: 64,
                              borderRadius: 12,
                              background: "white",
                              border: "1px solid rgba(14,165,233,0.10)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flexShrink: 0,
                              overflow: "hidden",
                            }}
                          >
                            <img
                              src={it.img}
                              alt={it.label}
                              style={{
                                maxWidth: "90%",
                                maxHeight: "90%",
                                objectFit: "contain",
                              }}
                            />
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <p
                              style={{
                                fontSize: 9.5,
                                fontWeight: 800,
                                letterSpacing: "0.12em",
                                textTransform: "uppercase",
                                color: "#0ea5e9",
                                margin: 0,
                              }}
                            >
                              {it.category}
                            </p>
                            <p
                              style={{
                                fontSize: 13.5,
                                fontWeight: 700,
                                color: "#0c2034",
                                margin: "3px 0 6px",
                                lineHeight: 1.25,
                              }}
                            >
                              {it.label}
                            </p>
                            {/* Qty controls */}
                            <div
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 0,
                                border: "1px solid rgba(14,165,233,0.22)",
                                borderRadius: 999,
                                background: "white",
                                overflow: "hidden",
                              }}
                            >
                              <button
                                onClick={() => decrementItem(it.id)}
                                aria-label="Disminuir cantidad"
                                style={{
                                  width: 28,
                                  height: 28,
                                  border: "none",
                                  background: "transparent",
                                  cursor: "pointer",
                                  color: "#0ea5e9",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                }}
                              >
                                <Minus size={13} />
                              </button>
                              <span
                                style={{
                                  minWidth: 24,
                                  textAlign: "center",
                                  fontSize: 13,
                                  fontWeight: 800,
                                  color: "#0c2034",
                                }}
                                data-testid={`qty-${it.id}`}
                              >
                                {it.qty || 1}
                              </span>
                              <button
                                onClick={() => incrementItem(it.id)}
                                aria-label="Aumentar cantidad"
                                style={{
                                  width: 28,
                                  height: 28,
                                  border: "none",
                                  background: "transparent",
                                  cursor: "pointer",
                                  color: "#0ea5e9",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                }}
                              >
                                <Plus size={13} />
                              </button>
                            </div>
                          </div>
                          <button
                            onClick={() => removeItem(it.id)}
                            aria-label="Eliminar"
                            style={{
                              background: "rgba(220,38,38,0.06)",
                              border: "1px solid rgba(220,38,38,0.18)",
                              color: "#dc2626",
                              width: 32,
                              height: 32,
                              borderRadius: "50%",
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flexShrink: 0,
                            }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {step === "form" && (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <div>
                    {label("Nombre completo *")}
                    <input
                      value={form.nombre}
                      onChange={handleField("nombre")}
                      style={fieldStyle(errors.nombre)}
                      placeholder="Tu nombre"
                    />
                  </div>
                  <div>
                    {label("Empresa o negocio *")}
                    <input
                      value={form.empresa}
                      onChange={handleField("empresa")}
                      style={fieldStyle(errors.empresa)}
                      placeholder="Nombre de tu negocio"
                    />
                  </div>
                  <div>
                    {label("Celular *")}
                    <input
                      value={form.celular}
                      onChange={handleField("celular")}
                      style={fieldStyle(errors.celular)}
                      placeholder="10 dígitos"
                      inputMode="tel"
                    />
                  </div>
                  <div>
                    {label("Correo electrónico (opcional)")}
                    <input
                      value={form.correo}
                      onChange={handleField("correo")}
                      style={fieldStyle(false)}
                      placeholder="correo@ejemplo.com"
                      inputMode="email"
                    />
                  </div>
                  <div style={{ display: "flex", gap: 10 }}>
                    <div style={{ flex: 1 }}>
                      {label("Estado *")}
                      <input
                        value={form.estado}
                        onChange={handleField("estado")}
                        style={fieldStyle(errors.estado)}
                        placeholder="Jalisco"
                      />
                    </div>
                    <div style={{ flex: 1 }}>
                      {label("Ciudad *")}
                      <input
                        value={form.ciudad}
                        onChange={handleField("ciudad")}
                        style={fieldStyle(errors.ciudad)}
                        placeholder="Guadalajara"
                      />
                    </div>
                  </div>
                  <div>
                    {label("Comentarios (opcional)")}
                    <textarea
                      value={form.comentarios}
                      onChange={handleField("comentarios")}
                      rows={3}
                      style={{ ...fieldStyle(false), resize: "vertical" }}
                      placeholder="Necesidades adicionales, capacidad, marca, etc."
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div
              style={{
                padding: "14px 20px",
                borderTop: "1px solid rgba(14,165,233,0.10)",
                background: "rgba(248,252,255,0.92)",
              }}
            >
              {step === "list" ? (
                <>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: 10,
                    }}
                  >
                    <span
                      style={{ fontSize: 12, color: "#4a7ca0", fontWeight: 600 }}
                    >
                      Total de equipos
                    </span>
                    <span
                      style={{ fontSize: 18, fontWeight: 900, color: "#0c2034" }}
                    >
                      {totalQty}
                    </span>
                  </div>
                  <motion.button
                    onClick={() => items.length && setStep("form")}
                    disabled={items.length === 0}
                    whileHover={items.length ? { scale: 1.02 } : {}}
                    whileTap={items.length ? { scale: 0.98 } : {}}
                    style={{
                      width: "100%",
                      padding: "13px 16px",
                      borderRadius: 50,
                      border: "none",
                      cursor: items.length ? "pointer" : "not-allowed",
                      fontSize: 13,
                      fontWeight: 800,
                      letterSpacing: "0.05em",
                      color: "white",
                      background: items.length
                        ? "linear-gradient(135deg,#0ea5e9,#0284c7)"
                        : "rgba(14,165,233,0.30)",
                      boxShadow: items.length
                        ? "0 10px 28px rgba(14,165,233,0.30)"
                        : "none",
                    }}
                  >
                    Continuar Cotización →
                  </motion.button>
                  {items.length > 0 && (
                    <button
                      onClick={() => {
                        if (window.confirm("¿Vaciar la cotización?")) clear();
                      }}
                      style={{
                        marginTop: 8,
                        background: "none",
                        border: "none",
                        color: "#94a3b8",
                        fontSize: 11.5,
                        cursor: "pointer",
                        width: "100%",
                      }}
                    >
                      Vaciar lista
                    </button>
                  )}
                </>
              ) : (
                <div style={{ display: "flex", gap: 8 }}>
                  <button
                    onClick={() => setStep("list")}
                    style={{
                      padding: "13px 16px",
                      borderRadius: 50,
                      border: "1px solid rgba(14,165,233,0.22)",
                      background: "white",
                      color: "#4a7ca0",
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    ← Volver
                  </button>
                  <motion.button
                    onClick={sendWhatsApp}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    style={{
                      flex: 1,
                      padding: "13px 16px",
                      borderRadius: 50,
                      border: "none",
                      cursor: "pointer",
                      fontSize: 13,
                      fontWeight: 800,
                      letterSpacing: "0.05em",
                      color: "white",
                      background: "linear-gradient(135deg,#25D366,#128C7E)",
                      boxShadow: "0 10px 28px rgba(37,211,102,0.35)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 8,
                    }}
                  >
                    <span>🟢</span> Enviar por WhatsApp
                  </motion.button>
                </div>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

export default QuoteDrawer;
