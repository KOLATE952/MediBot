const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs');
const OpenAI = require('openai');

const upload = multer({ dest: 'uploads/' });

const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

router.post('/', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: "No image uploaded" });
        }

        // Convert image -> Base64
        const base64 = fs.readFileSync(req.file.path, "base64");

        const response = await client.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                {
                    role: "user",
                    content: [
                        { 
                            type: "text",
                            text: "Analyze this medical image and give a short diagnosis." 
                        },
                        {
                            type: "image_url",
                            image_url: { 
                                url: `data:image/jpeg;base64,${base64}`
                            }
                        }
                    ]
                }
            ]
        });

        const caption = response.choices[0].message.content;

        // Delete file
        fs.unlinkSync(req.file.path);

        res.json({ caption });

    } catch (err) {
        console.error("Vision Error:", err);
        res.status(500).json({ error: "Server Error" });
    }
});

module.exports = router;
