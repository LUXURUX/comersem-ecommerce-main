import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Trash2, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

const API_URL = process.env.REACT_APP_BACKEND_URL + "/api";

const Cart = () => {
  const { cart, removeFromCart, fetchCart } = useCart();
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [products, setProducts] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadCartProducts();
    } else {
      setLoading(false);
    }
  }, [cart, user]);

  const loadCartProducts = async () => {
    try {
      const productIds = cart.items?.map(item => item.product_id) || [];
      const productData = {};
      
      for (const id of productIds) {
        try {
          const response = await axios.get(`${API_URL}/products/${id}`);
          productData[id] = response.data;
        } catch (error) {
          console.error(`Error loading product ${id}:`, error);
        }
      }
      
      setProducts(productData);
    } catch (error) {
      console.error("Error loading cart products:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (productId) => {
    try {
      await removeFromCart(productId);
      toast.success("Producto eliminado del carrito");
    } catch (error) {
      toast.error("Error al eliminar producto");
    }
  };

  const calculateTotal = () => {
    return cart.items?.reduce((total, item) => {
      return total + (item.price * item.quantity);
    }, 0) || 0;
  };

  if (!user) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center" data-testid="cart-login-prompt">
        <div className="text-center">
          <ShoppingBag className="w-16 h-16 text-[#64748B] mx-auto mb-4" />
          <p className="text-[#64748B] text-lg mb-6">Inicia sesión para ver tu carrito</p>
          <Link to="/login">
            <Button className="bg-primary text-white hover:bg-primary-hover rounded-full px-8 py-3" data-testid="login-button">
              Iniciar Sesión
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center" data-testid="cart-loading">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!cart.items || cart.items.length === 0) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center" data-testid="empty-cart">
        <div className="text-center">
          <ShoppingBag className="w-16 h-16 text-[#64748B] mx-auto mb-4" />
          <p className="text-[#64748B] text-lg mb-6">Tu carrito está vacío</p>
          <Link to="/productos">
            <Button className="bg-primary text-white hover:bg-primary-hover rounded-full px-8 py-3" data-testid="shop-button">
              Ir a Comprar
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-20 min-h-screen bg-secondary" data-testid="cart-page">
      <div className="container mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold text-primary mb-8" data-testid="cart-title">Carrito de Compras</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4" data-testid="cart-items-list">
            {cart.items.map((item) => {
              const product = products[item.product_id];
              if (!product) return null;

              return (
                <div key={item.product_id} className="bg-white rounded-xl p-6 shadow-md flex gap-6" data-testid={`cart-item-${item.product_id}`}>
                  <img
                    src={product.image_url}
                    alt={product.name}
                    className="w-24 h-24 object-cover rounded-lg"
                    data-testid={`cart-item-image-${item.product_id}`}
                  />
                  <div className="flex-1">
                    <h3 className="font-bold text-lg text-primary mb-1" data-testid={`cart-item-name-${item.product_id}`}>{product.name}</h3>
                    <p className="text-sm text-[#64748B] mb-2" data-testid={`cart-item-category-${item.product_id}`}>{product.category}</p>
                    <p className="text-lg font-semibold text-primary" data-testid={`cart-item-price-${item.product_id}`}>
                      ${item.price.toLocaleString('es-MX')} x {item.quantity}
                    </p>
                  </div>
                  <div className="flex flex-col justify-between items-end">
                    <button
                      onClick={() => handleRemove(item.product_id)}
                      className="text-status-error hover:text-status-error/80 transition-colors"
                      data-testid={`remove-item-button-${item.product_id}`}
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                    <p className="text-xl font-bold text-primary" data-testid={`cart-item-total-${item.product_id}`}>
                      ${(item.price * item.quantity).toLocaleString('es-MX')}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl p-6 shadow-md sticky top-24" data-testid="order-summary">
              <h2 className="text-2xl font-bold text-primary mb-6">Resumen del Pedido</h2>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between" data-testid="summary-subtotal">
                  <span className="text-[#64748B]">Subtotal</span>
                  <span className="font-semibold">${calculateTotal().toLocaleString('es-MX')}</span>
                </div>
                <div className="border-t border-secondary-border pt-4">
                  <div className="flex justify-between text-lg" data-testid="summary-total">
                    <span className="font-bold">Total</span>
                    <span className="font-bold text-primary text-2xl">${calculateTotal().toLocaleString('es-MX')}</span>
                  </div>
                </div>
              </div>

              <Button
                onClick={() => navigate("/checkout")}
                className="w-full bg-primary text-white hover:bg-primary-hover rounded-full py-6 text-lg font-semibold mb-4"
                data-testid="checkout-button"
              >
                Proceder al Pago
              </Button>

              <Link to="/productos">
                <Button
                  variant="outline"
                  className="w-full rounded-full py-6 text-base"
                  data-testid="continue-shopping-button"
                >
                  Seguir Comprando
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
