import { GameState, GameMemory, CombatParticipant } from '../GameState';
import { Character, CharacterAbilities, CharacterSkills } from '../Character';
import { Ability } from '../../value-objects/Ability';
import { HitPoints } from '../../value-objects/HitPoints';

// Mock crypto.randomUUID for consistent testing
Object.defineProperty(global, 'crypto', {
  value: {
    randomUUID: () => 'test-uuid-123'
  }
});

describe('GameState', () => {
  const mockAbilities: CharacterAbilities = {
    strength: Ability.create(15),
    dexterity: Ability.create(14),
    constitution: Ability.create(13),
    intelligence: Ability.create(12),
    wisdom: Ability.create(10),
    charisma: Ability.create(8)
  };

  const mockSkills: CharacterSkills = {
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

  const mockCharacter = Character.create({
    id: 'char-1',
    name: 'Test Hero',
    race: 'human',
    characterClass: 'fighter',
    level: 1,
    abilities: mockAbilities,
    hitPoints: HitPoints.create(25, 25),
    skills: mockSkills
  });

  describe('create', () => {
    it('should create a new game state with initial values', () => {
      const gameState = GameState.create('game-1');

      expect(gameState.gameId).toBe('game-1');
      expect(gameState.playerCharacter).toBeNull();
      expect(gameState.phase).toBe('creation');
      expect(gameState.location).toBe('Character Creation');
      expect(gameState.history).toEqual([]);
      expect(gameState.gameMemories).toEqual([]);
      expect(gameState.combat.isInCombat).toBe(false);
    });
  });

  describe('fromSnapshot', () => {
    it('should create game state from snapshot', () => {
      const snapshot = {
        id: 'game-1',
        character: mockCharacter,
        currentPhase: 'exploration' as const,
        currentLocation: 'Forest',
        narrativeHistory: ['You enter the forest'],
        memories: [],
        combatParticipants: [],
        currentTurn: 0,
        lastAiResponse: 'You enter the forest',
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-02')
      };

      const gameState = GameState.fromSnapshot(snapshot);

      expect(gameState.gameId).toBe('game-1');
      expect(gameState.playerCharacter).toBe(mockCharacter);
      expect(gameState.phase).toBe('exploration');
      expect(gameState.location).toBe('Forest');
    });
  });

  describe('setCharacter', () => {
    it('should set character and update phase to exploration', () => {
      const gameState = GameState.create('game-1');
      const updatedState = gameState.setCharacter(mockCharacter);

      expect(gameState.playerCharacter).toBeNull();
      expect(gameState.phase).toBe('creation');

      expect(updatedState.playerCharacter).toBe(mockCharacter);
      expect(updatedState.phase).toBe('exploration');
      expect(updatedState.location).toBe('Starting Village');
      expect(updatedState).not.toBe(gameState);
    });
  });

  describe('narrative management', () => {
    it('should add narrative entry', () => {
      const gameState = GameState.create('game-1');
      const updatedState = gameState.addNarrativeEntry('You see a dragon');

      expect(gameState.history).toEqual([]);
      expect(updatedState.history).toEqual(['You see a dragon']);
      expect(updatedState.lastResponse).toBe('You see a dragon');
      expect(updatedState).not.toBe(gameState);
    });

    it('should get recent history', () => {
      let gameState = GameState.create('game-1');
      gameState = gameState.addNarrativeEntry('Entry 1');
      gameState = gameState.addNarrativeEntry('Entry 2');
      gameState = gameState.addNarrativeEntry('Entry 3');
      gameState = gameState.addNarrativeEntry('Entry 4');

      const recentHistory = gameState.getRecentHistory(2);
      expect(recentHistory).toEqual(['Entry 3', 'Entry 4']);
    });
  });

  describe('memory management', () => {
    beforeEach(() => {
      jest.useFakeTimers();
      jest.setSystemTime(new Date('2024-01-01T10:00:00Z'));
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should add memory', () => {
      const gameState = GameState.create('game-1');
      const updatedState = gameState.addMemory('Important event', 'high');

      expect(gameState.gameMemories).toHaveLength(0);
      expect(updatedState.gameMemories).toHaveLength(1);
      
      const memory = updatedState.gameMemories[0];
      expect(memory.content).toBe('Important event');
      expect(memory.importance).toBe('high');
      expect(memory.id).toBe('test-uuid-123');
    });

    it('should limit memories to 50 and keep most important', () => {
      let gameState = GameState.create('game-1');

      // Add 55 memories with different importance levels
      for (let i = 0; i < 55; i++) {
        const importance = i < 10 ? 'high' : i < 30 ? 'medium' : 'low';
        gameState = gameState.addMemory(`Memory ${i}`, importance as 'high' | 'medium' | 'low');
      }

      expect(gameState.gameMemories.length).toBeLessThanOrEqual(50);
      expect(gameState.gameMemories.length).toBeGreaterThanOrEqual(40);
      
      // Should prioritize high importance memories
      const highImportanceCount = gameState.gameMemories.filter(m => m.importance === 'high').length;
      expect(highImportanceCount).toBe(10);
    });

    it('should get important memories', () => {
      let gameState = GameState.create('game-1');
      gameState = gameState.addMemory('Low importance', 'low');
      gameState = gameState.addMemory('High importance 1', 'high');
      gameState = gameState.addMemory('Medium importance', 'medium');
      gameState = gameState.addMemory('High importance 2', 'high');

      const importantMemories = gameState.getImportantMemories();
      expect(importantMemories).toHaveLength(2);
      expect(importantMemories.every(m => m.importance === 'high')).toBe(true);
    });
  });

  describe('combat management', () => {
    const combatParticipants: CombatParticipant[] = [
      { id: 'p1', name: 'Hero', initiative: 15, hitPoints: 25, armorClass: 16, isPlayer: true },
      { id: 'e1', name: 'Goblin', initiative: 12, hitPoints: 7, armorClass: 15, isPlayer: false },
      { id: 'e2', name: 'Orc', initiative: 18, hitPoints: 15, armorClass: 13, isPlayer: false }
    ];

    it('should start combat and sort by initiative', () => {
      const gameState = GameState.create('game-1');
      const combatState = gameState.startCombat(combatParticipants);

      expect(gameState.phase).toBe('creation');
      expect(combatState.phase).toBe('combat');
      expect(combatState.combat.isInCombat).toBe(true);
      expect(combatState.combat.currentTurn).toBe(0);
      
      // Should be sorted by initiative (highest first)
      const participants = combatState.combat.participants;
      expect(participants[0].name).toBe('Orc'); // initiative 18
      expect(participants[1].name).toBe('Hero'); // initiative 15
      expect(participants[2].name).toBe('Goblin'); // initiative 12
    });

    it('should advance combat turn', () => {
      const gameState = GameState.create('game-1');
      let combatState = gameState.startCombat(combatParticipants);

      expect(combatState.combat.currentTurn).toBe(0);

      combatState = combatState.nextCombatTurn();
      expect(combatState.combat.currentTurn).toBe(1);

      combatState = combatState.nextCombatTurn();
      expect(combatState.combat.currentTurn).toBe(2);

      // Should wrap around
      combatState = combatState.nextCombatTurn();
      expect(combatState.combat.currentTurn).toBe(0);
    });

    it('should not advance turn when not in combat', () => {
      const gameState = GameState.create('game-1');
      const updatedState = gameState.nextCombatTurn();

      expect(updatedState).toBe(gameState);
    });

    it('should end combat', () => {
      const gameState = GameState.create('game-1');
      const combatState = gameState.startCombat(combatParticipants);
      const endedState = combatState.endCombat();

      expect(combatState.phase).toBe('combat');
      expect(endedState.phase).toBe('exploration');
      expect(endedState.combat.isInCombat).toBe(false);
      expect(endedState.combat.participants).toHaveLength(0);
      expect(endedState.combat.currentTurn).toBe(0);
    });
  });

  describe('immutability', () => {
    it('should not mutate original state when updating', () => {
      const originalState = GameState.create('game-1');
      const updatedState = originalState.updateLocation('New Location');

      expect(originalState.location).toBe('Character Creation');
      expect(updatedState.location).toBe('New Location');
      expect(updatedState).not.toBe(originalState);
    });

    it('should not allow mutation of returned arrays', () => {
      let gameState = GameState.create('game-1');
      gameState = gameState.addNarrativeEntry('Test entry');
      
      const history = gameState.history;
      history.push('Malicious entry');

      expect(gameState.history).toEqual(['Test entry']);
    });
  });

  describe('toSnapshot', () => {
    it('should create snapshot with all properties', () => {
      const gameState = GameState.create('game-1').setCharacter(mockCharacter);
      const snapshot = gameState.toSnapshot();

      expect(snapshot.id).toBe('game-1');
      expect(snapshot.character).toBe(mockCharacter);
      expect(snapshot.currentPhase).toBe('exploration');
      expect(snapshot.currentLocation).toBe('Starting Village');
      expect(snapshot.createdAt).toBeInstanceOf(Date);
      expect(snapshot.updatedAt).toBeInstanceOf(Date);
    });
  });
});