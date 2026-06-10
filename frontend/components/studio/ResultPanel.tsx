"use client";
import { motion } from "framer-motion";
import { Documentary } from "@/lib/types";
import {
  Film, Download, FileText, Mic, Package, Play, Share2,
  CheckCircle, Clock, Star, ChevronRight
} from "lucide-react";

interface ResultPanelProps {
  documentary: Documentary;
}

export function ResultPanel({ documentary }: ResultPanelProps) {
  const formatDuration = (s: number) => `${Math.floor(s / 60)}m ${s % 60}s`;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="space-y-5"
    >
      {/* Success banner */}
      <div className="panel-bg rounded-2xl p-6 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 via-purple-500/5 to-cyan-500/5" />
        <div className="relative">
          <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-gradient-to-br from-cyan-500/20 to-green-500/20 border border-green-500/40 flex items-center justify-center">
            <CheckCircle className="w-8 h-8 text-green-400" />
          </div>
          <h2 className="text-2xl font-black text-white mb-1">
            Documentary <span className="neon-text">Complete!</span>
          </h2>
          <p className="text-slate-400 text-sm max-w-md mx-auto">
            {documentary.title}
          </p>
          <div className="flex items-center justify-center gap-4 mt-4 text-xs text-slate-500">
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {formatDuration(documentary.duration)}
            </div>
            <div className="flex items-center gap-1">
              <Film className="w-3 h-3" />
              {documentary.scenes?.length || 0} scenes
            </div>
            <div className="flex items-center gap-1">
              <Star className="w-3 h-3 text-yellow-400" />
              4K Cinematic Quality
            </div>
          </div>
        </div>
      </div>

      {/* Download options grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <DownloadCard
          icon={<Film className="w-5 h-5" />}
          title="MP4 Final"
          subtitle="1080p H.264"
          label="Download Video"
          url={documentary.videoUrl}
          primary
        />
        <DownloadCard
          icon={<Play className="w-5 h-5" />}
          title="MP4 4K"
          subtitle="2160p Ultra HD"
          label="Download 4K"
          url={documentary.videoUrl}
        />
        <DownloadCard
          icon={<FileText className="w-5 h-5" />}
          title="Script PDF"
          subtitle="Full screenplay"
          label="Download Script"
          url={documentary.scriptUrl}
        />
        <DownloadCard
          icon={<Mic className="w-5 h-5" />}
          title="Narration"
          subtitle="MP3 Audio"
          label="Download Audio"
          url={documentary.scriptUrl}
        />
        <DownloadCard
          icon={<Package className="w-5 h-5" />}
          title="Assets ZIP"
          subtitle="All files"
          label="Download ZIP"
          url={documentary.zipUrl}
        />
        <DownloadCard
          icon={<Share2 className="w-5 h-5" />}
          title="Thumbnail"
          subtitle="1920×1080 PNG"
          label="Download"
          url={documentary.thumbnailUrl}
        />
      </div>

      {/* Thumbnail preview */}
      {documentary.thumbnailUrl && (
        <div className="panel-bg rounded-2xl overflow-hidden">
          <div className="px-5 py-3 border-b border-slate-700/50">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
              Thumbnail Preview
            </h3>
          </div>
          <div className="p-4">
            <div className="relative rounded-xl overflow-hidden aspect-video max-w-md mx-auto border border-slate-700">
              <img src={documentary.thumbnailUrl} alt="Thumbnail" className="w-full h-full object-cover" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-14 h-14 rounded-full bg-black/60 border-2 border-white/80 flex items-center justify-center">
                  <Play className="w-6 h-6 text-white ml-1" fill="white" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Generate new button */}
      <button className="w-full py-4 rounded-xl btn-generate text-sm font-bold tracking-widest uppercase flex items-center justify-center gap-2">
        Generate New Documentary
        <ChevronRight className="w-4 h-4" />
      </button>
    </motion.div>
  );
}

function DownloadCard({ icon, title, subtitle, label, url, primary }: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  label: string;
  url?: string;
  primary?: boolean;
}) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`doc-card rounded-xl p-4 flex flex-col items-center gap-2 text-center ${
        primary ? "border-cyan-500/30 bg-cyan-500/5" : ""
      }`}
    >
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
        primary ? "bg-cyan-500/20 text-cyan-400" : "bg-slate-800 text-slate-400"
      }`}>
        {icon}
      </div>
      <div>
        <div className="text-sm font-bold text-white">{title}</div>
        <div className="text-xs text-slate-500">{subtitle}</div>
      </div>
      <a
        href={url || "#"}
        download
        className={`mt-auto px-3 py-1.5 rounded-lg text-xs font-medium w-full flex items-center justify-center gap-1 ${
          primary
            ? "btn-generate"
            : "btn-neon"
        }`}
        onClick={!url ? (e) => {
          e.preventDefault();
          alert("File will be available after generation completes.");
        } : undefined}
      >
        <Download className="w-3 h-3" />
        {label}
      </a>
    </motion.div>
  );
}
