import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { tagService } from '@/lib/services/tag-service';
import { handleError } from '@/lib/errors';

const CreateTagSchema = z.object({
  name: z.string().min(1),
  category: z.string().optional(),
  description: z.string().optional(),
});

const AssignTagSchema = z.object({
  tagId: z.string(),
  requestId: z.string().optional(),
  templateId: z.string().optional(),
  collectionId: z.string().optional(),
});

// POST /api/tags - Create tag
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = CreateTagSchema.parse(body);

    const tag = await tagService.createTag(validated);

    return NextResponse.json({
      success: true,
      data: tag,
    });
  } catch (error) {
    return handleError(error);
  }
}

// GET /api/tags - List tags
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category') || undefined;

    const tags = await tagService.listTags(category);

    return NextResponse.json({
      success: true,
      data: tags,
    });
  } catch (error) {
    return handleError(error);
  }
}
