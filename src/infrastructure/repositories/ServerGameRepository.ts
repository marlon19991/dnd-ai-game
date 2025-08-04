import { GameState } from '@/domain/entities/GameState';
import { Character } from '@/domain/entities/Character';
import { Ability } from '@/domain/value-objects/Ability';
import { HitPoints } from '@/domain/value-objects/HitPoints';
import { IGameRepository } from '@/application/interfaces/IGameRepository';
import { writeFile, readFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';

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

export class ServerGameRepository implements IGameRepository {
  private readonly gamesDir = path.join(process.cwd(), '.games');

  constructor() {
    // Ensure games directory exists
    if (!existsSync(this.gamesDir)) {
      mkdir(this.gamesDir, { recursive: true }).catch(console.error);
    }
  }

  async save(gameState: GameState): Promise<void> {
    try {
      const snapshot = this.serializeGameState(gameState);
      const filePath = path.join(this.gamesDir, `${gameState.gameId}.json`);
      await writeFile(filePath, JSON.stringify(snapshot, null, 2));
      console.log('💾 Game saved to file:', gameState.gameId);
    } catch (error) {
      console.error('❌ Error saving game:', error);
      throw error;
    }
  }

  async load(gameId: string): Promise<GameState | null> {
    try {
      const filePath = path.join(this.gamesDir, `${gameId}.json`);
      
      if (!existsSync(filePath)) {
        console.log('📖 Game file not found:', gameId);
        return null;
      }

      const data = await readFile(filePath, 'utf-8');
      const snapshot: GameStateSnapshot = JSON.parse(data);
      
      console.log('📖 Game loaded from file:', gameId);
      return this.deserializeGameState(snapshot);
    } catch (error) {
      console.error('❌ Error loading game:', gameId, error);
      return null;
    }
  }

  async delete(gameId: string): Promise<void> {
    try {
      const filePath = path.join(this.gamesDir, `${gameId}.json`);
      if (existsSync(filePath)) {
        await writeFile(filePath, ''); // Clear file instead of deleting for safety
      }
    } catch (error) {
      console.error('❌ Error deleting game:', error);
    }
  }

  async list(): Promise<GameState[]> {
    // For simplicity, return empty array. Can be implemented later if needed.
    return [];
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