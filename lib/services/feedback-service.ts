import { prisma } from '../prisma';
import type { FeedbackCreateInput } from '../types';
import { createLogger } from '../logger';
import { emitFeedbackAdded } from '../events';
import metrics from '../metrics';

const logger = createLogger('feedback-service');

export class FeedbackService {
  async createFeedback(input: FeedbackCreateInput) {
    logger.info({ input }, 'Creating feedback');

    // Validate rating if provided
    if (input.rating !== undefined && (input.rating < 1 || input.rating > 5)) {
      throw new Error('Rating must be between 1 and 5');
    }

    const feedback = await prisma.designFeedback.create({
      data: {
        requestId: input.requestId,
        userId: input.userId,
        rating: input.rating,
        comment: input.comment,
        tags: input.tags || [],
        isPublic: input.isPublic ?? false,
      },
    });

    metrics.counter('feedback.created', {
      hasRating: input.rating !== undefined,
      hasComment: !!input.comment,
    });
    await emitFeedbackAdded(feedback.id, input.requestId);

    return feedback;
  }

  async getFeedback(id: string) {
    return prisma.designFeedback.findUnique({
      where: { id },
      include: {
        request: true,
      },
    });
  }

  async getFeedbackForDesign(requestId: string) {
    return prisma.designFeedback.findMany({
      where: { requestId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateFeedback(
    id: string,
    updates: {
      rating?: number;
      comment?: string;
      tags?: string[];
      isPublic?: boolean;
    }
  ) {
    if (updates.rating !== undefined && (updates.rating < 1 || updates.rating > 5)) {
      throw new Error('Rating must be between 1 and 5');
    }

    return prisma.designFeedback.update({
      where: { id },
      data: updates,
    });
  }

  async deleteFeedback(id: string) {
    return prisma.designFeedback.delete({
      where: { id },
    });
  }

  async getAverageRating(requestId: string): Promise<number | null> {
    const feedback = await prisma.designFeedback.findMany({
      where: {
        requestId,
        rating: { not: null },
      },
      select: { rating: true },
    });

    if (feedback.length === 0) return null;

    const sum = feedback.reduce((acc, f) => acc + (f.rating || 0), 0);
    return sum / feedback.length;
  }
}

export const feedbackService = new FeedbackService();
