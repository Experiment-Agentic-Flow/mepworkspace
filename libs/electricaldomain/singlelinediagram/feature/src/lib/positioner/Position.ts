export class Position {
  constructor();
  constructor(x: number, y: number);
  constructor(x?: number, y?: number) {
    this.x = x ?? 0;
    this.y = y ?? 0;
  }
  x: number;
  y: number;

  toString(): string {
    return `(${this.x},${this.y})`;
  }
}
