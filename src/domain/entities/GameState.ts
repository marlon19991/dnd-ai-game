import { Character } from './Character';

export type GamePhase = 'creation' | 'exploration' | 'combat' | 'dialogue' | 'rest';

export interface GameMemory {
  id: string;
  content: string;
  importance: 'low' | 'medium' | 'high';
  timestamp: Date;
}

export interface CombatParticipant {
  id: string;
  name: string;
  initiative: number;
  hitPoints: number;
  armorClass: number;
  isPlayer: boolean;
}

export class GameState {
  private constructor(
    private readonly id: string,
    private readonly character: Character | null,
    private readonly currentPhase: GamePhase,
    private readonly currentLocation: string,
    private readonly narrativeHistory: string[],
    private readonly memories: GameMemory[],
    private readonly combatParticipants: CombatParticipant[],
    private readonly currentTurn: number,
    private readonly lastAiResponse: string | null,
    private readonly createdAt: Date,
    private readonly updatedAt: Date
  ) {}

  static create(id: string): GameState {
    const now = new Date();
    return new GameState(
      id,
      null,
      'creation',
      'Character Creation',
      [],
      [],
      [],
      0,
      null,
      now,
      now
    );
  }

  static fromSnapshot(snapshot: {
    id: string;
    character: Character | null;
    currentPhase: GamePhase;
    currentLocation: string;
    narrativeHistory: string[];
    memories: GameMemory[];
    combatParticipants: CombatParticipant[];
    currentTurn: number;
    lastAiResponse: string | null;
    createdAt: Date;
    updatedAt: Date;
  }): GameState {
    return new GameState(
      snapshot.id,
      snapshot.character,
      snapshot.currentPhase,
      snapshot.currentLocation,
      snapshot.narrativeHistory,
      snapshot.memories,
      snapshot.combatParticipants,
      snapshot.currentTurn,
      snapshot.lastAiResponse,
      snapshot.createdAt,
      snapshot.updatedAt
    );
  }

  get gameId(): string {
    return this.id;
  }

  get playerCharacter(): Character | null {
    return this.character;
  }

  get phase(): GamePhase {
    return this.currentPhase;
  }

  get location(): string {
    return this.currentLocation;
  }

  get history(): string[] {
    return [...this.narrativeHistory];
  }

  get gameMemories(): GameMemory[] {
    return [...this.memories];
  }

  get combat(): {
    participants: CombatParticipant[];
    currentTurn: number;
    isInCombat: boolean;
  } {
    return {
      participants: [...this.combatParticipants],
      currentTurn: this.currentTurn,
      isInCombat: this.currentPhase === 'combat'
    };
  }

  get lastResponse(): string | null {
    return this.lastAiResponse;
  }

  get timestamps(): { createdAt: Date; updatedAt: Date } {
    return {
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }

  setCharacter(character: Character): GameState {
    return this.copyWith({
      character,
      currentPhase: 'exploration',
      currentLocation: 'Starting Village'
    });
  }

  updatePhase(phase: GamePhase): GameState {
    return this.copyWith({ currentPhase: phase });
  }

  updateLocation(location: string): GameState {
    return this.copyWith({ currentLocation: location });
  }

  addNarrativeEntry(entry: string): GameState {
    const newHistory = [...this.narrativeHistory, entry];
    return this.copyWith({
      narrativeHistory: newHistory,
      lastAiResponse: entry
    });
  }

  addMemory(content: string, importance: 'low' | 'medium' | 'high'): GameState {
    const memory: GameMemory = {
      id: crypto.randomUUID(),
      content,
      importance,
      timestamp: new Date()
    };
    
    const newMemories = [...this.memories, memory];
    
    if (newMemories.length > 50) {
      const sortedMemories = newMemories
        .sort((a, b) => {
          const importanceOrder = { high: 3, medium: 2, low: 1 };
          return importanceOrder[b.importance] - importanceOrder[a.importance];
        })
        .slice(0, 40);
      
      return this.copyWith({ memories: sortedMemories });
    }
    
    return this.copyWith({ memories: newMemories });
  }

  startCombat(participants: CombatParticipant[]): GameState {
    const sortedParticipants = participants.sort((a, b) => b.initiative - a.initiative);
    return this.copyWith({
      currentPhase: 'combat',
      combatParticipants: sortedParticipants,
      currentTurn: 0
    });
  }

  nextCombatTurn(): GameState {
    if (this.currentPhase !== 'combat') {
      return this;
    }

    const nextTurn = (this.currentTurn + 1) % this.combatParticipants.length;
    return this.copyWith({ currentTurn: nextTurn });
  }

  endCombat(): GameState {
    return this.copyWith({
      currentPhase: 'exploration',
      combatParticipants: [],
      currentTurn: 0
    });
  }

  updateCharacter(character: Character): GameState {
    return this.copyWith({ character });
  }

  getImportantMemories(): GameMemory[] {
    return this.memories
      .filter(memory => memory.importance === 'high')
      .sort((a, b) => {
        // Defensive check: ensure timestamps are Date objects
        const timeA = a.timestamp instanceof Date ? a.timestamp.getTime() : new Date(a.timestamp).getTime();
        const timeB = b.timestamp instanceof Date ? b.timestamp.getTime() : new Date(b.timestamp).getTime();
        return timeB - timeA;
      })
      .slice(0, 10);
  }

  getRecentHistory(count: number = 5): string[] {
    return this.narrativeHistory.slice(-count);
  }

  private copyWith(overrides: Partial<{
    character: Character | null;
    currentPhase: GamePhase;
    currentLocation: string;
    narrativeHistory: string[];
    memories: GameMemory[];
    combatParticipants: CombatParticipant[];
    currentTurn: number;
    lastAiResponse: string | null;
  }>): GameState {
    return new GameState(
      this.id,
      overrides.character !== undefined ? overrides.character : this.character,
      overrides.currentPhase || this.currentPhase,
      overrides.currentLocation || this.currentLocation,
      overrides.narrativeHistory || this.narrativeHistory,
      overrides.memories || this.memories,
      overrides.combatParticipants || this.combatParticipants,
      overrides.currentTurn !== undefined ? overrides.currentTurn : this.currentTurn,
      overrides.lastAiResponse !== undefined ? overrides.lastAiResponse : this.lastAiResponse,
      this.createdAt,
      new Date()
    );
  }

  toSnapshot() {
    return {
      id: this.id,
      character: this.character,
      currentPhase: this.currentPhase,
      currentLocation: this.currentLocation,
      narrativeHistory: this.narrativeHistory,
      memories: this.memories,
      combatParticipants: this.combatParticipants,
      currentTurn: this.currentTurn,
      lastAiResponse: this.lastAiResponse,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}