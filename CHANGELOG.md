# Changelog

All notable changes to the Avatar & Sigil Designer will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.0] - 2025-11-18

### Added - Phase 3: Deep Expansion

#### Domain Model Enhancements
- **DesignIteration**: Version history and design variations
- **DesignTemplate**: Reusable design patterns with usage tracking
- **DesignFeedback**: User ratings, comments, and feedback tags
- **DesignCollection**: Organized groups of designs
- **DesignTag**: Flexible tagging system for discovery
- **DesignTagging**: Polymorphic tagging (requests, templates, collections)
- Status field on SigilDesignRequest (`draft`, `generating`, `completed`, `failed`)
- `isLatest` flag on SigilDesignSpec for version tracking

#### Service Layer
- `TemplateService`: Template CRUD, search, and usage tracking
- `IterationService`: Create iterations, version management, selection
- `FeedbackService`: Feedback management and average rating calculation
- `CollectionService`: Collection management, item ordering
- `TagService`: Tag creation, assignment, and polymorphic search

#### API Routes
- `/api/templates` - POST (create), GET (search)
- `/api/templates/[id]` - GET, DELETE
- `/api/iterations` - POST (create), GET (list)
- `/api/iterations/[id]` - GET
- `/api/iterations/[id]/select` - POST (select preferred version)
- `/api/feedback` - POST (create), GET (list with average rating)
- `/api/collections` - POST (create), GET (list)
- `/api/collections/[id]` - GET, DELETE
- `/api/collections/[id]/items` - POST (add to collection)
- `/api/tags` - POST (create), GET (list)
- `/api/tags/assign` - POST (assign tag to entity)

#### Extensibility & Architecture
- **Event System**: Domain event bus with typed events
- **LLM Provider Adapter**: Interface for pluggable LLM providers
  - `OpenAIProvider`: GPT-4o integration
  - `MockProvider`: Fallback/development provider
  - `llmProviderRegistry`: Dynamic provider management
- **Notification Adapter**: Pluggable notification system
  - `NoOpNotificationAdapter`: Default no-op
  - `ConsoleNotificationAdapter`: Development logging
  - `notificationRegistry`: Adapter management
- Centralized error handling with `handleError()`
- Structured logging with Pino
- In-memory metrics system with counters, gauges, histograms

#### Developer Experience
- **Vitest**: Test framework with coverage support
- **Test Factories**: Reusable test data generators
- **Prettier**: Code formatting
- Added scripts: `typecheck`, `format`, `format:check`, `test:ui`, `test:coverage`
- Docker: Dockerfile for app, updated docker-compose.yml with app service
- `docker-compose.dev.yml`: Development-only database

#### Documentation
- `docs/PHASE3_OVERVIEW.md`: Phase 3 goals and implementation plan
- `docs/ARCHITECTURE.md`: Comprehensive system architecture
- `docs/DOMAIN_NOTES.md`: Deep dive into symbolic design theory
- `docs/INTEGRATION_RECIPES.md`: 10+ integration patterns
- `CHANGELOG.md`: This file

#### Testing
- Unit tests for LLM service
- Domain validation tests
- Sigil design logic tests
- Test setup and factories

#### Seed Data
- `prisma/seed-comprehensive.ts`: Rich seed data including:
  - 5 tags across categories
  - 2 templates (Tech Innovator, Creative Spirit)
  - 3 design requests with full specs
  - 2 design iterations
  - 3 feedback items
  - 2 collections with items
  - Complete tagging examples

### Changed

#### Breaking Changes
- **Prisma Schema**: Significant additions (run `prisma db push` or migrate)
- `SigilDesignRequest` now has `status` field (defaults to "completed")
- `SigilDesignSpec` now has `isLatest` field (defaults to true)

#### Improvements
- Enhanced error responses with consistent shape
- Better TypeScript types throughout
- Logging added to all service operations
- Metrics recorded for key operations

## [0.1.0] - 2025-11-18

### Added - Initial Release

#### Core Features
- **SigilDesignRequest**: Design request entity
- **SigilDesignSpec**: AI-generated design specification
- PostgreSQL database with Prisma ORM
- OpenAI GPT-4o integration for design generation
- Mock LLM provider fallback

#### API Endpoints
- `/api/designs` - POST (create), GET (list)
- `/api/designs/[id]` - GET, DELETE
- `/api/specs/[id]` - GET

#### UI
- Home page with navigation
- Create design form (`/designs/new`)
- Design list view (`/designs`)
- Design detail view (`/designs/[id]`)

#### Infrastructure
- Next.js 15 with App Router
- Docker Compose for PostgreSQL
- Setup scripts (`scripts/setup.sh`, `scripts/reset-db.sh`)
- Seed data with 3 example personas

#### Documentation
- README with setup instructions
- API documentation
- Usage examples

## Migration Guides

### 0.1.0 → 0.2.0

#### Database Migration

```bash
# Option 1: Push schema (development)
npm run db:push
npm run db:generate

# Option 2: Create migration (production)
npm run db:migrate

# Seed comprehensive data
npm run db:seed:comprehensive
```

#### Code Changes

**Before:**
```typescript
// Old LLM service usage
import { generateSigilSpec } from '@/lib/llm-service';
const spec = await generateSigilSpec({ context, memberId });
```

**After:**
```typescript
// New provider system
import { llmProviderRegistry } from '@/lib/llm';
const provider = llmProviderRegistry.get(); // or get('openai')
const spec = await provider.generateSigilSpec({ context, memberId });
```

**Event System (New):**
```typescript
import { eventBus } from '@/lib/events';

// Subscribe to events
eventBus.subscribe('design.created', async (event) => {
  console.log('Design created:', event.payload);
});

// Events are emitted automatically by services
```

**Error Handling (New):**
```typescript
// API routes now use centralized handler
import { handleError } from '@/lib/errors';

try {
  // ... operation
} catch (error) {
  return handleError(error); // Consistent error responses
}
```

#### API Changes

All existing endpoints remain backward compatible. New endpoints are additive.

## Future Roadmap

### Planned for 0.3.0
- [ ] User authentication and authorization
- [ ] Real-time collaboration on designs
- [ ] Advanced search with filters
- [ ] Template marketplace
- [ ] Design export to SVG/PNG
- [ ] Webhooks for external integrations

### Planned for 0.4.0
- [ ] Multi-tenancy support
- [ ] API rate limiting
- [ ] Redis caching layer
- [ ] Background job processing (BullMQ)
- [ ] Advanced analytics dashboard

### Research & Experimentation
- [ ] Style transfer between designs
- [ ] Semantic similarity search
- [ ] Cultural sensitivity AI
- [ ] Generative design variants
- [ ] NFT/blockchain integration
