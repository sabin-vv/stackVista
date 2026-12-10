# StackVista - AI Coding Instructions

## Project Overview

StackVista is a technology news and software updates website.

## Technology Stack

- Next.js with App Router
- TypeScript
- Tailwind CSS
- Supabase PostgreSQL
- Supabase Authentication
- Supabase Storage

## Project Structure

- src/app: Application pages and API routes
- src/components: Reusable UI components
- src/lib: Shared utilities and integrations
- src/lib/supabase: Supabase clients
- public: Static assets

## Development Rules

- Use TypeScript.
- Prefer reusable components.
- Keep frontend and backend responsibilities organized.
- Use server-side validation for sensitive operations.
- Follow responsive design principles.
- Preserve the existing StackVista branding and visual design.

## Security Rules

- Never expose Supabase secret or service-role keys.
- Keep environment variables in .env.local.
- Enforce database access through Supabase Row Level Security.
- Protect all admin operations with server-side authorization.

## Git Rules

- Do not commit or push changes unless explicitly requested.
- Do not overwrite existing work without checking it first.
