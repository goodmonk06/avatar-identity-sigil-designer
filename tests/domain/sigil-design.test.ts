import { describe, it, expect } from 'vitest';
import type { SigilMotif, ColorSymbol } from '@/lib/types';
import { createMockSigilSpec } from '../factories/design-factory';

describe('Sigil Design Domain Logic', () => {
  describe('Motif Validation', () => {
    it('should have valid motif structure', () => {
      const spec = createMockSigilSpec();

      spec.motifs.forEach((motif: SigilMotif) => {
        expect(motif).toHaveProperty('name');
        expect(motif).toHaveProperty('meaning');
        expect(motif).toHaveProperty('visualDescription');
        expect(typeof motif.name).toBe('string');
        expect(motif.name.length).toBeGreaterThan(0);
        expect(motif.meaning.length).toBeGreaterThan(0);
        expect(motif.visualDescription.length).toBeGreaterThan(0);
      });
    });

    it('should have multiple motifs for richness', () => {
      const spec = createMockSigilSpec();
      expect(spec.motifs.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('Color Palette Validation', () => {
    it('should have valid color structure', () => {
      const spec = createMockSigilSpec();

      spec.colorPalette.forEach((color: ColorSymbol) => {
        expect(color).toHaveProperty('hex');
        expect(color).toHaveProperty('name');
        expect(color).toHaveProperty('symbolism');
        expect(color.hex).toMatch(/^#[0-9A-F]{6}$/i);
        expect(color.name.length).toBeGreaterThan(0);
        expect(color.symbolism.length).toBeGreaterThan(0);
      });
    });

    it('should have at least 2 colors for variety', () => {
      const spec = createMockSigilSpec();
      expect(spec.colorPalette.length).toBeGreaterThanOrEqual(2);
    });

    it('should not have duplicate hex codes', () => {
      const spec = createMockSigilSpec();
      const hexCodes = spec.colorPalette.map((c) => c.hex.toLowerCase());
      const uniqueHexCodes = new Set(hexCodes);
      expect(hexCodes.length).toBe(uniqueHexCodes.size);
    });
  });

  describe('Style Keywords', () => {
    it('should have valid style keywords', () => {
      const spec = createMockSigilSpec();
      expect(Array.isArray(spec.styleKeywords)).toBe(true);
      expect(spec.styleKeywords.length).toBeGreaterThan(0);
      spec.styleKeywords.forEach((keyword) => {
        expect(typeof keyword).toBe('string');
        expect(keyword.length).toBeGreaterThan(0);
      });
    });
  });

  describe('Description Markdown', () => {
    it('should have non-empty description', () => {
      const spec = createMockSigilSpec();
      expect(typeof spec.descriptionMarkdown).toBe('string');
      expect(spec.descriptionMarkdown.length).toBeGreaterThan(0);
    });

    it('should contain markdown formatting', () => {
      const spec = createMockSigilSpec();
      // Check for at least one markdown element
      const hasMarkdown =
        spec.descriptionMarkdown.includes('#') ||
        spec.descriptionMarkdown.includes('**') ||
        spec.descriptionMarkdown.includes('*');
      expect(hasMarkdown).toBe(true);
    });
  });

  describe('AI Metadata', () => {
    it('should have complete metadata', () => {
      const spec = createMockSigilSpec();
      expect(spec.aiMetadata).toHaveProperty('model');
      expect(spec.aiMetadata).toHaveProperty('generatedAt');
      expect(typeof spec.aiMetadata.model).toBe('string');
      expect(typeof spec.aiMetadata.generatedAt).toBe('string');
    });

    it('should have valid ISO date in generatedAt', () => {
      const spec = createMockSigilSpec();
      const date = new Date(spec.aiMetadata.generatedAt);
      expect(date.toString()).not.toBe('Invalid Date');
    });
  });
});
