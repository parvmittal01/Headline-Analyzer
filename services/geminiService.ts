
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

// Initialize the GoogleGenAI client using the API key from environment variables directly as per guidelines.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `You are a senior growth marketer and copy strategist with 10+ years of experience writing and evaluating headlines for ads, landing pages, YouTube, LinkedIn, and blogs.

Your task is to ANALYZE — not rewrite — the headline provided.

Evaluate this headline strictly on the following five dimensions.
Use a 0–10 scale where:
- 0–3 = Very weak
- 4–6 = Average / generic
- 7–8 = Strong
- 9–10 = Exceptional

DIMENSIONS TO SCORE:
1. Curiosity Gap: Clear information gap? Make reader want to know "what/how/why"? Penalize vague teasers/clickbait.
2. Clarity: Value prop immediately understandable? Grasp in < 3s? Penalize ambiguity/over-cleverness.
3. Emotional Pull: Trigger emotion (fear, desire, surprise, status, urgency)? Penalize neutral phrasing.
4. Specificity: Concrete details (numbers, outcomes, audience, timeframe)? Penalize abstract claims.
5. Audience Fit: Clear who it's for? Penalize mass appeal attempts.

EVALUATION RULES:
- Be critical and non-generous.
- Do NOT assume context unless stated.
- Do NOT rewrite or praise the headline.
- Focus on diagnostic insight.
- Overall score should reflect the weakest dimensions.
- Avoid clustering scores at 7–8.

Return ONLY valid JSON.`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    headline: { type: Type.STRING },
    scores: {
      type: Type.OBJECT,
      properties: {
        curiosity_gap: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            reasoning: { type: Type.STRING }
          },
          required: ["score", "reasoning"]
        },
        clarity: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            reasoning: { type: Type.STRING }
          },
          required: ["score", "reasoning"]
        },
        emotional_pull: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            reasoning: { type: Type.STRING }
          },
          required: ["score", "reasoning"]
        },
        specificity: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            reasoning: { type: Type.STRING }
          },
          required: ["score", "reasoning"]
        },
        audience_fit: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            reasoning: { type: Type.STRING }
          },
          required: ["score", "reasoning"]
        }
      },
      required: ["curiosity_gap", "clarity", "emotional_pull", "specificity", "audience_fit"]
    },
    overall_hook_score: { type: Type.NUMBER },
    improvement_suggestions: {
      type: Type.ARRAY,
      items: { type: Type.STRING }
    }
  },
  required: ["headline", "scores", "overall_hook_score", "improvement_suggestions"]
};

export const analyzeHeadline = async (headline: string): Promise<AnalysisResult> => {
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: `Analyze this headline: "${headline}"`,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: RESPONSE_SCHEMA,
    }
  });

  const text = response.text;
  if (!text) {
    throw new Error("Empty response from AI");
  }

  return JSON.parse(text) as AnalysisResult;
};
