import { GoogleGenAI, Type } from "@google/genai";
import { Question } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateQuestions = async (count: number): Promise<Question[]> => {
  const prompt = `
    Generate ${count} unique multiple-choice questions based strictly on NCERT Biology textbooks for Class 11 and 12.
    Focus on high-yield topics like Genetics, Plant Physiology, Human Physiology, and Ecology.
    Ensure the questions are challenging but fair for a high school student.
    Provide exactly 4 options per question.
    The correct answer must be one of the options verbatim.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              questionText: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Exactly 4 options"
              },
              correctAnswer: { type: Type.STRING, description: "Must match one of the options exactly" },
              explanation: { type: Type.STRING }
            },
            required: ["questionText", "options", "correctAnswer"]
          }
        }
      }
    });

    const rawData = JSON.parse(response.text || "[]");
    
    // Sanitize and add IDs
    return rawData.map((q: any, index: number) => ({
      id: `q-${Date.now()}-${index}`,
      questionText: q.questionText,
      options: q.options,
      correctAnswer: q.correctAnswer,
      explanation: q.explanation
    }));

  } catch (error) {
    console.error("Failed to generate questions:", error);
    // Fallback question in case of total API failure to prevent app crash
    return [
      {
        id: 'fallback-1',
        questionText: "Which organelle is known as the powerhouse of the cell?",
        options: ["Nucleus", "Mitochondria", "Ribosome", "Golgi Apparatus"],
        correctAnswer: "Mitochondria",
        explanation: "Mitochondria generate most of the chemical energy needed to power the cell's biochemical reactions."
      }
    ];
  }
};