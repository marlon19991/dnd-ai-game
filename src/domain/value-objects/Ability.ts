export class Ability {
  private constructor(private readonly value: number) {
    if (value < 1 || value > 30) {
      throw new Error('Ability score must be between 1 and 30');
    }
  }

  static create(value: number): Ability {
    return new Ability(value);
  }

  get score(): number {
    return this.value;
  }

  get modifier(): number {
    return Math.floor((this.value - 10) / 2);
  }

  toString(): string {
    const sign = this.modifier >= 0 ? '+' : '';
    return `${this.value} (${sign}${this.modifier})`;
  }
}