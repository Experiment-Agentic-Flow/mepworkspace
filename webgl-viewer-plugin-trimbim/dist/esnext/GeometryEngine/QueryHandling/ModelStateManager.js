import { mergeGroups, subtractGroups } from "@technology/webgl-viewer/dist/esnext/Viewer/Rendering/DisplayGroup";
export class ModelStateManager {
    constructor(modelId, materialManager, clusterManager, instanceManager, lodManager, state) {
        this.modelId = modelId;
        this.materialManager = materialManager;
        this.clusterManager = clusterManager;
        this.instanceManager = instanceManager;
        this.lodManager = lodManager;
        this.state = state;
    }
    resetMaterials(entityIds) {
        const instanceIds = entityIds ? this.entityIdsToInstanceIds(entityIds) : this.clusterManager.getInstanceIds();
        this.clusterManager.resetMaterials(instanceIds);
    }
    getMaterials(entityIds) {
        return entityIds.map(entityId => {
            const instanceId = this.entityIdsToInstanceIds([entityId])[0];
            const materialId = this.clusterManager.getMaterialId(instanceId);
            return materialId !== undefined ? this.materialManager.getMaterial(materialId) : undefined;
        });
    }
    setMaterial(entityIds, material) {
        const instanceIds = this.entityIdsToInstanceIds(entityIds);
        // copy some parameters from original materials
        const newMaterials = [];
        for (const instanceId of instanceIds) {
            const oldMatId = this.clusterManager.getMaterialId(instanceId);
            const oldMat = this.materialManager.getMaterial(oldMatId);
            const newMat = Object.assign({}, material);
            if (newMat.color === undefined)
                newMat.color = oldMat.color;
            if (newMat.opacity === undefined)
                newMat.opacity = oldMat.opacity;
            if (newMat.transparent === undefined)
                newMat.transparent = oldMat.transparent;
            if (newMat.side === undefined)
                newMat.side = oldMat.side;
            if (newMat.image === undefined)
                newMat.image = oldMatId; // avoid sending image data multiple times
            newMaterials.push(newMat);
        }
        const materialIds = this.materialManager.addMaterials(newMaterials);
        const groups = instanceIds.reduce((map, instanceId, i) => {
            const matId = materialIds[i];
            if (!map.has(matId))
                map.set(matId, []);
            map.get(matId).push(instanceId);
            return map;
        }, new Map());
        groups.forEach((iids, matId) => this.clusterManager.setMaterial(iids, matId));
    }
    clearSelection() {
        this.state.clearSelection();
        for (const cluster of this.clusterManager.clusterLUT.values()) {
            for (let lodLevel = 0; lodLevel < this.lodManager.getLevelsCount(); lodLevel++) {
                for (const batch of cluster.getBatches(lodLevel)) {
                    if (batch.state.selected.length > 0) {
                        batch.state.selected = [];
                        this.postSetStateMessage(batch);
                    }
                }
            }
        }
    }
    postSetStateMessage(batch) {
        const stateUpdate = {
            type: 0 /* UPDATE_GEOMETRY */,
            modelId: this.modelId,
            actions: [{
                    actionType: 2 /* SET_BATCH_STATE */,
                    modelId: this.modelId,
                    batchId: batch.id,
                    state: batch.state
                }]
        };
        postMessage(stateUpdate);
    }
    resetVisibility() {
        this.state.resetVisibility();
        for (const cluster of this.clusterManager.clusterLUT.values()) {
            for (let lodLevel = 0; lodLevel < this.lodManager.getLevelsCount(); lodLevel++) {
                for (const batch of cluster.getBatches(lodLevel)) {
                    if (batch.state.visible.length === 1 && batch.state.visible[0].start === 0 && batch.state.visible[0].count === Infinity)
                        continue;
                    batch.state.visible = [{ start: 0, count: Infinity }];
                    this.postSetStateMessage(batch);
                }
            }
        }
    }
    setSelection(entityIds) {
        const instanceIds = this.entityIdsToInstanceIds(entityIds);
        this.setSelectionByIntanceIds(instanceIds);
    }
    setHovered(entityIds) {
        if (!entityIds) {
            this.clearHovered();
            return;
        }
        const instanceIds = this.entityIdsToInstanceIds(entityIds);
        this.hoveredInstanceIds = instanceIds;
        const batchMap = this.clusterManager.getBatchGeometryByInstanceIds(instanceIds);
        for (const [batchId, locations] of batchMap) {
            const batch = locations[0].batch;
            batch.state.hovered = mergeGroups(this.clusterManager.calculateRanges(locations));
            this.postSetStateMessage(batch);
        }
    }
    clearHovered() {
        if (!this.hoveredInstanceIds)
            return;
        const batchMap = this.clusterManager.getBatchGeometryByInstanceIds(this.hoveredInstanceIds);
        for (const [batchId, locations] of batchMap) {
            const batch = locations[0].batch;
            batch.state.hovered = undefined;
            this.postSetStateMessage(batch);
        }
        this.hoveredInstanceIds = undefined;
    }
    setSelectionByIntanceIds(instanceIds) {
        // TODO: make a diff
        this.clearSelection();
        this.state.setSelection(true, instanceIds);
        const batchMap = this.clusterManager.getBatchGeometryByInstanceIds(instanceIds);
        for (const [batchId, locations] of batchMap) {
            const batch = locations[0].batch;
            batch.state.selected = mergeGroups(this.clusterManager.calculateRanges(locations));
            this.postSetStateMessage(batch);
        }
    }
    setVisibility(entityIds, visible) {
        const instanceIds = entityIds ? this.entityIdsToInstanceIds(entityIds) : this.instanceManager.getAllInstanceIds();
        this.state.setVisibility(visible, instanceIds);
        const batchMap = this.clusterManager.getBatchGeometryByInstanceIds(instanceIds);
        for (const [batchId, locations] of batchMap) {
            const batch = locations[0].batch;
            const ranges = this.clusterManager.calculateRanges(locations);
            if (visible)
                batch.state.visible = mergeGroups(batch.state.visible.concat(ranges));
            else
                batch.state.visible = subtractGroups(batch.state.visible, ranges);
            this.postSetStateMessage(batch);
        }
    }
    setPickPriority(entityIds, pickPriority) {
        const instanceIds = entityIds ? this.entityIdsToInstanceIds(entityIds) : this.instanceManager.getAllInstanceIds();
        this.state.setPickPriority(pickPriority, instanceIds);
    }
    resetPickPriority() {
        this.state.resetPickPriority();
    }
    entityIdsToInstanceIds(entityIds) {
        const instanceIds = [];
        for (let i = 0, l = entityIds.length; i < l; i++) {
            if (this.instanceManager.entityToInstance.has(entityIds[i]))
                instanceIds.push(...this.instanceManager.entityToInstance.get(entityIds[i]));
        }
        return instanceIds;
    }
}
//# sourceMappingURL=ModelStateManager.js.map