import { GameState } from '@/domain/entities/GameState';
import { Character } from '@/domain/entities/Character';
import { DiceRoll } from '@/domain/value-objects/DiceRoll';
import { IGameRepository } from '../interfaces/IGameRepository';
import { INarrativeService, NarrativeRequest } from '../interfaces/INarrativeService';
import { IDiceService } from '@/domain/services/DiceService';

export interface ProcessPlayerActionRequest {
  gameId: string;
  playerAction: string;
  diceRoll?: DiceRoll;
}

export interface ProcessPlayerActionResponse {
  gameState: GameState;
  narrative: string;
  suggestedActions?: string[];
  requiresDiceRoll?: {
    type: 'ability' | 'attack' | 'damage' | 'saving_throw';
    skill?: string;
    difficulty?: number;
  };
  imagePrompt?: string;
}

export class ProcessPlayerActionUseCase {
  constructor(
    private readonly gameRepository: IGameRepository,
    private readonly narrativeService: INarrativeService,
    private readonly diceService: IDiceService
  ) {}

  async execute(request: ProcessPlayerActionRequest): Promise<ProcessPlayerActionResponse> {
    const gameState = await this.gameRepository.load(request.gameId);
    if (!gameState) {
      throw new Error(`Game with ID ${request.gameId} not found`);
    }

    const character = gameState.playerCharacter;
    if (!character) {
      throw new Error('No character found in game state');
    }

    let actionDescription = request.playerAction;
    if (request.diceRoll) {
      actionDescription += ` (Rolled: ${request.diceRoll.toString()})`;
    }

    const narrativeRequest: NarrativeRequest = {
      playerAction: actionDescription,
      gameState,
      character
    };

    const narrativeResponse = await this.narrativeService.generateNarrative(narrativeRequest);

    let updatedGameState = gameState.addNarrativeEntry(narrativeResponse.content);

    if (narrativeResponse.stateChanges) {
      const changes = narrativeResponse.stateChanges;
      
      if (changes.location) {
        updatedGameState = updatedGameState.updateLocation(changes.location);
      }
      
      if (changes.phase) {
        updatedGameState = updatedGameState.updatePhase(changes.phase);
      }
      
      if (changes.combatParticipants && changes.phase === 'combat') {
        const participants = changes.combatParticipants.map(p => ({
          id: crypto.randomUUID(),
          name: p.name,
          initiative: p.initiative,
          hitPoints: p.hitPoints,
          armorClass: p.armorClass,
          isPlayer: false
        }));

        const playerInitiative = this.diceService.rollInitiative(
          character.characterAbilities.dexterity.modifier
        );

        participants.push({
          id: character.characterId,
          name: character.characterName,
          initiative: playerInitiative.total,
          hitPoints: character.characterHitPoints.currentHitPoints,
          armorClass: character.armorClass,
          isPlayer: true
        });

        updatedGameState = updatedGameState.startCombat(participants);
      }
    }

    if (this.isImportantEvent(narrativeResponse.content, gameState.phase)) {
      updatedGameState = updatedGameState.addMemory(
        narrativeResponse.content,
        'high'
      );
    }

    await this.gameRepository.save(updatedGameState);

    return {
      gameState: updatedGameState,
      narrative: narrativeResponse.content,
      suggestedActions: narrativeResponse.suggestedActions,
      requiresDiceRoll: narrativeResponse.requiresDiceRoll,
      imagePrompt: narrativeResponse.imagePrompt
    };
  }

  private isImportantEvent(narrative: string, phase: string): boolean {
    const importantKeywords = [
      'combat', 'battle', 'fight', 'attack', 'damage', 'death',
      'treasure', 'gold', 'magic', 'artifact', 'spell',
      'quest', 'mission', 'objective', 'goal',
      'npc', 'character', 'villain', 'ally',
      'location', 'town', 'dungeon', 'cave', 'castle'
    ];

    const lowerNarrative = narrative.toLowerCase();
    const hasImportantKeywords = importantKeywords.some(keyword => 
      lowerNarrative.includes(keyword)
    );

    return hasImportantKeywords || phase === 'combat';
  }
}