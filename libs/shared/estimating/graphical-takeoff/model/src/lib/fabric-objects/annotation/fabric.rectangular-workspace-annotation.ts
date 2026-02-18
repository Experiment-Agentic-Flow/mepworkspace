import { RectangularWorkspaceAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { FabricAnnotationProperties } from '../common/fabric.common-group-props';

export type FabricRectangularWorkspaceAnnotation = FabricAnnotationProperties<RectangularWorkspaceAnnotation> &
  fabric.RectangleWorkspace;
