# Comersem E-commerce

E-commerce completo para refrigeración comercial inspirado en el diseño de Huawei México.

## 🚀 Características

### Frontend
 **Diseño Premium**: Inspirado con colores azul marino corporativos
- **Responsive**: Compatible con dispositivos móviles y desktop
- **Animaciones**: Transiciones suaves con Framer Motion
- **Catálogo de Productos**: Con filtros por categoría
- **Carrito de Compras**: Sistema completo de gestión de carrito
- **Checkout**: Integración con MercadoPago
- **Sistema de Autenticación**: Login/Registro de usuarios
- **Dashboard de Usuario**: Historial de pedidos y cotizaciones
- **Panel de Administración**: Gestión de productos, pedidos y cotizaciones
- **WhatsApp Integration**: Botones de contacto directo

### Backend
- **API RESTful**: FastAPI con validación Pydantic
- **Base de Datos**: MongoDB con Motor (async)
- **Autenticación**: JWT con bcrypt
- **Pagos**: Integración con MercadoPago
- **CRUD Completo**: Productos, usuarios, pedidos, cotizaciones

## 📋 Requisitos Previos

- Python 3.11+
- Node.js 16.20.2+
- MongoDB
- Cuenta de MercadoPago (para pagos)

## 🔧 Configuración

### 1. Variables de Entorno

#### Backend (.env)
```env
MONGO_URL="mongodb://localhost:27017"
DB_NAME="comersem_db"
CORS_ORIGINS="*"
JWT_SECRET="comersem_secret_key_change_in_production"
JWT_ALGORITHM="HS256"
JWT_EXPIRATION_HOURS=24

# MercadoPago - Obtén tus credenciales en: https://www.mercadopago.com.mx/developers/panel
MERCADOPAGO_ACCESS_TOKEN="TEST-YOUR-ACCESS-TOKEN"
MERCADOPAGO_PUBLIC_KEY="TEST-YOUR-PUBLIC-KEY"
```

#### Frontend (.env)
```env
REACT_APP_BACKEND_URL=https://your-app.preview.emergentagent.com
REACT_APP_MERCADOPAGO_PUBLIC_KEY="TEST-YOUR-PUBLIC-KEY"
```

### 2. Instalación de Dependencias

#### Backend
```bash
cd /app/backend
pip install -r requirements.txt
```

#### Frontend
```bash
cd /app/frontend
yarn install
```

### 3. Inicializar Base de Datos

```bash
cd /app/backend
python seed_db.py
```

Esto creará:
- 8 productos de ejemplo
- Usuario admin: `admin@comersem.com.mx` / `admin123`

## 🚀 Ejecución

Los servicios se ejecutan automáticamente con Supervisor. Si necesitas reiniciarlos:

```bash
# Reiniciar backend
sudo supervisorctl restart backend

# Reiniciar frontend
sudo supervisorctl restart frontend

# Ver estado
sudo supervisorctl status
```

## 👥 Usuarios de Prueba

### Administrador
- Email: `admin@comersem.com.mx`
- Password: `admin123`
- Acceso al panel de administración en `/admin`

## 🔑 Integración con MercadoPago

Para configurar MercadoPago:

1. Crea una cuenta en [MercadoPago](https://www.mercadopago.com.mx)
2. Ve a [Panel de Desarrolladores](https://www.mercadopago.com.mx/developers/panel)
3. Obtén tus credenciales de prueba (sandbox):
   - `Access Token`
   - `Public Key`
4. Actualiza los archivos `.env` con tus credenciales
5. Reinicia los servicios

### Tarjetas de Prueba

Para probar pagos en modo sandbox:
- **Visa aprobada**: 4509 9535 6623 3704
- **Mastercard aprobada**: 5031 7557 3453 0604
- Fecha: Cualquier fecha futura
- CVV: Cualquier 3 dígitos

## 📱 Rutas Principales

### Públicas
- `/` - Página principal
- `/productos` - Catálogo de productos
- `/producto/:id` - Detalle de producto
- `/login` - Iniciar sesión
- `/registro` - Crear cuenta

### Privadas (requieren autenticación)
- `/carrito` - Carrito de compras
- `/checkout` - Proceso de pago
- `/dashboard` - Panel del usuario
- `/payment/success` - Pago exitoso
- `/payment/pending` - Pago pendiente
- `/payment/failure` - Pago fallido

### Admin (requiere rol admin)
- `/admin` - Panel de administración

## 🎨 Diseño

- **Colores**: Azul marino (#002B49) y tonos blancos
- **Tipografía**: Manrope (Google Fonts)
- **Framework CSS**: Tailwind CSS
- **Componentes**: Shadcn/UI con Radix UI
- **Animaciones**: Framer Motion

## 🛠️ Tecnologías

### Frontend
- React 19
- React Router DOM
- Axios
- Tailwind CSS
- Shadcn/UI
- Framer Motion
- MercadoPago SDK React

### Backend
- FastAPI
- Motor (MongoDB async)
- Pydantic
- JWT (python-jose)
- Bcrypt
- MercadoPago SDK Python

## 📊 Estructura del Proyecto

```
/app
├── backend/
│   ├── server.py          # API principal
│   ├── models.py          # Modelos Pydantic
│   ├── auth.py            # Autenticación JWT
│   ├── seed_db.py         # Datos de ejemplo
│   ├── requirements.txt   # Dependencias Python
│   └── .env              # Variables de entorno
├── frontend/
│   ├── src/
│   │   ├── pages/        # Páginas React
│   │   ├── components/   # Componentes React
│   │   ├── context/      # Context API
│   │   ├── App.js        # Componente principal
│   │   └── index.css     # Estilos globales
│   ├── package.json
│   └── .env
└── README.md
```

## 🔒 Seguridad

- Contraseñas hasheadas con bcrypt
- Tokens JWT para autenticación
- Validación de datos con Pydantic
- CORS configurado
- Variables de entorno para secretos

## 📞 Contacto

- WhatsApp: 33 1902 5608
- Email: ventas@comersem.com.mx
- Dirección: Prol. Gigantes #111, Tonalá, Jalisco

## 📝 Próximos Pasos

1. **Configurar MercadoPago**:
   - Obtén tus credenciales de producción
   - Actualiza los archivos `.env`
   - Prueba el flujo de pago completo

2. **Personalizar Contenido**:
   - Actualiza productos en el panel de admin
   - Personaliza textos e imágenes
   - Ajusta colores según tu marca

3. **Optimizaciones**:
   - Configura CDN para imágenes
   - Implementa caché
   - Optimiza SEO

---

**Desarrollado con Emergent AI** 🚀
