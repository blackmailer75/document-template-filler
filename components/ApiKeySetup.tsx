'use client';

import { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { useApiStore } from '@/lib/store';
import { FreeModel } from '@/lib/free-models';
import { Loader2 } from 'lucide-react';

interface ApiKeySetupProps {
  onComplete: () => void;
}

export default function ApiKeySetup({ onComplete }: ApiKeySetupProps) {
  const [apiKey, setApiKey] = useState('');
  const [models, setModels] = useState<FreeModel[]>([]);
  const [selectedModel, setSelectedModel] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const { setApiKey: saveApiKey, setModel: saveModel } = useApiStore();

  const handleValidate = async () => {
    if (!apiKey) {
      toast.error('Введите API ключ');
      return;
    }

    setIsValidating(true);
    
    try {
      const response = await fetch('/api/validate-key', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ apiKey })
      });

      const data = await response.json();

      if (data.valid) {
        setModels(data.freeModels);
        toast.success('API ключ валиден');
      } else {
        toast.error(data.error || 'Неверный API ключ');
      }
    } catch (error: any) {
      toast.error('Ошибка проверки ключа');
    } finally {
      setIsValidating(false);
    }
  };

  const handleComplete = () => {
    if (!selectedModel) {
      toast.error('Выберите модель');
      return;
    }

    saveApiKey(apiKey);
    saveModel(selectedModel);
    toast.success('Настройки сохранены');
    onComplete();
  };

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Настройка OpenRouter API</CardTitle>
        <CardDescription>
          Введите ваш API ключ от OpenRouter и выберите бесплатную модель
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">API Ключ</label>
            <div className="flex gap-2">
              <Input
                type="password"
                placeholder="Введите API ключ OpenRouter"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="flex-1"
              />
              <Button onClick={handleValidate} disabled={isValidating}>
                {isValidating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Проверка...
                  </>
                ) : (
                  'Проверить'
                )}
              </Button>
            </div>
          </div>

          {models.length > 0 && (
            <>
              <div>
                <label className="text-sm font-medium mb-2 block">Модель</label>
                <Select value={selectedModel} onValueChange={setSelectedModel}>
                  <SelectTrigger>
                    <SelectValue placeholder="Выберите бесплатную модель" />
                  </SelectTrigger>
                  <SelectContent>
                    {models.map(model => (
                      <SelectItem key={model.id} value={model.id}>
                        <div className="flex flex-col">
                          <span>{model.name}</span>
                          <span className="text-xs text-muted-foreground">
                            Context: {model.contextLength} tokens | FREE ⚡
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button 
                onClick={handleComplete} 
                disabled={!selectedModel}
                className="w-full"
              >
                Продолжить →
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
