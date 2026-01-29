import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ApiStore {
  apiKey: string;
  model: string;
  setApiKey: (key: string) => void;
  setModel: (model: string) => void;
  clearApiKey: () => void;
}

export const useApiStore = create<ApiStore>()(
  persist(
    (set) => ({
      apiKey: '',
      model: '',
      setApiKey: (key) => set({ apiKey: key }),
      setModel: (model) => set({ model }),
      clearApiKey: () => set({ apiKey: '', model: '' }),
    }),
    {
      name: 'api-storage',
    }
  )
);
