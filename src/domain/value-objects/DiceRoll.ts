export type DiceType = 'd4' | 'd6' | 'd8' | 'd10' | 'd12' | 'd20' | 'd100';

export class DiceRoll {
  private constructor(
    private readonly diceType: DiceType,
    private readonly count: number,
    private readonly modifier: number,
    private readonly results: number[]
  ) {}

  static create(
    diceType: DiceType,
    count: number = 1,
    modifier: number = 0
  ): DiceRoll {
    if (count < 1) {
      throw new Error('Dice count must be at least 1');
    }

    const sides = this.getSides(diceType);
    const results = Array.from({ length: count }, () => 
      Math.floor(Math.random() * sides) + 1
    );

    return new DiceRoll(diceType, count, modifier, results);
  }

  private static getSides(diceType: DiceType): number {
    const sideMap: Record<DiceType, number> = {
      'd4': 4,
      'd6': 6,
      'd8': 8,
      'd10': 10,
      'd12': 12,
      'd20': 20,
      'd100': 100
    };
    return sideMap[diceType];
  }

  get total(): number {
    return this.results.reduce((sum, roll) => sum + roll, 0) + this.modifier;
  }

  get naturalRolls(): number[] {
    return [...this.results];
  }

  get notation(): string {
    const modifierStr = this.modifier === 0 ? '' : 
      this.modifier > 0 ? `+${this.modifier}` : `${this.modifier}`;
    return `${this.count}${this.diceType}${modifierStr}`;
  }

  get isNatural20(): boolean {
    return this.diceType === 'd20' && this.count === 1 && this.results[0] === 20;
  }

  get isNatural1(): boolean {
    return this.diceType === 'd20' && this.count === 1 && this.results[0] === 1;
  }

  toString(): string {
    const rollsStr = this.results.join(', ');
    const modStr = this.modifier === 0 ? '' : ` ${this.modifier >= 0 ? '+' : ''}${this.modifier}`;
    return `${this.notation}: [${rollsStr}]${modStr} = ${this.total}`;
  }
}