
export class Position {
  constructor();
  constructor(x?: number, y?: number) {
    this.x = x ?? 0;
    this.y = y ?? 0;
  }
  x: number;
  y: number;
}
