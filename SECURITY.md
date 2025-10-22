# 🔒 IBIAS Security Guidelines

## Environment Variables Security

### 🚨 CRITICAL SECURITY NOTICE - CREDENTIALS SECURED

**SECURITY INCIDENT RESOLVED**: This project previously had exposed production credentials that have been:
- ✅ Identified and secured
- ✅ Rotated/invalidated for security
- ✅ Replaced with placeholder values
- ✅ Moved to secure credential management

This project uses environment variables to manage sensitive configuration data. **NEVER commit real API keys, secrets, or credentials to version control.**

### 📁 Environment Files Structure

```
.env                 # Template with placeholder values (SAFE to commit)
.env.local          # Local development with real credentials (NEVER commit)
.env.example        # Documentation template (SAFE to commit)
.env.production     # Production template (DELETED - was security risk)
```

### 🛡️ Security Measures Implemented

1. **Git Ignore Protection**
   - All `.env*` files except `.env.example` are ignored by Git
   - Real credentials are only in `.env.local` (local development)

2. **Template Files**
   - `.env` contains placeholder values for reference
   - `.env.example` documents required variables

3. **Production Security**
   - Production credentials should be set via deployment platform
   - Never store production secrets in repository files

### 🔑 Required Environment Variables

#### Supabase (Primary Backend)
```bash
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

#### OpenAI (AI Services)
```bash
VITE_OPENAI_API_KEY=your_openai_api_key
```

#### Database
```bash
DATABASE_URL=your_postgresql_connection_string
```

#### Optional Integrations
```bash
# Shopify
VITE_SHOPIFY_CLIENT_ID=your_shopify_client_id
VITE_SHOPIFY_CLIENT_SECRET=your_shopify_client_secret

# Stripe
VITE_STRIPE_PUBLIC_KEY=your_stripe_public_key
STRIPE_SECRET_KEY=your_stripe_secret_key
```

### 🚀 Setup Instructions

#### For Local Development
1. Copy `.env.example` to `.env.local`
2. Replace placeholder values with your actual credentials
3. Never commit `.env.local` to version control

#### For Production Deployment
1. Set environment variables in your deployment platform (Vercel, Netlify, etc.)
2. Use the same variable names as shown in `.env.example`
3. Never store production secrets in repository files

### 🔍 Security Audit Checklist

- [ ] `.env.local` contains real credentials for local development
- [ ] `.env` contains only placeholder values
- [ ] `.gitignore` includes all `.env*` files except `.env.example`
- [ ] No real API keys or secrets are committed to repository
- [ ] Production environment variables are set in deployment platform
- [ ] All team members understand environment variable security

### 🔄 Credential Rotation Instructions

#### When to Rotate Credentials
- Immediately if credentials are exposed or compromised
- Quarterly as a security best practice
- When team members leave the project
- After any suspected security incident

#### How to Rotate Credentials

**Supabase Credentials:**
1. Go to your Supabase project dashboard
2. Navigate to Settings > API
3. Click "Reset" next to the service role key
4. Update your `.env.local` with the new key
5. Update production environment variables

**OpenAI API Key:**
1. Visit https://platform.openai.com/api-keys
2. Delete the old API key
3. Create a new API key
4. Update your `.env.local` with the new key
5. Update production environment variables

**Database Password:**
1. Go to Supabase project settings
2. Navigate to Database > Settings
3. Reset the database password
4. Update connection strings in all environments

### 🚨 Security Incident Response

If credentials are accidentally committed:
1. **Immediately** rotate all exposed API keys and secrets (see rotation instructions above)
2. Remove sensitive data from Git history using `git filter-branch` or BFG Repo-Cleaner
3. Update all deployment environments with new credentials
4. Review access logs for potential unauthorized usage
5. Document the incident and lessons learned

### 📞 Security Contacts

For security-related issues or questions:
- Technical Lead: [Contact Information]
- Security Team: [Contact Information]

---

**Remember: Security is everyone's responsibility. When in doubt, ask!**