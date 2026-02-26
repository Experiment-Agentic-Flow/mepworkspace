import { PolygonWorkspaceAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { FabricAnnotationProperties } from '../common/fabric.common-group-props';

export type FabricPolygonWorkspaceAnnotation = FabricAnnotationProperties<PolygonWorkspaceAnnotation> &
  fabric.PolygonWorkspace;
