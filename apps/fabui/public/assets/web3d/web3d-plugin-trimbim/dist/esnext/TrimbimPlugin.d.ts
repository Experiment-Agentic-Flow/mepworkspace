import { TrimbimModel } from "./Model/TrimbimModel.js";
import { QualityAwarePlugin, Web3DPlugin } from "@technology/web3d/dist/esnext/Web3DPlugin.js";
import { TrimbimLoadOptions, TrimbimSettings } from "./public-interfaces.js";
import { Api } from "@technology/web3d/dist/esnext/Api.js";
import { QualityPreset } from "@technology/web3d/dist/esnext/common.js";
export declare class TrimbimPlugin extends Web3DPlugin implements QualityAwarePlugin {
    #private;
    get name(): string;
    get settings(): TrimbimSettings;
    constructor(settings?: TrimbimSettings);
    set api(api: Api);
    applyQualityPreset(quality: QualityPreset): void;
    createFromBuffer(buffer: ArrayBuffer | SharedArrayBuffer, options: TrimbimLoadOptions): Promise<TrimbimModel>;
    loadBuffer(buffer: ArrayBuffer | SharedArrayBuffer, options: TrimbimLoadOptions): Promise<TrimbimModel>;
    getModels(): TrimbimModel[];
}
