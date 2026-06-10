const OpenAI = require("openai");
const axios = require("axios");
const path = require("path");
const fs = require("fs");
const { v4: uuidv4 } = require("uuid");

const CINEMATIC_PREFIX = `
Ultra-realistic cinematic photography. 
Movie quality production. 
Professional lighting setup. 
Dramatic shadows and highlights. 
Anamorphic lens flare. 
Film grain texture. 
Dark atmospheric mood. 
High contrast ratio. 
Inspired by Christopher Nolan and Denis Villeneuve cinematography.
`.trim();

async function generateImage({ prompt, sceneId, imageModel = "flux" }) {
  const enhancedPrompt = `${CINEMATIC_PREFIX} ${prompt}`;

  // Try different providers based on model selection
  if (imageModel === "dalle3") {
    return await generateWithDallE3(enhancedPrompt, sceneId);
  } else if (imageModel === "flux") {
    return await generateWithFlux(enhancedPrompt, sceneId);
  } else {
    // Default fallback
    return await generateWithDallE3(enhancedPrompt, sceneId);
  }
}

async function generateWithDallE3(prompt, sceneId) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY not configured");

  const openai = new OpenAI({ apiKey });

  // Truncate prompt if too long
  const truncated = prompt.length > 3800 ? prompt.substring(0, 3800) : prompt;

  const res = await openai.images.generate({
    model: "dall-e-3",
    prompt: truncated,
    n: 1,
    size: "1792x1024",
    quality: "hd",
    style: "vivid",
  });

  const url = res.data[0].url;
  return { url, sceneId };
}

async function generateWithFlux(prompt, sceneId) {
  const apiKey = process.env.FLUX_API_KEY || process.env.FAL_KEY;
  if (!apiKey) {
    // Fallback to DALL-E if no FLUX key
    return await generateWithDallE3(prompt, sceneId);
  }

  try {
    const res = await axios.post(
      "https://fal.run/fal-ai/flux/schnell",
      {
        prompt,
        image_size: "landscape_16_9",
        num_images: 1,
        output_format: "jpeg",
      },
      {
        headers: {
          Authorization: `Key ${apiKey}`,
          "Content-Type": "application/json",
        },
        timeout: 60000,
      }
    );
    const url = res.data.images[0].url;
    return { url, sceneId };
  } catch (e) {
    console.error("FLUX error, falling back to DALL-E:", e.message);
    return await generateWithDallE3(prompt, sceneId);
  }
}

async function generateBatch({ scenes, imageModel }) {
  const results = [];
  for (const scene of scenes) {
    try {
      const result = await generateImage({
        prompt: scene.imagePrompt,
        sceneId: scene.id,
        imageModel,
      });
      results.push({ ...scene, imageUrl: result.url, status: "done" });
    } catch (e) {
      results.push({ ...scene, status: "error", error: e.message });
    }
    // Small delay to avoid rate limiting
    await new Promise(r => setTimeout(r, 500));
  }
  return results;
}

module.exports = { generateImage, generateBatch };
