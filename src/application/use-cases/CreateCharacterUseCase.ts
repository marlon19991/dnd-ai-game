import { Character, CharacterClass, CharacterRace, CharacterAbilities, CharacterSkills } from '@/domain/entities/Character';
import { GameState } from '@/domain/entities/GameState';
import { Ability } from '@/domain/value-objects/Ability';
import { HitPoints } from '@/domain/value-objects/HitPoints';
import { IGameRepository } from '../interfaces/IGameRepository';

export interface CreateCharacterRequest {
  gameId: string;
  name: string;
  race: CharacterRace;
  characterClass: CharacterClass;
  abilities: {
    strength: number;
    dexterity: number;
    constitution: number;
    intelligence: number;
    wisdom: number;
    charisma: number;
  };
  selectedSkills: (keyof CharacterSkills)[];
}

export interface CreateCharacterResponse {
  character: Character;
  gameState: GameState;
}

export class CreateCharacterUseCase {
  constructor(private readonly gameRepository: IGameRepository) {}

  async execute(request: CreateCharacterRequest): Promise<CreateCharacterResponse> {
    const gameState = await this.gameRepository.load(request.gameId);
    if (!gameState) {
      throw new Error(`Game with ID ${request.gameId} not found`);
    }

    const abilities: CharacterAbilities = {
      strength: Ability.create(request.abilities.strength),
      dexterity: Ability.create(request.abilities.dexterity),
      constitution: Ability.create(request.abilities.constitution),
      intelligence: Ability.create(request.abilities.intelligence),
      wisdom: Ability.create(request.abilities.wisdom),
      charisma: Ability.create(request.abilities.charisma)
    };

    const skills: CharacterSkills = {
      acrobatics: false,
      animalHandling: false,
      arcana: false,
      athletics: false,
      deception: false,
      history: false,
      insight: false,
      intimidation: false,
      investigation: false,
      medicine: false,
      nature: false,
      perception: false,
      performance: false,
      persuasion: false,
      religion: false,
      sleightOfHand: false,
      stealth: false,
      survival: false
    };

    request.selectedSkills.forEach(skill => {
      skills[skill] = true;
    });

    const hitPointsMax = this.calculateStartingHitPoints(
      request.characterClass,
      abilities.constitution.modifier
    );

    const hitPoints = HitPoints.full(hitPointsMax);

    const character = Character.create({
      id: crypto.randomUUID(),
      name: request.name,
      race: request.race,
      characterClass: request.characterClass,
      level: 1,
      abilities,
      hitPoints,
      skills,
      inventory: this.getStartingEquipment(request.characterClass)
    });

    const updatedGameState = gameState.setCharacter(character);
    await this.gameRepository.save(updatedGameState);

    return {
      character,
      gameState: updatedGameState
    };
  }

  private calculateStartingHitPoints(characterClass: CharacterClass, constitutionModifier: number): number {
    const hitDieMap: Record<CharacterClass, number> = {
      barbarian: 12,
      fighter: 10,
      paladin: 10,
      ranger: 10,
      bard: 8,
      cleric: 8,
      druid: 8,
      monk: 8,
      rogue: 8,
      warlock: 8,
      sorcerer: 6,
      wizard: 6
    };

    const hitDie = hitDieMap[characterClass];
    return hitDie + constitutionModifier;
  }

  private getStartingEquipment(characterClass: CharacterClass): string[] {
    const equipmentMap: Record<CharacterClass, string[]> = {
      barbarian: ['Greataxe', 'Javelin x2', 'Explorer\'s Pack', 'Leather Armor'],
      bard: ['Rapier', 'Entertainer\'s Pack', 'Lute', 'Leather Armor', 'Dagger'],
      cleric: ['Mace', 'Scale Mail', 'Light Shield', 'Holy Symbol', 'Explorer\'s Pack'],
      druid: ['Scimitar', 'Leather Armor', 'Shield', 'Druidcraft Focus', 'Explorer\'s Pack'],
      fighter: ['Chain Mail', 'Longsword', 'Shield', 'Light Crossbow', 'Dungeoneer\'s Pack'],
      monk: ['Shortsword', 'Dungeoneer\'s Pack', 'Dart x10'],
      paladin: ['Chain Mail', 'Shield', 'Longsword', 'Javelin x5', 'Explorer\'s Pack'],
      ranger: ['Scale Mail', 'Shortsword x2', 'Longbow', 'Quiver', 'Dungeoneer\'s Pack'],
      rogue: ['Rapier', 'Shortbow', 'Burglar\'s Pack', 'Leather Armor', 'Thieves\' Tools'],
      sorcerer: ['Light Crossbow', 'Component Pouch', 'Dungeoneer\'s Pack', 'Dagger x2'],
      warlock: ['Light Crossbow', 'Component Pouch', 'Scholar\'s Pack', 'Simple Weapon'],
      wizard: ['Quarterstaff', 'Component Pouch', 'Scholar\'s Pack', 'Spellbook', 'Dagger']
    };

    return equipmentMap[characterClass] || ['Basic Equipment'];
  }
}