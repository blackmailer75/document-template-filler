'use client';

import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useDropzone } from 'react-dropzone';
import { toast } from 'sonner';
import { useApiStore } from '@/lib/store';
import { getOrCreateSessionId } from '@/lib/session';
import { validateFile } from '@/lib/file-validator';
import { Upload, FileText, Loader2, Download, X } from 'lucide-react';
import { Input } from '@/components/ui/input';

export default function DocumentProcessor() {
  const [step, setStep] = useState<'template' | 'sources' | 'extract' | 'download'>('template');
  const [template, setTemplate] = useState<File | null>(null);
  const [sourceFiles, setSourceFiles] = useState<File[]>([]);
  const [placeholders, setPlaceholders] = useState<string[]>([]);
  const [extractedData, setExtractedData] = useState<any>(null);
  const [tokensUsed, setTokensUsed] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [downloadFilename, setDownloadFilename] = useState('');

  const { apiKey, model } = useApiStore();

  const templateDropzone = useDropzone({
    maxSize: 3 * 1024 * 1024,
    accept: {
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    multiple: false,
    onDrop: async (acceptedFiles, rejectedFiles) => {
      if (rejectedFiles.length > 0) {
        toast.error('Файл слишком большой или неверный формат');
        return;
      }

      const file = acceptedFiles[0];
      const validation = validateFile(file);
      
      if (!validation.valid) {
        toast.error(validation.error);
        return;
      }

      setIsProcessing(true);
      const formData = new FormData();
      formData.append('template', file);

      try {
        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData
        });

        const data = await response.json();

        if (data.success) {
          setTemplate(file);
          setPlaceholders(data.placeholders);
          toast.success(`Шаблон загружен. Найдено полей: ${data.placeholders.length}`);
          setStep('sources');
        } else {
          toast.error(data.error);
        }
      } catch (error) {
        toast.error('Ошибка загрузки шаблона');
      } finally {
        setIsProcessing(false);
      }
    }
  });

  const sourcesDropzone = useDropzone({
    maxSize: 3 * 1024 * 1024,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx']
    },
    multiple: true,
    onDrop: (acceptedFiles, rejectedFiles) => {
      if (rejectedFiles.length > 0) {
        toast.error('Некоторые файлы отклонены (размер > 3 МБ или неверный формат)');
      }

      for (const file of acceptedFiles) {
        const validation = validateFile(file);
        if (!validation.valid) {
          toast.error(validation.error);
          return;
        }
      }

      setSourceFiles(prev => [...prev, ...acceptedFiles]);
      toast.success(`Добавлено файлов: ${acceptedFiles.length}`);
    }
  });

  const handleExtract = async () => {
    if (sourceFiles.length === 0) {
      toast.error('Загрузите хотя бы один исходный файл');
      return;
    }

    setIsProcessing(true);
    const formData = new FormData();
    formData.append('apiKey', apiKey);
    formData.append('model', model);
    formData.append('placeholders', JSON.stringify(placeholders));

    sourceFiles.forEach((file, index) => {
      formData.append(`source_${index}`, file);
    });

    try {
      const response = await fetch('/api/extract', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();

      if (data.success) {
        setExtractedData(data.extracted);
        setTokensUsed(data.tokensUsed);
        toast.success(`Данные извлечены. Использовано токенов: ${data.tokensUsed}`);
        setStep('extract');
      } else {
        toast.error(data.error);
      }
    } catch (error) {
      toast.error('Ошибка извлечения данных');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGenerate = async () => {
    if (!template || !extractedData) {
      toast.error('Недостаточно данных для генерации');
      return;
    }

    setIsProcessing(true);
    const formData = new FormData();
    formData.append('template', template);
    formData.append('extractedData', JSON.stringify(extractedData));
    formData.append('sessionId', getOrCreateSessionId());
    formData.append('model', model);
    formData.append('tokensUsed', tokensUsed.toString());
    formData.append('placeholders', JSON.stringify(placeholders));
    formData.append('sourceFileNames', JSON.stringify(sourceFiles.map(f => f.name)));
    formData.append('sourceFilesSizes', JSON.stringify(sourceFiles.map(f => f.size)));

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        body: formData
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const filename = response.headers.get('Content-Disposition')?.split('filename=')[1]?.replace(/"/g, '') || 'filled_document.docx';
        
        setDownloadUrl(url);
        setDownloadFilename(filename);
        setStep('download');
        toast.success('Документ успешно сгенерирован');
      } else {
        const data = await response.json();
        toast.error(data.error);
      }
    } catch (error) {
      toast.error('Ошибка генерации документа');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (downloadUrl) {
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = downloadFilename;
      link.click();
    }
  };

  const handleReset = () => {
    setTemplate(null);
    setSourceFiles([]);
    setPlaceholders([]);
    setExtractedData(null);
    setTokensUsed(0);
    setDownloadUrl(null);
    setDownloadFilename('');
    setStep('template');
  };

  const updateExtractedValue = (key: string, value: string) => {
    setExtractedData((prev: any) => ({
      ...prev,
      [key]: {
        ...prev[key],
        value
      }
    }));
  };

  return (
    <div className="space-y-6">
      {step === 'template' && (
        <Card>
          <CardHeader>
            <CardTitle>Шаг 1: Загрузите DOCX шаблон</CardTitle>
          </CardHeader>
          <CardContent>
            <div
              {...templateDropzone.getRootProps()}
              className="border-2 border-dashed border-neutral-300 rounded-lg p-12 text-center cursor-pointer hover:border-neutral-400 transition"
            >
              <input {...templateDropzone.getInputProps()} />
              <Upload className="mx-auto h-12 w-12 text-neutral-400 mb-4" />
              <p className="text-neutral-600">
                Перетащите DOCX файл сюда или нажмите для выбора
              </p>
              <p className="text-sm text-neutral-500 mt-2">
                Максимальный размер: 3 МБ
              </p>
            </div>

            {isProcessing && (
              <div className="flex items-center justify-center mt-4">
                <Loader2 className="h-6 w-6 animate-spin mr-2" />
                <span>Обработка шаблона...</span>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {step === 'sources' && (
        <Card>
          <CardHeader>
            <CardTitle>Шаг 2: Загрузите исходные документы</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Найденные поля в шаблоне:</h3>
              <div className="flex flex-wrap gap-2">
                {placeholders.map(p => (
                  <span key={p} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                    {p}
                  </span>
                ))}
              </div>
            </div>

            <div
              {...sourcesDropzone.getRootProps()}
              className="border-2 border-dashed border-neutral-300 rounded-lg p-12 text-center cursor-pointer hover:border-neutral-400 transition"
            >
              <input {...sourcesDropzone.getInputProps()} />
              <FileText className="mx-auto h-12 w-12 text-neutral-400 mb-4" />
              <p className="text-neutral-600">
                Перетащите PDF или DOCX файлы сюда
              </p>
              <p className="text-sm text-neutral-500 mt-2">
                Можно загрузить несколько файлов
              </p>
            </div>

            {sourceFiles.length > 0 && (
              <div>
                <h3 className="font-semibold mb-2">Загруженные файлы:</h3>
                <div className="space-y-2">
                  {sourceFiles.map((file, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3 bg-neutral-50 rounded">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4" />
                        <span>{file.name}</span>
                        <span className="text-xs text-neutral-500">
                          ({(file.size / 1024).toFixed(2)} KB)
                        </span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSourceFiles(prev => prev.filter((_, i) => i !== idx))}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <Button variant="outline" onClick={handleReset}>
                Назад
              </Button>
              <Button onClick={handleExtract} disabled={isProcessing || sourceFiles.length === 0} className="flex-1">
                {isProcessing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Извлечение данных...
                  </>
                ) : (
                  'Извлечь данные →'
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 'extract' && extractedData && (
        <Card>
          <CardHeader>
            <CardTitle>Шаг 3: Проверьте извлеченные данные</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              {Object.entries(extractedData).map(([key, data]: [string, any]) => (
                <div key={key} className="space-y-1">
                  <label className="text-sm font-medium">{key}</label>
                  <div className="flex gap-2">
                    <Input
                      value={data.value || ''}
                      onChange={(e) => updateExtractedValue(key, e.target.value)}
                      placeholder="Не найдено"
                    />
                    <div className="text-xs text-neutral-500 flex items-center">
                      {data.confidence}% ({data.source})
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-blue-50 p-3 rounded">
              <p className="text-sm text-blue-900">
                Использовано токенов: <strong>{tokensUsed}</strong>
              </p>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" onClick={handleReset}>
                Начать заново
              </Button>
              <Button onClick={handleGenerate} disabled={isProcessing} className="flex-1">
                {isProcessing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Генерация документа...
                  </>
                ) : (
                  'Сгенерировать документ →'
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 'download' && (
        <Card>
          <CardHeader>
            <CardTitle>Шаг 4: Скачайте готовый документ</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center py-8">
              <div className="mb-4">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full">
                  <Download className="h-8 w-8 text-green-600" />
                </div>
              </div>
              <h3 className="text-xl font-semibold mb-2">Документ готов!</h3>
              <p className="text-neutral-600 mb-6">
                Ваш заполненный документ готов к скачиванию
              </p>
              <div className="flex gap-2 justify-center">
                <Button onClick={handleDownload} size="lg">
                  <Download className="mr-2 h-4 w-4" />
                  Скачать документ
                </Button>
                <Button variant="outline" onClick={handleReset} size="lg">
                  Обработать еще один
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
