import { Link, useNavigate, useLocation, useSearchParams } from "react-router-dom";
import { ShoppingCart, User, Menu, X, LogOut, Home as HomeIcon } from "lucide-react";
import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useQuote } from "@/context/QuoteContext";
import CatTabs from "@/components/layout/CatTabs";

const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled]             = useState(false);
  const { user, logout }  = useAuth();
  const { cartCount }     = useCart();
  const { count: quoteCount, openDrawer: openQuoteDrawer } = useQuote();
  const navigate          = useNavigate();
  const location          = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  // Active category — shared with Home via URL param ?cat=…
  const cat       = searchParams.get("cat") || "hielo";
  const isHome    = location.pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout    = () => { logout(); navigate("/"); };
  const handleCatChange = (v) => {
    // Always navigate to home when switching categories
    if (!isHome) navigate("/");
    setSearchParams({ cat: v });
  };

  return (
    <header
      className={`fixed top-0 w-full z-50 transition-all duration-500 cs-header ${scrolled ? "scrolled" : ""}`}
      data-testid="main-header"
    >
      {/*
        Header reducido: h-20 = 80 px (≈29% menos que el h-28 original).
        Tres-columnas: logo | tabs (centro) | acciones (derecha).
      */}
      <div className="container mx-auto px-6 h-20 flex items-center gap-6">

        {/* ── LOGO (sin tocar) ── */}
        <Link
          to="/"
          className="flex items-center flex-shrink-0"
          data-testid="logo-link"
          style={{ height: "100%" }}
        >
          <img
            src="/assets/logo.png"
            alt="COMERSEM"
            style={{
              // Llena la altura del header (80 px). width auto = nunca deforma.
              height: "100%",
              width: "auto",
              objectFit: "contain",
              display: "block",
            }}
          />
        </Link>

        {/* ── Botón Home — separado del logo, más cercano a la zona central
              donde vive el menú. Pequeño pero con texto, fácil de identificar. ── */}
        <Link
          to="/"
          aria-label="Inicio"
          title="Inicio"
          data-testid="home-icon-link"
          className="hidden sm:flex items-center transition-all flex-shrink-0"
          style={{
            marginLeft: 18,
            gap: 8,
            padding: "8px 16px",
            borderRadius: 50,
            background: "rgba(14,165,233,0.08)",
            border: "1px solid rgba(14,165,233,0.22)",
            color: "#0ea5e9",
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: "0.04em",
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = "rgba(14,165,233,0.16)";
            e.currentTarget.style.transform = "translateY(-1px)";
            e.currentTarget.style.boxShadow = "0 6px 18px rgba(14,165,233,0.18)";
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = "rgba(14,165,233,0.08)";
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "none";
          }}
        >
          <HomeIcon size={16} strokeWidth={2.4} />
          <span>Inicio</span>
        </Link>

        {/* ── CATEGORY TABS — centred (home only; hidden on other pages) ── */}
        {isHome && (
          <div className="flex-1 flex justify-center overflow-hidden">
            <CatTabs active={cat} onChange={handleCatChange} compact />
          </div>
        )}

        {/* ── RIGHT ACTIONS ── */}
        <div className={`flex items-center gap-4 ${isHome ? "" : "ml-auto"}`}>

          {/* Quote cart */}
          <button
            type="button"
            onClick={openQuoteDrawer}
            className="relative flex items-center gap-2 px-3 py-2 rounded-full"
            style={{
              background: "rgba(14,165,233,0.07)",
              border: "1px solid rgba(14,165,233,0.18)",
              color: "#0ea5e9",
              cursor: "pointer",
            }}
            data-testid="cart-icon"
            aria-label="Mi cotización"
          >
            <ShoppingCart className="w-5 h-5" style={{ color:"#0ea5e9" }} />
            <span
              className="hidden sm:inline text-xs font-bold"
              style={{ letterSpacing: "0.04em", color: "#0c2034" }}
            >
              Cotización ({quoteCount})
            </span>
            {quoteCount > 0 && (
              <span
                className="sm:hidden absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center text-xs font-bold text-white rounded-full"
                style={{ background:"linear-gradient(135deg,#0ea5e9,#06b6d4)", boxShadow:"0 0 10px rgba(14,165,233,0.6)" }}
                data-testid="cart-count"
              >{quoteCount}</span>
            )}
          </button>

          {/* Auth — desktop */}
          {user ? (
            <div className="hidden md:flex items-center gap-2">
              <Link to={user.role === "admin" ? "/admin" : "/dashboard"} data-testid="user-profile-link">
                <button
                  className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold"
                  style={{ background:"rgba(14,165,233,0.07)", border:"1px solid rgba(14,165,233,0.22)", color:"#0ea5e9" }}
                  data-testid="profile-button"
                >
                  <User className="w-4 h-4" />
                  <span>{user.full_name}</span>
                </button>
              </Link>
              <button
                onClick={handleLogout}
                className="p-2 rounded-full"
                style={{ color:"#6a9bbc" }}
                data-testid="logout-button"
              ><LogOut className="w-4 h-4" /></button>
            </div>
          ) : (
            <button
              type="button"
              onClick={openQuoteDrawer}
              className="hidden md:flex items-center gap-2 relative px-5 py-2.5 rounded-full text-sm font-bold tracking-wide"
              style={{
                background: "linear-gradient(135deg,#25D366,#128C7E)",
                color: "white",
                border: "none",
                cursor: "pointer",
                boxShadow: "0 8px 24px rgba(37,211,102,0.32)",
                letterSpacing: "0.04em",
              }}
              data-testid="login-button"
            >
              <span aria-hidden>🟢</span>
              <span className="relative z-10">Solicitar Cotización</span>
            </button>
          )}

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2"
            style={{ color:"#4a7ca0" }}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            data-testid="mobile-menu-button"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* ── Mobile dropdown ── */}
      {mobileMenuOpen && (
        <div
          className="md:hidden"
          style={{ background:"rgba(255,255,255,0.97)", borderTop:"1px solid rgba(14,165,233,0.12)", boxShadow:"0 8px 24px rgba(14,165,233,0.08)" }}
          data-testid="mobile-menu"
        >
          <div className="container mx-auto px-6 py-4 flex flex-col gap-4">
            {/* Category tabs (mobile — scrollable row) */}
            {isHome && (
              <CatTabs active={cat} onChange={(v) => { handleCatChange(v); setMobileMenuOpen(false); }} compact />
            )}

            <Link to="/productos" className="text-base font-semibold py-2" style={{ color:"#3d6e8f" }}
              onClick={() => setMobileMenuOpen(false)} data-testid="mobile-nav-productos">
              Catálogo de Productos
            </Link>

            {user ? (
              <>
                <Link
                  to={user.role === "admin" ? "/admin" : "/dashboard"}
                  className="text-base font-semibold py-2" style={{ color:"#3d6e8f" }}
                  onClick={() => setMobileMenuOpen(false)} data-testid="mobile-nav-dashboard"
                >{user.role === "admin" ? "Admin" : "Mi Cuenta"}</Link>
                <button
                  onClick={() => { handleLogout(); setMobileMenuOpen(false); }}
                  className="text-left text-base font-semibold py-2" style={{ color:"#3d6e8f" }}
                  data-testid="mobile-logout-button"
                >Cerrar Sesión</button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => { setMobileMenuOpen(false); openQuoteDrawer(); }}
                className="text-base font-bold py-2 text-left"
                style={{ color:"#0ea5e9", background:"none", border:"none", cursor:"pointer" }}
                data-testid="mobile-nav-login"
              >
                🟢 Solicitar Cotización
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
