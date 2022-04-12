import {GeometryInstance, Model, ModelEntities, ModelGeometry} from "../TrimBim_generated";

export class LayerManager {
    private layerVisibilities: boolean[];
    private instance = new GeometryInstance();
    private geometry: ModelGeometry;
    private entities: ModelEntities;

    constructor(model: Model) {
        this.geometry = model.geometry();
        this.entities = model.entities();
        this.layerVisibilities = new Array(this.geometry.layersLength());
    }

    getLayers(): string[] {
        const layers: string[] = [];
        for (let i = 0; i < this.geometry.layersLength(); i++)
            layers.push(this.geometry.layers(i));
        return layers;
    }

    findLayersByEntities(entityIds: number[]): string[] {
        const layers = new Set<string>();
        for (let instanceId = 0; instanceId < this.geometry.instancesLength(); instanceId++) {
            this.geometry.instances(instanceId, this.instance);
            if (entityIds.includes(this.instance.entityId())) layers.add(this.geometry.layers(this.instance.layerId()));
        }
        return Array.from(layers);
    }

    getLayerIndex(layer: string): number {
        for (let i = 0; i < this.geometry.layersLength(); i++)
            if (this.geometry.layers(i) === layer) return i;
    }

    getLayerVisibility(layer: string): boolean {
        return this.layerVisibilities[this.getLayerIndex(layer)];
    }

    setLayerVisibility(layer: string, visible: boolean): void {
        this.layerVisibilities[this.getLayerIndex(layer)] = visible;
    }

    isVisible(layerId: number): boolean {
        const visibility = this.layerVisibilities[layerId];
        return visibility === true || visibility === undefined;
    }
}
