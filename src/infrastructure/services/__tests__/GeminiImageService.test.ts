import { GeminiImageService } from '../GeminiImageService';
import { ImageGenerationRequest } from '@/application/interfaces/IImageService';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Mock the Google Generative AI SDK
jest.mock('@google/generative-ai');

describe('GeminiImageService', () => {
  let service: GeminiImageService;
  let mockClient: jest.Mocked<GoogleGenerativeAI>;
  let mockModel: any;

  beforeEach(() => {
    mockModel = {
      generateContent: jest.fn(),
    };

    mockClient = {
      getGenerativeModel: jest.fn().mockReturnValue(mockModel),
    } as any;

    (GoogleGenerativeAI as jest.Mock).mockImplementation(() => mockClient);

    service = new GeminiImageService('test-api-key');
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('constructor', () => {
    it('should initialize with API key', () => {
      expect(GoogleGenerativeAI).toHaveBeenCalledWith('test-api-key');
    });
  });

  describe('generateImage', () => {
    it('should enhance prompt for D&D fantasy style', async () => {
      const mockResponse = {
        response: {
          candidates: [{
            content: {
              parts: [{
                text: 'mock-image-url'
              }]
            }
          }]
        }
      };

      mockModel.generateContent.mockResolvedValue(mockResponse);

      const request: ImageGenerationRequest = {
        prompt: 'A brave warrior',
        style: 'fantasy',
        size: '1024x1024'
      };

      const result = await service.generateImage(request);

      expect(mockClient.getGenerativeModel).toHaveBeenCalledWith({
        model: 'imagen-3.0-generate-001'
      });

      expect(mockModel.generateContent).toHaveBeenCalledWith([{
        text: 'A brave warrior, D&D fantasy setting, dungeons and dragons, fantasy art style, medieval fantasy, magical atmosphere, high quality digital art'
      }]);

      expect(result).toEqual({
        url: 'mock-image-url',
        prompt: 'A brave warrior, D&D fantasy setting, dungeons and dragons, fantasy art style, medieval fantasy, magical atmosphere, high quality digital art',
        generatedAt: expect.any(Date)
      });
    });

    it('should enhance prompt for realistic style', async () => {
      const mockResponse = {
        response: {
          candidates: [{
            content: {
              parts: [{
                text: 'mock-realistic-url'
              }]
            }
          }]
        }
      };

      mockModel.generateContent.mockResolvedValue(mockResponse);

      const request: ImageGenerationRequest = {
        prompt: 'A medieval castle',
        style: 'realistic'
      };

      await service.generateImage(request);

      expect(mockModel.generateContent).toHaveBeenCalledWith([{
        text: 'A medieval castle, D&D fantasy setting, dungeons and dragons, photorealistic, detailed, high quality, high quality digital art'
      }]);
    });

    it('should enhance prompt for cartoon style', async () => {
      const mockResponse = {
        response: {
          candidates: [{
            content: {
              parts: [{
                text: 'mock-cartoon-url'
              }]
            }
          }]
        }
      };

      mockModel.generateContent.mockResolvedValue(mockResponse);

      const request: ImageGenerationRequest = {
        prompt: 'A friendly dragon',
        style: 'cartoon'
      };

      await service.generateImage(request);

      expect(mockModel.generateContent).toHaveBeenCalledWith([{
        text: 'A friendly dragon, D&D fantasy setting, dungeons and dragons, cartoon style, animated, colorful, high quality digital art'
      }]);
    });

    it('should enhance prompt for dark style', async () => {
      const mockResponse = {
        response: {
          candidates: [{
            content: {
              parts: [{
                text: 'mock-dark-url'
              }]
            }
          }]
        }
      };

      mockModel.generateContent.mockResolvedValue(mockResponse);

      const request: ImageGenerationRequest = {
        prompt: 'A haunted forest',
        style: 'dark'
      };

      await service.generateImage(request);

      expect(mockModel.generateContent).toHaveBeenCalledWith([{
        text: 'A haunted forest, D&D fantasy setting, dungeons and dragons, dark fantasy, gothic, mysterious atmosphere, high quality digital art'
      }]);
    });

    it('should default to fantasy style when no style specified', async () => {
      const mockResponse = {
        response: {
          candidates: [{
            content: {
              parts: [{
                text: 'mock-default-url'
              }]
            }
          }]
        }
      };

      mockModel.generateContent.mockResolvedValue(mockResponse);

      const request: ImageGenerationRequest = {
        prompt: 'A magic spell'
      };

      await service.generateImage(request);

      expect(mockModel.generateContent).toHaveBeenCalledWith([{
        text: 'A magic spell, D&D fantasy setting, dungeons and dragons, fantasy art style, medieval fantasy, magical atmosphere, high quality digital art'
      }]);
    });

    it('should return fallback response on API error', async () => {
      mockModel.generateContent.mockRejectedValue(new Error('API Error'));

      const request: ImageGenerationRequest = {
        prompt: 'A test scene'
      };

      const result = await service.generateImage(request);

      expect(result).toEqual({
        url: 'https://via.placeholder.com/1024x1024/654321/ffffff?text=D%26D+Scene',
        prompt: 'A test scene',
        generatedAt: expect.any(Date)
      });
    });

    it('should return fallback response when no candidates in response', async () => {
      const mockResponse = {
        response: {
          candidates: []
        }
      };

      mockModel.generateContent.mockResolvedValue(mockResponse);

      const request: ImageGenerationRequest = {
        prompt: 'A test scene'
      };

      const result = await service.generateImage(request);

      expect(result).toEqual({
        url: 'https://via.placeholder.com/1024x1024/654321/ffffff?text=D%26D+Scene',
        prompt: 'A test scene',
        generatedAt: expect.any(Date)
      });
    });

    it('should return fallback response when response format is unexpected', async () => {
      const mockResponse = {
        response: {
          candidates: [{
            content: {
              parts: []
            }
          }]
        }
      };

      mockModel.generateContent.mockResolvedValue(mockResponse);

      const request: ImageGenerationRequest = {
        prompt: 'A test scene'
      };

      const result = await service.generateImage(request);

      expect(result.url).toBe('https://via.placeholder.com/1024x1024/654321/ffffff?text=D%26D+Scene');
      expect(result.prompt).toBe('A test scene');
    });

    it('should include generation timestamp', async () => {
      const mockResponse = {
        response: {
          candidates: [{
            content: {
              parts: [{
                text: 'mock-image-url'
              }]
            }
          }]
        }
      };

      mockModel.generateContent.mockResolvedValue(mockResponse);

      const beforeGeneration = new Date();
      
      const request: ImageGenerationRequest = {
        prompt: 'A test scene'
      };

      const result = await service.generateImage(request);
      
      const afterGeneration = new Date();

      expect(result.generatedAt.getTime()).toBeGreaterThanOrEqual(beforeGeneration.getTime());
      expect(result.generatedAt.getTime()).toBeLessThanOrEqual(afterGeneration.getTime());
    });

    it('should handle empty response gracefully', async () => {
      const mockResponse = {
        response: {}
      };

      mockModel.generateContent.mockResolvedValue(mockResponse);

      const request: ImageGenerationRequest = {
        prompt: 'A test scene'
      };

      const result = await service.generateImage(request);

      expect(result.url).toBe('https://via.placeholder.com/1024x1024/654321/ffffff?text=D%26D+Scene');
    });
  });

  describe('prompt enhancement', () => {
    it('should always include D&D context', async () => {
      const mockResponse = {
        response: {
          candidates: [{
            content: {
              parts: [{
                text: 'mock-url'
              }]
            }
          }]
        }
      };

      mockModel.generateContent.mockResolvedValue(mockResponse);

      const request: ImageGenerationRequest = {
        prompt: 'Simple scene'
      };

      await service.generateImage(request);

      const calledPrompt = mockModel.generateContent.mock.calls[0][0][0].text;
      expect(calledPrompt).toContain('D&D fantasy setting');
      expect(calledPrompt).toContain('dungeons and dragons');
      expect(calledPrompt).toContain('high quality digital art');
    });
  });
});