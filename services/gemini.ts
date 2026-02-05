
import { GoogleGenAI } from "@google/genai";
import { PaperProgress, Subject, Mistake } from "../types";

export const getAIStudyAdvice = async (
  subject: Subject, 
  progress: PaperProgress[]
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const completedPapers = progress.filter(p => p.status === 'Completed');
  const allMistakes: Mistake[] = completedPapers.flatMap(p => p.mistakes || []);
  
  const mistakeSummary = allMistakes.reduce((acc: Record<string, number>, m) => {
    acc[m.category] = (acc[m.category] || 0) + 1;
    return acc;
  }, {});

  const prompt = `
    Subject: ${subject.name} (${subject.level})
    Papers completed: ${completedPapers.length}
    
    Mistake Categories distribution:
    ${JSON.stringify(mistakeSummary)}

    Recent specific mistakes:
    ${allMistakes.slice(-10).map(m => `- [${m.category}] ${m.description}`).join('\n')}

    Provide a concise (3-4 bullet points) study strategy. 
    Analyze the mistake patterns. If they are mostly "Silly Errors", suggest focus techniques. 
    If they are "Conceptual Gaps", suggest topical revision.
    Keep it encouraging and actionable.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 }
      }
    });

    return response.text || "Keep tracking your mistakes to see patterns!";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "AI analysis unavailable. Review your mistake categories manually.";
  }
};
