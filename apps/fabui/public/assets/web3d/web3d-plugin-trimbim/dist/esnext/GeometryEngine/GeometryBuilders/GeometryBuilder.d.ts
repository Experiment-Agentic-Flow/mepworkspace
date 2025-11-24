import { HitPoint } from "../worker-interfaces.js";
import { Frustum, Plane, Ray, Vector3 } from "three";
import { ObjectType } from "../../Model/ModelBuilderTypes.js";
import { TrimbimGeometryType } from "../../public-interfaces.js";
import { GeometryType } from "@technology/web3d/dist/esnext/common.js";
import { Checksum } from "@technology/web3d/dist/esnext/Helpers/Checksum.js";
import { ModelGeometry } from "../../TrimBim_generated/index.js";
import { Capsule } from "@technology/web3d/dist/esnext/Helpers/Capsule.js";
export declare const normalLength = 32767;
export declare const enum LineLODType {
    None = 0,
    BoundingBoxGenerated = 1,
    BuilderGenerated = 2
}
export declare const enum LODLevel {
    Full = 0,
    Line = 1,
    Hidden = 2
}
export interface LineLODGeometryBuilder {
    readonly lineLODType: LineLODType.BuilderGenerated;
    getLineLODGeometry(geometryIndex: number, buildIfEmpty: boolean): GeometryData;
}
export interface ClipplaneSectionPickableGeometryBuilder extends GeometryBuilder {
    pickClipPlaneSectionLine(geometryIndex: number, ray: Ray, frustum: Frustum, clipPlanes: Plane[]): HitPoint[];
    pickClipPlaneSectionPoint(geometryIndex: number, frustum: Frustum, clipPlanes: Plane[]): HitPoint[];
}
export declare abstract class GeometryBuilder {
    protected geometry: ModelGeometry;
    readonly geometryType: TrimbimGeometryType;
    readonly snapGeometryType: GeometryType;
    readonly lineLODType: LineLODType;
    private geometryPrototypes;
    private static geometries;
    private static _maxCacheSize;
    private static createCache;
    private modelGeometryKeys;
    protected checksum: Checksum;
    protected modelIdHash: number;
    static set maxCacheSize(max: number);
    protected setGeometryPrototype(geometryIndex: number, geometry: GeometryDataPrototype | GeometryDataPrototype[], lodLevel?: LODLevel): void;
    protected getCachedGeometryData(geometryIndex: number, lodLevel?: LODLevel): GeometryData;
    protected getCachedGeometryDatas(geometryIndex: number, lodLevel?: LODLevel): GeometryData[];
    protected getCachedGeometry(geometryIndex: number, lodLevel?: LODLevel): GeometryData | GeometryData[];
    private getCacheKey;
    protected calculateMemSizeAndCache(geometryIndex: number, geometry: GeometryData | GeometryData[], lodLevel?: LODLevel): void;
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
    intersectCapsule(geometryIndex: number, capsule: Capsule, intersection: {
        normal: Vector3;
        depth: number;
    }): boolean;
}
export interface GeometryDataPrototype {
    objectType: ObjectType;
    lodLevel?: LODLevel;
    lodWidth?: number;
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
