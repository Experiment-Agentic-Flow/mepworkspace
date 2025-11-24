import { LRUCache } from "lru-cache";
import { Checksum } from "@technology/web3d/dist/esnext/Helpers/Checksum.js";
import { iterate } from "@technology/web3d/dist/esnext/Helpers/common-utils.js";
import { calculateMemoryCacheSize } from "@technology/web3d/dist/esnext/Helpers/caching.js";
export const normalLength = 32767;
export class GeometryBuilder {
    geometry;
    geometryType;
    snapGeometryType;
    lineLODType = 0 /* LineLODType.None */;
    geometryPrototypes = new Map();
    // unified static geometry cache to keep track of total consumed memory of all models and all geometry types
    static geometries = GeometryBuilder.createCache();
    static _maxCacheSize;
    static createCache(maxSize) {
        // TODO: join LRU caches of different plugins to maintain single maxSize
        return new LRUCache({
            maxSize: Math.max(maxSize ?? calculateMemoryCacheSize(), 1), // cache dont accept size zero
            sizeCalculation: g => {
                const memSize = Array.isArray(g) ? g.reduce((sum, g2) => sum + g2.memSize, 0) : g.memSize;
                return Math.max(memSize, 1); // cache dont accept size zero
            }
        });
    }
    modelGeometryKeys = new Set();
    checksum = new Checksum();
    modelIdHash;
    static set maxCacheSize(max) {
        if (GeometryBuilder._maxCacheSize !== max) {
            GeometryBuilder.geometries.clear();
            GeometryBuilder.geometries = GeometryBuilder.createCache(max);
            GeometryBuilder._maxCacheSize = max;
        }
    }
    setGeometryPrototype(geometryIndex, geometry, lodLevel = 0 /* LODLevel.Full */) {
        this.geometryPrototypes.set(this.getCacheKey(geometryIndex, lodLevel), Object.seal(geometry));
    }
    getCachedGeometryData(geometryIndex, lodLevel = 0 /* LODLevel.Full */) {
        return this.getCachedGeometry(geometryIndex, lodLevel);
    }
    getCachedGeometryDatas(geometryIndex, lodLevel = 0 /* LODLevel.Full */) {
        return this.getCachedGeometry(geometryIndex, lodLevel);
    }
    getCachedGeometry(geometryIndex, lodLevel = 0 /* LODLevel.Full */) {
        const key = this.getCacheKey(geometryIndex, lodLevel);
        let geometry = GeometryBuilder.geometries.get(key);
        if (!geometry) {
            // If cache not found, return a copy of empty prototype, to be filled with data if needed (this way we make sure that memory is freed when cache is cleared)
            const prototypes = this.geometryPrototypes.get(key);
            if (Array.isArray(prototypes))
                geometry = prototypes.map(p => Object.assign({}, p));
            else
                geometry = Object.assign({}, prototypes);
        }
        return geometry;
    }
    getCacheKey(geometryIndex, lodLevel) {
        return this.checksum.clear().add(this.modelIdHash).add(this.geometryType).add(lodLevel).add(geometryIndex).get();
    }
    calculateMemSizeAndCache(geometryIndex, geometry, lodLevel = 0 /* LODLevel.Full */) {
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
        const key = this.getCacheKey(geometryIndex, lodLevel);
        GeometryBuilder.geometries.set(key, geometry);
        this.modelGeometryKeys.add(key);
    }
    constructor(modelId, geometry) {
        this.geometry = geometry;
        this.modelIdHash = this.checksum.clear().add(modelId).get();
    }
    dispose() {
        for (const key of this.modelGeometryKeys)
            GeometryBuilder.geometries.delete(key);
    }
    intersectCapsule(geometryIndex, capsule, intersection) {
        // Default is no intersection
        return false;
    }
}
//# sourceMappingURL=GeometryBuilder.js.map