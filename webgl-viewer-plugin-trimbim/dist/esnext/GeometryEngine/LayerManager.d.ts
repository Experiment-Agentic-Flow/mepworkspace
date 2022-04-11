import { Model } from "../TrimBim_generated";
export declare class LayerManager {
    private layerVisibilities;
    private instance;
    private geometry;
    private entities;
    constructor(model: Model);
    getLayers(): string[];
    findLayersByEntities(entityIds: number[]): string[];
    getLayerIndex(layer: string): number;
    getLayerVisibility(layer: string): boolean;
    setLayerVisibility(layer: string, visible: boolean): void;
    isVisible(layerId: number): boolean;
}
