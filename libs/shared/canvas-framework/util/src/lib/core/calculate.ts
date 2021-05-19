import ActiveCanvas from '../+state/active-canvas';
import Config from '../config/config';

export default class Calculate {
  static magnitudeBetweenPoints(x1: number, y1: number, x2: number, y2: number): number {
    return Math.sqrt(Math.pow(x1 - x2, 2) + Math.pow(y1 - y2, 2));
  }

  static lineCenterPoint(x1: number, y1: number, x2: number, y2: number) {
    var point = { x: 0, y: 0 };

    point.x = (x1 + x2) / 2;
    point.y = (y1 + y2) / 2;

    return point;
  }

  static circleOffsetPoint(left: number, top: number, radius: number, offset: number, position: string) {
    var point = { x: 0, y: 0 };

    switch (position) {
      case 'top':
        point.x = left;
        point.y = top - radius - offset;
        break;
      case 'top-left':
        point.x = left - radius - offset;
        point.y = top - radius - offset;
        break;
      case 'top-right':
        point.x = left + radius + offset;
        point.y = top - radius - offset;
        break;
      case 'left':
        point.x = left - radius - offset;
        point.y = top;
        break;
      case 'right':
        point.x = left + radius + offset;
        point.y = top;
        break;
      case 'bottom':
        point.x = left;
        point.y = top + radius + offset;
        break;
      case 'bottom-right':
        point.x = left + radius + offset;
        point.y = top + radius + offset;
        break;
      case 'bottom-left':
        point.x = left - radius - offset;
        point.y = top + radius + offset;
        break;
      case 'center':
        point.x = left;
        point.y = top;
        break;
      default:
        point.x = left + radius + offset;
        point.y = top - radius - offset;
    }
    return point;
  }

  static lineLength(x1: number, y1: number, x2: number, y2: number) {
    var length = Math.sqrt(Math.pow(x2 * 1 - x1 * 1, 2) + Math.pow(y2 * 1 - y1 * 1, 2));
    length = Math.round(length * 10000) / 10000;
    return length;
  }

  static scaledLineLength(line: any) {
    var lineLength, lineRawLength;
    if (!line.isIsometric) {
      lineRawLength = this.lineLength(line.x1, line.y1, line.x2, line.y2);
      if (line.detailScaleMultiplier) {
        lineLength = lineRawLength * line.detailScaleMultiplier;
      } else {
        lineLength = lineRawLength * Config.SCALEMULTIPLIER;
      }
      lineLength = Math.round(lineLength * 1e2) / 1e2;
    } else {
      lineRawLength = 0;
      lineLength = 0;
    }
    return { length: lineLength, rawLength: lineRawLength };
  }

  static lineAngle(x1: number, y1: number, x2: number, y2: number) {
    var angle,
      x,
      y = 0;

    x = x2 - x1;
    y = y2 - y1;

    if (x === 0) {
      angle = y === 0 ? 0 : y > 0 ? Math.PI / 2 : (Math.PI * 3) / 2;
    } else if (y === 0) {
      angle = x > 0 ? 0 : Math.PI;
    } else {
      angle = x < 0 ? Math.atan(y / x) + Math.PI : y < 0 ? Math.atan(y / x) + 2 * Math.PI : Math.atan(y / x);
    }

    return (angle * 180) / Math.PI;
  }

  static polygonArea(polygon: any) {
    // http://www.wikihow.com/Calculate-the-Area-of-a-Polygon

    //think we need to translate points

    var polygonCenter = polygon.getCenterPoint();

    var translatedPoints = polygon.get('points')?.map(function (p: any) {
      return {
        x: polygonCenter.x + p.x,
        y: polygonCenter.y + p.y,
      };
    });

    if (translatedPoints == null && translatedPoints == undefined) {
      return;
    }
    // create array of x and y points, we get this for free
    // add first point to the end

    var calcPoints = translatedPoints;
    calcPoints?.push(translatedPoints[0]);
    var sum1 = 0;
    var sum2 = 0;
    var area = 0;
    // Multiply the x coordinate of each vertex by the y coordinate of the next vertex. Add the results.
    // Multiply the y coordinate of each vertex by the x coordinate of the next vertex.
    for (var i = 0; i < calcPoints.length - 1; i++) {
      var p1 = calcPoints[i];
      var p2 = calcPoints[i + 1];
      sum1 += p1.x * p2.y;
      sum2 += p1.y * p2.x;
    }

    // Subtract the sum of the second products from the sum of the first products.
    // Divide this difference by 2 to get the area of the polygon
    area = sum1 - sum2;
    area = area / 2;

    // not sure why but multiplying the area by the scale multiplier twice gets the correct answer,
    // someone that's better at math should look at
    if (polygon.detailScaleMultiplier !== null && polygon.detailScaleMultiplier !== undefined) {
      area = area * polygon.detailScaleMultiplier;
      area = area * polygon.detailScaleMultiplier;
    } else {
      area = area * Config.SCALEMULTIPLIER;
      area = area * Config.SCALEMULTIPLIER;
    }

    area = Math.round(area * 10000) / 10000;
    area = Math.abs(area);
    polygon.area = area;

    if (Config.DRAWINGSCALE.scaleType !== 'NoScale') {
      ActiveCanvas.polygonAreaText.set({
        left: polygonCenter.x + 25,
        top: polygonCenter.y + 25,
        text: `${Config.area}: ${area.toFixed(2)}${Config.DRAWINGSCALE.drawingUoM.abbreviation}`,
      });

      if (ActiveCanvas.polygonAreaText.canvas === ActiveCanvas.canvas) {
        ActiveCanvas.canvas.remove(ActiveCanvas.polygonAreaText);
      }
      ActiveCanvas.canvas.add(ActiveCanvas.polygonAreaText);
    }
  }

