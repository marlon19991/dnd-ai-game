import { NextRequest, NextResponse } from 'next/server';
import { CreateGameUseCase } from '@/application/use-cases/CreateGameUseCase';
import { getGameRepository } from '@/infrastructure/repositories/GameRepositorySingleton';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const gameRepository = getGameRepository();
    const createGameUseCase = new CreateGameUseCase(gameRepository);
    
    const result = await createGameUseCase.execute({
      gameId: body.gameId
    });
    
    return NextResponse.json({
      success: true,
      data: {
        gameId: result.gameState.gameId,
        phase: result.gameState.phase,
        location: result.gameState.location
      }
    });
  } catch (error) {
    console.error('Error creating game:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      },
      { status: 500 }
    );
  }
}