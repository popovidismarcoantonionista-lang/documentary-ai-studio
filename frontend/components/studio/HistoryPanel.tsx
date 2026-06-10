"use client";
import { motion } from "framer-motion";
import { Documentary } from "@/lib/types";
import { Film, Clock, CheckCircle, Loader2, AlertCircle, Play, Download, Trash2 } from "lucide-react";

interface HistoryPanelProps {
  documentaries: Documentary[];
  onSelect: (doc: Documentary) => void;
  onDelete: (id: string) => void;
}

export function HistoryPanel({ documentaries, onSelect, onDelete }: HistoryPanelProps) {
  if (documentaries.length === 0) {
    return (
      <div className="panel-bg rounded-2xl p-12 flex flex-col items-center justify-center text-center">
        <Film className="w-16 h-16 text-slate-700 mb-4" />
        <h3 className="text-lg font-bold text-slate-500">No Documentaries Yet</h3>
        <p className="text-sm text-slate-600 mt-1">
          Generate your first documentary to see it here
        </p>
      </div>
    );
  }

  return (
    <div className="panel-bg rounded-2xl overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-700/50">
        <h3 className="text-sm font-bold text-white">Generated Documentaries</h3>
        <p className="text-xs text-slate-500 mt-0.5">{documentaries.length} total</p>
      </div>
      <div className="divide-y divide-slate-700/30">
        {documentaries.map((doc, i) => (
          <motion.div
            key={doc.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-center gap-4 px-5 py-4 hover:bg-slate-800/30 transition-colors"
          >
            {/* Thumbnail */}
            <div className="w-20 h-12 rounded-lg bg-slate-800 border border-slate-700 overflow-hidden shrink-0 relative">
              {doc.thumbnailUrl ? (
                <img src={doc.thumbnailUrl} alt={doc.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Film className="w-5 h-5 text-slate-600" />
                </div>
              )}
              {doc.status === "generating" && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                  <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-white truncate">{doc.title || doc.theme}</div>
              <div className="flex items-center gap-3 mt-1">
                <StatusBadge status={doc.status} />
                <span className="text-xs text-slate-500">
                  <Clock className="w-2.5 h-2.5 inline mr-1" />
                  {new Date(doc.createdAt).toLocaleDateString()}
                </span>
                {doc.status === "generating" && (
                  <span className="text-xs text-cyan-400 font-mono">{doc.progress}%</span>
                )}
              </div>
              {doc.status === "generating" && (
                <div className="mt-2 h-1 bg-slate-800 rounded-full overflow-hidden w-32">
                  <motion.div
                    className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full"
                    animate={{ width: `${doc.progress}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1 shrink-0">
              {doc.status === "completed" && (
                <>
                  <button
                    onClick={() => onSelect(doc)}
                    className="p-2 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-cyan-500/10 transition-all"
                  >
                    <Play className="w-3.5 h-3.5" />
                  </button>
                  {doc.videoUrl && (
                    <a
                      href={doc.videoUrl}
                      download
                      className="p-2 rounded-lg text-slate-400 hover:text-green-400 hover:bg-green-500/10 transition-all"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </a>
                  )}
                </>
              )}
              <button
                onClick={() => onDelete(doc.id)}
                className="p-2 rounded-lg text-slate-600 hover:text-red-400 hover:bg-red-500/10 transition-all"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: Documentary["status"] }) {
  const configs = {
    queued: { icon: <Clock className="w-2.5 h-2.5" />, label: "Queued", color: "text-slate-400 bg-slate-800 border-slate-700" },
    generating: { icon: <Loader2 className="w-2.5 h-2.5 animate-spin" />, label: "Generating", color: "text-cyan-400 bg-cyan-500/10 border-cyan-500/30" },
    completed: { icon: <CheckCircle className="w-2.5 h-2.5" />, label: "Complete", color: "text-green-400 bg-green-500/10 border-green-500/30" },
    error: { icon: <AlertCircle className="w-2.5 h-2.5" />, label: "Error", color: "text-red-400 bg-red-500/10 border-red-500/30" },
  };
  const c = configs[status];
  return (
    <span className={`flex items-center gap-1 px-1.5 py-0.5 rounded border text-[10px] font-medium ${c.color}`}>
      {c.icon}
      {c.label}
    </span>
  );
}
