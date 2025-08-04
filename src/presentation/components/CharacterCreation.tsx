'use client';

import { useState } from 'react';
import { useGameStore } from '@/presentation/stores/gameStore';

const RACES = [
  { value: 'human', label: 'Human' },
  { value: 'elf', label: 'Elf' },
  { value: 'dwarf', label: 'Dwarf' },
  { value: 'halfling', label: 'Halfling' },
  { value: 'dragonborn', label: 'Dragonborn' },
  { value: 'gnome', label: 'Gnome' },
  { value: 'half-elf', label: 'Half-Elf' },
  { value: 'half-orc', label: 'Half-Orc' },
  { value: 'tiefling', label: 'Tiefling' },
];

const CLASSES = [
  { value: 'barbarian', label: 'Barbarian' },
  { value: 'bard', label: 'Bard' },
  { value: 'cleric', label: 'Cleric' },
  { value: 'druid', label: 'Druid' },
  { value: 'fighter', label: 'Fighter' },
  { value: 'monk', label: 'Monk' },
  { value: 'paladin', label: 'Paladin' },
  { value: 'ranger', label: 'Ranger' },
  { value: 'rogue', label: 'Rogue' },
  { value: 'sorcerer', label: 'Sorcerer' },
  { value: 'warlock', label: 'Warlock' },
  { value: 'wizard', label: 'Wizard' },
];

const SKILLS = [
  { value: 'acrobatics', label: 'Acrobatics (Dex)', ability: 'dexterity' },
  { value: 'animalHandling', label: 'Animal Handling (Wis)', ability: 'wisdom' },
  { value: 'arcana', label: 'Arcana (Int)', ability: 'intelligence' },
  { value: 'athletics', label: 'Athletics (Str)', ability: 'strength' },
  { value: 'deception', label: 'Deception (Cha)', ability: 'charisma' },
  { value: 'history', label: 'History (Int)', ability: 'intelligence' },
  { value: 'insight', label: 'Insight (Wis)', ability: 'wisdom' },
  { value: 'intimidation', label: 'Intimidation (Cha)', ability: 'charisma' },
  { value: 'investigation', label: 'Investigation (Int)', ability: 'intelligence' },
  { value: 'medicine', label: 'Medicine (Wis)', ability: 'wisdom' },
  { value: 'nature', label: 'Nature (Int)', ability: 'intelligence' },
  { value: 'perception', label: 'Perception (Wis)', ability: 'wisdom' },
  { value: 'performance', label: 'Performance (Cha)', ability: 'charisma' },
  { value: 'persuasion', label: 'Persuasion (Cha)', ability: 'charisma' },
  { value: 'religion', label: 'Religion (Int)', ability: 'intelligence' },
  { value: 'sleightOfHand', label: 'Sleight of Hand (Dex)', ability: 'dexterity' },
  { value: 'stealth', label: 'Stealth (Dex)', ability: 'dexterity' },
  { value: 'survival', label: 'Survival (Wis)', ability: 'wisdom' },
];

export default function CharacterCreation() {
  const { createCharacter, isLoading, error } = useGameStore();
  const [formData, setFormData] = useState({
    name: '',
    race: '',
    characterClass: '',
    abilities: {
      strength: 10,
      dexterity: 10,
      constitution: 10,
      intelligence: 10,
      wisdom: 10,
      charisma: 10,
    },
    selectedSkills: [] as string[],
  });

  const [remainingPoints, setRemainingPoints] = useState(27);

  const handleAbilityChange = (ability: string, value: number) => {
    const currentValue = formData.abilities[ability as keyof typeof formData.abilities];
    const cost = getAbilityCost(value) - getAbilityCost(currentValue);
    
    if (remainingPoints - cost >= 0 && value >= 8 && value <= 15) {
      setFormData(prev => ({
        ...prev,
        abilities: {
          ...prev.abilities,
          [ability]: value,
        },
      }));
      setRemainingPoints(prev => prev - cost);
    }
  };

  const getAbilityCost = (score: number): number => {
    if (score <= 13) return score - 8;
    if (score === 14) return 7;
    if (score === 15) return 9;
    return 0;
  };

  const getAbilityModifier = (score: number): number => {
    return Math.floor((score - 10) / 2);
  };

  const handleSkillToggle = (skill: string) => {
    setFormData(prev => ({
      ...prev,
      selectedSkills: prev.selectedSkills.includes(skill)
        ? prev.selectedSkills.filter(s => s !== skill)
        : [...prev.selectedSkills, skill],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name && formData.race && formData.characterClass) {
      await createCharacter(formData);
    }
  };

  const canSubmit = formData.name && formData.race && formData.characterClass && remainingPoints >= 0;

  return (
    <div className="max-w-4xl mx-auto p-6 bg-slate-900 text-white">
      <h1 className="text-3xl font-bold mb-8 text-center text-amber-400">Create Your Character</h1>
      
      {error && (
        <div className="bg-red-900 border border-red-700 text-red-100 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Basic Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium mb-2">Character Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
              placeholder="Enter character name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Race</label>
            <select
              value={formData.race}
              onChange={(e) => setFormData(prev => ({ ...prev, race: e.target.value }))}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="">Select a race</option>
              {RACES.map(race => (
                <option key={race.value} value={race.value}>{race.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Class</label>
            <select
              value={formData.characterClass}
              onChange={(e) => setFormData(prev => ({ ...prev, characterClass: e.target.value }))}
              className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="">Select a class</option>
              {CLASSES.map(cls => (
                <option key={cls.value} value={cls.value}>{cls.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Ability Scores */}
        <div>
          <h3 className="text-xl font-semibold mb-4 text-amber-400">
            Ability Scores (Point Buy - Remaining: {remainingPoints})
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {Object.entries(formData.abilities).map(([ability, score]) => (
              <div key={ability} className="bg-slate-800 p-4 rounded-lg">
                <label className="block text-sm font-medium mb-2 capitalize">
                  {ability}
                </label>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => handleAbilityChange(ability, score - 1)}
                    disabled={score <= 8 || getAbilityCost(score - 1) > remainingPoints + getAbilityCost(score)}
                    className="px-2 py-1 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed rounded"
                  >
                    -
                  </button>
                  <span className="w-8 text-center font-bold">{score}</span>
                  <button
                    type="button"
                    onClick={() => handleAbilityChange(ability, score + 1)}
                    disabled={score >= 15 || getAbilityCost(score + 1) - getAbilityCost(score) > remainingPoints}
                    className="px-2 py-1 bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed rounded"
                  >
                    +
                  </button>
                  <span className="text-sm text-slate-400">
                    ({getAbilityModifier(score) >= 0 ? '+' : ''}{getAbilityModifier(score)})
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Skills */}
        <div>
          <h3 className="text-xl font-semibold mb-4 text-amber-400">
            Skill Proficiencies (Select up to 4)
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {SKILLS.map(skill => (
              <label key={skill.value} className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.selectedSkills.includes(skill.value)}
                  onChange={() => handleSkillToggle(skill.value)}
                  disabled={!formData.selectedSkills.includes(skill.value) && formData.selectedSkills.length >= 4}
                  className="rounded border-slate-600 text-amber-500 focus:ring-amber-500"
                />
                <span className="text-sm">{skill.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="flex justify-center">
          <button
            type="submit"
            disabled={!canSubmit || isLoading}
            className="px-8 py-3 bg-amber-600 hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors"
          >
            {isLoading ? 'Creating Character...' : 'Create Character'}
          </button>
        </div>
      </form>
    </div>
  );
}