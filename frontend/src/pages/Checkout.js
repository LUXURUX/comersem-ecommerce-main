import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import axios from "axios";
import { initMercadoPago } from "@mercadopago/sdk-react";

const API_URL = process.env.REACT_APP_BACKEND_URL + "/api";

const Checkout = () => {
  const { cart, clearCart } = useCart();
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [shippingAddress, setShippingAddress] = useState("");

  useEffect(() => {
    const publicKey = process.env.REACT_APP_MERCADOPAGO_PUBLIC_KEY;
    if (publicKey && publicKey !== "TEST-YOUR-PUBLIC-KEY") {
      try {
        initMercadoPago(publicKey);
      } catch (error) {
        console.error("Error initializing MercadoPago:", error);
      }
    }
  }, []);

  useEffect(() => {
    if (!cart.items || cart.items.length === 0) {
      navigate("/carrito");
    }
  }, [cart, navigate]);

  const calculateTotal = () => {
    return cart.items?.reduce((total, item) => {
      return total + (item.price * item.quantity);
    }, 0) || 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!shippingAddress.trim()) {
      toast.error("Por favor ingresa una dirección de envío");
      return;
    }

    setLoading(true);

    try {
      // Create order
      const orderData = {
        items: cart.items.map(item => ({
          product_id: item.product_id,
          product_name: "Producto",
          quantity: item.quantity,
          price: item.price
        })),
        total: calculateTotal(),
        shipping_address: shippingAddress,
        payment_method: "mercadopago"
      };

      const orderResponse = await axios.post(
        `${API_URL}/orders`,
        orderData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const orderId = orderResponse.data.id;

      // Create MercadoPago preference
      const preferenceData = {
        items: cart.items.map(item => ({
          title: `Producto - ${item.product_id}`,
          quantity: item.quantity,
          unit_price: item.price,
          currency_id: "MXN"
        })),
        payer: {
          email: user.email,
          first_name: user.full_name.split(" ")[0],
          last_name: user.full_name.split(" ").slice(1).join(" ") || "Cliente"
        },
        external_reference: orderId
      };

      const paymentResponse = await axios.post(
        `${API_URL}/payments/create-preference`,
        preferenceData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Redirect to MercadoPago
      window.location.href = paymentResponse.data.init_point;

    } catch (error) {
      console.error("Error creating order:", error);
      toast.error(error.response?.data?.detail || "Error al procesar el pago");
      setLoading(false);
    }
  };

  return (
    <div className="pt-20 min-h-screen bg-secondary" data-testid="checkout-page">
      <div className="container mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold text-primary mb-8" data-testid="checkout-title">Finalizar Compra</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="bg-white rounded-xl p-8 shadow-md" data-testid="checkout-form">
              <h2 className="text-2xl font-bold text-primary mb-6">Información de Envío</h2>

              <div className="space-y-6">
                <div>
                  <Label htmlFor="email">Correo Electrónico</Label>
                  <Input
                    id="email"
                    type="email"
                    value={user?.email || ""}
                    disabled
                    data-testid="checkout-email"
                  />
                </div>

                <div>
                  <Label htmlFor="name">Nombre Completo</Label>
                  <Input
                    id="name"
                    value={user?.full_name || ""}
                    disabled
                    data-testid="checkout-name"
                  />
                </div>

                <div>
                  <Label htmlFor="address">Dirección de Envío *</Label>
                  <Input
                    id="address"
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="Calle, número, colonia, ciudad, estado"
                    required
                    data-testid="shipping-address-input"
                  />
                </div>
              </div>

              <div className="mt-8 pt-8 border-t border-secondary-border">
                <h3 className="text-xl font-bold text-primary mb-4">Método de Pago</h3>
                <div className="flex items-center gap-4 p-4 bg-accent-soft rounded-lg" data-testid="payment-method">
                  <img src="https://http2.mlstatic.com/storage/logos-api-admin/51b446b0-571c-11e8-9a2d-4b2bd7b1bf77-xl@2x.png" alt="MercadoPago" className="h-8" />
                  <span className="font-medium">Pago seguro con MercadoPago</span>
                </div>
              </div>
            </form>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl p-6 shadow-md sticky top-24" data-testid="checkout-summary">
              <h2 className="text-2xl font-bold text-primary mb-6">Resumen</h2>
              
              <div className="space-y-4 mb-6">
                {cart.items?.map((item) => (
                  <div key={item.product_id} className="flex justify-between text-sm" data-testid={`summary-item-${item.product_id}`}>
                    <span className="text-[#64748B]">Producto x {item.quantity}</span>
                    <span className="font-medium">${(item.price * item.quantity).toLocaleString('es-MX')}</span>
                  </div>
                ))}
                
                <div className="border-t border-secondary-border pt-4">
                  <div className="flex justify-between text-lg" data-testid="checkout-total">
                    <span className="font-bold">Total</span>
                    <span className="font-bold text-primary text-2xl">${calculateTotal().toLocaleString('es-MX')}</span>
                  </div>
                </div>
              </div>

              <Button
                onClick={handleSubmit}
                disabled={loading}
                className="w-full bg-primary text-white hover:bg-primary-hover rounded-full py-6 text-lg font-semibold"
                data-testid="pay-button"
              >
                {loading ? "Procesando..." : "Pagar con MercadoPago"}
              </Button>

              <p className="text-xs text-[#64748B] text-center mt-4">
                Al completar tu compra aceptas nuestros términos y condiciones
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
