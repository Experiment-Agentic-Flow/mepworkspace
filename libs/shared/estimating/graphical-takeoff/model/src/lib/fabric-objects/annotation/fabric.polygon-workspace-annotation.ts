import {
  AnnotationGroupType,
  AnnotationType,
  PolygonWorkspaceAnnotation,
  UngroupedAnnotation,
  WorkspaceDetailScale,
} from '@hcworkspace/shared/estimating/annotations/model';

export type FabricPolygonWorkspaceAnnotation = UngroupedAnnotation<PolygonWorkspaceAnnotation> &
  fabric.PolygonWorkspace;
