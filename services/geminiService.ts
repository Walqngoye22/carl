
import { GoogleGenAI, Type } from "@google/genai";
import { AIAnalysisResult, Sentiment } from "../types";

// Always use the required initialization format for GoogleGenAI
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeReview = async (comment: string): Promise<AIAnalysisResult> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Analyse le commentaire suivant d'un client sur un restaurant au Gabon : "${comment}"`,
      config: {
        systemInstruction: `Tu es un expert en analyse de satisfaction client. 
        Ton rôle est de :
        1. Détecter le sentiment (positive, neutral, negative).
        2. Attribuer une note automatique de 1 à 5 basée UNIQUEMENT sur le texte (pas d'input utilisateur).
        3. Identifier les thèmes (accueil, propreté, attente, cuisine, prix).
        4. Reformuler les avis agressifs en critiques constructives et polies.
        5. Détecter si le contenu est haineux ou inapproprié.
        Format de sortie attendu : JSON.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sentiment: { type: Type.STRING, description: "positive, neutral, or negative" },
            rating: { type: Type.NUMBER, description: "Score from 1 to 5" },
            themes: { type: Type.ARRAY, items: { type: Type.STRING } },
            constructiveComment: { type: Type.STRING, description: "Constructive version of the review" },
            isHarmful: { type: Type.BOOLEAN, description: "True if contains hate speech or insults" }
          },
          required: ["sentiment", "rating", "themes", "constructiveComment", "isHarmful"]
        }
      }
    });

    const result = JSON.parse(response.text || '{}');
    return {
      sentiment: result.sentiment as Sentiment,
      rating: Math.round(result.rating),
      themes: result.themes,
      constructiveComment: result.constructiveComment,
      isHarmful: result.isHarmful
    };
  } catch (error) {
    console.error("Gemini analysis error:", error);
    // Fallback
    return {
      sentiment: Sentiment.NEUTRAL,
      rating: 3,
      themes: [],
      constructiveComment: comment,
      isHarmful: false
    };
  }
};

export const generateRestaurantSummary = async (reviews: string[]): Promise<{ summary: string; strengths: string[]; improvements: string[] }> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Fais une synthèse de ces avis clients pour un restaurant au Gabon : ${reviews.join(' | ')}`,
      config: {
        systemInstruction: `Génère un résumé global, les points forts les plus cités, et les axes d'amélioration. Format JSON.`,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            improvements: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["summary", "strengths", "improvements"]
        }
      }
    });
    return JSON.parse(response.text || '{}');
  } catch (error) {
    return { summary: "Synthèse en cours...", strengths: [], improvements: [] };
  }
};
