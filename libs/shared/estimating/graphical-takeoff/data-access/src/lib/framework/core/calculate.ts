import { Injectable } from '@angular/core';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { PNG_CONVERSION_DPI } from '@hcworkspace/shared/estimating/drawings/model';
import { CMMULTIPLIER, FabricDecoration } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import Config from '../config/config';
import { LocalizationUtilities } from './localization-utilities';

@Injectable({
  providedIn: 'root',
})
export default class Calculate {
  constructor(
    private localizationUtilities: LocalizationUtilities,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade
  ) {}

  static getLineCenterPoint(x1: number, y1: number, x2: number, y2: number) {
    const point = {
      x: (x1 + x2) / 2,
      y: (y1 + y2) / 2,
    };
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
    let length = Math.sqrt(Math.pow(x2 * 1 - x1 * 1, 2) + Math.pow(y2 * 1 - y1 * 1, 2));
    length = Math.round(length * 10000) / 10000;
    return length;
  }

  getScaledLineLengths(line: any) {
    let length: number, rawLength: number;
    if (!line.isIsometric) {
      rawLength = Calculate.getLineLength(line.x1, line.y1, line.x2, line.y2);
      if (line.detailScaleMultiplier) {
        length = rawLength * line.detailScaleMultiplier;
      } else {
        length = rawLength * this.sharedGraphicalTakeoffFacade.loadedDrawingScaleMultiplier();
      }
      length = Math.round(length * 1e2) / 1e2;
    } else {
      rawLength = 0;
      length = 0;
    }
    return { length, rawLength };
  }

