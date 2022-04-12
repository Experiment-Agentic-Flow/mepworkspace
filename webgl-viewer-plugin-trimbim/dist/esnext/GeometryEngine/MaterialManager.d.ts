import { IMetaMaterial } from "../common";
import { TextureManager } from "./TextureManager";
import { Model } from "../TrimBim_generated";
export declare class MaterialManager {
    private modelId;
    private textureManager;
    private postMessage;
    private readonly materials;
    constructor(modelId: string, textureManager: TextureManager, postMessage: (message: any, transfer?: Transferable[]) => void);
    sendModelMaterials(model: Model): number[];
    sendMaterials(materials: IMetaMaterial[]): number[];
    private equal;
    private eq;
    getMaterial(id: number): IMetaMaterial;
}
