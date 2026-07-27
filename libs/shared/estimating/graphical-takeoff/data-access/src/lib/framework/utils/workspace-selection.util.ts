import { AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import { fabric } from 'fabric';

const MIN_BORDER_HIT_TOLERANCE = 8;
const LABEL_OFFSET = 5;

type FabricWorkspaceWithLabel = fabric.Object & {
  label?: string;
  fontSize?: number | string;
  fontFamily?: string;
  fontWeight?: string;
  width: number;
  height: number;
  isValidSize?: () => boolean;
};

export function distancePointToSegment(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lengthSquared = dx * dx + dy * dy;

  if (lengthSquared === 0) {
    return Math.hypot(px - x1, py - y1);
  }

  const projection = ((px - x1) * dx + (py - y1) * dy) / lengthSquared;
  const t = Math.max(0, Math.min(1, projection));
  const closestX = x1 + t * dx;
  const closestY = y1 + t * dy;

  return Math.hypot(px - closestX, py - closestY);
}

export function getWorkspaceHitTolerance(object: fabric.Object): number {
  const scaling = object.getObjectScaling();
  const scale = Math.max(scaling.scaleX, scaling.scaleY);
  const zoom = object.canvas?.getZoom() ?? 1;
  const strokeWidth = object.strokeWidth ?? 1;
  const canvasTolerance = object.canvas?.targetFindTolerance ?? 0;

  return Math.max(strokeWidth * scale, MIN_BORDER_HIT_TOLERANCE / zoom) + canvasTolerance;
}

function isPointNearEdges(
  point: { x: number; y: number },
  edges: Array<[fabric.Point, fabric.Point]>,
  tolerance: number
): boolean {
  return edges.some(([start, end]) =>
    distancePointToSegment(point.x, point.y, start.x, start.y, end.x, end.y) <= tolerance
  );
}

function getObjectTransformMatrix(object: fabric.Object, absolute?: boolean): number[] {
  let matrix = object.calcTransformMatrix();

  if (absolute && object.canvas) {
    matrix = fabric.util.multiplyTransformMatrices(
      fabric.util.invertTransform(object.canvas.viewportTransform),
      matrix
    );
  }

  return matrix;
}

function getRectangleEdges(
  rectangle: fabric.Rect,
  absolute?: boolean,
  calculate?: boolean
): Array<[fabric.Point, fabric.Point]> {
  const [tl, tr, br, bl] = rectangle.getCoords(absolute, calculate);

  return [
    [tl, tr],
    [tr, br],
    [br, bl],
    [bl, tl],
  ];
}

function getPolygonEdges(
  polygon: fabric.Polygon,
  absolute?: boolean,
  calculate?: boolean
): Array<[fabric.Point, fabric.Point]> {
  if (calculate) {
    polygon.setCoords(true);
  }

  const matrix = getObjectTransformMatrix(polygon, absolute);
  const transformedPoints = polygon.points.map((point) =>
    fabric.util.transformPoint(
      new fabric.Point(point.x - polygon.pathOffset.x, point.y - polygon.pathOffset.y),
      matrix
    )
  );
  const edges: Array<[fabric.Point, fabric.Point]> = [];

  for (let index = 0; index < transformedPoints.length; index++) {
    edges.push([transformedPoints[index], transformedPoints[(index + 1) % transformedPoints.length]]);
  }

  return edges;
}

function isPointInPolygon(point: { x: number; y: number }, polygonPoints: Array<{ x: number; y: number }>): boolean {
  let isInside = false;

  for (let index = 0, previousIndex = polygonPoints.length - 1; index < polygonPoints.length; previousIndex = index++) {
    const current = polygonPoints[index];
    const previous = polygonPoints[previousIndex];
    const currentAbovePoint = current.y > point.y;
    const previousAbovePoint = previous.y > point.y;
    const intersects =
      currentAbovePoint !== previousAbovePoint &&
      point.x < ((previous.x - current.x) * (point.y - current.y)) / (previous.y - current.y) + current.x;

    if (intersects) {
      isInside = !isInside;
    }
  }

  return isInside;
}

function getLabelFont(object: FabricWorkspaceWithLabel): string {
  const fontWeight = object.fontWeight || 'normal';
  const fontSize = Number(object.fontSize) || 20;
  const fontFamily = object.fontFamily || 'Helvetica';

  return `${fontWeight} ${fontSize}px ${fontFamily}`;
}

function measureLabelWidth(object: FabricWorkspaceWithLabel): number {
  if (!object.label) {
    return 0;
  }

  const canvasElement = fabric.util.createCanvasElement();
  const context = canvasElement.getContext('2d');

  if (!context) {
    return 0;
  }

  context.font = getLabelFont(object);

  return context.measureText(object.label).width;
}

function getLabelLocalBounds(
  object: FabricWorkspaceWithLabel
): { left: number; top: number; width: number; height: number } | null {
  if (!object.label) {
    return null;
  }

  if (
    object.type === AnnotationType.rectangularWorkspace &&
    object.isValidSize &&
    !object.isValidSize()
  ) {
    return null;
  }

  const fontSize = Number(object.fontSize) || 20;
  const labelWidth = measureLabelWidth(object);

  if (labelWidth <= 0) {
    return null;
  }

  return {
    left: -object.width / 2 + LABEL_OFFSET,
    top: -object.height / 2 + LABEL_OFFSET,
    width: labelWidth,
    height: fontSize,
  };
}

function transformLocalPoint(
  object: fabric.Object,
  point: fabric.Point,
  absolute?: boolean
): fabric.Point {
  return fabric.util.transformPoint(point, getObjectTransformMatrix(object, absolute));
}

export function isPointOnWorkspaceLabel(
  object: fabric.Object,
  point: { x: number; y: number },
  absolute?: boolean,
  calculate?: boolean
): boolean {
  const workspace = object as FabricWorkspaceWithLabel;

  if (
    object.type !== AnnotationType.rectangularWorkspace &&
    object.type !== AnnotationType.polygonWorkspace
  ) {
    return false;
  }

  if (calculate) {
    object.setCoords(true);
  }

  const bounds = getLabelLocalBounds(workspace);

  if (!bounds) {
    return false;
  }

  const corners = [
    new fabric.Point(bounds.left, bounds.top),
    new fabric.Point(bounds.left + bounds.width, bounds.top),
    new fabric.Point(bounds.left + bounds.width, bounds.top + bounds.height),
    new fabric.Point(bounds.left, bounds.top + bounds.height),
  ].map((corner) => transformLocalPoint(object, corner, absolute));

  return isPointInPolygon(point, corners);
}

export function isPointOnWorkspaceBorder(
  object: fabric.Object,
  point: { x: number; y: number },
  absolute?: boolean,
  calculate?: boolean
): boolean {
  const tolerance = getWorkspaceHitTolerance(object);

  if (object.type === AnnotationType.rectangularWorkspace) {
    return isPointNearEdges(
      point,
      getRectangleEdges(object as fabric.Rect, absolute, calculate),
      tolerance
    );
  }

  if (object.type === AnnotationType.polygonWorkspace) {
    return isPointNearEdges(
      point,
      getPolygonEdges(object as fabric.Polygon, absolute, calculate),
      tolerance
    );
  }

  return false;
}

export function isPointOnWorkspaceSelectionTarget(
  object: fabric.Object,
  point: { x: number; y: number },
  absolute?: boolean,
  calculate?: boolean
): boolean {
  return (
    isPointOnWorkspaceBorder(object, point, absolute, calculate) ||
    isPointOnWorkspaceLabel(object, point, absolute, calculate)
  );
}

export const workspaceSelectionExtension = {
  containsPoint(
    this: fabric.Object,
    point: { x: number; y: number },
    _lines?: object,
    absolute?: boolean,
    calculate?: boolean
  ): boolean {
    return isPointOnWorkspaceSelectionTarget(this, point, absolute, calculate);
  },

  intersectsWithRect(): boolean {
    return false;
  },
};
