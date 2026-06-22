import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Printer } from "lucide-react";

// Printable technical data sheet — uses the OLD (technical) product image
// + name + specs + dimensions. Reuses existing catalog data only.
const TechSheetModal = ({ product, cat, onClose }) => {
  // ESC to close
  useEffect(() => {
    if (!product) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [product, onClose]);

  if (!product) return null;

  const techImg = product.imgTecnica || product.img;
  const specs = product.especificaciones || {};
  const specKeys = Object.keys(specs);

  const handlePrint = () => window.print();

  return (
    <AnimatePresence>
      <motion.div
        key="techsheet-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="tech-sheet-overlay"
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 1000,
          background: "rgba(8,20,45,0.62)",
          backdropFilter: "blur(18px)",
          WebkitBackdropFilter: "blur(18px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 20,
        }}
      >
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 24 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.94, opacity: 0, y: 16 }}
          transition={{ type: "spring", stiffness: 280, damping: 28 }}
          onClick={(e) => e.stopPropagation()}
          className="tech-sheet-card"
          style={{
            width: "100%",
            maxWidth: 880,
            maxHeight: "92vh",
            background: "white",
            borderRadius: 22,
            border: "1px solid rgba(14,165,233,0.16)",
            boxShadow:
              "0 40px 120px rgba(0,0,0,0.22), 0 0 60px rgba(14,165,233,0.08)",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Header (hidden on print) */}
          <div
            className="tech-sheet-toolbar"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "14px 22px",
              borderBottom: "1px solid rgba(14,165,233,0.12)",
              background: "rgba(248,252,255,0.9)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span
                style={{
                  fontSize: 9.5,
                  fontWeight: 800,
                  letterSpacing: "0.20em",
                  textTransform: "uppercase",
                  color: "rgba(14,165,233,0.85)",
                }}
              >
                Ficha técnica
              </span>
              <span style={{ color: "rgba(14,165,233,0.4)" }}>·</span>
              <span style={{ fontSize: 12, color: "#4a7ca0", fontWeight: 600 }}>
                {cat?.label}
              </span>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <motion.button
                onClick={handlePrint}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "8px 14px",
                  borderRadius: 30,
                  border: "1px solid rgba(14,165,233,0.30)",
                  background: "linear-gradient(135deg,#0ea5e9,#0284c7)",
                  color: "white",
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: "0.04em",
                  cursor: "pointer",
                  boxShadow: "0 4px 14px rgba(14,165,233,0.30)",
                }}
              >
                <Printer size={14} />
                Imprimir / Guardar PDF
              </motion.button>
              <motion.button
                onClick={onClose}
                whileHover={{ background: "rgba(14,165,233,0.08)" }}
                whileTap={{ scale: 0.94 }}
                aria-label="Cerrar"
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: "50%",
                  border: "1px solid rgba(14,165,233,0.20)",
                  background: "white",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#6a9bbc",
                }}
              >
                <X size={16} />
              </motion.button>
            </div>
          </div>

          {/* Sheet body — this is what prints */}
          <div
            className="tech-sheet-body"
            style={{
              flex: 1,
              overflow: "auto",
              padding: "30px 36px",
              color: "#0c2034",
            }}
          >
            {/* Brand header */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                paddingBottom: 14,
                borderBottom: "2px solid #0ea5e9",
                marginBottom: 22,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <img
                  src="/assets/logo.png"
                  alt="COMERSEM"
                  style={{ height: 46, width: "auto", objectFit: "contain" }}
                />
              </div>
              <div style={{ textAlign: "right" }}>
                <p
                  style={{
                    fontSize: 9,
                    fontWeight: 800,
                    letterSpacing: "0.20em",
                    textTransform: "uppercase",
                    color: "#4a7ca0",
                    margin: 0,
                  }}
                >
                  FICHA TÉCNICA · {cat?.shortLabel}
                </p>
                <p
                  style={{
                    fontSize: 11,
                    color: "#6a9bbc",
                    margin: "4px 0 0",
                  }}
                >
                  Cód.: <strong>{product.name}</strong>
                </p>
              </div>
            </div>

            {/* Title */}
            <h2
              style={{
                margin: "0 0 4px",
                fontSize: 26,
                fontWeight: 900,
                letterSpacing: "-0.02em",
                color: "#0c2034",
              }}
            >
              {product.label}
            </h2>
            {product.badge && (
              <span
                style={{
                  display: "inline-block",
                  padding: "3px 12px",
                  borderRadius: 20,
                  fontSize: 9.5,
                  fontWeight: 700,
                  letterSpacing: "0.10em",
                  textTransform: "uppercase",
                  background: `rgba(${cat?.rgb || "14,165,233"},0.10)`,
                  border: `1px solid rgba(${cat?.rgb || "14,165,233"},0.22)`,
                  color: cat?.accent || "#0ea5e9",
                  marginBottom: 16,
                }}
              >
                {product.badge}
              </span>
            )}

            {/* Image + description */}
            <div
              className="tech-sheet-two-col"
              style={{
                display: "grid",
                gridTemplateColumns: "260px 1fr",
                gap: 24,
                margin: "10px 0 22px",
              }}
            >
              <div
                style={{
                  height: 280,
                  borderRadius: 14,
                  background:
                    "linear-gradient(135deg, rgba(240,249,255,0.8), rgba(255,255,255,0.6))",
                  border: "1px solid rgba(14,165,233,0.12)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: 18,
                }}
              >
                <img
                  src={techImg}
                  alt={product.label}
                  style={{
                    maxWidth: "100%",
                    maxHeight: "100%",
                    objectFit: "contain",
                  }}
                />
              </div>
              <div>
                {product.capacidad && (
                  <p
                    style={{
                      fontSize: 13,
                      fontWeight: 700,
                      color: "#0ea5e9",
                      margin: "0 0 8px",
                    }}
                  >
                    ◈ {product.capacidad}
                  </p>
                )}
                {product.descripcion && (
                  <p
                    style={{
                      fontSize: 12.5,
                      color: "#3d6e8f",
                      lineHeight: 1.65,
                      margin: "0 0 14px",
                    }}
                  >
                    {product.descripcion}
                  </p>
                )}
                {product.spec && (
                  <div>
                    <p
                      style={{
                        fontSize: 9.5,
                        fontWeight: 800,
                        letterSpacing: "0.16em",
                        textTransform: "uppercase",
                        color: "#6a9bbc",
                        margin: "0 0 8px",
                      }}
                    >
                      Características principales
                    </p>
                    <ul
                      style={{
                        margin: 0,
                        padding: 0,
                        listStyle: "none",
                        display: "flex",
                        flexDirection: "column",
                        gap: 5,
                      }}
                    >
                      {product.spec.split(" · ").map((s, i) => (
                        <li
                          key={i}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 8,
                            fontSize: 12,
                            color: "#0c2034",
                          }}
                        >
                          <span
                            style={{
                              width: 5,
                              height: 5,
                              borderRadius: "50%",
                              background: "#0ea5e9",
                            }}
                          />
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {/* Specifications table */}
            {specKeys.length > 0 && (
              <div>
                <p
                  style={{
                    fontSize: 10.5,
                    fontWeight: 800,
                    letterSpacing: "0.18em",
                    textTransform: "uppercase",
                    color: "#6a9bbc",
                    margin: "0 0 10px",
                  }}
                >
                  Especificaciones técnicas
                </p>
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    border: "1px solid rgba(14,165,233,0.18)",
                    borderRadius: 10,
                    overflow: "hidden",
                    fontSize: 12,
                  }}
                >
                  <tbody>
                    {specKeys.map((k, i) => (
                      <tr
                        key={k}
                        style={{
                          background:
                            i % 2 === 0 ? "rgba(240,249,255,0.7)" : "white",
                          borderBottom:
                            i < specKeys.length - 1
                              ? "1px solid rgba(14,165,233,0.10)"
                              : "none",
                        }}
                      >
                        <td
                          style={{
                            padding: "9px 14px",
                            fontWeight: 700,
                            color: "#4a7ca0",
                            width: "38%",
                          }}
                        >
                          {k}
                        </td>
                        <td
                          style={{
                            padding: "9px 14px",
                            color: "#0c2034",
                            fontWeight: 500,
                          }}
                        >
                          {specs[k]}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Footer */}
            <div
              style={{
                marginTop: 22,
                paddingTop: 12,
                borderTop: "1px solid rgba(14,165,233,0.15)",
                display: "flex",
                justifyContent: "space-between",
                fontSize: 10,
                color: "#6a9bbc",
              }}
            >
              <span>COMERSEM · Refrigeración Comercial</span>
              <span>
                Cotizaciones: +52 33 4202 1826 · wa.me/523342021826
              </span>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Print stylesheet: when printing, keep only the sheet body */}
      <style>{`
        @media print {
          @page { size: A4; margin: 14mm; }
          body * { visibility: hidden !important; }
          .tech-sheet-overlay, .tech-sheet-overlay * { visibility: visible !important; }
          .tech-sheet-overlay {
            position: absolute !important; inset: 0 !important;
            background: white !important; padding: 0 !important;
            backdrop-filter: none !important; -webkit-backdrop-filter: none !important;
          }
          .tech-sheet-card {
            box-shadow: none !important; border: none !important;
            max-width: 100% !important; max-height: none !important;
            border-radius: 0 !important;
          }
          .tech-sheet-toolbar { display: none !important; }
          .tech-sheet-body { overflow: visible !important; padding: 0 !important; }
        }
      `}</style>
    </AnimatePresence>
  );
};

export default TechSheetModal;