  static lineAngle(x1: number, y1: number, x2: number, y2: number) {
    const x = x2 - x1;
    const y = y2 - y1;

    let angle: number;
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

    const polygonCenter = polygon.getCenterPoint();

    const translatedPoints = polygon.get('points')?.map(function (p: any) {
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

    const calcPoints = translatedPoints;
    calcPoints?.push(translatedPoints[0]);
    let sum1 = 0;
    let sum2 = 0;
    let area = 0;
    // Multiply the x coordinate of each vertex by the y coordinate of the next vertex. Add the results.
    // Multiply the y coordinate of each vertex by the x coordinate of the next vertex.
    for (let i = 0; i < calcPoints.length - 1; i++) {
      const p1 = calcPoints[i];
      const p2 = calcPoints[i + 1];
      sum1 += p1.x * p2.y;
      sum2 += p1.y * p2.x;
    }

    // Subtract the sum of the second products from the sum of the first products.
    // Divide this difference by 2 to get the area of the polygon
    area = sum1 - sum2;
    area = area / 2;

    const scaleMultiplier =
      polygon.detailScaleMultiplier || this.sharedGraphicalTakeoffFacade.loadedDrawingScaleMultiplier();
    area *= Math.pow(scaleMultiplier, 2);

    area = Math.round(area * 10000) / 10000;
    area = Math.abs(area);
    polygon.area = area;

    if (render && this.sharedGraphicalTakeoffFacade.loadedDrawingScale().scaleType !== ScaleType.NoScale) {
      const uomAbbreviation = this.sharedGraphicalTakeoffFacade.loadedDrawingScale().drawingUoM.abbreviation + '²';
      const areaFormatted = this.localizationUtilities.localizeNumber(area, uomAbbreviation);
      ActiveCanvas.polygonAreaText.set({
        left: polygonCenter.x + 25,
        top: polygonCenter.y + 25,
        text: `${Config.area}: ${areaFormatted}`,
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

    const polygonCenter = polygon.getCenterPoint();
    let rawLength = 0;
    let calcLength = 0;

    for (let i = 0; i < polygon.points.length - 1; i++) {
      const p1 = polygon.points[i];
      const p2 = polygon.points[i + 1];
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
      calcLength = rawLength * this.sharedGraphicalTakeoffFacade.loadedDrawingScaleMultiplier();
    }

    calcLength = Math.round(calcLength * 10000) / 10000;

    polygon.rawLength = rawLength;
    polygon.length = calcLength;

    // render the perimeter text on the object
    if (render && this.sharedGraphicalTakeoffFacade.loadedDrawingScale().scaleType !== ScaleType.NoScale) {
      const calcLengthFormatted = this.localizationUtilities.localizeNumber(calcLength);
      ActiveCanvas.polygonLengthText.set({
        left: polygonCenter.x,
        top: polygonCenter.y,
        text: `${Config.perimeter}: ${calcLengthFormatted}`,
      });

      if (ActiveCanvas.polygonLengthText.canvas === ActiveCanvas.canvas) {
        ActiveCanvas.canvas.remove(ActiveCanvas.polygonLengthText);
      }
      ActiveCanvas.canvas.add(ActiveCanvas.polygonLengthText);
    }
  }

  setRectangleDimensions(rectangle: any, width: number, height: number) {
    let multiplier = this.sharedGraphicalTakeoffFacade.loadedDrawingScaleMultiplier();

    if (rectangle.detailScaleMultiplier) {
      multiplier = rectangle.detailScaleMultiplier;
    }
    const scaledWidth = width * multiplier;
    const scaledHeight = height * multiplier;

    const rawLength = scaledWidth * 2 + scaledHeight * 2;
    const calcLength = Math.round(rawLength * 1e2) / 1e2;

    let area = scaledWidth * scaledHeight;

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

  getRectanglePerimeterAndArea(width: number, height: number, detailScaleMultiplier: number) {
    let multiplier = this.sharedGraphicalTakeoffFacade.loadedDrawingScaleMultiplier();
    if (detailScaleMultiplier) {
      multiplier = detailScaleMultiplier;
    }

    const scaledWidth = width * multiplier;
    const scaledHeight = height * multiplier;

    const area = scaledWidth * scaledHeight;
    const rawLength = scaledWidth * 2 + scaledHeight * 2;
    const calcLength = Math.round(rawLength * 1e2) / 1e2;
    return { rawLength, calcLength, area };
  }

  setCircleDimensions(circle: any, radius: number) {
    let multiplier = this.sharedGraphicalTakeoffFacade.loadedDrawingScaleMultiplier();
    if (circle.detailScaleMultiplier) {
      multiplier = circle.detailScaleMultiplier;
    }

    const rawLength = 2 * Math.PI * radius;
    let calcLength = rawLength * multiplier;
    calcLength = Math.round(calcLength * 10000) / 10000;

    let area = Math.PI * Math.pow(radius, 2);

    area = area * multiplier;
    area = area * multiplier;
    area = Math.round(area * 1e2) / 1e2;
    circle.set('radius', radius).set('rawLength', rawLength).set('length', calcLength).set('area', area);
  }

  getScaleMultiplier(scale: Scale): number {
    if (scale && scale.scaleType !== ScaleType.NoScale) {
      const lengthInInches = scale.drawingLength / scale.screenLength / this.sharedGraphicalTakeoffFacade.dpi();
      if (scale.screenUoM.isMetric) {
        return parseFloat((lengthInInches * CMMULTIPLIER).toString());
      } else {
        return parseFloat(lengthInInches.toString());
      }
    }
    return 1; //default scale multiplier
  }

  static calculatePolarAngle(startX: number, startY: number, pointerX: number, pointerY: number) {
    const x2 = pointerX - startX;
    const y2 = pointerY - startY;

    //math up current angle
    const r = Math.sqrt(x2 * x2 + y2 * y2);
    let angle = (Math.atan2(y2, x2) / Math.PI) * 180;
    angle = (angle % 360) + 180;

    //find closest angle from user defined settings or defaults
    angle = findClosestAngle(angle, Config.snapAngles);

    //invert angle to account for origin
    angle -= 180;

    //math up the end x and y
    const cosX = r * Math.cos((angle * Math.PI) / 180);
    const sinX = r * Math.sin((angle * Math.PI) / 180);

    const endPoints = {
      x2: cosX + startX,
      y2: sinX + startY,
    };
    return endPoints;

    //given number and array of numbers find closest match
    //not efficient, but also not large sample size
    function findClosestAngle(num: number, arr: number[]) {
      let curr = arr[0];
      let diff = Math.abs(num - curr);
      for (let val of arr) {
        const newDiff = Math.abs(num - val);
        if (newDiff < diff) {
          diff = newDiff;
          curr = val;
        }
      }
      return curr;
    }
  }

  getCanvasCoordsFromPatternCoords(patternX: number, patternY: number) {
    const img = ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image;

    const vectorRasterDpiRatio = PNG_CONVERSION_DPI / this.sharedGraphicalTakeoffFacade.dpi();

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

    const rotatedPoint = Calculate.rotateCoordinatesAroundCenterImage(x, y, false);

    return { x: rotatedPoint.x, y: rotatedPoint.y };
  }

  /**
   * Converts OCR image coordinates (origin top-left, Y increasing downward) to absolute canvas coordinates.
   * Unlike pattern coordinates, OCR coordinates do not use a flipped Y axis.
   *
   * NOTE: This assumes OCR results originate from an image-based source (e.g. Azure Document Intelligence)
   * where Y increases downward from the top-left corner of the image.
   * If OCR results are ever sourced from Pattern services, they will likely use the same coordinate system
   * as pattern coords (origin bottom-left, Y axis flipped) — in that case use {@link getCanvasCoordsFromPatternCoords} instead.
   *
   * @param ocrX - Horizontal position in OCR DPI space (PNG_CONVERSION_DPI pixels per inch).
   * @param ocrY - Vertical position in OCR DPI space, measured from the top of the image.
   */
  getCanvasCoordsFromTextSearchCoords(ocrX: number, ocrY: number) {
    const img = ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image;

    const vectorRasterDpiRatio = PNG_CONVERSION_DPI / this.sharedGraphicalTakeoffFacade.dpi();

    let x = ocrX / vectorRasterDpiRatio;
    if (img.originX === 'center') {
      x -= (img.width * img.scaleX) / 2;
    }
    x += img.left;

    // OCR Y is measured from the top of the image (no flip needed)
    let y = ocrY / vectorRasterDpiRatio;
    if (img.originY === 'center') {
      y -= (img.height * img.scaleY) / 2;
    }
    y += img.top;

    const rotatedPoint = Calculate.rotateCoordinatesAroundCenterImage(x, y, false);

    return { x: rotatedPoint.x, y: rotatedPoint.y };
  }

  getPatternCoordsFromCanvasCoords(left: number, top: number) {
    const img = ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image;

    return Calculate.getPatternCoordsFromImageCoords(left, top, {
      left: img.left,
      top: img.top,
      width: img.width * img.scaleX,
      height: img.height * img.scaleY,
      originX: img.originX,
      originY: img.originY,
      dpi: this.sharedGraphicalTakeoffFacade.dpi(),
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
    const vectorRasterDpiRatio = PNG_CONVERSION_DPI / img.dpi;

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
    // All background images are set with originX/Y: 'center', which means img.left/top IS the
    // rotation center in canvas space — directly and for any angle, not just multiples of 90°.
    if (image.originX === 'center' && image.originY === 'center') {
      return { x: image.left, y: image.top };
    }

    // Fallback for non-centered origins (not used by background images today).
    const imgCoordinates = image.calcACoords();
    const imgAbsRotation = Math.abs(image.angle);
    const imgTopLeftPosition = this.determineTopLeft(imgCoordinates);
    if (this.is90DegreesRotation(imgAbsRotation)) {
      // transpose width and height
      return { x: imgTopLeftPosition.x + image.height / 2, y: imgTopLeftPosition.y + image.width / 2 };
    } else {
      return { x: imgTopLeftPosition.x + image.width / 2, y: imgTopLeftPosition.y + image.height / 2 };
    }
  }

  // TODO: consider removing this. If needed, use the top and left values from determineBoundingBox()
  static determineTopLeft(imgCoordinates: ReturnType<fabric.Image['calcACoords']>) {
    // Heuristic: the visual top-left of a large drawing centered near the canvas origin
    // is the corner whose both coordinates are negative.
    // When no such corner exists (e.g. the image is fully in positive-coordinate space)
    // the fallback imgCoordinates.tl is correct — calcACoords() always returns the
    // canonical Fabric tl/tr/br/bl keys where tl is the geometric top-left.
    const aCoords = Object.values(imgCoordinates);
    const topLeft = aCoords.find((point) => point.x < 0 && point.y < 0);
    return topLeft ?? imgCoordinates.tl;
  }

  static determineBoundingBox(imgCoordinates: any) {
    const { bl, br, tl, tr } = imgCoordinates;
    const boundingBox = (fabric.util as any).makeBoundingBoxFromPoints([bl, br, tl, tr]);
    return boundingBox;
  }

  static is90DegreesRotation(rotation: number): boolean {
    return rotation % 360 !== 0 && rotation % 180 !== 0 && rotation % 90 === 0;
  }

  static isPointInPolygon(point: { x: number; y: number }, polygonPoints: Array<{ x: number; y: number }>) {
    let isInside = false;
    let minX = polygonPoints[0].x;
    let maxX = polygonPoints[0].x;
    let minY = polygonPoints[0].y;
    let maxY = polygonPoints[0].y;

    for (let n = 1; n < polygonPoints.length; n++) {
      const q = polygonPoints[n];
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

  static isPointNearEdges(
    point: { x: number; y: number },
    edges: Array<[fabric.Point, fabric.Point]>,
    tolerance: number
  ): boolean {
    return edges.some(
      ([start, end]) => Calculate.distancePointToSegment(point.x, point.y, start.x, start.y, end.x, end.y) <= tolerance
    );
  }

  static distancePointToSegment(
    pointX: number,
    pointY: number,
    startX: number,
    startY: number,
    endX: number,
    endY: number
  ): number {
    const deltaX = endX - startX;
    const deltaY = endY - startY;
    const lengthSquared = deltaX * deltaX + deltaY * deltaY;

    if (lengthSquared === 0) {
      return Math.hypot(pointX - startX, pointY - startY);
    }

    const projection = ((pointX - startX) * deltaX + (pointY - startY) * deltaY) / lengthSquared;
    const position = Math.max(0, Math.min(1, projection));
    const closestX = startX + position * deltaX;
    const closestY = startY + position * deltaY;

    return Math.hypot(pointX - closestX, pointY - closestY);
  }
}
