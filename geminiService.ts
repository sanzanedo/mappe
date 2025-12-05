import { GoogleGenAI, Modality, Type, GenerateContentResponse } from "@google/genai";
import { INITIAL_SYSTEM_PROMPT, MONUMENTS } from '../constants';
import { Message, Monument } from '../types';

let genAI: GoogleGenAI | null = null;

const getAI = () => {
  if (!genAI) {
    if (!process.env.API_KEY) {
      console.error("API_KEY is missing");
      throw new Error("API Key is missing");
    }
    genAI = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return genAI;
};

export const streamTouristResponse = async (
  currentMonument: Monument,
  userMessage: string,
  history: Message[],
  onToken: (text: string) => void
): Promise<{ text: string; isSatisfied: boolean }> => {
  const ai = getAI();
  
  // Construct conversation history for context
  const historyText = history.map(h => `${h.role}: ${h.text}`).join('\n');
  
  const prompt = `
    Context: We are standing in front of ${currentMonument.name}.
    Description of monument: ${currentMonument.description}.
    
    Conversation History:
    ${historyText}
    
    User (Guide) just said: "${userMessage}"
    
    Respond as the tourist according to the system instructions.
  `;

  try {
    const responseStream = await ai.models.generateContentStream({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: INITIAL_SYSTEM_PROMPT,
      }
    });

    let fullText = '';
    let cleanText = '';

    for await (const chunk of responseStream) {
      const chunkText = chunk.text || '';
      fullText += chunkText;
      
      // Filter out the tag from the UI update if it starts appearing
      cleanText = fullText.replace('[SATISFIED]', '').trim();
      onToken(cleanText);
    }

    const isSatisfied = fullText.includes('[SATISFIED]');
    return { text: cleanText, isSatisfied };

  } catch (error) {
    console.error("Error streaming feedback:", error);
    return {
      text: "Sorry, I was distracted. Could you repeat that?",
      isSatisfied: false
    };
  }
};

export const generateSpeech = async (text: string): Promise<string | null> => {
  const ai = getAI();
  try {
    // Limit text length for TTS to avoid errors on very long responses
    const ttsText = text.length > 500 ? text.substring(0, 500) + "..." : text;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: ttsText }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Puck' }, // Energetic tourist voice
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    return base64Audio || null;
  } catch (error) {
    console.error("TTS Error:", error);
    return null;
  }
};