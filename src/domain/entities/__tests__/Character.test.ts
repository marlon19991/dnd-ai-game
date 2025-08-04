import { Character, CharacterAbilities, CharacterSkills } from '../Character';
import { Ability } from '../../value-objects/Ability';
import { HitPoints } from '../../value-objects/HitPoints';

describe('Character', () => {
  const mockAbilities: CharacterAbilities = {
    strength: Ability.create(15),
    dexterity: Ability.create(14),
    constitution: Ability.create(13),
    intelligence: Ability.create(12),
    wisdom: Ability.create(10),
    charisma: Ability.create(8)
  };

  const mockSkills: CharacterSkills = {
    acrobatics: false,
    animalHandling: false,
    arcana: false,
    athletics: true,
    deception: false,
    history: false,
    insight: false,
    intimidation: false,
    investigation: false,
    medicine: false,
    nature: false,
    perception: true,
    performance: false,
    persuasion: false,
    religion: false,
    sleightOfHand: false,
    stealth: false,
    survival: false
  };

  const mockHitPoints = HitPoints.create(25, 25);

  describe('create', () => {
    it('should create a character with valid parameters', () => {
      const character = Character.create({
        id: 'char-1',
        name: 'Test Hero',
        race: 'human',
        characterClass: 'fighter',
        level: 1,
        abilities: mockAbilities,
        hitPoints: mockHitPoints,
        skills: mockSkills
      });

      expect(character.characterId).toBe('char-1');
      expect(character.characterName).toBe('Test Hero');
      expect(character.characterRace).toBe('human');
      expect(character.characterClass).toBe('fighter');
      expect(character.characterLevel).toBe(1);
    });

    it('should calculate proficiency bonus correctly for different levels', () => {
      const level1Character = Character.create({
        id: 'char-1',
        name: 'Level 1',
        race: 'human',
        characterClass: 'fighter',
        level: 1,
        abilities: mockAbilities,
        hitPoints: mockHitPoints,
        skills: mockSkills
      });

      const level5Character = Character.create({
        id: 'char-2',
        name: 'Level 5',
        race: 'human',
        characterClass: 'fighter',
        level: 5,
        abilities: mockAbilities,
        hitPoints: mockHitPoints,
        skills: mockSkills
      });

      expect(level1Character.characterProficiencyBonus).toBe(2);
      expect(level5Character.characterProficiencyBonus).toBe(3);
    });

    it('should initialize with empty inventory when not provided', () => {
      const character = Character.create({
        id: 'char-1',
        name: 'Test Hero',
        race: 'human',
        characterClass: 'fighter',
        level: 1,
        abilities: mockAbilities,
        hitPoints: mockHitPoints,
        skills: mockSkills
      });

      expect(character.characterInventory).toEqual([]);
    });

    it('should initialize with provided inventory', () => {
      const inventory = ['sword', 'shield'];
      const character = Character.create({
        id: 'char-1',
        name: 'Test Hero',
        race: 'human',
        characterClass: 'fighter',
        level: 1,
        abilities: mockAbilities,
        hitPoints: mockHitPoints,
        skills: mockSkills,
        inventory
      });

      expect(character.characterInventory).toEqual(inventory);
    });
  });

  describe('armorClass', () => {
    it('should calculate armor class correctly', () => {
      const character = Character.create({
        id: 'char-1',
        name: 'Test Hero',
        race: 'human',
        characterClass: 'fighter',
        level: 1,
        abilities: mockAbilities,
        hitPoints: mockHitPoints,
        skills: mockSkills
      });

      // AC = 10 + Dex modifier (14 = +2)
      expect(character.armorClass).toBe(12);
    });
  });

  describe('getSkillModifier', () => {
    it('should calculate skill modifier without proficiency', () => {
      const character = Character.create({
        id: 'char-1',
        name: 'Test Hero',
        race: 'human',
        characterClass: 'fighter',
        level: 1,
        abilities: mockAbilities,
        hitPoints: mockHitPoints,
        skills: mockSkills
      });

      // Acrobatics uses Dexterity (14 = +2), not proficient
      expect(character.getSkillModifier('acrobatics')).toBe(2);
    });

    it('should calculate skill modifier with proficiency', () => {
      const character = Character.create({
        id: 'char-1',
        name: 'Test Hero',
        race: 'human',
        characterClass: 'fighter',
        level: 1,
        abilities: mockAbilities,
        hitPoints: mockHitPoints,
        skills: mockSkills
      });

      // Athletics uses Strength (15 = +2), proficient (+2 bonus)
      expect(character.getSkillModifier('athletics')).toBe(4);
    });
  });

  describe('takeDamage', () => {
    it('should return new character with reduced hit points', () => {
      const character = Character.create({
        id: 'char-1',
        name: 'Test Hero',
        race: 'human',
        characterClass: 'fighter',
        level: 1,
        abilities: mockAbilities,
        hitPoints: mockHitPoints,
        skills: mockSkills
      });

      const damagedCharacter = character.takeDamage(10);

      expect(character.characterHitPoints.current).toBe(25);
      expect(damagedCharacter.characterHitPoints.current).toBe(15);
      expect(damagedCharacter).not.toBe(character);
    });
  });

  describe('heal', () => {
    it('should return new character with increased hit points', () => {
      const damagedHitPoints = HitPoints.create(15, 25);
      const character = Character.create({
        id: 'char-1',
        name: 'Test Hero',
        race: 'human',
        characterClass: 'fighter',
        level: 1,
        abilities: mockAbilities,
        hitPoints: damagedHitPoints,
        skills: mockSkills
      });

      const healedCharacter = character.heal(5);

      expect(character.characterHitPoints.current).toBe(15);
      expect(healedCharacter.characterHitPoints.current).toBe(20);
      expect(healedCharacter).not.toBe(character);
    });
  });

  describe('inventory management', () => {
    it('should add item to inventory', () => {
      const character = Character.create({
        id: 'char-1',
        name: 'Test Hero',
        race: 'human',
        characterClass: 'fighter',
        level: 1,
        abilities: mockAbilities,
        hitPoints: mockHitPoints,
        skills: mockSkills
      });

      const updatedCharacter = character.addToInventory('potion');

      expect(character.characterInventory).toEqual([]);
      expect(updatedCharacter.characterInventory).toEqual(['potion']);
      expect(updatedCharacter).not.toBe(character);
    });

    it('should remove item from inventory', () => {
      const character = Character.create({
        id: 'char-1',
        name: 'Test Hero',
        race: 'human',
        characterClass: 'fighter',
        level: 1,
        abilities: mockAbilities,
        hitPoints: mockHitPoints,
        skills: mockSkills,
        inventory: ['sword', 'potion', 'shield']
      });

      const updatedCharacter = character.removeFromInventory('potion');

      expect(character.characterInventory).toEqual(['sword', 'potion', 'shield']);
      expect(updatedCharacter.characterInventory).toEqual(['sword', 'shield']);
      expect(updatedCharacter).not.toBe(character);
    });
  });
});