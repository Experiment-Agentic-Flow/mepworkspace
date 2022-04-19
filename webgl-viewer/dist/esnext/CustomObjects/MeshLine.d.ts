import { Vector3, Intersection } from "three";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial";
import { LineGeometry } from "three/examples/jsm/lines/LineGeometry";
import { Caster } from "../Picker/Caster";
import { LineSegments2 } from "three/examples/jsm/lines/LineSegments2";
export declare class MeshLine extends LineSegments2 {
    private _inverseMatrix;
    private _ray;
    private _frustum;
    private _box;
    private vStart;
    private vEnd;
    private interPoint;
    private segmentPoint;
    constructor(geometry: LineGeometry, material: LineMaterial);
    update(vectors: Vector3[] | Float32Array): void;
    onUpload(callback: () => void): void;
    raycast(caster: Caster, intersects: Intersection[]): void;
    private intersect;
}
