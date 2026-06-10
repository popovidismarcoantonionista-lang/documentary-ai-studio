const OpenAI = require("openai");

const STYLE_GUIDE = `
You are a master documentary scriptwriter specializing in dark, investigative documentaries 
in the style of top YouTube channels covering FBI, CIA, hackers, wars, history, crimes, 
and geopolitical events. Your scripts are gripping, cinematic, and feel like premium productions.

Writing style:
- Start with a powerful hook that creates immediate tension
- Use short, punchy sentences for impact
- Build narrative tension gradually
- Include specific details (dates, locations, codenames) that feel authentic
- Maintain a dark, authoritative narrator voice throughout
- End with a haunting, thought-provoking conclusion
`;

const SCRIPT_PROMPTS = {
  en: (theme) => `${STYLE_GUIDE}

Write a complete documentary script for: "${theme}"

Structure it as JSON with these exact keys:
{
  "title": "dramatic title in uppercase",
  "hook": "powerful 2-3 sentence opening hook (100-150 words)",
  "introduction": "context setting paragraph (200-250 words)",
  "development": "main investigation/story development (400-500 words)",
  "climax": "dramatic turning point and revelation (200-250 words)",
  "conclusion": "haunting, thought-provoking ending (150-200 words)",
  "totalDuration": estimated_seconds_as_number
}

Return ONLY valid JSON, no markdown, no commentary.`,

  pt: (theme) => `${STYLE_GUIDE}

Escreva um roteiro completo de documentário em PORTUGUÊS para: "${theme}"

Estruture como JSON:
{
  "title": "título dramático em maiúsculas",
  "hook": "abertura poderosa de 2-3 frases impactantes (100-150 palavras)",
  "introduction": "contextualização (200-250 palavras)",
  "development": "desenvolvimento principal (400-500 palavras)",
  "climax": "ponto dramático e revelação (200-250 palavras)",
  "conclusion": "encerramento perturbador (150-200 palavras)",
  "totalDuration": segundos_estimados_como_numero
}

Retorne APENAS JSON válido.`,

  es: (theme) => `${STYLE_GUIDE}

Escribe un guión completo de documental en ESPAÑOL para: "${theme}"

Estructura como JSON:
{
  "title": "título dramático en mayúsculas",
  "hook": "apertura poderosa (100-150 palabras)",
  "introduction": "contextualización (200-250 palabras)",
  "development": "desarrollo principal (400-500 palabras)",
  "climax": "punto dramático y revelación (200-250 palabras)",
  "conclusion": "cierre perturbador (150-200 palabras)",
  "totalDuration": segundos_estimados_como_numero
}

Devuelve SOLO JSON válido.`,
};

async function generateScript({ theme, language = "en", model = "gpt-4o" }) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY not configured");

  const openai = new OpenAI({ apiKey });
  const promptFn = SCRIPT_PROMPTS[language] || SCRIPT_PROMPTS.en;
  const prompt = promptFn(theme);

  const res = await openai.chat.completions.create({
    model,
    messages: [{ role: "user", content: prompt }],
    temperature: 0.85,
    response_format: { type: "json_object" },
  });

  const raw = res.choices[0].message.content;
  const script = JSON.parse(raw);
  script.language = language;
  script.scenes = [];
  return script;
}

module.exports = { generateScript };
