import type { DesignContext, SigilDesignSpecData } from '@/lib/types';

export function createMockDesignContext(
  overrides?: Partial<DesignContext>
): DesignContext {
  return {
    name: 'Test Designer',
    values: ['innovation', 'collaboration', 'growth'],
    preferences: ['geometric', 'modern'],
    description: 'A test design context for unit testing',
    ...overrides,
  };
}

export function createMockSigilSpec(
  overrides?: Partial<SigilDesignSpecData>
): SigilDesignSpecData {
  return {
    motifs: [
      {
        name: 'Test Circle',
        meaning: 'Unity and wholeness',
        visualDescription: 'A perfect circle in the center',
      },
      {
        name: 'Test Triangle',
        meaning: 'Stability and strength',
        visualDescription: 'An equilateral triangle',
      },
    ],
    colorPalette: [
      {
        hex: '#0066CC',
        name: 'Test Blue',
        symbolism: 'Trust and wisdom',
      },
      {
        hex: '#FF6600',
        name: 'Test Orange',
        symbolism: 'Energy and creativity',
      },
    ],
    styleKeywords: ['geometric', 'balanced', 'modern'],
    descriptionMarkdown: '# Test Design\n\nThis is a test design specification.',
    aiMetadata: {
      model: 'test-model',
      prompt: 'Test prompt',
      tokensUsed: 100,
      temperature: 0.7,
      generatedAt: new Date().toISOString(),
    },
    ...overrides,
  };
}

export function createMockDesignRequest() {
  return {
    id: 'test-request-1',
    memberId: 'test-member-1',
    communityId: 'test-community-1',
    contextJson: createMockDesignContext(),
    requestedAt: new Date(),
  };
}
