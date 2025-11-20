import { SinglePointerTool } from "@technology/web3d/dist/esnext/Tools/SinglePointerTool.js";
import { Vector3 } from "three";
import { Api } from "@technology/web3d/dist/esnext/Api.js";
export declare class PlanarControls extends SinglePointerTool {
    #private;
    static get Name(): string;
    get name(): string;
    constructor(api: Api);
    set enabled(enabled: boolean);
    get enabled(): boolean;
    set fovRangeX(fov: number);
    get fovRangeX(): number;
    set fovRangeY(fov: number);
    get fovRangeY(): number;
    set minFov(fov: number);
    get minFov(): number;
    set maxFov(fov: number);
    get maxFov(): number;
    lookAt(target: Vector3): void;
}
