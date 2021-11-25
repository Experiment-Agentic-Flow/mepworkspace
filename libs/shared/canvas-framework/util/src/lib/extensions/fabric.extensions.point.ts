import { fabric } from 'fabric';

export class FabricExtensionsSplitPoint {
  static initialize() {

    fabric.Point.prototype.moveToLine = function(line): fabric.Point {
      const a = new fabric.Point(line.x1, line.y1);
      const b = new fabric.Point(line.x2, line.y2);
    
      const distanceAB = a.distanceFrom(b);
      const distanceAThis = a.distanceFrom(this);
      const distanceRatio = distanceAThis / distanceAB;
    
      return a.lerp(b, distanceRatio);

    }
  }
}

declare global {
  namespace fabric {
    interface Point {
      moveToLine(line): Point;
    }
  }
}
