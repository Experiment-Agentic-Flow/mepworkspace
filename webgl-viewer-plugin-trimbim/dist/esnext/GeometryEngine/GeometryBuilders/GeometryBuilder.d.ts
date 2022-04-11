import { HitPoint } from "../HitPoint";
import { Frustum, Ray } from "three";
import { ObjectType } from "../../Model/ModelBuilderTypes";
import { TrimbimGeometryType } from "../../common";
import { GeometryType } from "@technology/webgl-viewer/dist/esnext/common";
import { ModelGeometry } from "../../TrimBim_generated";
export declare const normalLength = 32767;
export declare abstract class GeometryBuilder {
    protected geometry: ModelGeometry;
    readonly geometryType: TrimbimGeometryType;
    readonly snapGeometryType: GeometryType;
    private geometryPrototypes;
    private static geometries;
    private modelGeometryKeys;
    private checksum;
    private modelIdHash;
    static set maxCacheSize(max: number);
    protected initGeometryCache(size: number): void;
    protected setGeometryPrototype(geometryIndex: number, geometry: GeometryDataPrototype | GeometryDataPrototype[]): void;
    protected getCachedGeometryData(geometryIndex: number): GeometryData;
    protected getCachedGeometryDatas(geometryIndex: number): GeometryData[];
    protected getCachedGeometry(geometryIndex: number): GeometryData | GeometryData[];
    private getCacheKey;
    protected calculateMemSizeAndCache(geometryIndex: number, geometry: GeometryData | GeometryData[]): void;
    constructor(modelId: string, geometry: ModelGeometry);
    dispose(): void;
    abstract createGeometryPrototypes(): void | Promise<void>;
    protected abstract createGeometryPrototype(geometryDefinition: any, objectType?: ObjectType): GeometryDataPrototype | GeometryDataPrototype[];
    protected abstract build(geometryDefinition: any, bufferGeometry: GeometryData | GeometryData[]): void;
    abstract getGeometries(geometryIndex: number, buildIfEmpty: boolean): GeometryData | GeometryData[];
    abstract pick(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[];
    abstract pickFace(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[];
    abstract pickLine(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[];
    abstract pickPoint(geometryIndex: number, ray: Ray, frustum: Frustum): HitPoint[];
}
export interface GeometryDataPrototype {
    objectType: ObjectType;
    indicesLength?: number;
    positionsLength?: number;
    normalsLength?: number;
    uvsLength?: number;
    pointUvsLength?: number;
    pointSizesLength?: number;
    textureId?: number;
}
export interface GeometryData extends GeometryDataPrototype {
    memSize?: number;
    indices?: Uint16Array | Uint8Array | Uint32Array;
    positions?: Float32Array | Float64Array;
    normals?: Int16Array;
    uvs?: Float32Array;
    pointUvs?: Float32Array;
    pointSizes?: Float32Array;
    materialId?: number;
}
