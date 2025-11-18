import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { iterationService } from '@/lib/services/iteration-service';
import { handleError } from '@/lib/errors';
import logger from '@/lib/logger';

const CreateIterationSchema = z.object({
  requestId: z.string(),
  prompt: z.string().min(1),
  parentId: z.string().optional(),
});

// POST /api/iterations - Create iteration
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = CreateIterationSchema.parse(body);

    const iteration = await iterationService.createIteration(validated);

    logger.info({ iterationId: iteration.id }, 'Iteration created');

    return NextResponse.json({
      success: true,
      data: iteration,
    });
  } catch (error) {
    return handleError(error);
  }
}

// GET /api/iterations?requestId=xxx - List iterations for a request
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

    const iterations = await iterationService.getIterationsForRequest(requestId);

    return NextResponse.json({
      success: true,
      data: iterations,
    });
  } catch (error) {
    return handleError(error);
  }
}
