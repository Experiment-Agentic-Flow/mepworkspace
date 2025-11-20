import { SinglePointerTool } from "./SinglePointerTool.js";
import { Api } from "../Api.js";
export declare class PanoramaControls extends SinglePointerTool {
    #private;
    static get Name(): string;
    lon: number;
    lat: number;
    minFov: number;
    maxFov: number;
    get name(): string;
    constructor(api: Api);
    set enabled(enabled: boolean);
    get enabled(): boolean;
    updateCamera(): void;
}
