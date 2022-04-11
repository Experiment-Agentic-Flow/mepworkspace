import { Intersection, Material, Points, Raycaster } from "three";
import { WVCamera } from "../Rendering/WVCamera";
export declare class RaycastablePoints<TMaterial extends Material | Material[]> extends Points {
    protected _camera: WVCamera;
    protected _container: HTMLElement;
    pointSize?: number;
    private sphere;
    private intersectPoint;
    private point;
    constructor(_camera: WVCamera, _container: HTMLElement, pointSize?: number, material?: TMaterial);
    raycast(raycaster: Raycaster, intersects: Intersection[]): void;
    private _getWorldSize;
    private _raycastPoint;
}
