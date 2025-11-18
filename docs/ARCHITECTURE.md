# Architecture Overview

## System Design

The Avatar & Sigil Designer is a **layered fullstack application** following clean architecture principles with clear separation of concerns.

```
┌─────────────────────────────────────────────┐
│           Presentation Layer                │
│  (Next.js Pages, React Components, UI)      │
└─────────────────┬───────────────────────────┘
                  │
┌─────────────────▼───────────────────────────┐
│            API Layer                        │
│  (Next.js Route Handlers, Validation)       │
└─────────────────┬───────────────────────────┘
                  │
┌─────────────────▼───────────────────────────┐
│         Service Layer                       │
│  (Business Logic, Domain Services)          │
└─────────────────┬───────────────────────────┘
                  │
┌─────────────────▼───────────────────────────┐
│        Infrastructure Layer                 │
│  (Prisma ORM, LLM Adapters, Events)         │
└─────────────────┬───────────────────────────┘
                  │
┌─────────────────▼───────────────────────────┐
│         Data Layer                          │
│      (PostgreSQL Database)                  │
└─────────────────────────────────────────────┘
```

## Core Components

### 1. Domain Model (Data Layer)

**Primary Entities:**
- `SigilDesignRequest`: User's request for a design
- `SigilDesignSpec`: AI-generated symbolic specification
- `DesignIteration`: Version history and variations
- `DesignTemplate`: Reusable design patterns
- `DesignFeedback`: User ratings and comments
- `DesignCollection`: Organized groups of designs
- `DesignTag`: Flexible taxonomy system

**Relationships:**
- One Request → Many Specs (versioning)
- One Request → Many Iterations (exploration)
- One Request → Many Feedback (community input)
- Many-to-Many: Designs ↔ Collections
- Many-to-Many: Any Entity ↔ Tags (polymorphic)

### 2. Service Layer

**Service Modules:**
- `template-service`: Template CRUD and search
- `iteration-service`: Version management and iteration creation
- `feedback-service`: Feedback management and aggregation
- `collection-service`: Collection organization
- `tag-service`: Tagging and discovery
- `llm-service`: (Legacy) AI generation wrapper

**Responsibilities:**
- Business logic enforcement
- Transaction management
- Event emission
- Metrics recording
- Cross-entity operations

### 3. API Layer

**REST Endpoints:**
```
POST   /api/designs          - Create design request
GET    /api/designs          - List designs
GET    /api/designs/[id]     - Get specific design
DELETE /api/designs/[id]     - Delete design

POST   /api/templates        - Create template
GET    /api/templates        - Search templates
GET    /api/templates/[id]   - Get template

POST   /api/iterations       - Create iteration
GET    /api/iterations       - List iterations
POST   /api/iterations/[id]/select - Select iteration

POST   /api/feedback         - Add feedback
GET    /api/feedback         - Get feedback for design

POST   /api/collections      - Create collection
GET    /api/collections      - List collections
POST   /api/collections/[id]/items - Add to collection

POST   /api/tags             - Create tag
GET    /api/tags             - List tags
POST   /api/tags/assign      - Assign tag
```

**Validation:**
- Zod schemas for all inputs
- Type-safe end-to-end with TypeScript
- Consistent error responses via `handleError()`

### 4. Extensibility Layer

**Adapter Interfaces:**

```typescript
// LLM Provider
interface ILLMProvider {
  name: string;
  generateSigilSpec(options): Promise<SigilDesignSpecData>;
}

// Notification
interface INotificationAdapter {
  name: string;
  sendDesignCompleted(options): Promise<void>;
  sendFeedbackReceived(options): Promise<void>;
  sendCollectionShared(options): Promise<void>;
}
```

**Event System:**
```typescript
// Domain Events
type DesignEventType =
  | 'design.created'
  | 'design.completed'
  | 'iteration.created'
  | 'feedback.added'
  | 'template.created'
  | 'collection.created';

// Subscribe to events
eventBus.subscribe('design.created', async (event) => {
  // Handle event
});
```

**Registries:**
- `llmProviderRegistry`: Manages LLM providers (OpenAI, mock, custom)
- `notificationRegistry`: Manages notification channels
- Event handlers registered via `eventBus.subscribe()`

## Data Flow

### Design Creation Flow

```
1. User submits context via UI
   ↓
2. POST /api/designs validates input (Zod)
   ↓
3. Create SigilDesignRequest record
   ↓
4. Emit 'design.created' event
   ↓
5. Get LLM provider from registry
   ↓
6. Generate spec via provider.generateSigilSpec()
   ↓
7. Create SigilDesignSpec record
   ↓
8. Emit 'design.completed' event
   ↓
9. Return response to UI
```

### Iteration Creation Flow

