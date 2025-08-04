import { NextRequest, NextResponse } from 'next/server';
import { ProcessPlayerActionUseCase } from '@/application/use-cases/ProcessPlayerActionUseCase';
import { getGameRepository } from '@/infrastructure/repositories/GameRepositorySingleton';
import { GeminiNarrativeService } from '@/infrastructure/services/GeminiNarrativeService';
import { DiceService } from '@/domain/services/DiceService';
import { DiceRoll } from '@/domain/value-objects/DiceRoll';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { gameId, playerAction, diceRoll } = body;
    
    if (!gameId || !playerAction) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields: gameId, playerAction' },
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
    const diceService = new DiceService();
    
    const processActionUseCase = new ProcessPlayerActionUseCase(
      gameRepository,
      narrativeService,
      diceService
    );

    let parsedDiceRoll: DiceRoll | undefined;
    if (diceRoll) {
      parsedDiceRoll = DiceRoll.create(
        diceRoll.diceType,
        diceRoll.count || 1,
        diceRoll.modifier || 0
      );
    }
    
    const result = await processActionUseCase.execute({
      gameId,
      playerAction,
      diceRoll: parsedDiceRoll
    });
    
    return NextResponse.json({
      success: true,
      data: {
        narrative: result.narrative,
        gameState: {
          phase: result.gameState.phase,
          location: result.gameState.location,
          character: result.gameState.playerCharacter ? {
            name: result.gameState.playerCharacter.characterName,
            hitPoints: result.gameState.playerCharacter.characterHitPoints.toString(),
            level: result.gameState.playerCharacter.characterLevel
          } : null
        },
        suggestedActions: result.suggestedActions,
        requiresDiceRoll: result.requiresDiceRoll,
        imagePrompt: result.imagePrompt
      }
    });
  } catch (error) {
    console.error('Error processing player action:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}