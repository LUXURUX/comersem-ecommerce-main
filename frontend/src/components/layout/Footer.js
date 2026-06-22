import { Link } from "react-router-dom";
import { Phone, Mail, MapPin } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-primary text-white mt-20" data-testid="footer">
      <div className="container mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div>
            <h3 className="text-xl font-bold mb-4" data-testid="footer-company-name">COMERSEM</h3>
            <p className="text-white/80 text-sm" data-testid="footer-company-description">
              Empresa 100% Mexicana especializada en refrigeración comercial con 25 años de experiencia.
            </p>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex items-center space-x-2">
                <div className="w-16 h-8 bg-white/20 rounded flex items-center justify-center text-xs">ISO 9001</div>
                <div className="w-16 h-8 bg-white/20 rounded flex items-center justify-center text-xs">25 años</div>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4" data-testid="footer-links-title">Enlaces Rápidos</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="text-white/80 hover:text-white transition-colors" data-testid="footer-link-home">Inicio</Link>
              </li>
              <li>
                <Link to="/productos" className="text-white/80 hover:text-white transition-colors" data-testid="footer-link-products">Productos</Link>
              </li>
            </ul>
          </div>

          {/* Product Categories */}
          <div>
            <h4 className="font-semibold mb-4" data-testid="footer-categories-title">Categorías</h4>
            <ul className="space-y-2 text-sm">
              <li className="text-white/80">Enfriadores Verticales</li>
              <li className="text-white/80">Congeladores</li>
              <li className="text-white/80">Máquinas de Hielo</li>
              <li className="text-white/80">Metal Frío</li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-4" data-testid="footer-contact-title">Contacto</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start space-x-2">
                <Phone className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span className="text-white/80" data-testid="footer-phone">33 4202 1826</span>
              </li>
              <li className="flex items-start space-x-2">
                <Mail className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span className="text-white/80" data-testid="footer-email">ventas@comersem.com.mx</span>
              </li>
              <li className="flex items-start space-x-2">
                <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span className="text-white/80" data-testid="footer-address">Prol. Gigantes #111, Tonalá, Jalisco</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/20 mt-8 pt-8 text-center text-sm text-white/60">
          <p data-testid="footer-copyright">&copy; 2026 Comersem. Todos los derechos reservados. | Refrigeración Comercial</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
