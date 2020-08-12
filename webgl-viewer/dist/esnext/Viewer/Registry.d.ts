import { LoadOptions } from "../interfaces";
import { Model } from "./Model";
declare type LoadType = (ref: any, options: LoadOptions) => Promise<Model>;
declare type UnloadType = (modelId: string, options: LoadOptions) => Promise<void>;
export declare class Registry {
    LUT: Map<(ref: any, options: LoadOptions) => boolean, {
        load: LoadType;
        unload: UnloadType;
    }>;
    constructor();
    register(identifier: (ref: any, options: LoadOptions) => boolean, load: LoadType, unload: UnloadType): void;
}
export {};
