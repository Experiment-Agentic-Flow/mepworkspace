import { FabricAnnotation } from './annotation/fabric.annotation';
import { FabricPathwayAnnotation } from './annotation/fabric.pathway-annotation';
import { FabricManualDrawingAlignPoint } from './misc/fabric.drawing-compare-point';
import { FabricLegend } from './misc/fabric.legend';
import { FabricPolygonCircle, FabricPolygonWorkspaceCircle } from './misc/fabric.polygon-circle';
import { FabricReviewCircle } from './misc/fabric.review-circle';
import { FabricScaleCalibrationObject } from './misc/fabric.scale-calibration';
import { FabricSelectionRectangle } from './misc/fabric.selection-rectangle';

export type FabricObject =
  | FabricAnnotation
  | FabricLegend
  | FabricManualDrawingAlignPoint
  | FabricPolygonCircle
  | FabricPolygonWorkspaceCircle
  | FabricReviewCircle
  | FabricScaleCalibrationObject
  | FabricSelectionRectangle
  | fabric.AnnotationOutline
  | fabric.Image
  | fabric.LengthDecoration
  | fabric.PolyVertex
  | fabric.Text
  | FabricPathwayAnnotation;

type FilteredUnion<T, K extends string, V> = T extends { [Key in K]?: V } ? T : never;
/**
 * Utility type to filter the FabricObject union to only those types that define the property given by key.
 */
export type FabricObjectWith<
  TKey extends string,
  TValue = any,
  TFabricObject extends FabricObject = FabricObject,
> = FilteredUnion<TFabricObject, TKey, TValue>;
