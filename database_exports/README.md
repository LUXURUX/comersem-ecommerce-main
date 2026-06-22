# Database Exports for Comersem E-commerce

This directory contains JSON exports of the MongoDB database collections. These files are safe to commit to version control as they don't contain sensitive information (passwords are hashed, and API keys are in .env files).

## 📁 Exported Collections

- **products.json** - Product catalog (refrigeration equipment)
- **users.json** - User accounts (passwords are bcrypt hashed)
- **orders.json** - Customer orders
- **quotes.json** - Quote requests
- **carts.json** - Shopping cart data
- **export_metadata.json** - Export timestamp and metadata

## 🔄 How to Use

### Export Current Database
```bash
cd /app/backend
python export_db.py
```

This will create/update JSON files in `/app/database_exports/` with the current database state.

### Import Database (Restore)
```bash
cd /app/backend
python import_db.py
```

This will import all collections from the JSON files into your MongoDB database.

## ⚠️ Important Notes

### Sensitive Data
- User passwords are **bcrypt hashed** - safe to commit
- API keys and secrets are in `.env` files - **NOT** in these exports
- No credit card or payment information is stored

### When to Export
Export the database when you:
- Add new sample products
- Update user roles or permissions
- Want to backup the current state
- Before making major changes

### Git Workflow
```bash
# After making database changes
cd /app/backend
python export_db.py

# Commit the exports
git add /app/database_exports/
git commit -m "Update database exports"
git push
```

## 🚀 Using Exports in New Environment

When setting up the application in a new environment:

1. Clone the repository
2. Install dependencies
3. Configure `.env` files
4. Run: `python import_db.py`
5. Database will be populated with sample data

## 📊 Current Export Statistics

Last export: Check `export_metadata.json` for timestamp

- Products: 10 items (refrigeration equipment)
- Users: 2 accounts (including admin)
- Orders: 1 sample order
- Quotes: 1 sample quote
- Carts: 2 active carts

## 🔐 Security

These exports are safe for version control because:
- ✅ Passwords are hashed with bcrypt
- ✅ No API keys or secrets included
- ✅ No sensitive customer information
- ✅ No payment or credit card data
- ✅ MongoDB ObjectIds are converted to strings

## 📝 Sample Data Included

The exports include sample data for:
- Commercial refrigeration products (8 categories)
- Admin user account
- Test customer data
- Sample orders and quotes

Perfect for development, testing, and demos!
