'use client';

import { useState, useEffect } from 'react';
import { useApiStore } from '@/lib/store';
import { getOrCreateSessionId } from '@/lib/session';
import ApiKeySetup from '@/components/ApiKeySetup';
import DocumentProcessor from '@/components/DocumentProcessor';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

export default function Home() {
  const [step, setStep] = useState<'api-setup' | 'processing'>('api-setup');
  const { apiKey, model } = useApiStore();
  const router = useRouter();

  useEffect(() => {
    getOrCreateSessionId();
    
    if (apiKey && model) {
      setStep('processing');
    }
  }, [apiKey, model]);

  return (
    <main className="min-h-screen bg-gradient-to-b from-neutral-50 to-neutral-100">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-neutral-900">
              Document Template Filler
            </h1>
            <p className="text-neutral-600 mt-2">
              Автоматическое заполнение DOCX шаблонов с использованием AI
            </p>
          </div>
          <Button
            variant="outline"
            onClick={() => router.push('/history')}
          >
            История обработки
          </Button>
        </div>

        {step === 'api-setup' && (
          <ApiKeySetup onComplete={() => setStep('processing')} />
        )}

        {step === 'processing' && <DocumentProcessor />}
      </div>
    </main>
  );
}
