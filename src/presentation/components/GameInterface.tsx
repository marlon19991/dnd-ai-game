'use client';

import { useGameStore } from '@/presentation/stores/gameStore';
import GameFlow from './GameFlow';

export default function GameInterface() {
  const { gameState } = useGameStore();

  // Auto-fix missing abilities
  if (gameState?.character && !gameState.character.abilities) {
    gameState.character.abilities = {
      strength: '10',
      dexterity: '10',
      constitution: '10',
      intelligence: '10',
      wisdom: '10',
      charisma: '10'
    };
  }
  
  if (!gameState?.character) {
    return (
      <div className="max-w-6xl mx-auto p-4 bg-slate-900 text-white min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin text-4xl mb-4">🎲</div>
          <p className="text-amber-400 text-lg">Cargando juego...</p>
        </div>
      </div>
    );
  }

  return <GameFlow />;
}