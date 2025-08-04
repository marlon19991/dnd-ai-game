import { DiceRoll, DiceType } from '../value-objects/DiceRoll';

export interface IDiceService {
  rollDice(diceType: DiceType, count?: number, modifier?: number): DiceRoll;
  rollAbilityCheck(abilityModifier: number, proficiencyBonus?: number): DiceRoll;
  rollSavingThrow(abilityModifier: number, proficiencyBonus?: number): DiceRoll;
  rollAttack(attackBonus: number): DiceRoll;
  rollDamage(diceType: DiceType, count: number, damageBonus: number): DiceRoll;
  rollInitiative(dexterityModifier: number): DiceRoll;
}

export class DiceService implements IDiceService {
  rollDice(diceType: DiceType, count: number = 1, modifier: number = 0): DiceRoll {
    return DiceRoll.create(diceType, count, modifier);
  }

  rollAbilityCheck(abilityModifier: number, proficiencyBonus: number = 0): DiceRoll {
    return DiceRoll.create('d20', 1, abilityModifier + proficiencyBonus);
  }

  rollSavingThrow(abilityModifier: number, proficiencyBonus: number = 0): DiceRoll {
    return DiceRoll.create('d20', 1, abilityModifier + proficiencyBonus);
  }

  rollAttack(attackBonus: number): DiceRoll {
    return DiceRoll.create('d20', 1, attackBonus);
  }

  rollDamage(diceType: DiceType, count: number, damageBonus: number): DiceRoll {
    return DiceRoll.create(diceType, count, damageBonus);
  }

  rollInitiative(dexterityModifier: number): DiceRoll {
    return DiceRoll.create('d20', 1, dexterityModifier);
  }
}