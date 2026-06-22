import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const paymentId = searchParams.get("payment_id");

  return (
    <div className="pt-20 min-h-screen flex items-center justify-center bg-secondary" data-testid="payment-success-page">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-white rounded-2xl p-8 shadow-lg text-center"
      >
        <div className="w-20 h-20 bg-status-success/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-12 h-12 text-status-success" data-testid="success-icon" />
        </div>
        
        <h1 className="text-3xl font-bold text-primary mb-4" data-testid="success-title">¡Pago Exitoso!</h1>
        <p className="text-[#64748B] mb-2" data-testid="success-message">
          Tu pedido ha sido procesado correctamente.
        </p>
        {paymentId && (
          <p className="text-sm text-[#64748B] mb-6" data-testid="payment-id">
            ID de pago: {paymentId}
          </p>
        )}
        
        <div className="space-y-3">
          <Link to="/dashboard" className="block">
            <Button className="w-full bg-primary text-white hover:bg-primary-hover rounded-full py-6" data-testid="view-orders-button">
              Ver Mis Pedidos
            </Button>
          </Link>
          <Link to="/" className="block">
            <Button variant="outline" className="w-full rounded-full py-6" data-testid="home-button">
              Volver al Inicio
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default PaymentSuccess;
