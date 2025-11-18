import { NextRequest, NextResponse } from 'next/server';
import { templateService } from '@/lib/services/template-service';
import { handleError, NotFoundError } from '@/lib/errors';

// GET /api/templates/[id]
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const template = await templateService.getTemplate(id);

    if (!template) {
      throw new NotFoundError('Template');
    }

    return NextResponse.json({
      success: true,
      data: template,
    });
  } catch (error) {
    return handleError(error);
  }
}

// DELETE /api/templates/[id]
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await templateService.deleteTemplate(id);

    return NextResponse.json({
      success: true,
      message: 'Template deleted',
    });
  } catch (error) {
    return handleError(error);
  }
}
