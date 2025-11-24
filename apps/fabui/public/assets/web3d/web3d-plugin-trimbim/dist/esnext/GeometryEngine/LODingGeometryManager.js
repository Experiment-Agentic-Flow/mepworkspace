import { GeometryManager } from "./GeometryManager.js";
import { Box3, Vector3 } from "three";
import { TrimbimUtils } from "./TrimbimUtils.js";
export class LODingGeometryManager extends GeometryManager {
    instanceIdToLineLODType; // A lookup table for instance ids to their LOD capability (1 = supports line LOD, 0 = does not support line LOD)
    instanceIdToLODLevel; // A lookup table for instance ids to their current LOD level
    instanceIdToWidth;
    constructor(modelId, messenger, model, boundingBoxManager, entityState, layerManager, queryManager, textureManager, materialIdMap) {
        super(modelId, messenger, model, boundingBoxManager, entityState, layerManager, queryManager, textureManager, materialIdMap);
        this.instanceIdToLineLODType = new Uint8Array(this.instancesLength);
        this.instanceIdToLODLevel = new Uint8Array(this.instancesLength);
        this.instanceIdToWidth = new Float32Array(this.instancesLength);
        const box = new Box3();
        const size = new Vector3();
        for (let i = 0; i < this.instancesLength; i++) {
            this.geometry.instances(i, this.instance);
            this.geometry.definitions(this.instance.definitionId(), this.definition);
            this.instanceIdToLineLODType[i] = this.getLineLODType(this.definition.type());
            this.instanceIdToLODLevel[i] = 2 /* LODLevel.Hidden */;
            TrimbimUtils.getBoundingBox(this.definition, box);
            box.getSize(size);
            // Sorting the size vector to find the second largest dimension (width):
            if (size.x > size.y)
                size.set(size.y, size.x, size.z);
            if (size.y > size.z)
                size.set(size.x, size.z, size.y);
            if (size.x > size.y)
                size.set(size.y, size.x, size.z);
            this.instanceIdToWidth[i] = size.y;
        }
    }
    getLineLODType(geometryType) {
        const gb = this.geometryBuilders.get(geometryType);
        return gb ? gb.lineLODType : 0 /* LineLODType.None */;
    }
    /**
     * Returns an InstanceGeometry corresponding to the given instance ID and builds the geometry of
     * the instance based on the given LOD level.
     * NB: The InstanceGeometry object that this method returns is reused.
     * @param instanceId The instance ID
     * @param lodLevel The LOD level to build for
     * @returns A (reused) InstanceGeometry object
     */
    getInstanceGeometry(instanceId, lodLevel) {
        if (lodLevel === 1 /* LODLevel.Line */) {
            this.geometry.instances(instanceId, this.instance);
            this.geometry.definitions(this.instance.definitionId(), this.definition);
            const gb = this.geometryBuilders.get(this.definition.type());
            if (gb.lineLODType === 1 /* LineLODType.BoundingBoxGenerated */) {
                const instanceGeometry = this.getEmptyInstanceGeometry(instanceId, this.instance, this.definition);
                instanceGeometry.geometries = this.buildLineLOD(instanceGeometry.boundingBox);
                return instanceGeometry;
            }
        }
        return super.getInstanceGeometry(instanceId, lodLevel);
    }
    updateInstanceGeometry(instanceId) {
        const lodLevel = this.getLodLevel(instanceId);
        const prevLodLevel = this.instanceIdToLODLevel[instanceId];
        if (lodLevel === prevLodLevel) {
            // instance is already shown with the same LOD level, maybe state has changed?
            if (lodLevel !== 2 /* LODLevel.Hidden */)
                this.updateInstanceState(instanceId, lodLevel);
            return;
        }
        if (prevLodLevel !== 2 /* LODLevel.Hidden */)
            this.hideInstanceGeometry(instanceId, prevLodLevel);
        const visible = lodLevel !== 2 /* LODLevel.Hidden */;
        if (visible)
            this.showInstanceGeometry(instanceId, lodLevel);
        this.instanceState.setVisible(instanceId, visible);
        this.instanceIdToLODLevel[instanceId] = lodLevel;
    }
    updateInstanceState(instanceId, lodLevel) {
        const shownLodLevel = this.instanceIdToLODLevel[instanceId];
        super.updateInstanceState(instanceId, lodLevel, lodLevel !== shownLodLevel);
    }
    getLodLevel(instanceId) {
        const transformedBox = this.boundingBoxManager.getTransformedBoundingBox(instanceId);
        if (!this.isVisibleByClipPlanes(transformedBox))
            return 2 /* LODLevel.Hidden */;
        const lodLevel = this.getLodLevelByCameraDistance(instanceId, transformedBox);
        if (lodLevel === 2 /* LODLevel.Hidden */ || !this.isVisibleByState(instanceId))
            return 2 /* LODLevel.Hidden */;
        return lodLevel;
    }
    getLodLevelByCameraDistance(instanceId, transformedBox) {
        const lodSetting = this.trimbimSettings.lodSetting;
        const diagonal = this.boundingBoxManager.getSize(instanceId);
        // billboards
        if (diagonal === 0)
            return 0 /* LODLevel.Full */;
        const distance = transformedBox.distanceToPoint(this.camera.position);
        const pixelSize = this.getApproxPixelSize(diagonal, distance);
        // Skip line LODs in VR, because it increases amount of draw calls (bottleneck)
        if (this.camera.xr) {
            // hide instances that are too small
            if (diagonal < 2 && pixelSize < 40)
                return 2 /* LODLevel.Hidden */;
            if (diagonal >= 2 && pixelSize < 2)
                return 2 /* LODLevel.Hidden */;
            return 0 /* LODLevel.Full */;
        }
        // hide instances that are too small
        if (diagonal < 2 && pixelSize < 5 * lodSetting)
            return 2 /* LODLevel.Hidden */;
        // if can not be approximated with lines, hide earlier
        if (diagonal < 2 && pixelSize < 15 * lodSetting && this.instanceIdToLineLODType[instanceId] === 0 /* LineLODType.None */)
            return 2 /* LODLevel.Hidden */;
        if (diagonal >= 2 && pixelSize < 2 * lodSetting)
            return 2 /* LODLevel.Hidden */;
        // full lod if can not be approximated with lines
        if (this.instanceIdToLineLODType[instanceId] === 0 /* LineLODType.None */)
            return 0 /* LODLevel.Full */;
        // show line lod if instance is still small enough
        if (diagonal < 2 && pixelSize < 20 * lodSetting)
            return 1 /* LODLevel.Line */;
        if (diagonal >= 2 && pixelSize < 8 * lodSetting)
            return 1 /* LODLevel.Line */;
        const width = this.instanceIdToWidth[instanceId];
        const pixelWidth = this.getApproxPixelSize(width, distance);
        // if instance is large but thin, we can still approximate with line
        return pixelWidth < Math.max(6 * lodSetting, 4) // avoid rendering full lod for very thin geometry, looks bad
            ? 1 /* LODLevel.Line */ : 0 /* LODLevel.Full */;
    }
    /**
     * Builds the geometry of a line LOD representation of an instance.
     * The representation approximates the geometry using only one line, and with only information
     * about its local bounding box. This implementation creates a line that goes through the box
     * along its longest dimension. For geometry that is narrow and axis-aligned in its local
     * representation, this approximation can be very descriptive.
     * NB: Reuses the same GeometryData object.
     * @param boundingBox A local bounding box of an object
     * @returns A (reused) GeometryData object describing this line
     */
    buildLineLOD = (() => {
        const geometry = {
            objectType: 1 /* ObjectType.LINE */,
            positionsLength: 6,
            positions: new Float32Array(6),
        };
        return (boundingBox) => {
            const line = TrimbimUtils.getBoundingBoxLongestAxis(boundingBox);
            line.start.toArray(geometry.positions, 0);
            line.end.toArray(geometry.positions, 3);
            return geometry;
        };
    })();
}
//# sourceMappingURL=LODingGeometryManager.js.map