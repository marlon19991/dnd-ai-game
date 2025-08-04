import { GameState } from '@/domain/entities/GameState';
import { IGameRepository } from '../interfaces/IGameRepository';

export interface CreateGameRequest {
  gameId?: string;
}

export interface CreateGameResponse {
  gameState: GameState;
}

export class CreateGameUseCase {
  constructor(private readonly gameRepository: IGameRepository) {}

  async execute(request: CreateGameRequest = {}): Promise<CreateGameResponse> {
    const gameId = request.gameId || crypto.randomUUID();
    const gameState = GameState.create(gameId);
    
    await this.gameRepository.save(gameState);
    
    return { gameState };
  }
}