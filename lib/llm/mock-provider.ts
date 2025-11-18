import type { ILLMProvider } from '../adapters/llm-provider';
import type { SigilDesignSpecData, DesignContext } from '../types';

export class MockProvider implements ILLMProvider {
  name = 'mock';

  async generateSigilSpec(options: {
    context: DesignContext;
    memberId: string;
    communityId?: string;
  }): Promise<SigilDesignSpecData> {
    const { context } = options;

    return {
      motifs: [
        {
          name: 'Tree of Knowledge',
          meaning: 'Growth, wisdom, and continuous learning',
          visualDescription: 'A stylized tree with branches forming geometric patterns',
        },
        {
          name: 'Interlocking Circles',
          meaning: 'Connection, community, and unity',
          visualDescription: 'Three circles overlapping to form a triquetra-like shape',
        },
        {
          name: 'Rising Sun',
          meaning: 'New beginnings and enlightenment',
          visualDescription: 'A semi-circular sun with radiating geometric rays',
        },
      ],
      colorPalette: [
        {
          hex: '#2E5090',
          name: 'Deep Azure',
          symbolism: 'Trust, wisdom, and depth of knowledge',
        },
        {
          hex: '#F4A261',
          name: 'Golden Amber',
          symbolism: 'Warmth, creativity, and positive energy',
        },
        {
          hex: '#2A9D8F',
          name: 'Sage Green',
          symbolism: 'Growth, balance, and natural harmony',
        },
      ],
      styleKeywords: ['geometric', 'balanced', 'modern', 'meaningful'],
      descriptionMarkdown: `# Symbolic Identity Design

## Overview
This sigil design represents **${context.name || 'the individual'}**'s journey of growth, connection, and enlightenment.

## Core Symbolism

### Tree of Knowledge
The central motif embodies continuous growth and the pursuit of wisdom. Its geometric branches suggest structured thinking and systematic learning.

### Interlocking Circles
Representing community and connection, these circles show how individual identity is strengthened through meaningful relationships and shared experiences.

### Rising Sun
Symbolizing new beginnings and enlightenment, this element brings optimism and forward momentum to the design.

## Color Significance
- **Deep Azure**: Reflects trust and depth of understanding
- **Golden Amber**: Brings warmth and creative energy
- **Sage Green**: Grounds the design in natural balance

## Integration
These elements combine to create a cohesive symbolic representation that can be adapted for various visual applications, from digital avatars to physical emblems.`,
      aiMetadata: {
        model: 'mock-generator-v1',
        prompt: 'Mock generation based on: ' + JSON.stringify(context).substring(0, 100),
        generatedAt: new Date().toISOString(),
      },
    };
  }
}
