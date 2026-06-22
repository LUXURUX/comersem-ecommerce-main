import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { ShoppingCart, Check } from "lucide-react";
import { CATALOG } from "@/data/products";

const API_URL = process.env.REACT_APP_BACKEND_URL + "/api";

// ─── Build a flat id→product lookup from the local catalog ───────────────────
// This is the fallback when the backend API returns 404 for catalog products.
const CATALOG_MAP = {};
Object.entries(CATALOG).forEach(([_catId, cat]) => {
  cat.products.forEach(p => {
    CATALOG_MAP[p.id] = {
      // fields that ProductDetail.js template consumes
      id:             p.id,
      name:           p.label,
      category:       cat.label,
      image_url:      p.img,
      description:    p.descripcion || p.spec,
      features:       p.spec ? p.spec.split(" · ") : [],
      specifications: p.especificaciones || {},
      capacidad:      p.capacidad || "",
      badge:          p.badge,
      price:          null,   // no price in static catalog — handled below
      // pass accent so the Banorte WA link can include the product name
      _accentColor:   cat.accent,
    };
  });
});

// ─── ProductDetail ────────────────────────────────────────────────────────────
const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    fetchProduct();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchProduct = async () => {
    setLoading(true);

    // 1. Try the backend API first (covers backend-managed products with real prices)
    try {
      const response = await axios.get(`${API_URL}/products/${id}`);
      if (response.data) {
        setProduct(response.data);
        setLoading(false);
        return;
      }
    } catch {
      // Backend doesn't know this id — fall through to local catalog
    }

    // 2. Fall back to the local catalog (covers ev1, ci1, cg1, … IDs from Products page)
    const local = CATALOG_MAP[id];
    if (local) {
      setProduct(local);
    }
    // If still null → page renders "Producto no encontrado" (correct behaviour)
    setLoading(false);
  };

  const handleAddToCart = async () => {
    if (!user) {
      toast.error("Debes iniciar sesión para agregar productos al carrito");
      navigate("/login");
      return;
    }
    try {
      await addToCart(product, quantity);
      toast.success("Producto agregado al carrito");
    } catch {
      toast.error("Error al agregar al carrito");
    }
  };

  // ── Loading ──────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center" data-testid="loading-container">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  // ── Not found ────────────────────────────────────────────────────────────────
  if (!product) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center" data-testid="not-found-container">
        <p className="text-[#64748B] text-lg">Producto no encontrado</p>
      </div>
    );
  }

  // WhatsApp URL with pre-filled product name (for catalog products)
  const waMsg = encodeURIComponent(
    `Hola, me interesa el ${product.name}. ¿Pueden darme información y precio?`
  );
  const waUrl = `https://wa.me/523342021826?text=${waMsg}`;

  // ── Detail page (layout unchanged) ───────────────────────────────────────────
  return (
    <div className="pt-20 min-h-screen" data-testid="product-detail-page">
      <div className="container mx-auto px-6 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">

          {/* Product Image */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white rounded-2xl overflow-hidden shadow-lg flex items-center justify-center"
            style={{ minHeight: 360 }}
            data-testid="product-image-container"
          >
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-contain p-8"
              data-testid="product-image"
            />
          </motion.div>

          {/* Product Info */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col"
          >
            <p className="text-accent font-medium mb-2" data-testid="product-category">
              {product.category}
            </p>
            <h1 className="text-4xl font-bold text-primary mb-2" data-testid="product-name">
              {product.name}
            </h1>

            {/* Capacidad badge (catalog products) */}
            {product.capacidad && (
              <p className="text-base font-semibold text-[#0ea5e9] mb-4">
                {product.capacidad}
              </p>
            )}

            <p className="text-[#64748B] text-lg mb-6" data-testid="product-description">
              {product.description}
            </p>

            {/* Features */}
            {product.features && product.features.length > 0 && (
              <div className="mb-6" data-testid="product-features">
                <h3 className="font-bold text-lg mb-3">Características:</h3>
                <ul className="space-y-2">
                  {product.features.map((feature, index) => (
                    <li key={index} className="flex items-start" data-testid={`feature-${index}`}>
                      <Check className="w-5 h-5 text-status-success mr-2 flex-shrink-0 mt-0.5" />
                      <span className="text-[#64748B]">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Specifications */}
            {product.specifications && Object.keys(product.specifications).length > 0 && (
              <div className="mb-6 bg-secondary p-6 rounded-xl" data-testid="product-specifications">
                <h3 className="font-bold text-lg mb-3">Especificaciones:</h3>
                <div className="grid grid-cols-2 gap-4">
                  {Object.entries(product.specifications).map(([key, value]) => (
                    <div key={key} data-testid={`spec-${key}`}>
                      <p className="text-sm text-[#64748B]">{key}</p>
                      <p className="font-medium">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Price and Actions */}
            <div className="mt-auto">
              <div className="bg-white border border-secondary-border rounded-xl p-6 mb-6">
                <p className="text-sm text-[#64748B] mb-2">Precio</p>

                {/* Show price if available (backend products), else "Consultar precio" */}
                {product.price != null ? (
                  <p className="text-4xl font-bold text-primary mb-4" data-testid="product-price">
                    ${product.price.toLocaleString("es-MX")}
                  </p>
                ) : (
                  <p className="text-2xl font-bold text-primary mb-4" data-testid="product-price">
                    Consultar precio
                  </p>
                )}

                {/* Quantity Selector */}
                <div className="flex items-center gap-4 mb-4">
                  <label className="font-medium">Cantidad:</label>
                  <div className="flex items-center border border-secondary-border rounded-lg">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="px-4 py-2 hover:bg-secondary transition-colors"
                      data-testid="quantity-decrease-button"
                    >
                      -
                    </button>
                    <span className="px-6 py-2 border-x border-secondary-border" data-testid="quantity-display">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="px-4 py-2 hover:bg-secondary transition-colors"
                      data-testid="quantity-increase-button"
                    >
                      +
                    </button>
                  </div>
                </div>

                <Button
                  onClick={handleAddToCart}
                  className="w-full bg-primary text-white hover:bg-primary-hover rounded-full py-6 text-lg font-semibold flex items-center justify-center gap-2"
                  data-testid="add-to-cart-button"
                >
                  <ShoppingCart className="w-5 h-5" />
                  Agregar al Carrito
                </Button>
              </div>

              <a href={waUrl} target="_blank" rel="noopener noreferrer">
                <Button
                  className="w-full bg-accent text-white hover:bg-accent/90 rounded-full py-6 text-lg font-semibold"
                  data-testid="whatsapp-quote-button"
                >
                  Solicitar Cotización por WhatsApp
                </Button>
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
