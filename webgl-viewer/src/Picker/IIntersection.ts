import { Vector3, Object3D, Face } from "three";
import { Model } from "../Model";
import { Caster } from "./Caster";
import { GeometryType, SnapType } from "../common";

export interface IIntersection {
    point?: Vector3;
    distance?: number;
    distanceToRay?: number;
    id: number;
    childrenIds?: number[];
    face?: Face;
    object: Object3D;
    model: Model;
    normal?: Vector3;
    caster?: Caster;
    index?: number;
    pickPriority?: number;
    snapGeometryType?: GeometryType;
    snapType?: SnapType;
    snapLineStart?: Vector3;
    snapLineEnd?: Vector3;
}
