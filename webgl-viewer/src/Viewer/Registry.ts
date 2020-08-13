import { LoadOptions } from "../interfaces";
import { Model } from "./Model";

type LoadType = (ref: any, options: LoadOptions) => Promise<Model>;
type UnloadType = (modelId: string, options: LoadOptions) => Promise<void>;

export class Registry {
    public LUT: Map<
        (ref: any, options: LoadOptions) => boolean,
        {
            load: LoadType;
            unload: UnloadType;
        }
    >;

    constructor() {
        this.LUT = new Map();
    }

    register(
        identifier: (ref: any, options: LoadOptions) => boolean,
        load: LoadType,
        unload: UnloadType
    ): void {
        this.LUT.set(identifier, { load, unload });
    }
}
