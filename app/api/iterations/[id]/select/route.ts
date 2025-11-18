import { NextRequest, NextResponse } from 'next/server';
import { iterationService } from '@/lib/services/iteration-service';
import { handleError } from '@/lib/errors';

// POST /api/iterations/[id]/select - Select an iteration as preferred
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await iterationService.selectIteration(id);

    return NextResponse.json({
      success: true,
      message: 'Iteration selected',
    });
  } catch (error) {
    return handleError(error);
  }
}
