import { BatchPrototype, GridCluster } from "./BatchCluster";
import { BatchCluster, GeometryCluster, PointCluster } from "./BatchCluster";
import { InstanceManager } from "./InstanceManager";
import { GeometryManager } from "./GeometryManager";

import { Trimble } from "../TrimBim_generated";
import { ObjectBatchGeometryContainer, ObjectGeometryContainer } from "./GeometryBuilders/GeometryBuilder";
import { ObjectType } from "../Model/ModelBuilderTypes";
import { ModelState } from "./ModelState";
import {
    DisplayGroup,
    mergeGroups,
    subtractGroups
} from "@technology/webgl-viewer/dist/esnext/Viewer/Rendering/DisplayGroup";
import { LodManager } from "./LodManager";
import { GeometryUpdateMessenger } from "./GeometryUpdateMessenger";
import { getChecksum } from  "@technology/webgl-viewer/dist/esnext/Viewer/Helpers/Checksum";

export class ClusterManager {
    private grid_size: number;
    clusterLUT: Map<string, GeometryCluster>;
    private _instanceIdToCluster: Map<number, GeometryCluster>;
    private _instanceIdToBatch: Map<number, BatchPrototype>;
    messenger: GeometryUpdateMessenger;

    constructor(
        private modelId: string,
        private _model: Trimble.Technology.TrimBim.Fbs.Model,
        private _im: InstanceManager,
        private _geom: GeometryManager,
        private _lodManager: LodManager,
        private _modelState: ModelState,
        private materialIds: number[]
    ) {
        this.clusterLUT = new Map();
        this._instanceIdToCluster = new Map();
        this._instanceIdToBatch = new Map();
        this.messenger = new GeometryUpdateMessenger(modelId);

        const distance = _im.worldBoundingbox.min.distanceTo(_im.worldBoundingbox.max);

        this.grid_size = this._lodManager.getClusterSize(distance);

        for (let i = 0, length = _im.boundingBoxes.length / 6; i < length; i++) {
            const object = _geom.getObject(i, false);
            const clusterId = this.generateClusterId(object);
            const cluster = this.getCluster(clusterId);

            expandClusterBoundingBox(cluster, this._im.boundingBoxes, i);
            const objectSize = this.getSize(object.instanceId);
            const prototype = cluster.insertObject(object, objectSize);
            this._instanceIdToBatch.set(object.instanceId, prototype);

            this._instanceIdToCluster.set(i, cluster);
        }
    }

    /**
     * Changes the material for the ids with a non-destructive change
     * @param  {number} materialId
     * @param  {number[]} instanceIds
     */
    public setMaterial(instanceIds: number[], materialId: number): void {
        instanceIds.sort((a, b) => a - b);

        const removed: Map<GeometryCluster, Set<number>> = new Map();
        const added: Set<GeometryCluster> = new Set();

        // Create new clusters
        for (const id of instanceIds) {
            const oldCluster = this._instanceIdToCluster.get(id);

            if (oldCluster.materialId === materialId) continue;

            const object = this._geom.getObject(id, false);

            removed.has(oldCluster)
                ? removed.get(oldCluster).add(id)
                : removed.set(oldCluster, new Set<number>().add(id));

            const newClusterId = oldCluster.id.slice();
            newClusterId[3] = materialId;
            const cluster = this.getCluster(newClusterId);
            this._instanceIdToCluster.set(id, cluster);

            expandClusterBoundingBox(cluster, this._im.boundingBoxes, id);

            const objectSize = this.getSize(object.instanceId);
            const prototype = cluster.insertObject(object, objectSize);

            this.restoreObjectState(id, prototype, object);

            this._instanceIdToBatch.set(object.instanceId, prototype);
            added.add(cluster);
        }

        added.forEach(cluster => cluster.removeGeometry());
        // Update old clusters
        this.removeInstanceIdsFromClusters(removed);
    }

    public getMaterialId(instanceId: number): number {
        const cluster = this._instanceIdToCluster.get(instanceId);
        return cluster ? cluster.materialId : undefined;
    }

    getInstanceIds(): number[] {
        return Array.from(this._instanceIdToCluster.keys());
    }

    public calculateRanges(locations: Array<{ object: ObjectGeometryContainer; start: number; batch: BatchPrototype }>): DisplayGroup[] {
        const ranges: DisplayGroup[] = [];
        for (const { object, start } of locations) {
            const count = object.geometry.indicesLength !== 0
                ? object.geometry.indicesLength
                : (object.geometry.verticesLength / 3);

            ranges.push({ start, count });
        }
        return ranges;
    }

