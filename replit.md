# Daily Dose - Recovery Companion

## Overview

A daily recovery journal web application designed for Narcotics Anonymous members to track their tenth step inventory. Users can log daily check-ins answering recovery-focused questions, track their clean time from a clean date, and maintain streaks for consistent journaling. The app provides a supportive, calming interface for reflection and recovery progress tracking.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, using Vite as the build tool
- **Routing**: Wouter for client-side routing (lightweight alternative to React Router)
- **State Management**: TanStack React Query for server state management and caching
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming (light/dark mode support)
- **Path Aliases**: `@/` maps to `client/src/`, `@shared/` maps to `shared/`

### Backend Architecture
- **Framework**: Express.js running on Node.js with TypeScript
- **API Pattern**: RESTful JSON API with endpoints prefixed with `/api`
- **Authentication**: Custom email/password authentication with crypto.scrypt password hashing
- **Session Management**: Express sessions stored in PostgreSQL via connect-pg-simple (sameSite: lax, httpOnly: true)

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: `shared/schema.ts` contains all table definitions
- **Key Tables**:
  - `users`: Stores email and password hash (email used as login identifier)
  - `sessions`: Session storage for authenticated users
  - `password_reset_tokens`: Stores reset tokens with 1-hour expiration
  - `user_profiles`: Stores clean date and streak information
  - `daily_entries`: Stores daily check-in responses with boolean questions, elaboration text for morally wrong answers, and notes

### Authentication Flow
- Custom email/password authentication (minimum 4 character password)
- Password hashing with crypto.scrypt and random salt
- Session-based auth with secure cookies (30-day expiration)
- Protected routes check authentication via `isAuthenticated` middleware (uses req.session.userId)
- Password reset flow using Resend email service with 1-hour token expiration
- Display name derived from email prefix (part before @)

### Build System
- Development: Vite dev server with HMR, proxied through Express
- Production: Vite builds static assets to `dist/public`, esbuild bundles server to `dist/index.cjs`
- Database migrations: Drizzle Kit with `db:push` command

## External Dependencies

### Database
- PostgreSQL database (connection via `DATABASE_URL` environment variable)
- Drizzle ORM for type-safe database queries
- Drizzle Kit for schema migrations

### Authentication
- Custom email/password authentication (no separate username field)
- Requires `SESSION_SECRET` environment variable (enforced in production)
- Password reset emails via Resend integration
- Password visibility toggles on login/register forms

### Third-Party Libraries
- **UI**: Radix UI primitives, Lucide icons, class-variance-authority
- **Forms**: React Hook Form with Zod validation (via drizzle-zod)
- **Date Handling**: date-fns for date calculations
- **Session Store**: connect-pg-simple for PostgreSQL session storage

### External Data Sources
- **Just for Today Meditation**: Daily content fetched from https://www.jftna.org/jft/ (cached daily on server). The scraper is configured to extract the full text of the reading, including the header, quote, source, main reading body, and "Just for Today" closing statement.
- **SPAD (Spiritual Principle a Day)**: Daily content fetched from https://www.spadna.org/. The scraper extracts the full daily meditation including title, quote, source, reading, and the "Just for Today" reflection.

## Recent Changes
### January 2026
- Added SPAD (Spiritual Principle a Day) dedicated page and navigation.
- Added "Just for Today" meditation dedicated page.
- Added "Daily Inventory" button and comprehensive reflection form based on NA literature.
- Removed the original 10 questions from the main dashboard to prioritize the full inventory.