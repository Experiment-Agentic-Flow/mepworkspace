import { Vector3, Intersection, Mesh } from "three";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";
import { Caster } from "../Picker/Caster.js";
import { Web3DLineMaterial } from "../Rendering/Web3DLineMaterial.js";
import { MeshLineGeometry } from "./MeshLineGeometry.js";
export declare class MeshLine extends Mesh {
    private _inverseMatrix;
    private _ray;
    private _frustum;
    private _box;
    private vStart;
    private vEnd;
    private interPoint;
    private segmentPoint;
    material: LineMaterial | LineMaterial[] | Web3DLineMaterial | Web3DLineMaterial[];
    geometry: MeshLineGeometry;
    constructor(geometry: MeshLineGeometry, material: LineMaterial | LineMaterial[] | Web3DLineMaterial | Web3DLineMaterial[]);
    update(vectors: Vector3[]): void;
    computeLineDistances(): void;
    raycast(caster: Caster, intersects: Intersection[]): void;
    private intersect;
}
