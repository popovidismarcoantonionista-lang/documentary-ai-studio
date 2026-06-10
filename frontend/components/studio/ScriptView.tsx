"use client";
import { motion } from "framer-motion";
import { useState } from "react";
import { FileText, Clock, ChevronDown, ChevronUp, Copy, Check } from "lucide-react";
import { Script } from "@/lib/types";

interface ScriptViewProps {
  script: Script;
}

const SECTIONS = [
  { key: "hook", label: "⚡ Hook", color: "cyan" },
  { key: "introduction", label: "📋 Introduction", color: "blue" },
  { key: "development", label: "🔍 Development", color: "purple" },
  { key: "climax", label: "💥 Climax", color: "orange" },
  { key: "conclusion", label: "🎯 Conclusion", color: "green" },
];

export function ScriptView({ script }: ScriptViewProps) {
  const [expanded, setExpanded] = useState<string>("hook");
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const fullScript = [
      `# ${script.title}`,
      `\n## Hook\n${script.hook}`,
      `\n## Introduction\n${script.introduction}`,
      `\n## Development\n${script.development}`,
      `\n## Climax\n${script.climax}`,
      `\n## Conclusion\n${script.conclusion}`,
    ].join("\n");
    navigator.clipboard.writeText(fullScript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s}s`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="panel-bg rounded-2xl overflow-hidden"
    >
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-700/50 flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
            <FileText className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white line-clamp-2">{script.title}</h2>
            <div className="flex items-center gap-3 mt-1">
              <div className="flex items-center gap-1 text-xs text-slate-400">
                <Clock className="w-3 h-3" />
                {formatDuration(script.totalDuration)}
              </div>
              <div className="text-xs text-slate-500">
                {script.scenes?.length || 0} scenes
              </div>
              <div className="px-2 py-0.5 rounded text-xs bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                {script.language.toUpperCase()}
              </div>
            </div>
          </div>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg btn-neon text-xs shrink-0"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? "Copied!" : "Copy Script"}
        </button>
      </div>

      {/* Script sections */}
      <div className="p-5 space-y-2">
        {SECTIONS.map((section) => {
          const content = script[section.key as keyof Script] as string;
          const isExpanded = expanded === section.key;
          return (
            <div
              key={section.key}
              className="rounded-xl border border-slate-700/50 overflow-hidden"
            >
              <button
                onClick={() => setExpanded(isExpanded ? "" : section.key)}
                className="w-full flex items-center justify-between px-4 py-3 bg-slate-900/40 hover:bg-slate-900/70 transition-colors"
              >
                <span className="text-sm font-medium text-slate-300">{section.label}</span>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-500">
                    {content?.split(" ").length || 0} words
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-slate-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500" />
                  )}
                </div>
              </button>
              {isExpanded && (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: "auto" }}
                  exit={{ height: 0 }}
                  className="px-4 pb-4 pt-3"
                >
                  <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
                    {content}
                  </p>
                </motion.div>
              )}
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
