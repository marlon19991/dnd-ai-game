import { GameState } from '@/domain/entities/GameState';
import { Character } from '@/domain/entities/Character';

export interface NarrativeRequest {
  playerAction: string;
  gameState: GameState;
  character: Character;
}

export interface NarrativeResponse {
  content: string;
  suggestedActions?: string[];
  requiresDiceRoll?: {
    type: 'ability' | 'attack' | 'damage' | 'saving_throw';
    skill?: string;
    difficulty?: number;
  };
  stateChanges?: {
    location?: string;
    phase?: 'exploration' | 'combat' | 'dialogue' | 'rest';
    combatParticipants?: Array<{
      name: string;
      hitPoints: number;
      armorClass: number;
      initiative: number;
    }>;
  };
  imagePrompt?: string;
}

export interface INarrativeService {
  generateNarrative(request: NarrativeRequest): Promise<NarrativeResponse>;
  generateInitialStory(character: Character): Promise<NarrativeResponse>;
}