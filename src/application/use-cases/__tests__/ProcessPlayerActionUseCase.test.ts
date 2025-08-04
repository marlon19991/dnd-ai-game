import { ProcessPlayerActionUseCase, ProcessPlayerActionRequest } from '../ProcessPlayerActionUseCase';
import { GameState } from '@/domain/entities/GameState';
import { Character, CharacterAbilities, CharacterSkills } from '@/domain/entities/Character';
import { Ability } from '@/domain/value-objects/Ability';
import { HitPoints } from '@/domain/value-objects/HitPoints';
import { DiceRoll } from '@/domain/value-objects/DiceRoll';
import { IGameRepository } from '@/application/interfaces/IGameRepository';
import { INarrativeService, NarrativeResponse } from '@/application/interfaces/INarrativeService';
import { IDiceService } from '@/domain/services/DiceService';

// Mock crypto.randomUUID for consistent testing
Object.defineProperty(global, 'crypto', {
  value: {
    randomUUID: () => 'test-uuid-123'
  }
});

describe('ProcessPlayerActionUseCase', () => {
  let useCase: ProcessPlayerActionUseCase;
  let mockGameRepository: jest.Mocked<IGameRepository>;
  let mockNarrativeService: jest.Mocked<INarrativeService>;
  let mockDiceService: jest.Mocked<IDiceService>;
  let mockCharacter: Character;
  let mockGameState: GameState;

  beforeEach(() => {
    mockGameRepository = {
      save: jest.fn(),
      load: jest.fn(),
    };

    mockNarrativeService = {
      generateNarrative: jest.fn(),
    };

    mockDiceService = {
      rollInitiative: jest.fn(),
      rollAbilityCheck: jest.fn(),
      rollAttack: jest.fn(),
      rollDamage: jest.fn(),
      rollSavingThrow: jest.fn(),
    };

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

    useCase = new ProcessPlayerActionUseCase(
      mockGameRepository,
      mockNarrativeService,
      mockDiceService
    );
  });

  describe('execute', () => {
    it('should process a basic player action successfully', async () => {
      const mockNarrativeResponse: NarrativeResponse = {
        content: 'You walk forward and see a beautiful meadow.'
      };

      mockGameRepository.load.mockResolvedValue(mockGameState);
      mockNarrativeService.generateNarrative.mockResolvedValue(mockNarrativeResponse);

      const request: ProcessPlayerActionRequest = {
        gameId: 'game-1',
        playerAction: 'I walk forward'
      };

      const result = await useCase.execute(request);

      expect(mockGameRepository.load).toHaveBeenCalledWith('game-1');
      expect(mockNarrativeService.generateNarrative).toHaveBeenCalledWith({
        playerAction: 'I walk forward',
        gameState: mockGameState,
        character: mockCharacter
      });
      expect(mockGameRepository.save).toHaveBeenCalled();
      expect(result.narrative).toBe('You walk forward and see a beautiful meadow.');
      expect(result.gameState.history).toContain('You walk forward and see a beautiful meadow.');
    });

    it('should include dice roll in action description', async () => {
      const mockDiceRoll = DiceRoll.create('d20', 1, 3);
      const mockNarrativeResponse: NarrativeResponse = {
        content: 'You successfully climb the wall.'
      };

      mockGameRepository.load.mockResolvedValue(mockGameState);
      mockNarrativeService.generateNarrative.mockResolvedValue(mockNarrativeResponse);

      const request: ProcessPlayerActionRequest = {
        gameId: 'game-1',
        playerAction: 'I attempt to climb the wall',
        diceRoll: mockDiceRoll
      };

      await useCase.execute(request);

      expect(mockNarrativeService.generateNarrative).toHaveBeenCalledWith({
        playerAction: expect.stringContaining('I attempt to climb the wall (Rolled:'),
        gameState: mockGameState,
        character: mockCharacter
      });
    });

    it('should update location when state changes include location', async () => {
      const mockNarrativeResponse: NarrativeResponse = {
        content: 'You enter the dark forest.',
        stateChanges: {
          location: 'Dark Forest'
        }
      };

      mockGameRepository.load.mockResolvedValue(mockGameState);
      mockNarrativeService.generateNarrative.mockResolvedValue(mockNarrativeResponse);

      const request: ProcessPlayerActionRequest = {
        gameId: 'game-1',
        playerAction: 'I enter the forest'
      };

      const result = await useCase.execute(request);

      expect(result.gameState.location).toBe('Dark Forest');
    });

    it('should update phase when state changes include phase', async () => {
      const mockNarrativeResponse: NarrativeResponse = {
        content: 'You enter combat!',
        stateChanges: {
          phase: 'combat'
        }
      };

      mockGameRepository.load.mockResolvedValue(mockGameState);
      mockNarrativeService.generateNarrative.mockResolvedValue(mockNarrativeResponse);

      const request: ProcessPlayerActionRequest = {
        gameId: 'game-1',
        playerAction: 'I attack the goblin'
      };

      const result = await useCase.execute(request);

      expect(result.gameState.phase).toBe('combat');
    });

    it('should start combat with participants', async () => {
      const mockInitiativeRoll = DiceRoll.create('d20', 1, 2); // Dex modifier
      mockDiceService.rollInitiative.mockReturnValue(mockInitiativeRoll);

      const mockNarrativeResponse: NarrativeResponse = {
        content: 'A goblin appears and attacks!',
        stateChanges: {
          phase: 'combat',
          combatParticipants: [
            {
              name: 'Goblin',
              hitPoints: 7,
              armorClass: 15,
              initiative: 12
            }
          ]
        }
      };

      mockGameRepository.load.mockResolvedValue(mockGameState);
      mockNarrativeService.generateNarrative.mockResolvedValue(mockNarrativeResponse);

      const request: ProcessPlayerActionRequest = {
        gameId: 'game-1',
        playerAction: 'I look around'
      };

      const result = await useCase.execute(request);

      expect(mockDiceService.rollInitiative).toHaveBeenCalledWith(2); // Dex modifier from character
      expect(result.gameState.phase).toBe('combat');
      expect(result.gameState.combat.participants).toHaveLength(2); // Goblin + Player
      expect(result.gameState.combat.participants.some(p => p.name === 'Goblin')).toBe(true);
      expect(result.gameState.combat.participants.some(p => p.name === 'Test Hero')).toBe(true);
    });

    it('should add important memories for combat events', async () => {
      const mockNarrativeResponse: NarrativeResponse = {
        content: 'You engage in fierce combat with the dragon!'
      };

      mockGameRepository.load.mockResolvedValue(mockGameState);
      mockNarrativeService.generateNarrative.mockResolvedValue(mockNarrativeResponse);

      const request: ProcessPlayerActionRequest = {
        gameId: 'game-1',
        playerAction: 'I attack the dragon'
      };

      const result = await useCase.execute(request);

      const memories = result.gameState.gameMemories;
      expect(memories).toHaveLength(1);
      expect(memories[0].content).toBe('You engage in fierce combat with the dragon!');
      expect(memories[0].importance).toBe('high');
    });

    it('should add important memories for treasure events', async () => {
      const mockNarrativeResponse: NarrativeResponse = {
        content: 'You discover a chest filled with gold and magical artifacts!'
      };

      mockGameRepository.load.mockResolvedValue(mockGameState);
      mockNarrativeService.generateNarrative.mockResolvedValue(mockNarrativeResponse);

      const request: ProcessPlayerActionRequest = {
        gameId: 'game-1',
        playerAction: 'I open the chest'
      };

      const result = await useCase.execute(request);

      const memories = result.gameState.gameMemories;
      expect(memories).toHaveLength(1);
      expect(memories[0].importance).toBe('high');
    });

    it('should not add memories for mundane events', async () => {
      const mockNarrativeResponse: NarrativeResponse = {
        content: 'You walk down the peaceful path.'
      };

      mockGameRepository.load.mockResolvedValue(mockGameState);
      mockNarrativeService.generateNarrative.mockResolvedValue(mockNarrativeResponse);

      const request: ProcessPlayerActionRequest = {
        gameId: 'game-1',
        playerAction: 'I walk down the path'
      };

      const result = await useCase.execute(request);

      expect(result.gameState.gameMemories).toHaveLength(0);
    });

    it('should return suggested actions and dice roll requirements', async () => {
      const mockNarrativeResponse: NarrativeResponse = {
        content: 'You see a steep cliff.',
        suggestedActions: ['Climb the cliff', 'Find another way', 'Cast a spell'],
        requiresDiceRoll: {
          type: 'ability',
          skill: 'athletics',
          difficulty: 15
        },
        imagePrompt: 'A steep rocky cliff face'
      };

      mockGameRepository.load.mockResolvedValue(mockGameState);
      mockNarrativeService.generateNarrative.mockResolvedValue(mockNarrativeResponse);

      const request: ProcessPlayerActionRequest = {
        gameId: 'game-1',
        playerAction: 'I examine the cliff'
      };

      const result = await useCase.execute(request);

      expect(result.suggestedActions).toEqual(['Climb the cliff', 'Find another way', 'Cast a spell']);
      expect(result.requiresDiceRoll).toEqual({
        type: 'ability',
        skill: 'athletics',
        difficulty: 15
      });
      expect(result.imagePrompt).toBe('A steep rocky cliff face');
    });

    it('should throw error when game not found', async () => {
      mockGameRepository.load.mockResolvedValue(null);

      const request: ProcessPlayerActionRequest = {
        gameId: 'nonexistent-game',
        playerAction: 'I do something'
      };

      await expect(useCase.execute(request)).rejects.toThrow('Game with ID nonexistent-game not found');
    });

    it('should throw error when character not found in game state', async () => {
      const gameStateWithoutCharacter = GameState.create('game-1');
      mockGameRepository.load.mockResolvedValue(gameStateWithoutCharacter);

      const request: ProcessPlayerActionRequest = {
        gameId: 'game-1',
        playerAction: 'I do something'
      };

      await expect(useCase.execute(request)).rejects.toThrow('No character found in game state');
    });

    it('should save updated game state', async () => {
      const mockNarrativeResponse: NarrativeResponse = {
        content: 'You take a step forward.'
      };

      mockGameRepository.load.mockResolvedValue(mockGameState);
      mockNarrativeService.generateNarrative.mockResolvedValue(mockNarrativeResponse);

      const request: ProcessPlayerActionRequest = {
        gameId: 'game-1',
        playerAction: 'I walk forward'
      };

      const result = await useCase.execute(request);

      expect(mockGameRepository.save).toHaveBeenCalledWith(result.gameState);
    });
  });
});