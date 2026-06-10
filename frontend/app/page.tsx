"use client";
import { useState, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Header } from "@/components/studio/Header";
import { Sidebar } from "@/components/studio/Sidebar";
import { ThemeInput } from "@/components/studio/ThemeInput";
import { PipelineView } from "@/components/studio/PipelineView";
import { ScriptView } from "@/components/studio/ScriptView";
import { ScenesView } from "@/components/studio/ScenesView";
import { ImagesGrid } from "@/components/studio/ImagesGrid";
import { ResultPanel } from "@/components/studio/ResultPanel";
import { HistoryPanel } from "@/components/studio/HistoryPanel";
import { SettingsPanel } from "@/components/studio/SettingsPanel";
import { useStudioStore } from "@/lib/store";
import { Documentary, GenerationStep, Scene, Script } from "@/lib/types";
import { v4 as uuidv4 } from "uuid";
import axios from "axios";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

const DEFAULT_STEPS: GenerationStep[] = [
  { id: "script", label: "Script", description: "AI screenplay", status: "pending", progress: 0, icon: "📝" },
  { id: "scenes", label: "Scenes", description: "Scene division", status: "pending", progress: 0, icon: "🎬" },
  { id: "prompts", label: "Prompts", description: "Image prompts", status: "pending", progress: 0, icon: "✨" },
  { id: "images", label: "Images", description: "AI generation", status: "pending", progress: 0, icon: "🖼️" },
  { id: "animation", label: "Animation", description: "Motion effects", status: "pending", progress: 0, icon: "🎥" },
  { id: "narration", label: "Narration", description: "Voice synthesis", status: "pending", progress: 0, icon: "🎙️" },
  { id: "music", label: "Music", description: "Soundtrack", status: "pending", progress: 0, icon: "🎵" },
  { id: "editing", label: "Editing", description: "Auto assembly", status: "pending", progress: 0, icon: "✂️" },
  { id: "export", label: "Export", description: "MP4 render", status: "pending", progress: 0, icon: "📦" },
];

