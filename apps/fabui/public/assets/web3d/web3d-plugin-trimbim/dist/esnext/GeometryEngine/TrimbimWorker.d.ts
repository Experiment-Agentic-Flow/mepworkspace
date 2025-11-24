import { ICallMessage } from "./WorkerMessages.js";
import { Frustum, Matrix4, Plane, Ray, Vector3 } from "three";
export declare function processCallMessage(message: ICallMessage, models: Map<string, any>): void;
export declare function restoreVector(v: Vector3): Vector3;
export declare function restorePlanes(planes: Plane[]): Plane[];
export declare function restoreFrustum(frustum: Frustum): Frustum;
export declare function restoreRay(ray: Ray): Ray;
export declare function restoreMatrix4(matrix: Matrix4): Matrix4;
