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
            name: result.gameState.playerCharacter.characterName,
            hitPoints: result.gameState.playerCharacter.characterHitPoints.toString(),
            level: result.gameState.playerCharacter.characterLevel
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