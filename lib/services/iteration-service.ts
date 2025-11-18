import { prisma } from '../prisma';
import type { IterationCreateInput } from '../types';
import { createLogger } from '../logger';
import { llmProviderRegistry } from '../adapters/llm-provider';
import { emitIterationCreated } from '../events';
import metrics from '../metrics';

const logger = createLogger('iteration-service');

export class IterationService {
  async createIteration(input: IterationCreateInput) {
    logger.info({ input }, 'Creating design iteration');

    // Get the original request for context
    const request = await prisma.sigilDesignRequest.findUnique({
      where: { id: input.requestId },
      include: {
        iterations: {
          orderBy: { versionNumber: 'desc' },
          take: 1,
        },
      },
    });

    if (!request) {
      throw new Error('Design request not found');
    }

    // Determine version number
    const latestVersion = request.iterations[0]?.versionNumber || 0;
    const versionNumber = latestVersion + 1;

    // Get the parent iteration or base spec
    let baseSpec: any;
    if (input.parentId) {
      baseSpec = await prisma.designIteration.findUnique({
        where: { id: input.parentId },
      });
    } else {
      // Use the latest spec
      baseSpec = await prisma.sigilDesignSpec.findFirst({
        where: { requestId: input.requestId, isLatest: true },
      });
    }

    if (!baseSpec) {
      throw new Error('No base specification found for iteration');
    }

    // Generate new variation using LLM
    const llmProvider = llmProviderRegistry.get();
    const context = request.contextJson as any;

    // Enhance context with iteration prompt
    const iterationContext = {
      ...context,
      iterationPrompt: input.prompt,
      previousDesign: {
        motifs: baseSpec.motifsJson,
        colors: baseSpec.colorPaletteJson,
        styles: baseSpec.styleKeywordsJson,
      },
    };

    const newSpec = await llmProvider.generateSigilSpec({
      context: iterationContext,
      memberId: request.memberId,
      communityId: request.communityId || undefined,
    });

    // Create iteration record
    const iteration = await prisma.designIteration.create({
      data: {
        requestId: input.requestId,
        versionNumber,
        parentId: input.parentId,
        prompt: input.prompt,
        motifsJson: newSpec.motifs as any,
        colorPaletteJson: newSpec.colorPalette as any,
        styleKeywordsJson: newSpec.styleKeywords as any,
        descriptionMarkdown: newSpec.descriptionMarkdown,
        aiMetadataJson: newSpec.aiMetadata as any,
      },
    });

    metrics.counter('iteration.created', { version: versionNumber });
    await emitIterationCreated(iteration.id, input.requestId);

    return iteration;
  }

  async getIteration(id: string) {
    return prisma.designIteration.findUnique({
      where: { id },
      include: {
        request: true,
        parent: true,
        children: true,
      },
    });
  }

  async getIterationsForRequest(requestId: string) {
    return prisma.designIteration.findMany({
      where: { requestId },
      orderBy: { versionNumber: 'asc' },
    });
  }

  async selectIteration(id: string) {
    const iteration = await prisma.designIteration.findUnique({
      where: { id },
    });

    if (!iteration) {
      throw new Error('Iteration not found');
    }

    // Unselect all other iterations for this request
    await prisma.designIteration.updateMany({
      where: {
        requestId: iteration.requestId,
        isSelected: true,
      },
      data: { isSelected: false },
    });

    // Select this iteration
    await prisma.designIteration.update({
      where: { id },
      data: { isSelected: true },
    });

    metrics.counter('iteration.selected');
  }

  async getIterationTree(requestId: string) {
    const iterations = await this.getIterationsForRequest(requestId);

    // Build tree structure
    const iterationMap = new Map(iterations.map((i) => [i.id, i]));
    const roots: any[] = [];

    for (const iteration of iterations) {
      const node = { ...iteration, children: [] };

      if (!iteration.parentId) {
        roots.push(node);
      } else {
        const parent = iterationMap.get(iteration.parentId);
        if (parent) {
          (parent as any).children = (parent as any).children || [];
          (parent as any).children.push(node);
        }
      }
    }

    return roots;
  }
}

export const iterationService = new IterationService();
