import { NextRequest, NextResponse } from 'next/server';
import { validateApiKey } from '@/lib/openrouter';
import { fetchFreeModels } from '@/lib/free-models';

export async function POST(request: NextRequest) {
  try {
    const { apiKey } = await request.json();

    if (!apiKey) {
      return NextResponse.json(
        { valid: false, error: 'API ключ не указан' },
        { status: 400 }
      );
    }

    const isValid = await validateApiKey(apiKey);

    if (!isValid) {
      return NextResponse.json(
        { valid: false, error: 'Неверный API ключ' },
        { status: 401 }
      );
    }

    const freeModels = await fetchFreeModels(apiKey);

    return NextResponse.json({
      valid: true,
      freeModels
    });
  } catch (error: any) {
    console.error('Error validating API key:', error);
    return NextResponse.json(
      { valid: false, error: error.message || 'Ошибка проверки API ключа' },
      { status: 500 }
    );
  }
}
