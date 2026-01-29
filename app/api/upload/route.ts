import { NextRequest, NextResponse } from 'next/server';
import { extractPlaceholdersFromDOCX } from '@/lib/document-parser';

const MAX_FILE_SIZE = 3 * 1024 * 1024;

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const templateFile = formData.get('template') as File;

    if (!templateFile) {
      return NextResponse.json(
        { error: 'Файл шаблона не найден' },
        { status: 400 }
      );
    }

    if (templateFile.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: `Файл превышает максимальный размер 3 МБ` },
        { status: 400 }
      );
    }

    const arrayBuffer = await templateFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const placeholders = await extractPlaceholdersFromDOCX(buffer);

    return NextResponse.json({
      success: true,
      placeholders,
      fileName: templateFile.name,
      fileSize: templateFile.size
    });
  } catch (error: any) {
    console.error('Error uploading template:', error);
    return NextResponse.json(
      { error: error.message || 'Ошибка загрузки шаблона' },
      { status: 500 }
    );
  }
}
