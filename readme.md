# Richmond TX Pickems - College Football Pickems Web Application

## Project Overview

Richmond TX Pickems is a college football pickems web application that allows commissioners to create and manage custom leagues where members compete by picking teams to cover spreads with confidence points. The app features dynamic spread tracking, flexible game selection, and comprehensive scoring systems.

## Core Features

### 1. League Management
- **Commissioner-Controlled Leagues**: Each league has a designated commissioner with administrative privileges
- **Custom Game Selection**: Commissioners can select ANY number of games and WHICH specific games for each week
- **Flexible Weekly Format**: Support for varying game counts (e.g., 10 games most weeks, 20 for championship week)
- **Pre-Season Setup**: Leagues must be created and members joined before the season starts

### 2. Dynamic Spread System
- **Live Spread Updates**: Spreads update in real-time until game day
- **Lock-In Mechanism**: When a member makes a pick, they get the spread at the time the game starts, NOT when they made the pick
- **Spread Source Integration**: Pull live spreads from reliable sports data APIs
- **Historical Tracking**: Maintain history of spread changes for transparency

### 3. Confidence Points System
- **Unique Point Assignment**: Members assign confidence points from 1 to N (where N = number of games that week)
- **No Duplicate Points**: Each confidence value can only be used once per week
- **Scoring**: Members receive their assigned confidence points only if their pick covers the spread
- **Strategic Element**: Higher confidence on more certain picks, lower on riskier ones

### 4. Pick Management
- **Weekly Pick Submission**: Members submit picks for all selected games each week
- **Pick Modification**: Allow changes until game kickoff
- **Pick Visibility**: Commissioner decides if picks are visible before games start
- **Default/Missing Picks**: System for handling missing picks (auto-loss or lowest confidence)

### 5. Scoring & Leaderboards
- **Real-Time Scoring**: Live score updates as games complete
- **Multiple Views**: Weekly leaderboard, season totals, trends
- **Detailed Statistics**: Win percentage, average confidence on wins/losses, streaks
- **Head-to-Head Records**: Track performance between specific members

## Technical Stack

### Frontend
- **Framework**: React 18+ with TypeScript
- **Routing**: React Router v6
- **State Management**: Zustand or Redux Toolkit
- **UI Framework**: Tailwind CSS + shadcn/ui components
- **Forms**: React Hook Form + Zod validation
- **Data Fetching**: TanStack Query (React Query)
- **Authentication**: NextAuth.js or Clerk
- **Real-time Updates**: Socket.io or Supabase Realtime

### Backend
- **Runtime**: Node.js with Next.js 14+ (App Router)
- **API**: Next.js API Routes or tRPC
- **Database**: PostgreSQL with Prisma ORM
- **Caching**: Redis or Upstash
- **Background Jobs**: Vercel Cron Jobs or QStash

### External Services
- **Hosting**: Vercel
- **Database**: Supabase or PlanetScale
- **Sports Data API**: 
  - Primary: The Odds API or ESPN API
  - Backup: SportsDataIO or custom scraping
- **Email**: Resend or SendGrid
- **Analytics**: Vercel Analytics + Posthog

### Development Tools
- **Version Control**: Git + GitHub
- **Development**: Claude Code
- **Testing**: Vitest + React Testing Library
- **CI/CD**: GitHub Actions + Vercel auto-deploy
- **Monitoring**: Sentry or LogRocket

## Database Schema

### Core Tables

```sql
-- Users table
users:
  - id (uuid, PK)
  - email (unique)
  - username (unique)
  - password_hash
  - created_at
  - updated_at
  - email_verified
  - profile_image_url

-- Leagues table
leagues:
  - id (uuid, PK)
  - name
  - commissioner_id (FK -> users)
  - season_year
  - is_active
  - settings (JSONB)
    - picks_visible_before_games
    - allow_late_joins
    - scoring_system
  - created_at
  - updated_at

-- League Members
league_members:
  - id (uuid, PK)
  - league_id (FK -> leagues)
  - user_id (FK -> users)
  - joined_at
  - is_active
  - total_points
  - total_correct_picks
  - total_picks

-- Games table  
games:
  - id (uuid, PK)
  - external_game_id (from API)
  - home_team
  - away_team
  - game_time
  - week_number
  - season_year
  - home_score
  - away_score
  - is_final
  - created_at
  - updated_at

-- League Games (games selected by commissioner)
league_games:
  - id (uuid, PK)
  - league_id (FK -> leagues)
  - game_id (FK -> games)
  - week_number
  - is_active
  - created_at

-- Spreads table (historical tracking)
spreads:
  - id (uuid, PK)
  - game_id (FK -> games)
  - spread_value (decimal)
  - favorite_team
  - recorded_at
  - source

-- Picks table
picks:
  - id (uuid, PK)
  - league_member_id (FK -> league_members)
  - league_game_id (FK -> league_games)
  - picked_team
  - confidence_points
  - spread_at_game_time (decimal)
  - is_correct (nullable until game ends)
  - points_earned
  - created_at
  - updated_at

-- League Invites
league_invites:
  - id (uuid, PK)
  - league_id (FK -> leagues)
  - email
  - invite_code (unique)
  - used_by_user_id (FK -> users, nullable)
  - expires_at
  - created_at
```

