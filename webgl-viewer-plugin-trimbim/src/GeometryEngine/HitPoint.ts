import { Vector3 } from "three";
import { TrimbimPickPriority } from "../common";
import { GeometryType, SnapType } from "@technology/webgl-viewer/dist/esnext/common";

export interface HitPoint {
    point: Vector3;
    normal?: Vector3;
    distanceSqToRay?: number;
    snapGeometryType?: GeometryType;
    snapLineStart?: Vector3;
    snapLineEnd?: Vector3;
}

export interface Hit extends HitPoint {
    instanceId: number;
    entityId: number;
    pickPriority: TrimbimPickPriority;
    cameraDistanceSq: number;
    snapType: SnapType;
}
