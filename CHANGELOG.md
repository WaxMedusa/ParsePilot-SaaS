# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-11-30

### Added
- **API Documentation**: Added `/docs/api` page rendering OpenAPI 3.1 spec via Scalar CDN
- **Changelog Page**: Added `/changelog` page reading from `CHANGELOG.md` with version/date parsing
- **CI/CD Pipeline**: Added GitHub Actions workflow (`.github/workflows/ci.yml`) with 6-stage pipeline:
  - TypeCheck (TypeScript)
  - Test (Vitest)
  - Test (pytest)
  - Check Design Constraints
  - Check Legal Config
  - Build (Next.js production build)
- **Dependabot**: Added weekly automated dependency updates for npm (root + apps/web) and pip (services/processor)
- **AI Provider System**: Moved hardcoded providers to database-seeded configuration:
  - Added `AiProviderType` enum and `AiProvider` model to Prisma schema
  - Seeded Google, OpenAI, Anthropic, and Azure providers
  - Created `/api/v1/ai/providers` endpoint for dynamic provider loading
  - Updated OnboardingWizard to fetch providers from API with fallback
- **Design Constraint Enforcement**: Enhanced `check-design-constraints.mjs`:
  - Verifies Hero asymmetric 44/56 grid layout
  - Validates dark mode contrast ratio >= 4.5:1 (WCAG AA)
  - Blocks gradients and Tailwind dependencies
- **Seed Verification**: Added validation warning for paid plans missing Stripe price ID env vars
- **Documentation Links**: Added "API" and "Documentation" links to SiteNav and footer
- **Changelog Link**: Added "Changelog" link to SiteNav and footer

### Changed
- **Hero Grid**: Updated from 45/55 to 44/56 asymmetric layout (enforced by design check)
- **Dark Mode Contrast**: Adjusted `--color-faint` from `#716d64` to `#8a857a` for 4.5:1 ratio on dark background
- **Motion System**: Removed all gradients (linear-gradient, radial-gradient) per design constraints
- **AI Providers Configuration**: Replaced hardcoded `PROVIDERS` with `FALLBACK_PROVIDERS` for backward compatibility
- **Provider Type**: Changed `ProviderId` from union type to `string` for dynamic provider support

### Fixed
- **TypeScript Syntax in .mjs**: Removed type annotations from `check-design-constraints.mjs`
- **Gradient Violations**: Replaced gradients in `.source-trace::before` and `.paper-texture::before` with solid colors
- **JSX Conditional Syntax**: Fixed ternary expression syntax errors in multiple components
- **Type Mismatches**: Resolved `handleProviderChange` type incompatibility between string and ProviderId

## [0.9.0] - 2026-11-15

### Added
- **Premium Motion Design**: Added motion-forward frontend system with parallax, scroll reveals, and reduced-motion support
- **Component Library**: New UI components (Badge, Button, Card, Input, Modal, etc.)
- **Design Tokens**: Comprehensive CSS custom properties for colors, spacing, typography, motion
- **Dashboard Rebuild**: Boxed Manrope surface system for dashboard

### Changed
- **Upload Flow**: Direct upload to storage, raised paid plans to 10 MB max file size
- **Export System**: Live exports with permanent links (replaced Google Drive integration)
- **AI Extraction Settings**: Support for any OpenAI-compatible provider and model

## [0.8.0] - 2026-10-20

### Added
- **Tenant Isolation**: Database-backed workspace isolation with Vitest integration tests
- **Stripe Billing**: Subscription management with checkout, portal, and webhook handling
- **Privacy Controls**: Data requests, account deletion, consent management
- **Legal Pages**: 8 legal documents with placeholder validation
- **Review Queue**: Human-in-the-loop document review workflow

### Changed
- **Pipeline Architecture**: PostgreSQL-backed job queue with worker/scheduler
- **Authentication**: Supabase auth with session management and CSRF protection

## [0.7.0] - 2026-09-15

### Added
- **Document Processing**: OCR pipeline with Tesseract, text extraction, field validation
- **Export Formats**: CSV and XLSX export with streaming for large datasets
- **Vendor Management**: Vendor database with matching and learning
- **Team Collaboration**: Workspace members, invitations, roles

## [0.6.0] - 2026-08-10

### Added
- **Landing Page**: Initial marketing site with hero, product, pipeline, pricing sections
- **Onboarding Wizard**: Multi-step onboarding with AI provider setup
- **Document Upload**: Drag-and-drop upload with presigned URLs

### Changed
- **Architecture**: Migrated to Next.js 15 App Router with React Server Components

## [0.5.0] - 2026-07-01

### Added
- **Core Infrastructure**: Prisma schema, PostgreSQL, Docker Compose stack
- **API Foundation**: Versioned REST API at `/api/v1`
- **Authentication**: Email/password with verification and password reset

---

### Legend
- **Added** for new features
- **Changed** for changes in existing functionality
- **Deprecated** for soon-to-be removed features
- **Removed** for now removed features
- **Fixed** for any bug fixes
- **Security** in case of vulnerabilities