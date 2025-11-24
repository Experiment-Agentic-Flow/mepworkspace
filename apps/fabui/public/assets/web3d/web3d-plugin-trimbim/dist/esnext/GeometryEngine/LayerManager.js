import { GeometryInstance } from "../TrimBim_generated/index.js";
// @ts-ignore
import UInt1Array from "uint1array/index.js";
export class LayerManager {
    layers;
    layerVisibilities;
    instance = new GeometryInstance();
    geometry;
    constructor(model) {
        this.geometry = model.geometry();
        this.layerVisibilities = new UInt1Array(this.geometry.layersLength());
        this.layerVisibilities.fill(1);
    }
    getLayers() {
        if (!this.layers) {
            this.layers = new Array(this.geometry.layersLength());
            for (let i = 0; i < this.geometry.layersLength(); i++)
                this.layers[i] = this.geometry.layers(i);
        }
        return this.layers;
    }
    findEntityLayers(entityIds) {
        const layers = new Set();
        for (let instanceId = 0; instanceId < this.geometry.instancesLength(); instanceId++) {
            this.geometry.instances(instanceId, this.instance);
            if (entityIds.includes(this.instance.entityId()))
                layers.add(this.instance.layerId());
        }
        return Array.from(layers);
    }
    getLayerIndex(layer) {
        for (let i = 0; i < this.getLayers().length; i++)
            if (this.getLayers()[i] === layer)
                return i;
    }
    getLayerVisibilities(layerIds) {
        return layerIds.map(layerId => this.layerVisibilities[layerId] === 1);
    }
    setLayerVisibilities(layerIds, visible) {
        for (const layerId of layerIds)
            this.layerVisibilities[layerId] = visible ? 1 : 0;
    }
    isVisible(layerId) {
        return this.layerVisibilities[layerId] === 1;
    }
}
//# sourceMappingURL=LayerManager.js.map