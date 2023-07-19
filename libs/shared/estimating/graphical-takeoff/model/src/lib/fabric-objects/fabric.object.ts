import { FabricAnnotation } from './annotation/fabric.annotation';
import { FabricManualDrawingAlignPoint } from './fabric.drawing-compare-point';
import { FabricPolygonCircle, FabricPolygonWorkspaceCircle } from './fabric.polygon-circle';
import { FabricScaleCalibrationObject } from './fabric.scale-calibration';

export type FabricObject =
  | FabricAnnotation
  | FabricManualDrawingAlignPoint
  | FabricPolygonCircle
  | FabricPolygonWorkspaceCircle
  | FabricScaleCalibrationObject
  | fabric.Image
  | fabric.PolyVertex
  | fabric.Text
  | fabric.AnnotationOutline;

type FilteredUnion<T, K extends string, V> = T extends { [Key in K]?: V } ? T : never;
/**
 * Utility type to filter the FabricObject union to only those types that define the property given by key.
 */
export type FabricObjectWith<
  TKey extends string,
  TValue = any,
  TFabricObject extends FabricObject = FabricObject
> = FilteredUnion<TFabricObject, TKey, TValue>;
