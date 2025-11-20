import { Vector2 } from "three";
import { IIntersection } from "./IIntersection.js";
import { Model } from "../Model.js";
export declare const enum PickComplexity {
    NORMAL = 0,
    SNAPPED = 1
}
export declare class PickerCache {
    private cache;
    private checksum;
    execCached(screenPosition: Vector2, models: Model[], complexity: PickComplexity, command: () => Promise<IIntersection>): Promise<IIntersection>;
    /**
     * returns null if no result was cached
     * returns undefined if cached result was empty
     */
    _get(screenPosition: Vector2, models: Model[], complexity: PickComplexity): Promise<IIntersection> | IIntersection;
    _reportProcessingStart(screenPosition: Vector2, models: Model[], complexity: PickComplexity): void;
    _reportProcessingEndAndStore(screenPosition: Vector2, models: Model[], complexity: PickComplexity, intersection: IIntersection): void;
    clear(): void;
    private getCompatibleCache;
    private getCache;
    private setCache;
    _toChecksum(screenPosition: Vector2, models: Model[]): number;
    private sleep;
}
