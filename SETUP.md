# Setup Guide

This guide will help you get the Richmond TX Pickems application up and running.

## Prerequisites

- Node.js 18+ installed
- PostgreSQL database (local or hosted)
- npm or yarn package manager

## Installation Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Database

You have several options for the database:

#### Option A: Vercel Postgres (Recommended for Production)

1. Create a new project on Vercel
2. Add Vercel Postgres to your project
3. Copy the `POSTGRES_PRISMA_URL` from Vercel
4. Update `.env.local` with your database URL

#### Option B: Local PostgreSQL

1. Install PostgreSQL on your machine
2. Create a new database:
   ```bash
   createdb richmondtxpickems
   ```
3. Update `.env.local` with your local database URL:
   ```
   DATABASE_URL="postgresql://username:password@localhost:5432/richmondtxpickems?schema=public"
   ```

### 3. Configure Environment Variables

1. Copy `.env.example` to `.env.local` (already done)
2. Update the values in `.env.local`:
   - `DATABASE_URL`: Your PostgreSQL connection string
   - `NEXTAUTH_SECRET`: Generate with `openssl rand -base64 32`

### 4. Initialize Database

Run Prisma migrations to create the database schema:

```bash
npx prisma migrate dev --name init
```

This will:
- Create all database tables
- Generate the Prisma client
- Seed the database (if seed script exists)

### 5. Generate Prisma Client

If you haven't run migrations yet, generate the Prisma client:

```bash
npx prisma generate
```

### 6. Start Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Useful Commands

### Development
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server

### Database
- `npx prisma studio` - Open database GUI
- `npx prisma migrate dev` - Create and apply migrations
- `npx prisma migrate reset` - Reset database (WARNING: deletes all data)
- `npx prisma db push` - Push schema changes without migrations

### Testing
- `npm test` - Run tests
- `npm run test:watch` - Run tests in watch mode

### Code Quality
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript compiler check

## Project Structure

```
richmondtxpickems/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   ├── dashboard/         # Dashboard page
│   ├── login/             # Login page
│   ├── register/          # Register page
│   └── layout.tsx         # Root layout
├── components/            # React components
│   ├── ui/               # shadcn/ui components
│   └── layout/           # Layout components
├── lib/                   # Utility functions
│   ├── auth/             # Authentication utilities
│   ├── validations/      # Zod schemas
│   ├── db.ts             # Prisma client
│   ├── types.ts          # TypeScript types
│   └── utils.ts          # General utilities
├── prisma/               # Prisma schema and migrations
│   └── schema.prisma     # Database schema
├── test/                 # Test files
└── types/                # TypeScript type definitions
```

## Next Steps

Phase 1 (Foundation) is complete! You can now:

1. Create an account at `/register`
2. Log in at `/login`
3. View your dashboard at `/dashboard`

### Phase 2: League Management

The next phase will include:
- League creation
- Invite system
- Member management
- Commissioner dashboard

See `readme.md` for the full development roadmap.

## Troubleshooting

### Database Connection Issues

If you get database connection errors:
1. Verify your `DATABASE_URL` is correct in `.env.local`
2. Ensure PostgreSQL is running
3. Check that the database exists
4. Verify your credentials

### NextAuth Errors

If you get NextAuth errors:
1. Ensure `NEXTAUTH_SECRET` is set in `.env.local`
2. Verify `NEXTAUTH_URL` matches your development URL
3. Clear your browser cookies and try again

### Build Errors

If you encounter build errors:
1. Delete `node_modules` and `.next` folders
2. Run `npm install` again
3. Run `npx prisma generate`
4. Try building again with `npm run build`

## Support

For issues or questions:
1. Check the `readme.md` for project overview
2. Review the `CLAUDE.md` for architecture details
3. Check existing issues in the repository
