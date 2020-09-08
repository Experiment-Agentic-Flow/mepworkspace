import { Vector3, Object3D, Face3 } from "three";
import { Model } from "../Model";
import { Caster } from "./Caster";
export declare const enum SnapType {
    SURFACE = 0,
    EDGE = 1,
    POINT = 2
}
export interface IIntersection {
    point?: Vector3;
    distance?: number;
    id: number;
    childrenIds?: number[];
    face?: Face3;
    object: Object3D;
    model: Model;
    normal?: Vector3;
    caster?: Caster;
    index?: number;
    pickPriority?: number;
    snapType?: SnapType;
}
