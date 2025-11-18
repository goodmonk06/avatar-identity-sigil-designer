import OpenAI from 'openai';
import type { ILLMProvider } from '../adapters/llm-provider';
import type { SigilDesignSpecData, DesignContext, SigilMotif, ColorSymbol, AIMetadata } from '../types';

const SYSTEM_PROMPT = `You are a symbolic design expert specializing in creating meaningful sigils and identity symbols.
Your role is to analyze a person's or community's identity context and generate symbolic design specifications.

You will provide:
1. Symbolic motifs (3-5 meaningful visual symbols)
2. Color palette (3-5 colors with symbolic meanings)
3. Style keywords (describing the aesthetic approach)
4. A detailed markdown description explaining the symbolism and meaning

Focus on creating meaningful, coherent symbolic representations that reflect the person's values, identity, and context.`;

export class OpenAIProvider implements ILLMProvider {
  name = 'openai';
  private client: OpenAI;

  constructor(apiKey: string) {
    this.client = new OpenAI({ apiKey });
  }

  async generateSigilSpec(options: {
    context: DesignContext;
    memberId: string;
    communityId?: string;
    templatePrompt?: string;
  }): Promise<SigilDesignSpecData> {
    const { context, templatePrompt } = options;

    const userPrompt = templatePrompt || this.buildDefaultPrompt(context);

    const completion = await this.client.chat.completions.create({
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
      throw new Error('No response from OpenAI');
    }

    const parsedResponse = JSON.parse(responseContent);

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

  private buildDefaultPrompt(context: DesignContext): string {
    return `Generate a symbolic sigil design specification for the following context:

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
  }
}
