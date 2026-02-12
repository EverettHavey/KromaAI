import express from 'express';
import { GoogleGenAI } from "@google/genai";
import 'dotenv/config';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(express.json({ limit: '20mb' }));
// Connects to the public folder located one level up from /src
app.use(express.static(path.join(__dirname, '../public')));

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// Vision & Chat Endpoint
app.post('/api/analyze', async (req, res) => {
    try {
        const { prompt, imageBase64 } = req.body;
        // Using the ultra-fast 2026 Flash model
        const response = await ai.models.generateContent({
            model: "gemini-2.0-flash",
            contents: imageBase64 
                ? [{ text: prompt }, { inlineData: { data: imageBase64, mimeType: "image/png" } }]
                : [{ text: prompt }]
        });
        res.json({ text: response.text });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Image Generation Endpoint
app.post('/api/generate', async (req, res) => {
    try {
        const response = await ai.models.generateContent({
            model: "imagen-3.0-generate",
            contents: [{ text: req.body.prompt }]
        });
        const img = response.candidates[0].content.parts[0].inlineData.data;
        res.json({ image: img });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.listen(3000, () => console.log('🚀 KromaAI: http://localhost:3000'));