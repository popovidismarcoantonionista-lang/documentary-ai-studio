require("dotenv").config();
const express = require("express");
const cors = require("cors");
const generateRoutes = require("./routes/generate");

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: [
    "http://localhost:3000",
    "https://*.vercel.app",
    process.env.FRONTEND_URL,
  ].filter(Boolean),
  credentials: true,
}));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "operational",
    version: "2.0.0",
    services: {
      openai: !!process.env.OPENAI_API_KEY,
      elevenlabs: !!process.env.ELEVENLABS_API_KEY,
      flux: !!process.env.FLUX_API_KEY,
      supabase: !!process.env.SUPABASE_URL,
      redis: !!process.env.REDIS_URL,
    },
    timestamp: new Date().toISOString(),
  });
});

// Routes
app.use("/api/generate", generateRoutes);

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message || "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`\n🎬 Documentary AI Studio Backend`);
  console.log(`   Running on port ${PORT}`);
  console.log(`   OpenAI: ${process.env.OPENAI_API_KEY ? "✓" : "✗ missing"}`);
  console.log(`   FLUX:   ${process.env.FLUX_API_KEY ? "✓" : "✗ (will use DALL-E)"}`);
  console.log(`   Redis:  ${process.env.REDIS_URL ? "✓" : "✗ (queue disabled)"}\n`);
});

module.exports = app;
