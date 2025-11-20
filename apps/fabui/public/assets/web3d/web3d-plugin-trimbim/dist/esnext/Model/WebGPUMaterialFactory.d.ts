import { MaterialFactory, MaterialGenerationParameters, SupportedMaterial } from "./MaterialFactory.js";
import { Texture } from "three";
import { AddGeometryAction, SetBatchStateAction } from "./ModelBuilderTypes.js";
export declare class WebGPUMaterialFactory extends MaterialFactory {
    protected createMeshMaterial(parameters: MaterialGenerationParameters): SupportedMaterial;
    protected createLineMaterial(parameters: MaterialGenerationParameters, action: AddGeometryAction | SetBatchStateAction): SupportedMaterial;
    protected createPointMaterial(parameters: MaterialGenerationParameters): SupportedMaterial;
    createEmptyTexture(): Texture;
}
