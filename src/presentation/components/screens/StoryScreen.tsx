'use client';

import { useState, useEffect, useRef } from 'react';
import { useGameStore } from '@/presentation/stores/gameStore';
import LoadingOverlay from '../LoadingOverlay';

export default function StoryScreen() {
  const {
    gameState,
    currentNarrative,
    narrativeHistory,
    suggestedActions,
    executePlayerAction,
    isLoading
  } = useGameStore();

  const [playerInput, setPlayerInput] = useState('');
  const narrativeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (narrativeRef.current) {
      narrativeRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [currentNarrative]);

  const handleSubmitAction = (action: string) => {
    if (!action.trim()) return;
    setPlayerInput('');
    executePlayerAction(action);
  };

  const handleInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSubmitAction(playerInput);
  };

  if (!gameState?.character) {
    return <div>Cargando juego...</div>;
  }

  return (
    <>
      {isLoading && <LoadingOverlay />}
      
      {/* Character Header */}
      <div className="bg-slate-800 rounded-lg p-4 mb-6">
        <div className="flex flex-wrap items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-amber-400">{gameState.character.name}</h2>
            <p className="text-sm text-slate-300">
              Level {gameState.character.level} {gameState.character.race} {gameState.character.class}
            </p>
          </div>
          <div className="flex space-x-4 text-sm">
            <div><span className="text-slate-400">HP:</span> <span className="font-semibold text-green-400">{gameState.character.hitPoints}</span></div>
            <div><span className="text-slate-400">AC:</span> <span className="font-semibold">{gameState.character.armorClass}</span></div>
            <div><span className="text-slate-400">Location:</span> <span className="font-semibold text-blue-400">{gameState.location}</span></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          {/* Story Section */}
          <div ref={narrativeRef} className="bg-slate-800 rounded-lg p-6 min-h-[200px]">
            <h3 className="text-lg font-semibold mb-4 text-amber-400">Escena Actual</h3>
            <div className="prose prose-invert max-w-none">
              <p className="text-slate-100 leading-relaxed whitespace-pre-wrap">
                {currentNarrative || 'Tu aventura comienza...'}
              </p>
            </div>
          </div>

          {/* Actions Section */}
          <div className="bg-slate-800 rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4 text-amber-400">¿Qué haces?</h3>
            
            {/* Suggested Actions */}
            {suggestedActions.length > 0 && (
              <div className="mb-6">
                <p className="text-sm text-slate-400 mb-3">Acciones sugeridas:</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {suggestedActions.map((action, index) => {
                    const requiresDice = action.includes('🔍') || action.includes('🎯') || action.includes('👀');
                    return (
                      <button
                        key={index}
                        onClick={() => handleSubmitAction(action)}
                        disabled={isLoading}
                        className={`p-3 text-left rounded transition-colors ${
                          requiresDice 
                            ? 'bg-amber-700 hover:bg-amber-600 border border-amber-500' 
                            : 'bg-slate-700 hover:bg-slate-600'
                        } disabled:opacity-50 text-sm`}
                      >
                        {action}
                        {requiresDice && <div className="text-xs text-amber-300 mt-1">Requiere tirada</div>}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Custom Action Input */}
            <div className="border-t border-slate-700 pt-4">
              <p className="text-sm text-slate-400 mb-2">Acción personalizada:</p>
              <form onSubmit={handleInputSubmit} className="space-y-3">
                <textarea
                  value={playerInput}
                  onChange={(e) => setPlayerInput(e.target.value)}
                  placeholder="Describe lo que hace tu personaje..."
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
                  rows={3}
                  disabled={isLoading}
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!playerInput.trim() || isLoading}
                    className="px-6 py-2 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors"
                  >
                    Enviar Acción
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Character Sheet */}
          <div className="bg-slate-800 rounded-lg p-4">
            <h3 className="text-lg font-semibold mb-3 text-amber-400">Hoja de Personaje</h3>
            <div className="space-y-2 text-sm">
              <div className="grid grid-cols-2 gap-2">
                {gameState.character.abilities && Object.entries(gameState.character.abilities).map(([ability, value]) => (
                  <div key={ability} className="flex justify-between">
                    <span className="capitalize text-slate-300">{ability.slice(0, 3)}:</span>
                    <span className="font-semibold">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Inventory */}
          <div className="bg-slate-800 rounded-lg p-4">
            <h3 className="text-lg font-semibold mb-3 text-amber-400">Inventario</h3>
            <div className="space-y-1 text-sm">
              {gameState.character.inventory && gameState.character.inventory.length > 0 ? (
                gameState.character.inventory.map((item, index) => <div key={index} className="text-slate-300">• {item}</div>)
              ) : (
                <p className="text-slate-400 italic">Sin objetos</p>
              )}
            </div>
          </div>

          {/* Recent History */}
          <div className="bg-slate-800 rounded-lg p-4">
            <h3 className="text-lg font-semibold mb-3 text-amber-400">Historia Reciente</h3>
            <div className="space-y-2 text-sm max-h-60 overflow-y-auto">
              {narrativeHistory && narrativeHistory.slice(-6).map((entry, index) => (
                <div key={index} className={`p-2 rounded text-xs ${entry?.startsWith('*Player:*') ? 'bg-blue-900 text-blue-100' : entry?.startsWith('*Roll:*') ? 'bg-amber-900 text-amber-100' : 'bg-slate-700 text-slate-300'}`}>
                  {entry}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}