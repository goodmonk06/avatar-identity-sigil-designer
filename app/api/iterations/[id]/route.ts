import { NextRequest, NextResponse } from 'next/server';
import { iterationService } from '@/lib/services/iteration-service';
import { handleError, NotFoundError } from '@/lib/errors';

// GET /api/iterations/[id]
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const iteration = await iterationService.getIteration(id);

    if (!iteration) {
      throw new NotFoundError('Iteration');
    }

    return NextResponse.json({
      success: true,
      data: iteration,
    });
  } catch (error) {
    return handleError(error);
  }
}
