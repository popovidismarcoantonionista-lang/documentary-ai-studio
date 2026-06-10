export type Language = "en" | "pt" | "es";
export type VideoFormat = "1080p" | "4k" | "vertical" | "square";
export type AnimationType = "zoom_in" | "zoom_out" | "pan_left" | "pan_right" | "parallax" | "camera_push" | "camera_orbit";
export type MusicGenre = "suspense" | "thriller" | "documentary" | "investigation" | "epic";
export type TTSProvider = "openai" | "elevenlabs" | "edge_tts";
export type AIModel = "gpt-4o" | "gemini-pro" | "claude-3-opus";
export type ImageModel = "flux" | "dalle3" | "sdxl";

export interface Scene {
  id: number;
  title: string;
  narration: string;
  duration: number;
  imagePrompt: string;
  animation: AnimationType;
  imageUrl?: string;
  status: "pending" | "generating" | "done" | "error";
}

export interface Script {
  title: string;
  hook: string;
  introduction: string;
  development: string;
  climax: string;
  conclusion: string;
  totalDuration: number;
  language: Language;
  scenes: Scene[];
}

export interface GenerationConfig {
  theme: string;
  language: Language;
  sceneCount: number;
  videoFormat: VideoFormat;
  musicGenre: MusicGenre;
  ttsProvider: TTSProvider;
  aiModel: AIModel;
  imageModel: ImageModel;
  imageCount: number;
}

export interface GenerationStep {
  id: string;
  label: string;
  description: string;
  status: "pending" | "active" | "completed" | "error";
  progress: number;
  icon: string;
}

export interface Documentary {
  id: string;
  theme: string;
  title: string;
  status: "queued" | "generating" | "completed" | "error";
  progress: number;
  createdAt: string;
  language: Language;
  duration: number;
  thumbnailUrl?: string;
  videoUrl?: string;
  scriptUrl?: string;
  zipUrl?: string;
  steps: GenerationStep[];
  script?: Script;
  scenes?: Scene[];
}
