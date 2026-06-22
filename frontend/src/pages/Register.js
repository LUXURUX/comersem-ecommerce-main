import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const Register = () => {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    full_name: "",
    company_name: "",
    phone: "",
    address: ""
  });
  const [loading, setLoading] = useState(false);
  const { register, login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await register(formData);
      toast.success("¡Registro exitoso! Iniciando sesión...");
      await login(formData.email, formData.password);
      navigate("/");
    } catch (error) {
      toast.error(error.response?.data?.detail || "Error al registrarse");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-20 min-h-screen flex items-center justify-center bg-secondary py-12" data-testid="register-page">
      <div className="w-full max-w-2xl p-8 bg-white rounded-2xl shadow-lg">
        <h1 className="text-3xl font-bold text-primary mb-6 text-center" data-testid="register-title">Crear Cuenta</h1>
        
        <form onSubmit={handleSubmit} className="space-y-6" data-testid="register-form">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="full_name">Nombre Completo *</Label>
              <Input
                id="full_name"
                name="full_name"
                value={formData.full_name}
                onChange={handleChange}
                placeholder="Juan Pérez"
                required
                data-testid="full-name-input"
              />
            </div>

            <div>
              <Label htmlFor="email">Correo Electrónico *</Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="tu@email.com"
                required
                data-testid="email-input"
              />
            </div>

            <div>
              <Label htmlFor="password">Contraseña *</Label>
              <Input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
                data-testid="password-input"
              />
            </div>

            <div>
              <Label htmlFor="phone">Teléfono</Label>
              <Input
                id="phone"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="33 1234 5678"
                data-testid="phone-input"
              />
            </div>

            <div>
              <Label htmlFor="company_name">Empresa</Label>
              <Input
                id="company_name"
                name="company_name"
                value={formData.company_name}
                onChange={handleChange}
                placeholder="Nombre de tu empresa"
                data-testid="company-input"
              />
            </div>

            <div>
              <Label htmlFor="address">Dirección</Label>
              <Input
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Ciudad, Estado"
                data-testid="address-input"
              />
            </div>
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-white hover:bg-primary-hover rounded-full py-6 text-base font-semibold"
            data-testid="register-submit-button"
          >
            {loading ? "Registrando..." : "Crear Cuenta"}
          </Button>
        </form>

        <p className="mt-6 text-center text-[#64748B]" data-testid="login-link-text">
          ¿Ya tienes cuenta?{" "}
          <Link to="/login" className="text-accent font-medium hover:underline" data-testid="login-link">
            Inicia sesión
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