## Application Pages & Routes

### Public Routes
- `/` - Landing page with app overview
- `/login` - User authentication
- `/register` - New user registration
- `/join/[inviteCode]` - Join league via invite link

### Authenticated Routes
- `/dashboard` - User dashboard showing all leagues
- `/leagues/create` - Create new league (commissioner)
- `/leagues/[leagueId]` - League homepage
- `/leagues/[leagueId]/picks` - Make/edit weekly picks
- `/leagues/[leagueId]/standings` - Current standings
- `/leagues/[leagueId]/results` - Weekly results
- `/leagues/[leagueId]/members` - League members
- `/profile` - User profile settings

### Commissioner Routes
- `/leagues/[leagueId]/admin` - League admin dashboard
- `/leagues/[leagueId]/admin/games` - Select weekly games
- `/leagues/[leagueId]/admin/members` - Manage members
- `/leagues/[leagueId]/admin/settings` - League settings
- `/leagues/[leagueId]/admin/invites` - Manage invites

## Key Workflows

### 1. League Creation Flow
1. Commissioner creates account
2. Creates new league with name and settings
3. System generates unique invite codes
4. Commissioner shares invite links with members
5. Members join using invite codes before season starts
6. Commissioner locks league when season begins

### 2. Weekly Game Selection (Commissioner)
1. Commissioner accesses game selection interface
2. Views all available college football games for the week
3. Selects desired games (flexible count)
4. Confirms selection and notifies members
5. Games are locked for the week

### 3. Pick Submission Flow
1. Member views weekly games selected by commissioner
2. For each game:
   - Views current spread (live updated)
   - Selects team to cover
   - Assigns confidence points (1-N, no duplicates)
3. Submits all picks for the week
4. Can modify until each game's kickoff
5. Spread locks at game time for scoring

### 4. Live Scoring Flow
1. System monitors game results via API
2. As games finish, calculate pick results
3. Award confidence points for correct picks
4. Update leaderboards in real-time
5. Send notifications for weekly results

## API Endpoints

