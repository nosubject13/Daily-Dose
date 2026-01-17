# Tenth Step Tracker

## Overview

A daily recovery journal web application designed for Narcotics Anonymous members to track their tenth step inventory. Users can log daily check-ins answering recovery-focused questions, track their clean time from a sobriety date, and maintain streaks for consistent journaling. The app provides a supportive, calming interface for reflection and recovery progress tracking.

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
- **Authentication**: Replit Auth integration using OpenID Connect (OIDC) with Passport.js
- **Session Management**: Express sessions stored in PostgreSQL via connect-pg-simple

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: `shared/schema.ts` contains all table definitions
- **Key Tables**:
  - `users` and `sessions`: Required for Replit Auth
  - `user_profiles`: Stores sobriety date and streak information
  - `daily_entries`: Stores daily check-in responses with boolean questions, elaboration text for morally wrong answers, and notes

### Authentication Flow
- Uses Replit's OIDC provider for authentication
- Session-based auth with secure cookies
- User data automatically synced on login via upsert pattern
- Protected routes check authentication via `isAuthenticated` middleware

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
- Replit Auth (OpenID Connect provider at `https://replit.com/oidc`)
- Requires `SESSION_SECRET` and `REPL_ID` environment variables
- Passport.js with openid-client strategy

### Third-Party Libraries
- **UI**: Radix UI primitives, Lucide icons, class-variance-authority
- **Forms**: React Hook Form with Zod validation (via drizzle-zod)
- **Date Handling**: date-fns for date calculations
- **Session Store**: connect-pg-simple for PostgreSQL session storage

### External Data Sources
- **Just for Today Meditation**: Daily content fetched from https://www.jftna.org/jft/ (cached daily on server)

## Recent Changes

### January 2026
- Added "Just for Today" meditation section that displays daily content from jftna.org
- Added conditional elaboration text boxes: when a question is answered "morally wrong", a text field appears asking for elaboration
  - Questions where YES = wrong: wasResentful, wasDishonest, owesApology, actedFromFear, keptSomethingSecret
  - Questions where NO = wrong: promptlyAdmittedWrong, thoughtOfOthers, wasKindAndLoving, reachedOutToRecovery, connectedWithHigherPower