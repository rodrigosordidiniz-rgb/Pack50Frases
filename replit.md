# Overview

This is a full-stack web application built as a modern sales landing page for WhatsApp sales phrases. The project uses a React frontend with TypeScript, shadcn/ui components, and Tailwind CSS for styling, paired with an Express.js backend. The application is designed as a marketing funnel to sell a digital product ("50 Frases Campeãs de Vendas no WhatsApp") with features like testimonials, FAQ sections, and call-to-action buttons.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **Typography**: Google Fonts integration (Inter and Montserrat)
- **Responsive Design**: Mobile-first approach with custom hooks for device detection

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Development**: Hot reload with tsx for development server
- **Build Process**: esbuild for server bundling, Vite for frontend builds
- **Session Management**: Ready for connect-pg-simple session store integration

## Data Layer
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Database**: Configured for PostgreSQL via Neon Database serverless driver
- **Schema**: Centralized schema definition in shared directory
- **Migrations**: Drizzle Kit for database migrations and schema management
- **Validation**: Zod integration for runtime type checking

## Development Environment
- **Build System**: Vite with React plugin and TypeScript support
- **Code Quality**: TypeScript strict mode enabled
- **Path Resolution**: Absolute imports with @ aliases for cleaner imports
- **Hot Reload**: Development server with error overlay and runtime error handling

## UI/UX Design System
- **Theme**: Dark mode elegant design with high contrast
- **Color Palette**: Dark backgrounds (#0b0d0f, #121418) with gold accents (#FFC83D)
- **Component Library**: Complete shadcn/ui implementation with 30+ components
- **Accessibility**: WCAG AA compliance focus with proper ARIA attributes
- **Performance**: Lighthouse optimization ready with proper meta tags and SEO

# External Dependencies

## Core Frameworks
- **React Ecosystem**: React 18, React DOM, React Hook Form with resolvers
- **Backend**: Express.js with TypeScript support
- **Build Tools**: Vite, esbuild, tsx for development workflow

## UI and Styling
- **Component Library**: Radix UI primitives (@radix-ui/react-*) for accessible components
- **Styling**: Tailwind CSS with PostCSS, Autoprefixer
- **Icons**: Lucide React for consistent iconography
- **Fonts**: Google Fonts API (Inter, Montserrat)

## Database and ORM
- **Database Driver**: @neondatabase/serverless for PostgreSQL connections
- **ORM**: Drizzle ORM with Drizzle Kit for migrations
- **Session Store**: connect-pg-simple for PostgreSQL session management

## Development and Quality
- **State Management**: TanStack React Query for server state
- **Routing**: Wouter for lightweight client-side routing
- **Validation**: Zod for schema validation and type safety
- **Utilities**: clsx and tailwind-merge for conditional styling
- **Development**: Replit-specific plugins for development environment integration