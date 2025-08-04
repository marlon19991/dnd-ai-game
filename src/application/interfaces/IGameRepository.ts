import { GameState } from '@/domain/entities/GameState';

export interface IGameRepository {
  save(gameState: GameState): Promise<void>;
  load(gameId: string): Promise<GameState | null>;
  delete(gameId: string): Promise<void>;
  list(): Promise<GameState[]>;
}