"use client";
import { motion } from "framer-motion";
import { 
  LayoutDashboard, Film, Image, Mic, Music, Settings, History,
  Zap, Database, ChevronRight
} from "lucide-react";

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  docCount: number;
}

const MENU_ITEMS = [
  { id: "studio", icon: <Zap className="w-4 h-4" />, label: "Studio", description: "Generate documentary" },
  { id: "scenes", icon: <Film className="w-4 h-4" />, label: "Scenes", description: "Scene breakdown" },
  { id: "images", icon: <Image className="w-4 h-4" />, label: "Images", description: "Generated images" },
  { id: "narration", icon: <Mic className="w-4 h-4" />, label: "Narration", description: "Voice & audio" },
  { id: "music", icon: <Music className="w-4 h-4" />, label: "Music", description: "Soundtrack" },
  { id: "history", icon: <History className="w-4 h-4" />, label: "History", description: "Past projects" },
  { id: "settings", icon: <Settings className="w-4 h-4" />, label: "Settings", description: "API & config" },
];

export function Sidebar({ activeTab, onTabChange, docCount }: SidebarProps) {
  return (
    <motion.aside
      initial={{ x: -60, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="w-64 shrink-0 glass-panel border-r border-cyan-500/10 flex flex-col"
    >
      {/* Stats */}
      <div className="p-4 border-b border-slate-700/50">
        <div className="grid grid-cols-2 gap-2">
          <StatBox label="Projects" value={String(docCount)} />
          <StatBox label="Status" value="READY" active />
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-0.5">
        {MENU_ITEMS.map((item) => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-left group ${
              activeTab === item.id
                ? "bg-cyan-500/15 border border-cyan-500/30 text-cyan-400"
                : "hover:bg-slate-800/50 text-slate-400 border border-transparent hover:text-slate-200"
            }`}
          >
            <div className={`shrink-0 transition-colors ${
              activeTab === item.id ? "text-cyan-400" : "text-slate-500 group-hover:text-slate-300"
            }`}>
              {item.icon}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-medium truncate">{item.label}</div>
              <div className="text-[10px] text-slate-600 truncate">{item.description}</div>
            </div>
            {activeTab === item.id && (
              <ChevronRight className="w-3 h-3 text-cyan-400 shrink-0" />
            )}
          </button>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-slate-700/50">
        <div className="flex items-center gap-2 px-2 py-2">
          <Database className="w-3.5 h-3.5 text-slate-600" />
          <div>
            <div className="text-[10px] text-slate-600">Storage Used</div>
            <div className="text-xs text-slate-400 font-mono">2.4 GB / 50 GB</div>
          </div>
        </div>
        <div className="mt-2 h-1 bg-slate-800 rounded-full overflow-hidden">
          <div className="h-full w-[4.8%] bg-cyan-500 rounded-full" />
        </div>
      </div>
    </motion.aside>
  );
}

function StatBox({ label, value, active }: { label: string; value: string; active?: boolean }) {
  return (
    <div className={`px-2 py-2 rounded-lg text-center ${
      active ? "bg-cyan-500/10 border border-cyan-500/20" : "bg-slate-800/50 border border-slate-700/50"
    }`}>
      <div className={`text-base font-black font-mono ${active ? "text-cyan-400" : "text-white"}`}>
        {value}
      </div>
      <div className="text-[9px] uppercase tracking-widest text-slate-500">{label}</div>
    </div>
  );
}
