import { GeminiNarrativeService } from '../GeminiNarrativeService';
import { NarrativeRequest } from '@/application/interfaces/INarrativeService';
import { GameState } from '@/domain/entities/GameState';
import { Character, CharacterAbilities, CharacterSkills } from '@/domain/entities/Character';
import { Ability } from '@/domain/value-objects/Ability';
import { HitPoints } from '@/domain/value-objects/HitPoints';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Mock the Google Generative AI SDK
jest.mock('@google/generative-ai');

describe('GeminiNarrativeService', () => {
  let service: GeminiNarrativeService;
  let mockClient: jest.Mocked<GoogleGenerativeAI>;
  let mockModel: any;
  let mockCharacter: Character;
  let mockGameState: GameState;

  beforeEach(() => {
    mockModel = {
      generateContent: jest.fn(),
    };

    mockClient = {
      getGenerativeModel: jest.fn().mockReturnValue(mockModel),
    } as any;

    (GoogleGenerativeAI as jest.Mock).mockImplementation(() => mockClient);

    service = new GeminiNarrativeService('test-api-key');

    const abilities: CharacterAbilities = {
      strength: Ability.create(15),
      dexterity: Ability.create(14),
      constitution: Ability.create(13),
      intelligence: Ability.create(12),
      wisdom: Ability.create(10),
      charisma: Ability.create(8)
    };

    const skills: CharacterSkills = {
      acrobatics: false,
      animalHandling: false,
      arcana: false,
      athletics: true,
      deception: false,
      history: false,
      insight: false,
      intimidation: false,
      investigation: false,
      medicine: false,
      nature: false,
      perception: true,
      performance: false,
      persuasion: false,
      religion: false,
      sleightOfHand: false,
      stealth: false,
      survival: false
    };

    mockCharacter = Character.create({
      id: 'char-1',
      name: 'Test Hero',
      race: 'human',
      characterClass: 'fighter',
      level: 1,
      abilities,
      hitPoints: HitPoints.create(25, 25),
      skills
    });

    mockGameState = GameState.create('game-1').setCharacter(mockCharacter);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('constructor', () => {
    it('should initialize with API key', () => {
      expect(GoogleGenerativeAI).toHaveBeenCalledWith('test-api-key');
    });
  });

  describe('generateNarrative', () => {
    it('should generate narrative successfully with valid JSON response', async () => {
      const mockResponse = {
        response: {
          text: () => JSON.stringify({
            content: 'You walk into the forest and see tall trees.',
            suggestedActions: ['Look around', 'Continue walking'],
            requiresDiceRoll: {
              type: 'ability',
              skill: 'perception',
              difficulty: 15
            }
          })
        }
      };

      mockModel.generateContent.mockResolvedValue(mockResponse);

      const request: NarrativeRequest = {
        playerAction: 'I walk into the forest',
        gameState: mockGameState,
        character: mockCharacter
      };

      const result = await service.generateNarrative(request);

      expect(mockClient.getGenerativeModel).toHaveBeenCalledWith({
        model: 'gemini-1.5-pro',
        generationConfig: {
          maxOutputTokens: 2000,
          temperature: 0.8,
          topP: 0.9,
          topK: 40
        },
        systemInstruction: expect.stringContaining('You are AETHON, a masterful Dungeon Master')
      });

      expect(mockModel.generateContent).toHaveBeenCalledWith(
        expect.stringContaining('Test Hero')
      );

      expect(result).toEqual({
        content: 'You walk into the forest and see tall trees.',
        suggestedActions: ['Look around', 'Continue walking'],
        requiresDiceRoll: {
          type: 'ability',
          skill: 'perception',
          difficulty: 15
        }
      });
    });

    it('should handle response with partial JSON', async () => {
      const mockResponse = {
        response: {
          text: () => 'Some text before {"content": "You see a dragon!"} some text after'
        }
      };

      mockModel.generateContent.mockResolvedValue(mockResponse);

      const request: NarrativeRequest = {
        playerAction: 'I look around',
        gameState: mockGameState,
        character: mockCharacter
      };

      const result = await service.generateNarrative(request);

      expect(result.content).toBe('You see a dragon!');
    });

    it('should handle response without JSON', async () => {
      const mockResponse = {
        response: {
          text: () => 'Plain text response without JSON'
        }
      };

      mockModel.generateContent.mockResolvedValue(mockResponse);

      const request: NarrativeRequest = {
        playerAction: 'I examine the room',
        gameState: mockGameState,
        character: mockCharacter
      };

      const result = await service.generateNarrative(request);

      expect(result.content).toBe('Plain text response without JSON');
      expect(result.suggestedActions).toBeUndefined();
      expect(result.requiresDiceRoll).toBeUndefined();
    });

    it('should handle malformed JSON gracefully', async () => {
      const mockResponse = {
        response: {
          text: () => '{"content": "Valid content", "invalid": json}'
        }
      };

      mockModel.generateContent.mockResolvedValue(mockResponse);

      const request: NarrativeRequest = {
        playerAction: 'I do something',
        gameState: mockGameState,
        character: mockCharacter
      };

      const result = await service.generateNarrative(request);

      expect(result.content).toBe('{"content": "Valid content", "invalid": json}');
    });

    it('should return fallback response on API error', async () => {
      mockModel.generateContent.mockRejectedValue(new Error('API Error'));

      const request: NarrativeRequest = {
        playerAction: 'I walk forward',
        gameState: mockGameState,
        character: mockCharacter
      };

      const result = await service.generateNarrative(request);

      expect(result.content).toMatch(/The world seems to pause|You notice the environment|The atmosphere grows|A strange sensation/);
      expect(result.suggestedActions).toEqual([
        'Look around carefully',
        'Wait and listen',
        'Prepare for action'
      ]);
    });

    it('should include character information in prompt', async () => {
      const mockResponse = {
        response: {
          text: () => '{"content": "Test response"}'
        }
      };

      mockModel.generateContent.mockResolvedValue(mockResponse);

      const request: NarrativeRequest = {
        playerAction: 'I introduce myself',
        gameState: mockGameState,
        character: mockCharacter
      };

      await service.generateNarrative(request);

      const promptCall = mockModel.generateContent.mock.calls[0][0];
      expect(promptCall).toContain('Test Hero');
      expect(promptCall).toContain('Level: 1');
      expect(promptCall).toContain('human');
      expect(promptCall).toContain('fighter');
      expect(promptCall).toContain('25'); // Hit points
    });

    it('should include game state information in prompt', async () => {
      const gameStateWithHistory = mockGameState
        .addNarrativeEntry('You entered the tavern')
        .addMemory('Met the innkeeper', 'high');

      const mockResponse = {
        response: {
          text: () => '{"content": "Test response"}'
        }
      };

      mockModel.generateContent.mockResolvedValue(mockResponse);

      const request: NarrativeRequest = {
        playerAction: 'I order a drink',
        gameState: gameStateWithHistory,
        character: mockCharacter
      };

      await service.generateNarrative(request);

      const promptCall = mockModel.generateContent.mock.calls[0][0];
      expect(promptCall).toContain('You entered the tavern');
      expect(promptCall).toContain('Met the innkeeper');
      expect(promptCall).toContain('Millbrook'); // Location
    });

    it('should include player action in prompt', async () => {
      const mockResponse = {
        response: {
          text: () => '{"content": "Test response"}'
        }
      };

      mockModel.generateContent.mockResolvedValue(mockResponse);

      const request: NarrativeRequest = {
        playerAction: 'I cast a fireball spell',
        gameState: mockGameState,
        character: mockCharacter
      };

      await service.generateNarrative(request);

      const promptCall = mockModel.generateContent.mock.calls[0][0];
      expect(promptCall).toContain('I cast a fireball spell');
    });
  });

  describe('system prompt', () => {
    it('should configure model with appropriate system instruction', async () => {
      const mockResponse = {
        response: {
          text: () => '{"content": "Test"}'
        }
      };

      mockModel.generateContent.mockResolvedValue(mockResponse);

      const request: NarrativeRequest = {
        playerAction: 'I do something',
        gameState: mockGameState,
        character: mockCharacter
      };

      await service.generateNarrative(request);

      expect(mockClient.getGenerativeModel).toHaveBeenCalledWith({
        model: 'gemini-1.5-pro',
        generationConfig: {
          maxOutputTokens: 2000,
          temperature: 0.8,
          topP: 0.9,
          topK: 40
        },
        systemInstruction: expect.stringContaining('You are AETHON, a masterful Dungeon Master')
      });

      const systemInstruction = mockClient.getGenerativeModel.mock.calls[0][0].systemInstruction;
      expect(systemInstruction).toContain('NEVER control the player character');
      expect(systemInstruction).toContain('D&D 5th Edition');
      expect(systemInstruction).toContain('JSON');
    });
  });
});