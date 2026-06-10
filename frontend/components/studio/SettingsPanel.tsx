"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import { Key, Save, Eye, EyeOff, CheckCircle, AlertCircle } from "lucide-react";

interface ApiKey {
  key: string;
  label: string;
  description: string;
  placeholder: string;
  required: boolean;
  link: string;
}

const API_KEYS: ApiKey[] = [
  { key: "OPENAI_API_KEY", label: "OpenAI API Key", description: "Required for GPT-4 script generation and TTS", placeholder: "sk-...", required: true, link: "https://platform.openai.com" },
  { key: "ELEVENLABS_API_KEY", label: "ElevenLabs API Key", description: "Premium voice synthesis for narration", placeholder: "elevenlabs_...", required: false, link: "https://elevenlabs.io" },
  { key: "FLUX_API_KEY", label: "FLUX API Key", description: "Cinematic image generation", placeholder: "flux_...", required: false, link: "https://fal.ai" },
  { key: "SUPABASE_URL", label: "Supabase URL", description: "Database and storage backend", placeholder: "https://xxx.supabase.co", required: false, link: "https://supabase.com" },
  { key: "SUPABASE_KEY", label: "Supabase Anon Key", description: "Authentication for database access", placeholder: "eyJ...", required: false, link: "https://supabase.com" },
  { key: "R2_BUCKET_URL", label: "Cloudflare R2 URL", description: "CDN storage for video assets", placeholder: "https://r2.dev/...", required: false, link: "https://cloudflare.com" },
];

export function SettingsPanel() {
  const [values, setValues] = useState<Record<string, string>>({});
  const [show, setShow] = useState<Record<string, boolean>>({});
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    // In production, these would be sent to the backend securely
    localStorage.setItem("documentary_ai_config", JSON.stringify(values));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-5"
    >
      {/* API Keys */}
      <div className="panel-bg rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-700/50 flex items-center gap-3">
          <Key className="w-4 h-4 text-cyan-400" />
          <div>
            <h3 className="text-sm font-bold text-white">API Configuration</h3>
            <p className="text-xs text-slate-500 mt-0.5">Connect your AI and infrastructure providers</p>
          </div>
        </div>
        <div className="p-5 space-y-4">
          {API_KEYS.map((apiKey) => (
            <div key={apiKey.key}>
              <div className="flex items-center gap-2 mb-1.5">
                <label className="text-xs font-medium text-slate-300">
                  {apiKey.label}
                  {apiKey.required && <span className="text-cyan-400 ml-1">*</span>}
                </label>
                {values[apiKey.key] && (
                  <span className="flex items-center gap-1 text-[10px] text-green-400">
                    <CheckCircle className="w-2.5 h-2.5" />
                    Configured
                  </span>
                )}
                <a
                  href={apiKey.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-auto text-[10px] text-cyan-400 hover:underline"
                >
                  Get key →
                </a>
              </div>
              <p className="text-[11px] text-slate-600 mb-1.5">{apiKey.description}</p>
              <div className="relative">
                <input
                  type={show[apiKey.key] ? "text" : "password"}
                  placeholder={apiKey.placeholder}
                  value={values[apiKey.key] || ""}
                  onChange={(e) => setValues(v => ({ ...v, [apiKey.key]: e.target.value }))}
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-300 placeholder-slate-700 focus:outline-none focus:border-cyan-500/50 pr-10 font-mono"
                />
                <button
                  onClick={() => setShow(s => ({ ...s, [apiKey.key]: !s[apiKey.key] }))}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {show[apiKey.key] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          ))}
        </div>
        <div className="px-5 pb-5">
          <button
            onClick={handleSave}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
              saved ? "bg-green-500/20 text-green-400 border border-green-500/40" : "btn-generate"
            }`}
          >
            {saved ? (
              <><CheckCircle className="w-4 h-4" /> Saved!</>
            ) : (
              <><Save className="w-4 h-4" /> Save Configuration</>
            )}
          </button>
        </div>
      </div>

      {/* Deploy instructions */}
      <div className="panel-bg rounded-2xl p-5">
        <h3 className="text-sm font-bold text-white mb-3">Deployment Guide</h3>
        <div className="space-y-2 text-xs text-slate-400 font-mono">
          <DeployStep step={1} text="Clone the repository to your server/VPS" />
          <DeployStep step={2} text="Copy .env.example to .env and fill in your API keys" />
          <DeployStep step={3} text="Run: npm install && npm run build" />
          <DeployStep step={4} text="Start backend: pm2 start backend/server.js" />
          <DeployStep step={5} text="Deploy frontend to Vercel: vercel --prod" />
        </div>
        <div className="mt-4 p-3 bg-slate-900/60 rounded-lg border border-slate-700/50">
          <div className="text-[10px] uppercase tracking-widest text-slate-500 mb-2">Environment Variables</div>
          <div className="space-y-1 font-mono text-xs text-slate-400">
            <div>OPENAI_API_KEY=sk-...</div>
            <div>NEXT_PUBLIC_API_URL=http://localhost:3001</div>
            <div>SUPABASE_URL=https://xxx.supabase.co</div>
            <div>SUPABASE_KEY=eyJ...</div>
            <div>REDIS_URL=redis://localhost:6379</div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function DeployStep({ step, text }: { step: number; text: string }) {
  return (
    <div className="flex items-start gap-2">
      <span className="text-cyan-400 shrink-0 font-bold">{step}.</span>
      <span className="text-slate-400">{text}</span>
    </div>
  );
}
