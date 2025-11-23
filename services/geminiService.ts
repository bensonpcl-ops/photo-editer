import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, GenerationConfig } from "../types";

// Helper to manage API Key selection
export const ensureApiKey = async (): Promise<boolean> => {
  const win = window as any;
  if (win.aistudio && win.aistudio.hasSelectedApiKey) {
    const hasKey = await win.aistudio.hasSelectedApiKey();
    return hasKey;
  }
  return true; // Fallback if not running in the specific environment that requires selection
};

export const requestApiKey = async (): Promise<void> => {
  const win = window as any;
  if (win.aistudio && win.aistudio.openSelectKey) {
    await win.aistudio.openSelectKey();
  }
};

/**
 * Step 1: Analyze Image using Gemini 3 Pro (Thinking)
 * Extracts text and provides translations based on selected languages.
 */
export const analyzeImageText = async (
  base64Image: string, 
  sourceLang: string, 
  targetLang: string
): Promise<AnalysisResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const sourceInstruction = sourceLang === 'Auto Detect' 
    ? "the text shown in the image (detect the language)" 
    : `the ${sourceLang} text shown in the image`;

  // Prompt emphasizing the role and task
  const prompt = `
    You are a professional graphic designer and localization specialist.
    Task:
    1. Read ${sourceInstruction}.
    2. Replace all text with accurate, natural ${targetLang}.
    3. Analyze the design style (layout, typography, color).
    
    Output a JSON object with:
    - 'detectedSourceLang': The name of the language identified in the image (e.g. "Thai", "Japanese", "English").
    - 'pairs': A list of objects containing 'original' (source text) and 'translated' (${targetLang}) text.
    - 'designNotes': A concise description of the visual style to help a generator recreate the image.
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: {
      parts: [
        { inlineData: { mimeType: 'image/png', data: base64Image } },
        { text: prompt }
      ]
    },
    config: {
      thinkingConfig: { thinkingBudget: 4096 }, // Enable thinking for better translation/reasoning
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          detectedSourceLang: { type: Type.STRING },
          pairs: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                original: { type: Type.STRING },
                translated: { type: Type.STRING }
              }
            }
          },
          designNotes: { type: Type.STRING }
        }
      }
    }
  });

  if (response.text) {
    const result = JSON.parse(response.text);
    // Ensure we append the targetLang requested so we can use it later
    return {
      ...result,
      targetLang: targetLang
    } as AnalysisResult;
  }
  throw new Error("Failed to analyze image.");
};

/**
 * Step 2: Generate Localized Image using Nano Banana Pro (gemini-3-pro-image-preview)
 */
export const generateLocalizedImage = async (
  base64Image: string,
  analysis: AnalysisResult,
  config: GenerationConfig
): Promise<string> => {
  // Create a new instance to ensure we catch any fresh API key selection
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Construct a detailed prompt for the image generation model
  const translations = analysis.pairs
    .map(p => `Original (${analysis.detectedSourceLang}): "${p.original}" -> New (${analysis.targetLang}): "${p.translated}"`)
    .join('\n');

  const prompt = `
    As a professional localization designer, create a finalized version of this image.
    
    INSTRUCTIONS:
    - Replace ALL ${analysis.detectedSourceLang} text with the provided ${analysis.targetLang} translations.
    - KEEP the original design exactly the same: layout, color, font style, spacing, and visual balance.
    - The new ${analysis.targetLang} wording must fit visually and look like an official localized version.
    
    TRANSLATION MAPPING:
    ${translations}
    
    VISUAL NOTES:
    ${analysis.designNotes}
  `;

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-image-preview',
    contents: {
      parts: [
        { inlineData: { mimeType: 'image/png', data: base64Image } },
        { text: prompt }
      ]
    },
    config: {
      imageConfig: {
        imageSize: config.size,
        aspectRatio: config.aspectRatio,
      }
    }
  });

  // Extract image from response
  for (const candidate of response.candidates || []) {
    for (const part of candidate.content.parts) {
      if (part.inlineData && part.inlineData.data) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
  }

  throw new Error("No image generated.");
};