import {
  AnnotationGroupType,
  AnnotationType,
  RectangularWorkspaceAnnotation,
  UngroupedAnnotation,
  WorkspaceDetailScale,
} from '@hcworkspace/shared/estimating/annotations/model';

export type FabricRectangularWorkspaceAnnotation = UngroupedAnnotation<RectangularWorkspaceAnnotation> &
  fabric.RectangleWorkspace;