import { Position } from './Position';


export class Rectangle {
  constructor();
  constructor(position1: Position, position2: Position);
  constructor(position1?: Position, position2?: Position) {
    this.position1 = position1 ?? new Position();
    this.position2 = position2 ?? new Position();
  }
  position1: Position;
  position2: Position;
}
