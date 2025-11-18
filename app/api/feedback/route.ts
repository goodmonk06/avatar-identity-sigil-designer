import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { feedbackService } from '@/lib/services/feedback-service';
import { handleError } from '@/lib/errors';
import logger from '@/lib/logger';

const CreateFeedbackSchema = z.object({
  requestId: z.string(),
  userId: z.string(),
  rating: z.number().min(1).max(5).optional(),
  comment: z.string().optional(),
  tags: z.array(z.string()).optional(),
  isPublic: z.boolean().optional(),
});

// POST /api/feedback - Create feedback
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = CreateFeedbackSchema.parse(body);

    const feedback = await feedbackService.createFeedback(validated);

    logger.info({ feedbackId: feedback.id }, 'Feedback created');

    return NextResponse.json({
      success: true,
      data: feedback,
    });
  } catch (error) {
    return handleError(error);
  }
}

// GET /api/feedback?requestId=xxx - List feedback for a design
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const requestId = searchParams.get('requestId');

    if (!requestId) {
      return NextResponse.json(
        {
          success: false,
          error: 'requestId parameter is required',
        },
        { status: 400 }
      );
    }

    const feedback = await feedbackService.getFeedbackForDesign(requestId);
    const avgRating = await feedbackService.getAverageRating(requestId);

    return NextResponse.json({
      success: true,
      data: {
        feedback,
        averageRating: avgRating,
        count: feedback.length,
      },
    });
  } catch (error) {
    return handleError(error);
  }
}
