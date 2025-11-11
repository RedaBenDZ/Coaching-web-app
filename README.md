# Coaching Platform MVP

A comprehensive coaching platform built with Next.js 14, TypeScript, Prisma, and PostgreSQL. This platform connects professional coaches with clients for personalized fitness and nutrition guidance.

## Features

### For Coaches
- **Dashboard Overview**: Track total clients, active subscriptions, revenue, and messages
- **Client Management**: View and manage all clients with detailed progress tracking
- **Plan Creation**: Create custom diet and workout plans
- **Plan Assignment**: Assign plans to specific clients
- **Real-time Messaging**: Communicate with clients instantly
- **Appointment Scheduling**: Manage coaching sessions
- **Progress Monitoring**: View client progress entries, weight tracking, and photos

### For Clients
- **Personal Dashboard**: Track weight, progress percentage, and activity
- **Progress Tracking**: Log weight, photos, energy levels, and notes
- **Plan Access**: View assigned diet and workout plans
- **Coach Communication**: Message your coach in real-time
- **Subscription Management**: Manage coaching subscriptions
- **Visual Progress**: Charts and graphs showing weight progress over time

### Core Features
- **Authentication**: Secure JWT-based authentication with NextAuth.js
- **Role-based Access**: Separate interfaces for coaches and clients
- **Subscription Management**: Stripe integration for recurring payments
- **File Uploads**: S3/Cloudflare R2 integration for progress photos
- **Responsive Design**: Mobile-friendly UI with Tailwind CSS
- **Real-time Updates**: Socket.io for instant messaging
- **Data Validation**: Zod schemas for all API endpoints

## Technology Stack

### Frontend
- **Next.js 14**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first CSS framework
- **React Query**: Data fetching and caching
- **Recharts**: Data visualization
- **Lucide Icons**: Beautiful icon set
- **date-fns**: Date manipulation

### Backend
- **Next.js API Routes**: RESTful API endpoints
- **Prisma**: Type-safe ORM for database operations
- **PostgreSQL**: Relational database
- **NextAuth.js**: Authentication framework
- **Zod**: Schema validation
- **bcryptjs**: Password hashing

### Integrations
- **Stripe**: Payment processing and subscriptions
- **AWS S3 / Cloudflare R2**: File storage
- **Socket.io**: Real-time messaging

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL database
- npm or yarn
- Stripe account (for payments)
- AWS S3 or Cloudflare R2 account (for file uploads)

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd Coaching-web-app
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**

Copy `.env.example` to `.env` and fill in your credentials:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/coaching_db"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"

# Stripe
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# File Storage (AWS S3 or Cloudflare R2)
STORAGE_ENDPOINT="https://s3.amazonaws.com"
STORAGE_ACCESS_KEY_ID="your-access-key"
STORAGE_SECRET_ACCESS_KEY="your-secret-key"
STORAGE_BUCKET_NAME="coaching-platform-files"
STORAGE_REGION="us-east-1"
```

4. **Set up the database**

```bash
# Generate Prisma Client
npm run db:generate

# Push schema to database
npm run db:push

