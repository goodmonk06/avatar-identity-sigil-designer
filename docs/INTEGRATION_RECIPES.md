# Integration Recipes

Common patterns for integrating the Avatar & Sigil Designer into larger systems.

## Recipe 1: User Onboarding Flow

**Scenario**: Generate a personalized sigil when users sign up.

```typescript
// During user registration
async function onboardNewUser(user: User) {
  // 1. Create design request
  const response = await fetch('/api/designs', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      memberId: user.id,
      communityId: user.organizationId,
      context: {
        name: user.name,
        values: user.selectedValues, // From onboarding survey
        preferences: ['modern', 'professional'],
        description: user.bio,
      },
    }),
  });

  const { data } = await response.json();

  // 2. Store design ID with user profile
  await db.users.update({
    where: { id: user.id },
    data: { sigilDesignId: data.request.id },
  });

  // 3. Use spec to generate avatar
  const avatar = await generateAvatarFrom Spec(data.spec);
  await db.users.update({
    where: { id: user.id },
    data: { avatarUrl: avatar.url },
  });

  return data;
}
```

## Recipe 2: Community Identity System

**Scenario**: Consistent sigils for all community members.

```typescript
// Community setup
async function setupCommunityIdentity(communityId: string) {
  // 1. Create community template
  const template = await fetch('/api/templates', {
    method: 'POST',
    body: JSON.stringify({
      name: `${community.name} Identity`,
      description: `Official template for ${community.name} members`,
      creatorId: community.founderId,
      communityId: communityId,
      category: 'community',
      isPublic: false,
      templateData: {
        defaultMotifs: [
          {
            name: 'Community Symbol',
            meaning: 'Shared identity',
            visualDescription: community.symbolDescription,
          },
        ],
        defaultColors: community.brandColors,
        defaultStyles: ['cohesive', 'branded'],
        promptTemplate: `Create a sigil for ${community.name} member...`,
      },
    }),
  });

  // 2. Generate sigils for existing members
  for (const member of community.members) {
    await fetch('/api/designs', {
      method: 'POST',
      body: JSON.stringify({
        memberId: member.id,
        communityId: communityId,
        context: {
          ...member.profile,
          templateId: template.data.id,
        },
      }),
    });
  }
}
```

## Recipe 3: Design Review Workflow

**Scenario**: Team reviews and iterates on designs.

```typescript
// Design review system
async function designReviewWorkflow(designId: string) {
  // 1. Fetch design
  const design = await fetch(`/api/designs/${designId}`).then(r => r.json());

  // 2. Collect team feedback
  const feedback = await Promise.all(
    team.members.map(member =>
      fetch('/api/feedback', {
        method: 'POST',
        body: JSON.stringify({
          requestId: designId,
          userId: member.id,
          rating: member.rating,
          comment: member.comment,
          tags: member.tags,
        }),
      })
    )
  );

  // 3. Analyze feedback
  const avgRating = feedback.reduce((sum, f) => sum + f.rating, 0) / feedback.length;

  // 4. Create iteration if needed
  if (avgRating < 4) {
    const improvementPrompt = aggregateFeedbackIntoPrompt(feedback);

    await fetch('/api/iterations', {
      method: 'POST',
      body: JSON.stringify({
        requestId: designId,
        prompt: improvementPrompt,
      }),
    });
  }

  return { avgRating, needsIteration: avgRating < 4 };
}
```

## Recipe 4: Export to Design Tools

**Scenario**: Convert specs to Figma/Sketch format.

```typescript
// Figma integration
async function exportToFigma(designId: string) {
  // 1. Get spec
  const design = await fetch(`/api/designs/${designId}`).then(r => r.json());
  const spec = design.data.specs[0];

  // 2. Create Figma file structure
  const figmaFile = {
    name: `Sigil: ${design.data.contextJson.name}`,
    styles: {
      colors: spec.colorPaletteJson.map(c => ({
        name: c.name,
        value: c.hex,
        description: c.symbolism,
      })),
    },
    pages: [
      {
        name: 'Design System',
        frames: [
          {
            name: 'Color Palette',
            children: createColorSwatches(spec.colorPaletteJson),
          },
          {
            name: 'Motifs',
            children: createMotifFrames(spec.motifsJson),
          },
        ],
      },
    ],
  };

  // 3. Upload to Figma API
  const figmaResponse = await fetch('https://api.figma.com/v1/files', {
    method: 'POST',
    headers: {
      'X-Figma-Token': process.env.FIGMA_TOKEN,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(figmaFile),
  });

  return figmaResponse.json();
}
```