    /**
     * Does the inverse of addIdsToMaterial, ie. resets
     * @param  {Array<number>|TypedArray} instanceIds
     */
    resetMaterials(instanceIds: number[]): void {
        instanceIds.sort((a, b) => a - b);

        const removed: Map<GeometryCluster, Set<number>> = new Map();
        const added: Set<GeometryCluster> = new Set();

        // Create new clusters
        for (const id of instanceIds) {
            const currentCluster = this._instanceIdToCluster.get(id);
            const object = this._geom.getObject(id, false);
            if (object.geometry.verticesLength === 0) continue;

            const clusterId = this.generateClusterId(object);
            const newCluster = this.getCluster(clusterId);

            if (currentCluster === newCluster) continue;

            if (removed.has(currentCluster)) {
                removed.get(currentCluster).add(id);
            } else {
                removed.set(currentCluster, new Set<number>().add(id));
            }

            const objectSize = this.getSize(object.instanceId);
            const prototype = newCluster.insertObject(object, objectSize);

            this.restoreObjectState(id, prototype, object);

            this._instanceIdToCluster.set(id, newCluster);
            this._instanceIdToBatch.set(id, prototype);

            added.add(newCluster);
        }

        added.forEach(cluster => cluster.removeGeometry());

        // Update old clusters
        this.removeInstanceIdsFromClusters(removed);
    }

    private restoreObjectState(id: number, batch: BatchPrototype, object: ObjectGeometryContainer): void {
        if (this._modelState.isSelected(id) || !this._modelState.isVisible(id)) {
            const locationIndex = batch.instances.indexOf(id);
            const start = batch.indexOffset[locationIndex];
            const location = { batch, object, start };

            if (this._modelState.isSelected(id))
                batch.state.selected = mergeGroups(batch.state.selected.concat(this.calculateRanges([location])));
            if (!this._modelState.isVisible(id))
                batch.state.visible = subtractGroups(batch.state.visible, this.calculateRanges([location]));
        }
    }

    private removeInstanceIdsFromClusters(removeActions: Map<GeometryCluster, Set<number>>): void {
        for (const [cluster, idsToRemove] of removeActions.entries()) {

            const currentIds = cluster.getInstanceIds();
            currentIds.sort((a, b) => a - b);

            cluster.removeGeometry();
            cluster.clearBatches();
            for (const id of currentIds) {
                if (!idsToRemove.has(id)) {
                    const object = this._geom.getObject(id, false);
                    const objectSize = this.getSize(object.instanceId);
                    const prototype = cluster.insertObject(object, objectSize);
                    this._instanceIdToBatch.set(object.instanceId, prototype);
                    this.restoreObjectState(object.instanceId, prototype, object);
                }
            }
        }
    }

    private generateClusterId = (() => {
        const aabb = new Float64Array(6);
        let x = 0.0;
        let y = 0.0;
        let z = 0.0;

        const geometry = this._model.geometry();
        const instance = new Trimble.Technology.TrimBim.Fbs.GeometryInstance();

        return (object: ObjectGeometryContainer): Int32Array => {
            const clusterId = new Int32Array(6);
            const id = object.instanceId;

            geometry.instances(id, instance);
            const materialId = this.materialIds[instance.surfaceMaterialId()];

            if ( this._im.boundingBoxes ) {
                x = ( 0.5*( this._im.boundingBoxes[ id*6     ] + this._im.boundingBoxes[ id*6 + 3 ] ) );
                y = ( 0.5*( this._im.boundingBoxes[ id*6 + 1 ] + this._im.boundingBoxes[ id*6 + 4 ] ) );
                z = ( 0.5*( this._im.boundingBoxes[ id*6 + 2 ] + this._im.boundingBoxes[ id*6 + 5 ] ) );
            } else {
                this._im.getInstanceAABB( id, aabb );

                x = ( 0.5*( aabb[ 0 ] + aabb[ 3 ] ) );
                y = ( 0.5*( aabb[ 1 ] + aabb[ 4 ] ) );
                z = ( 0.5*( aabb[ 2 ] + aabb[ 5 ] ) );
            }

            const x_diff = x % this.grid_size;
            const y_diff = y % this.grid_size;
            const z_diff = z % this.grid_size;

            clusterId[ 0 ] = x - x_diff;
            clusterId[ 1 ] = y - y_diff;
            clusterId[ 2 ] = z - z_diff;
            clusterId[ 3 ] = materialId;
            clusterId[ 4 ] = object.producedType;
            clusterId[ 5 ] = object.geometry.text ? getChecksum(
                {text: object.geometry.text, textStyle: object.geometry.textStyle}
                ) : 0;

            return clusterId;
        }
    })();

