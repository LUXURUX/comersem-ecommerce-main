# Database Management Guide

## 📦 Database Exports to GitHub

This project includes automated database export/import scripts that allow you to version control your database schema and sample data.

## 🗄️ What's Exported

All MongoDB collections are exported to JSON files in `/app/database_exports/`:

- **products.json** (10 items) - Product catalog
- **users.json** (2 accounts) - User accounts with hashed passwords
- **orders.json** - Customer orders
- **quotes.json** - Quote requests  
- **carts.json** - Shopping cart data
- **export_metadata.json** - Export information

## 🔐 Security & Privacy

### ✅ Safe to Commit
- User passwords are **bcrypt hashed** (not plaintext)
- No API keys or secrets (stored in `.env` files)
- No payment or credit card information
- MongoDB ObjectIds converted to strings

### ❌ Never Committed
- `.env` files (API keys, secrets)
- `node_modules/` directory
- Database binary files
- Log files

## 🚀 Quick Start

### 1. Export Database to JSON
```bash
cd /app/backend
python export_db.py
```

**Output:**
```
🗄️  Starting database export...
✅ Exported 10 documents from 'products'
✅ Exported 2 documents from 'users'
✅ Database export complete!
```

### 2. Commit to GitHub
```bash
git add database_exports/
git commit -m "Export database: Add latest products and sample data"
git push origin main
```

### 3. Import in New Environment
```bash
# After cloning repository
cd /app/backend
python import_db.py
```

## 📋 Common Workflows

### Adding New Products
```bash
# 1. Add products via admin panel or seed script
# 2. Export database
python export_db.py

# 3. Commit to git
git add database_exports/products.json
git commit -m "Add new refrigeration products"
git push
```

### Creating Sample Data for Testing
```bash
# 1. Create/modify seed_db.py with test data
# 2. Run seed script
python seed_db.py

# 3. Export to JSON
python export_db.py

# 4. Commit
git add database_exports/
git commit -m "Update sample data for testing"
git push
```

### Restoring Database from Backup
```bash
# Import will restore all collections from JSON files
cd /app/backend
python import_db.py
```

## 🔄 Automation Options

### Option 1: Pre-commit Hook
Create `.git/hooks/pre-commit`:
```bash
#!/bin/bash
cd /app/backend
python export_db.py
git add /app/database_exports/
```

### Option 2: GitHub Actions
Create `.github/workflows/export-db.yml`:
```yaml
name: Export Database
on:
  push:
    paths:
      - 'backend/seed_db.py'
      
jobs:
  export:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Export Database
        run: |
          cd backend
          python export_db.py
          git add database_exports/
          git commit -m "Auto-export database" || true
          git push
```

## 📊 Export Statistics

Check `export_metadata.json` for:
- Export timestamp
- Database name
- Collections exported
- Export version

Example:
```json
{
  "exported_at": "2026-02-27T00:58:10.854700",
  "database_name": "comersem_db",
  "collections_exported": ["products", "users", "orders"],
  "export_version": "1.0"
}
```

## 🛠️ Advanced Usage

### Selective Export
Modify `export_db.py` to export only specific collections:
```python
collections = ['products']  # Export only products
```

### Custom Export Location
```python
export_dir = Path("/custom/path/exports")
```

### Export with Filters
```python
# Export only featured products
documents = await collection.find({"is_featured": True}).to_list(None)
```

## 🐛 Troubleshooting

### Export Failed
```bash
# Check MongoDB connection
mongo --eval "db.adminCommand('ping')"

# Verify .env configuration
cat /app/backend/.env | grep MONGO_URL
```

### Import Failed
```bash
# Check if export files exist
ls -la /app/database_exports/

# Check file format
cat /app/database_exports/products.json | python -m json.tool
```

### Merge Conflicts
If two developers export simultaneously:
```bash
# Use the latest export
git checkout --theirs database_exports/products.json

# Or manually merge product additions
```

## 📝 Best Practices

1. **Export before major changes**: Always export before modifying database schema
2. **Descriptive commit messages**: `git commit -m "Add ice machine products"`
3. **Regular exports**: Export weekly or after significant changes
4. **Review exports**: Check JSON files before committing
5. **Test imports**: Verify imports work in development before production

## 🔗 Integration with Deployment

### Development → Staging
```bash
# Export from development
python export_db.py

# Commit and push
git push origin develop

# On staging server
git pull origin develop
python import_db.py
```

### Staging → Production
```bash
# Review changes carefully
git diff main develop -- database_exports/

# Merge and deploy
git checkout main
git merge develop
python import_db.py  # On production
```

## ⚡ Performance Tips

- Exports are fast (< 1 second for typical e-commerce data)
- JSON files are small (< 100KB for 1000 products)
- Git handles JSON diffs efficiently
- Consider compression for large datasets

## 🎯 Use Cases

✅ **Perfect for:**
- Versioning product catalog
- Sharing sample data with team
- Testing and development
- Database migrations
- Backup and recovery

❌ **Not suitable for:**
- Production database backups (use MongoDB Atlas)
- Large-scale data (> 10,000 records)
- Real-time synchronization
- Sensitive personal data

---

**Ready to push to GitHub!** Your database exports are safe, organized, and ready for version control. 🚀
