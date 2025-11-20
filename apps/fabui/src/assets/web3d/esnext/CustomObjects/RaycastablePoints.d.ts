import { Intersection, Material, Points, Sphere, Vector3 } from "three";
import { Web3DCamera } from "../Rendering/Web3DCamera.js";
import { Caster } from "../Picker/Caster.js";
export declare class RaycastablePoints<TMaterial extends Material | Material[]> extends Points {
    protected _camera: Web3DCamera;
    protected _container: HTMLElement;
    pointSize: number;
    protected sphere: Sphere;
    private point;
    material: TMaterial;
    constructor(_camera: Web3DCamera, _container: HTMLElement, pointSize: number, material?: TMaterial);
    raycast(raycaster: Caster, intersects: Intersection[]): void;
    protected _getSnapWorldRadius(cameraDistance: number, snapDistance: number): number;
    protected _raycastPoint(point: Vector3, index: number, raycaster: Caster, intersects: Intersection[]): void;
}
