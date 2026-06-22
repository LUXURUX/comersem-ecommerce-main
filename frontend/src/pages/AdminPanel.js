import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Package, FileText, Edit, Trash2 } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const API_URL = process.env.REACT_APP_BACKEND_URL + "/api";

const AdminPanel = () => {
  const { token } = useAuth();
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [productDialogOpen, setProductDialogOpen] = useState(false);
  const [productForm, setProductForm] = useState({
    name: "",
    model: "",
    category: "Verticales",
    description: "",
    features: "",
    price: "",
    image_url: "",
    stock: 0,
    is_featured: false
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [productsRes, ordersRes, quotesRes] = await Promise.all([
        axios.get(`${API_URL}/products`),
        axios.get(`${API_URL}/admin/orders`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`${API_URL}/admin/quotes`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      setProducts(productsRes.data);
      setOrders(ordersRes.data);
      setQuotes(quotesRes.data);
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Error al cargar datos");
    } finally {
      setLoading(false);
    }
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const productData = {
        ...productForm,
        price: parseFloat(productForm.price),
        stock: parseInt(productForm.stock),
        features: productForm.features.split("\n").filter(f => f.trim())
      };

      await axios.post(
        `${API_URL}/products`,
        productData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      toast.success("Producto creado exitosamente");
      setProductDialogOpen(false);
      setProductForm({
        name: "",
        model: "",
        category: "Verticales",
        description: "",
        features: "",
        price: "",
        image_url: "",
        stock: 0,
        is_featured: false
      });
      fetchData();
    } catch (error) {
      toast.error("Error al crear producto");
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!confirm("¿Estás seguro de eliminar este producto?")) return;

    try {
      await axios.delete(
        `${API_URL}/products/${productId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Producto eliminado");
      fetchData();
    } catch (error) {
      toast.error("Error al eliminar producto");
    }
  };

  if (loading) {
    return (
      <div className="pt-20 min-h-screen flex items-center justify-center" data-testid="admin-loading">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="pt-20 min-h-screen bg-secondary" data-testid="admin-panel">
      <div className="container mx-auto px-6 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-primary mb-2" data-testid="admin-title">Panel de Administración</h1>
          <p className="text-[#64748B]">Gestiona productos, pedidos y cotizaciones</p>
        </div>

        <Tabs defaultValue="products" className="w-full">
          <TabsList className="grid w-full md:w-auto md:inline-grid grid-cols-3 mb-8" data-testid="admin-tabs">
            <TabsTrigger value="products" className="flex items-center gap-2" data-testid="products-tab">
              <Package className="w-4 h-4" />
              Productos
            </TabsTrigger>
            <TabsTrigger value="orders" className="flex items-center gap-2" data-testid="orders-tab">
              <Package className="w-4 h-4" />
              Pedidos
            </TabsTrigger>
            <TabsTrigger value="quotes" className="flex items-center gap-2" data-testid="quotes-tab">
              <FileText className="w-4 h-4" />
              Cotizaciones
            </TabsTrigger>
          </TabsList>

          <TabsContent value="products" data-testid="products-content">
            <div className="bg-white rounded-xl p-6 shadow-md">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-primary">Productos</h2>
                <Dialog open={productDialogOpen} onOpenChange={setProductDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-primary text-white hover:bg-primary-hover rounded-full" data-testid="add-product-button">
                      <Plus className="w-4 h-4 mr-2" />
                      Agregar Producto
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="product-dialog">
                    <DialogHeader>
                      <DialogTitle>Agregar Producto</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleProductSubmit} className="space-y-4" data-testid="product-form">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="name">Nombre *</Label>
                          <Input
                            id="name"
                            value={productForm.name}
                            onChange={(e) => setProductForm({...productForm, name: e.target.value})}
                            required
                            data-testid="product-name-input"
                          />
                        </div>
                        <div>
                          <Label htmlFor="model">Modelo *</Label>
                          <Input
                            id="model"
                            value={productForm.model}
                            onChange={(e) => setProductForm({...productForm, model: e.target.value})}
                            required
                            data-testid="product-model-input"
                          />
                        </div>
                        <div>
                          <Label htmlFor="category">Categoría *</Label>
                          <select
                            id="category"
                            value={productForm.category}
                            onChange={(e) => setProductForm({...productForm, category: e.target.value})}
                            className="w-full h-10 px-3 rounded-lg border border-secondary-border"
                            required
                            data-testid="product-category-select"
                          >
                            <option value="Verticales">Enfriadores Verticales</option>
                            <option value="Congeladores">Congeladores</option>
                            <option value="Maquinas de Hielo">Máquinas de Hielo</option>
                            <option value="Horizontales">Enfriadores Horizontales</option>
                            <option value="Conservadores">Conservadores</option>
                            <option value="Metal Frio">Metal Frío</option>
                          </select>
                        </div>
                        <div>
                          <Label htmlFor="price">Precio *</Label>
                          <Input
                            id="price"
                            type="number"
                            step="0.01"
                            value={productForm.price}
                            onChange={(e) => setProductForm({...productForm, price: e.target.value})}
                            required
                            data-testid="product-price-input"
                          />
                        </div>
                        <div>
                          <Label htmlFor="stock">Stock</Label>
                          <Input
                            id="stock"
                            type="number"
                            value={productForm.stock}
                            onChange={(e) => setProductForm({...productForm, stock: e.target.value})}
                            data-testid="product-stock-input"
                          />
                        </div>
                        <div className="flex items-center space-x-2">
                          <input
                            id="is_featured"
                            type="checkbox"
                            checked={productForm.is_featured}
                            onChange={(e) => setProductForm({...productForm, is_featured: e.target.checked})}
                            className="w-4 h-4"
                            data-testid="product-featured-checkbox"
                          />
                          <Label htmlFor="is_featured">Destacado</Label>
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="description">Descripción *</Label>
                        <Textarea
                          id="description"
                          value={productForm.description}
                          onChange={(e) => setProductForm({...productForm, description: e.target.value})}
                          rows={3}
                          required
                          data-testid="product-description-input"
                        />
                      </div>
                      <div>
                        <Label htmlFor="features">Características (una por línea)</Label>
                        <Textarea
                          id="features"
                          value={productForm.features}
                          onChange={(e) => setProductForm({...productForm, features: e.target.value})}
                          rows={4}
                          placeholder="LED\nGas R-290\nBajo consumo"
                          data-testid="product-features-input"
                        />
                      </div>
                      <div>
                        <Label htmlFor="image_url">URL de Imagen *</Label>
                        <Input
                          id="image_url"
                          value={productForm.image_url}
                          onChange={(e) => setProductForm({...productForm, image_url: e.target.value})}
                          required
                          placeholder="https://..."
                          data-testid="product-image-input"
                        />
                      </div>
                      <Button type="submit" className="w-full bg-primary text-white hover:bg-primary-hover rounded-full" data-testid="submit-product-button">
                        Crear Producto
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="products-list">
                {products.map((product) => (
                  <div key={product.id} className="border border-secondary-border rounded-lg p-4" data-testid={`product-${product.id}`}>
                    <img src={product.image_url} alt={product.name} className="w-full h-32 object-cover rounded-lg mb-3" />
                    <h3 className="font-bold text-primary mb-1" data-testid={`product-name-${product.id}`}>{product.name}</h3>
                    <p className="text-sm text-[#64748B] mb-2" data-testid={`product-category-${product.id}`}>{product.category}</p>
                    <p className="text-lg font-bold text-primary mb-3" data-testid={`product-price-${product.id}`}>${product.price.toLocaleString('es-MX')}</p>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => handleDeleteProduct(product.id)}
                        variant="destructive"
                        size="sm"
                        className="flex-1"
                        data-testid={`delete-product-${product.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="orders" data-testid="orders-content">
            <div className="bg-white rounded-xl p-6 shadow-md">
              <h2 className="text-2xl font-bold text-primary mb-6">Pedidos</h2>
              {orders.length === 0 ? (
                <p className="text-[#64748B] text-center py-8" data-testid="no-orders">No hay pedidos</p>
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
                        <span className="px-3 py-1 rounded-full text-sm font-medium bg-accent/10 text-accent" data-testid={`order-status-${order.id}`}>
                          {order.status}
                        </span>
                      </div>
                      <p className="text-sm text-[#64748B] mb-2" data-testid={`order-address-${order.id}`}>
                        Dirección: {order.shipping_address}
                      </p>
                      <p className="font-bold text-primary" data-testid={`order-total-${order.id}`}>
                        Total: ${order.total.toLocaleString('es-MX')}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="quotes" data-testid="quotes-content">
            <div className="bg-white rounded-xl p-6 shadow-md">
              <h2 className="text-2xl font-bold text-primary mb-6">Cotizaciones</h2>
              {quotes.length === 0 ? (
                <p className="text-[#64748B] text-center py-8" data-testid="no-quotes">No hay cotizaciones</p>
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
                        <span className="px-3 py-1 rounded-full text-sm font-medium bg-status-warning/10 text-status-warning" data-testid={`quote-status-${quote.id}`}>
                          {quote.status}
                        </span>
                      </div>
                      {quote.items?.map((item, idx) => (
                        <div key={idx} className="text-sm mb-1" data-testid={`quote-item-${quote.id}-${idx}`}>
                          {item.product_name} x {item.quantity}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminPanel;
