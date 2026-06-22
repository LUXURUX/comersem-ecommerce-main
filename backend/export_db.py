"""
Database Export Script for Comersem E-commerce
Exports all collections to JSON files for version control and backup
"""
import asyncio
import json
from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv
from datetime import datetime
from pathlib import Path

load_dotenv("/app/backend/.env")

mongo_url = os.environ['MONGO_URL']
db_name = os.environ['DB_NAME']

async def export_database():
    """Export all collections to JSON files"""
    client = AsyncIOMotorClient(mongo_url)
    db = client[db_name]
    
    # Create exports directory
    export_dir = Path("/app/database_exports")
    export_dir.mkdir(exist_ok=True)
    
    # Collections to export
    collections = ['products', 'users', 'orders', 'quotes', 'carts', 'payments']
    
    print("🗄️  Starting database export...")
    print(f"📁 Export directory: {export_dir}")
    
    for collection_name in collections:
        try:
            collection = db[collection_name]
            
            # Get all documents
            cursor = collection.find({})
            documents = await cursor.to_list(length=None)
            
            if documents:
                # Convert ObjectId and datetime to strings for JSON serialization
                for doc in documents:
                    if '_id' in doc:
                        doc['_id'] = str(doc['_id'])
                    # Convert datetime objects
                    for key, value in doc.items():
                        if isinstance(value, datetime):
                            doc[key] = value.isoformat()
                
                # Export to JSON file
                export_file = export_dir / f"{collection_name}.json"
                with open(export_file, 'w', encoding='utf-8') as f:
                    json.dump(documents, f, indent=2, ensure_ascii=False)
                
                print(f"✅ Exported {len(documents)} documents from '{collection_name}' to {export_file}")
            else:
                print(f"⚠️  Collection '{collection_name}' is empty, skipping...")
                
        except Exception as e:
            print(f"❌ Error exporting '{collection_name}': {str(e)}")
    
    # Create metadata file
    metadata = {
        "exported_at": datetime.utcnow().isoformat(),
        "database_name": db_name,
        "collections_exported": collections,
        "export_version": "1.0"
    }
    
    metadata_file = export_dir / "export_metadata.json"
    with open(metadata_file, 'w', encoding='utf-8') as f:
        json.dump(metadata, f, indent=2)
    
    print(f"\n✅ Database export complete!")
    print(f"📊 Export metadata saved to {metadata_file}")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(export_database())
