import { GoogleGenAI } from "@google/genai";

// Initialize Gemini AI Client
// Using process.env.API_KEY as per instructions
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates a virtual try-on image using Gemini.
 * Uses gemini-2.5-flash-image for efficient image editing/generation.
 * 
 * @param personImageBase64 Base64 string of the person's image
 * @param clothImageBase64 Base64 string of the clothing image
 * @returns The generated image base64 data
 */
export const generateVirtualTryOn = async (
  personImageBase64: string,
  clothImageBase64: string
): Promise<string> => {
  try {
    // Construct the prompt
    // We provide two images and a clear instruction.
    const prompt = `
      You are an expert fashion stylist and image editor.
      I have provided two images. 
      The first image is a person. 
      The second image is a piece of clothing.
      
      Your task: Generate a high-quality, photorealistic image of the person from the first image wearing the clothing from the second image.
      
      Requirements:
      1. PRESERVE the person's identity, facial features, body shape, pose, and the original background exactly.
      2. REPLACE the person's current outfit with the provided clothing item.
      3. Ensure the clothing fits naturally on the person's body, respecting physics and lighting.
      4. Do not change the background.
      
      Return ONLY the generated image.
    `;

    // Clean base64 strings if they contain data URI prefixes
    const cleanPerson = personImageBase64.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');
    const cleanCloth = clothImageBase64.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: prompt
          },
          {
            inlineData: {
              mimeType: 'image/png',
              data: cleanPerson
            }
          },
          {
            inlineData: {
              mimeType: 'image/png',
              data: cleanCloth
            }
          }
        ]
      },
      config: {
        // No schema needed for image generation, just standard response
      }
    });

    // Extract the generated image
    // The response structure for images in generateContent usually has the image in the parts
    const candidates = response.candidates;
    if (candidates && candidates.length > 0) {
        const parts = candidates[0].content.parts;
        for (const part of parts) {
            if (part.inlineData && part.inlineData.data) {
                return `data:${part.inlineData.mimeType || 'image/png'};base64,${part.inlineData.data}`;
            }
        }
    }

    throw new Error("No image was generated. Please try again with clearer images.");

  } catch (error) {
    console.error("Gemini Try-On Error:", error);
    throw error;
  }
};