import { Link } from "react-router-dom";
import { XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const PaymentFailure = () => {
  return (
    <div className="pt-20 min-h-screen flex items-center justify-center bg-secondary" data-testid="payment-failure-page">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full bg-white rounded-2xl p-8 shadow-lg text-center"
      >
        <div className="w-20 h-20 bg-status-error/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <XCircle className="w-12 h-12 text-status-error" data-testid="failure-icon" />
        </div>
        
        <h1 className="text-3xl font-bold text-primary mb-4" data-testid="failure-title">Pago Fallido</h1>
        <p className="text-[#64748B] mb-6" data-testid="failure-message">
          Hubo un problema al procesar tu pago. Por favor, inténtalo nuevamente.
        </p>
        
        <div className="space-y-3">
          <Link to="/carrito" className="block">
            <Button className="w-full bg-primary text-white hover:bg-primary-hover rounded-full py-6" data-testid="retry-button">
              Intentar Nuevamente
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

export default PaymentFailure;
