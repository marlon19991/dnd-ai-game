export interface ImageGenerationRequest {
  prompt: string;
  style?: 'fantasy' | 'realistic' | 'cartoon' | 'dark';
  size?: '512x512' | '1024x1024';
}

export interface ImageGenerationResponse {
  url: string;
  prompt: string;
  generatedAt: Date;
}

export interface IImageService {
  generateImage(request: ImageGenerationRequest): Promise<ImageGenerationResponse>;
}