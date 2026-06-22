from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, status
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
from pathlib import Path
import os
import logging
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from typing import List, Optional
import mercadopago

from models import (
    UserCreate, UserLogin, UserResponse,
    ProductCreate, ProductUpdate, ProductResponse,
    CartCreate, CartResponse, CartItem,
    OrderCreate, OrderResponse,
    QuoteCreate, QuoteResponse,
    PaymentPreferenceCreate, PaymentResponse
)
from auth import hash_password, verify_password, create_access_token, get_current_user, get_admin_user

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
db_name = os.environ['DB_NAME']

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    app.mongodb_client = AsyncIOMotorClient(mongo_url)
    app.database = app.mongodb_client[db_name]
    logging.info("Connected to MongoDB")
    yield
    # Shutdown
    app.mongodb_client.close()
    logging.info("Disconnected from MongoDB")

app = FastAPI(title="Comersem E-commerce API", lifespan=lifespan)
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ============= AUTH ENDPOINTS =============
@api_router.post("/auth/register", response_model=UserResponse)
async def register(user: UserCreate, request: Request):
    db = request.app.database
    
    # Check if user exists
    existing_user = await db.users.find_one({"email": user.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    user_dict = user.model_dump()
    user_dict["password"] = hash_password(user_dict["password"])
    user_dict["created_at"] = datetime.now(timezone.utc)
    user_dict["role"] = user_dict.get("role", "customer")
    
    result = await db.users.insert_one(user_dict)
    created_user = await db.users.find_one({"_id": result.inserted_id}, {"_id": 0, "password": 0})
    created_user["id"] = str(result.inserted_id)
    
    return UserResponse(**created_user)

@api_router.post("/auth/login")
async def login(credentials: UserLogin, request: Request):
    db = request.app.database
    
    user = await db.users.find_one({"email": credentials.email})
    if not user or not verify_password(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_access_token({"sub": str(user["_id"]), "email": user["email"], "role": user.get("role", "customer")})
    
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": str(user["_id"]),
            "email": user["email"],
            "full_name": user["full_name"],
            "role": user.get("role", "customer")
        }
    }

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(request: Request, current_user: dict = Depends(get_current_user)):
    db = request.app.database
    from bson import ObjectId
    
    user = await db.users.find_one({"_id": ObjectId(current_user["sub"])}, {"_id": 0, "password": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user["id"] = current_user["sub"]
    return UserResponse(**user)

# ============= PRODUCT ENDPOINTS =============
@api_router.post("/products", response_model=ProductResponse)
async def create_product(product: ProductCreate, request: Request, admin: dict = Depends(get_admin_user)):
    db = request.app.database
    import uuid
    
    product_dict = product.model_dump()
    product_dict["id"] = str(uuid.uuid4())
    product_dict["created_at"] = datetime.now(timezone.utc)
    
    await db.products.insert_one(product_dict)
    
    return ProductResponse(**product_dict)

@api_router.get("/products", response_model=List[ProductResponse])
async def get_products(request: Request, category: Optional[str] = None, featured: Optional[bool] = None):
    db = request.app.database
    
    query = {}
    if category:
        query["category"] = category
    if featured is not None:
        query["is_featured"] = featured
    
    products = await db.products.find(query, {"_id": 0}).to_list(100)
    for product in products:
        product["id"] = str(product.get("id", ""))
    
    return products

@api_router.get("/products/{product_id}", response_model=ProductResponse)
async def get_product(product_id: str, request: Request):
    db = request.app.database
    
    product = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    return ProductResponse(**product)

@api_router.put("/products/{product_id}", response_model=ProductResponse)
async def update_product(product_id: str, product_update: ProductUpdate, request: Request, admin: dict = Depends(get_admin_user)):
    db = request.app.database
    
    update_data = {k: v for k, v in product_update.model_dump().items() if v is not None}
    
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")
    
    result = await db.products.update_one({"id": product_id}, {"$set": update_data})
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    
    updated_product = await db.products.find_one({"id": product_id}, {"_id": 0})
    return ProductResponse(**updated_product)

@api_router.delete("/products/{product_id}")
async def delete_product(product_id: str, request: Request, admin: dict = Depends(get_admin_user)):
    db = request.app.database
    
    result = await db.products.delete_one({"id": product_id})
    
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    
    return {"message": "Product deleted successfully"}

# ============= CART ENDPOINTS =============
@api_router.get("/cart")
async def get_cart(request: Request, current_user: dict = Depends(get_current_user)):
    db = request.app.database
    
    cart = await db.carts.find_one({"user_id": current_user["sub"]}, {"_id": 0})
    
    if not cart:
        return {"user_id": current_user["sub"], "items": [], "total": 0}
    
    # Calculate total
    total = sum(item["price"] * item["quantity"] for item in cart.get("items", []))
    cart["total"] = total
    cart["id"] = cart.get("id", "")
    
    return cart

@api_router.post("/cart")
async def add_to_cart(item: CartItem, request: Request, current_user: dict = Depends(get_current_user)):
    db = request.app.database
    
    cart = await db.carts.find_one({"user_id": current_user["sub"]})
    
    if not cart:
        # Create new cart
        cart = {
            "user_id": current_user["sub"],
            "items": [item.model_dump()],
            "updated_at": datetime.now(timezone.utc)
        }
        result = await db.carts.insert_one(cart)
        cart["id"] = str(result.inserted_id)
    else:
        # Update existing cart
        items = cart.get("items", [])
        found = False
        
        for i, cart_item in enumerate(items):
            if cart_item["product_id"] == item.product_id:
                items[i]["quantity"] += item.quantity
                found = True
                break
        
        if not found:
            items.append(item.model_dump())
        
        await db.carts.update_one(
            {"user_id": current_user["sub"]},
            {"$set": {"items": items, "updated_at": datetime.now(timezone.utc)}}
        )
    
    return {"message": "Item added to cart"}

@api_router.delete("/cart/{product_id}")
async def remove_from_cart(product_id: str, request: Request, current_user: dict = Depends(get_current_user)):
    db = request.app.database
    
    await db.carts.update_one(
        {"user_id": current_user["sub"]},
        {"$pull": {"items": {"product_id": product_id}}}
    )
    
    return {"message": "Item removed from cart"}

@api_router.delete("/cart")
async def clear_cart(request: Request, current_user: dict = Depends(get_current_user)):
    db = request.app.database
    
    await db.carts.update_one(
        {"user_id": current_user["sub"]},
        {"$set": {"items": []}}
    )
    
    return {"message": "Cart cleared"}

# ============= ORDER ENDPOINTS =============
@api_router.post("/orders", response_model=OrderResponse)
async def create_order(order: OrderCreate, request: Request, current_user: dict = Depends(get_current_user)):
    db = request.app.database
    
    order_dict = order.model_dump()
    order_dict["user_id"] = current_user["sub"]
    order_dict["status"] = "pending"
    order_dict["created_at"] = datetime.now(timezone.utc)
    order_dict["updated_at"] = datetime.now(timezone.utc)
    
    result = await db.orders.insert_one(order_dict)
    order_dict["id"] = str(result.inserted_id)
    
    # Clear cart after order
    await db.carts.update_one(
        {"user_id": current_user["sub"]},
        {"$set": {"items": []}}
    )
    
    return OrderResponse(**order_dict)

@api_router.get("/orders", response_model=List[OrderResponse])
async def get_orders(request: Request, current_user: dict = Depends(get_current_user)):
    db = request.app.database
    
    orders = await db.orders.find({"user_id": current_user["sub"]}, {"_id": 0}).sort("created_at", -1).to_list(100)
    
    for order in orders:
        order["id"] = order.get("id", "")
    
    return orders

@api_router.get("/orders/{order_id}", response_model=OrderResponse)
async def get_order(order_id: str, request: Request, current_user: dict = Depends(get_current_user)):
    db = request.app.database
    
    order = await db.orders.find_one({"id": order_id, "user_id": current_user["sub"]}, {"_id": 0})
    
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    return OrderResponse(**order)

# ============= QUOTE ENDPOINTS =============
@api_router.post("/quotes", response_model=QuoteResponse)
async def create_quote(quote: QuoteCreate, request: Request, current_user: dict = Depends(get_current_user)):
    db = request.app.database
    
    quote_dict = quote.model_dump()
    quote_dict["user_id"] = current_user["sub"]
    quote_dict["status"] = "pending"
    quote_dict["created_at"] = datetime.now(timezone.utc)
    quote_dict["updated_at"] = datetime.now(timezone.utc)
    
    result = await db.quotes.insert_one(quote_dict)
    quote_dict["id"] = str(result.inserted_id)
    
    return QuoteResponse(**quote_dict)

@api_router.get("/quotes", response_model=List[QuoteResponse])
async def get_quotes(request: Request, current_user: dict = Depends(get_current_user)):
    db = request.app.database
    
    quotes = await db.quotes.find({"user_id": current_user["sub"]}, {"_id": 0}).sort("created_at", -1).to_list(100)
    
    for quote in quotes:
        quote["id"] = quote.get("id", "")
    
    return quotes

# ============= PAYMENT ENDPOINTS =============
@api_router.post("/payments/create-preference")
async def create_payment_preference(preference_data: PaymentPreferenceCreate, request: Request, current_user: dict = Depends(get_current_user)):
    try:
        access_token = os.getenv("MERCADOPAGO_ACCESS_TOKEN")
        if not access_token:
            raise HTTPException(status_code=500, detail="MercadoPago not configured")
        
        sdk = mercadopago.SDK(access_token)
        
        frontend_url = os.getenv("FRONTEND_URL", "http://localhost:3000")
        
        preference_body = {
            "items": preference_data.items,
            "payer": preference_data.payer,
            "back_urls": {
                "success": f"{frontend_url}/payment/success",
                "pending": f"{frontend_url}/payment/pending",
                "failure": f"{frontend_url}/payment/failure"
            },
            "auto_return": "approved",
            "external_reference": preference_data.external_reference
        }
        
        response = sdk.preference().create(preference_body)
        
        if response["status"] != 201:
            raise HTTPException(status_code=400, detail="Failed to create payment preference")
        
        preference = response["response"]
        
        # Save payment record
        payment_record = {
            "user_id": current_user["sub"],
            "preference_id": preference["id"],
            "external_reference": preference_data.external_reference,
            "status": "pending",
            "created_at": datetime.now(timezone.utc)
        }
        
        result = await request.app.database.payments.insert_one(payment_record)
        
        return {
            "preference_id": preference["id"],
            "init_point": preference["init_point"],
            "payment_id": str(result.inserted_id)
        }
    
    except Exception as e:
        logger.error(f"Payment error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/payments/webhook")
async def payment_webhook(request: Request):
    try:
        body = await request.json()
        
        notification_type = body.get("type")
        
        if notification_type == "payment":
            payment_id = body.get("data", {}).get("id")
            
            if payment_id:
                access_token = os.getenv("MERCADOPAGO_ACCESS_TOKEN")
                sdk = mercadopago.SDK(access_token)
                response = sdk.payment().get(payment_id)
                
                if response["status"] == 200:
                    payment = response["response"]
                    
                    # Update payment and order status
                    db = request.app.database
                    await db.payments.update_one(
                        {"preference_id": payment.get("preference_id")},
                        {"$set": {"status": payment["status"], "payment_id": payment_id}}
                    )
                    
                    if payment["status"] == "approved":
                        external_ref = payment.get("external_reference")
                        if external_ref:
                            await db.orders.update_one(
                                {"id": external_ref},
                                {"$set": {"status": "paid", "payment_id": payment_id}}
                            )
        
        return {"status": "received"}
    
    except Exception as e:
        logger.error(f"Webhook error: {str(e)}")
        return {"status": "error"}

# ============= ADMIN ENDPOINTS =============
@api_router.get("/admin/orders", response_model=List[OrderResponse])
async def get_all_orders(request: Request, admin: dict = Depends(get_admin_user)):
    db = request.app.database
    
    orders = await db.orders.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    
    for order in orders:
        order["id"] = order.get("id", "")
    
    return orders

@api_router.get("/admin/quotes", response_model=List[QuoteResponse])
async def get_all_quotes(request: Request, admin: dict = Depends(get_admin_user)):
    db = request.app.database
    
    quotes = await db.quotes.find({}, {"_id": 0}).sort("created_at", -1).to_list(1000)
    
    for quote in quotes:
        quote["id"] = quote.get("id", "")
    
    return quotes

@api_router.put("/admin/quotes/{quote_id}")
async def update_quote(quote_id: str, admin_response: str, quoted_price: float, request: Request, admin: dict = Depends(get_admin_user)):
    db = request.app.database
    
    result = await db.quotes.update_one(
        {"id": quote_id},
        {"$set": {
            "status": "quoted",
            "admin_response": admin_response,
            "quoted_price": quoted_price,
            "updated_at": datetime.now(timezone.utc)
        }}
    )
    
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Quote not found")
    
    return {"message": "Quote updated successfully"}

# Include router
app.include_router(api_router)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
async def health_check():
    return {"status": "ok"}
