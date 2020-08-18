import { HitPoint } from "../HitPoint";
import { Frustum, Ray } from "../ThreeMath";
import { ObjectType, IText } from "../../Model/ModelBuilderTypes";
import { TextStyle, TrimbimGeometryType } from "../../interfaces";
import { BatchPrototype } from "../BatchCluster";
import { Trimble } from "../../TrimBim_generated";
import Fbs = Trimble.Technology.TrimBim.Fbs;
export declare abstract class GeometryBuilder {
    protected geometry: Fbs.ModelGeometry;
    geometryType: TrimbimGeometryType;
    producedType: ObjectType;
    buffers: Geometry[];
    constructor(geometry: Fbs.ModelGeometry);
    protected abstract prepareModelTypes(): void;
    protected abstract calculateBufferSizes(geometryDefinition: any): Geometry;
    protected abstract build(geometryDefinition: any, bufferGeometry: Geometry): Geometry;
    abstract getGeometryContainer(geometryIndex: number, buildIfEmpty: boolean): ObjectGeometryContainer;
    abstract pick(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[];
    abstract pickSurface(geometryIndex: number, ray: Ray): HitPoint[];
    abstract pickEdge(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[];
    abstract pickPoint(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[];
}
export interface Geometry {
    indices?: Uint16Array | Uint8Array | Uint32Array;
    vertices?: Float32Array;
    normals?: Int16Array;
    uvs?: Float32Array;
    pointSizes?: Float32Array;
    indicesLength: number;
    verticesLength: number;
    normalsLength: number;
    uvsLength: number;
    pointSizesLength: number;
    holes?: Map<number, {
        indices: number[];
        vertices: number[];
        uvs?: number[];
        normals?: number[];
    }>;
    materialId?: number;
    indexPointer?: number;
    vertexPointer?: number;
    normalPointer?: number;
    uvPointer?: number;
    pointSizePointer?: number;
    gridLabels?: IText[];
    text?: string;
    textStyle?: TextStyle;
}
export interface ObjectGeometryContainer {
    geometry: Geometry;
    producedType: ObjectType;
    instanceId?: number;
}
export interface ObjectBatchGeometryContainer {
    object: ObjectGeometryContainer;
    start: number;
    batch: BatchPrototype;
}
