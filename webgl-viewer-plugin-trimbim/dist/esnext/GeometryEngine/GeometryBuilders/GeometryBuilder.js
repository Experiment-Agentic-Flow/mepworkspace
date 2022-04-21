import LRUCache from "lru-cache";
import { Checksum } from "@technology/webgl-viewer/dist/esnext/Helpers/Checksum";
import { iterate } from "@technology/webgl-viewer/dist/esnext/Helpers/common-utils";
export const normalLength = 32767;
export class GeometryBuilder {
    constructor(modelId, geometry) {
        this.geometry = geometry;
        this.modelGeometryKeys = new Set();
        this.checksum = new Checksum();
        this.modelIdHash = this.checksum.clear().add(modelId).get();
    }
    static set maxCacheSize(max) {
        GeometryBuilder.geometries.max = max;
    }
    initGeometryCache(size) {
        this.geometryPrototypes = new Array(size);
    }
    setGeometryPrototype(geometryIndex, geometry) {
        this.geometryPrototypes[geometryIndex] = Object.seal(geometry);
    }
    getCachedGeometryData(geometryIndex) {
        return this.getCachedGeometry(geometryIndex);
    }
    getCachedGeometryDatas(geometryIndex) {
        return this.getCachedGeometry(geometryIndex);
    }
    getCachedGeometry(geometryIndex) {
        let geometry = GeometryBuilder.geometries.get(this.getCacheKey(geometryIndex));
        if (!geometry) {
            if (Array.isArray(this.geometryPrototypes[geometryIndex]))
                geometry = this.geometryPrototypes[geometryIndex].map(p => Object.assign({}, p));
            else
                geometry = Object.assign({}, this.geometryPrototypes[geometryIndex]);
        }
        return geometry;
    }
    getCacheKey(geometryIndex) {
        return this.checksum.clear().add(this.modelIdHash).add(this.geometryType).add(geometryIndex).get();
    }
    calculateMemSizeAndCache(geometryIndex, geometry) {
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
    dispose() {
        for (const key of this.modelGeometryKeys)
            GeometryBuilder.geometries.del(key);
    }
}
// unified static geometry cache to keep track of total consumed memory of all models and all geometry types
GeometryBuilder.geometries = new LRUCache({
    // navigator.deviceMemory only available in https with Chrome
    max: 50 * 1024 * 1024 * (navigator.deviceMemory !== undefined ? navigator.deviceMemory : 1),
    length: g => {
        if (Array.isArray(g))
            return g.reduce((sum, g2) => sum + g2.memSize, 0);
        else
            return g.memSize;
    }
});
//# sourceMappingURL=GeometryBuilder.js.map