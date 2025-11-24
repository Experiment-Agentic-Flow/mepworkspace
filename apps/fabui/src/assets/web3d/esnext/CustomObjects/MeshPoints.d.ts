import { Intersection, Mesh, Sphere, Vector3 } from "three";
import { Caster } from "../Picker/Caster.js";
import { Web3DCamera } from "../Rendering/Web3DCamera.js";
import { Web3DMeshPointsMaterial } from "../Rendering/Web3DMeshPointsMaterial.js";
import { MeshPointsGeometry } from "./MeshPointsGeometry.js";
import { Web3DMeshPointsNodeMaterial } from "../Rendering/WebGPU/Web3DMeshPointsNodeMaterial.js";
export declare class MeshPoints extends Mesh {
    private _camera;
    private _container;
    protected sphere: Sphere;
    private point;
    material: Web3DMeshPointsMaterial | Web3DMeshPointsMaterial[];
    geometry: MeshPointsGeometry;
    useBillboardPicking: boolean;
    constructor(geometry: MeshPointsGeometry, material: Web3DMeshPointsMaterial | Web3DMeshPointsMaterial[] | Web3DMeshPointsNodeMaterial | Web3DMeshPointsNodeMaterial[], _camera: Web3DCamera, _container: HTMLElement);
    raycast(raycaster: Caster, intersects: Intersection[]): void;
    protected _getSnapWorldRadiusAndOffset(cameraDistance: number, snapDistance: number): {
        radius: number;
        verticalOffset: number;
    };
    protected _raycastPoint(point: Vector3, index: number, raycaster: Caster, intersects: Intersection[]): void;
    protected _raycastBillboard: (index: number, raycaster: Caster, intersects: Intersection[]) => void;
    private getNonAttenuatedScreenRect;
    private getAttenuatedScreenRect;
}
