import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CATALOG } from "@/data/products";

// ─── Build flat products list from CATALOG (no promociones) ──────────────────
const CAT_LABELS = {
  verticales:   "Verticales",
  horizontales: "Horizontales",
  hielo:        "Conservadores",
  congeladores: "Congeladores",
};

const ALL_PRODUCTS = Object.entries(CATALOG)
  .filter(([id]) => id !== "promociones")
  .flatMap(([catId, cat]) =>
    cat.products.map(p => ({
      id:          p.id,
      name:        p.label,
      categoryId:  catId,
      category:    CAT_LABELS[catId] || cat.label,
      image_url:   p.img,
      description: p.descripcion || p.spec,
      capacidad:   p.capacidad || "",
      badge:       p.badge,
      accent:      cat.accent,
      rgb:         cat.rgb,
    }))
  );

const FILTER_CATEGORIES = [
  { id: "verticales",   label: "Verticales" },
  { id: "horizontales", label: "Horizontales" },
  { id: "hielo",        label: "Conservadores" },
  { id: "congeladores", label: "Congeladores" },
];

// ─── Banorte card button ──────────────────────────────────────────────────────
const BanorteCardButton = ({ product }) => {
  const msg  = encodeURIComponent(
    `Hola, me interesa el ${product.name}. ¿Pueden darme información y precio?`
  );
  const waUrl = `https://wa.me/523342021826?text=${msg}`;

  return (
    <motion.a
      href={waUrl}
      target="_blank"
      rel="noopener noreferrer"
      whileHover={{ scale:1.03, boxShadow:"0 10px 28px rgba(236,17,26,0.28)" }}
      whileTap={{ scale:0.97 }}
      data-testid={`scotiabank-button-${product.id}`}
      style={{
        display:"flex", alignItems:"center", justifyContent:"center", gap:8,
        padding:"10px 14px", borderRadius:50,
        background:"linear-gradient(135deg, #EC111A 0%, #ff2b36 100%)",
        border:"1.5px solid rgba(255,140,148,0.20)",
        overflow:"hidden", position:"relative",
        boxShadow:"0 4px 14px rgba(236,17,26,0.20)",
        textDecoration:"none", cursor:"pointer",
      }}
    >
      {/* shimmer sweep */}
      <motion.div
        animate={{ x:["-150%","150%"] }}
        transition={{ duration:2.2, repeat:Infinity, ease:"linear", repeatDelay:2.5 }}
        style={{
          position:"absolute", top:0, bottom:0, width:"50%",
          background:"linear-gradient(90deg, transparent, rgba(255,255,255,0.14), transparent)",
          pointerEvents:"none",
        }}
      />
      {/* S icon */}
      <div style={{
        width:20, height:20, borderRadius:"50%", background:"white",
        display:"flex", alignItems:"center", justifyContent:"center",
        fontSize:11, fontWeight:900, color:"#EC111A",
        fontFamily:"Georgia, serif", flexShrink:0, position:"relative",
        boxShadow:"0 1px 4px rgba(0,0,0,0.15)",
      }}>S</div>
      <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-start", gap:0, position:"relative" }}>
        <span style={{ fontSize:11, fontWeight:800, color:"white", letterSpacing:"0.03em", lineHeight:1.2 }}>
          Comprar con ScotiaBank
        </span>
      </div>
    </motion.a>
  );
};

