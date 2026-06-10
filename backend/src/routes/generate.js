const express = require("express");
const router = express.Router();
const { generateScript } = require("../services/scriptService");
const { generateScenes } = require("../services/sceneService");
const { generateImage, generateBatch } = require("../services/imageService");

// POST /api/generate/script
router.post("/script", async (req, res) => {
  try {
    const { theme, language = "en", model = "gpt-4o" } = req.body;
    if (!theme) return res.status(400).json({ error: "theme is required" });
    const script = await generateScript({ theme, language, model });
    res.json(script);
  } catch (e) {
    console.error("Script error:", e);
    res.status(500).json({ error: e.message });
  }
});

// POST /api/generate/scenes
router.post("/scenes", async (req, res) => {
  try {
    const { script, sceneCount = 20 } = req.body;
    if (!script) return res.status(400).json({ error: "script is required" });
    const scenes = await generateScenes({ script, sceneCount });
    res.json(scenes);
  } catch (e) {
    console.error("Scenes error:", e);
    res.status(500).json({ error: e.message });
  }
});

// POST /api/generate/image
router.post("/image", async (req, res) => {
  try {
    const { prompt, sceneId, imageModel = "flux" } = req.body;
    if (!prompt) return res.status(400).json({ error: "prompt is required" });
    const result = await generateImage({ prompt, sceneId, imageModel });
    res.json(result);
  } catch (e) {
    console.error("Image error:", e);
    res.status(500).json({ error: e.message });
  }
});

// POST /api/generate/images-batch
router.post("/images-batch", async (req, res) => {
  try {
    const { scenes, imageModel = "flux" } = req.body;
    if (!scenes?.length) return res.status(400).json({ error: "scenes required" });
    const results = await generateBatch({ scenes, imageModel });
    res.json(results);
  } catch (e) {
    console.error("Batch images error:", e);
    res.status(500).json({ error: e.message });
  }
});

// POST /api/generate/narration
router.post("/narration", async (req, res) => {
  try {
    const { text, provider = "openai", sceneId } = req.body;
    // TTS integration placeholder
    res.json({ url: null, sceneId, provider, status: "queued" });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// POST /api/generate/thumbnail
router.post("/thumbnail", async (req, res) => {
  try {
    const { scene, title } = req.body;
    const prompt = `YouTube documentary thumbnail. Dark cinematic style. Title: "${title}". ${scene?.imagePrompt || ""}. Ultra high quality. Dramatic lighting. Professional design.`;
    const result = await generateImage({ prompt, sceneId: 0, imageModel: "dalle3" });
    res.json(result);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
