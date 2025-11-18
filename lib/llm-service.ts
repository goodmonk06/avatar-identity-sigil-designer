import OpenAI from 'openai';
import { SigilDesignSpecData, DesignContext, SigilMotif, ColorSymbol, AIMetadata } from './types';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const SYSTEM_PROMPT = `You are a symbolic design expert specializing in creating meaningful sigils and identity symbols.
Your role is to analyze a person's or community's identity context and generate symbolic design specifications.

You will provide:
1. Symbolic motifs (3-5 meaningful visual symbols)
2. Color palette (3-5 colors with symbolic meanings)
3. Style keywords (describing the aesthetic approach)
4. A detailed markdown description explaining the symbolism and meaning

Focus on creating meaningful, coherent symbolic representations that reflect the person's values, identity, and context.`;

export interface GenerateSigilSpecOptions {
  context: DesignContext;
  memberId: string;
  communityId?: string;
}

export async function generateSigilSpec(
  options: GenerateSigilSpecOptions
): Promise<SigilDesignSpecData> {
  const { context } = options;

  const userPrompt = `Generate a symbolic sigil design specification for the following context:

${JSON.stringify(context, null, 2)}

Respond with a JSON object in this exact format:
{
  "motifs": [
    {
      "name": "motif name",
      "meaning": "symbolic meaning",
      "visualDescription": "how it should look visually"
    }
  ],
  "colorPalette": [
    {
      "hex": "#RRGGBB",
      "name": "color name",
      "symbolism": "what this color represents"
    }
  ],
  "styleKeywords": ["keyword1", "keyword2", ...],
  "descriptionMarkdown": "# Title\\n\\nDetailed markdown description explaining the overall symbolism and how the elements work together..."
}`;

  const startTime = Date.now();

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.8,
    response_format: { type: 'json_object' },
  });

  const responseContent = completion.choices[0]?.message?.content;
  if (!responseContent) {
    throw new Error('No response from LLM');
  }

  const parsedResponse = JSON.parse(responseContent);

  // Validate and structure the response
  const motifs: SigilMotif[] = parsedResponse.motifs || [];
  const colorPalette: ColorSymbol[] = parsedResponse.colorPalette || [];
  const styleKeywords: string[] = parsedResponse.styleKeywords || [];
  const descriptionMarkdown: string = parsedResponse.descriptionMarkdown || '';

  const aiMetadata: AIMetadata = {
    model: completion.model,
    prompt: userPrompt.substring(0, 200) + '...',
    tokensUsed: completion.usage?.total_tokens,
    temperature: 0.8,
    generatedAt: new Date().toISOString(),
  };

  return {
    motifs,
    colorPalette,
    styleKeywords,
    descriptionMarkdown,
    aiMetadata,
  };
}

// Alternative: Use mock data if no API key is configured
export async function generateMockSigilSpec(
  options: GenerateSigilSpecOptions
): Promise<SigilDesignSpecData> {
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