  static polygonPerimeter(polygon: any) {
    if (!polygon?.points) {
      return;
    }

    var polygonCenter = polygon.getCenterPoint();
    var rawLength = 0;
    var calcLength = 0;

    for (var i = 0; i < polygon.points.length - 1; i++) {
      var p1 = polygon.points[i];
      var p2 = polygon.points[i + 1];
      rawLength += Math.sqrt(Math.pow(p2.x - p1.x, 2) + Math.pow(p2.y - p1.y, 2));
    }

    // calc first point to last point
    rawLength += Math.sqrt(
      Math.pow(polygon.points[polygon.points.length - 1].x - polygon.points[0].x, 2) +
        Math.pow(polygon.points[polygon.points.length - 1].y - polygon.points[0].y, 2)
    );

    if (polygon.detailScaleMultiplier) {
      calcLength = rawLength * polygon.detailScaleMultiplier;
    } else {
      calcLength = rawLength * Config.SCALEMULTIPLIER;
    }

    calcLength = Math.round(calcLength * 10000) / 10000;

    polygon.rawLength = rawLength;
    polygon.length = calcLength;

    // render the perimeter text on the object
    // TODO move to decoration
    if (Config.DRAWINGSCALE.scaleType !== 'NoScale') {
      ActiveCanvas.polygonLengthText.set({
        left: polygonCenter.x,
        top: polygonCenter.y,
        text: `${Config.perimeter}: ${calcLength.toFixed(2)}${Config.DRAWINGSCALE.drawingUoM.abbreviation}`,
      });

      if (ActiveCanvas.polygonLengthText.canvas === ActiveCanvas.canvas) {
        ActiveCanvas.canvas.remove(ActiveCanvas.polygonLengthText);
      }
      ActiveCanvas.canvas.add(ActiveCanvas.polygonLengthText);
    }
  }

  //this is a bad function, it sets properties when it should just return area and length(perimeter)
  static rectangleDimensions(rectangle: any, width: number, height: number) {
    var multiplier = Config.SCALEMULTIPLIER;

    if (rectangle.detailScaleMultiplier) {
      multiplier = rectangle.detailScaleMultiplier;
    }
    var scaledWidth = width * multiplier;
    var scaledHeight = height * multiplier;

    var rawLength = scaledWidth * 2 + scaledHeight * 2;
    var calcLength = Math.round(rawLength * 1e2) / 1e2;

    var area = scaledWidth * scaledHeight;

    area = Math.round(area * 1e2) / 1e2;
    rectangle
      .set('width', width)
      .set('height', height)
      .set('scaleX', 1)
      .set('scaleY', 1)
      .set('rawLength', rawLength)
      .set('length', calcLength)
      .set('area', area);
  }

  //this is slightly better it just returns the values, I combined permiter and area since the calculations are so similar it seemed silly to recalc scaled properties everytime
  static rectanglePerimeterAndArea(width: number, height: number, detailScaleMultiplier: number): any {
    var multiplier = Config.SCALEMULTIPLIER;

    if (detailScaleMultiplier) {
      multiplier = detailScaleMultiplier;
    }
    var scaledWidth = width * multiplier;
    var scaledHeight = height * multiplier;
    var area = scaledWidth * scaledHeight;
    var rawLength = scaledWidth * 2 + scaledHeight * 2;
    var calcLength = Math.round(rawLength * 1e2) / 1e2;
    var perimeter = { rawLength: rawLength, calcLength: calcLength, area: area };
    return perimeter;
  }

