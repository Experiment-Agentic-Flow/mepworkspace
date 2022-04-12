import {GeometryManager, InstanceGeometry} from "./GeometryManager";
import {BoundingBoxManager} from "./BoundingBoxManager";
import {EntityHierarchyState} from "./EntityHierarchyState";
import {LayerManager} from "./LayerManager";
import {Box3, Vector3} from "three";
import {ObjectType} from "../Model/ModelBuilderTypes";
import {GeometryData} from "./GeometryBuilders/GeometryBuilder";
import {TextureManager} from "./TextureManager";
import {AbstractWorkerMessenger} from "./AbstractWorkerMessenger";
import {Model} from "../TrimBim_generated";

export enum LODLevel {
    Full,
    Line,
    Hidden,
}

export class LODingGeometryManager extends GeometryManager {
    protected instanceIdToLODCapability: Uint8Array;    // A lookup table for instance ids to their LOD capability (1 = supports line LOD, 0 = does not support line LOD)
    protected instanceIdToLODLevel: Uint8Array;  // A lookup table for instance ids to their current LOD level

    constructor(
        modelId: string,
        messenger: AbstractWorkerMessenger,
        model: Model,
        boundingBoxManager: BoundingBoxManager,
        entityState: EntityHierarchyState,
        layerManager: LayerManager,
        textureManager: TextureManager,
        materialIdMap: number[]
    ) {
        super(modelId, messenger, model, boundingBoxManager, entityState, layerManager, textureManager, materialIdMap);

        this.instanceIdToLODCapability = new Uint8Array(this.instancesLength);
        this.instanceIdToLODLevel = new Uint8Array(this.instancesLength);

        for (let i = 0; i < this.instancesLength; i++) {
            this.geometry.instances(i, this.instance);
            this.geometry.definitions(this.instance.definitionId(), this.definition);
            this.instanceIdToLODCapability[i] = +this.getIsMesh(this.definition.type());   // Current algorithm: All meshes are eligible for approximation by line LOD. No other types are.
            this.instanceIdToLODLevel[i] = LODLevel.Hidden;
        }
    }

    /**
     * Returns an InstanceGeometry corresponding to the given instance ID and builds the geometry of
     * the instance based on the given LOD level.
     * NB: The InstanceGeometry object that this method returns is reused.
     * @param instanceId The instance ID
     * @param lodLevel The LOD level to build for
     * @returns A (reused) InstanceGeometry object
     */
    protected override getInstanceGeometry(instanceId: number, lodLevel: LODLevel): InstanceGeometry {
        if (lodLevel === LODLevel.Full) {
            return super.getInstanceGeometry(instanceId, LODLevel.Full);
        } else if (lodLevel === LODLevel.Line) {
            this.geometry.instances(instanceId, this.instance);
            this.geometry.definitions(this.instance.definitionId(), this.definition);
            const instanceGeometry = this.getEmptyInstanceGeometry(instanceId, this.instance, this.definition);
            instanceGeometry.geometries = this.buildLineLOD(instanceGeometry.boundingBox);
            return instanceGeometry;
        }
    }

    protected override updateInstanceGeometry(instanceId: number): void {
        const lodLevel = this.getLodLevel(instanceId);
        const prevLodLevel = this.instanceIdToLODLevel[instanceId];

        if (lodLevel === prevLodLevel) {
            // instance is already shown with the same LOD level, maybe state has changed?
            if (lodLevel !== LODLevel.Hidden) this.updateInstanceState(instanceId, lodLevel);
            return;
        }

        if (prevLodLevel !== LODLevel.Hidden) this.hideInstanceGeometry(instanceId, prevLodLevel);
        const visible = lodLevel !== LODLevel.Hidden;
        if (visible) this.showInstanceGeometry(instanceId, lodLevel);
        this.instanceState.setVisible(instanceId, visible);
        this.instanceIdToLODLevel[instanceId] = lodLevel;
    }

