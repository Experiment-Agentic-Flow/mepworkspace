import { Tool } from "@technology/webgl-viewer/dist/esnext/common";
import { Api } from "@technology/webgl-viewer/dist/esnext/Api";
export declare class EntityTransformTool implements Tool {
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
