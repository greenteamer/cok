# Deployment Guide

> Deployment strategies and configurations for Core of Keen applications

**Status:** Placeholder - To be completed in Phase 4
**Last Updated:** 2025-11-17

## Overview

This document will be updated as deployment requirements become clearer. Below are initial considerations and options.

## Deployment Options

### Option 1: Traditional VPS

**Providers:** DigitalOcean, Linode, Hetzner

**Pros:**
- Full control
- Predictable costs
- Simple setup

**Cons:**
- Manual scaling
- Server maintenance required

**Stack:**
```
VPS (Ubuntu 22.04)
├── PM2 (process manager)
├── Nginx (reverse proxy)
├── SQLite database file
└── Node.js runtime
```

### Option 2: Platform-as-a-Service

**Providers:** Render, Railway, Fly.io, Heroku

**Pros:**
- Zero-config deployment
- Automatic scaling
- Built-in monitoring

**Cons:**
- Higher cost
- Less control
- SQLite limitations on some platforms

### Option 3: Containerized

**Providers:** Docker + any cloud

**Pros:**
- Consistent environments
- Easy local testing
- Platform agnostic

**Cons:**
- More complex setup
- Need container registry

### Option 4: Serverless

**Providers:** Vercel, AWS Lambda, Cloudflare Workers

**Pros:**
- Auto-scaling
- Pay-per-use
- Global CDN

**Cons:**
- Cold starts
- SQLite needs separate storage
- More complex architecture

## Recommended Approach

### Phase 1-2: Single VPS

Deploy both API and web server on single VPS:

```
VPS (Ubuntu 22.04)
├── apps/api (port 4000)
├── apps/web (port 3000)
├── nginx (port 80/443)
│   ├── / → apps/web:3000
│   └── /graphql → apps/api:4000
└── SQLite at /var/lib/coreofkeen/database.db
```

### Phase 3-4: Separate Services

As traffic grows, separate concerns:

```
API Server (VPS/Container)
└── apps/api:4000

Web Server (VPS/Container)
└── apps/web:3000

Database (Future: PostgreSQL)
└── Managed database service
```

## Environment Variables

### API Server

```bash
# apps/api/.env
NODE_ENV=production
PORT=4000
DATABASE_PATH=/var/lib/coreofkeen/database.db
JWT_SECRET=<your-secret-key>
JWT_EXPIRES_IN=7d
CORS_ORIGIN=https://yourdomain.com
```

### Web Server

```bash
# apps/web/.env
NODE_ENV=production
PORT=3000
API_URL=http://localhost:4000/graphql
PUBLIC_API_URL=https://yourdomain.com/graphql
```

## Build Process

```bash
# Build all packages
pnpm build

# Build API
cd apps/api
pnpm build

# Build web
cd apps/web
pnpm build
```

## Health Checks

### API Server

```
GET /health
Response: { "status": "ok", "timestamp": "..." }
```

### Web Server

```
GET /health
Response: { "status": "ok", "timestamp": "..." }
```

## Monitoring

**To be determined in Phase 4**

Options:
- PM2 monitoring
- Sentry for error tracking
- Grafana + Prometheus for metrics
- UptimeRobot for uptime monitoring

## Backup Strategy

### SQLite Backup

```bash
# Daily backup script
#!/bin/bash
DATE=$(date +%Y%m%d)
sqlite3 /var/lib/coreofkeen/database.db \
  ".backup /backups/database-$DATE.db"

# Keep last 30 days
find /backups -name "database-*.db" -mtime +30 -delete
```

### File Uploads Backup

```bash
# Sync uploads to S3
aws s3 sync /var/lib/coreofkeen/uploads s3://bucket/uploads
```

## Rollback Plan

**To be determined in Phase 4**

## Related Documentation

- [Architecture Guide](./ARCHITECTURE.md) - System architecture
- [Development Guide](./DEVELOPMENT.md) - Local development

---

**Next Steps:**
1. Choose deployment platform (Phase 1)
2. Setup CI/CD pipeline (Phase 2)
3. Configure monitoring (Phase 3)
4. Implement backup strategy (Phase 3)
