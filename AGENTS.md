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

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