```
1. User requests iteration with prompt
   ↓
2. POST /api/iterations validates input
   ↓
3. Fetch original request + parent spec
   ↓
4. Build iteration context (base + changes)
   ↓
5. Generate new variation via LLM
   ↓
6. Create DesignIteration record
   ↓
7. Emit 'iteration.created' event
   ↓
8. Return new iteration
```

## Technology Stack

### Frontend
- **Framework**: Next.js 15 (App Router)
- **UI**: React 19, Tailwind CSS
- **Validation**: Zod
- **Type Safety**: TypeScript (strict mode)

### Backend
- **Runtime**: Node.js 20+
- **Framework**: Next.js API Routes
- **ORM**: Prisma
- **Database**: PostgreSQL 16
- **AI**: OpenAI GPT-4o (configurable)

### DevOps
- **Containerization**: Docker, Docker Compose
- **Testing**: Vitest
- **Logging**: Pino
- **Code Quality**: ESLint, Prettier, TypeScript

## Deployment Architecture

### Production Setup

```
┌──────────────┐
│   Vercel     │ ← Next.js App
└──────┬───────┘
       │
       ├─────→ ┌─────────────┐
       │       │  PostgreSQL │ ← Neon, Supabase, Railway
       │       └─────────────┘
       │
       └─────→ ┌─────────────┐
               │  OpenAI API │ ← LLM Generation
               └─────────────┘
```

### Environment Variables

```bash
# Database
DATABASE_URL="postgresql://..."

# AI Provider
OPENAI_API_KEY="sk-..."

# Logging
LOG_LEVEL="info"

# Node
NODE_ENV="production"
```

## Scalability Considerations

### Current Design (Single Instance)
- Suitable for up to ~10,000 requests/day
- In-memory event bus
- No caching layer
- Direct database access

### Future Enhancements

**For Scale:**
1. **Caching**: Redis for frequently accessed data
2. **Queue**: BullMQ for async LLM generation
3. **CDN**: Cloudflare for static assets
4. **Read Replicas**: PostgreSQL replicas for reads
5. **Event Store**: Persistent event log (Kafka, EventStore)

**For Resilience:**
1. **Circuit Breakers**: For LLM API calls
2. **Rate Limiting**: Per-user API limits
3. **Retries**: Exponential backoff for failed operations
4. **Monitoring**: DataDog, Sentry, Prometheus

## Extension Points

### Adding a New LLM Provider

```typescript
// 1. Implement interface
class AnthropicProvider implements ILLMProvider {
  name = 'anthropic';
  async generateSigilSpec(options) {
    // Implementation
  }
}

// 2. Register provider
llmProviderRegistry.register(new AnthropicProvider(apiKey));

// 3. Use provider
llmProviderRegistry.get('anthropic');
```

### Adding a New Notification Channel

```typescript
// 1. Implement interface
class SlackNotificationAdapter implements INotificationAdapter {
  name = 'slack';
  async sendDesignCompleted(options) {
    // Send to Slack
  }
}

// 2. Register and activate
notificationRegistry.register(new SlackNotificationAdapter());
notificationRegistry.use('slack');
```

### Adding Event Handlers

```typescript
// Subscribe to any domain event
eventBus.subscribe('design.completed', async (event) => {
  const { requestId, specId } = event.payload;

  // Send notification
  await notificationRegistry.get().sendDesignCompleted({
    userId: '...',
    designId: requestId,
    designName: '...',
  });
});
```

## Security Considerations

### Current Implementation
- Input validation via Zod
- SQL injection prevention (Prisma)
- No authentication (MVP)
- No authorization checks

### Production Requirements
1. **Authentication**: JWT, OAuth, or session-based
2. **Authorization**: RBAC for resources
3. **API Keys**: Rate-limited API access
4. **CSRF Protection**: For state-changing operations
5. **Secrets Management**: Vault, AWS Secrets Manager
6. **Audit Logging**: Track all sensitive operations

## Performance Characteristics

### Database Queries
- Indexed on: memberId, communityId, createdAt, tags
- Most queries: <50ms
- Complex joins (collections): <200ms
- Full-text search: Not implemented (future: PostgreSQL FTS)

### LLM Generation
- OpenAI API: 2-5 seconds typical
- Cached/Mock: <100ms
- Async recommended for production

### Memory Usage
- Base: ~150MB
- Per request: ~2MB
- Prisma connection pool: 10 connections

## Monitoring & Observability

### Logging
- Structured JSON logs via Pino
- Context: request ID, user ID, entity ID
- Levels: debug, info, warn, error

### Metrics (In-Memory)
- Counters: design.created, template.used, etc.
- Timing: LLM generation duration
- Gauges: Active connections

### Future: Distributed Tracing
- OpenTelemetry for request tracing
- Spans for LLM calls, database queries
- Integration with Jaeger, DataDog APM
