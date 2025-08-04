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

    // If no dice roll provided, check if one is needed first
    if (!request.diceRoll) {
      const diceRequirement = this.checkIfDiceRollNeeded(request.playerAction, gameState);
      if (diceRequirement) {
        // Return immediately without generating narrative - wait for dice roll
        return {
          gameState,
          narrative: '', // No narrative until dice are rolled
          requiresDiceRoll: diceRequirement
        };
      }
    }

    // Generate narrative with dice result if present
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

  private checkIfDiceRollNeeded(playerAction: string, gameState: GameState): { type: 'ability' | 'attack' | 'damage' | 'saving_throw'; skill?: string; difficulty?: number } | null {
    const action = playerAction.toLowerCase();
    
    // Movement/navigation actions (NO dice needed)
    if (action.includes('dirigir') || action.includes('ir a') || action.includes('caminar') || 
        action.includes('acercar') || action.includes('entrar en') || action.includes('salir de') ||
        action.includes('moverse') || action.includes('move to') || action.includes('go to')) {
      return null; // Simple movement doesn't need dice
    }
    
    // Simple conversational actions (NO dice needed)
    if (action.includes('saludar') || action.includes('decir hola') || action.includes('preguntar') ||
        action.includes('responder') || action.includes('continuar conversación')) {
      return null; // Basic talking doesn't need dice
    }
    
    // Combat actions (dice needed)
    if (gameState.phase === 'combat' && (action.includes('attack') || action.includes('golpear') || action.includes('luchar'))) {
      return { type: 'attack', difficulty: 15 };
    }
    
    // Challenging social actions (dice needed)
    if (action.includes('persuad') || action.includes('convenc') || action.includes('negociar') ||
        action.includes('rogar') || action.includes('suplicar')) {
      return { type: 'ability', skill: 'Persuasión', difficulty: 15 };
    }
    
    if (action.includes('intimid') || action.includes('amenaz') || action.includes('asustar') ||
        action.includes('exigir') || action.includes('forzar')) {
      return { type: 'ability', skill: 'Intimidation', difficulty: 15 };
    }
    
    if (action.includes('engañ') || action.includes('mentir') || action.includes('decep') ||
        action.includes('inventar') || action.includes('ocultar la verdad')) {
      return { type: 'ability', skill: 'Deception', difficulty: 15 };
    }
    
    // Perception/investigation (dice needed)
    if (action.includes('buscar') || action.includes('examin') || action.includes('inspect') ||
        action.includes('investigar') || action.includes('revisar') || action.includes('mirar detenidamente')) {
      return { type: 'ability', skill: 'Investigation', difficulty: 15 };
    }
    
    if (action.includes('escuch') || action.includes('observ') || action.includes('percib') ||
        action.includes('notar') || action.includes('detectar') || action.includes('oír')) {
      return { type: 'ability', skill: 'Perception', difficulty: 15 };
    }
    
    if (action.includes('insight') || action.includes('intuición') || action.includes('leer') || 
        action.includes('analiz') || action.includes('entender motivos') || action.includes('dudar')) {
      return { type: 'ability', skill: 'Insight', difficulty: 15 };
    }
    
    // Physical actions (dice needed)
    if (action.includes('sigilo') || action.includes('ocultar') || action.includes('escond') || 
        action.includes('stealth') || action.includes('deslizar') || action.includes('pasar desapercibido')) {
      return { type: 'ability', skill: 'Stealth', difficulty: 15 };
    }
    
    if (action.includes('saltar') || action.includes('escalar') || action.includes('nadar') ||
        action.includes('trepar') || action.includes('correr') || action.includes('empujar') ||
        action.includes('levantar') || action.includes('romper') || action.includes('forzar puerta')) {
      return { type: 'ability', skill: 'Athletics', difficulty: 15 };
    }
    
    // If it's a complex action but doesn't match patterns, assume no dice needed
    // This favors storytelling over constant dice rolling
    return null;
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