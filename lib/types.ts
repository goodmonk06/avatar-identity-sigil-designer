// Domain types for sigil design system

export interface SigilMotif {
  name: string;
  meaning: string;
  visualDescription: string;
}

export interface ColorSymbol {
  hex: string;
  name: string;
  symbolism: string;
}

export interface DesignContext {
  name?: string;
  values?: string[];
  preferences?: string[];
  description?: string;
  [key: string]: any;
}

export interface AIMetadata {
  model: string;
  prompt: string;
  tokensUsed?: number;
  temperature?: number;
  generatedAt: string;
}

export interface SigilDesignSpecData {
  motifs: SigilMotif[];
  colorPalette: ColorSymbol[];
  styleKeywords: string[];
  descriptionMarkdown: string;
  aiMetadata: AIMetadata;
}
