# Overview

This is a collaborative design editor application built with React and Express. The app allows teams to create and edit visual designs in real-time, featuring a canvas-based editor with drag-and-drop functionality, templates, and WebSocket-powered collaboration. Users can create designs from templates, customize elements, collaborate with team members, and export their work.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite for development and build tooling
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management with local state using React hooks
- **UI Framework**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **Canvas System**: Custom HTML5 canvas implementation with element positioning and rendering utilities
- **Real-time Features**: WebSocket integration for live collaboration and cursor tracking

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Database ORM**: Drizzle ORM with PostgreSQL (using Neon Database)
- **Session Management**: Express sessions with PostgreSQL storage via connect-pg-simple
- **Real-time Communication**: WebSocket server for collaboration features
- **API Design**: RESTful endpoints with JSON responses
- **Development**: Hot module reloading with Vite integration

## Data Storage Solutions
- **Primary Database**: PostgreSQL with the following schema:
  - Users: Authentication and profile management
  - Teams: Team organization with member roles
  - Templates: Pre-built design templates categorized by type
  - Designs: User-created designs with JSON-stored elements and metadata
  - Comments: Design feedback and collaboration
- **Session Storage**: PostgreSQL-backed sessions for user authentication
- **File Storage**: Template thumbnails and exported design assets

## Authentication and Authorization
- **Session-based Authentication**: Express sessions with secure cookie handling
- **Role-based Access Control**: Team-based permissions (owner, admin, member)
- **Resource Authorization**: Design access controlled by team membership

## External Dependencies
- **Database**: Neon Database (PostgreSQL hosting)
- **UI Components**: Radix UI for accessible component primitives
- **Styling**: Tailwind CSS for utility-first styling
- **Development Tools**: Replit-specific plugins for development environment integration
- **WebSocket**: Native WebSocket implementation for real-time features
- **Build Tools**: Vite for frontend bundling, esbuild for backend compilation

The application follows a monorepo structure with shared TypeScript types between client and server, enabling type-safe communication across the full stack.