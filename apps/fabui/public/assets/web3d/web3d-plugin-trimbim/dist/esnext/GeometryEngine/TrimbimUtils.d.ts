import { AABB3f, GeometryDefinition, GeometryInstance, ModelEntities, ModelGeometry, Placement3, XRef } from "../TrimBim_generated/index.js";
import { Box3, Line3, Matrix4, Vector3 } from "three";
import { GeometryData } from "./GeometryBuilders/GeometryBuilder.js";
import { Capsule } from "@technology/web3d/dist/esnext/Helpers/Capsule.js";
export declare class TrimbimUtils {
    static getTransform: (instance: GeometryInstance, entities: ModelEntities, geometry: ModelGeometry, transform: Matrix4) => void;
    static setTransform(entityId: number, entities: ModelEntities, transform: Matrix4): void;
    static getBoundingBox: (definition: GeometryDefinition, box: Box3) => void;
    static aabbToBox: (aabb: AABB3f, box: Box3) => void;
    static xrefToMatrix4: (xref: XRef, out: Matrix4) => Matrix4;
    static placementToMatrix4: (localPlacement: Placement3, out: Matrix4) => Matrix4;
    static matrix4ToPlacement: (matrix: Matrix4, placement: Placement3) => void;
    static getBoundingBoxLongestAxis: (boundingBox: Box3) => Line3;
    static meshCapsuleIntersect: (meshData: GeometryData | GeometryData[], capsule: Capsule, intersection: {
        normal: Vector3;
        depth: number;
    }) => boolean;
}