## Recipe 5: AI Image Generation Pipeline

**Scenario**: Auto-generate images from specs.

```typescript
// DALL-E/Midjourney integration
async function generateImageFromSpec(specId: string) {
  // 1. Get spec
  const spec = await fetch(`/api/specs/${specId}`).then(r => r.json());

  // 2. Build AI prompt
  const prompt = buildImagePrompt(spec.data);

  // 3. Generate with DALL-E
  const image = await openai.images.generate({
    model: 'dall-e-3',
    prompt: prompt,
    size: '1024x1024',
    quality: 'hd',
    style: 'vivid',
  });

  // 4. Store generated image
  await db.generatedImages.create({
    data: {
      specId: specId,
      imageUrl: image.data[0].url,
      prompt: prompt,
      model: 'dall-e-3',
    },
  });

  return image.data[0].url;
}

function buildImagePrompt(spec: any): string {
  return `
Create a symbolic sigil design as a professional digital artwork:

Visual Elements:
${spec.motifsJson.map((m: any) => `- ${m.name}: ${m.visualDescription}`).join('\n')}

Color Palette: ${spec.colorPaletteJson.map((c: any) => `${c.name} (${c.hex})`).join(', ')}

Style: ${spec.styleKeywordsJson.join(', ')}, high quality, centered composition, clean background

Context: ${spec.descriptionMarkdown.slice(0, 200)}

Technical: vector-style, flat design, suitable for logo/avatar use
  `.trim();
}
```

## Recipe 6: Template Marketplace

**Scenario**: Users browse and purchase premium templates.

```typescript
// Template marketplace
async function templateMarketplace() {
  // 1. List public templates
  const templates = await fetch('/api/templates?isPublic=true&category=professional')
    .then(r => r.json());

  // 2. Display with usage stats
  const enrichedTemplates = await Promise.all(
    templates.data.map(async template => {
      // Get designs using this template
      const designs = await fetch(
        `/api/designs?templateId=${template.id}`
      ).then(r => r.json());

      return {
        ...template,
        exampleDesigns: designs.data.slice(0, 3),
        usageCount: template.usageCount,
        avgRating: await getTemplateAverageRating(template.id),
      };
    })
  );

  return enrichedTemplates;
}

// Use template
async function useTemplate(templateId: string, userContext: any) {
  // 1. Get template
  const template = await fetch(`/api/templates/${templateId}`).then(r => r.json());

  // 2. Increment usage count
  await db.templates.update({
    where: { id: templateId },
    data: { usageCount: { increment: 1 } },
  });

  // 3. Create design from template
  const design = await fetch('/api/designs', {
    method: 'POST',
    body: JSON.stringify({
      memberId: userContext.userId,
      context: {
        ...userContext,
        templateId: templateId,
      },
    }),
  });

  return design.json();
}
```

## Recipe 7: Collection-Based Portfolio

**Scenario**: Designer showcases their work in collections.

```typescript
// Portfolio system
async function createDesignerPortfolio(designerId: string) {
  // 1. Create collections for different categories
  const collections = await Promise.all([
    fetch('/api/collections', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Professional Identity',
        description: 'Corporate and business sigils',
        ownerId: designerId,
        isPublic: true,
      }),
    }),
    fetch('/api/collections', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Creative Expression',
        description: 'Artistic and experimental designs',
        ownerId: designerId,
        isPublic: true,
      }),
    }),
  ]);

  // 2. Add designs to collections
  for (const collection of collections) {
    const relevantDesigns = await findRelevantDesigns(collection.data.id);

    for (const design of relevantDesigns) {
      await fetch(`/api/collections/${collection.data.id}/items`, {
        method: 'POST',
        body: JSON.stringify({
          requestId: design.id,
          order: relevantDesigns.indexOf(design),
        }),
      });
    }
  }

  // 3. Generate portfolio page
  return {
    designerId,
    collections: collections.map(c => c.data),
    portfolioUrl: `/portfolio/${designerId}`,
  };
}
```

## Recipe 8: Tag-Based Discovery

**Scenario**: Users discover designs by style/theme.

