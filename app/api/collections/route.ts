import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { collectionService } from '@/lib/services/collection-service';
import { handleError } from '@/lib/errors';
import logger from '@/lib/logger';

const CreateCollectionSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  ownerId: z.string(),
  communityId: z.string().optional(),
  isPublic: z.boolean().optional(),
});

// POST /api/collections - Create collection
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = CreateCollectionSchema.parse(body);

    const collection = await collectionService.createCollection(validated);

    logger.info({ collectionId: collection.id }, 'Collection created');

    return NextResponse.json({
      success: true,
      data: collection,
    });
  } catch (error) {
    return handleError(error);
  }
}

// GET /api/collections - List collections
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const ownerId = searchParams.get('ownerId') || undefined;
    const isPublic = searchParams.get('isPublic')
      ? searchParams.get('isPublic') === 'true'
      : undefined;

    const collections = await collectionService.listCollections(ownerId, isPublic);

    return NextResponse.json({
      success: true,
      data: collections,
    });
  } catch (error) {
    return handleError(error);
  }
}
