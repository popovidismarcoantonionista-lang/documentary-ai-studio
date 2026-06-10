"use client";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Scene } from "@/lib/types";
import { Image, Clock, Wand2, ChevronDown, ChevronUp, Loader2, Check } from "lucide-react";

interface ScenesViewProps {
  scenes: Scene[];
}

export function ScenesView({ scenes }: ScenesViewProps) {
  const [expandedScene, setExpandedScene] = useState<number | null>(0);
  const doneCount = scenes.filter(s => s.status === "done").length;
  const progress = scenes.length > 0 ? (doneCount / scenes.length) * 100 : 0;

  return (
    <div className="panel-bg rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-700/50 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-white">Scene Breakdown</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {scenes.length} scenes • {doneCount} generated
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-sm font-bold text-cyan-400 font-mono">{Math.round(progress)}%</div>
            <div className="text-[10px] text-slate-600">Images Done</div>
          </div>
          <div className="w-16 h-16 relative">
            <svg className="w-16 h-16 -rotate-90" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="15.9" fill="none" stroke="#1e293b" strokeWidth="2" />
              <circle
                cx="18" cy="18" r="15.9" fill="none"
                stroke="#00d4ff" strokeWidth="2"
                strokeDasharray={`${progress} 100`}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-[10px] font-bold text-cyan-400">{doneCount}/{scenes.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Scenes list */}
      <div className="divide-y divide-slate-700/30 max-h-[600px] overflow-y-auto">
        {scenes.map((scene, i) => (
          <SceneItem
            key={scene.id}
            scene={scene}
            index={i}
            isExpanded={expandedScene === i}
            onToggle={() => setExpandedScene(expandedScene === i ? null : i)}
          />
        ))}
      </div>
    </div>
  );
}

function SceneItem({ scene, index, isExpanded, onToggle }: {
  scene: Scene;
  index: number;
  isExpanded: boolean;
  onToggle: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.02 }}
      className="scene-card"
    >
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-800/30 transition-colors"
      >
        {/* Scene number */}
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold font-mono shrink-0 ${
          scene.status === "done" ? "bg-green-500/20 text-green-400 border border-green-500/30" :
          scene.status === "generating" ? "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 animate-pulse-neon" :
          scene.status === "error" ? "bg-red-500/20 text-red-400 border border-red-500/30" :
          "bg-slate-800 text-slate-500 border border-slate-700"
        }`}>
          {scene.status === "generating" ? <Loader2 className="w-3 h-3 animate-spin" /> :
           scene.status === "done" ? <Check className="w-3 h-3" /> :
           String(index + 1).padStart(2, "0")}
        </div>

        {/* Scene info */}
        <div className="flex-1 min-w-0 text-left">
          <div className="text-sm font-medium text-slate-300 truncate">{scene.title}</div>
          <div className="flex items-center gap-2 mt-0.5">
            <div className="flex items-center gap-1 text-[10px] text-slate-500">
              <Clock className="w-2.5 h-2.5" />
              {scene.duration}s
            </div>
            <div className="text-[10px] text-slate-600">•</div>
            <div className="text-[10px] text-slate-500 truncate">
              {scene.animation.replace("_", " ")}
            </div>
          </div>
        </div>

        {/* Status indicator */}
        <div className="shrink-0">
          {scene.imageUrl && (
            <div className="w-10 h-7 rounded bg-slate-800 overflow-hidden border border-slate-700">
              <img src={scene.imageUrl} alt="" className="w-full h-full object-cover" />
            </div>
          )}
        </div>

        {isExpanded ? (
          <ChevronUp className="w-3.5 h-3.5 text-slate-600 shrink-0" />
        ) : (
          <ChevronDown className="w-3.5 h-3.5 text-slate-600 shrink-0" />
        )}
      </button>

      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-3">
              {/* Narration */}
              <div>
                <div className="flex items-center gap-1.5 mb-1.5">
                  <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full" />
                  <span className="text-[10px] uppercase tracking-widest text-slate-500">Narration</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed pl-3 border-l border-cyan-500/20">
                  {scene.narration}
                </p>
              </div>

              {/* Image prompt */}
              <div>
                <div className="flex items-center gap-1.5 mb-1.5">
                  <Wand2 className="w-2.5 h-2.5 text-purple-400" />
                  <span className="text-[10px] uppercase tracking-widest text-slate-500">Image Prompt</span>
                </div>
                <p className="text-[11px] text-slate-500 leading-relaxed font-mono bg-slate-900/60 px-3 py-2 rounded-lg border border-slate-700/50">
                  {scene.imagePrompt}
                </p>
              </div>

              {/* Image preview */}
              {scene.imageUrl && (
                <div>
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <Image className="w-2.5 h-2.5 text-green-400" />
                    <span className="text-[10px] uppercase tracking-widest text-slate-500">Generated Image</span>
                  </div>
                  <div className="rounded-lg overflow-hidden border border-slate-700 max-w-xs">
                    <img src={scene.imageUrl} alt={scene.title} className="w-full object-cover" />
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
