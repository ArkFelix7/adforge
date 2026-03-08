
export interface TokenUsage {
  promptTokens: number;
  candidatesTokens: number;
  totalTokens: number;
}

export interface ModelUsage {
  director: TokenUsage;
  painter: TokenUsage;
  voice: TokenUsage;
}

export interface Scene {
  scene_id: number;
  narration_text: string;
  visual_prompt: string;
  voice_emotion: string;
  estimated_duration: number;
  imageUrl?: string;
  audioData?: Uint8Array;
  usage?: TokenUsage;
}

export interface VideoBlueprint {
  video_title: string;
  global_style_token: string;
  scenes: Scene[];
  blueprintUsage?: TokenUsage;
}

export enum AppStatus {
  IDLE = 'IDLE',
  GENERATING_BLUEPRINT = 'GENERATING_BLUEPRINT',
  GENERATING_ASSETS = 'GENERATING_ASSETS',
  READY = 'READY',
  PLAYING = 'PLAYING',
  THEATER = 'THEATER'
}

/* 
 * Define the AIStudio interface for managing API keys.
 * This is provided by the environment to allow users to select paid keys for Veo and Gemini 3 Pro models.
 */
export interface AIStudio {
  hasSelectedApiKey: () => Promise<boolean>;
  openSelectKey: () => Promise<void>;
}

declare global {
  interface Window {
    aistudio?: AIStudio;
  }
}
