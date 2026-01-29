import axios from 'axios';

export interface ExtractionResult {
  extracted: Record<string, {
    value: string | null;
    confidence: number;
    source: string;
  }>;
  tokensUsed: number;
}

export async function extractDataFromDocuments(
  apiKey: string,
  model: string,
  placeholders: string[],
  documentsContent: { filename: string; content: string }[]
): Promise<ExtractionResult> {
  const prompt = `
Ты специалист по извлечению данных из документов. 

Проанализируй следующие документы и найди значения для указанных полей.

ДОКУМЕНТЫ:
${documentsContent.map((doc, i) => `
=== Документ ${i + 1}: ${doc.filename} ===
${doc.content.substring(0, 2000)}${doc.content.length > 2000 ? '...' : ''}
`).join('\n')}

ПОЛЯ ДЛЯ ИЗВЛЕЧЕНИЯ:
${placeholders.map((p, i) => `${i + 1}. ${p}`).join('\n')}

ИНСТРУКЦИИ:
- Для каждого поля верни найденное значение
- Если значение не найдено, верни null
- Если несколько вариантов, выбери наиболее релевантный
- Формат ответа: строгий JSON

ФОРМАТ ОТВЕТА (JSON):
{
  "${placeholders[0]}": {
    "value": "найденное значение или null",
    "confidence": 95,
    "source": "имя файла"
  }
}
`;

  try {
    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.1,
        response_format: { type: 'json_object' }
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'https://localhost:3000',
          'X-Title': 'Document Template Filler'
        }
      }
    );

    const messageContent = response.data.choices[0].message.content;
    let extracted: any;
    
    try {
      extracted = JSON.parse(messageContent);
    } catch (e) {
      console.error('Failed to parse AI response as JSON:', messageContent);
      extracted = {};
      placeholders.forEach(p => {
        extracted[p] = { value: null, confidence: 0, source: 'error' };
      });
    }

    return {
      extracted,
      tokensUsed: response.data.usage?.total_tokens || 0
    };
  } catch (error: any) {
    console.error('Error calling OpenRouter API:', error.response?.data || error.message);
    throw new Error(
      error.response?.data?.error?.message || 
      'Ошибка при вызове OpenRouter API'
    );
  }
}

export async function validateApiKey(apiKey: string): Promise<boolean> {
  try {
    const response = await axios.get(
      'https://openrouter.ai/api/v1/auth/key',
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`
        }
      }
    );
    
    return response.status === 200;
  } catch (error) {
    return false;
  }
}
