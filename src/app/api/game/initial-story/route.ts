import { NextRequest, NextResponse } from 'next/server';
import { GenerateInitialStoryUseCase } from '@/application/use-cases/GenerateInitialStoryUseCase';
import { getGameRepository } from '@/infrastructure/repositories/GameRepositorySingleton';
import { GeminiNarrativeService } from '@/infrastructure/services/GeminiNarrativeService';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { gameId } = body;
    
    if (!gameId) {
      return NextResponse.json(
        { success: false, error: 'Missing required field: gameId' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { success: false, error: 'Gemini API key not configured' },
        { status: 500 }
      );
    }
    
    const gameRepository = getGameRepository();
    const narrativeService = new GeminiNarrativeService(apiKey);
    
    const generateInitialStoryUseCase = new GenerateInitialStoryUseCase(
      gameRepository,
      narrativeService
    );
    
    const result = await generateInitialStoryUseCase.execute({ gameId });
    
    return NextResponse.json({
      success: true,
      data: {
        narrative: result.narrative,
        gameState: {
          phase: result.gameState.phase,
          location: result.gameState.location,
          character: result.gameState.playerCharacter ? {
            id: result.gameState.playerCharacter.characterId,
            name: result.gameState.playerCharacter.characterName,
            race: result.gameState.playerCharacter.characterRace,
            class: result.gameState.playerCharacter.characterClass,
            level: result.gameState.playerCharacter.characterLevel,
            hitPoints: result.gameState.playerCharacter.characterHitPoints.toString(),
            armorClass: result.gameState.playerCharacter.characterArmorClass || 10,
            abilities: result.gameState.playerCharacter.characterAbilities ? {
              strength: result.gameState.playerCharacter.characterAbilities.strength?.value?.toString() || '10',
              dexterity: result.gameState.playerCharacter.characterAbilities.dexterity?.value?.toString() || '10',
              constitution: result.gameState.playerCharacter.characterAbilities.constitution?.value?.toString() || '10',
              intelligence: result.gameState.playerCharacter.characterAbilities.intelligence?.value?.toString() || '10',
              wisdom: result.gameState.playerCharacter.characterAbilities.wisdom?.value?.toString() || '10',
              charisma: result.gameState.playerCharacter.characterAbilities.charisma?.value?.toString() || '10'
            } : {
              strength: '10',
              dexterity: '10', 
              constitution: '10',
              intelligence: '10',
              wisdom: '10',
              charisma: '10'
            },
            inventory: result.gameState.playerCharacter.characterInventory || []
          } : null
        },
        suggestedActions: result.suggestedActions,
        imagePrompt: result.imagePrompt
      }
    });
  } catch (error) {
    console.error('Error generating initial story:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}