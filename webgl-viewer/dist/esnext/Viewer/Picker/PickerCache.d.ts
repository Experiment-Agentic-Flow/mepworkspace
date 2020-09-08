import { Vector2 } from "three";
import { IIntersection } from "./IIntersection";
import { Model } from "../Model";
export declare const enum PickComplexity {
    NAVIGATION = 0,
    NORMAL = 1,
    SNAPPED = 2
}
export declare class PickerCache {
    private readonly key;
    private cache;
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
