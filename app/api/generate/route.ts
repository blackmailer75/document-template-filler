import { NextRequest, NextResponse } from 'next/server';
import { fillDOCXTemplate } from '@/lib/document-parser';
import { prisma } from '@/lib/prisma';

const MAX_FILE_SIZE = 3 * 1024 * 1024;

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const templateFile = formData.get('template') as File;
    const extractedDataStr = formData.get('extractedData') as string;
    const sessionId = formData.get('sessionId') as string;
    const model = formData.get('model') as string;
    const tokensUsed = parseInt(formData.get('tokensUsed') as string);
    const placeholders = JSON.parse(formData.get('placeholders') as string);
    const sourceFileNames = formData.get('sourceFileNames') as string;
    const sourceFilesSizes = formData.get('sourceFilesSizes') as string;

    if (!templateFile || !extractedDataStr || !sessionId) {
      return NextResponse.json(
        { error: 'Недостаточно данных для генерации документа' },
        { status: 400 }
      );
    }

    const extractedData = JSON.parse(extractedDataStr);

    const data: Record<string, string> = {};
    for (const [key, value] of Object.entries(extractedData)) {
      if (typeof value === 'object' && value !== null && 'value' in value) {
        data[key] = (value as any).value || '';
      } else {
        data[key] = String(value);
      }
    }

    if (templateFile.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: `Файл превышает максимальный размер 3 МБ` },
        { status: 400 }
      );
    }

    const arrayBuffer = await templateFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const job = await prisma.processingJob.create({
      data: {
        sessionId,
        templateName: templateFile.name,
        templateSize: templateFile.size,
        sourceFileNames,
        sourceFilesSizes,
        placeholders: JSON.stringify(placeholders),
        extractedData: extractedDataStr,
        openrouterModel: model,
        tokensUsed,
        cost: 0,
        status: 'processing',
      }
    });

    try {
      const filledBuffer = await fillDOCXTemplate(buffer, data);

      const outputFileName = `filled_${Date.now()}_${templateFile.name}`;

      await prisma.processingJob.update({
        where: { id: job.id },
        data: {
          status: 'completed',
          outputFileName,
          outputSize: filledBuffer.length,
          completedAt: new Date()
        }
      });

      return new NextResponse(filledBuffer as unknown as BodyInit, {
        headers: {
          'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          'Content-Disposition': `attachment; filename="${outputFileName}"`,
          'X-Job-Id': job.id
        }
      });
    } catch (error: any) {
      await prisma.processingJob.update({
        where: { id: job.id },
        data: {
          status: 'failed',
          errorMessage: error.message,
          completedAt: new Date()
        }
      });

      throw error;
    }
  } catch (error: any) {
    console.error('Error generating document:', error);
    return NextResponse.json(
      { error: error.message || 'Ошибка генерации документа' },
      { status: 500 }
    );
  }
}
