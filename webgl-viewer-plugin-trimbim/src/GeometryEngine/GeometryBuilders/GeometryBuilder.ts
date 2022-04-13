import {HitPoint} from "../HitPoint";
import {Frustum, Ray} from "three";
import {ObjectType} from "../../Model/ModelBuilderTypes";
import {TrimbimGeometryType} from "../../common";
import {GeometryType} from "@technology/webgl-viewer/dist/esnext/common";
import LRUCache from "lru-cache";
import {Checksum} from "@technology/webgl-viewer/dist/esnext/Helpers/Checksum";
import {iterate} from "@technology/webgl-viewer/dist/esnext/Helpers/common-utils";
import {ModelGeometry} from "../../TrimBim_generated";

export const normalLength = 32767;

export abstract class GeometryBuilder {
    readonly geometryType: TrimbimGeometryType;
    readonly snapGeometryType: GeometryType;

    private geometryPrototypes: Array<GeometryDataPrototype | GeometryDataPrototype[]>;

    // unified static geometry cache to keep track of total consumed memory of all models and all geometry types
    private static geometries = new LRUCache<number, GeometryData | GeometryData[]>({
        // navigator.deviceMemory only available in https with Chrome
        max: 50 * 1024 * 1024 * ((navigator as any).deviceMemory !== undefined ? (navigator as any).deviceMemory : 1), // allow caching 50mb per each GB of device memory
        length: g => {
            if (Array.isArray(g)) return g.reduce((sum, g2) => sum + g2.memSize, 0);
            else return g.memSize;
        }
    });

    private modelGeometryKeys = new Set<number>();
    private checksum = new Checksum();
    private modelIdHash: number;

    static set maxCacheSize(max: number) {
        GeometryBuilder.geometries.max = max;
    }

    protected initGeometryCache(size: number): void {
        this.geometryPrototypes = new Array(size);
    }

    protected setGeometryPrototype(geometryIndex: number, geometry: GeometryDataPrototype | GeometryDataPrototype[]): void {
        this.geometryPrototypes[geometryIndex] = Object.seal(geometry);
    }

    protected getCachedGeometryData(geometryIndex: number): GeometryData {
        return this.getCachedGeometry(geometryIndex) as GeometryData;
    }

    protected getCachedGeometryDatas(geometryIndex: number): GeometryData[] {
        return this.getCachedGeometry(geometryIndex) as GeometryData[];
    }

    protected getCachedGeometry(geometryIndex: number): GeometryData | GeometryData[] {
        let geometry = GeometryBuilder.geometries.get(this.getCacheKey(geometryIndex));
        if (!geometry) {
            if (Array.isArray(this.geometryPrototypes[geometryIndex])) geometry = (this.geometryPrototypes[geometryIndex] as GeometryDataPrototype[]).map(p => Object.assign({}, p));
            else geometry = Object.assign({}, this.geometryPrototypes[geometryIndex]);
        }
        return geometry;
    }

    private getCacheKey(geometryIndex: number): number {
        return this.checksum.clear().add(this.modelIdHash).add(this.geometryType).add(geometryIndex).get();
    }

    protected calculateMemSizeAndCache(geometryIndex: number, geometry: GeometryData | GeometryData[]): void {
        iterate(geometry, g => {
            g.memSize = g.positions.byteLength;
            if (g.indices)
                g.memSize += g.indices.byteLength;
            if (g.normals)
                g.memSize += g.normals.byteLength;
            if (g.uvs)
                g.memSize += g.uvs.byteLength;
            if (g.pointUvs)
                g.memSize += g.pointUvs.byteLength;
            if (g.pointSizes)
                g.memSize += g.pointSizes.byteLength;
            // seal to make sure that object is not extended, JS engine optimization
            Object.seal(g);
        });
        const key = this.getCacheKey(geometryIndex);
        GeometryBuilder.geometries.set(key, geometry);
        this.modelGeometryKeys.add(key);
    }

    constructor(modelId: string, protected geometry: ModelGeometry) {
        this.modelIdHash = this.checksum.clear().add(modelId).get();
    }

    dispose(): void {
        for (const key of this.modelGeometryKeys)
            GeometryBuilder.geometries.del(key);
    }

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
    pointUvs?: Float32Array;    // quadruplets of data used by textured points for the uv coordinates in its two opposing corners
    pointSizes?: Float32Array;
    materialId?: number;
}
