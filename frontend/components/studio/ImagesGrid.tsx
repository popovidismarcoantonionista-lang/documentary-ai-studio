"use client";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { Scene } from "@/lib/types";
import { Download, ZoomIn, X, Image as ImageIcon } from "lucide-react";

interface ImagesGridProps {
  scenes: Scene[];
}

export function ImagesGrid({ scenes }: ImagesGridProps) {
  const [selectedImage, setSelectedImage] = useState<Scene | null>(null);
  const completedScenes = scenes.filter(s => s.imageUrl);

  const handleDownloadAll = async () => {
    const urls = completedScenes.map(s => s.imageUrl!);
    // In production, this would trigger a ZIP download
    alert(`Downloading ${urls.length} images as ZIP...`);
  };

  return (
    <div className="panel-bg rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-700/50 flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-white">Generated Images</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {completedScenes.length} of {scenes.length} generated
          </p>
        </div>
        <div className="flex items-center gap-2">
          {completedScenes.length > 0 && (
            <button
              onClick={handleDownloadAll}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg btn-neon text-xs"
            >
              <Download className="w-3.5 h-3.5" />
              Export ZIP
            </button>
          )}
        </div>
      </div>

      {/* Image grid */}
      <div className="p-5">
        {completedScenes.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-slate-600">
            <ImageIcon className="w-10 h-10 mb-2 opacity-30" />
            <p className="text-sm">Images will appear here as they generate</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
            {completedScenes.map((scene, i) => (
              <motion.div
                key={scene.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.02 }}
                className="image-grid-item aspect-video cursor-pointer group"
                onClick={() => setSelectedImage(scene)}
              >
                <img
                  src={scene.imageUrl}
                  alt={scene.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <ZoomIn className="w-6 h-6 text-white" />
                </div>
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <p className="text-[10px] text-white truncate">Scene {scene.id}</p>
                </div>
              </motion.div>
            ))}
            
            {/* Generating placeholders */}
            {scenes
              .filter(s => s.status === "generating" || (s.status === "pending" && !s.imageUrl))
              .slice(0, 5)
              .map((_, i) => (
                <div key={`skeleton-${i}`} className="aspect-video skeleton" />
              ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedImage(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="relative max-w-3xl w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setSelectedImage(null)}
                className="absolute -top-10 right-0 text-white/60 hover:text-white"
              >
                <X className="w-6 h-6" />
              </button>
              <img
                src={selectedImage.imageUrl}
                alt={selectedImage.title}
                className="w-full rounded-xl"
              />
              <div className="mt-3 p-3 bg-slate-900/80 rounded-xl">
                <div className="text-sm font-medium text-white mb-1">{selectedImage.title}</div>
                <p className="text-xs text-slate-400 font-mono">{selectedImage.imagePrompt}</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
