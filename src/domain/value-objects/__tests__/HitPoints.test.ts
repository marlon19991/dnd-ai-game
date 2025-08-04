import { HitPoints } from '../HitPoints';

describe('HitPoints', () => {
  describe('create', () => {
    it('should create hit points with valid values', () => {
      const hp = HitPoints.create(15, 20);
      expect(hp.currentHitPoints).toBe(15);
      expect(hp.maximumHitPoints).toBe(20);
    });

    it('should allow current to equal maximum', () => {
      const hp = HitPoints.create(20, 20);
      expect(hp.currentHitPoints).toBe(20);
      expect(hp.maximumHitPoints).toBe(20);
    });

    it('should allow current to be 0', () => {
      const hp = HitPoints.create(0, 20);
      expect(hp.currentHitPoints).toBe(0);
      expect(hp.maximumHitPoints).toBe(20);
    });

    it('should throw error for maximum less than 1', () => {
      expect(() => HitPoints.create(0, 0)).toThrow('Maximum hit points must be at least 1');
      expect(() => HitPoints.create(5, -1)).toThrow('Maximum hit points must be at least 1');
    });

    it('should throw error for current less than 0', () => {
      expect(() => HitPoints.create(-1, 20)).toThrow('Current hit points must be between 0 and maximum');
    });

    it('should throw error for current greater than maximum', () => {
      expect(() => HitPoints.create(25, 20)).toThrow('Current hit points must be between 0 and maximum');
    });
  });

  describe('full', () => {
    it('should create hit points at maximum', () => {
      const hp = HitPoints.full(25);
      expect(hp.currentHitPoints).toBe(25);
      expect(hp.maximumHitPoints).toBe(25);
    });
  });

  describe('status checks', () => {
    it('should identify alive character', () => {
      const hp = HitPoints.create(15, 20);
      expect(hp.isAlive).toBe(true);
      expect(hp.isDying).toBe(false);
      expect(hp.isDead).toBe(false);
    });

    it('should identify dying character', () => {
      const hp = HitPoints.create(0, 20);
      expect(hp.isAlive).toBe(false);
      expect(hp.isDying).toBe(true);
      expect(hp.isDead).toBe(false);
    });

    it('should identify character at 1 HP as alive', () => {
      const hp = HitPoints.create(1, 20);
      expect(hp.isAlive).toBe(true);
      expect(hp.isDying).toBe(false);
      expect(hp.isDead).toBe(false);
    });
  });

  describe('takeDamage', () => {
    it('should reduce current hit points', () => {
      const hp = HitPoints.create(20, 20);
      const damaged = hp.takeDamage(5);

      expect(hp.currentHitPoints).toBe(20); // Original unchanged
      expect(damaged.currentHitPoints).toBe(15);
      expect(damaged.maximumHitPoints).toBe(20);
      expect(damaged).not.toBe(hp); // Different instance
    });

    it('should not reduce below 0', () => {
      const hp = HitPoints.create(5, 20);
      const damaged = hp.takeDamage(10);

      expect(damaged.currentHitPoints).toBe(0);
      expect(damaged.maximumHitPoints).toBe(20);
    });

    it('should handle zero damage', () => {
      const hp = HitPoints.create(15, 20);
      const unchanged = hp.takeDamage(0);

      expect(unchanged.currentHitPoints).toBe(15);
      expect(unchanged.maximumHitPoints).toBe(20);
    });

    it('should handle negative damage as healing', () => {
      const hp = HitPoints.create(15, 20);
      const healed = hp.takeDamage(-5);

      expect(healed.currentHitPoints).toBe(20); // Should be capped at max
    });
  });

  describe('heal', () => {
    it('should increase current hit points', () => {
      const hp = HitPoints.create(10, 20);
      const healed = hp.heal(5);

      expect(hp.currentHitPoints).toBe(10); // Original unchanged
      expect(healed.currentHitPoints).toBe(15);
      expect(healed.maximumHitPoints).toBe(20);
      expect(healed).not.toBe(hp); // Different instance
    });

    it('should not exceed maximum', () => {
      const hp = HitPoints.create(18, 20);
      const healed = hp.heal(5);

      expect(healed.currentHitPoints).toBe(20);
      expect(healed.maximumHitPoints).toBe(20);
    });

    it('should handle zero healing', () => {
      const hp = HitPoints.create(15, 20);
      const unchanged = hp.heal(0);

      expect(unchanged.currentHitPoints).toBe(15);
      expect(unchanged.maximumHitPoints).toBe(20);
    });

    it('should handle negative healing as damage', () => {
      const hp = HitPoints.create(15, 20);
      const damaged = hp.heal(-5);

      expect(damaged.currentHitPoints).toBe(10); // 15 - 5 = 10
    });

    it('should heal from 0 hit points', () => {
      const hp = HitPoints.create(0, 20);
      const healed = hp.heal(10);

      expect(healed.currentHitPoints).toBe(10);
      expect(healed.isDying).toBe(false);
      expect(healed.isAlive).toBe(true);
    });
  });

  describe('toString', () => {
    it('should format as current/maximum', () => {
      const hp = HitPoints.create(15, 20);
      expect(hp.toString()).toBe('15/20');
    });

    it('should format when at maximum', () => {
      const hp = HitPoints.create(20, 20);
      expect(hp.toString()).toBe('20/20');
    });

    it('should format when at 0', () => {
      const hp = HitPoints.create(0, 20);
      expect(hp.toString()).toBe('0/20');
    });
  });

  describe('immutability', () => {
    it('should be immutable', () => {
      const originalHp = HitPoints.create(15, 20);
      const damagedHp = originalHp.takeDamage(5);
      const healedHp = originalHp.heal(3);

      // Original should remain unchanged
      expect(originalHp.currentHitPoints).toBe(15);
      expect(originalHp.maximumHitPoints).toBe(20);

      // New instances should have different values
      expect(damagedHp.currentHitPoints).toBe(10);
      expect(healedHp.currentHitPoints).toBe(18);

      // All should be different instances
      expect(originalHp).not.toBe(damagedHp);
      expect(originalHp).not.toBe(healedHp);
      expect(damagedHp).not.toBe(healedHp);
    });
  });
});