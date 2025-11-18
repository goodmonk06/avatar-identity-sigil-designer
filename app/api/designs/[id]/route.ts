import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// GET /api/designs/[id] - Get a specific design request with all its specs
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const designRequest = await prisma.sigilDesignRequest.findUnique({
      where: { id },
      include: {
        specs: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!designRequest) {
      return NextResponse.json(
        { success: false, error: 'Design request not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: designRequest,
    });
  } catch (error) {
    console.error('Error fetching design:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE /api/designs/[id] - Delete a design request and all its specs
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await prisma.sigilDesignRequest.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: 'Design request deleted',
    });
  } catch (error) {
    console.error('Error deleting design:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
