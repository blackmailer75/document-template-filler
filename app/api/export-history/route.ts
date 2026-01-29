import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { stringify } from 'csv-stringify/sync';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const sessionId = searchParams.get('sessionId');
    const format = searchParams.get('format') || 'csv';

    if (!sessionId) {
      return NextResponse.json(
        { error: 'Session ID обязателен' },
        { status: 400 }
      );
    }

    const jobs = await prisma.processingJob.findMany({
      where: { sessionId },
      orderBy: { createdAt: 'desc' }
    });

    await prisma.exportLog.create({
      data: {
        sessionId,
        exportType: format,
        recordCount: jobs.length
      }
    });

    if (format === 'json') {
      return NextResponse.json(jobs, {
        headers: {
          'Content-Disposition': `attachment; filename="history_${sessionId}_${Date.now()}.json"`
        }
      });
    }

    const csvData = jobs.map(job => ({
      'Дата создания': new Date(job.createdAt).toLocaleString('ru-RU'),
      'Шаблон': job.templateName,
      'Размер шаблона (КБ)': (job.templateSize / 1024).toFixed(2),
      'Исходные файлы': JSON.parse(job.sourceFileNames).join(', '),
      'Модель': job.openrouterModel,
      'Использовано токенов': job.tokensUsed,
      'Статус': job.status,
      'Файл результата': job.outputFileName || 'N/A',
      'Время обработки (сек)': job.completedAt 
        ? ((new Date(job.completedAt).getTime() - new Date(job.createdAt).getTime()) / 1000).toFixed(2)
        : 'N/A',
      'Ошибка': job.errorMessage || ''
    }));

    const csv = stringify(csvData, {
      header: true,
      bom: true
    });

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="history_${sessionId}_${Date.now()}.csv"`
      }
    });
  } catch (error: any) {
    console.error('Error exporting history:', error);
    return NextResponse.json(
      { error: error.message || 'Ошибка экспорта истории' },
      { status: 500 }
    );
  }
}
