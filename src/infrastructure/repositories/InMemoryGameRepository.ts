import { GameState } from '@/domain/entities/GameState';
import { Character } from '@/domain/entities/Character';
import { Ability } from '@/domain/value-objects/Ability';
import { HitPoints } from '@/domain/value-objects/HitPoints';
import { IGameRepository } from '@/application/interfaces/IGameRepository';

interface GameStateSnapshot {
  id: string;
  character: any | null;
  currentPhase: string;
  currentLocation: string;
  narrativeHistory: string[];
  memories: any[];
  combatParticipants: any[];
  currentTurn: number;
  lastAiResponse: string | null;
  createdAt: string;
  updatedAt: string;
}

export class InMemoryGameRepository implements IGameRepository {
  private games: Record<string, GameStateSnapshot> = {};
  public globalStorage?: Record<string, any>; // Injected by singleton

  private getStorage(): Record<string, GameStateSnapshot> {
    // Use injected global storage if available (for server-side persistence)
    if (this.globalStorage) {
      return this.globalStorage;
    }
    // Fallback to instance storage
    return this.games;
  }

  async save(gameState: GameState): Promise<void> {
    const snapshot = this.serializeGameState(gameState);
    const storage = this.getStorage();
    storage[gameState.gameId] = snapshot;
  }

  async load(gameId: string): Promise<GameState | null> {
    const storage = this.getStorage();
    const snapshot = storage[gameId];
    
    if (!snapshot) {
      return null;
    }

    return this.deserializeGameState(snapshot);
  }

  async delete(gameId: string): Promise<void> {
    const storage = this.getStorage();
    delete storage[gameId];
  }

  async list(): Promise<GameState[]> {
    const storage = this.getStorage();
    const gameStates: GameState[] = [];
    
    for (const snapshot of Object.values(storage)) {
      const gameState = this.deserializeGameState(snapshot);
      gameStates.push(gameState);
    }
    
    return gameStates.sort((a, b) => 
      b.timestamps.updatedAt.getTime() - a.timestamps.updatedAt.getTime()
    );
  }

  private serializeGameState(gameState: GameState): GameStateSnapshot {
    const snapshot = gameState.toSnapshot();
    return {
      ...snapshot,
      createdAt: snapshot.createdAt.toISOString(),
      updatedAt: snapshot.updatedAt.toISOString()
    };
  }

  private deserializeGameState(snapshot: GameStateSnapshot): GameState {
    let character: Character | null = null;
    
    if (snapshot.character) {
      const charData = snapshot.character;
      
      const abilities = {
        strength: Ability.create(charData.abilities.strength.value),
        dexterity: Ability.create(charData.abilities.dexterity.value),
        constitution: Ability.create(charData.abilities.constitution.value),
        intelligence: Ability.create(charData.abilities.intelligence.value),
        wisdom: Ability.create(charData.abilities.wisdom.value),
        charisma: Ability.create(charData.abilities.charisma.value)
      };

      const hitPoints = HitPoints.create(
        charData.hitPoints.current,
        charData.hitPoints.maximum
      );

      character = Character.create({
        id: charData.id,
        name: charData.name,
        race: charData.race,
        characterClass: charData.characterClass,
        level: charData.level,
        abilities,
        hitPoints,
        skills: charData.skills,
        inventory: charData.inventory
      });
    }

    // Fix memory timestamps - convert strings back to Date objects
    const fixedMemories = snapshot.memories.map(memory => ({
      ...memory,
      timestamp: typeof memory.timestamp === 'string' ? new Date(memory.timestamp) : memory.timestamp
    }));

    return GameState.fromSnapshot({
      ...snapshot,
      character,
      memories: fixedMemories,
      createdAt: new Date(snapshot.createdAt),
      updatedAt: new Date(snapshot.updatedAt)
    });
  }
}