    protected override updateInstanceState(instanceId: number, lodLevel: LODLevel): void {
        const shownLodLevel = this.instanceIdToLODLevel[instanceId];
        super.updateInstanceState(instanceId, lodLevel, lodLevel !== shownLodLevel);
    }

    protected getLodLevel(instanceId: number): LODLevel {
        const transformedBox = this.boundingBoxManager.getTransformedBoundingBox(instanceId);
        if (!this.isVisibleByClipPlanes(transformedBox)) return LODLevel.Hidden;
        const lodLevel = this.getLodLevelByCameraDistance(instanceId, transformedBox);
        if (lodLevel === LODLevel.Hidden || !this.isVisibleByState(instanceId)) return LODLevel.Hidden;
        return lodLevel;
    }

    private getLodLevelByCameraDistance(instanceId: number, transformedBox: Box3): LODLevel {
        const lodSetting = this.camera.trimbimSettings.lodSetting;
        const diagonal = this.boundingBoxManager.getSize(instanceId);

        // billboards
        if (diagonal === 0) return LODLevel.Full;

        const distance = transformedBox.distanceToPoint(this.camera.position);
        const pixelSize = this.getApproxPixelSize(diagonal, distance);

        // Skip line LODs in VR, because it increases amount of draw calls (bottleneck)
        if (this.camera.xr) {
            // hide instances that are too small
            if (diagonal < 2 && pixelSize < 40) return LODLevel.Hidden;
            if (diagonal >= 2 && pixelSize < 2) return LODLevel.Hidden;

            return LODLevel.Full;
        }

        // hide instances that are too small
        if (diagonal < 2 && pixelSize < 5 * lodSetting) return LODLevel.Hidden;
        // if can not be approximated with lines, hide earlier
        if (diagonal < 2 && pixelSize < 15 * lodSetting && !this.instanceIdToLODCapability[instanceId]) return LODLevel.Hidden;
        if (diagonal >= 2 && pixelSize < 2 * lodSetting) return LODLevel.Hidden;

        // full lod if can not be approximated with lines
        if (!this.instanceIdToLODCapability[instanceId]) return LODLevel.Full;

        // show line lod if instance is still small enough
        if (diagonal < 2 && pixelSize < 30 * lodSetting) return LODLevel.Line;
        if (diagonal >= 2 && pixelSize < 5 * lodSetting) return LODLevel.Line;

        const width = this.boundingBoxManager.getWidth(instanceId);
        const pixelWidth = this.getApproxPixelSize(width, distance);

        // if instance is large but thin, we can still approximate with line
        return pixelWidth < Math.max(4 * lodSetting, 4) // avoid rendering full lod for very thin geometry, looks bad
            ? LODLevel.Line : LODLevel.Full;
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
    private buildLineLOD = (() => {
        const start = new Vector3();
        const end = new Vector3();
        const mid = new Vector3();
        const size = new Vector3();

        const geometry = {
            objectType: ObjectType.LINE,
            positionsLength: 6,
            positions: new Float32Array(6),
        } as GeometryData;

        return (boundingBox: Box3): GeometryData => {
            start.copy(boundingBox.min);
            end.copy(boundingBox.max);
            mid.addVectors(start, end).multiplyScalar(0.5);
            boundingBox.getSize(size);

            // Setting start and end to represent the longest axis of the box:
            if (size.x >= size.y && size.x >= size.z) {
                start.set(start.x, mid.y, mid.z);
                end.set(end.x, mid.y, mid.z);
            } else if (size.y >= size.z) {
                start.set(mid.x, start.y, mid.z);
                end.set(mid.x, end.y, mid.z);
            } else {
                start.set(mid.x, mid.y, start.z);
                end.set(mid.x, mid.y, end.z);
            }

            start.toArray(geometry.positions, 0);
            end.toArray(geometry.positions, 3);
            return geometry;
        }
    })();
}
