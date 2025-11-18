import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/specs/[id] - Get a specific design spec
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const spec = await prisma.sigilDesignSpec.findUnique({
      where: { id },
      include: {
        request: true,
      },
    });

    if (!spec) {
      return NextResponse.json(
        { success: false, error: 'Design spec not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: spec,
    });
  } catch (error) {
    console.error('Error fetching spec:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
