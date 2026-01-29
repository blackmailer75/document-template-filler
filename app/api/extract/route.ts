import { NextRequest, NextResponse } from 'next/server';
import { extractTextFromPDF, extractTextFromDOCX } from '@/lib/document-parser';
import { extractDataFromDocuments } from '@/lib/openrouter';

const MAX_FILE_SIZE = 3 * 1024 * 1024;

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const apiKey = formData.get('apiKey') as string;
    const model = formData.get('model') as string;
    const placeholders = JSON.parse(formData.get('placeholders') as string);
    
    const sourceFiles: File[] = [];
    for (const [key, value] of formData.entries()) {
      if (key.startsWith('source_')) {
        sourceFiles.push(value as File);
      }
    }

    if (!apiKey || !model) {
      return NextResponse.json(
        { error: 'API ключ и модель обязательны' },
        { status: 400 }
      );
    }

    if (sourceFiles.length === 0) {
      return NextResponse.json(
        { error: 'Необходимо загрузить хотя бы один исходный файл' },
        { status: 400 }
      );
    }

    const documentsContent: { filename: string; content: string }[] = [];

    for (const file of sourceFiles) {
      if (file.size > MAX_FILE_SIZE) {
        return NextResponse.json(
          { error: `Файл ${file.name} превышает максимальный размер 3 МБ` },
          { status: 400 }
        );
      }

      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      let text = '';
      if (file.name.endsWith('.pdf')) {
        text = await extractTextFromPDF(buffer);
      } else if (file.name.endsWith('.docx')) {
        text = await extractTextFromDOCX(buffer);
      } else {
        return NextResponse.json(
          { error: `Неподдерживаемый формат файла: ${file.name}` },
          { status: 400 }
        );
      }

      documentsContent.push({
        filename: file.name,
        content: text
      });
    }

    const result = await extractDataFromDocuments(
      apiKey,
      model,
      placeholders,
      documentsContent
    );

    return NextResponse.json({
      success: true,
      extracted: result.extracted,
      tokensUsed: result.tokensUsed
    });
  } catch (error: any) {
    console.error('Error extracting data:', error);
    return NextResponse.json(
      { error: error.message || 'Ошибка извлечения данных' },
      { status: 500 }
    );
  }
}
