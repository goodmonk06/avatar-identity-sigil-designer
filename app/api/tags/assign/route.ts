import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { tagService } from '@/lib/services/tag-service';
import { handleError } from '@/lib/errors';

const AssignTagSchema = z.object({
  tagId: z.string(),
  requestId: z.string().optional(),
  templateId: z.string().optional(),
  collectionId: z.string().optional(),
});

// POST /api/tags/assign - Assign tag to entity
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = AssignTagSchema.parse(body);

    const tagging = await tagService.assignTag(validated);

    return NextResponse.json({
      success: true,
      data: tagging,
    });
  } catch (error) {
    return handleError(error);
  }
}
