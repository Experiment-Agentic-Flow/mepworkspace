import { PolygonWorkspaceAnnotation, UngroupedAnnotation } from '@hcworkspace/shared/estimating/annotations/model';

export type FabricPolygonWorkspaceAnnotation = UngroupedAnnotation<PolygonWorkspaceAnnotation> &
  fabric.PolygonWorkspace;
