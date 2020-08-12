import { Trimble } from "../TrimBim_generated";
import { Box3, Matrix4 } from "./ThreeMath";
import Fbs = Trimble.Technology.TrimBim.Fbs;
import { LogicalNode } from "./QueryHandling/Expression";
export declare class InstanceManager {
    private _model;
    entityToInstance: Map<number, number[]>;
    boundingBoxes: Float64Array;
    geometry: Fbs.ModelGeometry;
    worldBoundingbox: Box3;
    constructor(_model: Fbs.Model);
    private analyzeInstances;
    getAllInstanceIds(): number[];
    updateWorldBoundingBox(i: number, array: Float64Array, offset?: number): void;
    getAABBFromIds: (entityIds: number[], box: Box3) => void;
    getInstanceAABB: (i: number, array: Float64Array, offset?: number) => void;
    getInstanceTransform: (instanceId: number, transform: Matrix4) => void;
    private toMatrix4;
    getTransform: (instance: Fbs.GeometryInstance, transform: Matrix4) => void;
    filterDefinition(entityIds: Set<number>, node: LogicalNode): number[];
}
