'use client';

import { useGameStore } from '@/presentation/stores/gameStore';
import DiceRoller from '../DiceRoller';

export default function DiceScreen() {
  const {
    gameState,
    pendingDiceRoll,
    pendingAction,
    executePlayerAction,
    setScreen
  } = useGameStore();

  if (!pendingDiceRoll || !gameState?.character) {
    return <div>Error: No hay tirada pendiente</div>;
  }

  const handleDiceRoll = (rollResult: any) => {
    // Execute the action with the dice roll result
    executePlayerAction(pendingAction || pendingDiceRoll.forAction, rollResult);
    // The store will automatically switch back to story screen after processing
  };

  const handleCancel = () => {
    setScreen('story');
  };

  // Calculate ability modifier
  const getAbilityModifier = (abilityName: string): number => {
    if (!gameState?.character?.abilities) return 0;
    
    const abilities = gameState.character.abilities;
    const abilityKey = abilityName as keyof typeof abilities;
    const abilityValue = abilities[abilityKey];
    
    if (!abilityValue) return 0;
    
    const numericValue = typeof abilityValue === 'string' ? parseInt(abilityValue, 10) : abilityValue;
    return Math.floor((numericValue - 10) / 2);
  };

  const getDiceModifier = (): number => {
    if (!pendingDiceRoll?.skill) return 0;
    
    const skillToAbility: Record<string, string> = {
      'Athletics': 'strength', 'Atletismo': 'strength',
      'Acrobatics': 'dexterity', 'Acrobacias': 'dexterity',
      'Stealth': 'dexterity', 'Sigilo': 'dexterity',
      'Investigation': 'intelligence', 'Investigación': 'intelligence',
      'Perception': 'wisdom', 'Percepción': 'wisdom',
      'Insight': 'wisdom', 'Intuición': 'wisdom',
      'Persuasion': 'charisma', 'Persuasión': 'charisma',
      'Deception': 'charisma', 'Engaño': 'charisma',
      'Intimidation': 'charisma', 'Intimidación': 'charisma',
      'Medicine': 'wisdom', 'Medicina': 'wisdom',
      'Survival': 'wisdom', 'Supervivencia': 'wisdom'
    };
    
    const relatedAbility = skillToAbility[pendingDiceRoll.skill] || 'strength';
    return getAbilityModifier(relatedAbility);
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="bg-slate-800 rounded-lg p-6 mb-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-amber-400 mb-2">🎲 Tirada de Dados</h1>
          <p className="text-slate-300">Tu destino está en tus manos</p>
        </div>
      </div>

      {/* Action Context */}
      <div className="bg-slate-800 rounded-lg p-6 mb-6">
        <h2 className="text-xl font-semibold text-amber-400 mb-4">Contexto de la Acción</h2>
        <div className="bg-slate-700 p-4 rounded border-l-4 border-amber-500">
          <p className="text-amber-200 font-semibold mb-2">Acción realizada:</p>
          <p className="text-slate-100 text-lg">"{pendingDiceRoll.forAction}"</p>
          <div className="mt-4 p-3 bg-slate-600 rounded">
            <p className="text-slate-300 text-sm">
              Esta acción requiere una tirada para determinar su éxito. El resultado de los dados 
              determinará lo que sucede a continuación en tu historia.
            </p>
          </div>
        </div>
      </div>

      {/* Dice Roller */}
      <div className="bg-slate-800 rounded-lg p-8">
        <DiceRoller
          diceType={pendingDiceRoll.type === 'damage' ? 'd6' : 'd20'}
          modifier={getDiceModifier()}
          prompt={`Tirada de ${pendingDiceRoll.skill || pendingDiceRoll.type}`}
          skill={pendingDiceRoll.skill}
          difficulty={pendingDiceRoll.difficulty}
          onRoll={handleDiceRoll}
        />
      </div>

      {/* Cancel Button */}
      <div className="text-center mt-6">
        <button
          onClick={handleCancel}
          className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
        >
          ← Volver a la historia (cancelar)
        </button>
      </div>
    </div>
  );
}