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

export class LocalStorageGameRepository implements IGameRepository {
  private readonly storageKey = 'dnd-ai-games';

  async save(gameState: GameState): Promise<void> {
    const games = this.loadAllGames();
    const snapshot = this.serializeGameState(gameState);
    games[gameState.gameId] = snapshot;
    
    if (typeof window !== 'undefined') {
      localStorage.setItem(this.storageKey, JSON.stringify(games));
    }
  }

  async load(gameId: string): Promise<GameState | null> {
    const games = this.loadAllGames();
    const snapshot = games[gameId];
    
    if (!snapshot) {
      return null;
    }

    return this.deserializeGameState(snapshot);
  }

  async delete(gameId: string): Promise<void> {
    const games = this.loadAllGames();
    delete games[gameId];
    
    if (typeof window !== 'undefined') {
      localStorage.setItem(this.storageKey, JSON.stringify(games));
    }
  }

  async list(): Promise<GameState[]> {
    const games = this.loadAllGames();
    const gameStates: GameState[] = [];
    
    for (const snapshot of Object.values(games)) {
      const gameState = this.deserializeGameState(snapshot);
      gameStates.push(gameState);
    }
    
    return gameStates.sort((a, b) => 
      b.timestamps.updatedAt.getTime() - a.timestamps.updatedAt.getTime()
    );
  }

  private loadAllGames(): Record<string, GameStateSnapshot> {
    if (typeof window === 'undefined') {
      return {};
    }

    const stored = localStorage.getItem(this.storageKey);
    return stored ? JSON.parse(stored) : {};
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

    return GameState.fromSnapshot({
      ...snapshot,
      character,
      createdAt: new Date(snapshot.createdAt),
      updatedAt: new Date(snapshot.updatedAt)
    });
  }
}