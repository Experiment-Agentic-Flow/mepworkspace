import { InstancedBufferGeometry, Intersection, LineSegments } from "three";
import { Caster } from "../Picker/Caster";
import { WVLineMaterial } from "../Rendering/WVLineMaterial";
export declare class ThickLine extends LineSegments {
    private _inverseMatrix;
    private _ray;
    private _frustum;
    private _box;
    private interRay;
    private interSegment;
    private vStart;
    private vEnd;
    constructor(geometry: InstancedBufferGeometry, material: WVLineMaterial | WVLineMaterial[]);
    clone(): this;
    raycast(caster: Caster, intersects: Intersection[]): void;
    private intersect;
}
