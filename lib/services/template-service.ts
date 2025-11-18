import { prisma } from '../prisma';
import type { TemplateCreateInput, TemplateSearchParams } from '../types';
import { createLogger } from '../logger';
import { emitTemplateCreated } from '../events';
import metrics from '../metrics';

const logger = createLogger('template-service');

export class TemplateService {
  async createTemplate(input: TemplateCreateInput) {
    logger.info({ input }, 'Creating template');

    const template = await prisma.designTemplate.create({
      data: {
        name: input.name,
        description: input.description,
        creatorId: input.creatorId,
        communityId: input.communityId,
        category: input.category,
        isPublic: input.isPublic ?? false,
        defaultMotifsJson: input.templateData.defaultMotifs as any,
        defaultColorsJson: input.templateData.defaultColors as any,
        defaultStylesJson: input.templateData.defaultStyles as any,
        promptTemplate: input.templateData.promptTemplate,
      },
    });

    metrics.counter('template.created', { category: input.category });
    await emitTemplateCreated(template.id, input.creatorId);

    return template;
  }

  async getTemplate(id: string) {
    return prisma.designTemplate.findUnique({
      where: { id },
      include: {
        tags: {
          include: {
            tag: true,
          },
        },
      },
    });
  }

  async searchTemplates(params: TemplateSearchParams) {
    const where: any = {};

    if (params.category) where.category = params.category;
    if (params.creatorId) where.creatorId = params.creatorId;
    if (params.communityId) where.communityId = params.communityId;
    if (params.isPublic !== undefined) where.isPublic = params.isPublic;

    const templates = await prisma.designTemplate.findMany({
      where,
      include: {
        tags: {
          include: {
            tag: true,
          },
        },
      },
      orderBy: { usageCount: 'desc' },
      take: params.limit || 20,
      skip: params.offset || 0,
    });

    return templates;
  }

  async incrementUsage(id: string) {
    return prisma.designTemplate.update({
      where: { id },
      data: {
        usageCount: {
          increment: 1,
        },
      },
    });
  }

  async deleteTemplate(id: string) {
    return prisma.designTemplate.delete({
      where: { id },
    });
  }
}

export const templateService = new TemplateService();