    public getBatchGeometryByInstanceIds(instanceIds: number[]): Map<number, ObjectBatchGeometryContainer[]> {
        const batches: Map<number, ObjectBatchGeometryContainer[]> = new Map();

        for (const id of instanceIds) {
            const object = this._geom.getObject(id, false);
            const batch = this._instanceIdToBatch.get(id);
            const locationIndex = batch.instances.indexOf(id);

            if (locationIndex === -1)
                throw new Error("Inconsistency error: selection not found in batch.");

            const start = batch.indexOffset[locationIndex];
            const location = { batch, object, start } as ObjectBatchGeometryContainer;

            batches.has(batch.id)
                ? batches.get(batch.id).push(location)
                : batches.set(batch.id, [location]);
        }

        return batches;
    }

    private getSize = (() => {
        const aabb = new Float64Array(6);
        return( i: number ) => {
            let x = 0;
            let y = 0;
            let z = 0;
            if( this._im.boundingBoxes ) {
                x = this._im.boundingBoxes[ i*6 + 3 ] - this._im.boundingBoxes[ i*6     ];
                y = this._im.boundingBoxes[ i*6 + 4 ] - this._im.boundingBoxes[ i*6 + 1 ];
                z = this._im.boundingBoxes[ i*6 + 5 ] - this._im.boundingBoxes[ i*6 + 2 ];
            } else {
                this._im.getInstanceAABB( i, aabb );
                x = aabb[ 3 ] - aabb[ 0 ];
                y = aabb[ 4 ] - aabb[ 1 ];
                z = aabb[ 5 ] - aabb[ 2 ];
            }
            return Math.sqrt( x*x + y*y + z*z );
        }
    })();

    private getCluster(id: Int32Array): GeometryCluster {
        const stringId = `${id[0]},${id[1]},${id[2]},${id[3]},${id[4]},${id[5]}`;

        if (this.clusterLUT.has(stringId)) {
            return this.clusterLUT.get(stringId);
        } else {
            const cluster = this.createCluster(id);
            this.clusterLUT.set(stringId, cluster);

            return cluster;
        }
    }

    private createCluster(id: Int32Array): GeometryCluster {
        if (id[4] === ObjectType.POINT || id[4] === ObjectType.ATTENUATED_POINT) {
            return new PointCluster(this.modelId, id, this._im, this._geom, this.messenger, this._lodManager);
        } else if(id[4] === ObjectType.GRID) {
            return new GridCluster(this.modelId, id, this._im, this._geom, this.messenger, this._lodManager);
        } else {
            return new GeometryCluster(this.modelId, id, this._im, this._geom, this.messenger, this._lodManager);
        }
    }

    dispose(): void {
        this.messenger.dispose();
    }
}

export function expandClusterBoundingBox(
    cluster: BatchCluster,
    boundingBoxes: any,
    i: number ): BatchCluster {

    const min = [0.0, 0.0, 0.0];
    const max = [0.0, 0.0, 0.0];

    min[0] = boundingBoxes[ i*6     ];
    min[1] = boundingBoxes[ i*6 + 1 ];
    min[2] = boundingBoxes[ i*6 + 2 ];

    max[0] = boundingBoxes[ i*6 + 3 ];
    max[1] = boundingBoxes[ i*6 + 4 ];
    max[2] = boundingBoxes[ i*6 + 5 ];

    if (cluster.min === undefined || cluster.max === undefined ) {
        cluster.min = new Float64Array(min);
        cluster.max = new Float64Array(max);
    } else {
        cluster.min[0] = cluster.min[0] < min[0] ? cluster.min[0] : min[0];
        cluster.min[1] = cluster.min[1] < min[1] ? cluster.min[1] : min[1];
        cluster.min[2] = cluster.min[2] < min[2] ? cluster.min[2] : min[2];

        cluster.max[0] = cluster.max[0] > max[0] ? cluster.max[0] : max[0];
        cluster.max[1] = cluster.max[1] > max[1] ? cluster.max[1] : max[1];
        cluster.max[2] = cluster.max[2] > max[2] ? cluster.max[2] : max[2];
    }
    return cluster;
}
