export interface FreeModel {
  id: string;
  name: string;
  contextLength: number;
  pricing: {
    prompt: number;
    completion: number;
  };
}

export const FREE_MODELS: FreeModel[] = [
  {
    id: 'meta-llama/llama-3.2-3b-instruct:free',
    name: 'Meta Llama 3.2 3B Instruct (Free)',
    contextLength: 131072,
    pricing: { prompt: 0, completion: 0 }
  },
  {
    id: 'google/gemma-2-9b-it:free',
    name: 'Google Gemma 2 9B (Free)',
    contextLength: 8192,
    pricing: { prompt: 0, completion: 0 }
  },
  {
    id: 'mistralai/mistral-7b-instruct:free',
    name: 'Mistral 7B Instruct (Free)',
    contextLength: 32768,
    pricing: { prompt: 0, completion: 0 }
  },
  {
    id: 'qwen/qwen-2-7b-instruct:free',
    name: 'Qwen 2 7B Instruct (Free)',
    contextLength: 32768,
    pricing: { prompt: 0, completion: 0 }
  }
];

export async function fetchFreeModels(apiKey: string): Promise<FreeModel[]> {
  try {
    const response = await fetch('https://openrouter.ai/api/v1/models', {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': process.env.NEXT_PUBLIC_APP_URL || 'https://localhost:3000',
        'X-Title': 'Document Template Filler'
      }
    });

    if (!response.ok) {
      return FREE_MODELS;
    }

    const data = await response.json();
    
    const freeModels = data.data.filter((model: any) => 
      model.pricing.prompt === '0' && 
      model.pricing.completion === '0'
    ).map((model: any) => ({
      id: model.id,
      name: model.name,
      contextLength: model.context_length || 8192,
      pricing: { prompt: 0, completion: 0 }
    }));

    return freeModels.length > 0 ? freeModels : FREE_MODELS;
  } catch (error) {
    console.error('Error fetching free models:', error);
    return FREE_MODELS;
  }
}
