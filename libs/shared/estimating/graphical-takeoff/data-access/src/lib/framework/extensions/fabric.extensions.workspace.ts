import { AnnotationType } from '@hcworkspace/shared/estimating/annotations/model';
import type { FabricWorkspaceAnnotation } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { fabric } from 'fabric';
import Calculate from '../core/calculate';

const MIN_BORDER_HIT_TOLERANCE = 8;
const LABEL_OFFSET = 5;
const labelMeasurementCanvas = fabric.util.createCanvasElement();

/**

Browser mouse event
    ↓
Fabric converts it to a canvas coordinate point
    ↓
Fabric checks canvas objects from visually topmost to bottommost
    ↓
For a workspace, Fabric calls containsPoint(canvasPoint)
    ↓
Is the point close enough to a workspace border?
    ├─ Rectangle: compare against its four transformed edges
    ├─ Polygon: transform every vertex and compare against every polygon edge
    └─ Tolerance accounts for stroke width, object scale, zoom, and Fabric target tolerance
    ↓
If not on a border, is the point inside the workspace label?
    ├─ Measure the rendered label bounds in workspace-local coordinates
    ├─ Transform the canvas point back into workspace-local coordinates
    └─ Check whether it falls inside those bounds
    ↓
Border or label hit?
    ├─ Yes: Fabric selects the workspace.
    └─ No: Fabric continues searching objects beneath it.

**/

export const fabricWorkspaceExtension: Pick<fabric.Object, 'containsPoint' | '_containsCenterOfCanvas'> = {
  containsPoint(
    this: fabric.Object,
    point: { x: number; y: number },
    _lines?: object,
    absolute?: boolean,
    calculate?: boolean
  ): boolean {
    return (
      isPointOnWorkspaceBorder(this, point, absolute, calculate) ||
      isPointOnWorkspaceLabel(this, point, absolute, calculate)
    );
  },

  _containsCenterOfCanvas(
    this: fabric.Object,
    pointTL: fabric.Point,
    pointBR: fabric.Point,
    calculate?: boolean
  ): boolean {
    const centerPoint = new fabric.Point((pointTL.x + pointBR.x) / 2, (pointTL.y + pointBR.y) / 2);

    return fabric.Object.prototype.containsPoint.call(this, centerPoint, null, true, calculate);
  },
};

function isPointOnWorkspaceBorder(
  object: fabric.Object,
  point: { x: number; y: number },
  absolute?: boolean,
  calculate?: boolean
): boolean {
  const tolerance = getWorkspaceHitTolerance(object, absolute);

  if (object.type === AnnotationType.rectangularWorkspace) {
    return Calculate.isPointNearEdges(point, getRectangleEdges(object as fabric.Rect, absolute, calculate), tolerance);
  }

  if (object.type === AnnotationType.polygonWorkspace) {
    return Calculate.isPointNearEdges(point, getPolygonEdges(object as fabric.Polygon, absolute), tolerance);
  }

  throw new Error(`Unsupported workspace type: ${object.type}`);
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

function getPolygonEdges(polygon: fabric.Polygon, absolute?: boolean): Array<[fabric.Point, fabric.Point]> {
  const matrix = getObjectTransformMatrix(polygon, absolute);
  const transformedPoints = polygon.points.map((point) =>
    fabric.util.transformPoint(new fabric.Point(point.x - polygon.pathOffset.x, point.y - polygon.pathOffset.y), matrix)
  );
  const edges: Array<[fabric.Point, fabric.Point]> = [];

  for (let index = 0; index < transformedPoints.length; index++) {
    edges.push([transformedPoints[index], transformedPoints[(index + 1) % transformedPoints.length]]);
  }

  return edges;
}

function getWorkspaceHitTolerance(object: fabric.Object, absolute = false): number {
  const zoom = object.canvas?.getZoom() ?? 1;
  const objectScaling = object.getObjectScaling();
  const strokeScale = object.strokeUniform ? 1 : Math.max(objectScaling.scaleX, objectScaling.scaleY);
  const strokeWidth = (object.strokeWidth ?? 1) * strokeScale * zoom;
  const screenTolerance = Math.max(strokeWidth, MIN_BORDER_HIT_TOLERANCE) + (object.canvas?.targetFindTolerance ?? 0);

  return absolute ? screenTolerance / zoom : screenTolerance;
}

function isPointOnWorkspaceLabel(
  object: fabric.Object,
  point: { x: number; y: number },
  absolute?: boolean,
  _calculate?: boolean
): boolean {
  const workspace = object as FabricWorkspaceAnnotation;
  const bounds = getLabelLocalBounds(workspace);

  if (!bounds) {
    return false;
  }

  const localPoint = fabric.util.transformPoint(
    new fabric.Point(point.x, point.y),
    fabric.util.invertTransform(getObjectTransformMatrix(object, absolute))
  );

  return (
    localPoint.x >= bounds.left &&
    localPoint.x <= bounds.left + bounds.width &&
    localPoint.y >= bounds.top &&
    localPoint.y <= bounds.top + bounds.height
  );
}

function getLabelLocalBounds(
  object: FabricWorkspaceAnnotation
): { left: number; top: number; width: number; height: number } | null {
  if (!object.label) {
    return null;
  }

  if (object.type === AnnotationType.rectangularWorkspace && object.isValidSize && !object.isValidSize()) {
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

function measureLabelWidth(object: FabricWorkspaceAnnotation): number {
  const context = labelMeasurementCanvas.getContext('2d');

  if (!object.label || !context) {
    return 0;
  }

  context.font = getLabelFont(object);

  return context.measureText(object.label).width;
}

function getLabelFont(object: FabricWorkspaceAnnotation): string {
  const fontWeight = object.fontWeight || 'normal';
  const fontSize = Number(object.fontSize) || 20;
  const fontFamily = object.fontFamily || 'Helvetica';

  return `${fontWeight} ${fontSize}px ${fontFamily}`;
}

function getObjectTransformMatrix(object: fabric.Object, absolute?: boolean): number[] {
  let matrix = object.calcTransformMatrix();

  if (!absolute && object.canvas) {
    matrix = fabric.util.multiplyTransformMatrices(object.canvas.viewportTransform, matrix);
  }

  return matrix;
}
