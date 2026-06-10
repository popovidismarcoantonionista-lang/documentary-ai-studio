"use client";
import { motion } from "framer-motion";
import { Film, Cpu, Radio, Zap } from "lucide-react";

export function Header() {
  return (
    <motion.header
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="relative z-50 flex items-center justify-between px-6 py-4 glass-panel border-b border-cyan-500/20"
    >
      {/* Left: Logo */}
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500/20 to-purple-600/20 border border-cyan-500/40 flex items-center justify-center">
            <Film className="w-5 h-5 text-cyan-400" />
          </div>
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-cyan-400 rounded-full animate-pulse-neon" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-black tracking-tight neon-text">
              DOCUMENTARY
            </span>
            <span className="text-lg font-black tracking-tight text-white">AI STUDIO</span>
          </div>
          <p className="text-xs text-slate-500 tracking-widest uppercase">
            Cinematic Intelligence Platform
          </p>
        </div>
      </div>

      {/* Center: Status bar */}
      <div className="hidden md:flex items-center gap-6">
        <StatusItem icon={<Cpu className="w-3 h-3" />} label="AI ENGINE" value="ONLINE" active />
        <StatusItem icon={<Radio className="w-3 h-3" />} label="RENDER QUEUE" value="0 JOBS" />
        <StatusItem icon={<Zap className="w-3 h-3" />} label="GPU CORES" value="READY" active />
      </div>

      {/* Right: Version */}
      <div className="flex items-center gap-3">
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20">
          <span className="status-dot status-active" />
          <span className="text-xs text-cyan-400 font-mono">SYSTEM OPERATIONAL</span>
        </div>
        <div className="text-xs text-slate-600 font-mono">v2.0.0</div>
      </div>
    </motion.header>
  );
}

function StatusItem({ icon, label, value, active }: {
  icon: React.ReactNode;
  label: string;
  value: string;
  active?: boolean;
}) {
  return (
    <div className="flex items-center gap-2 px-3 py-1.5 rounded border border-slate-700/50 bg-slate-900/50">
      <span className={active ? "text-cyan-400" : "text-slate-500"}>{icon}</span>
      <div>
        <div className="text-[9px] text-slate-500 uppercase tracking-widest">{label}</div>
        <div className={`text-[11px] font-bold font-mono ${active ? "text-cyan-400" : "text-slate-400"}`}>
          {value}
        </div>
      </div>
    </div>
  );
}
