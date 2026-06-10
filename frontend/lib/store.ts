"use client";
import { create } from "zustand";
import { Documentary, GenerationConfig, Scene, Script } from "./types";

interface StudioStore {
  // UI State
  activeTab: string;
  setActiveTab: (tab: string) => void;
  
  // Current documentary being generated
  currentDoc: Documentary | null;
  setCurrentDoc: (doc: Documentary | null) => void;
  updateCurrentDoc: (updates: Partial<Documentary>) => void;
  
  // Generation config
  config: GenerationConfig;
  setConfig: (config: Partial<GenerationConfig>) => void;
  
  // History
  documentaries: Documentary[];
  addDocumentary: (doc: Documentary) => void;
  updateDocumentary: (id: string, updates: Partial<Documentary>) => void;
  
  // Script
  currentScript: Script | null;
  setCurrentScript: (script: Script | null) => void;
  
  // Scenes
  currentScenes: Scene[];
  setCurrentScenes: (scenes: Scene[]) => void;
  updateScene: (id: number, updates: Partial<Scene>) => void;
  
  // Generation state
  isGenerating: boolean;
  setIsGenerating: (v: boolean) => void;
  generationLog: string[];
  addLog: (msg: string) => void;
  clearLog: () => void;
}

export const useStudioStore = create<StudioStore>((set) => ({
  activeTab: "studio",
  setActiveTab: (tab) => set({ activeTab: tab }),
  
  currentDoc: null,
  setCurrentDoc: (doc) => set({ currentDoc: doc }),
  updateCurrentDoc: (updates) => set((s) => ({ 
    currentDoc: s.currentDoc ? { ...s.currentDoc, ...updates } : null 
  })),
  
  config: {
    theme: "",
    language: "en",
    sceneCount: 20,
    videoFormat: "1080p",
    musicGenre: "documentary",
    ttsProvider: "openai",
    aiModel: "gpt-4o",
    imageModel: "flux",
    imageCount: 50,
  },
  setConfig: (config) => set((s) => ({ config: { ...s.config, ...config } })),
  
  documentaries: [],
  addDocumentary: (doc) => set((s) => ({ documentaries: [doc, ...s.documentaries] })),
  updateDocumentary: (id, updates) => set((s) => ({
    documentaries: s.documentaries.map(d => d.id === id ? { ...d, ...updates } : d)
  })),
  
  currentScript: null,
  setCurrentScript: (script) => set({ currentScript: script }),
  
  currentScenes: [],
  setCurrentScenes: (scenes) => set({ currentScenes: scenes }),
  updateScene: (id, updates) => set((s) => ({
    currentScenes: s.currentScenes.map(sc => sc.id === id ? { ...sc, ...updates } : sc)
  })),
  
  isGenerating: false,
  setIsGenerating: (v) => set({ isGenerating: v }),
  generationLog: [],
  addLog: (msg) => set((s) => ({ generationLog: [...s.generationLog.slice(-99), msg] })),
  clearLog: () => set({ generationLog: [] }),
}));
