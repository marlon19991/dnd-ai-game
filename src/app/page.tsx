'use client';

import { useEffect } from 'react';
import { useGameStore } from '@/presentation/stores/gameStore';
import CharacterCreation from '@/presentation/components/CharacterCreation';
import GameInterface from '@/presentation/components/GameInterface';

export default function Home() {
  const { 
    gameId, 
    gameState, 
    createGame, 
    isLoading, 
    error, 
    clearError 
  } = useGameStore();

  useEffect(() => {
    if (!gameId && !isLoading) {
      createGame();
    }
  }, [gameId, createGame, isLoading]);

  const handleStartNewGame = async () => {
    clearError();
    await createGame();
  };

  if (isLoading && !gameState) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin text-6xl mb-4">🎲</div>
          <p className="text-amber-400 text-xl mb-2">Inicializando tu aventura...</p>
          <p className="text-slate-400 text-sm">Creando el mundo y preparando tu historia</p>
          <div className="mt-6">
            <button
              onClick={handleStartNewGame}
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded transition-colors"
            >
              Reintentar
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (error && !gameState) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-4">💀</div>
          <h1 className="text-red-400 text-2xl font-bold mb-4">Adventure Failed to Start</h1>
          <p className="text-slate-300 mb-6">{error}</p>
          <button
            onClick={handleStartNewGame}
            className="px-6 py-3 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-lg transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!gameState) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🎲</div>
          <p className="text-white text-xl">Loading...</p>
        </div>
      </div>
    );
  }

  // Show character creation if no character exists
  if (gameState.phase === 'creation' || !gameState.character) {
    return (
      <div className="min-h-screen bg-slate-900">
        <div className="container mx-auto py-8">
          <div className="text-center mb-8">
            <h1 className="text-5xl font-bold text-amber-400 mb-4">
              D&D AI Adventure
            </h1>
            <p className="text-slate-300 text-lg">
              Embark on an epic journey guided by artificial intelligence
            </p>
          </div>
          <CharacterCreation />
        </div>
      </div>
    );
  }

  // Show main game interface
  return (
    <div className="min-h-screen bg-slate-900">
      <div className="container mx-auto">
        <div className="text-center py-6">
          <h1 className="text-3xl font-bold text-amber-400 mb-2">
            D&D AI Adventure
          </h1>
          <div className="flex items-center justify-center space-x-4">
            <span className="text-slate-400">Phase: {gameState.phase}</span>
            <button
              onClick={handleStartNewGame}
              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white text-sm rounded transition-colors"
            >
              New Game
            </button>
          </div>
        </div>
        <GameInterface />
      </div>
    </div>
  );
}
