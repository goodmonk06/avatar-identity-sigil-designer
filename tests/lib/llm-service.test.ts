import { describe, it, expect } from 'vitest';
import {  generateMockSigilSpec } from '@/lib/llm-service';
import { createMockDesignContext } from '../factories/design-factory';

describe('LLM Service', () => {
  describe('generateMockSigilSpec', () => {
    it('should generate a valid mock sigil specification', async () => {
      const context = createMockDesignContext({
        name: 'Alex',
        values: ['innovation', 'collaboration'],
      });

      const spec = await generateMockSigilSpec({
        context,
        memberId: 'test-member-1',
      });

      // Verify structure
      expect(spec).toHaveProperty('motifs');
      expect(spec).toHaveProperty('colorPalette');
      expect(spec).toHaveProperty('styleKeywords');
      expect(spec).toHaveProperty('descriptionMarkdown');
      expect(spec).toHaveProperty('aiMetadata');

      // Verify motifs
      expect(Array.isArray(spec.motifs)).toBe(true);
      expect(spec.motifs.length).toBeGreaterThan(0);
      expect(spec.motifs[0]).toHaveProperty('name');
      expect(spec.motifs[0]).toHaveProperty('meaning');
      expect(spec.motifs[0]).toHaveProperty('visualDescription');

      // Verify color palette
      expect(Array.isArray(spec.colorPalette)).toBe(true);
      expect(spec.colorPalette.length).toBeGreaterThan(0);
      expect(spec.colorPalette[0]).toHaveProperty('hex');
      expect(spec.colorPalette[0]).toHaveProperty('name');
      expect(spec.colorPalette[0]).toHaveProperty('symbolism');
      expect(spec.colorPalette[0].hex).toMatch(/^#[0-9A-F]{6}$/i);

      // Verify style keywords
      expect(Array.isArray(spec.styleKeywords)).toBe(true);
      expect(spec.styleKeywords.length).toBeGreaterThan(0);

      // Verify description
      expect(typeof spec.descriptionMarkdown).toBe('string');
      expect(spec.descriptionMarkdown.length).toBeGreaterThan(0);

      // Verify AI metadata
      expect(spec.aiMetadata).toHaveProperty('model');
      expect(spec.aiMetadata).toHaveProperty('generatedAt');
    });

    it('should handle minimal context', async () => {
      const spec = await generateMockSigilSpec({
        context: {},
        memberId: 'test-member-2',
      });

      expect(spec.motifs.length).toBeGreaterThan(0);
      expect(spec.colorPalette.length).toBeGreaterThan(0);
    });

    it('should include member context in description', async () => {
      const context = createMockDesignContext({
        name: 'Test User',
      });

      const spec = await generateMockSigilSpec({
        context,
        memberId: 'test-member-3',
      });

      expect(spec.descriptionMarkdown).toContain('Test User');
    });
  });
});
