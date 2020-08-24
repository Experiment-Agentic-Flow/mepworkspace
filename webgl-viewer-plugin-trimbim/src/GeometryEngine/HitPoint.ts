import { Vector3 } from "./ThreeMath";
import { TrimbimPickPriority } from "../interfaces";
import { SnapType } from "@technology/webgl-viewer/dist/esnext/Viewer/Picker/IIntersection";

export interface HitPoint {
    point: Vector3;
    normal?: Vector3;
}

export interface Hit extends HitPoint {
    instanceId: number;
    entityId: number;
    pickPriority: TrimbimPickPriority;
    distance: number;
    snapType: SnapType;
}
