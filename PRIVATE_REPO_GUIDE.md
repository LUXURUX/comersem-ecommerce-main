# 🔒 Private Repository Setup Guide

## Why Keep This Repository Private

Your Comersem e-commerce platform contains:
- ✅ **Business Logic**: Product pricing strategies, discount algorithms
- ✅ **Proprietary Code**: Custom checkout flow, inventory management
- ✅ **Database Schema**: Product structure, user data models
- ✅ **Integration Details**: MercadoPago setup, payment workflows
- ✅ **Admin Features**: Product management, order processing logic
- ✅ **Competitive Information**: Product catalog, pricing structure

**Recommendation:** ✅ KEEP PRIVATE

## Quick Setup: Create Private Repository

### Option 1: Via Emergent Dashboard (Easiest)

1. **In your Emergent project:**
   - Click "Save to GitHub" button
   - Connect your GitHub account (if not connected)
   
2. **Configure repository:**
   - Repository name: `comersem-ecommerce`
   - Visibility: **Select "Private"** ⬅️ IMPORTANT
   - Description: "Commercial refrigeration e-commerce platform"
   
3. **Push:**
   - Click "Push to GitHub"
   - ✅ Done! Repository is private

### Option 2: Create Private Repo Manually on GitHub

1. **Go to GitHub.com:**
   - Click "+" in top right → "New repository"
   
2. **Configure:**
   ```
   Repository name: comersem-ecommerce
   Description: Commercial refrigeration e-commerce platform (Private)
   Visibility: ○ Public  ● Private  ⬅️ SELECT THIS
   [ ] Initialize with README (leave unchecked)
   ```
   
3. **Click "Create repository"**

4. **Push your code:**
   ```bash
   cd /app
   git init
   git add .
   git commit -m "Initial commit: Comersem e-commerce platform"
   git remote add origin https://github.com/YOUR-USERNAME/comersem-ecommerce.git
   git push -u origin main
   ```

## Convert Existing Public Repository to Private

If you already pushed as public:

### Via GitHub Web Interface:

1. **Go to repository:** `https://github.com/YOUR-USERNAME/comersem-ecommerce`
2. **Click "Settings"** (gear icon)
3. **Scroll to bottom** → "Danger Zone"
4. **Click "Change visibility"**
5. **Select "Make private"**
6. **Type repository name to confirm**
7. **Click "I understand, make this repository private"**

### Via GitHub CLI:

```bash
gh repo edit YOUR-USERNAME/comersem-ecommerce --visibility private
```

## Access Management

### Who Should Have Access:

#### ✅ Full Access (Admin):
- **You** (owner)
- **CTO/Tech Lead**
- **Senior Developers**

#### ✅ Write Access (Developer):
- **Backend Developers**
- **Frontend Developers**
- **DevOps Engineers**

#### ✅ Read Access (View Only):
- **Project Managers**
- **QA Testers**
- **Designers** (if needed)

#### ❌ No Access:
- External contractors (unless NDA signed)
- Freelancers (use separate accounts)
- Marketing team
- General public

### Adding Team Members:

1. **Go to repository** → Settings → Collaborators
2. **Click "Add people"**
3. **Enter GitHub username or email**
4. **Select permission level:**
   - **Admin** - Full control
   - **Write** - Push code, but can't change settings
   - **Read** - View and clone only

### GitHub Organizations (Recommended for Teams):

Create an organization for better management:

1. **Create organization:** GitHub → Your profile → Organizations → "New organization"
2. **Choose "Team" plan** (free for private repos)
3. **Transfer repository** to organization
4. **Create teams:**
   - `@comersem/developers` - Write access
   - `@comersem/admins` - Admin access
   - `@comersem/qa` - Read access

## Security Best Practices

### 1. Branch Protection

Enable for `main` branch:

```
Settings → Branches → Add rule
✓ Require pull request reviews before merging
✓ Require status checks to pass
✓ Require branches to be up to date
✓ Include administrators
```

### 2. Secret Scanning

GitHub automatically scans private repos for secrets:

```
Settings → Security → Code security and analysis
✓ Enable secret scanning
✓ Enable push protection
```

### 3. Access Audit

Review access quarterly:

```bash
# List all collaborators
gh repo collaborator list YOUR-USERNAME/comersem-ecommerce

# Remove inactive users
gh repo collaborator remove INACTIVE-USER YOUR-USERNAME/comersem-ecommerce
```

### 4. Two-Factor Authentication

Require 2FA for all team members:

```
Organization → Settings → Authentication security
✓ Require two-factor authentication
```

## What's Protected in Private Repository

### ✅ Protected:
- All source code (frontend + backend)
- Database schema and models
- Business logic and algorithms
- API endpoints and routes
- Configuration files
- Database exports (pricing, products)
- Documentation (internal)
- Commit history
- Issues and pull requests
- GitHub Actions workflows

### ⚠️ Still Need .gitignore for:
- `.env` files (secrets, API keys)
- `node_modules/` (large dependencies)
- Build artifacts
- Log files
- Database credentials

