import { Api } from "@technology/web3d/dist/esnext/Api.js";
import { Tool } from "@technology/web3d/dist/esnext/Tools/Tool.js";
export declare class EntityTransformTool extends Tool {
    private _api;
    private transformControls;
    get name(): string;
    constructor(_api: Api);
    setMove(): void;
    setRotate(): void;
    setScale(): void;
    get enabled(): boolean;
    set enabled(enabled: boolean);
    private enable;
    private disable;
}
