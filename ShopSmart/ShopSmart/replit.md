# Overview

ShopGenius AI is a smart shopping assistant application built as a full-stack web application. It provides personalized product recommendations within user budgets using AI-powered chat interactions. The platform supports Indian currency (INR) and integrates with Google's Gemini AI for intelligent shopping assistance. Users can interact with an AI chatbot to get product recommendations, manage their shopping cart, and track their spending against their budget.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The application uses a modern React-based frontend built with TypeScript and Vite for development tooling. The UI is constructed using shadcn/ui components built on top of Radix UI primitives, providing a consistent and accessible design system. The frontend follows a component-based architecture with dedicated modules for chat interface, product management, budget tracking, and shopping cart functionality.

**State Management**: Uses TanStack Query (React Query) for server state management, providing caching, synchronization, and optimistic updates. Local component state is managed with React hooks.

**Routing**: Implements client-side routing using Wouter, a lightweight routing library for React applications.

**Styling**: Utilizes Tailwind CSS for utility-first styling with a custom design system including CSS variables for theming and consistent spacing/color schemes.

## Backend Architecture
The server is built using Express.js with TypeScript, following a RESTful API design pattern. The architecture separates concerns into distinct modules for database operations, authentication, AI integration, and route handling.

**API Structure**: RESTful endpoints for user management, product catalog, shopping cart, chat messages, and budget tracking. All API routes are prefixed with `/api/` for clear separation from frontend routes.

**Middleware**: Implements session-based authentication middleware, request logging, and error handling across all routes.

**Business Logic**: Centralized in dedicated service modules for storage operations, AI interactions, and authentication handling.

## Data Storage Solutions
Uses PostgreSQL as the primary database with Drizzle ORM for type-safe database operations. The database is hosted on Neon (serverless PostgreSQL) for scalability and performance.

**Schema Design**: Includes tables for users, products, chat messages, cart items, and session storage. Uses UUID primary keys and proper foreign key relationships for data integrity.

**Connection Management**: Implements connection pooling using Neon's serverless connection pool for efficient database access.

**Migrations**: Database schema changes are managed through Drizzle Kit with migration files stored in the `/migrations` directory.

## Authentication and Authorization
Implements OAuth-based authentication using Replit's OpenID Connect (OIDC) provider integrated with Passport.js. Session management uses PostgreSQL-backed session storage for persistence across server restarts.

**Session Management**: Uses `express-session` with `connect-pg-simple` for PostgreSQL session storage. Sessions are configured with secure HTTP-only cookies and automatic expiration.

**User Context**: Maintains user state throughout the application with automatic session validation and renewal.

**Route Protection**: All authenticated routes use middleware to verify user sessions before allowing access to protected resources.

# External Dependencies

## AI Services
**Google Gemini AI**: Primary AI provider for generating product recommendations and chat responses. Configured to handle budget constraints and provide contextual shopping advice. Supports fallback to user-provided API keys for flexibility.

## Database Services
**Neon Database**: Serverless PostgreSQL hosting for production deployment. Provides automatic scaling and connection pooling for efficient database operations.

## Authentication Services
**Replit Auth**: OpenID Connect authentication provider for user login and session management. Handles user profile information and secure authentication flows.

## UI Component Libraries
**Radix UI**: Provides accessible, unstyled UI primitives for building the component system. Includes components for dialogs, dropdowns, navigation, and form controls.

**shadcn/ui**: Pre-built component library built on Radix UI with consistent styling and behavior patterns.

## Development Tools
**Vite**: Frontend build tool and development server with hot module replacement and optimized production builds.

**Drizzle ORM**: Type-safe database ORM with automatic TypeScript generation and schema management.

**TanStack Query**: Data fetching and caching library for managing server state in React applications.