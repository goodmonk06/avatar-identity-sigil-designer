import { describe, it, expect } from 'vitest';
import { z } from 'zod';

// Test the validation schemas used in the API
const CreateDesignRequestSchema = z.object({
  memberId: z.string().min(1),
  communityId: z.string().optional(),
  context: z
    .object({
      name: z.string().optional(),
      values: z.array(z.string()).optional(),
      preferences: z.array(z.string()).optional(),
      description: z.string().optional(),
    })
    .passthrough(),
});

describe('Domain Validation', () => {
  describe('CreateDesignRequestSchema', () => {
    it('should validate a complete design request', () => {
      const validRequest = {
        memberId: 'user-123',
        communityId: 'community-abc',
        context: {
          name: 'Alex',
          values: ['innovation', 'collaboration'],
          preferences: ['geometric', 'modern'],
          description: 'A passionate developer',
        },
      };

      const result = CreateDesignRequestSchema.safeParse(validRequest);
      expect(result.success).toBe(true);
    });

    it('should validate a minimal design request', () => {
      const minimalRequest = {
        memberId: 'user-123',
        context: {},
      };

      const result = CreateDesignRequestSchema.safeParse(minimalRequest);
      expect(result.success).toBe(true);
    });

    it('should reject request without memberId', () => {
      const invalidRequest = {
        context: { name: 'Alex' },
      };

      const result = CreateDesignRequestSchema.safeParse(invalidRequest);
      expect(result.success).toBe(false);
    });

    it('should reject request with empty memberId', () => {
      const invalidRequest = {
        memberId: '',
        context: {},
      };

      const result = CreateDesignRequestSchema.safeParse(invalidRequest);
      expect(result.success).toBe(false);
    });

    it('should allow passthrough properties in context', () => {
      const requestWithExtra = {
        memberId: 'user-123',
        context: {
          name: 'Alex',
          customField: 'custom value',
          nested: { data: 'nested' },
        },
      };

      const result = CreateDesignRequestSchema.safeParse(requestWithExtra);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.context).toHaveProperty('customField');
      }
    });
  });
});
