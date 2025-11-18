import { prisma } from '../prisma';
import type { TagCreateInput, TagAssignInput } from '../types';
import { createLogger } from '../logger';
import metrics from '../metrics';

const logger = createLogger('tag-service');

export class TagService {
  async createTag(input: TagCreateInput) {
    logger.info({ input }, 'Creating tag');

    // Check if tag already exists
    const existing = await prisma.designTag.findUnique({
      where: { name: input.name },
    });

    if (existing) {
      return existing;
    }

    const tag = await prisma.designTag.create({
      data: {
        name: input.name,
        category: input.category,
        description: input.description,
      },
    });

    metrics.counter('tag.created');
    return tag;
  }

  async getTag(id: string) {
    return prisma.designTag.findUnique({
      where: { id },
      include: {
        taggings: {
          include: {
            request: true,
            template: true,
            collection: true,
          },
        },
      },
    });
  }

  async getTagByName(name: string) {
    return prisma.designTag.findUnique({
      where: { name },
    });
  }

  async listTags(category?: string) {
    const where: any = {};
    if (category) where.category = category;

    return prisma.designTag.findMany({
      where,
      orderBy: { usageCount: 'desc' },
    });
  }

  async assignTag(input: TagAssignInput) {
    // Ensure exactly one target is specified
    const targetCount = [input.requestId, input.templateId, input.collectionId].filter(
      (t) => t !== undefined
    ).length;

    if (targetCount !== 1) {
      throw new Error('Exactly one target (request, template, or collection) must be specified');
    }

    // Check if already tagged
    const where: any = { tagId: input.tagId };
    if (input.requestId) where.requestId = input.requestId;
    if (input.templateId) where.templateId = input.templateId;
    if (input.collectionId) where.collectionId = input.collectionId;

    const existing = await prisma.designTagging.findFirst({ where });

    if (existing) {
      return existing;
    }

    const tagging = await prisma.designTagging.create({
      data: {
        tagId: input.tagId,
        requestId: input.requestId,
        templateId: input.templateId,
        collectionId: input.collectionId,
      },
    });

    // Increment usage count
    await prisma.designTag.update({
      where: { id: input.tagId },
      data: { usageCount: { increment: 1 } },
    });

    metrics.counter('tag.assigned');
    return tagging;
  }

  async removeTag(taggingId: string) {
    const tagging = await prisma.designTagging.findUnique({
      where: { id: taggingId },
    });

    if (!tagging) {
      throw new Error('Tagging not found');
    }

    await prisma.designTagging.delete({
      where: { id: taggingId },
    });

    // Decrement usage count
    await prisma.designTag.update({
      where: { id: tagging.tagId },
      data: { usageCount: { decrement: 1 } },
    });

    metrics.counter('tag.removed');
  }

  async getTagsForRequest(requestId: string) {
    const taggings = await prisma.designTagging.findMany({
      where: { requestId },
      include: { tag: true },
    });

    return taggings.map((t) => t.tag);
  }

  async getTagsForTemplate(templateId: string) {
    const taggings = await prisma.designTagging.findMany({
      where: { templateId },
      include: { tag: true },
    });

    return taggings.map((t) => t.tag);
  }

  async searchByTags(tagNames: string[], targetType?: 'request' | 'template' | 'collection') {
    // Get tag IDs
    const tags = await prisma.designTag.findMany({
      where: { name: { in: tagNames } },
    });

    const tagIds = tags.map((t) => t.id);

    // Build where clause
    const where: any = { tagId: { in: tagIds } };

    if (targetType === 'request') {
      where.requestId = { not: null };
    } else if (targetType === 'template') {
      where.templateId = { not: null };
    } else if (targetType === 'collection') {
      where.collectionId = { not: null };
    }

    const taggings = await prisma.designTagging.findMany({
      where,
      include: {
        tag: true,
        request: true,
        template: true,
        collection: true,
      },
    });

    return taggings;
  }
}

export const tagService = new TagService();
