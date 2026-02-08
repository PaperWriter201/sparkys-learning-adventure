
import { GoogleGenAI, Type } from "@google/genai";
import { Grade, Subject, QuizQuestion, AssessmentQuestion } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getAITutorResponse = async (query: string, grade: Grade) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: query,
      config: {
        systemInstruction: `You are Sparky, a friendly and energetic AI tutor for elementary kids. Your tone is encouraging, uses emojis, and keeps explanations very simple. You are talking to a student in grade ${grade}. Always keep it safe and educational.`,
        temperature: 0.7,
      },
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Oops! Sparky's brain had a little glitch. Can you try asking that again?";
  }
};

export const generateLessonContent = async (subject: Subject, grade: Grade, topic: string) => {
  const schema = {
    type: Type.OBJECT,
    properties: {
      lessonText: { type: Type.STRING, description: "A simple, engaging explanation of the topic for a child." },
      funFact: { type: Type.STRING, description: "A cool surprising fact about the topic." },
      quiz: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            options: { type: Type.ARRAY, items: { type: Type.STRING } },
            correctAnswer: { type: Type.STRING },
            explanation: { type: Type.STRING }
          },
          required: ["question", "options", "correctAnswer", "explanation"]
        }
      }
    },
    required: ["lessonText", "funFact", "quiz"]
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Create a short lesson and a 3-question quiz for a Grade ${grade} student about ${subject}: ${topic}.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    });
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini Lesson Error:", error);
    return null;
  }
};

export const generateAssessmentQuestions = async (subject: Subject, grade: Grade): Promise<AssessmentQuestion[] | null> => {
  const schema = {
    type: Type.OBJECT,
    properties: {
      questions: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            options: { type: Type.ARRAY, items: { type: Type.STRING } },
            correctAnswer: { type: Type.STRING },
            explanation: { type: Type.STRING },
            gradeLevel: { type: Type.NUMBER, description: "The grade level (1-5) this question is designed for." }
          },
          required: ["question", "options", "correctAnswer", "explanation", "gradeLevel"]
        }
      }
    },
    required: ["questions"]
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Create a 10-question diagnostic assessment for an elementary student in ${subject}. The student says they are in Grade ${grade}.

Include 2 questions per grade level (Grades 1-5), covering key ${subject} concepts for each grade. Order them from Grade 1 (easiest) to Grade 5 (hardest).

Each question should have exactly 4 multiple choice options. Make them fun and kid-friendly!`,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    });
    const data = JSON.parse(response.text);
    return data.questions as AssessmentQuestion[];
  } catch (error) {
    console.error("Gemini Assessment Error:", error);
    return null;
  }
};

export const generateLearningPlan = async (
  subject: Subject,
  grade: Grade,
  score: number,
  totalQuestions: number,
  gradeScores: Record<number, { correct: number; total: number }>
): Promise<{ recommendedGrade: Grade; message: string; topics: string[] } | null> => {
  const schema = {
    type: Type.OBJECT,
    properties: {
      recommendedGrade: { type: Type.NUMBER, description: "The recommended grade level (1-5) for this student." },
      message: { type: Type.STRING, description: "A friendly, encouraging message for the student about their results." },
      topics: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
        description: "A list of 3-5 recommended topics to focus on."
      }
    },
    required: ["recommendedGrade", "message", "topics"]
  };

  const scoreBreakdown = Object.entries(gradeScores)
    .map(([g, s]) => `Grade ${g}: ${s.correct}/${s.total} correct`)
    .join(', ');

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `A student who says they're in Grade ${grade} just took a ${subject} diagnostic assessment.

Overall score: ${score}/${totalQuestions}
Score by grade level: ${scoreBreakdown}

Based on these results, recommend a grade level (1-5) for their ${subject} learning plan. Consider where they got most questions right — that's their comfort zone. The recommended grade should challenge them slightly above their comfort zone.

Also provide a friendly, encouraging message (2-3 sentences) and 3-5 specific ${subject} topics they should focus on.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    });
    const data = JSON.parse(response.text);
    return {
      recommendedGrade: Math.min(5, Math.max(1, data.recommendedGrade)) as Grade,
      message: data.message,
      topics: data.topics,
    };
  } catch (error) {
    console.error("Gemini Learning Plan Error:", error);
    return null;
  }
};
