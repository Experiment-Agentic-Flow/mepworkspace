import { BufferGeometry, Intersection, Material, Points, Raycaster } from "three";
import { CameraSubject } from "../Viewer/CameraSubject";
export declare class RaycastablePoints extends Points {
    protected _camera: CameraSubject;
    protected _container: HTMLElement;
    pointSize?: number;
    geometry: BufferGeometry;
    private sphere;
    private intersectPoint;
    constructor(_camera: CameraSubject, _container: HTMLElement, pointSize?: number, material?: Material);
    raycast(raycaster: Raycaster, intersects: Intersection[]): void;
    private _getWorldSize;
    private _raycastPoint;
}