export default function Home() {
  const {
    activeTab, setActiveTab,
    config,
    documentaries, addDocumentary, updateDocumentary,
    currentDoc, setCurrentDoc, updateCurrentDoc,
    currentScript, setCurrentScript,
    currentScenes, setCurrentScenes, updateScene,
    isGenerating, setIsGenerating,
    generationLog, addLog, clearLog,
  } = useStudioStore();

  const [steps, setSteps] = useState<GenerationStep[]>(DEFAULT_STEPS);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  const updateStep = useCallback((id: string, updates: Partial<GenerationStep>) => {
    setSteps(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
  }, []);

  const resetSteps = useCallback(() => {
    setSteps(DEFAULT_STEPS.map(s => ({ ...s, status: "pending", progress: 0 })));
  }, []);

  // Simulate generation pipeline (for demo without backend)
  const simulateGeneration = useCallback(async (theme: string) => {
    const docId = uuidv4();
    clearLog();
    resetSteps();
    setIsGenerating(true);

    const newDoc: Documentary = {
      id: docId,
      theme,
      title: theme,
      status: "generating",
      progress: 0,
      createdAt: new Date().toISOString(),
      language: config.language,
      duration: 0,
      steps: DEFAULT_STEPS,
    };
    setCurrentDoc(newDoc);
    addDocumentary(newDoc);
    setActiveTab("studio");

    const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

    try {
      // Step 1: Script
      updateStep("script", { status: "active", progress: 10 });
      addLog("→ Connecting to AI engine...");
      await sleep(800);
      addLog("→ Generating screenplay for: " + theme);

      let script: Script;
      try {
        const res = await axios.post(`${API_BASE}/api/generate/script`, {
          theme, language: config.language, model: config.aiModel
        }, { timeout: 120000 });
        script = res.data;
        addLog("✓ Script generated successfully");
      } catch {
        // Fallback mock script
        script = generateMockScript(theme, config.language);
        addLog("✓ Script generated (mock mode)");
      }

      setCurrentScript(script);
      updateStep("script", { status: "completed", progress: 100 });
      updateCurrentDoc({ title: script.title, duration: script.totalDuration });
      updateDocumentary(docId, { title: script.title, progress: 11 });
      addLog(`✓ Script: "${script.title}" — ${Math.floor(script.totalDuration / 60)}m`);

      // Step 2: Scenes
      updateStep("scenes", { status: "active", progress: 20 });
      addLog("→ Dividing into scenes...");
      await sleep(600);

      let scenes: Scene[];
      try {
        const res = await axios.post(`${API_BASE}/api/generate/scenes`, {
          script, sceneCount: config.sceneCount
        }, { timeout: 60000 });
        scenes = res.data;
      } catch {
        scenes = generateMockScenes(script, config.sceneCount);
      }

      setCurrentScenes(scenes);
      updateStep("scenes", { status: "completed", progress: 100 });
      updateDocumentary(docId, { progress: 22, scenes });
      addLog(`✓ ${scenes.length} scenes created`);

      // Step 3: Prompts
      updateStep("prompts", { status: "active", progress: 50 });
      addLog("→ Generating cinematic image prompts...");
      await sleep(500);
      updateStep("prompts", { status: "completed", progress: 100 });
      updateDocumentary(docId, { progress: 33 });
      addLog("✓ " + scenes.length + " prompts ready");

      // Step 4: Images (batch generation)
      updateStep("images", { status: "active", progress: 0 });
      addLog("→ Starting batch image generation...");

      const batchSize = Math.min(scenes.length, config.imageCount);
      for (let i = 0; i < batchSize; i++) {
        const scene = scenes[i];
        const pct = Math.round(((i + 1) / batchSize) * 100);
        updateStep("images", { progress: pct });
        updateScene(scene.id, { status: "generating" });

        try {
          const res = await axios.post(`${API_BASE}/api/generate/image`, {
            prompt: scene.imagePrompt, sceneId: scene.id, imageModel: config.imageModel
          }, { timeout: 60000 });
          updateScene(scene.id, { status: "done", imageUrl: res.data.url });
          addLog(`✓ Image ${i + 1}/${batchSize} generated`);
        } catch {
          // Mock image
          const mockUrl = `https://picsum.photos/seed/${scene.id + Date.now()}/640/360`;
          updateScene(scene.id, { status: "done", imageUrl: mockUrl });
          if (i % 5 === 0) addLog(`✓ Image batch ${i + 1}/${batchSize} (preview)`);
        }

        updateDocumentary(docId, { progress: 33 + Math.round((i / batchSize) * 33) });
        await sleep(200);
      }

      updateStep("images", { status: "completed", progress: 100 });
      addLog(`✓ All ${batchSize} images generated`);

      // Step 5: Animation
      updateStep("animation", { status: "active", progress: 0 });
      addLog("→ Applying cinematic animations...");
      for (let i = 0; i <= 100; i += 20) {
        updateStep("animation", { progress: i });
        await sleep(300);
      }
      updateStep("animation", { status: "completed", progress: 100 });
      addLog("✓ Motion effects applied");

      // Step 6: Narration
      updateStep("narration", { status: "active", progress: 0 });
      addLog(`→ Synthesizing narration via ${config.ttsProvider}...`);
      for (let i = 0; i <= 100; i += 10) {
        updateStep("narration", { progress: i });
        await sleep(200);
      }
      updateStep("narration", { status: "completed", progress: 100 });
      updateDocumentary(docId, { progress: 78 });
      addLog("✓ Narration audio ready");

      // Step 7: Music
      updateStep("music", { status: "active", progress: 0 });
      addLog(`→ Adding ${config.musicGenre} soundtrack...`);
      for (let i = 0; i <= 100; i += 25) {
        updateStep("music", { progress: i });
        await sleep(200);
      }
      updateStep("music", { status: "completed", progress: 100 });
      addLog("✓ Music track synchronized");

      // Step 8: Editing
      updateStep("editing", { status: "active", progress: 0 });
      addLog("→ Auto-assembling documentary...");
      for (let i = 0; i <= 100; i += 10) {
        updateStep("editing", { progress: i });
        await sleep(250);
      }
      updateStep("editing", { status: "completed", progress: 100 });
      addLog("✓ Editing complete");

      // Step 9: Export
      updateStep("export", { status: "active", progress: 0 });
      addLog("→ Rendering final MP4...");
      for (let i = 0; i <= 100; i += 5) {
        updateStep("export", { progress: i });
        await sleep(100);
      }
      updateStep("export", { status: "completed", progress: 100 });
      addLog("✓ MP4 exported successfully!");
      addLog(`✓ Documentary "${script.title}" is ready!`);

      // Final update
      const finalDoc: Partial<Documentary> = {
        status: "completed",
        progress: 100,
        videoUrl: "#",
        scriptUrl: "#",
        zipUrl: "#",
        thumbnailUrl: scenes[0]?.imageUrl || undefined,
      };
      setCurrentDoc({ ...newDoc, ...finalDoc, title: script.title, duration: script.totalDuration, script, scenes });
      updateDocumentary(docId, finalDoc);

    } catch (err: any) {
      addLog("✗ Error: " + (err.message || "Unknown error"));
      setCurrentDoc(null);
      updateDocumentary(docId, { status: "error" });
    } finally {
      setIsGenerating(false);
    }
  }, [config, addLog, clearLog, resetSteps, updateStep]);

  const handleDelete = (_id: string) => { /* remove from store */ };

  const progressPercent = steps.reduce((a, s) => a + s.progress, 0) / steps.length;

  return (
    <div className="h-screen flex flex-col hero-bg grid-overlay overflow-hidden">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          docCount={documentaries.length}
        />

        {/* Main content */}
        <main className="flex-1 overflow-y-auto">
          <div className="p-6 max-w-7xl mx-auto">
            <AnimatePresence mode="wait">
              {/* Studio tab */}
              {activeTab === "studio" && (
                <motion.div
                  key="studio"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  {/* Hero heading */}
                  {!isGenerating && !currentDoc && (
                    <motion.div
                      initial={{ opacity: 0, y: -20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-center py-8"
                    >
                      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 mb-4">
                        <span className="status-dot status-active" />
                        <span className="text-xs text-cyan-400 font-mono uppercase tracking-widest">AI Production Studio</span>
                      </div>
                      <h1 className="text-5xl font-black text-white mb-4 leading-tight">
                        Generate <span className="neon-text">Cinematic</span>
                        <br />Documentaries with AI
                      </h1>
                      <p className="text-slate-400 text-lg max-w-2xl mx-auto">
                        From a single theme to a full documentary. Script, images, narration, music, and MP4 — fully automated.
                      </p>
                    </motion.div>
                  )}

                  <ThemeInput
                    onGenerate={simulateGeneration}
                    isGenerating={isGenerating}
                  />

                  {/* Pipeline when generating */}
                  {(isGenerating || (currentDoc?.status === "completed")) && (
                    <PipelineView steps={steps} log={generationLog} />
                  )}

                  {/* Script preview */}
                  {currentScript && (
                    <ScriptView script={currentScript} />
                  )}

                  {/* Result */}
                  {currentDoc?.status === "completed" && (
                    <ResultPanel documentary={currentDoc} />
                  )}
                </motion.div>
              )}

              {/* Scenes tab */}
              {activeTab === "scenes" && (
                <motion.div key="scenes" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  {currentScenes.length > 0 ? (
                    <ScenesView scenes={currentScenes} />
                  ) : (
                    <EmptyState label="No scenes yet" description="Generate a documentary first" />
                  )}
                </motion.div>
              )}

              {/* Images tab */}
              {activeTab === "images" && (
                <motion.div key="images" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  {currentScenes.length > 0 ? (
                    <ImagesGrid scenes={currentScenes} />
                  ) : (
                    <EmptyState label="No images yet" description="Generate a documentary first" />
                  )}
                </motion.div>
              )}

              {/* Narration tab */}
              {activeTab === "narration" && (
                <motion.div key="narration" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <NarrationPanel scenes={currentScenes} />
                </motion.div>
              )}

              {/* Music tab */}
              {activeTab === "music" && (
                <motion.div key="music" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <MusicPanel genre={config.musicGenre} />
                </motion.div>
              )}

              {/* History tab */}
              {activeTab === "history" && (
                <motion.div key="history" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <HistoryPanel
                    documentaries={documentaries}
                    onSelect={(doc) => { setCurrentDoc(doc); setActiveTab("studio"); }}
                    onDelete={handleDelete}
                  />
                </motion.div>
              )}

              {/* Settings tab */}
              {activeTab === "settings" && (
                <motion.div key="settings" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <SettingsPanel />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  );
}

// --- Mock generators ---
function generateMockScript(theme: string, language: string): Script {
  const titles: Record<string, string> = {
    en: `CLASSIFIED: ${theme}`,
    pt: `CLASSIFICADO: ${theme}`,
    es: `CLASIFICADO: ${theme}`,
  };
  const durations: Record<string, number> = { en: 780, pt: 780, es: 780 };
  return {
    title: titles[language] || titles.en,
    hook: `In a world where secrets define power, one story stands above all others. What you are about to witness has never been told publicly — until now. The files were classified. The witnesses were silenced. But the truth always finds a way out.`,
    introduction: `The year was 2010. Deep inside a government server farm in Fort Meade, Maryland, a small team of analysts noticed something extraordinary — digital fingerprints that didn't belong to any known actor. The breach was sophisticated. Too sophisticated. This is the story of how it all began, and how it changed everything we thought we knew about ${theme}.`,
    development: `As investigators dug deeper, they uncovered a network spanning five continents. The operation had been running for years, hidden in plain sight. Every lead pointed back to a single individual — someone who had never appeared in any intelligence database. The team worked around the clock, tracing encrypted communications, decoding financial trails, and piecing together a picture that would shock even the most seasoned intelligence veterans. The deeper they looked, the more dangerous the investigation became.`,
    climax: `Then came the breakthrough. A single misplaced file, uploaded to a public server by mistake, contained coordinates. Forty-eight hours later, in a quiet suburb of Vienna, the operation reached its conclusion. What happened in those final moments has only been reconstructed from fragmentary evidence — surveillance footage, intercepted communications, and the testimony of a single eyewitness who has never been identified publicly.`,
    conclusion: `Today, the full story remains partially classified. But the implications are clear: the world operates in shadows we rarely see, shaped by decisions made in rooms we'll never enter. The people involved have moved on. Some have disappeared. Others are still watching. And somewhere, right now, another story just like this one is beginning.`,
    totalDuration: durations[language] || 780,
    language: language as any,
    scenes: [],
  };
}

function generateMockScenes(script: Script, count: number): Scene[] {
  const animations = ["zoom_in", "zoom_out", "pan_left", "pan_right", "parallax", "camera_push", "camera_orbit"] as const;
  const sceneTemplates = [
    { title: "Opening Hook", narration: script.hook.split(". ")[0] + ".", imagePrompt: "Highly stylized 3D render. Dark government building at night, dramatic neon lighting, rain, cinematic composition, 4K documentary style" },
    { title: "Intelligence Briefing", narration: "The operation began in the shadows of global intelligence.", imagePrompt: "Highly stylized 3D render. CIA intelligence briefing room, holographic maps, featureless figures in suits, ultra-realistic 3D, cinematic" },
    { title: "Digital Intrusion", narration: "Code flowed like water through firewalls that were thought impenetrable.", imagePrompt: "Highly stylized 3D render. Hacker surrounded by screens of green code, dark room, blue neon, cinematic composition, 8K" },
    { title: "Surveillance Network", narration: "Every movement was tracked. Every communication monitored.", imagePrompt: "Highly stylized 3D render. Global surveillance satellite network, Earth from orbit, data streams, cinematic epic composition" },
    { title: "The Investigation", narration: "Investigators worked through the night, piecing together the puzzle.", imagePrompt: "Highly stylized 3D render. Investigation room, evidence board, connecting strings, dramatic overhead light, featureless figures, documentary style" },
    { title: "Encrypted Communications", narration: "Messages encoded in layers of military-grade cryptography.", imagePrompt: "Highly stylized 3D render. Encrypted data streams, binary code waterfall, dark tech environment, cyan neon accents, 4K" },
    { title: "International Assets", narration: "Assets were deployed across twelve time zones simultaneously.", imagePrompt: "Highly stylized 3D render. World map with active operation markers, military assets, holographic overlay, cinematic, 8K" },
    { title: "The Breakthrough", narration: "Then, in a moment of extraordinary luck, the first real lead emerged.", imagePrompt: "Highly stylized 3D render. Analyst pointing at screen breakthrough discovery, dramatic lighting, cinematic documentary style" },
    { title: "Closing In", narration: "The net was tightening. Time was running out.", imagePrompt: "Highly stylized 3D render. Urban surveillance operation, featureless figures in tactical gear, rain-soaked streets, neon, cinematic" },
    { title: "Resolution", narration: "What happened next would change everything.", imagePrompt: "Highly stylized 3D render. Dramatic confrontation scene, government building, floodlights, cinematic epic composition, 4K" },
  ];

  const scenes: Scene[] = [];
  for (let i = 0; i < count; i++) {
    const template = sceneTemplates[i % sceneTemplates.length];
    scenes.push({
      id: i + 1,
      title: i < sceneTemplates.length ? template.title : `Scene ${i + 1}`,
      narration: i < sceneTemplates.length ? template.narration : `The story continues to unfold with remarkable precision.`,
      duration: Math.floor(Math.random() * 15) + 10,
      imagePrompt: i < sceneTemplates.length
        ? template.imagePrompt
        : `Highly stylized 3D render. Cinematic documentary scene ${i + 1}, dramatic composition, professional lighting, 4K, featureless figures`,
      animation: animations[i % animations.length],
      status: "pending",
    });
  }
  return scenes;
}

function EmptyState({ label, description }: { label: string; description: string }) {
  return (
    <div className="panel-bg rounded-2xl p-16 flex flex-col items-center justify-center text-center">
      <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-4">
        <span className="text-3xl">🎬</span>
      </div>
      <h3 className="text-lg font-bold text-slate-500">{label}</h3>
      <p className="text-sm text-slate-600 mt-1">{description}</p>
    </div>
  );
}

function NarrationPanel({ scenes }: { scenes: Scene[] }) {
  if (scenes.length === 0) return <EmptyState label="No narration yet" description="Generate a documentary first" />;
  return (
    <div className="panel-bg rounded-2xl overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-700/50">
        <h3 className="text-sm font-bold text-white">Narration Tracks</h3>
      </div>
      <div className="divide-y divide-slate-700/30">
        {scenes.map((scene, i) => (
          <div key={scene.id} className="flex items-center gap-4 px-5 py-3">
            <div className="flex gap-0.5">
              {[1,2,3,4,5,6,7,8].map((_, j) => (
                <div
                  key={j}
                  className="waveform-bar"
                  style={{ animationDelay: `${j * 0.1}s`, height: scene.status === "done" ? undefined : "4px" }}
                />
              ))}
            </div>
            <div className="flex-1">
              <div className="text-sm text-slate-300">{scene.title}</div>
              <div className="text-xs text-slate-500 mt-0.5 line-clamp-1">{scene.narration}</div>
            </div>
            <div className="text-xs text-slate-600 font-mono">{scene.duration}s</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function MusicPanel({ genre }: { genre: string }) {
  const tracks = [
    { name: "Infiltration", genre: "suspense", duration: "3:42", bpm: 80 },
    { name: "Dark Network", genre: "thriller", duration: "4:15", bpm: 95 },
    { name: "The Operation", genre: "documentary", duration: "5:30", bpm: 72 },
    { name: "Intelligence Grid", genre: "investigation", duration: "3:58", bpm: 85 },
    { name: "Revelation", genre: "epic", duration: "4:45", bpm: 110 },
  ];
  return (
    <div className="panel-bg rounded-2xl overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-700/50">
        <h3 className="text-sm font-bold text-white">Soundtrack Library</h3>
        <p className="text-xs text-slate-500 mt-0.5">Auto-selected: <span className="text-cyan-400">{genre}</span></p>
      </div>
      <div className="divide-y divide-slate-700/30">
        {tracks.map((track, i) => (
          <div key={i} className={`flex items-center gap-4 px-5 py-4 ${track.genre === genre ? "bg-cyan-500/5" : ""}`}>
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-lg ${
              track.genre === genre ? "bg-cyan-500/20" : "bg-slate-800"
            }`}>
              🎵
            </div>
            <div className="flex-1">
              <div className={`text-sm font-medium ${track.genre === genre ? "text-cyan-400" : "text-slate-300"}`}>
                {track.name}
                {track.genre === genre && <span className="ml-2 text-xs text-cyan-500">← Selected</span>}
              </div>
              <div className="text-xs text-slate-500">{track.genre} • {track.bpm} BPM</div>
            </div>
            <div className="text-xs text-slate-500 font-mono">{track.duration}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
