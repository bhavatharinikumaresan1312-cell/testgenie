# 🚀 TestGenie - Production Deployment Guide

Complete guide for deploying TestGenie to production environments.

---

## 📋 Pre-Deployment Checklist

### Security

- [ ] Change `JWT_SECRET_KEY` to a strong random value
- [ ] Use environment-specific `.env` files (never commit to git)
- [ ] Enable HTTPS/SSL certificates
- [ ] Configure CORS for production domains only
- [ ] Set up rate limiting
- [ ] Enable database backups
- [ ] Review and update all default passwords
- [ ] Set up monitoring and logging

### Configuration

- [ ] Update `OPENAI_API_KEY` with production key
- [ ] Configure production database credentials
- [ ] Set `APP_ENV=production`
- [ ] Update `CORS_ORIGINS` with production URLs
- [ ] Configure Google OAuth for production domain
- [ ] Set up CDN for static assets
- [ ] Configure email service (if needed)

---

## 🐳 Docker Deployment (Recommended)

### Step 1: Prepare Environment

Create `.env` file in project root:

```env
# OpenAI
OPENAI_API_KEY=sk-proj-your-production-key
OPENAI_MODEL=gpt-4o

# Database
DB_HOST=db
DB_PORT=3306
DB_USER=testgenie_prod
DB_PASSWORD=strong-random-password-here
DB_NAME=testgen_ai

# JWT
JWT_SECRET_KEY=use-python-secrets-token-hex-32-to-generate
JWT_EXPIRE_MINUTES=10080

# Google OAuth
GOOGLE_CLIENT_ID=your-production-google-client-id.apps.googleusercontent.com

# Application
APP_ENV=production
CORS_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

### Step 2: Build and Deploy

```bash
# Build images
docker-compose build

# Start services
docker-compose up -d

# Check logs
