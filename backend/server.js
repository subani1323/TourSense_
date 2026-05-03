import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { VertexAI } from "@google-cloud/vertexai";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const vertexAI = new VertexAI({
  project: process.env.GOOGLE_CLOUD_PROJECT,
  location: process.env.GOOGLE_CLOUD_LOCATION || "us-central1",
});

// gemini-1.5-flash is retired on Vertex AI and returns 404; use a current GA id.
const model = vertexAI.getGenerativeModel({
  model: process.env.VERTEX_GEMINI_MODEL || "gemini-2.5-flash",
});

app.post("/api/gemini", async (req, res) => {
  try {
    const { prompt } = req.body;

    const result = await model.generateContent({
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }],
        },
      ],
    });

    const text =
      result.response.candidates?.[0]?.content?.parts?.[0]?.text || "";

    res.json({ text });
  } catch (error) {
    console.error("Gemini Error:", error);
    res.status(500).json({ error: error.message });
  }
});

app.listen(process.env.PORT || 5001, () => {
  console.log("✅ Backend running on http://localhost:5001");
});