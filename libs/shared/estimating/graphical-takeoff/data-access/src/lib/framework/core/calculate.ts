import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { FabricDecoration } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import ActiveCanvas from '../+state/active-canvas';
import Config from '../config/config';
import { CanvasBackgroundManager } from './canvas-background.manager';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { Injectable } from '@angular/core';

// @Injectable({
//   providedIn: 'root',
// })
export default class Calculate {

  constructor(
    private translocoLocaleService: TranslocoLocaleService
    ) {}

  static getMagnitudeBetweenPoints(x1: number, y1: number, x2: number, y2: number): number {
    return Math.sqrt(Math.pow(x1 - x2, 2) + Math.pow(y1 - y2, 2));
  }

  static getLineCenterPoint(x1: number, y1: number, x2: number, y2: number) {
    var point = { x: 0, y: 0 };

    point.x = (x1 + x2) / 2;
    point.y = (y1 + y2) / 2;

    return point;
  }

  static getCircleOffsetPoint(
    left: number,
    top: number,
    radius: number,
    offset: number,
    position: FabricDecoration['position']
  ) {
    const point = { x: 0, y: 0 };
    switch (position) {
      case 'top':
        point.x = left;
        point.y = top - radius - offset;
        break;
      case 'top-left':
        point.x = left - radius - offset;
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
      case 'top-right':
      default:
        point.x = left + radius + offset;
        point.y = top - radius - offset;
        break;
    }
    return point;
  }

  static getLineLength(x1: number, y1: number, x2: number, y2: number) {
    var length = Math.sqrt(Math.pow(x2 * 1 - x1 * 1, 2) + Math.pow(y2 * 1 - y1 * 1, 2));
    length = Math.round(length * 10000) / 10000;
    return length;
  }

