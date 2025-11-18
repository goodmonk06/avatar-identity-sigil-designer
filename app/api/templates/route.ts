import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { templateService } from '@/lib/services/template-service';
import { handleError } from '@/lib/errors';
import logger from '@/lib/logger';

const CreateTemplateSchema = z.object({
  name: z.string().min(1),
  description: z.string(),
  creatorId: z.string(),
  communityId: z.string().optional(),
  category: z.string(),
  isPublic: z.boolean().optional(),
  templateData: z.object({
    defaultMotifs: z.array(z.any()),
    defaultColors: z.array(z.any()),
    defaultStyles: z.array(z.string()),
    promptTemplate: z.string(),
  }),
});

// POST /api/templates - Create template
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = CreateTemplateSchema.parse(body);

    const template = await templateService.createTemplate(validated);

    logger.info({ templateId: template.id }, 'Template created');

    return NextResponse.json({
      success: true,
      data: template,
    });
  } catch (error) {
    return handleError(error);
  }
}

// GET /api/templates - List templates
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);

    const params = {
      category: searchParams.get('category') || undefined,
      creatorId: searchParams.get('creatorId') || undefined,
      communityId: searchParams.get('communityId') || undefined,
      isPublic: searchParams.get('isPublic')
        ? searchParams.get('isPublic') === 'true'
        : undefined,
      limit: parseInt(searchParams.get('limit') || '20'),
      offset: parseInt(searchParams.get('offset') || '0'),
    };

    const templates = await templateService.searchTemplates(params);

    return NextResponse.json({
      success: true,
      data: templates,
      pagination: {
        limit: params.limit,
        offset: params.offset,
        count: templates.length,
      },
    });
  } catch (error) {
    return handleError(error);
  }
}
