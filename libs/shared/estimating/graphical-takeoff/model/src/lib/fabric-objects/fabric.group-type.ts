import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';

export type FabricObjectGroupType = AnnotationGroupType | MiscFabricGroupType;

/**
 * group types of fabric objects that do not fit into another category (such as AnnotationGroupType)
 */
export enum MiscFabricGroupType {
  manualDrawingAlign = 'manualDrawingAlign',
  patternSearchBox = 'patternSearchBox',
  polygonCircle = 'polygonCircle',
  polygonWorkspaceCircle = 'polygonWorkspaceCircle',
  scaleCalibration = 'scaleCalibration',
}
