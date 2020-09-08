import { Trimble } from "../TrimBim_generated";
import { IMetaMaterial } from "../Model/ModelBuilderTypes";
export declare class MaterialManager {
    private modelId;
    private postMessage;
    private readonly materials;
    constructor(modelId: string, postMessage?: (message: any, transfer: Transferable[]) => void);
    addModelMaterials(model: Trimble.Technology.TrimBim.Fbs.Model): number[];
    addMaterials(materials: IMetaMaterial[]): number[];
    private equal;
    private eq;
    getMaterial(id: number): IMetaMaterial;
}
