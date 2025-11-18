import { NextRequest, NextResponse } from 'next/server';
import { collectionService } from '@/lib/services/collection-service';
import { handleError, NotFoundError } from '@/lib/errors';

// GET /api/collections/[id]
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const collection = await collectionService.getCollection(id);

    if (!collection) {
      throw new NotFoundError('Collection');
    }

    return NextResponse.json({
      success: true,
      data: collection,
    });
  } catch (error) {
    return handleError(error);
  }
}

// DELETE /api/collections/[id]
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await collectionService.deleteCollection(id);

    return NextResponse.json({
      success: true,
      message: 'Collection deleted',
    });
  } catch (error) {
    return handleError(error);
  }
}
