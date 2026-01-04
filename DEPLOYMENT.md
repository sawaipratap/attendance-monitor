# Vercel Deployment Guide

## Prerequisites

Before deploying, you need:

1. **Microsoft Azure App Registration** (for authentication):
   - Client ID
   - Tenant ID
   - Redirect URI will be your Vercel URL

2. **GitHub Account** (for code deployment)

## Step 1: Create .env File

Create a `.env` file in the `webApp` directory with your Microsoft Azure credentials:

```env
# Microsoft Azure AD Authentication
NEXT_PUBLIC_AZURE_CLIENT_ID="your-client-id-here"
NEXT_PUBLIC_AZURE_TENANT_ID="your-tenant-id-here"

# Database (will be auto-populated by Vercel Postgres)
# POSTGRES_URL=""
# POSTGRES_PRISMA_URL=""
# POSTGRES_URL_NON_POOLING=""
```

> **Important**: Add your actual Azure Client ID and Tenant ID from your Azure Portal.

## Step 2: Push Code to GitHub

```bash
# Initialize git repository (if not already done)
cd /Users/sawaipratap/Desktop/Projects/AttendanceMonitor/webApp
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit: Next.js migration with Prisma"

# Create a new repository on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/attendance-monitor.git
git branch -M main
git push -u origin main
```

## Step 3: Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) and sign in with GitHub
2. Click "Add New Project"
3. Import your `attendance-monitor` repository
4. Configure the project:
   - **Framework Preset**: Next.js
   - **Root Directory**: `webApp` (if monorepo) or `.` (if just the web app)
   - **Build Command**: `npm run build` (auto-detected)
   - **Output Directory**: `.next` (auto-detected)

## Step 4: Add Vercel Postgres

1. In your Vercel project dashboard, go to the "Storage" tab
2. Click "Create Database"
3. Select "Postgres"
4. Choose a name (e.g., "attendance-db")
5. Select a region (choose closest to your users)
6. Click "Create"

Vercel will automatically add these environment variables to your project:
- `POSTGRES_URL`
- `POSTGRES_PRISMA_URL`
- `POSTGRES_URL_NON_POOLING`

## Step 5: Add Environment Variables

In Vercel project settings → Environment Variables, add:

```
NEXT_PUBLIC_AZURE_CLIENT_ID=your-client-id
NEXT_PUBLIC_AZURE_TENANT_ID=your-tenant-id
```

> **Note**: The database URLs are already added by Vercel Postgres.

## Step 6: Run Database Migrations

After deployment, run migrations using Vercel CLI or through the web interface:

### Option A: Using Vercel CLI

```bash
npm i -g vercel

# Link your project
vercel link

# Run migration
vercel env pull .env.local
npx prisma migrate deploy
```

### Option B: Using Prisma Studio MCP Tool

If available, use the Prisma Studio tool to manage migrations visually.

## Step 7: Update Azure Redirect URI

1. Go to Azure Portal → App Registrations
2. Select your app
3. Go to "Authentication"
4. Add your Vercel URL as a redirect URI:
   - `https://your-app.vercel.app` (Production)
   - `https://your-app-git-branch.vercel.app` (Preview deployments)

## Step 8: Verify Deployment

1. Visit your Vercel URL
2. Test the Microsoft login flow
3. Complete onboarding
4. Verify data is saved to database

## Troubleshooting

### Migration Errors

If migrations fail:

```bash
# Reset database (WARNING: deletes all data)
npx prisma migrate reset --force

# Or manually run migrations
npx prisma migrate deploy
```

### Database Connection Issues

- Check that environment variables are set correctly in Vercel
- Verify Postgres database is provisioned and running
- Check Prisma connection string format

### Authentication Issues

- Verify Azure redirect URIs include your Vercel URLs
- Check that `NEXT_PUBLIC_AZURE_CLIENT_ID` is correct
- Ensure email domain restriction (`stu.upes.ac.in`) is configured

## Next Steps After Deployment

1. Test complete user flow
2. Monitor for errors in Vercel logs
3. Set up monitoring/analytics if needed
4. Consider adding error tracking (e.g., Sentry)
