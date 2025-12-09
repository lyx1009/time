import { GoogleGenAI, Type } from "@google/genai";
import { AIPlanResponse, Priority } from "../types";

const apiKey = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey });

export const generateProjectPlan = async (goal: string, startDate: string): Promise<AIPlanResponse | null> => {
  if (!apiKey) {
    console.error("API Key is missing");
    return null;
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Create a detailed project plan for the following goal: "${goal}". 
      Break it down into 5-10 specific, actionable tasks. 
      Assume the project starts on ${startDate}.
      Return the result in JSON format only.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            projectName: { type: Type.STRING },
            tasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  durationDays: { type: Type.INTEGER },
                  priority: { type: Type.STRING, enum: ["LOW", "MEDIUM", "HIGH", "URGENT"] }
                }
              }
            }
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as AIPlanResponse;
    }
    return null;

  } catch (error) {
    console.error("Error generating plan:", error);
    return null;
  }
};