'use client';

import { useState } from 'react';
import { useGameStore } from '@/presentation/stores/gameStore';
import DiceRoller from './DiceRoller';

export default function GameInterface() {
  const {
    gameState,
    currentNarrative,
    narrativeHistory,
    suggestedActions,
    pendingDiceRoll,
    lastDiceRoll,
    executePlayerAction,
    isLoading,
    error
  } = useGameStore();

  const [playerInput, setPlayerInput] = useState('');

  const handleSubmitAction = async (action: string) => {
    if (!action.trim()) return;
    
    setPlayerInput('');
    await executePlayerAction(action, lastDiceRoll || undefined);
  };

  const handleInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSubmitAction(playerInput);
  };

  if (!gameState?.character) {
    return <div>Loading game...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto p-4 bg-slate-900 text-white min-h-screen">
      {/* Character Info Header */}
      <div className="bg-slate-800 rounded-lg p-4 mb-6">
        <div className="flex flex-wrap items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-amber-400">{gameState.character.name}</h2>
            <p className="text-sm text-slate-300">
              Level {gameState.character.level} {gameState.character.race} {gameState.character.class}
            </p>
          </div>
          <div className="flex space-x-4 text-sm">
            <div>
              <span className="text-slate-400">HP:</span> 
              <span className="font-semibold text-green-400">{gameState.character.hitPoints}</span>
            </div>
            <div>
              <span className="text-slate-400">AC:</span> 
              <span className="font-semibold">{gameState.character.armorClass}</span>
            </div>
            <div>
              <span className="text-slate-400">Location:</span> 
              <span className="font-semibold text-blue-400">{gameState.location}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Game Area */}
        <div className="lg:col-span-2 space-y-4">
          {/* Current Narrative */}
          <div className="bg-slate-800 rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4 text-amber-400">Current Scene</h3>
            {currentNarrative ? (
              <div className="prose prose-invert max-w-none">
                <p className="text-slate-100 leading-relaxed whitespace-pre-wrap">
                  {currentNarrative}
                </p>
              </div>
            ) : (
              <p className="text-slate-400 italic">Your adventure begins...</p>
            )}
          </div>

          {/* Dice Rolling */}
          {pendingDiceRoll && (
            <div className="bg-amber-900 border border-amber-700 rounded-lg p-4">
              <h4 className="font-semibold text-amber-100 mb-2">Dice Roll Required</h4>
              <p className="text-amber-200 mb-3">
                {pendingDiceRoll.type === 'ability' && pendingDiceRoll.skill && 
                  `Make a ${pendingDiceRoll.skill} check (DC ${pendingDiceRoll.difficulty || 15})`}
                {pendingDiceRoll.type === 'attack' && 'Roll for attack'}
                {pendingDiceRoll.type === 'damage' && 'Roll for damage'}
                {pendingDiceRoll.type === 'saving_throw' && 'Make a saving throw'}
              </p>
              <DiceRoller />
            </div>
          )}

          {/* Player Input */}
          <div className="bg-slate-800 rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4 text-amber-400">What do you do?</h3>
            
            {/* Suggested Actions */}
            {suggestedActions && suggestedActions.length > 0 && (
              <div className="mb-4">
                <p className="text-sm text-slate-400 mb-2">Suggested actions:</p>
                <div className="flex flex-wrap gap-2">
                  {suggestedActions.map((action, index) => (
                    <button
                      key={index}
                      onClick={() => handleSubmitAction(action)}
                      disabled={isLoading}
                      className="px-3 py-1 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-sm rounded transition-colors"
                    >
                      {action}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Custom Input */}
            <form onSubmit={handleInputSubmit} className="space-y-3">
              <textarea
                value={playerInput}
                onChange={(e) => setPlayerInput(e.target.value)}
                placeholder="Describe what your character does..."
                className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none"
                rows={3}
                disabled={isLoading}
              />
              <div className="flex justify-between items-center">
                <div className="text-sm text-slate-400">
                  {lastDiceRoll && (
                    <span>Last roll: {lastDiceRoll.result?.notation} = {lastDiceRoll.result?.total}</span>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={!playerInput.trim() || isLoading}
                  className="px-6 py-2 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors"
                >
                  {isLoading ? 'Processing...' : 'Submit Action'}
                </button>
              </div>
            </form>
          </div>

          {/* Error Display */}
          {error && (
            <div className="bg-red-900 border border-red-700 text-red-100 px-4 py-3 rounded">
              {error}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Character Sheet */}
          <div className="bg-slate-800 rounded-lg p-4">
            <h3 className="text-lg font-semibold mb-3 text-amber-400">Character Sheet</h3>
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
            <h3 className="text-lg font-semibold mb-3 text-amber-400">Inventory</h3>
            <div className="space-y-1 text-sm">
              {gameState.character.inventory && gameState.character.inventory.length > 0 ? (
                gameState.character.inventory.map((item, index) => (
                  <div key={index} className="text-slate-300">• {item}</div>
                ))
              ) : (
                <p className="text-slate-400 italic">No items</p>
              )}
            </div>
          </div>

          {/* Recent History */}
          <div className="bg-slate-800 rounded-lg p-4">
            <h3 className="text-lg font-semibold mb-3 text-amber-400">Recent History</h3>
            <div className="space-y-2 text-sm max-h-60 overflow-y-auto">
              {narrativeHistory && narrativeHistory.slice(-6).map((entry, index) => (
                <div 
                  key={index} 
                  className={`p-2 rounded text-xs ${
                    entry.startsWith('Player:') 
                      ? 'bg-blue-900 text-blue-100' 
                      : 'bg-slate-700 text-slate-300'
                  }`}
                >
                  {entry}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}