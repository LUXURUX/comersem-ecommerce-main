from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import Optional, List
from datetime import datetime
from bson import ObjectId

# User Models
class UserBase(BaseModel):
    email: EmailStr
    full_name: str
    company_name: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    role: str = "customer"  # customer or admin

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(UserBase):
    id: str
    created_at: datetime

# Product Models
class ProductCreate(BaseModel):
    name: str
    model: str
    category: str  # Verticales, Congeladores, Máquinas de Hielo, etc.
    description: str
    features: List[str]
    price: float
    image_url: str
    stock: int = 0
    is_featured: bool = False
    specifications: Optional[dict] = None

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    model: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    features: Optional[List[str]] = None
    price: Optional[float] = None
    image_url: Optional[str] = None
    stock: Optional[int] = None
    is_featured: Optional[bool] = None
    specifications: Optional[dict] = None

class ProductResponse(ProductCreate):
    id: str
    created_at: datetime

# Cart Models
class CartItem(BaseModel):
    product_id: str
    quantity: int
    price: float

class CartCreate(BaseModel):
    user_id: str
    items: List[CartItem]

class CartResponse(BaseModel):
    id: str
    user_id: str
    items: List[CartItem]
    total: float
    updated_at: datetime

# Order Models
class OrderItem(BaseModel):
    product_id: str
    product_name: str
    quantity: int
    price: float

class OrderCreate(BaseModel):
    user_id: str
    items: List[OrderItem]
    total: float
    shipping_address: str
    payment_method: str = "mercadopago"

class OrderResponse(BaseModel):
    id: str
    user_id: str
    items: List[OrderItem]
    total: float
    status: str  # pending, paid, shipped, delivered, cancelled
    shipping_address: str
    payment_method: str
    payment_id: Optional[str] = None
    created_at: datetime
    updated_at: datetime

# Quote Models
class QuoteItem(BaseModel):
    product_id: str
    product_name: str
    quantity: int

class QuoteCreate(BaseModel):
    user_id: str
    items: List[QuoteItem]
    message: Optional[str] = None

class QuoteResponse(BaseModel):
    id: str
    user_id: str
    items: List[QuoteItem]
    message: Optional[str] = None
    status: str  # pending, quoted, accepted, rejected
    admin_response: Optional[str] = None
    quoted_price: Optional[float] = None
    created_at: datetime
    updated_at: datetime

# Payment Models
class PaymentPreferenceCreate(BaseModel):
    items: List[dict]
    payer: dict
    external_reference: str

class PaymentResponse(BaseModel):
    preference_id: str
    init_point: str
    payment_id: str
