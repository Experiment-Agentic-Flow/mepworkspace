import { GeometryInstance } from "../TrimBim_generated";
export class LayerManager {
    constructor(model) {
        this.instance = new GeometryInstance();
        this.geometry = model.geometry();
        this.entities = model.entities();
        this.layerVisibilities = new Array(this.geometry.layersLength());
    }
    getLayers() {
        const layers = [];
        for (let i = 0; i < this.geometry.layersLength(); i++)
            layers.push(this.geometry.layers(i));
        return layers;
    }
    findLayersByEntities(entityIds) {
        const layers = new Set();
        for (let instanceId = 0; instanceId < this.geometry.instancesLength(); instanceId++) {
            this.geometry.instances(instanceId, this.instance);
            if (entityIds.includes(this.instance.entityId()))
                layers.add(this.geometry.layers(this.instance.layerId()));
        }
        return Array.from(layers);
    }
    getLayerIndex(layer) {
        for (let i = 0; i < this.geometry.layersLength(); i++)
            if (this.geometry.layers(i) === layer)
                return i;
    }
    getLayerVisibility(layer) {
        return this.layerVisibilities[this.getLayerIndex(layer)];
    }
    setLayerVisibility(layer, visible) {
        this.layerVisibilities[this.getLayerIndex(layer)] = visible;
    }
    isVisible(layerId) {
        const visibility = this.layerVisibilities[layerId];
        return visibility === true || visibility === undefined;
    }
}
//# sourceMappingURL=LayerManager.js.map