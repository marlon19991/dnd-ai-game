'use client';

import { useState } from 'react';
import { Dices } from 'lucide-react';
import { useGameStore } from '@/presentation/stores/gameStore';

type DiceType = 'd4' | 'd6' | 'd8' | 'd10' | 'd12' | 'd20' | 'd100';

interface DiceRoll {
  diceType: DiceType;
  count: number;
  modifier: number;
  result?: {
    total: number;
    rolls: number[];
    notation: string;
  };
}

interface DiceRollerProps {
  diceType: DiceType;
  modifier?: number;
  onRoll: (result: DiceRoll) => void;
  prompt: string;
  difficulty?: number;
  skill?: string;
}

export default function DiceRoller({ diceType, modifier = 0, onRoll, prompt, difficulty, skill }: DiceRollerProps) {
  const [isRolling, setIsRolling] = useState(false);
  const [result, setResult] = useState<DiceRoll | null>(null);

  const handleRoll = () => {
    setIsRolling(true);

    setTimeout(() => {
      const sides = parseInt(diceType.slice(1), 10);
      const rolls = Array.from({ length: 1 }, () => Math.floor(Math.random() * sides) + 1);
      const total = rolls.reduce((sum, r) => sum + r, 0) + modifier;
      
      const rollResult: DiceRoll = {
        diceType,
        count: 1,
        modifier,
        result: {
          total,
          rolls,
          notation: `1${diceType}${modifier >= 0 ? '+' : ''}${modifier}`,
        },
      };

      setResult(rollResult);
      setIsRolling(false);

      // Process the roll immediately, user can see result first
      setTimeout(() => onRoll(rollResult), 500);
    }, 1000);
  };

  const isSuccess = result && difficulty ? result.result!.total >= difficulty : null;
  const isCritical = result?.result?.rolls[0] === 20;
  const isCriticalFail = result?.result?.rolls[0] === 1;

  return (
    <div className="text-center">
      <div className="mb-4 p-4 bg-slate-700 rounded-lg border border-amber-500">
        <p className="text-lg text-amber-200 mb-2">{prompt}</p>
        {skill && (
          <p className="text-sm text-slate-300">
            <span className="text-amber-400">Habilidad:</span> {skill}
          </p>
        )}
        {difficulty && (
          <p className="text-sm text-slate-300">
            <span className="text-amber-400">Dificultad:</span> {difficulty}
          </p>
        )}
      </div>

      {!result ? (
        <button
          onClick={handleRoll}
          disabled={isRolling}
          className="px-8 py-4 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white font-bold rounded-lg transition-colors text-xl flex items-center justify-center mx-auto shadow-lg"
        >
          <Dices className={`mr-3 ${isRolling ? 'animate-spin' : ''}`} />
          {isRolling ? 'Tirando dados...' : `Tirar ${diceType.toUpperCase()}`}
        </button>
      ) : (
        <div className="space-y-4">
          <div className={`p-6 rounded-lg border-l-4 animate-fade-in ${
            isCritical ? 'bg-green-900 border-green-400' :
            isCriticalFail ? 'bg-red-900 border-red-400' :
            isSuccess ? 'bg-blue-900 border-blue-400' :
            'bg-slate-700 border-amber-500'
          }`}>
            <div className="flex items-center justify-center space-x-4">
              <div className="text-5xl font-bold text-amber-400">
                {result.result?.total}
              </div>
              {isCritical && <span className="text-4xl">🎉</span>}
              {isCriticalFail && <span className="text-4xl">💀</span>}
            </div>
            <div className="text-sm text-slate-300 mt-2">
              {result.result?.notation}
            </div>
            {difficulty && (
              <div className={`mt-3 p-2 rounded text-sm font-semibold ${
                isSuccess ? 'bg-green-800 text-green-200' : 'bg-red-800 text-red-200'
              }`}>
                {isSuccess ? '✅ ¡Éxito!' : '❌ Fallaste'}
                {isCritical && ' - ¡Crítico!'}
                {isCriticalFail && ' - Fallo crítico'}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}