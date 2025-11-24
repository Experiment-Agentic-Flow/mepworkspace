import { Model } from "../TrimBim_generated/index.js";
export declare class LayerManager {
    private layers;
    private layerVisibilities;
    private instance;
    private geometry;
    constructor(model: Model);
    getLayers(): string[];
    findEntityLayers(entityIds: number[]): number[];
    getLayerIndex(layer: string): number;
    getLayerVisibilities(layerIds: number[]): boolean[];
    setLayerVisibilities(layerIds: number[], visible: boolean): void;
    isVisible(layerId: number): boolean;
}
