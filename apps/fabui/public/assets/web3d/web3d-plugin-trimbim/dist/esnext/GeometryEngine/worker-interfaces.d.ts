import { Frustum, Plane, Vector3 } from "three";
import { TrimbimPickPriority } from "../public-interfaces.js";
import { GeometryType, SnapType } from "@technology/web3d/dist/esnext/common.js";
export interface HitPoint {
    point: Vector3;
    normal?: Vector3;
    distanceSqToRay?: number;
    snapGeometryType?: GeometryType;
    snapLineStart?: Vector3;
    snapLineEnd?: Vector3;
    snapType?: SnapType;
}
export interface Hit extends HitPoint {
    instanceId: number;
    entityId: number;
    pickPriority: TrimbimPickPriority;
    cameraDistanceSq: number;
}
export interface WorkerCamera {
    frustum: Frustum;
    position: Vector3;
    fieldOfView: number;
    orthoSize: number;
    resolution: number;
    xr: boolean;
    clipPlanes: Plane[];
}
