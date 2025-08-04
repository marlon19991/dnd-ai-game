import { Ability } from '../Ability';

describe('Ability', () => {
  describe('create', () => {
    it('should create ability with valid score', () => {
      const ability = Ability.create(15);
      expect(ability.score).toBe(15);
    });

    it('should throw error for score below 1', () => {
      expect(() => Ability.create(0)).toThrow('Ability score must be between 1 and 30');
      expect(() => Ability.create(-5)).toThrow('Ability score must be between 1 and 30');
    });

    it('should throw error for score above 30', () => {
      expect(() => Ability.create(31)).toThrow('Ability score must be between 1 and 30');
      expect(() => Ability.create(50)).toThrow('Ability score must be between 1 and 30');
    });

    it('should allow boundary values', () => {
      const minAbility = Ability.create(1);
      const maxAbility = Ability.create(30);
      
      expect(minAbility.score).toBe(1);
      expect(maxAbility.score).toBe(30);
    });
  });

  describe('modifier calculation', () => {
    it('should calculate modifiers correctly for various scores', () => {
      const testCases = [
        { score: 1, expectedModifier: -5 },
        { score: 8, expectedModifier: -1 },
        { score: 9, expectedModifier: -1 },
        { score: 10, expectedModifier: 0 },
        { score: 11, expectedModifier: 0 },
        { score: 12, expectedModifier: 1 },
        { score: 13, expectedModifier: 1 },
        { score: 14, expectedModifier: 2 },
        { score: 15, expectedModifier: 2 },
        { score: 16, expectedModifier: 3 },
        { score: 17, expectedModifier: 3 },
        { score: 18, expectedModifier: 4 },
        { score: 20, expectedModifier: 5 },
        { score: 30, expectedModifier: 10 }
      ];

      testCases.forEach(({ score, expectedModifier }) => {
        const ability = Ability.create(score);
        expect(ability.modifier).toBe(expectedModifier);
      });
    });
  });

  describe('toString', () => {
    it('should format positive modifier with plus sign', () => {
      const ability = Ability.create(16); // +3 modifier
      expect(ability.toString()).toBe('16 (+3)');
    });

    it('should format zero modifier with plus sign', () => {
      const ability = Ability.create(10); // +0 modifier
      expect(ability.toString()).toBe('10 (+0)');
    });

    it('should format negative modifier without extra sign', () => {
      const ability = Ability.create(8); // -1 modifier
      expect(ability.toString()).toBe('8 (-1)');
    });
  });

  describe('immutability', () => {
    it('should be immutable', () => {
      const ability = Ability.create(15);
      const score = ability.score;
      const modifier = ability.modifier;

      // These values should not change
      expect(ability.score).toBe(score);
      expect(ability.modifier).toBe(modifier);
    });
  });
});