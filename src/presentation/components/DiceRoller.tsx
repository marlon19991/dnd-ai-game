'use client';

import { useState } from 'react';
import { useGameStore } from '@/presentation/stores/gameStore';

type DiceType = 'd4' | 'd6' | 'd8' | 'd10' | 'd12' | 'd20' | 'd100';

export default function DiceRoller() {
  const { rollDice, lastDiceRoll, pendingDiceRoll, executePlayerAction } = useGameStore();
  const [selectedDice, setSelectedDice] = useState<DiceType>('d20');
  const [count, setCount] = useState(1);
  const [modifier, setModifier] = useState(0);
  const [isRolling, setIsRolling] = useState(false);
  const [showResult, setShowResult] = useState(false);

  const diceTypes: { value: DiceType; label: string; sides: number; description: string }[] = [
    { value: 'd4', label: 'D4', sides: 4, description: 'Dado de 4 caras' },
    { value: 'd6', label: 'D6', sides: 6, description: 'Dado de 6 caras' },
    { value: 'd8', label: 'D8', sides: 8, description: 'Dado de 8 caras' },
    { value: 'd10', label: 'D10', sides: 10, description: 'Dado de 10 caras' },
    { value: 'd12', label: 'D12', sides: 12, description: 'Dado de 12 caras' },
    { value: 'd20', label: 'D20', sides: 20, description: 'Dado de 20 caras (principal)' },
    { value: 'd100', label: 'D100', sides: 100, description: 'Dado percentil' },
  ];

  const handleRoll = async () => {
    setIsRolling(true);
    setShowResult(false);
    
    // Add rolling animation delay
    setTimeout(() => {
      rollDice({
        diceType: selectedDice,
        count,
        modifier
      });
      setIsRolling(false);
      setShowResult(true);
      
      // Auto-submit if there's a pending dice roll
      if (pendingDiceRoll) {
        setTimeout(() => {
          const diceResult = lastDiceRoll;
          if (diceResult?.result) {
            executePlayerAction(`Tiré ${diceResult.result.notation} = ${diceResult.result.total}`, diceResult);
          }
        }, 1500);
      }
    }, 1000);
  };

  const quickRoll = (diceType: DiceType, rollModifier: number = 0) => {
    setIsRolling(true);
    setShowResult(false);
    
    setTimeout(() => {
      rollDice({
        diceType,
        count: 1,
        modifier: rollModifier
      });
      setIsRolling(false);
      setShowResult(true);
      
      // Auto-submit if there's a pending dice roll
      if (pendingDiceRoll) {
        setTimeout(() => {
          const diceResult = lastDiceRoll;
          if (diceResult?.result) {
            executePlayerAction(`Tiré ${diceResult.result.notation} = ${diceResult.result.total}`, diceResult);
          }
        }, 1500);
      }
    }, 800);
  };

  const interpretResult = (roll: number, diceType: DiceType, difficulty?: number): string => {
    if (difficulty) {
      if (roll >= difficulty) {
        const margin = roll - difficulty;
        if (margin >= 10) return '¡Éxito crítico!';
        if (margin >= 5) return '¡Éxito excelente!';
        return '¡Éxito!';
      } else {
        const margin = difficulty - roll;
        if (margin <= 2) return 'Fracaso por poco';
        if (margin >= 10) return 'Fracaso crítico';
        return 'Fracaso';
      }
    }
    
    if (diceType === 'd20') {
      if (roll === 20) return '¡Natural 20! ¡Éxito crítico!';
      if (roll === 1) return 'Natural 1... fracaso crítico';
      if (roll >= 15) return 'Excelente resultado';
      if (roll >= 10) return 'Buen resultado';
      if (roll <= 5) return 'Resultado bajo';
    }
    
    return `Resultado: ${roll}`;
  };

  const translateRollType = (type: string): string => {
    const translations = {
      'ability': 'prueba de habilidad',
      'attack': 'ataque',
      'damage': 'daño',
      'saving_throw': 'tirada de salvación'
    };
    return translations[type as keyof typeof translations] || type;
  };

  const translateSkill = (skill: string): string => {
    const translations = {
      'athletics': 'atletismo',
      'acrobatics': 'acrobacias',
      'stealth': 'sigilo',
      'perception': 'percepción',
      'investigation': 'investigación',
      'insight': 'perspicacia',
      'intimidation': 'intimidación',
      'persuasion': 'persuasión',
      'deception': 'engaño',
      'performance': 'actuación',
      'sleight_of_hand': 'juego de manos',
      'survival': 'supervivencia',
      'nature': 'naturaleza',
      'medicine': 'medicina',
      'religion': 'religión',
      'arcana': 'arcanos',
      'history': 'historia'
    };
    return translations[skill as keyof typeof translations] || skill;
  };

  return (
    <div className="bg-slate-800 rounded-lg p-6">
      <h3 className="text-lg font-semibold mb-4 text-amber-400">🎲 Tirador de Dados</h3>
      
      {/* Quick Roll Buttons */}
      <div className="mb-6">
        <p className="text-sm text-slate-400 mb-2">Tiradas Rápidas:</p>
        <div className="grid grid-cols-4 gap-2">
          {diceTypes.slice(0, 4).map(dice => (
            <button
              key={dice.value}
              onClick={() => quickRoll(dice.value)}
              disabled={isRolling}
              className="px-3 py-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-sm rounded transition-colors"
              title={dice.description}
            >
              {dice.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-2 mt-2">
          {diceTypes.slice(4).map(dice => (
            <button
              key={dice.value}
              onClick={() => quickRoll(dice.value)}
              disabled={isRolling}
              className="px-3 py-2 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 text-sm rounded transition-colors"
              title={dice.description}
            >
              {dice.label}
            </button>
          ))}
        </div>
      </div>

      {/* Custom Roll */}
      <div className="border-t border-slate-600 pt-4">
        <p className="text-sm text-slate-400 mb-3">Tirada Personalizada:</p>
        
        <div className="grid grid-cols-3 gap-3 mb-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Tipo de Dado</label>
            <select
              value={selectedDice}
              onChange={(e) => setSelectedDice(e.target.value as DiceType)}
              className="w-full px-2 py-1 bg-slate-700 border border-slate-600 rounded text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              {diceTypes.map(dice => (
                <option key={dice.value} value={dice.value}>
                  {dice.label} - {dice.description}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Cantidad</label>
            <input
              type="number"
              min="1"
              max="10"
              value={count}
              onChange={(e) => setCount(Math.max(1, Math.min(10, parseInt(e.target.value) || 1)))}
              className="w-full px-2 py-1 bg-slate-700 border border-slate-600 rounded text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-400 mb-1">Modificador</label>
            <input
              type="number"
              min="-10"
              max="20"
              value={modifier}
              onChange={(e) => setModifier(parseInt(e.target.value) || 0)}
              className="w-full px-2 py-1 bg-slate-700 border border-slate-600 rounded text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
        </div>

        <button
          onClick={handleRoll}
          disabled={isRolling}
          className="w-full px-4 py-2 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors"
        >
          {isRolling ? 'Tirando...' : `Tirar ${count}${selectedDice}${modifier >= 0 ? '+' : ''}${modifier || ''}`}
        </button>
      </div>

      {/* Roll Result */}
      {lastDiceRoll?.result && showResult && (
        <div className="mt-6 p-4 bg-slate-700 rounded-lg border-l-4 border-amber-500">
          <div className="text-center">
            <div className="text-3xl font-bold text-amber-400 mb-2">
              {lastDiceRoll.result.total}
            </div>
            <div className="text-sm text-slate-300 mb-2">
              {lastDiceRoll.result.notation}
            </div>
            
            {/* Interpretation */}
            <div className="mb-3">
              <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                lastDiceRoll.diceType === 'd20' && lastDiceRoll.result.rolls[0] === 20 
                  ? 'bg-green-600 text-green-100'
                  : lastDiceRoll.diceType === 'd20' && lastDiceRoll.result.rolls[0] === 1
                  ? 'bg-red-600 text-red-100'
                  : lastDiceRoll.result.total >= 15
                  ? 'bg-blue-600 text-blue-100'
                  : lastDiceRoll.result.total >= 10
                  ? 'bg-amber-600 text-amber-100'
                  : 'bg-slate-600 text-slate-100'
              }`}>
                {interpretResult(lastDiceRoll.result.total, lastDiceRoll.diceType, pendingDiceRoll?.difficulty)}
              </span>
            </div>

            {/* Individual rolls for multiple dice */}
            {lastDiceRoll.result.rolls.length > 1 && (
              <div className="text-xs text-slate-400 mt-2 mb-2">
                Tiradas individuales: [{lastDiceRoll.result.rolls.join(', ')}]
              </div>
            )}

            {/* Special D20 indicators */}
            {lastDiceRoll.diceType === 'd20' && (
              <div className="mt-2">
                {lastDiceRoll.result.rolls[0] === 20 && (
                  <div className="flex items-center justify-center space-x-2">
                    <span className="text-2xl">🎉</span>
                    <span className="text-green-400 font-bold">¡Natural 20!</span>
                    <span className="text-2xl">🎉</span>
                  </div>
                )}
                {lastDiceRoll.result.rolls[0] === 1 && (
                  <div className="flex items-center justify-center space-x-2">
                    <span className="text-2xl">💀</span>
                    <span className="text-red-400 font-bold">Natural 1...</span>
                    <span className="text-2xl">💀</span>
                  </div>
                )}
              </div>
            )}

            {/* Context for pending rolls */}
            {pendingDiceRoll && (
              <div className="mt-3 p-2 bg-amber-900 bg-opacity-50 rounded">
                <p className="text-amber-200 text-xs">
                  Tirada para: {translateRollType(pendingDiceRoll.type)}
                  {pendingDiceRoll.skill && ` (${translateSkill(pendingDiceRoll.skill)})`}
                  {pendingDiceRoll.difficulty && ` - CD ${pendingDiceRoll.difficulty}`}
                </p>
                {pendingDiceRoll.difficulty && (
                  <p className="text-amber-300 text-xs mt-1">
                    {lastDiceRoll.result.total >= pendingDiceRoll.difficulty 
                      ? '✅ ¡Has superado la dificultad!' 
                      : '❌ No has alcanzado la dificultad requerida'}
                  </p>
                )}
              </div>
            )}

            {/* Action button for pending rolls */}
            {pendingDiceRoll && (
              <button
                onClick={() => {
                  const diceResult = lastDiceRoll;
                  if (diceResult?.result) {
                    executePlayerAction(`Tiré ${diceResult.result.notation} = ${diceResult.result.total} para ${translateRollType(pendingDiceRoll.type)}`, diceResult);
                  }
                }}
                className="mt-3 px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded transition-colors"
              >
                ✅ Aplicar Resultado
              </button>
            )}
          </div>
        </div>
      )}

      {/* Pending Roll Indicator */}
      {pendingDiceRoll && (
        <div className="mt-4 p-3 bg-amber-900 border border-amber-700 rounded">
          <p className="text-amber-100 text-sm text-center">
            Waiting for {pendingDiceRoll.type} roll
            {pendingDiceRoll.skill && ` (${pendingDiceRoll.skill})`}
            {pendingDiceRoll.difficulty && ` - DC ${pendingDiceRoll.difficulty}`}
          </p>
        </div>
      )}

      {/* Rolling Animation */}
      {isRolling && (
        <div className="mt-4 text-center">
          <div className="inline-block animate-spin text-4xl">🎲</div>
          <p className="text-slate-400 text-sm mt-2">Rolling dice...</p>
        </div>
      )}
    </div>
  );
}