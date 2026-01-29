'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getOrCreateSessionId } from '@/lib/session';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Download, ArrowLeft, FileDown } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

export default function HistoryPage() {
  const router = useRouter();
  const [sessionId, setSessionId] = useState('');

  useEffect(() => {
    setSessionId(getOrCreateSessionId());
  }, []);

  const { data: jobs, isLoading } = useQuery({
    queryKey: ['jobs', sessionId],
    queryFn: async () => {
      if (!sessionId) return [];
      const response = await fetch(`/api/jobs?sessionId=${sessionId}`);
      return response.json();
    },
    enabled: !!sessionId
  });

  const handleExport = async (format: 'csv' | 'json') => {
    try {
      const response = await fetch(`/api/export-history?sessionId=${sessionId}&format=${format}`);
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `history_${Date.now()}.${format}`;
      link.click();
      toast.success(`История экспортирована в ${format.toUpperCase()}`);
    } catch (error) {
      toast.error('Ошибка экспорта истории');
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'completed':
        return 'default';
      case 'failed':
        return 'destructive';
      case 'processing':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'completed':
        return 'Завершено';
      case 'failed':
        return 'Ошибка';
      case 'processing':
        return 'В процессе';
      default:
        return status;
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-neutral-50 to-neutral-100">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <Button variant="ghost" onClick={() => router.push('/')} className="mb-2">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Назад
            </Button>
            <h1 className="text-4xl font-bold text-neutral-900">
              История обработки
            </h1>
            <p className="text-neutral-600 mt-2">
              Все ваши обработанные документы
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => handleExport('csv')}>
              <Download className="mr-2 h-4 w-4" />
              Экспорт CSV
            </Button>
            <Button variant="outline" onClick={() => handleExport('json')}>
              <FileDown className="mr-2 h-4 w-4" />
              Экспорт JSON
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>История задач</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">Загрузка...</div>
            ) : jobs && jobs.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Дата</TableHead>
                    <TableHead>Шаблон</TableHead>
                    <TableHead>Исходные файлы</TableHead>
                    <TableHead>Модель</TableHead>
                    <TableHead>Токены</TableHead>
                    <TableHead>Статус</TableHead>
                    <TableHead>Длительность</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {jobs.map((job: any) => (
                    <TableRow key={job.id}>
                      <TableCell className="whitespace-nowrap">
                        {new Date(job.createdAt).toLocaleString('ru-RU')}
                      </TableCell>
                      <TableCell>
                        <div className="max-w-xs truncate" title={job.templateName}>
                          {job.templateName}
                        </div>
                      </TableCell>
                      <TableCell>
                        {JSON.parse(job.sourceFileNames).length} файл(ов)
                      </TableCell>
                      <TableCell className="text-sm">
                        <div className="max-w-xs truncate" title={job.openrouterModel}>
                          {job.openrouterModel.split('/')[1] || job.openrouterModel}
                        </div>
                      </TableCell>
                      <TableCell>{job.tokensUsed}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusVariant(job.status) as any}>
                          {getStatusLabel(job.status)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {job.completedAt
                          ? `${((new Date(job.completedAt).getTime() - new Date(job.createdAt).getTime()) / 1000).toFixed(1)}с`
                          : 'N/A'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-8 text-neutral-500">
                История пуста. Начните обработку документов!
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
