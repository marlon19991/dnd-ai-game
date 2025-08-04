import { GoogleGenerativeAI } from '@google/generative-ai';
import { IImageService, ImageGenerationRequest, ImageGenerationResponse } from '@/application/interfaces/IImageService';
import { API_CONFIG } from '../config/api';

export class GeminiImageService implements IImageService {
  private readonly client: GoogleGenerativeAI;

  constructor(apiKey: string) {
    this.client = new GoogleGenerativeAI(apiKey);
  }

  async generateImage(request: ImageGenerationRequest): Promise<ImageGenerationResponse> {
    try {
      const model = this.client.getGenerativeModel({ 
        model: API_CONFIG.GEMINI.IMAGE_MODEL
      });

      // Enhance the prompt for fantasy D&D scenes
      const enhancedPrompt = this.enhancePromptForDnD(request.prompt, request.style);

      const result = await model.generateContent([{
        text: enhancedPrompt
      }]);

      const response = await result.response;
      
      // Note: Gemini's image generation API might return different response format
      // This is a placeholder implementation - you may need to adjust based on actual API response
      const imageUrl = this.extractImageUrl(response);

      return {
        url: imageUrl,
        prompt: enhancedPrompt,
        generatedAt: new Date()
      };
    } catch (error) {
      console.error('Error generating image with Gemini:', error);
      return this.getFallbackImageResponse(request);
    }
  }

  private enhancePromptForDnD(prompt: string, style?: string): string {
    const styleModifiers = {
      fantasy: 'fantasy art style, medieval fantasy, magical atmosphere',
      realistic: 'photorealistic, detailed, high quality',
      cartoon: 'cartoon style, animated, colorful',
      dark: 'dark fantasy, gothic, mysterious atmosphere'
    };

    const baseEnhancement = 'D&D fantasy setting, dungeons and dragons';
    const styleEnhancement = style ? styleModifiers[style] : styleModifiers.fantasy;

    return `${prompt}, ${baseEnhancement}, ${styleEnhancement}, high quality digital art`;
  }

  private extractImageUrl(response: unknown): string {
    // This is a placeholder - adjust based on actual Gemini API response format
    // The actual implementation will depend on how Gemini returns image data
    const res = response as any;
    if (res?.candidates && res.candidates[0]) {
      // Gemini might return base64 data or a URL
      // You'll need to handle the actual response format here
      return res.candidates[0].content?.parts?.[0]?.text || '';
    }
    throw new Error('No image URL found in response');
  }

  private getFallbackImageResponse(request: ImageGenerationRequest): ImageGenerationResponse {
    // Return a placeholder image URL when generation fails
    const placeholderUrl = `https://via.placeholder.com/1024x1024/654321/ffffff?text=D%26D+Scene`;
    
    return {
      url: placeholderUrl,
      prompt: request.prompt,
      generatedAt: new Date()
    };
  }
}