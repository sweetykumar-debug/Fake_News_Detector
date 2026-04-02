import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface AnalysisResult {
  isFake: boolean;
  confidence: number;
  explanation: string;
  credibilityScore: number;
  keywords: string[];
}

export async function analyzeNews(text: string): Promise<AnalysisResult> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze the following news text for authenticity. Provide a structured JSON response.
    
    News Text: "${text}"
    
    Response Format:
    {
      "isFake": boolean,
      "confidence": number (0-100),
      "explanation": string (brief reasoning),
      "credibilityScore": number (0-100, where 100 is highly credible),
      "keywords": string[] (key terms from the text)
    }`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          isFake: { type: Type.BOOLEAN },
          confidence: { type: Type.NUMBER },
          explanation: { type: Type.STRING },
          credibilityScore: { type: Type.NUMBER },
          keywords: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["isFake", "confidence", "explanation", "credibilityScore", "keywords"]
      }
    }
  });

  try {
    const result = JSON.parse(response.text || "{}");
    return result as AnalysisResult;
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    throw new Error("Failed to analyze news content.");
  }
}
