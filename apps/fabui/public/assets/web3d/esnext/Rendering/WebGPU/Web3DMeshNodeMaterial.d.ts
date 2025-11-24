import { Web3DNodeMaterial } from "./Web3DNodeMaterial.js";
import { GlobalMaterialUniforms, RenderingManager } from "./../RenderingManager.js";
import { Web3DMeshMaterialParameters } from "./../Web3DMeshMaterial.js";
import { SettingsDispatcher } from "../../SettingsDispatcher.js";
import { Settings } from "../../common.js";
export declare class Web3DMeshNodeMaterial extends Web3DNodeMaterial {
    private parameters;
    readonly isWeb3DMeshNodeMaterial = true;
    set renderEdges(value: boolean);
    get renderEdges(): boolean;
    set preciseEdges(value: boolean);
    get preciseEdges(): boolean;
    constructor(parameters: Web3DMeshMaterialParameters, globalUniforms?: GlobalMaterialUniforms);
    private createNodes;
    static createSettingsAwareMaterial(settingsDispatcher: SettingsDispatcher<Settings>, renderingManager: RenderingManager, p: Web3DMeshMaterialParameters): Web3DMeshNodeMaterial;
}
