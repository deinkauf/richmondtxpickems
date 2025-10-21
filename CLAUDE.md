# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project: Richmond TX Pickems

A college football pickems web application with commissioner-controlled leagues, dynamic spread tracking, and confidence points scoring system.

## Tech Stack

- **Frontend**: React 18+ with TypeScript, Tailwind CSS + shadcn/ui, React Hook Form + Zod
- **Backend**: Next.js 14+ (App Router), API Routes or tRPC
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js or Clerk
- **Hosting**: Vercel
- **Testing**: Vitest + React Testing Library
- **Real-time**: Socket.io or Supabase Realtime

## Development Commands

Since this is a new project, these commands will be relevant once the Next.js application is initialized:

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run tests
npm test
# or run tests in watch mode
npm run test:watch

# Run linting
npm run lint

# Database migrations
npx prisma migrate dev
npx prisma db push
npx prisma studio  # Open database GUI

# Generate Prisma client
npx prisma generate

# Type checking
npm run type-check  # or tsc --noEmit
```

## Architecture Overview

### Data Flow Architecture

1. **Spread Locking System**: The most critical architectural concept in this app is that spreads are NOT locked when a user makes a pick, but rather at game kickoff time. This requires:
   - Historical tracking of all spreads in the `spreads` table
   - A job that runs at game time to capture and lock the spread for each game
   - The `picks.spread_at_game_time` field storing the locked value for scoring

2. **Commissioner vs Member Permissions**: Two distinct user types with different capabilities:
   - Commissioners: Can select games for the week, manage league settings, manage members
   - Members: Can only view selected games and submit picks
   - Authorization checks required on all admin endpoints

3. **Confidence Points System**: Strategic constraint system requiring:
   - Points must be 1 through N where N = number of games that week
   - Each point value used exactly once per member per week
   - Frontend validation + backend validation to prevent duplicates
   - Scoring awards the confidence points only if pick is correct

### Database Schema Key Relationships

```
users → league_members ← leagues
              ↓
           picks → league_games → games
                                    ↓
                                 spreads
```

Important: `league_games` is a junction table that represents which games a commissioner selected for their specific league in a given week. Multiple leagues can select the same `game`, but each league has its own `league_games` entries.

### Critical Workflows

**Spread Update Job** (runs every hour until game time):
- Fetch latest spreads from external API
- Store in `spreads` table with timestamp
- Update cached spread values for display

**Game Time Lock Job** (runs at each game's kickoff):
- Query the latest spread from `spreads` table for the game
- Write that spread to `picks.spread_at_game_time` for all picks on that game
- Mark game as locked (picks no longer modifiable)

**Scoring Job** (runs when games finish):
- Check if picked team covered spread using `spread_at_game_time`
- Set `picks.is_correct` and `picks.points_earned`
- Update `league_members.total_points`, `total_correct_picks`, `total_picks`

## Code Organization Principles

### When Building Features

1. **Database First**: Always define Prisma schema changes before implementing features
2. **Type Safety**: Use Prisma-generated types throughout the application, create Zod schemas for form validation
3. **Server Components by Default**: Use React Server Components unless interactivity is needed
4. **API Layer**: Create tRPC routers or API routes with proper error handling and authorization
5. **Reusable Components**: Build shadcn/ui-based components in `components/ui/` and compose them in feature-specific components

### Testing Strategy

- **Unit Tests**: For scoring calculations, date/time utilities, validation logic
- **Integration Tests**: For API endpoints, database operations (use test database)
- **E2E Tests**: For complete user workflows (league creation, pick submission)

Mock the external sports data API in tests to avoid burning API quota.

### Key Business Rules to Enforce

1. **Leagues cannot be modified after season starts** (except by commissioner for game selection)
2. **Picks cannot be modified after game kickoff**
3. **Confidence points must be unique per week** (1-N, no duplicates)
4. **Spread locking happens at game time**, not pick submission time
5. **Commissioner is the only league member who can select games and manage settings**

## External API Integration

The sports data API integration is critical. Key requirements:

- **Caching**: Cache game data and spreads in Redis/Upstash to minimize API calls
- **Rate Limiting**: Respect API rate limits, implement exponential backoff
- **Fallback**: Have a manual override UI for commissioners if API fails
- **Data Mapping**: Map external API team names/IDs to consistent internal format

## Important Implementation Notes

### Spread Tracking System

The spread tracking system is the most complex part of this application:

- Store every spread update in `spreads` table with timestamp
- Display the CURRENT spread to users when making picks
- At game time, lock the spread that exists at kickoff
- Use the locked spread for all scoring calculations
- Never modify `picks.spread_at_game_time` after it's set

### Flexible Game Selection

Unlike typical pickems apps with fixed weekly games:

- Commissioners can select ANY number of games for a given week
- Commissioners can select WHICH SPECIFIC games members pick
- Different weeks can have different game counts
- The confidence points range (1-N) adjusts based on game count

This means all queries for "games this week" must go through `league_games`, not directly to `games`.

### State Management

Use Zustand or Redux Toolkit for:
- Current user session data
- Active league context
- Real-time spread updates
- Optimistic UI updates for pick submissions

Use TanStack Query for:
- Server state caching
- Automatic refetching
- Optimistic updates with rollback

## Environment Setup

Required environment variables (see readme.md for full list):
- `DATABASE_URL`: PostgreSQL connection string
- `NEXTAUTH_SECRET`: Authentication secret
- `SPORTS_API_KEY`: External sports data API key
- `REDIS_URL`: Cache connection string

## File Structure Conventions

```
/app                 # Next.js App Router pages
  /api              # API routes
  /leagues/[id]     # Dynamic league pages
/components
  /ui               # shadcn/ui base components
  /leagues          # League-specific components
  /picks            # Pick submission components
/lib
  /db               # Prisma client and queries
  /auth             # Authentication utilities
  /scoring          # Scoring calculation logic
  /api-clients      # External API integrations
/prisma
  schema.prisma     # Database schema
  /migrations       # Migration files
```

## Common Pitfalls to Avoid

1. **Don't lock spreads at pick submission time** - wait until game kickoff
2. **Don't allow pick modifications after kickoff** - enforce strict deadlines
3. **Don't forget timezone handling** - game times are often in different timezones
4. **Don't query `games` directly** - go through `league_games` to respect commissioner selections
5. **Don't allow duplicate confidence points** - validate on both frontend and backend
6. **Don't forget commissioner authorization checks** - verify user is commissioner before admin actions

## Development Phase Order

Per readme.md development phases, build in this order:
1. Foundation: Next.js setup, Prisma schema, authentication
2. League Management: Creation, invites, member management
3. Game Selection: Sports API integration, commissioner game selection UI
4. Pick System: Pick submission, confidence points, validation
5. Live Features: Spread updates, scoring, leaderboards
6. Polish: Notifications, mobile, testing, deployment
