import { LoadOptions } from "./common.js";
import { Model } from "./Model.js";
type LoadType = (ref: any, options: LoadOptions) => Promise<Model>;
export declare class Registry {
    LUT: Map<(ref: any, options: LoadOptions) => boolean, LoadType>;
    constructor();
    register(identifier: (ref: any, options: LoadOptions) => boolean, load: LoadType): void;
}
export {};
