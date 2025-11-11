# Deployment Guide

This guide will walk you through deploying the Coaching Platform to production.

## Prerequisites

Before deploying, ensure you have:
- [ ] GitHub account
- [ ] Vercel account
- [ ] PostgreSQL database (Supabase/Neon/Railway)
- [ ] Stripe account
- [ ] AWS S3 or Cloudflare R2 account

## Step 1: Database Setup

### Option A: Supabase (Recommended for beginners)

1. Go to [supabase.com](https://supabase.com) and create an account
2. Create a new project
3. Wait for the database to be provisioned
4. Go to Settings > Database
5. Copy the connection string (Postgres URI)
6. Replace `[YOUR-PASSWORD]` with your actual password
7. Your `DATABASE_URL` will look like:
   ```
   postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres
   ```

### Option B: Neon (Recommended for production)

1. Go to [neon.tech](https://neon.tech) and create an account
2. Create a new project
3. Select your region
4. Copy the connection string
5. Your `DATABASE_URL` will look like:
   ```
   postgresql://[user]:[password]@[endpoint].neon.tech/[database]
   ```

### Option C: Railway

1. Go to [railway.app](https://railway.app) and create an account
2. Create a new project
3. Add PostgreSQL from the dashboard
4. Copy the connection string from the variables tab

## Step 2: Stripe Setup

1. **Create Stripe Account**
   - Go to [stripe.com](https://stripe.com)
   - Sign up and verify your account

2. **Get API Keys**
   - Go to Developers > API Keys
   - Copy your Publishable key (starts with `pk_`)
   - Copy your Secret key (starts with `sk_`)
   - For production, use live keys; for testing, use test keys

3. **Set Up Webhook**
   - Go to Developers > Webhooks
   - Click "Add endpoint"
   - Enter your URL: `https://your-domain.com/api/webhooks/stripe`
   - Select events to listen to:
     - `checkout.session.completed`
     - `customer.subscription.updated`
     - `customer.subscription.deleted`
   - Copy the webhook signing secret (starts with `whsec_`)

## Step 3: File Storage Setup

### Option A: AWS S3

1. **Create S3 Bucket**
   - Log in to AWS Console
   - Go to S3
   - Create a new bucket
   - Name: `coaching-platform-files` (or your choice)
   - Region: Choose closest to your users
   - Unblock public access if you want public URLs

2. **Create IAM User**
   - Go to IAM > Users
   - Create new user
   - Attach policy: `AmazonS3FullAccess` (or create custom policy)
   - Save Access Key ID and Secret Access Key

3. **Configure CORS** (optional, for direct uploads)
   ```json
   [
     {
       "AllowedHeaders": ["*"],
       "AllowedMethods": ["PUT", "POST", "GET"],
       "AllowedOrigins": ["https://your-domain.com"],
       "ExposeHeaders": []
     }
   ]
   ```

4. **Environment Variables**
   ```env
   STORAGE_ENDPOINT="https://s3.amazonaws.com"
   STORAGE_ACCESS_KEY_ID="your-access-key"
   STORAGE_SECRET_ACCESS_KEY="your-secret-key"
   STORAGE_BUCKET_NAME="coaching-platform-files"
   STORAGE_REGION="us-east-1"
   ```

### Option B: Cloudflare R2 (Cheaper)

1. **Create R2 Bucket**
   - Go to Cloudflare Dashboard
   - Navigate to R2
   - Create bucket
   - Name: `coaching-platform-files`

2. **Generate API Token**
   - Go to R2 > Manage R2 API Tokens
   - Create API token
   - Copy Access Key ID and Secret Access Key

3. **Environment Variables**
   ```env
   STORAGE_ENDPOINT="https://[account-id].r2.cloudflarestorage.com"
   STORAGE_ACCESS_KEY_ID="your-access-key"
   STORAGE_SECRET_ACCESS_KEY="your-secret-key"
   STORAGE_BUCKET_NAME="coaching-platform-files"
   STORAGE_REGION="auto"
   ```

## Step 4: Deploy to Vercel

1. **Push Code to GitHub**
   ```bash
   git add .
   git commit -m "Initial commit: Coaching Platform MVP"
   git push origin main
   ```

2. **Import to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "Import Project"
   - Select your GitHub repository
   - Click "Import"

3. **Configure Build Settings**
   - Framework Preset: Next.js
   - Build Command: `next build`
   - Output Directory: `.next`
   - Install Command: `npm install`

4. **Add Environment Variables**

   Go to Settings > Environment Variables and add:

   ```env
   # Database
   DATABASE_URL="your-database-url"

   # NextAuth
   NEXTAUTH_URL="https://your-domain.vercel.app"
   NEXTAUTH_SECRET="generate-new-secret"

   # Stripe
   STRIPE_SECRET_KEY="sk_live_..." or "sk_test_..."
   STRIPE_PUBLISHABLE_KEY="pk_live_..." or "pk_test_..."
   STRIPE_WEBHOOK_SECRET="whsec_..."

   # Storage
   STORAGE_ENDPOINT="your-storage-endpoint"
   STORAGE_ACCESS_KEY_ID="your-access-key"
   STORAGE_SECRET_ACCESS_KEY="your-secret-key"
   STORAGE_BUCKET_NAME="your-bucket-name"
   STORAGE_REGION="your-region"
   ```

   **To generate NEXTAUTH_SECRET:**
   ```bash
   openssl rand -base64 32
   ```

5. **Deploy**
   - Click "Deploy"
   - Wait for build to complete
   - Your app will be live at `https://your-project.vercel.app`

## Step 5: Initialize Database

1. **Access Vercel Terminal** or run locally with production DATABASE_URL:

   ```bash
   # Generate Prisma Client
   npx prisma generate

   # Push schema to database
   npx prisma db push
   ```

2. **Verify Database**
   ```bash
   npx prisma studio
   ```

## Step 6: Configure Custom Domain (Optional)

1. Go to Vercel project settings
2. Navigate to Domains
3. Add your domain
4. Update DNS records as instructed
5. Wait for DNS propagation
6. Update `NEXTAUTH_URL` to your custom domain

## Step 7: Test Production Deployment

1. **Test Registration**
   - Go to your deployed URL
   - Click "Get Started"
   - Register as both Coach and Client (different emails)

2. **Test Stripe Payment**
   - Use test card: `4242 4242 4242 4242`
   - Any future expiry date
   - Any CVC
   - Any ZIP code

3. **Test File Upload**
   - Log in as client
   - Try uploading a progress photo
   - Verify it appears in your storage bucket

4. **Test Messaging**
   - Send messages between coach and client
   - Verify they appear in real-time

## Step 8: Configure Stripe Webhook

After deployment, update your Stripe webhook URL:

1. Go to Stripe Dashboard > Developers > Webhooks
2. Update endpoint URL to: `https://your-domain.com/api/webhooks/stripe`
3. Test the webhook:
   ```bash
   stripe trigger checkout.session.completed
   ```

## Monitoring & Maintenance

### Vercel Analytics
- Enable in Vercel dashboard
- Track page views, performance, and errors

### Database Backups
- **Supabase**: Automatic daily backups
- **Neon**: Automatic backups with point-in-time recovery
- **Railway**: Configure backup schedule in dashboard

### Error Tracking
Consider adding:
- [Sentry](https://sentry.io) for error tracking
- [LogRocket](https://logrocket.com) for session replay

## Troubleshooting

### Build Fails
- Check build logs in Vercel
- Verify all environment variables are set
- Ensure `DATABASE_URL` is accessible from Vercel

### Database Connection Issues
- Verify connection string format
- Check if IP whitelist is configured (add Vercel IPs)
- Ensure SSL mode is enabled if required

### Stripe Webhook Not Working
- Verify webhook secret matches
- Check webhook endpoint is accessible
- Review Stripe webhook logs

### File Upload Fails
- Verify storage credentials
- Check CORS configuration
- Ensure bucket permissions are correct

## Security Checklist

- [ ] Use strong `NEXTAUTH_SECRET`
- [ ] Enable HTTPS only
- [ ] Use live Stripe keys for production
- [ ] Restrict CORS to your domain
- [ ] Enable database SSL
- [ ] Set up rate limiting
- [ ] Configure CSP headers
- [ ] Enable Vercel authentication for preview deployments

## Performance Optimization

1. **Enable Caching**
   - Use Vercel Edge Network
   - Configure `Cache-Control` headers

2. **Optimize Images**
   - Use Next.js Image component
   - Configure image optimization

3. **Database Connection Pooling**
   - Use Prisma connection pooling
   - Configure connection limits

## Cost Estimation

### Free Tier (Development)
- Vercel: Free for hobby projects
- Supabase: 500MB database, 1GB file storage
- Neon: 0.5GB storage
- Stripe: No monthly fees (pay per transaction)
- Cloudflare R2: 10GB storage/month free

### Production (Estimated)
- Vercel Pro: $20/month
- Database: $10-25/month
- Storage: $5-15/month
- Stripe fees: 2.9% + $0.30 per transaction
- **Total: $35-60/month**

## Going Live Checklist

- [ ] All environment variables configured
- [ ] Database initialized with schema
- [ ] Stripe webhooks configured and tested
- [ ] File storage working
- [ ] Custom domain connected
- [ ] SSL certificate active
- [ ] Error tracking configured
- [ ] Analytics enabled
- [ ] Backup strategy in place
- [ ] Terms of Service and Privacy Policy added
- [ ] Contact/support email configured

## Support

If you encounter issues:
1. Check Vercel deployment logs
2. Review Prisma documentation
3. Check Stripe webhook logs
4. Open an issue on GitHub

---

Congratulations! Your Coaching Platform is now live! 🎉
