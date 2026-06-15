import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // AI Recommendation Endpoint
  app.post("/api/recommend", async (req, res) => {
    try {
      const { user_input } = req.body;
      
      if (!user_input) {
        return res.status(400).json({ error: "user_input is required" });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(500).json({ error: "Gemini API key is missing" });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      const prompt = `사용자가 다음과 같은 기분이나 취향을 입력했습니다: "${user_input}"
이 정보를 바탕으로 메가MGC커피(메가커피)의 실제 공식 메뉴 중에서 가장 잘 어울릴 만한 음료(또는 디저트)를 정확하게 3개 추천해 주세요. 
메뉴 이름은 실제 한국 메뉴 이름이어야 합니다 (예: 큐브라떼, 메가에이드, 딸기라떼, 퐁크러쉬, 감자빵 등).

JSON 배열 형태로 다음 속성을 포함하여 반환해 주세요:
- name: (음료나 디저트의 정확한 이름)
- reason: (추천 이유와 영양성분이나 특징, 맛에 대한 상세한 설명, 약 2~3문장)
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            description: "A list of exactly 3 recommended Mega Coffee drinks",
            items: {
              type: Type.OBJECT,
              properties: {
                name: {
                  type: Type.STRING,
                  description: "Name of the Mega Coffee drink",
                },
                reason: {
                  type: Type.STRING,
                  description: "Detailed reason for recommendation including flavor profile and why it matches the user input. Include brief nutritional note if appropriate.",
                },
              },
              required: ["name", "reason"],
            },
          },
        },
      });

      let recommendations = [];
      try {
        recommendations = JSON.parse(response.text || "[]");
      } catch (parseError) {
        console.error("Failed to parse JSON response:", response.text);
        return res.status(500).json({ error: "Invalid response from AI" });
      }

      res.json(recommendations);
    } catch (error) {
      console.error("Error generating recommendations:", error);
      res.status(500).json({ error: "Failed to generate recommendations" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Static production build serving
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server", err);
  process.exit(1);
});
