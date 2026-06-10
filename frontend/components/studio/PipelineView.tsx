"use client";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Loader2, AlertCircle, Clock, FileText, Image, Music, Mic, Film, Package, Wand2, Clapperboard } from "lucide-react";
import { GenerationStep } from "@/lib/types";

const STEP_ICONS: Record<string, React.ReactNode> = {
  script: <FileText className="w-5 h-5" />,
  scenes: <Clapperboard className="w-5 h-5" />,
  prompts: <Wand2 className="w-5 h-5" />,
  images: <Image className="w-5 h-5" />,
  animation: <Film className="w-5 h-5" />,
  narration: <Mic className="w-5 h-5" />,
  music: <Music className="w-5 h-5" />,
  editing: <Film className="w-5 h-5" />,
  export: <Package className="w-5 h-5" />,
};

interface PipelineViewProps {
  steps: GenerationStep[];
  log: string[];
}

export function PipelineView({ steps, log }: PipelineViewProps) {
  const activeStep = steps.find(s => s.status === "active");
  const totalProgress = steps.reduce((acc, s) => acc + s.progress, 0) / steps.length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      {/* Pipeline steps */}
      <div className="lg:col-span-2 panel-bg rounded-2xl p-5">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-sm font-bold text-white">Generation Pipeline</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {activeStep ? `Processing: ${activeStep.label}` : "Initializing..."}
            </p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-black text-cyan-400 font-mono">
              {Math.round(totalProgress)}%
            </div>
            <div className="text-xs text-slate-500">Overall</div>
          </div>
        </div>

        {/* Overall progress bar */}
        <div className="mb-6 h-1.5 bg-slate-800 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${totalProgress}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>

        {/* Steps grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {steps.map((step, i) => (
            <PipelineStep key={step.id} step={step} index={i} icon={STEP_ICONS[step.id]} />
          ))}
        </div>
      </div>

      {/* Log panel */}
      <div className="panel-bg rounded-2xl p-5 flex flex-col">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse-neon" />
          <span className="text-xs uppercase tracking-widest text-slate-400 font-mono">
            System Log
          </span>
        </div>
        <div className="flex-1 space-y-1 overflow-y-auto max-h-80 font-mono text-xs">
          <AnimatePresence initial={false}>
            {log.map((entry, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex gap-2 py-0.5"
              >
                <span className="text-slate-600 shrink-0">
                  {new Date().toLocaleTimeString("en", { hour12: false })}
                </span>
                <span className={`${
                  entry.includes("✓") ? "text-green-400" : 
                  entry.includes("✗") ? "text-red-400" :
                  entry.includes("→") ? "text-cyan-400" :
                  "text-slate-400"
                }`}>
                  {entry}
                </span>
              </motion.div>
            ))}
          </AnimatePresence>
          {log.length === 0 && (
            <div className="text-slate-600">Waiting for process to start...</div>
          )}
        </div>
      </div>
    </div>
  );
}

function PipelineStep({ step, index, icon }: {
  step: GenerationStep;
  index: number;
  icon?: React.ReactNode;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`p-3 rounded-xl border transition-all ${
        step.status === "active" 
          ? "border-cyan-500/50 bg-cyan-500/5 shadow-[0_0_15px_rgba(0,212,255,0.1)]"
          : step.status === "completed"
          ? "border-green-500/30 bg-green-500/5"
          : step.status === "error"
          ? "border-red-500/30 bg-red-500/5"
          : "border-slate-700/50 bg-slate-900/30"
      }`}
    >
      <div className="flex items-center gap-2 mb-2">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
          step.status === "active" ? "bg-cyan-500/20 text-cyan-400"
          : step.status === "completed" ? "bg-green-500/20 text-green-400"
          : step.status === "error" ? "bg-red-500/20 text-red-400"
          : "bg-slate-800 text-slate-500"
        }`}>
          {step.status === "active" ? <Loader2 className="w-4 h-4 animate-spin" /> :
           step.status === "completed" ? <Check className="w-4 h-4" /> :
           step.status === "error" ? <AlertCircle className="w-4 h-4" /> :
           step.status === "pending" ? <Clock className="w-4 h-4" /> :
           icon || <Clock className="w-4 h-4" />}
        </div>
        <div className="min-w-0">
          <div className={`text-xs font-bold truncate ${
            step.status === "active" ? "text-cyan-400"
            : step.status === "completed" ? "text-green-400"
            : step.status === "error" ? "text-red-400"
            : "text-slate-500"
          }`}>
            {step.label}
          </div>
          <div className="text-[10px] text-slate-600 truncate">{step.description}</div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${
            step.status === "completed" ? "bg-green-500"
            : step.status === "error" ? "bg-red-500"
            : "bg-gradient-to-r from-cyan-500 to-blue-500"
          }`}
          initial={{ width: 0 }}
          animate={{ width: `${step.progress}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>
      {step.status === "active" && (
        <div className="text-right text-[10px] text-cyan-400 font-mono mt-0.5">
          {step.progress}%
        </div>
      )}
    </motion.div>
  );
}