// ─── Page ─────────────────────────────────────────────────────────────────────
const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryFilter = searchParams.get("category") || "all";

  // Client-side filtering — instant, no API needed
  const products = useMemo(() =>
    categoryFilter === "all"
      ? ALL_PRODUCTS
      : ALL_PRODUCTS.filter(p => p.categoryId === categoryFilter),
    [categoryFilter]
  );

  const handleCategoryChange = (value) => {
    if (value === "all") setSearchParams({});
    else setSearchParams({ category: value });
  };

  return (
    <div className="pt-20 min-h-screen" data-testid="products-page">

      {/* ── Hero banner (unchanged) ── */}
      <div className="bg-secondary py-12">
        <div className="container mx-auto px-6">
          <h1 className="text-4xl font-bold text-primary mb-4" data-testid="products-title">
            Catálogo de Productos
          </h1>
          <p className="text-[#64748B] text-lg">Encuentra el equipo perfecto para tu negocio</p>
        </div>
      </div>

      <div className="container mx-auto px-6 py-12">

        {/* ── Filters (same layout, updated options) ── */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <label className="font-medium" data-testid="filter-label">Categoría:</label>
            <Select value={categoryFilter} onValueChange={handleCategoryChange}>
              <SelectTrigger className="w-64" data-testid="category-filter">
                <SelectValue placeholder="Todas las categorías" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las categorías</SelectItem>
                {FILTER_CATEGORIES.map(c => (
                  <SelectItem key={c.id} value={c.id}>{c.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <p className="text-[#64748B]" data-testid="products-count">
            {products.length} producto{products.length !== 1 ? "s" : ""} encontrado{products.length !== 1 ? "s" : ""}
          </p>
        </div>

        {/* ── Products grid (same grid classes) ── */}
        {products.length === 0 ? (
          <div className="text-center py-20" data-testid="no-products-message">
            <p className="text-[#64748B] text-lg">No se encontraron productos</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-8" data-testid="products-grid">
            {products.map((product) => (
              <motion.div
                key={product.id}
                data-testid={`product-card-${product.id}`}
                whileHover={{ y: -8 }}
                className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-500 h-full flex flex-col"
              >
                {/* Image — click leads to detail page */}
                <Link to={`/producto/${product.id}`} className="block">
                  <div className="h-64 overflow-hidden bg-[#f0f8ff]">
                    <img
                      src={product.image_url}
                      alt={product.name}
                      loading="lazy"
                      className="w-full h-full object-contain hover:scale-110 transition-transform duration-500 p-4"
                      data-testid={`product-image-${product.id}`}
                    />
                  </div>
                </Link>

                {/* Content */}
                <div className="p-6 flex-1 flex flex-col">
                  {/* Category + badge row */}
                  <div className="flex items-center justify-between mb-2">
                    <p
                      className="text-sm font-medium"
                      style={{ color: product.accent }}
                      data-testid={`product-category-${product.id}`}
                    >
                      {product.category}
                    </p>
                    {product.badge && (
                      <span style={{
                        padding:"2px 9px", borderRadius:20,
                        fontSize:9.5, fontWeight:700, letterSpacing:"0.10em", textTransform:"uppercase",
                        background:`rgba(${product.rgb},0.09)`,
                        border:`1px solid rgba(${product.rgb},0.22)`,
                        color: product.accent,
                      }}>{product.badge}</span>
                    )}
                  </div>

                  {/* Name */}
                  <h3
                    className="font-bold text-lg mb-1 text-primary"
                    data-testid={`product-name-${product.id}`}
                  >
                    {product.name}
                  </h3>

                  {/* Capacidad */}
                  {product.capacidad && (
                    <p className="text-sm font-semibold mb-2" style={{ color: product.accent }}>
                      {product.capacidad}
                    </p>
                  )}

                  {/* Description */}
                  <p
                    className="text-sm text-[#64748B] mb-4 line-clamp-2 flex-1"
                    data-testid={`product-description-${product.id}`}
                  >
                    {product.description}
                  </p>

                  {/* Action buttons */}
                  <div className="flex flex-col gap-2 mt-auto">
                    <Link to={`/producto/${product.id}`} data-testid={`view-details-button-${product.id}`}>
                      <Button
                        className="w-full bg-primary text-white hover:bg-primary-hover rounded-full px-4 py-2 text-sm"
                      >
                        Más información
                      </Button>
                    </Link>
                    <BanorteCardButton product={product} />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Products;
