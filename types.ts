export type AppStatus = 'idle' | 'analyzing' | 'awaiting_user_choice' | 'generating' | 'success' | 'not_meteorite' | 'error';

export interface ImageResult {
  base64: string;
  prompt: string;
}
