import axios from "axios";
import { GenerationConfig, Documentary, Script, Scene } from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

const api = axios.create({
  baseURL: API_BASE,
  timeout: 300000,
});

export const documentaryApi = {
  generateScript: async (config: GenerationConfig): Promise<Script> => {
    const { data } = await api.post("/api/generate/script", config);
    return data;
  },
  generateScenes: async (script: Script, sceneCount: number): Promise<Scene[]> => {
    const { data } = await api.post("/api/generate/scenes", { script, sceneCount });
    return data;
  },
  generateImage: async (prompt: string, sceneId: number, imageModel: string): Promise<string> => {
    const { data } = await api.post("/api/generate/image", { prompt, sceneId, imageModel });
    return data.url;
  },
  generateImages: async (scenes: Scene[], imageModel: string): Promise<Scene[]> => {
    const { data } = await api.post("/api/generate/images-batch", { scenes, imageModel });
    return data;
  },
  generateNarration: async (text: string, provider: string, sceneId: number): Promise<string> => {
    const { data } = await api.post("/api/generate/narration", { text, provider, sceneId });
    return data.url;
  },
  generateFullDocumentary: async (config: GenerationConfig): Promise<Documentary> => {
    const { data } = await api.post("/api/generate/documentary", config);
    return data;
  },
  getDocumentaryStatus: async (id: string): Promise<Documentary> => {
    const { data } = await api.get(`/api/documentary/${id}`);
    return data;
  },
  exportZip: async (id: string): Promise<string> => {
    const { data } = await api.get(`/api/documentary/${id}/export`);
    return data.url;
  },
  generateThumbnail: async (scene: Scene, title: string): Promise<string> => {
    const { data } = await api.post("/api/generate/thumbnail", { scene, title });
    return data.url;
  },
};

// Simulated generation for demo (when no backend)
export const generateScriptLocally = async (
  theme: string,
  language: string,
  model: string
): Promise<Script> => {
  // This calls our backend API endpoint
  const { data } = await api.post("/api/generate/script", {
    theme,
    language,
    model,
  });
  return data;
};