## Cost Considerations

### GitHub Free Plan:
- ✅ Unlimited private repositories
- ✅ Unlimited collaborators
- ✅ 2,000 GitHub Actions minutes/month
- ✅ 500MB GitHub Packages storage

### GitHub Team Plan ($4/user/month):
- ✅ All Free features
- ✅ Protected branches
- ✅ Required reviewers
- ✅ Code owners
- ✅ Draft pull requests

**For this project:** GitHub Free is sufficient for small teams (<5 people)

## Deployment Considerations

### Private Repo + Public Deployment:

Your repository is private, but the deployed app is public:

```
Private GitHub Repository
    ↓ (Deploy)
Public Website: comersem.com.mx
```

**This is PERFECT** - Code is protected, site is accessible.

### Environment Variables:

Even with private repo, use `.env` files:

```bash
# ❌ BAD - Hardcoded in code (visible in repo)
MONGO_URL = "mongodb://user:pass@host:27017"

# ✅ GOOD - In .env file (not in repo)
MONGO_URL = process.env.MONGO_URL
```

## Sharing with External Developers

If you need to share with contractors:

### Option 1: Temporary Access
```bash
# Add as collaborator
gh repo collaborator add CONTRACTOR-USERNAME --permission write

# Remove after project
gh repo collaborator remove CONTRACTOR-USERNAME
```

### Option 2: Fork (Not Recommended)
Forking creates a copy - avoid for private repos.

### Option 3: Private Mirror
Create a separate repo with limited features:

```bash
# Create public version without sensitive logic
git clone --depth 1 comersem-ecommerce comersem-public
cd comersem-public
# Remove sensitive files
rm -rf admin/ backend/payment_logic.py
git push origin main
```

## Monitoring & Auditing

### 1. Check Repository Visibility

```bash
# Via GitHub CLI
gh repo view YOUR-USERNAME/comersem-ecommerce --json visibility

# Should return: "visibility": "private"
```

### 2. Review Access Logs

GitHub Settings → Security → Audit log

Monitor:
- Who cloned the repository
- Who accessed settings
- Who added collaborators
- Failed access attempts

### 3. Email Notifications

You'll receive alerts for:
- New collaborators added
- Repository visibility changed
- Secret scanning detections
- Dependabot security updates

## Legal Protection

### In Addition to Private Repo:

1. **License File:**
   ```bash
   # Add LICENSE file with proprietary license
   echo "Proprietary and Confidential" > LICENSE
   echo "Copyright $(date +%Y) Comersem" >> LICENSE
   git add LICENSE && git commit -m "Add proprietary license"
   ```

2. **README Warning:**
   ```markdown
   # ⚠️ PROPRIETARY SOFTWARE
   
   This repository contains proprietary business logic and trade secrets.
   Unauthorized copying, distribution, or use is strictly prohibited.
   
   © 2026 Comersem. All rights reserved.
   ```

3. **Contributor Agreements:**
   Require team members to sign NDA/IP assignment.

## Quick Verification Checklist

After setting to private:

```bash
# 1. Check visibility
gh repo view --json visibility

# 2. Verify you can access
git clone https://github.com/YOUR-USERNAME/comersem-ecommerce.git

# 3. Check team member can't access (log out first)
# Should see: "404 Not Found" if not logged in

# 4. Verify .env is not in repo
git ls-files | grep "\.env$"
# Should only show .env.example, not .env
```

## Emergency: Repository Was Public

If your private repo was accidentally made public:

### Immediate Actions:

1. **Make private immediately:**
   ```bash
   gh repo edit YOUR-USERNAME/comersem-ecommerce --visibility private
   ```

2. **Check if sensitive data was exposed:**
   ```bash
   git log --all --full-history -- "*/.env"
   git log --all --full-history -- "*/secrets*"
   ```

3. **Rotate ALL secrets:**
   - Change MongoDB password
   - Generate new JWT secret
   - Reset MercadoPago API keys
   - Update all API credentials

4. **Review access logs** for unexpected clones/forks

5. **Consider creating new repository** with clean history

## Recommended .gitignore for Private Repos

Even with private repos, use comprehensive `.gitignore`:

```bash
# Already included in /app/.gitignore:
.env
.env.local
*.env
node_modules/
__pycache__/
*.log
.DS_Store

# Additional for extra security:
secrets/
credentials/
*.key
*.pem
*.p12
config.local.*
```

## Summary

✅ **Action Required:** Set repository to **PRIVATE** when pushing

**Quick Steps:**
1. Use Emergent "Save to GitHub" → Select "Private"
2. Or create repo on GitHub → Choose "Private" visibility
3. Add team members as needed
4. Enable branch protection
5. Verify with: `gh repo view --json visibility`

**Your business logic is now protected!** 🔒✅

---

**Questions?**
- Check GitHub docs: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/setting-repository-visibility
- Contact support: support@github.com
