// src/types.ts
export type Entry = {
  id: string;
  user_id: string;
  timestamp: string;
  text: string;
  mood?: string | null;
  intensity?: number | null;
  tags?: string[];
  meta?: {
    source: string;
    analyzing: boolean;
    confidence: number | null;
  };
};