# Or run migrations (recommended for production)
npm run db:migrate
```

5. **Run the development server**

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Database Schema

The application uses the following main models:

- **User**: Base authentication and profile data
- **Coach**: Coach-specific information (bio, specialization, certifications)
- **Client**: Client-specific information (weight, goals, health data)
- **Subscription**: Manages client-coach relationships and billing
- **Message**: Real-time messaging between coaches and clients
- **DietPlan**: Nutrition plans created by coaches
- **WorkoutPlan**: Exercise programs created by coaches
- **ClientPlan**: Assignment of plans to clients
- **ProgressEntry**: Client progress tracking (weight, photos, notes)
- **Appointment**: Scheduled coaching sessions

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create new account
- `POST /api/auth/[...nextauth]` - NextAuth endpoints (login, logout, session)

### Plans
- `GET /api/plans/diet` - Get all diet plans (coach only)
- `POST /api/plans/diet` - Create diet plan (coach only)
- `GET /api/plans/workout` - Get all workout plans (coach only)
- `POST /api/plans/workout` - Create workout plan (coach only)
- `POST /api/clients/[clientId]/assign-plan` - Assign plan to client (coach only)

### Progress
- `POST /api/progress` - Submit progress entry (client only)
- `GET /api/progress?clientId=xxx` - Get progress history

### Messages
- `POST /api/messages` - Send message
- `GET /api/messages?userId=xxx` - Get conversation with user
- `PUT /api/messages/[messageId]/read` - Mark message as read

### Subscriptions
- `POST /api/subscriptions` - Create subscription (client only)
- `GET /api/subscriptions` - Get subscriptions (filtered by role)

### Payments
- `POST /api/payments/create-checkout` - Create Stripe checkout session
- `POST /api/webhooks/stripe` - Stripe webhook handler

### File Upload
- `POST /api/upload/presigned-url` - Get presigned URL for file upload

## Deployment

### Vercel (Recommended)

1. **Push your code to GitHub**

2. **Import to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "Import Project"
   - Select your repository

3. **Configure Environment Variables**
   - Add all environment variables from `.env.example`
   - Make sure to use production values

4. **Deploy**
   - Vercel will automatically build and deploy
   - Set up your database on Supabase, Neon, or Railway

### Database Hosting Options

- **Supabase**: Free tier with 500MB database
- **Neon**: Serverless PostgreSQL with generous free tier
- **Railway**: Simple deployment with PostgreSQL
- **AWS RDS**: Production-grade managed PostgreSQL

### Stripe Setup

1. Create a Stripe account at [stripe.com](https://stripe.com)
2. Get your API keys from the Dashboard
3. Set up webhook endpoint: `https://your-domain.com/api/webhooks/stripe`
4. Add webhook secret to environment variables

### File Storage Setup

**AWS S3:**
1. Create S3 bucket
2. Enable public access if needed
3. Create IAM user with S3 permissions
4. Add credentials to environment variables

**Cloudflare R2:**
1. Create R2 bucket
2. Generate API tokens
3. Add credentials to environment variables
4. More cost-effective than S3 ($0.015/GB vs $0.023/GB)

## Development

### Database Management

```bash
# View database in browser
npm run db:studio

# Create migration
npm run db:migrate

# Reset database (caution: deletes all data)
npx prisma migrate reset

# Seed database (optional - create seed file first)
npx prisma db seed
```

### Code Structure

```
coaching-web-app/
├── app/                      # Next.js App Router
│   ├── api/                  # API routes
│   ├── dashboard/            # Dashboard pages
│   ├── login/                # Login page
│   ├── register/             # Registration page
│   └── page.tsx              # Landing page
├── components/               # React components
│   ├── ui/                   # UI components
│   ├── layouts/              # Layout components
│   ├── coach/                # Coach-specific components
│   ├── client/               # Client-specific components
│   └── providers/            # Context providers
├── lib/                      # Utility libraries
│   ├── prisma.ts             # Prisma client
│   ├── auth.ts               # NextAuth configuration
│   ├── utils.ts              # Utility functions
│   ├── storage.ts            # File storage utilities
│   └── validations/          # Zod schemas
├── prisma/                   # Prisma schema
│   └── schema.prisma         # Database schema
└── types/                    # TypeScript types
```

## User Workflows

### For New Clients

1. Register account (select "Client" role)
2. Browse coaches or get invited by a coach
3. Subscribe to a coach's plan (via Stripe)
4. View assigned diet and workout plans
5. Log progress entries (weight, photos, notes)
6. Message coach for guidance
7. Track progress over time

### For New Coaches

1. Register account (select "Coach" role)
2. Complete profile (bio, specialization, certifications)
3. Create diet and workout plan templates
4. Invite clients or wait for subscriptions
5. Assign plans to clients
6. Monitor client progress
7. Communicate via messaging
8. Schedule appointments

## Features Roadmap

### Phase 1 (MVP) ✅
- [x] User authentication
- [x] Coach and client dashboards
- [x] Plan management
- [x] Progress tracking
- [x] Messaging system
- [x] Stripe integration
- [x] File uploads

### Phase 2 (Future)
- [ ] Real-time messaging with Socket.io
- [ ] Video call integration
- [ ] Mobile app (React Native)
- [ ] Email notifications
- [ ] Advanced analytics
- [ ] Meal planning tools
- [ ] Exercise library with videos
- [ ] Calendar integration
- [ ] Group coaching
- [ ] Automated check-ins

## Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

For questions or issues:
- Open an issue on GitHub
- Email: support@coachingplatform.com

## Acknowledgments

- Next.js team for the amazing framework
- Prisma team for the excellent ORM
- Vercel for hosting platform
- Stripe for payment processing
- All open-source contributors

---

Built with ❤️ using Next.js, TypeScript, and modern web technologies.
