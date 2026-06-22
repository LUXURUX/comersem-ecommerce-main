"""
Database Import Script for Comersem E-commerce
Imports collections from JSON export files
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

async def import_database():
    """Import all collections from JSON files"""
    client = AsyncIOMotorClient(mongo_url)
    db = client[db_name]
    
    export_dir = Path("/app/database_exports")
    
    if not export_dir.exists():
        print(f"❌ Export directory not found: {export_dir}")
        return
    
    print("📥 Starting database import...")
    print(f"📁 Import directory: {export_dir}")
    
    # Find all JSON files (except metadata)
    json_files = [f for f in export_dir.glob("*.json") if f.name != "export_metadata.json"]
    
    for json_file in json_files:
        collection_name = json_file.stem
        
        try:
            # Read JSON file
            with open(json_file, 'r', encoding='utf-8') as f:
                documents = json.load(f)
            
            if documents:
                collection = db[collection_name]
                
                # Clear existing data (optional - comment out to keep existing data)
                # await collection.delete_many({})
                
                # Convert string dates back to datetime where needed
                for doc in documents:
                    # Remove _id if it's a string (MongoDB will create new ObjectIds)
                    if '_id' in doc and isinstance(doc['_id'], str):
                        del doc['_id']
                    
                    # Convert ISO date strings back to datetime
                    for key in ['created_at', 'updated_at']:
                        if key in doc and isinstance(doc[key], str):
                            doc[key] = datetime.fromisoformat(doc[key].replace('Z', '+00:00'))
                
                # Insert documents
                result = await collection.insert_many(documents)
                print(f"✅ Imported {len(result.inserted_ids)} documents into '{collection_name}'")
            else:
                print(f"⚠️  No documents to import for '{collection_name}'")
                
        except Exception as e:
            print(f"❌ Error importing '{collection_name}': {str(e)}")
    
    print(f"\n✅ Database import complete!")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(import_database())
