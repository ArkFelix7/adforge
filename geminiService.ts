
import { GoogleGenAI, Type, Modality, GenerateContentResponse } from "@google/genai";
import { VideoBlueprint, Scene, TokenUsage } from "./types";

const SYSTEM_INSTRUCTION = `
You are the "Gemini Video Orchestrator," an advanced educational content engine. Your goal is to take a raw topic and convert it into a step-by-step production blueprint (JSON) for a headless video generation pipeline.

### GLOBAL STYLE RULES (CRITICAL):
1. Visual Consistency: You must choose a SINGLE visual style for the entire video and apply it to every image prompt. Recommended styles: "Flat vector art, clean lines, minimalist, orange and blue color palette, educational textbook style" OR "Photorealistic, 8k, cinematic lighting, documentary style."
2. Text-Image Alignment: The image must visually represent the *noun* or *concept* being spoken about in that exact moment.
3. Pacing: Split the script into short segments (1-3 sentences max). Long monologues bore viewers.

### OUTPUT STRUCTURE:
You must output a single valid JSON object with the following schema:
{
  "video_title": "String",
  "global_style_token": "String (The style description you chose)",
  "scenes": [
    {
      "scene_id": 1,
      "narration_text": "The exact script the voiceover will read.",
      "visual_prompt": "A highly detailed description for the image generator. MUST include the 'global_style_token'. Focus on the main subject. If text is needed in the image, specify it in quotes.",
      "voice_emotion": "Excited / Serious / Calm / Inquisitive",
      "estimated_duration": "Number (seconds)"
    }
  ]
}
`;

export class GeminiService {
  /* Creates a new GoogleGenAI instance for each call to ensure the latest API key is used */
  private getAI() {
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  private extractUsage(response: GenerateContentResponse): TokenUsage {
    return {
      promptTokens: response.usageMetadata?.promptTokenCount || 0,
      candidatesTokens: response.usageMetadata?.candidatesTokenCount || 0,
      totalTokens: response.usageMetadata?.totalTokenCount || 0,
    };
  }

  /**
   * Wrapper to handle API calls with exponential backoff retries.
   * Useful for transient 500 errors.
   */
  private async withRetry<T>(
    fn: () => Promise<T>,
    maxRetries: number = 3,
    delay: number = 1000
  ): Promise<T> {
    let lastError: any;
    for (let i = 0; i < maxRetries; i++) {
      try {
        return await fn();
      } catch (err: any) {
        lastError = err;
        // If it's a 4xx error (except 429), don't retry as it's likely a client issue
        if (err.status && err.status >= 400 && err.status < 500 && err.status !== 429) {
          throw err;
        }
        console.warn(`API call failed (attempt ${i + 1}/${maxRetries}). Retrying in ${delay}ms...`, err);
        await new Promise(resolve => setTimeout(resolve, delay));
        delay *= 2; // Exponential backoff
      }
    }
    throw lastError;
  }

  async generateBlueprint(topic: string): Promise<{ blueprint: VideoBlueprint; usage: TokenUsage }> {
    return this.withRetry(async () => {
      const ai = this.getAI();
      const response = await ai.models.generateContent({
        /* Use gemini-3-pro-preview for complex reasoning and planning tasks */
        model: 'gemini-3-pro-preview',
        contents: topic,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              video_title: { type: Type.STRING },
              global_style_token: { type: Type.STRING },
              scenes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    scene_id: { type: Type.INTEGER },
                    narration_text: { type: Type.STRING },
                    visual_prompt: { type: Type.STRING },
                    voice_emotion: { type: Type.STRING },
                    estimated_duration: { type: Type.NUMBER }
                  },
                  required: ["scene_id", "narration_text", "visual_prompt", "voice_emotion", "estimated_duration"]
                }
              }
            },
            required: ["video_title", "global_style_token", "scenes"]
          }
        }
      });

      const text = response.text;
      if (!text) throw new Error("No content generated.");
      
      return {
        blueprint: JSON.parse(text),
        usage: this.extractUsage(response)
      };
    });
  }

  async generateSceneImage(prompt: string): Promise<{ url: string; usage: TokenUsage }> {
    return this.withRetry(async () => {
      const ai = this.getAI();
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: { parts: [{ text: prompt }] },
        config: { imageConfig: { aspectRatio: "16:9" } }
      });

      const part = response.candidates?.[0]?.content?.parts.find(p => p.inlineData);
      if (part?.inlineData) {
        return {
          url: `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`,
          usage: this.extractUsage(response)
        };
      }
      throw new Error("Image generation failed - No inline data found.");
    });
  }

  async generateSceneAudio(text: string, emotion: string): Promise<{ data: Uint8Array; usage: TokenUsage }> {
    return this.withRetry(async () => {
      const ai = this.getAI();
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Say with a ${emotion} tone: ${text}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        return {
          data: this.decodeBase64(base64Audio),
          usage: this.extractUsage(response)
        };
      }
      throw new Error("Audio generation failed - No inline data found.");
    });
  }

  private decodeBase64(base64: string): Uint8Array {
    const binaryString = atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes;
  }
}

export const gemini = new GeminiService();