  //TODO REFACTOR TO NOT SET PROPERTIES
  static circleDimensions(circle: any, radius: number) {
    var multiplier = Config.SCALEMULTIPLIER;
    if (circle.detailScaleMultiplier) {
      multiplier = circle.detailScaleMultiplier;
    }

    var rawLength = 2 * Math.PI * radius;
    var calcLength = rawLength * multiplier;
    calcLength = Math.round(calcLength * 10000) / 10000;

    var area = Math.PI * Math.pow(radius, 2);

    area = area * multiplier;
    area = area * multiplier;
    area = Math.round(area * 1e2) / 1e2;
    circle.set('radius', radius).set('rawLength', rawLength).set('length', calcLength).set('area', area);
  }

  static angleFromHorizontal(x: number, y: number) {
    // Avoid divide by 0
    if (x === 0) {
      if (y >= 0) {
        return Math.PI * 0.5;
      } else {
        return Math.PI * 1.5;
      }
    }
    if (y === 0) {
      if (x >= 0) {
        return 0;
      } else {
        return Math.PI;
      }
    }

    var quadrant, opposite, adjacent;
    if (y >= 0) {
      if (x >= 0) {
        quadrant = 0;
        opposite = y;
        adjacent = x;
      } else {
        quadrant = 0.5;
        opposite = x;
        adjacent = y;
      }
    } else {
      if (x < 0) {
        quadrant = 1;
        opposite = y;
        adjacent = x;
      } else {
        quadrant = 1.5;
        opposite = x;
        adjacent = y;
      }
    }

    return Math.abs(Math.atan(opposite / adjacent)) + quadrant * Math.PI;
  }

  // roundDecimal turns numbers into strings...
  static roundDecimal(value: any) {
    value = +value;

    if (isNaN(value)) return NaN;

    // Shift
    value = value.toString().split('e');
    value = Math.round(+(value[0] + 'e' + (value[1] ? +value[1] + 2 : 2)));

    // Shift back
    value = value.toString().split('e');
    return (+(value[0] + 'e' + (value[1] ? +value[1] - 2 : -2))).toFixed(2);
  }

  static scaleMultiplier(scale: any): number {
    if (scale.scaleType !== 'NoScale') {
      if (scale.drawingUoM.isMetric) {
        let calc1: any = (scale.drawingLength / scale.screenLength / Config.DRAWING_DPI) * Config.CMMULTIPLIER;
        return parseFloat(calc1);
      } else {
        let calc2: any = scale.drawingLength / scale.screenLength / Config.DRAWING_DPI;
        return parseFloat(calc2);
      }
    }
    return 1; //default scale multiplier
  }

  static originOffsetFlipY(x: number, y: number) {
    var coords = {
      x: x,
      y: 0,
    };

    coords.y = Config.CANVAS_DIMENSIONS.height - y;
    return coords;
  }

  static originOffsetCenterToTopLeft(x: number, y: number, width: number, height: number) {
    var coords = {
      x: x - width / 2,
      y: Config.CANVAS_DIMENSIONS.height - (y - height / 2), //TODO verify self.canvas.height same as config.CANVAS_DIMENSIONS.height
    };

    return coords;
  }

  static calculatePolarAngle(startX: number, startY: number, pointerx: number, pointery: number) {
    var x2 = pointerx - startX;
    var y2 = pointery - startY;

    //math up current angle
    var r = Math.sqrt(x2 * x2 + y2 * y2);
    var angle = (Math.atan2(y2, x2) / Math.PI) * 180;
    angle = (angle % 360) + 180;

    //added default snapAngles to config
    //snapAngles should be populated with the angles to stop at, this should be done prior to this step, when the user saves their userSettings
    //if (!Config.snapAngles) Config.snapAngles = [0, 45, 90, 135, 180, 225, 270, 315, 360];

    //find closest angle from user defined settings or defaults
    angle = findClosestAngle(angle, Config.snapAngles);

    //invert angle to account for origin
    angle -= 180;

    //math up the end x and y
    var cosx = r * Math.cos((angle * Math.PI) / 180);
    var sinx = r * Math.sin((angle * Math.PI) / 180);

    var endPoints = {
      x2: cosx + startX,
      y2: sinx + startY,
    };
    return endPoints;

    //given number and array of numbers find closest match
    //not efficient, but also not large sample size
    function findClosestAngle(num: number, arr: any) {
      var curr = arr[0];
      var diff = Math.abs(num - curr);
      for (var val = 0; val < arr.length; val++) {
        var newdiff = Math.abs(num - arr[val]);
        if (newdiff < diff) {
          diff = newdiff;
          curr = arr[val];
        }
      }
      return curr;
    }
  }
}
