import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';

export type FabricObjectGroupType = AnnotationGroupType | MiscFabricGroupType;

/**
 * group types of fabric objects that do not fit into another category (such as AnnotationGroupType)
 */
export enum MiscFabricGroupType {
  legend = 'legend',
  manualDrawingAlign = 'manualDrawingAlign',
  autocountMissedSymbol = 'missingSymbol',
  patternSearchBox = 'patternSearchBox',
  secondarySearchAreaRectangle = 'secondarySearchAreaRectangle',
  polygonCircle = 'polygonCircle',
  avoidanceAreaCircle = 'avoidanceAreaCircle',
  polygonWorkspaceCircle = 'polygonWorkspaceCircle',
  reviewCircle = 'reviewCircle',
  scaleCalibration = 'scaleCalibration',
  selectionRectangle = 'selectionRectangle',
  textSearchHighlight = 'textSearchHighlight',
}
