import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateSigilSpec, generateMockSigilSpec } from '@/lib/llm-service';
import { z } from 'zod';

// Validation schema
const CreateDesignRequestSchema = z.object({
  memberId: z.string().min(1),
  communityId: z.string().optional(),
  context: z.object({
    name: z.string().optional(),
    values: z.array(z.string()).optional(),
    preferences: z.array(z.string()).optional(),
    description: z.string().optional(),
  }).passthrough(),
});

// POST /api/designs - Create a new design request and generate spec
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Validate input
    const validated = CreateDesignRequestSchema.parse(body);

    // Create design request
    const designRequest = await prisma.sigilDesignRequest.create({
      data: {
        memberId: validated.memberId,
        communityId: validated.communityId,
        contextJson: validated.context as any,
      },
    });

    // Generate sigil spec using LLM (or mock if no API key)
    let specData;
    try {
      if (process.env.OPENAI_API_KEY) {
        specData = await generateSigilSpec({
          context: validated.context,
          memberId: validated.memberId,
          communityId: validated.communityId,
        });
      } else {
        console.warn('OPENAI_API_KEY not set, using mock data');
        specData = await generateMockSigilSpec({
          context: validated.context,
          memberId: validated.memberId,
          communityId: validated.communityId,
        });
      }
    } catch (llmError) {
      console.error('LLM generation failed, falling back to mock:', llmError);
      specData = await generateMockSigilSpec({
        context: validated.context,
        memberId: validated.memberId,
        communityId: validated.communityId,
      });
    }

    // Create sigil design spec
    const spec = await prisma.sigilDesignSpec.create({
      data: {
        requestId: designRequest.id,
        motifsJson: specData.motifs as any,
        colorPaletteJson: specData.colorPalette as any,
        styleKeywordsJson: specData.styleKeywords as any,
        descriptionMarkdown: specData.descriptionMarkdown,
        aiMetadataJson: specData.aiMetadata as any,
      },
      include: {
        request: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        request: designRequest,
        spec: spec,
      },
    });
  } catch (error) {
    console.error('Error creating design:', error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid input', details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET /api/designs - List all design requests with their specs
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const memberId = searchParams.get('memberId');
    const communityId = searchParams.get('communityId');

    const where: any = {};
    if (memberId) where.memberId = memberId;
    if (communityId) where.communityId = communityId;

    const requests = await prisma.sigilDesignRequest.findMany({
      where,
      include: {
        specs: {
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      orderBy: { requestedAt: 'desc' },
    });

    return NextResponse.json({
      success: true,
      data: requests,
    });
  } catch (error) {
    console.error('Error fetching designs:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
