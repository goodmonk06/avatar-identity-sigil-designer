import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { collectionService } from '@/lib/services/collection-service';
import { handleError } from '@/lib/errors';

const AddItemSchema = z.object({
  requestId: z.string(),
  order: z.number().optional(),
});

// POST /api/collections/[id]/items - Add item to collection
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: collectionId } = await params;
    const body = await request.json();
    const validated = AddItemSchema.parse(body);

    const item = await collectionService.addToCollection({
      collectionId,
      ...validated,
    });

    return NextResponse.json({
      success: true,
      data: item,
    });
  } catch (error) {
    return handleError(error);
  }
}
