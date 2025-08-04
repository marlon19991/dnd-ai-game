import { GameState } from '@/domain/entities/GameState';
import { Character } from '@/domain/entities/Character';
import { IGameRepository } from '../interfaces/IGameRepository';
import { INarrativeService, NarrativeResponse } from '../interfaces/INarrativeService';

export interface GenerateInitialStoryRequest {
  gameId: string;
}

export interface GenerateInitialStoryResponse {
  gameState: GameState;
  narrative: string;
  suggestedActions?: string[];
  imagePrompt?: string;
}

export class GenerateInitialStoryUseCase {
  constructor(
    private readonly gameRepository: IGameRepository,
    private readonly narrativeService: INarrativeService
  ) {}

  async execute(request: GenerateInitialStoryRequest): Promise<GenerateInitialStoryResponse> {
    const gameState = await this.gameRepository.load(request.gameId);
    if (!gameState) {
      throw new Error(`Game with ID ${request.gameId} not found`);
    }

    const character = gameState.playerCharacter;
    if (!character) {
      throw new Error('No character found in game state');
    }

    console.log('🎭 Generating initial story for game:', request.gameId);
    
    // Generar la historia inicial usando Gemini
    const narrativeResponse = await this.narrativeService.generateInitialStory(character);

    // Actualizar el estado del juego con la historia inicial
    let updatedGameState = gameState
      .addNarrativeEntry(narrativeResponse.content)
      .addMemory('Llegada al pueblo de Millbrook', 'high')
      .updatePhase('exploration');

    // Si la historia inicial incluye cambios de estado, aplicarlos
    if (narrativeResponse.stateChanges) {
      const changes = narrativeResponse.stateChanges;
      
      if (changes.location) {
        updatedGameState = updatedGameState.updateLocation(changes.location);
      }
      
      if (changes.phase) {
        updatedGameState = updatedGameState.updatePhase(changes.phase);
      }
    }

    await this.gameRepository.save(updatedGameState);

    return {
      gameState: updatedGameState,
      narrative: narrativeResponse.content,
      suggestedActions: narrativeResponse.suggestedActions,
      imagePrompt: narrativeResponse.imagePrompt
    };
  }
}