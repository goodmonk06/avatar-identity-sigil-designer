/**
 * LLM Provider Initialization
 * Registers available providers and sets up defaults
 */
import { llmProviderRegistry } from '../adapters/llm-provider';
import { OpenAIProvider } from './openai-provider';
import { MockProvider } from './mock-provider';

// Register mock provider (always available)
llmProviderRegistry.register(new MockProvider());

// Register OpenAI provider if API key is available
if (process.env.OPENAI_API_KEY) {
  llmProviderRegistry.register(new OpenAIProvider(process.env.OPENAI_API_KEY));
  llmProviderRegistry.setDefault('openai');
} else {
  llmProviderRegistry.setDefault('mock');
  console.warn('OPENAI_API_KEY not set, using mock LLM provider');
}

export { llmProviderRegistry };
