import RFP from "../models/RFP.js";
import { generateText } from "../config/gemini.js";
import { sendMail } from "../services/mailService.js";

function extractJSON(text) {
  const cleaned = text.replace(/```json|```/g, "").trim();
  const match = cleaned.match(/\{[\s\S]*\}/);

  if (!match) {
    throw new Error("No JSON object found in Gemini response");
  }

  return JSON.parse(match[0]);
}

export const generateAndSaveRFP = async (req, res) => {
  try {
    if (!req.body) {
      return res.status(400).json({ message: "Request body missing" });
    }

    const { prompt, email } = req.body;

    if (!prompt) {
      return res.status(400).json({ message: "Prompt is required" });
    }

    if (!email || !email.includes("@")) {
      return res.status(400).json({ message: "Valid email is required" });
    }

    const aiPrompt = `
You are a JSON generator.

Return ONLY a valid JSON object.
Do NOT include explanations, markdown, or extra text.

Schema:
{
  "title": string,
  "items": [{ "name": string, "quantity": number, "specs": string }],
  "budget": number,
  "deadlineDays": number
}

Input:
"${prompt}"
`;

    const text = await generateText(aiPrompt);

    console.log("===== GEMINI RAW OUTPUT =====");
    console.log(text);
    console.log("===== END =====");

    const json = extractJSON(text);

    const newRFP = await RFP.create({
      ...json,
      rawPrompt: prompt,
    });

    sendMail({
      to: email,
      subject: "RFP Generated",
      text: `Your RFP "${json.title}" has been generated.`,
    }).catch(console.error);

    res.status(201).json(newRFP);
  } catch (err) {
    console.error("RFP Error:", err);
    res.status(500).json({ message: "Failed to generate RFP" });
  }
};
