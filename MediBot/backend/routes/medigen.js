const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs');
const pdfParse = require('pdf-parse');
const axios = require('axios');
const Report = require('../models/Report');
const { log } = require('console');


const upload = multer({ dest: 'uploads/', limits: { fileSize: 10 * 1024 * 1024 } });

router.post('/', upload.array('reports'), async (req, res) => {
    const files = req.files || [];

    // Accept either "query" or "queries"
    let queries = req.body.queries || req.body.query || [];

    // Convert single string to array
    if (typeof queries === 'string') queries = [queries];

    const results = [];

    try {
        const getSummary = async (text) => {

            console.log(process.env.OPENAI_API_KEY)
            const response = await axios.post(
                'https://api.openai.com/v1/chat/completions',
                {
                       model: "gpt-4o-mini",
                    messages: [{ role: 'user', content: `Summarize this medical text:\n${text}` }],
                    temperature: 0.5
                },
                { headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}`, 'Content-Type': 'application/json' } }
            );
            return response.data.choices[0].message.content;
        };

        // File Processing
        for (const file of files) {
            let text = "";
            const ext = file.originalname.split('.').pop().toLowerCase();

            try {
                if (ext === 'txt') text = fs.readFileSync(file.path, 'utf8');
                else if (ext === 'pdf') text = (await pdfParse(fs.readFileSync(file.path))).text;
                else throw new Error('Unsupported file format');

                const summary = await getSummary(text);

                const report = new Report({ filename: file.originalname, summary });
                await report.save();

                results.push({ filename: file.originalname, summary });
            } catch (err) {
                results.push({ filename: file.originalname, error: err.message });
            } finally {
                if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
            }
        }

        // Query Processing (from text input)
        for (const query of queries) {
            if (!query.trim()) continue;
            try {
                const summary = await getSummary(query);
                results.push({ query, summary });
            } catch (err) {
                results.push({ query, error: err.message });
            }
        }

        if (results.length === 0)
            return res.status(400).json({ error: "No valid files or queries provided." });

        res.json({ results });

    } catch (err) {
        console.error("MediGen Error:", err.response?.data || err.message);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

module.exports = router;
