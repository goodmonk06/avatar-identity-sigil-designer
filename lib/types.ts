// Domain types for sigil design system

// Core symbolic elements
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

// Design status enum
export type DesignStatus = 'draft' | 'generating' | 'completed' | 'failed';

// Template data
export interface TemplateData {
  defaultMotifs: SigilMotif[];
  defaultColors: ColorSymbol[];
  defaultStyles: string[];
  promptTemplate: string;
}

export interface TemplateCreateInput {
  name: string;
  description: string;
  creatorId: string;
  communityId?: string;
  category: string;
  isPublic?: boolean;
  templateData: TemplateData;
}

// Iteration data
export interface IterationCreateInput {
  requestId: string;
  prompt: string; // What to change
  parentId?: string; // Previous iteration
}

// Feedback data
export interface FeedbackCreateInput {
  requestId: string;
  userId: string;
  rating?: number; // 1-5
  comment?: string;
  tags?: string[];
  isPublic?: boolean;
}

// Collection data
export interface CollectionCreateInput {
  name: string;
  description?: string;
  ownerId: string;
  communityId?: string;
  isPublic?: boolean;
}

export interface CollectionAddItemInput {
  collectionId: string;
  requestId: string;
  order?: number;
}

// Tag data
export interface TagCreateInput {
  name: string;
  category?: string;
  description?: string;
}

export interface TagAssignInput {
  tagId: string;
  requestId?: string;
  templateId?: string;
  collectionId?: string;
}

// Search and filter types
export interface DesignSearchParams {
  memberId?: string;
  communityId?: string;
  status?: DesignStatus;
  tags?: string[];
  createdAfter?: Date;
  createdBefore?: Date;
  limit?: number;
  offset?: number;
}

export interface TemplateSearchParams {
  category?: string;
  creatorId?: string;
  communityId?: string;
  isPublic?: boolean;
  tags?: string[];
  limit?: number;
  offset?: number;
}

// Event types for extensibility
export type DesignEventType =
  | 'design.created'
  | 'design.updated'
  | 'design.completed'
  | 'design.failed'
  | 'iteration.created'
  | 'feedback.added'
  | 'template.created'
  | 'collection.created'
  | 'tag.assigned';

export interface DesignEvent {
  type: DesignEventType;
  timestamp: Date;
  payload: any;
  metadata?: Record<string, any>;
}
