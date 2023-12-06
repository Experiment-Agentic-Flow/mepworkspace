import { fabric } from 'fabric';
import { FabricAreaTakeoffAnnotation } from '../annotation/fabric.area-takeoff-annotation';
import { FabricPolygonAnnotation } from '../annotation/fabric.polygon-annotation';
import { FabricPolygonWorkspaceAnnotation } from '../annotation/fabric.polygon-workspace-annotation';
import { MiscFabricGroupType } from '../fabric.group-type';
import { MiscFabricType } from '../fabric.type';

export type FabricPolygonCircle = fabric.Circle & {
  id: number;
  type: MiscFabricType.polygonCircle;
  groupType: MiscFabricGroupType.polygonCircle;
  polygon: FabricPolygonAnnotation | FabricAreaTakeoffAnnotation;
};

export type FabricPolygonWorkspaceCircle = fabric.Circle & {
  id: number;
  type: MiscFabricType.polygonWorkspaceCircle;
  groupType: MiscFabricGroupType.polygonWorkspaceCircle;
  polygon: FabricPolygonWorkspaceAnnotation;
};

declare global {
  namespace fabric {
    class PolyVertex extends fabric.Circle {
      readonly type: MiscFabricType.polyVertex;
      constructor(options?: ICircleOptions & { polygon?: any });
      initialize(this: PolyVertex, options?: ICircleOptions & { polygon?: any }): any;
      setPointCoordinates(this: PolyVertex, newLeft: number, newTop: number): void;
      x: number;
      y: number;
      polygon: any;
    }
  }
}
