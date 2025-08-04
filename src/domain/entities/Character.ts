import { Ability } from '../value-objects/Ability';
import { HitPoints } from '../value-objects/HitPoints';

export type CharacterClass = 
  | 'barbarian' | 'bard' | 'cleric' | 'druid' | 'fighter' 
  | 'monk' | 'paladin' | 'ranger' | 'rogue' | 'sorcerer' 
  | 'warlock' | 'wizard';

export type CharacterRace =
  | 'human' | 'elf' | 'dwarf' | 'halfling' | 'dragonborn'
  | 'gnome' | 'half-elf' | 'half-orc' | 'tiefling';

export interface CharacterAbilities {
  strength: Ability;
  dexterity: Ability;
  constitution: Ability;
  intelligence: Ability;
  wisdom: Ability;
  charisma: Ability;
}

export interface CharacterSkills {
  acrobatics: boolean;
  animalHandling: boolean;
  arcana: boolean;
  athletics: boolean;
  deception: boolean;
  history: boolean;
  insight: boolean;
  intimidation: boolean;
  investigation: boolean;
  medicine: boolean;
  nature: boolean;
  perception: boolean;
  performance: boolean;
  persuasion: boolean;
  religion: boolean;
  sleightOfHand: boolean;
  stealth: boolean;
  survival: boolean;
}

export class Character {
  private constructor(
    private readonly id: string,
    private readonly name: string,
    private readonly race: CharacterRace,
    private readonly charClass: CharacterClass,
    private readonly level: number,
    private readonly abilities: CharacterAbilities,
    private readonly hitPoints: HitPoints,
    private readonly proficiencyBonus: number,
    private readonly skills: CharacterSkills,
    private readonly inventory: string[]
  ) {}

  static create(params: {
    id: string;
    name: string;
    race: CharacterRace;
    characterClass: CharacterClass;
    level: number;
    abilities: CharacterAbilities;
    hitPoints: HitPoints;
    skills: CharacterSkills;
    inventory?: string[];
  }): Character {
    const proficiencyBonus = Math.ceil(params.level / 4) + 1;
    
    return new Character(
      params.id,
      params.name,
      params.race,
      params.characterClass,
      params.level,
      params.abilities,
      params.hitPoints,
      proficiencyBonus,
      params.skills,
      params.inventory || []
    );
  }

  get characterId(): string {
    return this.id;
  }

  get characterName(): string {
    return this.name;
  }

  get characterRace(): CharacterRace {
    return this.race;
  }

  get characterClass(): CharacterClass {
    return this.charClass;
  }

  get characterLevel(): number {
    return this.level;
  }

  get characterAbilities(): CharacterAbilities {
    return this.abilities;
  }

  get characterHitPoints(): HitPoints {
    return this.hitPoints;
  }

  get characterProficiencyBonus(): number {
    return this.proficiencyBonus;
  }

  get characterSkills(): CharacterSkills {
    return this.skills;
  }

  get characterInventory(): string[] {
    return [...this.inventory];
  }

  get armorClass(): number {
    return 10 + this.abilities.dexterity.modifier;
  }

  getSkillModifier(skill: keyof CharacterSkills): number {
    const isProficient = this.skills[skill];
    const abilityModifier = this.getAbilityModifierForSkill(skill);
    return abilityModifier + (isProficient ? this.proficiencyBonus : 0);
  }

  private getAbilityModifierForSkill(skill: keyof CharacterSkills): number {
    const skillAbilityMap: Record<keyof CharacterSkills, keyof CharacterAbilities> = {
      acrobatics: 'dexterity',
      animalHandling: 'wisdom',
      arcana: 'intelligence',
      athletics: 'strength',
      deception: 'charisma',
      history: 'intelligence',
      insight: 'wisdom',
      intimidation: 'charisma',
      investigation: 'intelligence',
      medicine: 'wisdom',
      nature: 'intelligence',
      perception: 'wisdom',
      performance: 'charisma',
      persuasion: 'charisma',
      religion: 'intelligence',
      sleightOfHand: 'dexterity',
      stealth: 'dexterity',
      survival: 'wisdom'
    };

    return this.abilities[skillAbilityMap[skill]].modifier;
  }

  takeDamage(damage: number): Character {
    const newHitPoints = this.hitPoints.takeDamage(damage);
    return this.copyWith({ hitPoints: newHitPoints });
  }

  heal(healing: number): Character {
    const newHitPoints = this.hitPoints.heal(healing);
    return this.copyWith({ hitPoints: newHitPoints });
  }

  addToInventory(item: string): Character {
    const newInventory = [...this.inventory, item];
    return this.copyWith({ inventory: newInventory });
  }

  removeFromInventory(item: string): Character {
    const newInventory = this.inventory.filter(i => i !== item);
    return this.copyWith({ inventory: newInventory });
  }

  private copyWith(overrides: Partial<{
    hitPoints: HitPoints;
    inventory: string[];
  }>): Character {
    return new Character(
      this.id,
      this.name,
      this.race,
      this.charClass,
      this.level,
      this.abilities,
      overrides.hitPoints || this.hitPoints,
      this.proficiencyBonus,
      this.skills,
      overrides.inventory || this.inventory
    );
  }
}