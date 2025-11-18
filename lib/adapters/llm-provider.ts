import type { SigilDesignSpecData, DesignContext } from '../types';

/**
 * LLM Provider Adapter Interface
 * Allows swapping between different AI providers (OpenAI, Anthropic, local models, etc.)
 */
export interface ILLMProvider {
  name: string;
  generateSigilSpec(options: {
    context: DesignContext;
    memberId: string;
    communityId?: string;
    templatePrompt?: string;
  }): Promise<SigilDesignSpecData>;
}

/**
 * Registry for managing LLM providers
 */
class LLMProviderRegistry {
  private providers: Map<string, ILLMProvider> = new Map();
  private defaultProvider?: string;

  register(provider: ILLMProvider) {
    this.providers.set(provider.name, provider);
    if (!this.defaultProvider) {
      this.defaultProvider = provider.name;
    }
  }

  get(name?: string): ILLMProvider {
    const providerName = name || this.defaultProvider;
    if (!providerName) {
      throw new Error('No LLM provider registered');
    }

    const provider = this.providers.get(providerName);
    if (!provider) {
      throw new Error(`LLM provider "${providerName}" not found`);
    }

    return provider;
  }

  setDefault(name: string) {
    if (!this.providers.has(name)) {
      throw new Error(`Cannot set default: provider "${name}" not registered`);
    }
    this.defaultProvider = name;
  }

  list(): string[] {
    return Array.from(this.providers.keys());
  }
}

export const llmProviderRegistry = new LLMProviderRegistry();
