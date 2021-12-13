import { fabric } from 'fabric';

export class FabricExtensionsAddPoint {
  static initialize() {

    fabric.Point.prototype.moveToLine = function(line): fabric.Point {
      console.log("Point x", this);
      // const a = new fabric.Point(line.x1, line.y1);
      // const b = new fabric.Point(line.x2, line.y2);
      const a = new fabric.Point(line.oCoords.ml.x, line.oCoords.ml.y);
      const b = new fabric.Point(line.oCoords.mr.x, line.oCoords.mr.y);
      console.log("Point a", a);
      console.log("Point b", b);

      const distanceAB = a.distanceFrom(b);
      console.log("ab", distanceAB);
      const distanceAThis = a.distanceFrom(this);
      console.log("aThis", distanceAThis);
      const distanceRatio = distanceAThis / distanceAB;
      console.log("ratio", distanceRatio);

      const lerp = a.lerp(b, distanceRatio);
      console.log("lerp", lerp);

      return lerp;

      // return a.lerp(b, 0.5);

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