  static getScaledLineLengths(line: any) {
    let length: number, rawLength: number;
    if (!line.isIsometric) {
      rawLength = this.getLineLength(line.x1, line.y1, line.x2, line.y2);
      if (line.detailScaleMultiplier) {
        length = rawLength * line.detailScaleMultiplier;
      } else {
        length = rawLength * Config.SCALEMULTIPLIER;
      }
      length = Math.round(length * 1e2) / 1e2;
    } else {
      rawLength = 0;
      length = 0;
    }
    return { length, rawLength };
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

  setAndRenderPolygonArea(polygon: any, render = true) {
    if (!polygon?.points || polygon.group) {
      return;
    }
    // http://www.wikihow.com/Calculate-the-Area-of-a-Polygon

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

    const scaleMultiplier = polygon.detailScaleMultiplier || Config.SCALEMULTIPLIER;
    area *= Math.pow(scaleMultiplier, 2);

    area = Math.round(area * 10000) / 10000;
    area = Math.abs(area);
    polygon.area = area;

    if (render && Config.DRAWINGSCALE.scaleType !== ScaleType.NoScale) {
      const areaFormatted: string = this.translocoLocaleService.localizeNumber(area, 'decimal', this.translocoLocaleService.getLocale(), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      ActiveCanvas.polygonAreaText.set({
        left: polygonCenter.x + 25,
        top: polygonCenter.y + 25,
        text: `${Config.area}: ${areaFormatted}${Config.DRAWINGSCALE.drawingUoM.abbreviation}`,
      });

      if (ActiveCanvas.polygonAreaText.canvas === ActiveCanvas.canvas) {
        ActiveCanvas.canvas.remove(ActiveCanvas.polygonAreaText);
      }
      ActiveCanvas.canvas.add(ActiveCanvas.polygonAreaText);
    }
  }

  setAndRenderPolygonPerimeter(polygon: any, render = true) {
    if (!polygon?.points || polygon.group) {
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
    if (render && Config.DRAWINGSCALE.scaleType !== ScaleType.NoScale) {
      const calcLengthFormatted: string = this.translocoLocaleService.localizeNumber(calcLength, 'decimal', this.translocoLocaleService.getLocale(), { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      ActiveCanvas.polygonLengthText.set({
        left: polygonCenter.x,
        top: polygonCenter.y,
        text: `${Config.perimeter}: ${calcLengthFormatted}${Config.DRAWINGSCALE.drawingUoM.abbreviation}`,
      });

      if (ActiveCanvas.polygonLengthText.canvas === ActiveCanvas.canvas) {
        ActiveCanvas.canvas.remove(ActiveCanvas.polygonLengthText);
      }
      ActiveCanvas.canvas.add(ActiveCanvas.polygonLengthText);
    }
  }

  static setRectangleDimensions(rectangle: any, width: number, height: number) {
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

  static getRectanglePerimeterAndArea(width: number, height: number, detailScaleMultiplier: number) {
    var multiplier = Config.SCALEMULTIPLIER;

    if (detailScaleMultiplier) {
      multiplier = detailScaleMultiplier;
    }
    var scaledWidth = width * multiplier;
    var scaledHeight = height * multiplier;
    var area = scaledWidth * scaledHeight;
    var rawLength = scaledWidth * 2 + scaledHeight * 2;
    var calcLength = Math.round(rawLength * 1e2) / 1e2;
    return { rawLength, calcLength, area };
  }

  static setCircleDimensions(circle: any, radius: number) {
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

  static getScaleMultiplier(scale: any): number {
    if (scale && scale.scaleType !== ScaleType.NoScale) {
      const lengthInInches = scale.drawingLength / scale.screenLength / CanvasBackgroundManager.getDpi();
      if (scale.screenUoM.isMetric) {
        return parseFloat((lengthInInches * Config.CMMULTIPLIER).toString());
      } else {
        return parseFloat(lengthInInches.toString());
      }
    }
    return 1; //default scale multiplier
  }

  static getOriginOffsetFlipY(x: number, y: number) {
    var coords = {
      x: x,
      y: 0,
    };

    coords.y = Config.CANVAS_DIMENSIONS.height - y;
    return coords;
  }

  static getOriginOffsetCenterToTopLeft(x: number, y: number, width: number, height: number) {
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

  public static getCanvasCoordsFromPatternCoords(patternX: number, patternY: number) {
    const img = ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image;

    const vectorRasterDpiRatio = Config.PNG_IMAGE_DPI / CanvasBackgroundManager.getDpi();

    let x = patternX / vectorRasterDpiRatio;

    if (img.originX === 'center') {
      x -= (img.width * img.scaleX) / 2;
    }
    x += img.left;

    // flip Y coord because for pattern search the origin of an image is bottom left (Y axis is inverted)
    const height = img.height * img.scaleY;
    let y = height - patternY / vectorRasterDpiRatio;
    if (img.originY === 'center') {
      y -= height / 2;
    }
    y += img.top;

    const rotatedPoint = this.rotateCoordinatesAroundCenterImage(x, y, false);

    return { x: rotatedPoint.x, y: rotatedPoint.y };
  }

  static getPatternCoordsFromCanvasCoords(left: number, top: number) {
    const img = ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image;

    return this.getPatternCoordsFromImageCoords(left, top, {
      left: img.left,
      top: img.top,
      width: img.width * img.scaleX,
      height: img.height * img.scaleY,
      originX: img.originX,
      originY: img.originY,
      dpi: CanvasBackgroundManager.getDpi(),
    });
  }

  static getPatternCoordsFromImageCoords(
    left: number,
    top: number,
    img: {
      left: number;
      top: number;
      width: number;
      height: number;
      originX: string;
      originY: string;
      dpi: number;
    }
  ) {
    const vectorRasterDpiRatio = Config.PNG_IMAGE_DPI / img.dpi;

    const rotatedCoords = this.rotateCoordinatesAroundCenterImage(left, top, true);

    let unsetX = rotatedCoords.x - img.left;
    if (img.originX === 'center') {
      unsetX += img.width / 2;
    }
    const x = unsetX * vectorRasterDpiRatio;

    let unsetY = rotatedCoords.y - img.top;
    if (img.originY === 'center') {
      unsetY += img.height / 2;
    }
    // flip Y coord because for pattern search the origin of an image is bottom left (Y axis is inverted)
    const y = (img.height - unsetY) * vectorRasterDpiRatio;

    return { x, y };
  }

  private static rotateCoordinatesAroundCenterImage(left: number, top: number, rotateBack: boolean) {
    const img = ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image;
    const imgCenter = this.getCenterImage(img);
    const origin = new fabric.Point(imgCenter.x, imgCenter.y);
    const point = new fabric.Point(left, top);
    const angle = rotateBack ? -img.angle : img.angle;
    const angle_radians = fabric.util.degreesToRadians(angle);

    const rotatePoint = fabric.util.rotatePoint(point, origin, angle_radians);
    return { x: rotatePoint.x, y: rotatePoint.y };
  }

  private static getCenterImage(image: fabric.Image) {
    const imgCoordinates = image.calcACoords();
    const imgRotation = image.angle;
    const imgAbsRotation = Math.abs(imgRotation);
    const imgTopLeftPosition = this.determineTopLeft(imgCoordinates);
    if (this.is90DegreesRotation(imgAbsRotation)) {
      // transpose width and height
      return { x: imgTopLeftPosition.x + image.height / 2, y: imgTopLeftPosition.y + image.width / 2 };
    } else {
      return { x: imgTopLeftPosition.x + image.width / 2, y: imgTopLeftPosition.y + image.height / 2 };
    }
  }

  // TODO: consider removing this. If needed, use the top and left values from determineBoundingBox()
  public static determineTopLeft(imgCoordinates: any) {
    //top left is always a value with both x and y being a negative number
    const aCoords: any = Object.values(imgCoordinates);
    const topLeft = aCoords.find((point) => point.x < 0 && point.y < 0);
    return topLeft ?? imgCoordinates.tl;
  }

  public static determineBoundingBox(imgCoordinates: any) {
    const { bl, br, tl, tr } = imgCoordinates;
    const boundingBox = (fabric.util as any).makeBoundingBoxFromPoints([bl, br, tl, tr]);
    return boundingBox;
  }

  public static is90DegreesRotation(rotation: number): boolean {
    return rotation % 360 !== 0 && rotation % 180 !== 0 && rotation % 90 === 0;
  }

  static getCoordinatesWithOriginTopLeft(left: number, top: number, imageName) {
    const objects = ActiveCanvas.backgroundCanvas.getObjects();
    const image = objects.find((obj) => obj?.name === imageName);

    const imageWidth = image.width;
    const imageHeight = image.height;

    const halfImageWidth = imageWidth / 2;
    const x = halfImageWidth - left;

    const halfImageHeight = imageHeight / 2;
    const y = halfImageHeight + top;

    return { x, y };
  }

  static isPointInPolygon(point: { x: number; y: number }, polygonPoints: Array<{ x: number; y: number }>) {
    let isInside = false;
    let minX = polygonPoints[0].x,
      maxX = polygonPoints[0].x,
      minY = polygonPoints[0].y,
      maxY = polygonPoints[0].y;

    for (var n = 1; n < polygonPoints.length; n++) {
      var q = polygonPoints[n];
      minX = Math.min(q.x, minX);
      maxX = Math.max(q.x, maxX);
      minY = Math.min(q.y, minY);
      maxY = Math.max(q.y, maxY);
    }

    if (point.x < minX || point.x > maxX || point.y < minY || point.y > maxY) {
      return false;
    }

    for (let i = 0, j = polygonPoints.length - 1; i < polygonPoints.length; j = i++) {
      const xi = polygonPoints[i].x,
        yi = polygonPoints[i].y,
        xj = polygonPoints[j].x,
        yj = polygonPoints[j].y,
        yiCond = yi > point.y,
        yjCond = yj > point.y;

      let intersect = yiCond !== yjCond && point.x < ((xj - xi) * (point.y - yi)) / (yj - yi) + xi;

      if (intersect) {
        isInside = !isInside;
      }
    }

    return isInside;
  }
}
