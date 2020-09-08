import { ObjectGeometryContainer, Geometry } from "./GeometryBuilders/GeometryBuilder";
import { BatchState, ObjectType, IText } from "../Model/ModelBuilderTypes";
import { Matrix4 } from "./ThreeMath";
import { InstanceManager } from "./InstanceManager";
import { GeometryManager } from "./GeometryManager";
import { LodManager } from "./LodManager";
import { GeometryUpdateMessenger } from "./GeometryUpdateMessenger";
export declare class BatchCluster {
    protected modelId: string;
    id: Int32Array;
    min: Float64Array;
    max: Float64Array;
    constructor(modelId: string, id: Int32Array);
    static createBatchPrototype(object: ObjectGeometryContainer): BatchPrototype;
    static addToPrototype(prototype: BatchPrototype, object: ObjectGeometryContainer): void;
    static addObjectToFreePrototype(prototypes: BatchPrototype[], object: ObjectGeometryContainer): BatchPrototype;
    static findFreeBatchPrototype(prototypeBatches: BatchPrototype[], object: ObjectGeometryContainer): BatchPrototype;
}
export interface BatchPrototype {
    indicesLength: number;
    verticesLength: number;
    normalsLength: number;
    uvsLength: number;
    pointSizesLength: number;
    instances: number[];
    indexOffset: number[];
    indexBuffer32bit: boolean;
    id: number;
    geometryBuilt: boolean;
    state: BatchState;
    labels?: IText[];
}
export declare class GeometryCluster extends BatchCluster {
    id: Int32Array;
    protected im: InstanceManager;
    protected geom: GeometryManager;
    protected messenger: GeometryUpdateMessenger;
    protected lodManager: LodManager;
    protected lodLevelToBatches: Map<number, BatchPrototype[]>;
    constructor(modelId: string, id: Int32Array, im: InstanceManager, geom: GeometryManager, messenger: GeometryUpdateMessenger, lodManager: LodManager);
    get materialId(): number;
    get type(): ObjectType;
    getBatches(lodLevel: number): BatchPrototype[];
    getInstanceIds(): number[];
    removeGeometry(): void;
    protected removeBatchGeometry(prototype: BatchPrototype): void;
    insertObject(object: ObjectGeometryContainer, objectSize: number): BatchPrototype;
    clearBatches(): void;
    buildGeometry(lodLevel: number): void;
    protected buildBatchGeometry(prototype: BatchPrototype, offset: Float64Array): Geometry;
    protected mergeGeometry(batch: Geometry, instancePlacement: Matrix4, instanceGeometry: Geometry): void;
}
export declare class GridCluster extends GeometryCluster {
    insertObject(object: ObjectGeometryContainer, objectSize: number): BatchPrototype;
    buildGeometry(lodLevel: number): void;
    transformLabels(prototype: BatchPrototype, offset: Float64Array): IText[];
}
export declare class PointCluster extends GeometryCluster {
    insertObject(object: ObjectGeometryContainer, objectSize: number): BatchPrototype;
}
