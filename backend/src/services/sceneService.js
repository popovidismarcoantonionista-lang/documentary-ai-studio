const OpenAI = require("openai");

const CINEMATIC_STYLES = [
  "Highly stylized 3D render. Featureless human figure. No facial features. Smooth reflective white material. Ultra-realistic 3D rendering. Cinematic composition. Professional lighting. Movie quality. 4K. 8K. Documentary style.",
  "Aerial drone shot over dark urban landscape at night. Rain-soaked streets reflecting neon lights. Cinematic. 4K.",
  "Underground server room with glowing racks of servers. Blue and green neon lighting. Deep shadows. Ultra-realistic. Cinematic.",
  "Top-secret intelligence briefing room. Holographic world map. Featureless figures in suits. Dark atmosphere. Professional lighting. 8K.",
  "Satellite imagery perspective. Earth from low orbit. Data streams and grid overlays. Cinematic space composition.",
  "Encrypted data visualization. Binary code waterfall. Dark background. Cyan and electric blue. Cinematic depth of field.",
  "Military command center. Multiple screens showing global operations. Dramatic overhead lighting. Cinematic documentary.",
  "Abandoned warehouse. Single spotlight. Featureless figure in shadows. Atmospheric fog. Noir aesthetic. Ultra-realistic.",
  "Government building facade at night. Dramatic storm clouds. Rain. Security floodlights. Epic cinematic composition.",
  "Wanted board with photographs and connecting strings. Investigation room. Single hanging bulb. Dark and moody.",
];

const ANIMATION_TYPES = [
  "zoom_in", "zoom_out", "pan_left", "pan_right", 
  "parallax", "camera_push", "camera_orbit"
];

async function generateScenes({ script, sceneCount = 20 }) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return generateMockScenes(script, sceneCount);

  const openai = new OpenAI({ apiKey });

  const prompt = `You are a film director breaking a documentary script into cinematic scenes.

Script Title: ${script.title}
Full Script:
Hook: ${script.hook}
Introduction: ${script.introduction}
Development: ${script.development}
Climax: ${script.climax}
Conclusion: ${script.conclusion}

Divide this script into exactly ${sceneCount} scenes. Each scene should have:
1. A short descriptive title
2. The narration text (a portion of the script)
3. Duration in seconds (8-20 seconds each)
4. A detailed cinematic image prompt in this style: "Highly stylized 3D render. [scene description]. Featureless human figure. No facial features. Smooth material. Ultra-realistic. Cinematic composition. 4K. 8K. Documentary style. [specific location/action details]"
5. Animation type (one of: zoom_in, zoom_out, pan_left, pan_right, parallax, camera_push, camera_orbit)

Return as JSON array:
[{
  "id": 1,
  "title": "Scene Title",
  "narration": "narration text",
  "duration": 12,
  "imagePrompt": "detailed cinematic prompt",
  "animation": "zoom_in",
  "status": "pending"
}]

Return ONLY valid JSON array.`;

  try {
    const res = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      response_format: { type: "json_object" },
    });

    const raw = res.choices[0].message.content;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : parsed.scenes || generateMockScenes(script, sceneCount);
  } catch (e) {
    console.error("Scene generation error:", e);
    return generateMockScenes(script, sceneCount);
  }
}

function generateMockScenes(script, count) {
  const segments = [
    { title: "Opening Hook", text: script.hook },
    { title: "Introduction", text: script.introduction },
    { title: "Development Part 1", text: script.development.substring(0, script.development.length / 2) },
    { title: "Development Part 2", text: script.development.substring(script.development.length / 2) },
    { title: "Climax", text: script.climax },
    { title: "Conclusion", text: script.conclusion },
  ];

  const scenes = [];
  for (let i = 0; i < count; i++) {
    const seg = segments[Math.floor(i / (count / segments.length))] || segments[segments.length - 1];
    const words = seg.text.split(" ");
    const chunkSize = Math.ceil(words.length / Math.ceil(count / segments.length));
    const start = (i % Math.ceil(count / segments.length)) * chunkSize;
    const narration = words.slice(start, start + chunkSize).join(" ") || seg.text.split(".")[0] + ".";

    scenes.push({
      id: i + 1,
      title: i < segments.length ? segments[i].title : `Scene ${i + 1}`,
      narration,
      duration: Math.floor(Math.random() * 8) + 10,
      imagePrompt: `${CINEMATIC_STYLES[i % CINEMATIC_STYLES.length]} Scene context: ${narration.substring(0, 80)}`,
      animation: ANIMATION_TYPES[i % ANIMATION_TYPES.length],
      status: "pending",
    });
  }
  return scenes;
}

module.exports = { generateScenes };
