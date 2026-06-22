import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
from datetime import datetime, timezone
import uuid

load_dotenv("/app/backend/.env")

mongo_url = os.environ['MONGO_URL']
db_name = os.environ['DB_NAME']

async def seed_data():
    client = AsyncIOMotorClient(mongo_url)
    db = client[db_name]
    
    # Check if products already exist
    existing_products = await db.products.count_documents({})
    if existing_products > 0:
        print(f"Database already has {existing_products} products. Skipping seed.")
        return
    
    # Sample products
    products = [
        {
            "id": str(uuid.uuid4()),
            "name": "Enfriador Vertical Institucional",
            "model": "EV-LI-500",
            "category": "Verticales",
            "description": "Enfriador vertical de alta capacidad, ideal para restaurantes y comercios. Temperatura de -2°C a 8°C con iluminación LED y gas ecológico R-290.",
            "features": [
                "Iluminación LED",
                "Gas R-290 ecológico",
                "Temperatura -2°C a 8°C",
                "Puertas de vidrio anti-empañe",
                "Certificación ISO 9001"
            ],
            "price": 15999.00,
            "image_url": "https://images.unsplash.com/photo-1769867967096-e31141e37d49?crop=entropy&cs=srgb&fm=jpg&q=85",
            "stock": 10,
            "is_featured": True,
            "created_at": datetime.now(timezone.utc)
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Enfriador Vertical Bajo Cero",
            "model": "EV-LBC-600",
            "category": "Verticales",
            "description": "Sistema de enfriamiento bajo cero con tecnología avanzada. Perfecto para productos que requieren temperaturas extremas.",
            "features": [
                "Bajo Cero",
                "LED integrado",
                "Sistema anti-empañe",
                "Alta eficiencia energética",
                "Construcción en acero inoxidable"
            ],
            "price": 18500.00,
            "image_url": "https://images.unsplash.com/photo-1769867967096-e31141e37d49?crop=entropy&cs=srgb&fm=jpg&q=85",
            "stock": 8,
            "is_featured": True,
            "created_at": datetime.now(timezone.utc)
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Congelador Auto Servicio",
            "model": "CG-AS-300",
            "category": "Congeladores",
            "description": "Congelador horizontal con tapa deslizable, ideal para tiendas de autoservicio y supermercados.",
            "features": [
                "Auto Servicio",
                "Tapa deslizable de vidrio",
                "Gas R-290",
                "Bajo consumo energético",
                "Gran capacidad de almacenamiento"
            ],
            "price": 12999.00,
            "image_url": "https://images.pexels.com/photos/11733649/pexels-photo-11733649.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
            "stock": 15,
            "is_featured": True,
            "created_at": datetime.now(timezone.utc)
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Congelador Tipo Cofre",
            "model": "CG-TC-500",
            "category": "Congeladores",
            "description": "Congelador tipo cofre de alta capacidad con sistema de refrigeración eficiente.",
            "features": [
                "Tipo Cofre",
                "Alta capacidad",
                "Gas R-290 ecológico",
                "Construcción robusta",
                "Fácil limpieza"
            ],
            "price": 10500.00,
            "image_url": "https://images.pexels.com/photos/11733649/pexels-photo-11733649.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940",
            "stock": 12,
            "is_featured": False,
            "created_at": datetime.now(timezone.utc)
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Máquina de Hielo 1 Tonelada",
            "model": "MHOR-1",
            "category": "Maquinas de Hielo",
            "description": "Producción industrial de hasta 1,000 kg de hielo por día. Perfecta para alta demanda en hoteles y restaurantes.",
            "features": [
                "1,000 kg/día producción",
                "Industrial",
                "Sistema automático",
                "Bajo mantenimiento",
                "Eficiencia energética certificada"
            ],
            "price": 45000.00,
            "image_url": "https://images.unsplash.com/photo-1716450044819-0f50b1aa672e?crop=entropy&cs=srgb&fm=jpg&q=85",
            "stock": 5,
            "is_featured": True,
            "created_at": datetime.now(timezone.utc)
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Máquina de Hielo 500 kg",
            "model": "MHOR-500",
            "category": "Maquinas de Hielo",
            "description": "Máquina compacta para producción de 500 kg de hielo diarios. Ideal para negocios medianos.",
            "features": [
                "500 kg/día",
                "Compacta",
                "Fácil instalación",
                "Sistema de filtrado integrado",
                "Bajo consumo"
            ],
            "price": 28000.00,
            "image_url": "https://images.unsplash.com/photo-1716450044819-0f50b1aa672e?crop=entropy&cs=srgb&fm=jpg&q=85",
            "stock": 7,
            "is_featured": False,
            "created_at": datetime.now(timezone.utc)
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Enfriador Horizontal Convencional",
            "model": "EH-LC-400",
            "category": "Horizontales",
            "description": "Enfriador horizontal con sistema de pared fría y aire forzado para máxima conservación.",
            "features": [
                "Pared fría",
                "Aire forzado",
                "Gas R-290",
                "Temperatura regulable",
                "Diseño ergonómico"
            ],
            "price": 16500.00,
            "image_url": "https://images.unsplash.com/photo-1571769562670-f1080680566b?crop=entropy&cs=srgb&fm=jpg&q=85",
            "stock": 6,
            "is_featured": False,
            "created_at": datetime.now(timezone.utc)
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Metal Frío Sub Zero",
            "model": "MF-SZ-PRO",
            "category": "Metal Frio",
            "description": "Tecnología Sub Zero utilizada por las principales cerveceras mundiales. Máxima eficiencia y rendimiento.",
            "features": [
                "Sub Zero",
                "Tecnología cervecera",
                "Máxima eficiencia",
                "Acero inoxidable premium",
                "Control digital de temperatura"
            ],
            "price": 65000.00,
            "image_url": "https://images.unsplash.com/photo-1746343365753-5ddd9f7f3994?crop=entropy&cs=srgb&fm=jpg&q=85",
            "stock": 3,
            "is_featured": True,
            "created_at": datetime.now(timezone.utc)
        }
    ]
    
    # Insert products
    result = await db.products.insert_many(products)
    print(f"✅ Inserted {len(result.inserted_ids)} products")
    
    # Create admin user
    from passlib.context import CryptContext
    pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
    
    admin_user = {
        "email": "admin@comersem.com.mx",
        "password": pwd_context.hash("admin123"),
        "full_name": "Admin Comersem",
        "company_name": "Comersem",
        "phone": "33 1902 5608",
        "address": "Prol. Gigantes #111, Tonalá, Jalisco",
        "role": "admin",
        "created_at": datetime.now(timezone.utc)
    }
    
    existing_admin = await db.users.find_one({"email": admin_user["email"]})
    if not existing_admin:
        await db.users.insert_one(admin_user)
        print("✅ Created admin user: admin@comersem.com.mx / admin123")
    else:
        print("⚠️  Admin user already exists")
    
    client.close()
    print("✅ Database seeding completed!")

if __name__ == "__main__":
    asyncio.run(seed_data())
