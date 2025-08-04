import { DiceRoll, DiceType } from '../DiceRoll';

describe('DiceRoll', () => {
  describe('create', () => {
    it('should create dice roll with default values', () => {
      // Mock Math.random to return consistent results for testing
      const mockRandom = jest.spyOn(Math, 'random').mockReturnValue(0.5);
      
      const roll = DiceRoll.create('d20');
      
      expect(roll.notation).toBe('1d20');
      expect(roll.naturalRolls).toHaveLength(1);
      expect(roll.naturalRolls[0]).toBe(11); // 0.5 * 20 + 1 = 11
      expect(roll.total).toBe(11);
      
      mockRandom.mockRestore();
    });

    it('should create dice roll with custom count and modifier', () => {
      const mockRandom = jest.spyOn(Math, 'random').mockReturnValue(0.9);
      
      const roll = DiceRoll.create('d6', 3, 5);
      
      expect(roll.notation).toBe('3d6+5');
      expect(roll.naturalRolls).toHaveLength(3);
      expect(roll.naturalRolls.every(r => r === 6)).toBe(true); // 0.9 * 6 + 1 = 6
      expect(roll.total).toBe(23); // 6 + 6 + 6 + 5 = 23
      
      mockRandom.mockRestore();
    });

    it('should create dice roll with negative modifier', () => {
      const mockRandom = jest.spyOn(Math, 'random').mockReturnValue(0.5);
      
      const roll = DiceRoll.create('d8', 1, -2);
      
      expect(roll.notation).toBe('1d8-2');
      expect(roll.total).toBe(3); // 5 - 2 = 3
      
      mockRandom.mockRestore();
    });

    it('should throw error for count less than 1', () => {
      expect(() => DiceRoll.create('d20', 0)).toThrow('Dice count must be at least 1');
      expect(() => DiceRoll.create('d20', -1)).toThrow('Dice count must be at least 1');
    });

    it('should handle different dice types', () => {
      const mockRandom = jest.spyOn(Math, 'random').mockReturnValue(0.9);
      
      const diceTypes: DiceType[] = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100'];
      const expectedMax = [4, 6, 8, 10, 11, 19, 91]; // Math.floor(0.9 * sides) + 1
      
      diceTypes.forEach((diceType, index) => {
        const roll = DiceRoll.create(diceType);
        expect(roll.naturalRolls[0]).toBe(expectedMax[index]);
      });
      
      mockRandom.mockRestore();
    });
  });

  describe('notation', () => {
    beforeEach(() => {
      jest.spyOn(Math, 'random').mockReturnValue(0.5);
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('should format notation without modifier', () => {
      const roll = DiceRoll.create('d20', 2);
      expect(roll.notation).toBe('2d20');
    });

    it('should format notation with positive modifier', () => {
      const roll = DiceRoll.create('d8', 1, 3);
      expect(roll.notation).toBe('1d8+3');
    });

    it('should format notation with negative modifier', () => {
      const roll = DiceRoll.create('d6', 3, -1);
      expect(roll.notation).toBe('3d6-1');
    });
  });

  describe('natural 20 and 1 detection', () => {
    it('should detect natural 20', () => {
      const mockRandom = jest.spyOn(Math, 'random').mockReturnValue(0.95);
      
      const roll = DiceRoll.create('d20');
      
      expect(roll.isNatural20).toBe(true);
      expect(roll.isNatural1).toBe(false);
      
      mockRandom.mockRestore();
    });

    it('should detect natural 1', () => {
      const mockRandom = jest.spyOn(Math, 'random').mockReturnValue(0.0);
      
      const roll = DiceRoll.create('d20');
      
      expect(roll.isNatural1).toBe(true);
      expect(roll.isNatural20).toBe(false);
      
      mockRandom.mockRestore();
    });

    it('should not detect natural 20/1 for non-d20 dice', () => {
      const mockRandom = jest.spyOn(Math, 'random').mockReturnValue(0.95);
      
      const roll = DiceRoll.create('d6');
      
      expect(roll.isNatural20).toBe(false);
      expect(roll.isNatural1).toBe(false);
      
      mockRandom.mockRestore();
    });

    it('should not detect natural 20/1 for multiple dice', () => {
      const mockRandom = jest.spyOn(Math, 'random').mockReturnValue(0.95);
      
      const roll = DiceRoll.create('d20', 2);
      
      expect(roll.isNatural20).toBe(false);
      expect(roll.isNatural1).toBe(false);
      
      mockRandom.mockRestore();
    });
  });

  describe('naturalRolls immutability', () => {
    it('should return a copy of results array', () => {
      const mockRandom = jest.spyOn(Math, 'random').mockReturnValue(0.5);
      
      const roll = DiceRoll.create('d6', 2);
      const rolls1 = roll.naturalRolls;
      const rolls2 = roll.naturalRolls;
      
      // Should be different array instances but same content
      expect(rolls1).not.toBe(rolls2);
      expect(rolls1).toEqual(rolls2);
      
      // Modifying returned array should not affect the original
      rolls1.push(999);
      expect(roll.naturalRolls).not.toContain(999);
      
      mockRandom.mockRestore();
    });
  });

  describe('toString', () => {
    beforeEach(() => {
      jest.spyOn(Math, 'random').mockReturnValue(0.5);
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('should format single die without modifier', () => {
      const roll = DiceRoll.create('d20');
      expect(roll.toString()).toBe('1d20: [11] = 11');
    });

    it('should format multiple dice without modifier', () => {
      const roll = DiceRoll.create('d6', 3);
      expect(roll.toString()).toBe('3d6: [4, 4, 4] = 12');
    });

    it('should format with positive modifier', () => {
      const roll = DiceRoll.create('d8', 2, 3);
      expect(roll.toString()).toBe('2d8+3: [5, 5] +3 = 13');
    });

    it('should format with negative modifier', () => {
      const roll = DiceRoll.create('d10', 1, -2);
      expect(roll.toString()).toBe('1d10-2: [6] -2 = 4');
    });
  });

  describe('randomness boundaries', () => {
    it('should generate minimum possible values', () => {
      const mockRandom = jest.spyOn(Math, 'random').mockReturnValue(0.0);
      
      const roll = DiceRoll.create('d20', 2, -1);
      
      expect(roll.naturalRolls).toEqual([1, 1]);
      expect(roll.total).toBe(1); // 1 + 1 - 1 = 1
      
      mockRandom.mockRestore();
    });

    it('should generate maximum possible values', () => {
      const mockRandom = jest.spyOn(Math, 'random').mockReturnValue(0.99999);
      
      const roll = DiceRoll.create('d6', 2, 3);
      
      expect(roll.naturalRolls).toEqual([6, 6]);
      expect(roll.total).toBe(15); // 6 + 6 + 3 = 15
      
      mockRandom.mockRestore();
    });
  });
});