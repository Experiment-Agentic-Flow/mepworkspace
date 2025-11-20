import { Intersection, PointsMaterial, Vector3 } from "three";
import { RaycastablePoints } from "./RaycastablePoints.js";
import { Web3DCamera } from "../Rendering/Web3DCamera.js";
import { Caster } from "../Picker/Caster.js";
export declare class RaycastablePointCloudsPoints extends RaycastablePoints<PointsMaterial> {
    constructor(_camera: Web3DCamera, _container: HTMLElement, material: PointsMaterial);
    _getSnapWorldRadius(cameraDistance: number, snapDistance: number): number;
    protected _raycastPoint(point: Vector3, index: number, raycaster: Caster, intersects: Intersection[]): void;
}
