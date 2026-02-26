import { fabric } from 'fabric';
import { FabricAreaTakeoffAnnotation } from '../annotation/fabric.area-takeoff-annotation';
import { FabricAvoidanceAreaAnnotation } from '../annotation/fabric.avoidance-area-annotation';
import { FabricPolygonAnnotation } from '../annotation/fabric.polygon-annotation';
import { FabricPolygonWorkspaceAnnotation } from '../annotation/fabric.polygon-workspace-annotation';
import { MiscFabricGroupType } from '../fabric.group-type';
import { MiscFabricType } from '../fabric.type';

export type FabricPolygonCircle = fabric.Circle & {
  id: number;
  type: MiscFabricType.polygonCircle | MiscFabricType.avoidanceAreaCircle;
  groupType: MiscFabricGroupType.polygonCircle | MiscFabricGroupType.avoidanceAreaCircle;
  polygon: FabricPolygonAnnotation | FabricAreaTakeoffAnnotation | FabricAvoidanceAreaAnnotation;
};

export type FabricPolygonWorkspaceCircle = fabric.Circle & {
  id: number;
  type: MiscFabricType.polygonWorkspaceCircle;
  groupType: MiscFabricGroupType.polygonWorkspaceCircle;
  polygon: FabricPolygonWorkspaceAnnotation;
};
