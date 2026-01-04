const express = require('express');
const router = express.Router();
const OpenAI = require('openai');
require('dotenv').config();

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// Delay function
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Max retries for rate-limit
const MAX_RETRIES = 3;
const RETRY_DELAY = 15000; // 5 seconds

router.post('/', async (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: 'Message is required' });

  let attempt = 0;

  while (attempt < MAX_RETRIES) {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: message }],
        temperature: 0.5,
        max_tokens: 200,
      });

      const reply = response?.choices?.[0]?.message?.content;

      if (!reply) {
        return res.status(500).json({ error: "No response from OpenAI" });
      }

      return res.json({ reply });

    } catch (err) {
      const status = err?.response?.status;

      if (status === 429) {
        attempt++;
        console.warn(`Rate limit hit. Retry attempt ${attempt} in ${RETRY_DELAY/1000}s`);
        await delay(RETRY_DELAY);
      } else {
        console.error("CareChat Error:", err?.response?.data || err.message);
        return res.status(500).json({ error: "Server error. Please try again later." });
      }
    }
  }

  // Max retries reached
  res.status(429).json({ error: "Too many requests. Please wait and try again later." });
});

module.exports = router;
