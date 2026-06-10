"use client";
import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ChevronRight, Globe, Settings2, Layers } from "lucide-react";
import { useStudioStore } from "@/lib/store";
import { Language } from "@/lib/types";

const EXAMPLE_THEMES = [
  "How the FBI captured the world's most wanted hacker",
  "The secret war between CIA and KGB that nobody talks about",
  "Operation Ghost: The Navy SEAL mission that changed history",
  "The hacker who brought down the internet for 24 hours",
  "Area 51: Declassified — what the government was really hiding",
  "The assassination attempt that started World War III",
  "North Korea's secret nuclear program exposed",
  "The $1 billion heist that shocked Wall Street",
];

const LANGUAGES = [
  { code: "en" as Language, label: "English", flag: "🇺🇸" },
  { code: "pt" as Language, label: "Português", flag: "🇧🇷" },
  { code: "es" as Language, label: "Español", flag: "🇪🇸" },
];

const SCENE_COUNTS = [10, 20, 30, 50];
const IMAGE_COUNTS = [50, 100, 200, 500];

interface ThemeInputProps {
  onGenerate: (theme: string) => void;
  isGenerating: boolean;
}

export function ThemeInput({ onGenerate, isGenerating }: ThemeInputProps) {
  const { config, setConfig } = useStudioStore();
  const [theme, setTheme] = useState(config.theme);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const textRef = useRef<HTMLTextAreaElement>(null);

  const handleGenerate = () => {
    if (!theme.trim()) return;
    setConfig({ theme: theme.trim() });
    onGenerate(theme.trim());
  };

  const handleExample = (example: string) => {
    setTheme(example);
    setConfig({ theme: example });
    if (textRef.current) textRef.current.focus();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="w-full max-w-4xl mx-auto"
    >
      {/* Main input panel */}
      <div className="panel-bg rounded-2xl p-6 space-y-5 corner-decoration relative overflow-hidden">
        {/* Top label */}
        <div className="flex items-center gap-2 mb-2">
          <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse-neon" />
          <span className="text-xs uppercase tracking-widest text-cyan-400 font-mono">
            DOCUMENTARY THEME INPUT
          </span>
        </div>

        {/* Theme textarea */}
        <div className="relative">
          <textarea
            ref={textRef}
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) handleGenerate();
            }}
            placeholder="Enter your documentary theme..."
            className="w-full h-28 bg-slate-900/80 border border-cyan-500/30 rounded-xl px-4 py-3 text-white text-lg placeholder-slate-600 focus:outline-none focus:border-cyan-500/60 focus:shadow-[0_0_20px_rgba(0,212,255,0.15)] resize-none font-light leading-relaxed transition-all"
          />
          <div className="absolute bottom-3 right-3 text-xs text-slate-600 font-mono">
            {theme.length} chars
          </div>
        </div>

        {/* Language + Options row */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Language selector */}
          <div className="flex items-center gap-2">
            <Globe className="w-4 h-4 text-slate-500" />
            <span className="text-xs text-slate-500">Language:</span>
            <div className="flex gap-1">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => setConfig({ language: lang.code })}
                  className={`px-3 py-1 rounded text-xs font-medium transition-all ${
                    config.language === lang.code
                      ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/50"
                      : "bg-slate-800 text-slate-400 border border-slate-700 hover:border-slate-500"
                  }`}
                >
                  {lang.flag} {lang.label}
                </button>
              ))}
            </div>
          </div>

          {/* Advanced toggle */}
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-cyan-400 transition-colors ml-auto"
          >
            <Settings2 className="w-3.5 h-3.5" />
            Advanced Settings
            <ChevronRight className={`w-3 h-3 transition-transform ${showAdvanced ? "rotate-90" : ""}`} />
          </button>
        </div>

        {/* Advanced settings */}
        <AnimatePresence>
          {showAdvanced && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-3 border-t border-slate-700/50">
                <SelectField
                  label="Scenes"
                  icon={<Layers className="w-3 h-3" />}
                  options={SCENE_COUNTS.map(n => ({ value: String(n), label: `${n} scenes` }))}
                  value={String(config.sceneCount)}
                  onChange={(v) => setConfig({ sceneCount: Number(v) })}
                />
                <SelectField
                  label="Images"
                  options={IMAGE_COUNTS.map(n => ({ value: String(n), label: `${n} images` }))}
                  value={String(config.imageCount)}
                  onChange={(v) => setConfig({ imageCount: Number(v) })}
                />
                <SelectField
                  label="AI Model"
                  options={[
                    { value: "gpt-4o", label: "GPT-4o" },
                    { value: "gemini-pro", label: "Gemini Pro" },
                    { value: "claude-3-opus", label: "Claude 3 Opus" },
                  ]}
                  value={config.aiModel}
                  onChange={(v) => setConfig({ aiModel: v as any })}
                />
                <SelectField
                  label="Image AI"
                  options={[
                    { value: "flux", label: "FLUX" },
                    { value: "dalle3", label: "DALL-E 3" },
                    { value: "sdxl", label: "SDXL" },
                  ]}
                  value={config.imageModel}
                  onChange={(v) => setConfig({ imageModel: v as any })}
                />
                <SelectField
                  label="Format"
                  options={[
                    { value: "1080p", label: "1080p 16:9" },
                    { value: "4k", label: "4K Ultra HD" },
                    { value: "vertical", label: "Vertical 9:16" },
                    { value: "square", label: "Square 1:1" },
                  ]}
                  value={config.videoFormat}
                  onChange={(v) => setConfig({ videoFormat: v as any })}
                />
                <SelectField
                  label="Music"
                  options={[
                    { value: "documentary", label: "Documentary" },
                    { value: "suspense", label: "Suspense" },
                    { value: "thriller", label: "Thriller" },
                    { value: "investigation", label: "Investigation" },
                    { value: "epic", label: "Epic" },
                  ]}
                  value={config.musicGenre}
                  onChange={(v) => setConfig({ musicGenre: v as any })}
                />
                <SelectField
                  label="Narration"
                  options={[
                    { value: "openai", label: "OpenAI TTS" },
                    { value: "elevenlabs", label: "ElevenLabs" },
                    { value: "edge_tts", label: "Edge TTS" },
                  ]}
                  value={config.ttsProvider}
                  onChange={(v) => setConfig({ ttsProvider: v as any })}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Generate button */}
        <motion.button
          whileHover={{ scale: isGenerating ? 1 : 1.01 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleGenerate}
          disabled={isGenerating || !theme.trim()}
          className="w-full py-4 rounded-xl btn-generate text-lg font-bold tracking-widest uppercase disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 transition-all"
        >
          {isGenerating ? (
            <>
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              GENERATING DOCUMENTARY...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              GENERATE FULL DOCUMENTARY
              <ChevronRight className="w-5 h-5" />
            </>
          )}
        </motion.button>

        {!isGenerating && (
          <p className="text-center text-xs text-slate-600">
            Press <kbd className="px-1.5 py-0.5 bg-slate-800 rounded text-slate-400 font-mono">Ctrl+Enter</kbd> to generate
          </p>
        )}
      </div>

      {/* Example themes */}
      <div className="mt-4">
        <p className="text-xs text-slate-600 uppercase tracking-widest mb-3 flex items-center gap-2">
          <span className="w-4 h-px bg-slate-700" />
          Example Themes
          <span className="flex-1 h-px bg-slate-700" />
        </p>
        <div className="flex flex-wrap gap-2">
          {EXAMPLE_THEMES.map((example, i) => (
            <motion.button
              key={i}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleExample(example)}
              className="px-3 py-1.5 rounded-lg text-xs text-slate-400 bg-slate-900/60 border border-slate-700/50 hover:border-cyan-500/40 hover:text-cyan-400 transition-all text-left"
            >
              {example}
            </motion.button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function SelectField({ label, icon, options, value, onChange }: {
  label: string;
  icon?: React.ReactNode;
  options: { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="flex items-center gap-1 text-[10px] uppercase tracking-widest text-slate-500 mb-1.5">
        {icon}
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-cyan-500/50 cursor-pointer"
      >
        {options.map(opt => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  );
}
