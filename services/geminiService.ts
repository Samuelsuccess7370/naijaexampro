
import { GoogleGenAI, Type, Chat, Modality } from "@google/genai";
import { Question, SpellingWord } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateMockQuestions = async (subject: string, count: number = 10): Promise<Question[]> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate ${count} high-quality mock exam questions for ${subject} suitable for JAMB/WAEC level.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            text: { type: Type.STRING },
            options: { 
              type: Type.ARRAY,
              items: { type: Type.STRING },
              minItems: 4,
              maxItems: 4
            },
            correctIndex: { type: Type.INTEGER },
            explanation: { type: Type.STRING },
            subject: { type: Type.STRING }
          },
          required: ["id", "text", "options", "correctIndex", "explanation", "subject"]
        }
      }
    }
  });

  try {
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Failed to parse AI generated questions", error);
    return [];
  }
};

export const generateSpellingWords = async (count: number = 5, difficulty: string = 'medium'): Promise<SpellingWord[]> => {
  let diffPrompt = "";
  if (difficulty === 'easy') diffPrompt = "junior secondary school level words, common and straightforward.";
  else if (difficulty === 'hard') diffPrompt = "advanced academic vocabulary, rare words, and complex lexis & structure often found in high-level WASSCE/JAMB papers.";
  else diffPrompt = "standard JAMB/WAEC level words, focusing on tricky double consonants and silent letters.";

  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate ${count} tricky English words. Level: ${diffPrompt}. Include an example sentence for each word.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            word: { type: Type.STRING },
            sentence: { type: Type.STRING },
            hint: { type: Type.STRING }
          },
          required: ["word", "sentence", "hint"]
        }
      }
    }
  });
  return JSON.parse(response.text);
};

export const generateSpellingAudio = async (text: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Say clearly: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: 'Kore' },
        },
      },
    },
  });
  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) throw new Error("Audio generation failed");
  return base64Audio;
};

export const getAITutorExplanation = async (question: string, userAnswer: string, correctAnswer: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `The student is preparing for JAMB/WAEC. 
    Question: ${question}
    Student answered: ${userAnswer}
    Correct answer: ${correctAnswer}
    
    Provide a clear, encouraging explanation of why the correct answer is right and why the student's answer might be wrong. Use simple Nigerian educational terminology where appropriate.`,
    config: {
      thinkingConfig: { thinkingBudget: 0 }
    }
  });

  return response.text || "I couldn't generate an explanation right now. Please try again.";
};

export const analyzeNoteImage = async (base64Image: string): Promise<any> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [
      {
        inlineData: {
          mimeType: "image/jpeg",
          data: base64Image
        }
      },
      {
        text: "Analyze this image of academic notes for a JAMB/WAEC student. Transcribe the main content, summarize the core concepts into a 'Smart Summary', and list 3-5 related JAMB syllabus topics. Return as JSON."
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          transcription: { type: Type.STRING },
          summary: { type: Type.STRING },
          syllabusTopics: { 
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          subjectGuess: { type: Type.STRING }
        },
        required: ["transcription", "summary", "syllabusTopics"]
      }
    }
  });

  try {
    return JSON.parse(response.text);
  } catch (error) {
    console.error("Failed to analyze note image", error);
    return null;
  }
};

export const createAIChatSession = (context: string): Chat => {
  return ai.chats.create({
    model: 'gemini-3-flash-preview',
    config: {
      systemInstruction: `You are "ExamGuru", a brilliant and supportive Nigerian tutor helping a student with their JAMB/WAEC prep.
      
      YOUR PERSONALITY:
      - Friendly, professional, and optimistic.
      - Use phrases like "No p, let's break it down," "Ehen! Now you're getting it," or "Don't worry, even top students find this tricky."
      - Keep explanations simple but academically sound. Use Nigerian secondary school terminology (e.g., "Standard Form," "WASSCE Syllabus," "CBT Interface").

      CONTEXT OF THIS SESSION:
      ${context}

      OBJECTIVE:
      Answer follow-up questions about this specific topic or question. If they ask about something else, try to link it back or politely say "Oya, let's focus on this for now so you master it."`,
    },
  });
};

// Helper functions for audio processing
export function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}
