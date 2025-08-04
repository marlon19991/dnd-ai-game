export class HitPoints {
  private constructor(
    private readonly current: number,
    private readonly maximum: number
  ) {
    if (maximum < 1) {
      throw new Error('Maximum hit points must be at least 1');
    }
    if (current < 0 || current > maximum) {
      throw new Error('Current hit points must be between 0 and maximum');
    }
  }

  static create(current: number, maximum: number): HitPoints {
    return new HitPoints(current, maximum);
  }

  static full(maximum: number): HitPoints {
    return new HitPoints(maximum, maximum);
  }

  get currentHitPoints(): number {
    return this.current;
  }

  get maximumHitPoints(): number {
    return this.maximum;
  }

  get isAlive(): boolean {
    return this.current > 0;
  }

  get isDying(): boolean {
    return this.current === 0;
  }

  get isDead(): boolean {
    return this.current < 0;
  }

  takeDamage(damage: number): HitPoints {
    const newCurrent = Math.max(0, this.current - damage);
    return new HitPoints(newCurrent, this.maximum);
  }

  heal(healing: number): HitPoints {
    const newCurrent = Math.min(this.maximum, this.current + healing);
    return new HitPoints(newCurrent, this.maximum);
  }

  toString(): string {
    return `${this.current}/${this.maximum}`;
  }
}