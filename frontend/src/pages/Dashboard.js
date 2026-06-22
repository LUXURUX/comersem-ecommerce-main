import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Package, FileText, User } from "lucide-react";
import axios from "axios";

const API_URL = process.env.REACT_APP_BACKEND_URL + "/api";

const Dashboard = () => {
  const { user, token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [ordersRes, quotesRes] = await Promise.all([
        axios.get(`${API_URL}/orders`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`${API_URL}/quotes`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      setOrders(ordersRes.data);
      setQuotes(quotesRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      pending: { label: "Pendiente", class: "bg-status-warning/10 text-status-warning" },
      paid: { label: "Pagado", class: "bg-status-success/10 text-status-success" },
      shipped: { label: "Enviado", class: "bg-accent/10 text-accent" },
      delivered: { label: "Entregado", class: "bg-status-success/10 text-status-success" },
      cancelled: { label: "Cancelado", class: "bg-status-error/10 text-status-error" },
      quoted: { label: "Cotizado", class: "bg-accent/10 text-accent" }
    };

    const statusInfo = statusMap[status] || { label: status, class: "bg-secondary" };
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusInfo.class}`}>
        {statusInfo.label}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center" data-testid="dashboard-loading">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="pt-20 min-h-screen bg-secondary" data-testid="dashboard-page">
      <div className="container mx-auto px-6 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-primary mb-2" data-testid="dashboard-title">Mi Cuenta</h1>
          <p className="text-[#64748B]" data-testid="user-welcome">Bienvenido, {user?.full_name}</p>
        </div>

        <Tabs defaultValue="orders" className="w-full">
          <TabsList className="grid w-full md:w-auto md:inline-grid grid-cols-3 mb-8" data-testid="dashboard-tabs">
            <TabsTrigger value="orders" className="flex items-center gap-2" data-testid="orders-tab">
              <Package className="w-4 h-4" />
              Pedidos
            </TabsTrigger>
            <TabsTrigger value="quotes" className="flex items-center gap-2" data-testid="quotes-tab">
              <FileText className="w-4 h-4" />
              Cotizaciones
            </TabsTrigger>
            <TabsTrigger value="profile" className="flex items-center gap-2" data-testid="profile-tab">
              <User className="w-4 h-4" />
              Perfil
            </TabsTrigger>
          </TabsList>

          <TabsContent value="orders" data-testid="orders-content">
            <div className="bg-white rounded-xl p-6 shadow-md">
              <h2 className="text-2xl font-bold text-primary mb-6">Mis Pedidos</h2>
              {orders.length === 0 ? (
                <p className="text-[#64748B] text-center py-8" data-testid="no-orders">No tienes pedidos aún</p>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div key={order.id} className="border border-secondary-border rounded-lg p-4" data-testid={`order-${order.id}`}>
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <p className="font-semibold text-primary" data-testid={`order-id-${order.id}`}>Pedido #{order.id.substring(0, 8)}</p>
                          <p className="text-sm text-[#64748B]" data-testid={`order-date-${order.id}`}>
                            {new Date(order.created_at).toLocaleDateString('es-MX')}
                          </p>
                        </div>
                        {getStatusBadge(order.status)}
                      </div>
                      <div className="space-y-2">
                        {order.items?.map((item, idx) => (
                          <div key={idx} className="text-sm" data-testid={`order-item-${order.id}-${idx}`}>
                            <span className="text-[#64748B]">{item.product_name} x {item.quantity}</span>
                            <span className="float-right font-medium">${(item.price * item.quantity).toLocaleString('es-MX')}</span>
                          </div>
                        ))}
                      </div>
                      <div className="border-t border-secondary-border mt-3 pt-3 flex justify-between" data-testid={`order-total-${order.id}`}>
                        <span className="font-bold">Total</span>
                        <span className="font-bold text-primary">${order.total.toLocaleString('es-MX')}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="quotes" data-testid="quotes-content">
            <div className="bg-white rounded-xl p-6 shadow-md">
              <h2 className="text-2xl font-bold text-primary mb-6">Mis Cotizaciones</h2>
              {quotes.length === 0 ? (
                <p className="text-[#64748B] text-center py-8" data-testid="no-quotes">No tienes cotizaciones aún</p>
              ) : (
                <div className="space-y-4">
                  {quotes.map((quote) => (
                    <div key={quote.id} className="border border-secondary-border rounded-lg p-4" data-testid={`quote-${quote.id}`}>
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <p className="font-semibold text-primary" data-testid={`quote-id-${quote.id}`}>Cotización #{quote.id.substring(0, 8)}</p>
                          <p className="text-sm text-[#64748B]" data-testid={`quote-date-${quote.id}`}>
                            {new Date(quote.created_at).toLocaleDateString('es-MX')}
                          </p>
                        </div>
                        {getStatusBadge(quote.status)}
                      </div>
                      {quote.items?.map((item, idx) => (
                        <div key={idx} className="text-sm mb-1" data-testid={`quote-item-${quote.id}-${idx}`}>
                          {item.product_name} x {item.quantity}
                        </div>
                      ))}
                      {quote.admin_response && (
                        <div className="mt-3 p-3 bg-accent-soft rounded" data-testid={`quote-response-${quote.id}`}>
                          <p className="text-sm font-medium mb-1">Respuesta:</p>
                          <p className="text-sm text-[#64748B]">{quote.admin_response}</p>
                          {quote.quoted_price && (
                            <p className="text-lg font-bold text-primary mt-2" data-testid={`quote-price-${quote.id}`}>
                              ${quote.quoted_price.toLocaleString('es-MX')}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="profile" data-testid="profile-content">
            <div className="bg-white rounded-xl p-6 shadow-md">
              <h2 className="text-2xl font-bold text-primary mb-6">Mi Perfil</h2>
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-[#64748B]">Nombre Completo</label>
                  <p className="font-medium" data-testid="profile-name">{user?.full_name}</p>
                </div>
                <div>
                  <label className="text-sm text-[#64748B]">Correo Electrónico</label>
                  <p className="font-medium" data-testid="profile-email">{user?.email}</p>
                </div>
                {user?.company_name && (
                  <div>
                    <label className="text-sm text-[#64748B]">Empresa</label>
                    <p className="font-medium" data-testid="profile-company">{user.company_name}</p>
                  </div>
                )}
                {user?.phone && (
                  <div>
                    <label className="text-sm text-[#64748B]">Teléfono</label>
                    <p className="font-medium" data-testid="profile-phone">{user.phone}</p>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Dashboard;