```typescript
// Tag-based search and discovery
async function discoverDesigns(filters: {
  tags?: string[];
  category?: string;
  minRating?: number;
}) {
  // 1. Find or create tags
  const tags = await Promise.all(
    (filters.tags || []).map(async tagName => {
      let tag = await fetch(`/api/tags?name=${tagName}`).then(r => r.json());

      if (!tag.data.length) {
        tag = await fetch('/api/tags', {
          method: 'POST',
          body: JSON.stringify({ name: tagName }),
        }).then(r => r.json());
      }

      return tag.data[0] || tag.data;
    })
  );

  // 2. Search designs by tags
  const designs = await fetch(
    `/api/designs?tags=${tags.map(t => t.id).join(',')}`
  ).then(r => r.json());

  // 3. Filter by rating
  const filtered = designs.data.filter(async design => {
    if (!filters.minRating) return true;

    const feedback = await fetch(`/api/feedback?requestId=${design.id}`)
      .then(r => r.json());

    return feedback.data.averageRating >= filters.minRating;
  });

  // 4. Enrich with metadata
  return Promise.all(
    filtered.map(async design => ({
      ...design,
      tags: await getDesignTags(design.id),
      avgRating: await getDesignAverageRating(design.id),
    }))
  );
}
```

## Recipe 9: Event-Driven Workflows

**Scenario**: Trigger actions when designs are created.

```typescript
// Subscribe to design events
import { eventBus } from './lib/events';
import { notificationRegistry } from './lib/adapters/notification-adapter';

// Setup event handlers
eventBus.subscribe('design.created', async (event) => {
  const { requestId, memberId } = event.payload;

  // Log for analytics
  analytics.track('Design Created', {
    designId: requestId,
    userId: memberId,
    timestamp: event.timestamp,
  });
});

eventBus.subscribe('design.completed', async (event) => {
  const { requestId, specId } = event.payload;

  // Send notification
  await notificationRegistry.get().sendDesignCompleted({
    userId: event.payload.memberId,
    designId: requestId,
    designName: event.payload.name,
  });

  // Auto-generate preview image
  await generateImageFromSpec(specId);
});

eventBus.subscribe('feedback.added', async (event) => {
  const { feedbackId, requestId } = event.payload;

  // Check if iteration needed
  const avgRating = await feedbackService.getAverageRating(requestId);

  if (avgRating < 3.5) {
    // Auto-suggest improvements
    await suggestImprovements(requestId);
  }
});
```

## Recipe 10: Multi-Tenant Setup

**Scenario**: Different communities with isolated data.

```typescript
// Middleware for tenant isolation
function withTenant(handler: Function) {
  return async (req: Request) => {
    // 1. Extract tenant from subdomain or header
    const tenant = extractTenant(req);

    // 2. Validate tenant
    const community = await db.communities.findUnique({
      where: { slug: tenant },
    });

    if (!community) {
      return new Response('Community not found', { status: 404 });
    }

    // 3. Add tenant context to request
    req.context = { communityId: community.id };

    // 4. Execute handler with tenant context
    return handler(req);
  };
}

// Use in API routes
export const POST = withTenant(async (req) => {
  const { communityId } = req.context;

  // All operations scoped to community
  const design = await prisma.sigilDesignRequest.create({
    data: {
      ...data,
      communityId, // Automatically scoped
    },
  });

  return Response.json(design);
});
```

## Best Practices

### 1. Error Handling
```typescript
try {
  const design = await fetch('/api/designs', {...});
} catch (error) {
  if (error.status === 429) {
    // Rate limited - implement exponential backoff
    await retry(createDesign, { maxRetries: 3 });
  } else if (error.status === 503) {
    // LLM service unavailable - fallback to mock
    const mockDesign = await useMockGeneration();
  }
}
```

### 2. Caching
```typescript
// Cache frequently accessed templates
const cachedTemplate = await cache.get(`template:${id}`);
if (!cachedTemplate) {
  const template = await fetch(`/api/templates/${id}`);
  await cache.set(`template:${id}`, template, { ttl: 3600 });
}
```

### 3. Batch Operations
```typescript
// Create multiple designs efficiently
const designs = await Promise.all(
  users.map(user =>
    fetch('/api/designs', {
      method: 'POST',
      body: JSON.stringify({ memberId: user.id, context: user.profile }),
    })
  )
);
```

### 4. Webhooks
```typescript
// Notify external systems
eventBus.subscribe('design.completed', async (event) => {
  if (process.env.WEBHOOK_URL) {
    await fetch(process.env.WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event),
    });
  }
});
```