### Authentication
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/session`

### Leagues
- `GET /api/leagues` - User's leagues
- `POST /api/leagues` - Create league
- `GET /api/leagues/[id]` - League details
- `PUT /api/leagues/[id]` - Update league
- `DELETE /api/leagues/[id]` - Delete league

### Games
- `GET /api/games/available` - All games for week
- `GET /api/leagues/[id]/games` - League's selected games
- `POST /api/leagues/[id]/games` - Select games (commissioner)
- `GET /api/games/[id]/spreads` - Spread history

### Picks
- `GET /api/leagues/[id]/picks` - User's picks for league
- `POST /api/leagues/[id]/picks` - Submit picks
- `PUT /api/leagues/[id]/picks/[pickId]` - Update pick
- `GET /api/leagues/[id]/picks/all` - All member picks (if visible)

### Scoring
- `GET /api/leagues/[id]/standings` - Current standings
- `GET /api/leagues/[id]/results/[week]` - Weekly results
- `GET /api/leagues/[id]/members/[memberId]/stats` - Member statistics

## External API Integration

### Sports Data Requirements
- **Game Schedule**: All college football games with times
- **Live Spreads**: Current point spreads from major sportsbooks
- **Game Results**: Final scores for result calculation
- **Team Information**: Team names, conferences, logos

### Integration Strategy
1. Primary API for official data
2. Fallback API for redundancy
3. Caching layer to minimize API calls
4. Webhook support for real-time updates if available
5. Manual override capability for commissioners

## Security Considerations

- **Authentication**: JWT tokens with refresh rotation
- **Authorization**: Role-based access (commissioner vs member)
- **Data Validation**: Strict input validation on all endpoints
- **Rate Limiting**: Prevent API abuse
- **SQL Injection**: Parameterized queries via Prisma
- **XSS Prevention**: React's built-in escaping + CSP headers
- **HTTPS Only**: Enforce SSL in production

## Development Phases

### Phase 1: Foundation (Week 1-2)
- [ ] Project setup with Next.js and TypeScript
- [ ] Database schema and Prisma setup
- [ ] Authentication system
- [ ] Basic UI components and layout

### Phase 2: League Management (Week 2-3)
- [ ] League creation and settings
- [ ] Invite system
- [ ] Member management
- [ ] Commissioner dashboard

### Phase 3: Game Selection (Week 3-4)
- [ ] Sports API integration
- [ ] Game listing and filtering
- [ ] Commissioner game selection
- [ ] Weekly game management

### Phase 4: Pick System (Week 4-5)
- [ ] Pick submission interface
- [ ] Confidence point assignment
- [ ] Pick modification logic
- [ ] Spread locking mechanism

### Phase 5: Live Features (Week 5-6)
- [ ] Real-time spread updates
- [ ] Live scoring system
- [ ] Real-time leaderboards
- [ ] Game result processing

### Phase 6: Polish & Launch (Week 6-7)
- [ ] Email notifications
- [ ] Mobile responsiveness
- [ ] Performance optimization
- [ ] Testing and bug fixes
- [ ] Deployment to Vercel

## Environment Variables

```env
# Database
DATABASE_URL=postgresql://...

# Authentication
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=...

# Sports Data API
SPORTS_API_KEY=...
SPORTS_API_URL=...

# Email Service
EMAIL_API_KEY=...
EMAIL_FROM=...

# Redis Cache
REDIS_URL=...

# Misc
NODE_ENV=development
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Testing Strategy

### Unit Tests
- Utility functions
- Scoring calculations
- Date/time handling
- Validation logic

### Integration Tests
- API endpoints
- Database operations
- External API mocking
- Authentication flows

### E2E Tests
- Complete user workflows
- Commissioner workflows
- Pick submission process
- Real-time updates

## Performance Targets

- **Page Load**: < 2 seconds
- **API Response**: < 200ms average
- **Real-time Updates**: < 1 second delay
- **Database Queries**: < 50ms average
- **Uptime**: 99.9% availability

## Future Enhancements

1. **Mobile App**: Native iOS/Android apps
2. **Additional Sports**: NFL, NBA pickems
3. **Advanced Analytics**: ML-powered insights
4. **Social Features**: Chat, trash talk board
5. **Achievements**: Badges and milestones
6. **Historical Data**: Past season archives
7. **Custom Scoring**: Alternative scoring systems
8. **Playoff Pools**: Special playoff formats
9. **Money Pools**: Optional buy-in management
10. **Export Features**: CSV exports, season reports

## Support & Documentation

- **User Guide**: In-app help system
- **Commissioner Guide**: Detailed admin documentation
- **API Documentation**: OpenAPI/Swagger specs
- **Video Tutorials**: Feature walkthroughs
- **FAQ Section**: Common questions
- **Support Email**: support@richmondtxpickems.com

## License & Legal

- Terms of Service required for users
- Privacy Policy for data handling
- Disclaimer about gambling laws
- Age verification (18+)
- DMCA compliance for team logos

---

## Getting Started for Developers

1. Clone repository
2. Install dependencies: `npm install`
3. Set up PostgreSQL database
4. Configure environment variables
5. Run Prisma migrations: `npx prisma migrate dev`
6. Start development server: `npm run dev`
7. Access app at `http://localhost:3000`

## Claude Code Development Notes

When building this application with Claude Code:

1. **Start with the database schema** - Get the data model right first
2. **Build authentication early** - It touches everything
3. **Create reusable components** - DRY principle for UI elements
4. **Implement commissioner features first** - They set up the league
5. **Test with multiple users** - Use different browsers/incognito
6. **Mock the sports API initially** - Don't burn through API calls
7. **Focus on core features** - Get MVP working before enhancements
8. **Use TypeScript strictly** - Catch errors at compile time
9. **Implement optimistic updates** - Better UX for real-time features
10. **Add comprehensive error handling** - Users need clear feedback

Remember: The unique selling points are the flexible game selection by commissioners and the live spread tracking. These features should be rock-solid.